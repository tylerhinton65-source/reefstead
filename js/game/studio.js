/* ---------- The photo studio: pictures of the game's own animals, subs, towers and corals, for its films and posters ----------
   One global: STUDIO. The theater film and the posters (js/reels.js) and the television (js/game/home.js) are put together from these,
   so what is on a screen looks as good as what swims past the window, and changes along with it.
   STUDIO.get(name) gives the pictures of a set once they are taken, and asks for them until then. STUDIO.step() takes one picture:
   call it once a frame while a screen is close by. It uses snap (loading.js), so there is no new effect to prepare. */
const STUDIO=(()=>{
const done={},wish=[],TAU=Math.PI*2;
let now=null;
// one animal of a kind that is usually drawn many at a time. name: the numbers its effect asks for (fi, wv, jw)
function lone(geo,mat,name,color){
  const g=new T.BufferGeometry;
  g.setIndex(geo.index);
  for(const k in geo.attributes)if(!geo.attributes[k].isInstancedBufferAttribute)g.setAttribute(k,geo.attributes[k]);
  const a=name&&new T.InstancedBufferAttribute(new Float32Array(3),3);
  if(a)g.setAttribute(name,a);
  const m=new T.InstancedMesh(g,mat,1);
  m.setMatrixAt(0,new T.Matrix4);
  if(color)m.setColorAt(0,new T.Color(color));
  m.frustumCulled=false;
  m.userData.set=(...v)=>{
    a.array.set(v);
    a.needsUpdate=true
  };
  return m
}
const group=(...L)=>{
  const g=new T.Group;
  g.add(...L);
  return g
};
const swim=(geo,mat,name,hard,fat=1)=>()=>{
  const m=lone(geo(),mat,name);
  m.scale.x=fat;
  return{g:group(m),frame:u=>m.userData.set(u*TAU,hard,0)}
};
const local=id=>LOCALS.KINDS.find(k=>k.id==id).calm.im.geometry;
// arms for a singer: a tube that gets thinner, with suckers, and a microphone at the end of each
function arm(k,P,r,c){
  const way=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(way,48,1,14),p=g.attributes.position,o=new T.Vector3,n=15;
  const thick=u=>r*Math.pow(1-u*.86,.9);
  for(let i=0;i<p.count;i++){
    const u=Math.floor(i/n)/48;
    way.getPointAt(u,o);
    p.setXYZ(i,o.x+(p.getX(i)-o.x)*thick(u),o.y+(p.getY(i)-o.y)*thick(u),o.z+(p.getZ(i)-o.z)*thick(u))
  }
  k.add(g,c);
  for(let i=2;i<26;i++){
    const u=i/27;
    way.getPointAt(u,o);
    k.sp(thick(u)*.42,o.x,o.y-thick(u)*.25,o.z+thick(u)*.82,'#ffe3cd',0,1,1,.5,10)
  }
  const e=P.at(-1);
  k.at(e[0],e[1],e[2]+r*.3,0,()=>{
    k.cy(.032,.024,.26,0,.06,0,'#23252c',0,18);
    k.sp(.062,0,.23,0,'#c9d2d6',0,1,1.1,1,22);
    k.to(.05,.011,0,.185,0,'#d0a556',0,Math.PI/2,0,TAU,24)
  })
}
// things that only stand still: put together with the ordinary Kit
const still=f=>{
  const k=new Kit;
  f(k);
  return build(bakeKit(k),false)
};
/* A set: size of the pictures, how many, where the camera is (turn, up), how close (air), and what stands in it.
   once: a big one that is used for one poster, and let go after that. own: made for this picture alone */
const SETS={
  angler:{size:[420,340],n:12,turn:-1.05,up:.08,make:swim(()=>local('angler'),mFish,'fi',.55,FISHKIT.FAT.angler)},
  whale:{size:[960,400],n:1,turn:-1.3,up:-.06,make:swim(()=>WHALE.im.geometry,mWhale,'wv',0)},
  clown:{size:[150,110],n:6,turn:-1.35,up:.05,make:swim(()=>minnows[0].im.geometry,mFish,'fi',.6)},
  tang:{size:[150,110],n:6,turn:-1.35,up:.05,make:swim(()=>local('tang'),mFish,'fi',.6)},
  jelly:{size:[200,330],n:12,turn:0,up:.12,make(){
    const m=lone(jelly.geometry,jelly.material,'jw','#ffffff');
    return{g:group(m),frame:u=>m.userData.set(u,0,0)}
  }},
  minnow:{size:[640,420],n:1,turn:-1.02,up:.12,make(){
    const{g}=PLAYERSUB.make(k=>build(bakeKit(k)),{small:true});
    // without the beams of its lamps and the shine on its glass, which only work in front of something, and without its screens
    const L=[];
    g.traverse(m=>{if(m.isMesh&&(m.material.blending==T.AdditiveBlending||m.material.isMeshBasicMaterial))L.push(m)});
    for(const m of L)m.removeFromParent();
    return{g}
  }},
  star:{size:[900,760],n:1,once:1,turn:-.72,up:.1,make:swim(()=>local('angler'),mFish,'fi',.4,FISHKIT.FAT.angler)},
  kraken:{size:[900,860],n:1,once:1,own:1,turn:0,up:.02,make(){
    const b=new T.Mesh(CREATURES.octopus(!coarse,true).geo(),mHull.clone());
    b.material.onBeforeCompile=mHull.onBeforeCompile;
    b.material.customProgramCacheKey=mHull.customProgramCacheKey;
    b.material.color.set('#ff7a3a');
    b.scale.setScalar(1.35);
    return{keep:b,g:group(b,still(k=>{
      for(let i=0;i<8;i++){
        const s=i%2?1:-1,j=i>>1;
        arm(k,[
          [[s*.1,-.06,.1],[s*.42,-.3,.2],[s*.78,-.02,.2],[s*.74,.5,.16],[s*.5,.86,.2],[s*.62,1.16,.22]],
          [[s*.12,-.1,.12],[s*.5,-.44,.24],[s*1.0,-.22,.24],[s*1.1,.28,.2],[s*.98,.56,.24]],
          [[s*.1,-.14,.14],[s*.44,-.6,.3],[s*.98,-.62,.3],[s*1.32,-.3,.26],[s*1.36,-.02,.3]],
          [[s*.07,-.16,.16],[s*.24,-.62,.36],[s*.46,-.86,.42],[s*.78,-.84,.46],[s*.9,-.62,.5],[s*.74,-.46,.52]]
        ][j],.115,'#e8662e')
      }
    }))}
  }},
  don:{size:[820,900],n:1,once:1,own:1,turn:-.34,up:.02,from:[-6,4,4],make(){
    const f=group(lone(GROUPERS.im.geometry,mFish,'fi'),lone(GROUPERS.jaw.geometry,mFish,'fi'));
    f.scale.x=1.35;
    f.rotation.x=.1;
    const S=Math.sin,C=Math.cos,SUIT='#1b1c22',SHIRT='#efe8d8';
    return{keep:f,g:group(f,still(k=>{
      // shoulders in a dark suit, a white shirt, a bow tie, a rose, and a hat with a band
      k.la([[.2,-.25],[.24,-.27],[.4,-.34],[.62,-.46],[.7,-.62],[.68,-.95],[.62,-1.3],[0,-1.3]],0,0,.12,SUIT,0,48,17);
      k.o.scale(new T.Vector3(1,1,1));
      k.add(new T.SphereGeometry(.5,30,24,0,TAU),SHIRT,0,k.m(0,-.72,.42,0,0,0,.36,.98,.72),17);
      for(const s of[-1,1]){
        k.sp(.1,s*.09,-.36,.62,'#7c1f2a',0,1,.62,.5,20,0,s*.2)
      }
      k.sp(.038,0,-.36,.67,'#9a2a36',0,1,1,.7,16);
      for(let i=0;i<9;i++)k.sp(.045,.4+S(i*2.4)*.035*Math.sqrt(i/3),-.62+C(i*2.4)*.035*Math.sqrt(i/3),.66+(9-i)*.004,i%2?'#c8232f':'#e0444e',0,1,1,.6,12);
      for(let i=0;i<3;i++)k.sp(.014,0,-.6-i*.16,.83-i*.01,'#d0a556',0,1,1,.5,12);
      k.at(0,.3,.16,0,()=>{
        const o=k.o;
        k.o=o.clone().multiply(k.m(0,0,0,-.16,0,.06,1,1,1.12));
        k.la([[0,-.012],[.44,.03],[.47,.05],[.46,.062],[.27,.025],[.265,.1],[.25,.25],[.2,.31],[.1,.285],[0,.27]],0,0,0,'#26262e',0,48,17);
        k.la([[.272,.02],[.278,.04],[.268,.1],[.262,.1]],0,0,0,'#7c1f2a',0,48,17);
        k.o=o
      })
    }))}
  }},
  pipes:{size:[900,760],n:1,once:1,own:1,turn:.3,up:.12,make:()=>({g:still(k=>{
    // a burst pipe with a wheel and a gauge, and all there is to fix it with
    const S=Math.sin,C=Math.cos,PIPE='#5f7c86',DARK='#33474f',BRASS='#d0a556';
    const flange=(x,y,rz)=>{
      k.add(new T.CylinderGeometry(.27,.27,.07,32),DARK,0,k.m(x,y,0,0,0,rz),2);
      for(let i=0;i<8;i++){const a=i*TAU/8;rz?k.sp(.028,x+.045,y+S(a)*.225,C(a)*.225,BRASS,0,.6,1,1,8):k.sp(.028,x+S(a)*.225,y+.045,C(a)*.225,BRASS,0,1,.6,1,8)}
    };
    k.pipe([[-1.5,1.1,0],[-.5,1.1,0],[-.12,1.08,0],[0,.92,0],[0,.4,0],[0,-.1,0]],.17,PIPE,0);
    k.pipe([[0,.92,0],[.12,1.08,0],[.5,1.1,0],[1.5,1.1,0]],.17,PIPE,0);
    for(const x of[-.75,-.66,.75,.66])flange(x,1.1,Math.PI/2);
    flange(0,.16,0);
    flange(0,.07,0);
    // the wheel
    k.cy(.03,.03,.3,-1.12,1.36,.0,DARK,0,12);
    k.to(.24,.032,-1.12,1.52,0,'#d9512f',0,Math.PI/2-.25,0,TAU,40);
    for(let i=0;i<4;i++)k.st([-1.12,1.52,0],[-1.12+S(i*TAU/4)*.23,1.52-C(i*TAU/4)*.055,C(i*TAU/4)*.23],.018,'#d9512f',8);
    // the gauge, well into the red
    k.cy(.03,.03,.2,1.12,1.33,0,DARK,0,12);
    k.cy(.2,.2,.09,1.12,1.55,.02,BRASS,0,36,Math.PI/2);
    k.cy(.17,.17,.095,1.12,1.55,.022,'#f4efdf',.1,36,Math.PI/2);
    for(let i=0;i<9;i++){const a=-2.1+i*.525;k.bx(.012,.04,.01,1.12+S(a)*.135,1.55+C(a)*.135,.073,i>6?'#d9302f':DARK,0,0,0,-a)}
    k.st([1.12,1.55,.078],[1.12+S(2)*.13,1.55+C(2)*.13,.078],.009,'#d9302f',6);
    k.sp(.022,1.12,1.55,.08,DARK,0,1,1,.5,12)
  })})},
  bucket:{size:[520,420],n:1,once:1,own:1,turn:.35,up:.3,make:()=>({g:still(k=>{
    // a hard hat afloat with a wrench in it
    const S=Math.sin,C=Math.cos;
    k.la([[.5,.0],[.66,-.02],[.68,.01],[.66,.035],[.5,.05],[.49,.16],[.42,.34],[.27,.47],[.1,.52],[0,.525]],0,0,0,'#ffc928',0,48,21);
    k.add(new T.TorusGeometry(.47,.04,10,30,Math.PI),'#ffd95e',0,k.m(0,.06,0,0,Math.PI/2,0,1,1,1),21);
    for(const s of[-1,1])k.add(new T.TorusGeometry(.43,.026,10,30,Math.PI),'#ffd95e',0,k.m(s*.17,.06,0,0,Math.PI/2),21);
    k.cy(.1,.1,.04,0,.26,.46,'#f4efdf',0,24,Math.PI/2-.35);
    k.sp(.04,0,.27,.49,'#d9512f',0,1,1,.5,14);
    k.at(.62,.08,.42,.5,()=>{
      k.rb(.62,.075,.05,.02,0,0,0,'#c3ced3',0,0,2);
      k.to(.1,.036,.37,0,0,'#c3ced3',0,0,.6,TAU*.8,26);
      k.to(.075,.03,-.36,0,0,'#c3ced3',0,0,0,TAU,26)
    })
  })})}
};
['stag','tubes','fans','brains'].forEach((id,i)=>SETS[id]={size:[320,260],n:1,turn:.4,up:.12,make:()=>({g:group(lone(CORALS[i][1]||CORALS[i][0],mRock))})});
SETS.rock={size:[420,300],n:1,turn:.6,up:.2,make:()=>({g:group(lone(decor.find(d=>d.rock).im.geometry,mRock))})};
SETS.kelp={size:[220,620],n:1,turn:.4,up:0,make(){
  const d=decor.find(d=>d.im.material==mKelp);
  return{g:group(lone(d.hi?d.hi.geometry:d.im.geometry,mKelp,'','#ffffff'))}
}};

function shoot(){
  const{s,o,L}=now,i=L.length;
  if(!now.cam){
    const b=new T.Box3().setFromObject(o.g),c=b.getCenter(new T.Vector3),r=new T.Vector3,k=now.cam=new T.PerspectiveCamera(18,s.size[0]/s.size[1],.1,900);
    // far enough away that every corner of its box is in the picture
    const away=new T.Vector3(Math.sin(s.turn)*Math.cos(s.up),Math.sin(s.up),Math.cos(s.turn)*Math.cos(s.up));
    k.position.copy(c).add(away);
    k.lookAt(c);
    k.updateMatrixWorld();
    let d=0;
    const tall=Math.tan(9*Math.PI/180);
    for(let j=0;j<8;j++){
      r.set(j&1?b.max.x:b.min.x,j&2?b.max.y:b.min.y,j&4?b.max.z:b.min.z).applyMatrix4(k.matrixWorldInverse);
      d=Math.max(d,Math.max(Math.abs(r.x)/tall/k.aspect,Math.abs(r.y)/tall)+r.z+1)
    }
    k.position.copy(c).addScaledVector(away,d*(s.air||.98));
    k.updateMatrixWorld()
  }
  if(o.frame)o.frame(i/s.n);
  const c=document.createElement('canvas');
  [c.width,c.height]=s.size;
  c.getContext('2d').drawImage(snap(o.g,now.cam,{
    size:s.size,
    raw:true,
    last:i==s.n-1,
    from:s.from||[Math.sin(s.turn+.7)*5,8,Math.cos(s.turn+.7)*5],
    bright:2.6,
    hemi:1.2,
    ground:0x5f8f9f
  }),0,0);
  L.push(c);
  if(L.length<s.n)return;
  done[now.id]=L;
  if(s.own){
    if(o.keep)o.keep.removeFromParent();
    o.g.traverse(m=>{if(m.geometry)m.geometry.dispose()})
  }
  now=null
}
// the city at night comes from a script of its own, fetched when a film is close by
let city=null;
function fetchCity(){
  if(city)return;
  city=document.createElement('script');
  city.src='art/city-film.js';
  document.head.append(city)
}
return{
  SETS,
  get(id){
    if(id=='city')fetchCity();
    else if(!done[id]&&!wish.includes(id))wish.push(id);
    return done[id]
  },
  // the pictures of a poster, once it is painted
  drop(id){
    if(SETS[id].once)delete done[id];
    const i=wish.indexOf(id);
    if(i>=0)wish.splice(i,1)
  },
  city(src){
    const i=new Image;
    i.onload=()=>{done.city=[i]};
    i.src=src
  },
  // true while there is work to do
  step(){
    if(now)shoot();
    else{
      const id=wish.find(q=>!done[q]);
      if(!id)return false;
      const s=SETS[id];
      now={id,s,o:s.make(),L:[]}
    }
    return true
  }
}
})();
