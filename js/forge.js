/* ---------- The forge of Hephaestus, in Ember Ridge ----------
   Tyler, Dec 29 2026: "make the forge an ancient greek thing for zeus". Here Zeus's lightning was made. One bolt still lies unfinished on
   the anvil, and Talos, the bronze giant from the same workshop, has fallen asleep beside it. Three blows of the great hammer finish the
   bolt, it goes up to Zeus and the giant wakes (js/game/wonders.js). One global: FORGE.
   Own space: you come from +z, y 0 the sea floor. The round floor is BASE high. The giant has a space of his own, GIANT. */
const FORGE=(()=>{
const K=ATLANTIS.kit,{T,PI,TAU,S,C,mix,hash,GOLD,EMBER,sweep,put,tone,lamp,hewn,blk,column,rubble,brazier,shard,grow}=K,{box,turn}=MASONRY,{sprig}=HARBOR.kit,{tip}=NOOKKIT;
const BLOCK=40,SMOOTH=47,GILT=43,BRONZE=52,GLASS=46,WOOD=50,DARK='#4b4550',ASH='#6a6068',PALE='#d9cbb6',BZ='#b9793f',DEEP='#8a5630',INK='#241a18',WINE='#8c2f2a';
const BASE=1.2,ANVIL=[0,BASE+1.95,.6],PIVOT=[4.6,BASE+3.25,.6],MOUTH=[0,BASE,-4.6],POOL=[-12.5,5.5,4.2];
let k,small=false;
const seg=n=>small?Math.ceil(n*.55):n;
const ball=(r,x,y,z,c,sx=1,sy=1,sz=1,kd=BRONZE,n=20,glow=0)=>put(k,new T.SphereGeometry(r,seg(n),seg(n*.7)).scale(sx,sy,sz),c,kd,x,y,z,0,0,0,glow);
const UP=new T.Vector3(0,1,0);
// f draws along +y, from a to b. It gets the length
function along(a,b,f){
  const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A),l=d.length(),o=k.o;
  k.o=o.clone().multiply(new T.Matrix4().compose(A,new T.Quaternion().setFromUnitVectors(UP,d.normalize()),new T.Vector3(1,1,1)));
  f(l);
  k.o=o
}

/* ---------- the workshop ---------- */
function floor(g){
  [[9.4,-3,.4],[8.7,.4,.8],[8,.8,BASE]].forEach(([r,y0,y1],i)=>{
    put(k,sweep([[r,y0],[r,y1-.06],[r-.06,y1]],0,TAU,seg(64)),tone(DARK,i,.1),BLOCK);
    put(k,K.ringTop(i<2?r-.9:0,r-.06,y1,seg(64)),i<2?ASH:'#2c2832',i<2?SMOOTH:BLOCK)
  });
  // a gold line let into the floor, round the anvil
  for(const r of[3.1,3.45,7.3])put(k,K.ringTop(r,r+.1,BASE+.012,seg(64)),GOLD,GILT);
  for(let i=0;i<12;i++){const a=(i+.5)/12*TAU;tip(k,S(a)*5.2,BASE+.012,C(a)*5.2,0,a,0,()=>{put(k,new T.ConeGeometry(.16,1.5,3).scale(1,1,.05).rotateX(PI/2),GOLD,GILT)})}
  K.post(0,0,9.4,-4,.4);K.post(0,0,8.7,.3,.8);K.post(0,0,8,.7,BASE)
}
const COLS=[-1.62,-1.24,-.86,-.48,.48,.86,1.24,1.62];
function columns(){
  COLS.forEach((d,i)=>{const a=PI+d,cut=i==7?.34:i==6?.72:0;column(k,S(a)*7.2,BASE,C(a)*7.2,.55,8,cut?{cut}:{})});
  // the ring on top, as far as it still stands
  const a0=PI-1.72,a1=PI+.98,ring=(r0,r1,y0,y1,c,kd)=>put(k,sweep([[r1,y0],[r1,y1],[r0,y1],[r0,y0],[r1,y0]],a0,a1,seg(46),{ends:1}),c,kd);
  ring(6.65,7.75,BASE+8,BASE+8.7,PALE,BLOCK);
  ring(6.6,7.82,BASE+8.7,BASE+8.86,GOLD,GILT);
  ring(6.5,7.95,BASE+8.86,BASE+9.2,PALE,SMOOTH);
  for(let i=0;i<(small?12:26);i++){const a=mix(a0,a1,(i+.5)/(small?12:26));tip(k,S(a)*7.76,BASE+8.35,C(a)*7.76,0,a,0,()=>turn(k,[[.2,0],[.17,.05],[.1,.03],[0,.07]].map(p=>p),0,0,0,GOLD,GILT,12))}
  // the rest of it lies in front of its column
  const a=PI+1.5;
  tip(k,S(a)*10.6,.5,C(a)*10.6,.25,a+.5,.12,()=>put(k,hewn(3.2,.8,1.1,.08),PALE,BLOCK));
  tip(k,S(a)*11.4,.2,C(a)*11.4+3,PI/2,.7,0,()=>turn(k,[[.52,-1.4],[.5,1.2],[0,1.3]],0,0,0,PALE,41,18))
}
// the furnace: a face of stone with fire in its mouth
function furnace(){
  const[,Y,Z]=MOUTH,D=3.2;
  k.at(0,Y,Z-D/2,0,()=>{
    for(let i=0;i<9;i++){
      const y=i*.72,w=6-.16*i-.02*i*i,d=D-.09*i,c=tone(DARK,i+3,.12);
      if(y<2.9)for(const s of[-1,1]){const q=(w-2.9)/2+(y>2?.32:0);put(k,hewn(q,.72,d,.07),c,BLOCK,s*(w/2-q/2),y+.36,0)}
      else put(k,hewn(w,.72,d,.07),c,BLOCK,0,y+.36,0)
    }
    put(k,hewn(3.4,3.2,.5,.02),INK,SMOOTH,0,1.6,-1.1);
    // the chimney
    put(k,sweep([[1.9,6.3],[1.35,7.2],[1.1,9.4],[1.35,9.6],[1.35,10],[.95,10],[.85,9]],0,TAU,seg(26)),DARK,BLOCK);
    put(k,sweep([[1.12,9.2],[1.18,9.26],[1.12,9.34]],0,TAU,seg(26)),GOLD,GILT);
    // teeth, nose, brows, and eyes that burn
    const f=D/2;
    for(let i=0;i<5;i++)tip(k,(i-2)*.56,2.75-.1*Math.abs(i-2),f-.1,PI,0,0,()=>put(k,new T.ConeGeometry(.26,.75+(i%2?0:.22),4).rotateY(PI/4),PALE,SMOOTH,0,.3,0));
    tip(k,0,4.05,f-.05,-.16,0,0,()=>{put(k,new T.CylinderGeometry(.22,.62,1.9,5).rotateY(PI/5),ASH,SMOOTH);for(const s of[-1,1])ball(.36,s*.45,-.75,.12,ASH,1.1,.8,1,SMOOTH,12)});
    for(const s of[-1,1]){
      put(k,new T.SphereGeometry(.5,seg(16),seg(10)).scale(1.15,.52,.3),'#ff9a3c',GLASS,s*1.42,4.5,f-.14,0,0,s*.24,1);
      ball(.16,s*1.36,4.5,f+.02,INK,.7,1.5,.4,SMOOTH,10);
      tip(k,s*1.5,5.1,f+.05,.2,0,s*.34,()=>put(k,hewn(2.1,.5,.8,.12),ASH,SMOOTH));
      tip(k,s*1.6,3.35,f,0,0,-s*.4,()=>put(k,hewn(1.3,.5,.5,.14),ASH,SMOOTH));
      // whiskers of stone, combed like flames
      for(let j=0;j<4;j++)tip(k,s*(1.62+j*.38),2.7-j*.34,f+.02,0,0,-s*(.5+j*.14),()=>put(k,sweep([[.2,0],[.24,-.5],[.15,-1.3],[0,-1.9]].reverse(),0,TAU,seg(8),{round:1}).scale(1,1,.6),tone(ASH,j,.1),SMOOTH))
    }
    turn(k,[[.5,0],[.56,.06],[.44,.2],[0,.28]].map(p=>p),0,5.75,f-.02,GOLD,GILT,20);
    // the fire
    for(let i=0;i<(small?4:9);i++)shard(k,(hash(i,1)-.5)*2.1,.2,-.4+hash(i,2)*1.1,.2+.16*hash(i,3),1+1.1*hash(i,4),(hash(i,5)-.5)*.3,(hash(i,6)-.5)*.4,i%3?'#ff7a22':'#ffc04a')
  });
  for(const s of[-1,1])K.block(s*2.2,Z-D/2,1.7,D,Y,Y+3);
  K.block(0,Z-D/2,6,D,Y+2.8,Y+7);K.block(0,Z-D+.4,4,.8,Y,Y+3);K.post(0,Z-D/2,1.4,Y+6,Y+10);
  lamp(0,Y+1.7,Z+.5,1.5,17,'#ff7a2a',3.4);
  lamp(0,Y+4.7,Z+.9,0,7,'#ff9a3c',1.6);
  lamp(0,Y+10.6,Z-D/2,2,9,'#ff7a2a',1.8)
}
// where the lava runs: out of the mouth, round the anvil, over the edge and into the pool. [x, y, z, half as wide]
const FLOW=[[0,BASE+.05,-5.7,1.2],[0,BASE+.05,-4.4,1],[-1.3,BASE+.05,-3,.62],[-3.4,BASE+.05,-1.1,.5],[-5.6,BASE+.05,.9,.5],[-7.5,BASE+.05,2.4,.55],[-8.15,BASE-.02,2.9,.6],[-8.75,.86,3.3,.66],[-9.45,.5,3.8,.75],[-10.3,.16,4.3,1.1]];
function workshop(){
  // a kerb on both sides of the lava
  for(const s of[-1,1])for(let i=2;i<6;i++){
    const a=FLOW[i-1],b=FLOW[i],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz),n=[dz/l*s,-dx/l*s];
    along([a[0]+n[0]*(a[3]+.12),BASE+.06,a[2]+n[1]*(a[3]+.12)],[b[0]+n[0]*(b[3]+.12),BASE+.06,b[2]+n[1]*(b[3]+.12)],L=>put(k,new T.CylinderGeometry(.12,.12,L+.1,6),ASH,SMOOTH,0,L/2,0))
  }
  // the anvil, on a block of black stone
  const[x,y,z]=ANVIL;
  turn(k,[[1.15,BASE],[1.1,BASE+.12],[.95,BASE+.7],[1.05,BASE+.9],[0,BASE+.9]],x,0,z,DARK,BLOCK,8);
  box(k,1.5,.25,1,x,y-.93,z,DEEP,.05,BRONZE);box(k,.95,.5,.6,x,y-.6,z,BZ,.12,BRONZE);
  box(k,2.5,.4,1.05,x,y-.2,z,BZ,.06,BRONZE);
  tip(k,x-1.2,y-.17,z,0,0,PI/2,()=>put(k,sweep([[.36,0],[.3,.5],[.16,1],[0,1.3]],0,TAU,seg(14),{round:1}).scale(.6,1,1),BZ,BRONZE));
  K.post(x,z,1.1,BASE,BASE+.95);K.block(x,z,3.4,1.05,BASE+.9,y);
  lamp(x,y+.9,z,0,13,'#9fe4ff',2);
  box(k,1.55,.42,.16,x,BASE+.52,z+1.1,ASH,.03);
  // the stand of the hammer
  const[px,py,pz]=PIVOT;
  for(const s of[-1,1]){
    turn(k,[[.42,0],[.4,.2],[.22,.35],[.18,1.5],[.24,1.6],[.18,1.7],[.16,py-BASE-.3],[.34,py-BASE-.1],[.34,py-BASE+.3],[0,py-BASE+.42]],px,BASE,pz+s*.62,BZ,BRONZE,16);
    K.post(px,pz+s*.62,.3,BASE,py+.4)
  }
  put(k,new T.CylinderGeometry(.11,.11,1.7,seg(12)).rotateX(PI/2),GOLD,GILT,px,py,pz);
  // finished bolts in a rack, a bench with tools, armor nobody came back for
  k.at(-3.6,BASE,3.9,.9,()=>{box(k,2.4,.14,.8,0,.7,0,'#7a5a3c',.03,WOOD);for(const s of[-1,1])box(k,.16,.65,.7,s*1,.33,0,ASH);
    for(let i=0;i<3;i++){
      tip(k,-.75+i*.62,.82,0,PI/2,0,.1*(i-1),()=>{
        box(k,.05,1,.05,0,0,0,DEEP,.01,BRONZE);
        if(i<2)box(k,.3,.2,.2,0,.5,0,BZ,.03,BRONZE);else for(const s of[-1,1])box(k,.05,.4,.05,s*.07,.55,0,BZ,.01,BRONZE)
      })
    }});
  K.block(-3.6,3.9,2.2,1.4,BASE,BASE+.85);
  k.at(3.9,BASE,-3.3,-.55,()=>{
    for(const s of[-1,1])box(k,.18,2.5,.18,s*1.5,1.25,0,DEEP,.03,BRONZE);
    for(const y of[.5,1.7])box(k,3.2,.14,.24,0,y,.05,DEEP,.03,BRONZE);
    for(let i=0;i<3;i++)tip(k,(i-1)*.95,1.45,.34,-.12,0,.05*(i-1),()=>bolt(1.25,.75))
  });
  K.block(3.9,-3.3,2.8,.9,BASE,BASE+2.6,-.55);
  lamp(3.6,BASE+1.8,-2.6,0,5,'#9fe4ff',1.5)
}
/* Zeus's thunderbolt as the old vases show it: a handle, and at each end three tongues of lightning. It stands on end, h high */
function bolt(h,glow=1,hot='#bff0ff'){
  const s=h/3;
  turn(k,[[0,-.42],[.12,-.4],[.2,-.3],[.12,-.2],[.15,0],[.12,.2],[.2,.3],[.12,.4],[0,.42]].map(p=>[p[0]*s,p[1]*s]),0,0,0,GOLD,GILT,14);
  for(const e of[-1,1])for(const a of[-1,0,1]){
    const P=[[0,.3],[a*.34+.06,.62],[a*.3-.09,.8],[a*.52+.08,1.08],[a*.42-.05,1.2],[a*.5+(a?0:.02),a?1.4:1.62]].map(p=>[p[0]*s,p[1]*s*e,0]);
    for(let i=0;i<5;i++)along(P[i],P[i+1],l=>put(k,new T.CylinderGeometry((.075-.013*(i+1))*s+.004,(.088-.013*i)*s,l*1.04,small?4:6),hot,GLASS,0,l/2,0,0,0,0,glow))
  }
}

/* ---------- Talos ---------- */
const GIANT=new T.Matrix4().compose(new T.Vector3(13.2,.1,1.5),new T.Quaternion().setFromAxisAngle(UP,-.62),new T.Vector3(1.12,1.12,1.12));
const HEAD=[0,6.15,-1.15],PALM=[-1.55,3.02,2.75];
const NECK=[0,5.55,-1.05];
const rivets=(r,y,n)=>{if(!small)for(let i=0;i<n;i++){const a=i/n*TAU;ball(.05,S(a)*r,y,C(a)*r,GOLD,1,1,1,GILT,6)}};
// a limb of cast bronze with a gold band near each end. P: how thick at 0, a third, two thirds and the end
const limb=(a,b,P)=>along(a,b,l=>{
  put(k,sweep([[0,-.05],[P[0]*.8,0],[P[0],l*.1],[P[1],l*.36],[P[2],l*.7],[P[3],l*.95],[P[3]*.7,l],[0,l+.03]],0,TAU,seg(22),{round:1}),BZ,BRONZE);
  for(const[t,r]of[[.13,mix(P[0],P[1],.1)],[.9,P[3]*1.03]]){put(k,sweep([[r,-.09],[r+.07,-.07],[r+.07,.07],[r,.09]],0,TAU,seg(22)),GOLD,GILT,0,l*t,0);rivets(r+.07,l*t,10)}
});
const joint=(p,r)=>{ball(r,...p,DEEP,1,1,1,BRONZE,18)};
function hand(p,ry,rx,curl,s=1){
  tip(k,...p,rx,ry,0,()=>{
    put(k,hewn(.95*s,.3*s,.95*s,.12*s),BZ,BRONZE);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.235*s,l=(.42+.06*(1-Math.abs(i-1.4)))*s,a=[x,0,.45*s],b=[x,S(curl)*l,.45*s+C(curl)*l],c=[x,b[1]+S(curl*2.3)*l*.8,b[2]+C(curl*2.3)*l*.8];
      for(const[u,v]of[[a,b],[b,c]]){along(u,v,q=>put(k,new T.CylinderGeometry(.095*s,.11*s,q,seg(10)),BZ,BRONZE,0,q/2,0));ball(.108*s,...v,DEEP,1,1,1,BRONZE,8)}
    }
    along([.45*s,0,-.1*s],[.82*s,.18*s,.42*s],q=>put(k,new T.CylinderGeometry(.1*s,.13*s,q,seg(10)),BZ,BRONZE,0,q/2,0));ball(.12*s,.82*s,.18*s,.42*s,DEEP,1,1,1,BRONZE,8)
  })
}
const LIMBS=[[[-1.95,4.95,-.95],[-2.75,2.95,.55]],[[-2.75,2.95,.55],[-1.75,2.85,2.3]],[[1.95,4.95,-.95],[2.9,2.75,-.75]],[[2.9,2.75,-.75],[3.35,.62,.55]],
  [[-.85,1.15,.1],[-1.35,2.05,3.2]],[[-1.35,2.05,3.2],[-1.6,.6,6.1]],[[.85,1.15,.1],[1.5,3.5,2.7]],[[1.5,3.5,2.7],[1.45,.55,4.4]]];
function giant(){
  const o=k.o;
  k.o=o.clone().multiply(GIANT);
  // the trunk leans back
  tip(k,0,.75,.1,-.2,0,0,()=>{
    put(k,sweep([[0,0],[1.1,.05],[1.32,.4],[1.18,.95],[1.12,1.35],[1.42,2.2],[1.72,3],[1.78,3.6],[1.4,4.2],[.72,4.55],[.5,4.75],[0,4.8]],0,TAU,seg(34),{round:1}).scale(1.05,1,.72),BZ,BRONZE);
    for(const s of[-1,1]){ball(.92,s*.8,3.2,.78,BZ,1,.78,.52,BRONZE,20);for(let i=0;i<3;i++)ball(.36,s*.36,2.35-i*.45,.86-i*.06,BZ,1.05,.68,.5,BRONZE,12);
      put(k,new T.TorusGeometry(.92,.05,6,seg(24)).scale(1,.8,.5),GOLD,GILT,s*.8,3.2,.8)}
    // the plug in his chest
    tip(k,0,3.05,1.22,PI/2,0,0,()=>turn(k,[[.3,-.1],[.34,.02],[.24,.08],[.2,.03],[0,.03]],0,0,0,GOLD,GILT,18));
    // a belt, and a skirt of plates
    put(k,sweep([[1.24,.72],[1.33,.76],[1.33,1.04],[1.24,1.08]],0,TAU,seg(34)).scale(1.05,1,.76),GOLD,GILT);
    for(let i=0;i<(small?14:22);i++){
      const n=small?14:22,a=(i+.5)/n*TAU;
      tip(k,S(a)*1.32,.7,C(a)*.96,0,a,0,()=>tip(k,0,0,0,-.35*Math.max(0,C(a))-.12,0,0,()=>{put(k,hewn(.4,1.15,.1,.04),i%2?DEEP:BZ,BRONZE,0,-.5,0);ball(.1,0,-.85,.07,GOLD,1,1,.5,GILT,8)}))
    }
  });
  LIMBS.forEach(([a,b],i)=>limb(a,b,i<4?i%2?[.46,.5,.4,.33]:[.58,.62,.5,.42]:i%2?[.58,.64,.46,.36]:[.8,.82,.7,.56]));
  for(const s of[-1,1]){
    ball(.86,s*1.95,4.98,-.95,BZ,1,.95,1,BRONZE,22);
    tip(k,s*2.02,5.02,-.95,0,0,-s*.62,()=>{for(let i=0;i<3;i++)put(k,sweep([[.98-i*.02,-.1],[1,.02],[.7,.62-i*.02],[0,.85]],0,TAU,seg(22),{round:1}),i%2?GOLD:DEEP,i%2?GILT:BRONZE,0,.12-i*.24,0)})
  }
  joint(LIMBS[0][1],.5);joint(LIMBS[2][1],.5);joint(LIMBS[4][1],.7);joint(LIMBS[6][1],.7);
  // gold faces on his knees
  for(const i of[4,6]){const p=LIMBS[i][1];ball(.46,p[0],p[1]+.36,p[2]+.42,GOLD,1,1.1,.7,GILT,14)}
  hand(PALM.map((v,i)=>v-(i==1?.32:0)),-.35,-.12,.28,1.15);
  hand([3.42,.4,.95],.3,.35,-.2,1.1);
  // feet in sandals
  for(const[x,y,z,ry,rx]of[[-1.65,.55,6.35,-.12,-.75],[1.5,.28,4.95,.1,0]])tip(k,x,y,z,rx,ry,0,()=>{
    put(k,hewn(.98,.2,2.1,.08),INK,SMOOTH,0,-.16,.35);
    put(k,new T.SphereGeometry(.6,seg(18),seg(12)).scale(.78,.62,1.5),BZ,BRONZE,0,.12,.25);
    for(let i=0;i<5;i++)ball(.15,(i-2)*.19,.02,1.12-.06*Math.abs(i-1.4),BZ,1,.9,1.5,BRONZE,8);
    for(let i=0;i<3;i++)put(k,new T.TorusGeometry(.5,.05,6,seg(18),PI).scale(1,.95,1),WINE,SMOOTH,0,0,-.2+i*.45)
  });
  // the old nail in his heel that kept his one vein shut
  tip(k,-1.62,.4,5.75,PI/2+.6,0,0,()=>turn(k,[[.05,-.3],[.05,.2],[.17,.22],[.17,.3],[0,.36]],0,0,0,GOLD,GILT,10));
  turn(k,[[.55,0],[.48,.3],[.5,.75],[0,.8]],...NECK.map((v,i)=>v-(i==1?.55:0)),DEEP,BRONZE,20);
  k.o=o;
  const at=p=>{const v=new T.Vector3(...p).applyMatrix4(GIANT);return[v.x,v.y,v.z]};
  LIMBS.forEach(([a,b],i)=>K.bar(at(a),at(b),i<4?.55:.8));
  K.bar(at([0,1.3,0]),at([0,4.4,-.7]),1.6);K.bar(at([-1.6,4.9,-.95]),at([1.6,4.9,-.95]),.9);K.bar(at(NECK),at([0,6.9,-1.1]),1)
}
// his head, round the top of his neck: a helmet with a dark gap, a crest of red horsehair
const head=q=>{
  k=q;
  tip(k,0,.62,.1,0,0,0,()=>{
    ball(.8,0,0,0,INK,.92,1.05,.95,SMOOTH,18);
    const arc=(P,a0,a1,c=BZ,kd=BRONZE)=>put(k,sweep(P,a0,a1,seg(Math.max(4,Math.ceil((a1-a0)*6))),{round:1}).scale(.94,1,1.06),c,kd);
    arc([[.93,.2],[.95,.42],[.84,.78],[.52,1.06],[0,1.18]],0,TAU);
    arc([[.93,.2],[1.02,.2],[1.02,.32],[.94,.34]],0,TAU,GOLD,GILT);
    arc([[.9,-.16],[.93,.2]],.72,TAU-.72);
    arc([[1.02,-.42],[.99,-.05],[.96,.24]],-.085,.085,GOLD,GILT);
    for(const s of[0,1]){
      const f=a=>s?TAU-a:a,A=(P,a,b,c,kd)=>arc(P,Math.min(f(a),f(b)),Math.max(f(a),f(b)),c,kd);
      A([[.72,-1.05],[.88,-.62],[.91,-.14]],.13,1.5);
      A([[.93,-.14],[.99,-.14],[.99,-.06],[.93,-.06]],.13,.74,GOLD,GILT);
      A([[1,-1.02],[.96,-.7],[.9,-.14]],1.5,PI)
    }
    // the crest
    const N=small?14:30;
    for(let i=0;i<N;i++){const a=-.95+i/(N-1)*3.1;tip(k,0,.1,0,-a,0,0,()=>{box(k,.1,.24,.2,0,1.12,0,GOLD,.02,GILT);put(k,hewn(.26,.75+.12*S(i*2.1),.22,.05),tone(WINE,i,.16),SMOOTH,0,1.55,0)})}
  })
};
const eyes=q=>{k=q;for(const s of[-1,1])put(k,new T.SphereGeometry(.17,10,8).scale(1.25,.8,.5),'#ffd27a',GLASS,s*.32,.66,.86,0,s*.33,s*.12,1)};

/* ---------- round about ---------- */
function rocks(g){
  // what he leans on
  const at=(x,y,z,s,id)=>{
    const v=new T.Vector3(x,y,z).applyMatrix4(GIANT);
    blk(k,s*1.5,s*1.2,s*1.3,v.x,v.y,v.z,tone('#5c4c4a',id,.2),hash(id,1)*.5-.25,hash(id,2)*3,hash(id,3)*.5-.25,.16,SMOOTH);
    K.post(v.x,v.z,s*.72,v.y-s*.6,v.y+s*.55)
  };
  [[0,1,-2.9,2.3],[-1.9,.6,-2.7,1.8],[1.9,.7,-2.8,1.9],[.3,3,-3,1.7],[-1.1,2.6,-3.2,1.5],[1.4,2.7,-3.1,1.4],[3.1,.3,-1.9,1.2],[-3.1,.3,-1.7,1.3],[.2,4.2,-3,1.1]].forEach((p,i)=>at(...p,i));
  rubble(k,8.5,-6.5,10,2.4,1.1,g(8.5,-6.5));rubble(k,-9.5,-5,8,2.2,1,g(-9.5,-5));
  // the rim of the lava pool
  const[x,z,r]=POOL;
  for(let i=0;i<(small?14:26);i++){
    const n=small?14:26,a=i/n*TAU,R=r*(1.02+.1*hash(i,4)),X=x+S(a)*R,Z=z+C(a)*R*.86,s=.55+.6*hash(i,5);
    if(X>-9.8&&Math.abs(Z-4.2)<1.5)continue;
    blk(k,s*1.5,s,s*1.2,X,g(X,Z)+s*.16,Z,tone('#4a4046',i,.2),hash(i,6)*.6-.3,a,hash(i,7)*.6-.3,.2,SMOOTH)
  }
  lamp(x,1.4,z,0,15,'#ff6a22',3);
  for(const s of[-1,1])brazier(k,s*4.3,g(s*4.3,10.8)-.1,10.8,.85,13,EMBER);
  for(let i=0;i<(small?8:20);i++){
    const X=(i%2-.5)*1.7+(hash(i,1)-.5)*.2,Z=10+Math.floor(i/2)*1.45;
    if(hash(i,5)<.15)continue;
    blk(k,1.6,.3,1.35,X,g(X,Z)-.05+hash(i,2)*.05,Z,ASH,(hash(i,3)-.5)*.08,(hash(i,4)-.5)*.08,0,.05,SMOOTH)
  }
  const RED=['#c9402f','#e0683a','#d9534a'];
  for(let i=0;i<(small?14:44);i++){
    const a=i*2.399,q=10.6+hash(i,31)*7,X=S(a)*q,Z=C(a)*q;
    if(Math.abs(X)<3&&Z>0||Math.hypot(X-x,Z-z)<r+1.4||X>8&&Math.abs(Z-3)<8)continue;
    if(i%3)sprig(X,g(X,Z)-.06,Z,hash(i,33),hash(i,34),1.1);else for(let j=0;j<4;j++)grow('tubes',X+S(j*1.9)*.7,g(X,Z)-.05,Z+C(j*1.9)*.7,1.1+hash(i,j)*.9,RED[(i+j)%3])
  }
}
/* ---------- what moves ---------- */
const hammer=q=>{ // its axle is the middle, the head hangs over the anvil
  k=q;
  const l=PIVOT[0]-ANVIL[0];
  tip(k,0,0,0,0,0,PI/2,()=>turn(k,[[.12,-1.9],[.2,-1.8],[.2,-.5],[.27,-.3],[.27,.3],[.2,.5],[.17,l-.4],[.17,l+.2],[0,l+.25]],0,0,0,DEEP,BRONZE,14));
  box(k,1.05,1.7,1.2,-l,.02,0,BZ,.14,BRONZE);
  for(const y of[-.55,.55])box(k,1.13,.16,1.28,-l,y,0,GOLD,.04,GILT);
  tip(k,1.75,0,0,0,0,0,()=>{ball(.62,0,0,0,DARK,1,1,1,SMOOTH,14);put(k,new T.TorusGeometry(.63,.07,6,seg(20)).rotateY(PI/2),GOLD,GILT)})
};
const zeus=q=>{k=q;bolt(3.1,1)};
const cold=q=>{k=q;bolt(3.1,.32,'#ffa457')}; // not finished yet: only red hot
// the way it goes up: h high, a crooked line with side shoots
const strike=q=>{
  k=q;
  const P=[[0,0,0]];
  for(let i=1;i<=13;i++)P.push([(hash(i,81)-.5)*4.2*(1-i/26),i*4.4,(hash(i,82)-.5)*4.2]);
  const go=(L,r)=>{for(let i=0;i<L.length-1;i++)along(L[i],L[i+1],l=>put(k,new T.CylinderGeometry(r*(1-(i+1)/L.length*.7),r*(1-i/L.length*.7),l*1.03,6),'#d8f6ff',GLASS,0,l/2,0,0,0,0,1))};
  go(P,.42);
  for(const i of[3,5,8]){const a=hash(i,83)*TAU,L=[P[i]];for(let j=1;j<5;j++)L.push([P[i][0]+S(a)*j*2+(hash(i,j)-.5)*1.6,P[i][1]+j*2.3,P[i][2]+C(a)*j*2+(hash(j,i)-.5)*1.6]);go(L,.2)}
};
/* the lava, for the one effect that draws it (SMOKERS.geo): along FLOW, and the pool. floor(x,z) is the ground */
function lava(floor){
  const P=[],A=[],Q=[],I=[],W=6;
  FLOW.forEach((p,i)=>{
    const a=FLOW[Math.max(0,i-1)],b=FLOW[Math.min(FLOW.length-1,i+1)],dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
    for(let j=0;j<=W;j++){
      const u=j/W*2-1,x=p[0]-dz/l*u*p[3],z=p[2]+dx/l*u*p[3];
      P.push(x,p[1],z);
      A.push(Math.abs(u)*.92,.25);
      Q.push(x,z);
      if(i&&j){const n=i*(W+1)+j;I.push(n-W-2,n-W-1,n-1,n-1,n-W-1,n)}
    }
  });
  const n0=P.length/3,[x,z,r]=POOL,N=6,M=30;
  P.push(x,Math.max(.1,floor(x,z)+.12),z);A.push(0,.25);Q.push(x,z);
  for(let j=1;j<=N;j++)for(let i=0;i<M;i++){
    const a=i/M*TAU,X=x+S(a)*r*j/N,Z=z+C(a)*r*.86*j/N;
    P.push(X,Math.max(floor(X,Z)+.1,.1),Z);
    A.push(j/N,.25);
    Q.push(X,Z);
    const n=n0+1+(j-1)*M;
    if(j==1)I.push(n0,n+i,n+(i+1)%M);else I.push(n-M+i,n+i,n-M+(i+1)%M,n-M+(i+1)%M,n+i,n+(i+1)%M)
  }
  return[P,A,Q,I]
}
const site=NOOKKIT.add({id:'forge',name:'The Forge of Hephaestus',sub:'Zeus had his lightning made here. One bolt was never picked up.',
  hint:'Something in Ember Ridge is still hot from work.',region:'ember',x:276,z:-1068,ry:3.53,r:23,
  bare:[[0,0,12],[13,3,9],[-12.5,5.5,6],[0,14,7],[3,24,7]],stand:[1,5.2,27],look:[3.2,4.6,0],
  plan(){const p=new T.Vector3(...PALM).applyMatrix4(GIANT);return[p.x,p.y+.45,p.z]},
  cols:[[0,0,9,13],[13.2,0,4,9]],
  signs:[['RUSH ORDER: ZEUS',1.35,0,BASE+.52,ANVIL[2]+1.2,0,'#3a3036','#e6cf9c']],
  *build(o){
    small=o.small;
    const step=function*(n,at,r,f,see){k=o.open(n,at,r,see);f();yield o.part()};
    yield*step('forge floor',[0,1,0],12,()=>floor(o.g));
    yield*step('forge columns',[0,5,0],14,columns);
    yield*step('furnace',[0,5,-6],9,furnace);
    yield*step('forge workshop',[0,3,0],9,workshop,110);
    yield*step('Talos',[13,4,2],10,giant);
    yield*step('forge rocks',[0,2,4],24,()=>rocks(o.g))
  }});
return{BASE,ANVIL,PIVOT,MOUTH,GIANT,HEAD,NECK,PALM,POOL,site,hammer,head,eyes,zeus,cold,strike,lava}
})();
