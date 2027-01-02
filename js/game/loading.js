/* ---------- Getting ready: effects first, then the menu, then the small pictures ---------- */
// The graphics card has to prepare every effect before the first picture. Doing that inside a frame freezes
// the whole browser, so ask for all of them at once and let the page breathe until they are done.
const SPARE=[...UNDERCOAT.spare,...MINELIGHT.spare,...CRAG.spare,mLeaf,mPane,mGhost,...HOME.spare,...MAKING.spare,SLIPWAY.mPool,...DEPOT.mats,...OUTSIDE.spare,...POWER.mats,...LEAKS.mats,...TROUBLE.mats,...CURRENTS.spare,...RUINS.spare,...VEIL.spare,...MAGPIE.spare,...FLATTOP.spare,...PAINTED.spare,...CHIMES.spare,...BONES.spare,...UNDER.spare,...PORT.spare,...EDEN.spare,...LAZY.spare,...WONDERS.spare,...WEATHER.spare,...WAYPOINTS.spare]; // looks that only turn up later in play
const spareG=(()=>{const k=new Kit;k.bx(1,1,1,0,0,0,'#ffffff');return k.geo()})();
const breathe=()=>new Promise(r=>setTimeout(r,30));
// about how many times longer an effect takes than a small one, so the bar moves evenly. Measured with the Windows compiler
const HEAVY={build:14,land:16,stone:10,paint:10,plant:9};
const heavy=p=>HEAVY[(/"kinds":"(\w+)"/.exec(p.cacheKey)||/ruin/.test(p.cacheKey)&&[0,'stone']||/folk/.test(p.cacheKey)&&[0,'paint']||[])[1]]||1;
async function warm(tell){
  const G=gl.getContext(),side=G.getExtension('KHR_parallel_shader_compile'),t0=performance.now(),wait=ms=>new Promise(r=>setTimeout(r,ms)),seen=new Set,looks=[];
  const extra=new T.Group;
  for(const m of SPARE)extra.add(new T.Mesh(spareG,m));
  // the eels only get their colors once you are near
  const many=new T.InstancedMesh(spareG,mEel,1);
  many.setColorAt(0,new T.Color('#ffffff'));
  extra.add(many);
  extra.add(...FOLK.spare(spareG));
  extra.add(...CAST.spare());
  scene.add(extra);
  // one example of each look: many things share the same one
  scene.traverse(o=>{
    if(!o.material)return;
    const j=[o.material.uuid,o.type,!!o.isInstancedMesh,!!o.instanceColor].join();
    if(!seen.has(j)){seen.add(j);looks.push(o)}
  });
  fx.size(64,40); // a tiny picture is enough to get them ready
  for(let i=0;i<looks.length;i++){
    fx.warm(looks[i]);
    if(i%6==5){
      tell(i/looks.length*.05);
      await wait(0)
    }
  }
  fx.warmEnd();
  // most browsers prepare effects in the background and can say how far along they are
  while(side&&performance.now()-t0<90000){
    let all=0,done=0,left=0;
    for(const p of gl.info.programs){
      const k=heavy(p);
      all+=k;
      if(p.isReady())done+=k;else left++
    }
    tell(.05+done/all*.75);
    if(!left||G.isContextLost())break;
    await wait(60)
  }
  // then use each one once, a few at a time, with a breath in between so the page never locks up for long
  const c=cam.clone(false),px=new Uint8Array(4),lit=[];
  c.layers.set(9);
  scene.traverse(o=>{if(o.isLight)lit.push(o)});
  for(const l of lit)l.layers.enable(9);
  const shadow=gl.shadowMap.needsUpdate;
  gl.shadowMap.needsUpdate=false;
  for(let i=0;i<looks.length;i+=3){
    fx.touch(looks.slice(i,i+3),c,px);
    tell(.8+i/looks.length*.2);
    await wait(i%9?0:20) // long enough now and then for the bar to move
  }
  gl.shadowMap.needsUpdate=shadow;
  for(const l of lit)l.layers.disable(9);
  scene.remove(extra)
}

/* Small pictures of models for the build menu. They use the same number and kind of lights as the sea,
   so the effects prepared above are used again instead of making a second set. */
// o.size: another size than the menu's. o.raw: the picture itself, not its address. o.last: no more of this size, so let go of it
let snapS=null;
const snapL={};
function snap(g,c,o={}){
  if(!snapS){
    snapS=new T.Scene;
    snapS.environment=scene.environment;
    snapS.fog=new T.FogExp2(0,0);
    scene.traverse(l=>{
      if(!l.isLight)return;
      const q=l.clone(false);
      q.intensity=0;
      if(l==hemi)snapS.hemi=q;
      if(l==sun)snapS.sun=q;
      snapS.add(q);
      if(q.target){q.target.position.set(0,0,0);q.target.updateMatrixWorld()}
    });
  }
  const[W,Q]=o.size||[240,190],{t:snapT,c:snapC}=snapL[W+'x'+Q]||=(()=>{
    const c=document.createElement('canvas');
    c.width=W;
    c.height=Q;
    return{t:new T.WebGLRenderTarget(W,Q,{samples:4,colorSpace:T.SRGBColorSpace}),c}
  })();
  const{hemi:h,sun:s}=snapS,g0=U.uGlow.value,s0=U.uSun.value,d0=U.uDay.value,n0=gl.shadowMap.needsUpdate;
  h.color.set(0xffffff);
  h.groundColor.set(o.ground||0x9fc0c0);
  h.intensity=o.hemi||1.6;
  s.color.set(o.sun||0xffffff);
  s.intensity=o.bright||2.4;
  s.position.set(...(o.from||[4,8,6]));
  g.traverse(m=>{if(m.isPoints)m.visible=false;if(m.isMesh)m.receiveShadow=false});
  snapS.add(g);
  U.uGlow.value=.8;
  U.uSun.value=0;
  U.uDay.value=1;
  gl.shadowMap.needsUpdate=false;
  gl.setClearColor(0,0);
  gl.setRenderTarget(snapT);
  gl.clear();
  gl.render(snapS,c);
  const a=new Uint8Array(W*Q*4);
  gl.readRenderTargetPixels(snapT,0,0,W,Q,a);
  gl.setRenderTarget(null);
  gl.shadowMap.needsUpdate=n0;
  U.uGlow.value=g0;
  U.uSun.value=s0;
  U.uDay.value=d0;
  snapS.remove(g);
  // the card stores it upside down, with see-through parts darkened
  const x=snapC.getContext('2d'),I=x.createImageData(W,Q);
  for(let j=0;j<Q;j++)for(let i=0;i<W;i++){
    const p=(j*W+i)*4,q=((Q-1-j)*W+i)*4,A=a[p+3];
    if(!A)continue;
    const f=A==255?1:Math.pow(255/A,1/2.2);
    for(let e=0;e<3;e++)I.data[q+e]=a[p+e]*f;
    I.data[q+3]=A
  }
  x.putImageData(I,0,0);
  if(o.last){
    snapT.dispose();
    delete snapL[W+'x'+Q]
  }
  if(o.raw)return snapC;
  if(!o.square)return snapC.toDataURL();
  const m=document.createElement('canvas');
  m.width=m.height=Q;
  m.getContext('2d').drawImage(snapC,(Q-W)/2,0);
  return m.toDataURL()
}

const thumb={};
function cityThumb(t){
  const m=model(t),d=TYPES[t],z=Math.max(d.h*.58,d.r*.98),c=new T.PerspectiveCamera(24,1.26,1,400),E=[[mHull,1],[mFarm,.3],[mGlass,2.4]].map(([q,v])=>{const o=q.envMapIntensity;q.envMapIntensity=v;return[q,o]});
  m.rotation.y=.5;
  SOLAR.pose(m,t);
  c.position.set(0,d.h*.5+z*1.7,z*5.3);
  c.lookAt(0,d.h*.45,0);
  thumb[t]=snap(m,c);
  for(const[q,o]of E)q.envMapIntensity=o
}
// one at a time while the game is already running
function thumbs(){
  const L=Object.keys(TYPES);
  const next=()=>{
    const t=L.shift();
    if(!t)return;
    cityThumb(t);
    for(const i of document.querySelectorAll('#build img'))if(i.dataset.t==t)i.src=thumb[t];
    setTimeout(next,40)
  };
  next()
}

/* ---------- How much to draw: 0 is everything, 4 is the least ---------- */
// Three picture settings: High (0), Medium (2) and Low (3). Automatic picks among the same three. Two spare numbers: 1 is no longer used,
// and 4 is only for phones and chips built into the processor, when even Low is too much
const QW=['high','high','medium','low','lowest'],QK='reefstead-quality',QN={auto:'automatic',high:'high',medium:'medium',low:'low'},QL={high:0,medium:2,low:3};
const LEVELS=[ // sharpest picture, smooth edges, share of grass, how far fine detail and corals show, soft shading
  {dpr:1.5,aa:4,grass:1,fine:85,see:1,ao:.85},
  {dpr:1.25,aa:4,grass:.55,fine:60,see:.85,ao:.85},
  {dpr:1,aa:2,grass:.3,fine:42,see:.6,ao:0},
  {dpr:.85,aa:0,grass:.14,fine:28,see:.42,ao:0},
  {dpr:.65,aa:0,grass:.05,fine:18,see:.3,ao:0}
];
const jellies=jelly.count,lifeN=eels.children.map(m=>[m,m.count]),LIFE=[1,.85,.65,.5,.35];
let level=0,choice='auto',tSkip=0,known=false;
// from the third level down, small parts of rooms, furniture and parked subs are left out sooner
const closer=()=>[1,1,.75,.5,.35][level];
try{const q=JSON.parse(localStorage.getItem(QK));if(q&&QN[q.c])choice=q.c;known=!!q&&q.g===gpu&&q.v==2;level=known&&q.l||0;if(level==1)level=0}catch(e){}
const keepQ=()=>{try{localStorage.setItem(QK,JSON.stringify({v:2,c:choice,l:level,g:gpu}))}catch(e){}};
// a chip built into the processor starts low, a real card starts high. After that, carry on from last time,
// unless the game is now on a different card: what the old one managed says nothing about this one
const basicChip=/swiftshader|basic render|intel(?!.*\barc\b)/i.test(gpu);
if(basicChip){THRIFT.plainShadows();sun.shadow.mapSize.setScalar(2048)}
// A real card has pixels to spare: what slows it down is the number of things. So it leaves out small things first,
// and edges stay smooth. Without this the picture went blocky on a card that ran everything at full speed.
if(!coarse&&!basicChip){
  Object.assign(LEVELS[2],{dpr:1.25,aa:4});
  Object.assign(LEVELS[3],{dpr:1,aa:4});
  Object.assign(LEVELS[4],{dpr:.85,aa:2})
}
const STEPS=coarse||basicChip?[0,2,3,4]:[0,2,3],less=l=>STEPS.find(q=>q>l)??l,more=l=>STEPS.findLast(q=>q<l)??l;
const startLevel=()=>choice!='auto'?QL[choice]:known?level:basicChip?3:0;
function setQuality(l){
  level=clamp(l,0,LEVELS.length-1);
  const q=LEVELS[level];
  dpr=Math.min(devicePixelRatio||1,q.dpr);
  FINE=coarse?q.fine*.6:q.fine;
  SEE=coarse?q.see*.7:q.see;
  for(const c of carpets)c.g.userData.share(q.grass);
  PASTURE.share(q.grass);
  U.uFine.value=level<2?.06:0; // the finest bumps on stone
  U.uLeaf.value=[30,30,18,9,0][level]; // how near a kelp plant's leaves move on their own
  U.uWide.value=Math.min(1.8,Math.pow(q.grass,-.32)); // fewer blades, but wider, so patches stay full
  jelly.userData.most=Math.ceil(jellies*LIFE[level]);
  for(const[m,n]of lifeN)m.count=Math.ceil(n*LIFE[level]);
  fx.samples(q.aa);
  fx.ao(coarse?0:q.ao);
  size();
  T1.t=T1.n=T1.bad=0;
  tSkip=20;
  keepQ();
  qText()
}
/* Automatic quality, called every frame. Slow for two seconds in a row: draw less. Smooth for a while: try
   drawing more, and step back at once if that costs smoothness. `top` is the best level worth trying, and it
   opens up again after a wait that doubles each time, so one bad moment never leaves the picture dull for good.
   Seconds spent building something new (a game opening, a city going up, new effects) say nothing about the card
   and don't count: `rest` after a load, `made` for the rest. */
const T1={t:0,n:0,bad:0,good:0,slow:0,top:0,wait:0,again:30,trial:0,rest:0,busy:0,made:0,told:false,from:-1,was:0,cap:false};
try{if(+sessionStorage.getItem('again'))T1.top=known?level:0}catch(e){} // the graphics just gave up: don't climb back
// how long a frame may take before the picture gets plainer. A chip built into the processor stays on Low down to about 27 frames a second:
// the lowest setting is faster, but blocky (Tyler's laptop, Dec 28)
const tooSlow=()=>basicChip&&level==3?1/27:1/38;
function tune(raw){
  const q=T1,last=STEPS.at(-1),most=tooSlow(),up=basicChip&&level==4?1/42:1/55;
  if(choice!='auto'||document.hidden||raw>4)return;
  if(q.rest>0){
    q.rest-=Math.min(raw,.1);
    q.t=q.n=q.slow=q.bad=0;
    return
  }
  if(tSkip>0&&raw<.2){tSkip--;return}
  if(q.wait>0&&(q.wait-=raw)<=0)q.top=0;
  q.t+=raw;
  q.n++;
  if(raw>most)q.slow++;
  if(q.t<1||q.n<4)return;
  const f=q.t/q.n,slow=f>most&&q.slow>q.n/2; // one long hitch in a smooth second doesn't count
  q.t=q.n=q.slow=0;
  const made=gl.info.memory.geometries+gl.info.programs.length*5,building=Math.abs(made-q.made)>5;
  q.made=made;
  if(slow&&building&&q.busy++<15)return; // not for ever: then it really is too much
  if(!building)q.busy=0;
  if(q.trial>0){
    q.trial--;
    if(f>Math.max(1/50,basicChip?most:0)&&++q.bad>1){ // drawing more was too much here
      q.trial=q.good=0;
      ceiling(less(level));
      return setQuality(less(level))
    }
    else if(f<=Math.max(1/50,basicChip?most:0))q.bad=0;
    return
  }
  q.good=f<up?q.good+1:0;
  if(!slow){
    q.bad=0;
    if(f<most){q.from=-1;q.cap=false}
    if(q.good>=5&&level>q.top){
      q.good=0;
      setQuality(more(level));
      q.trial=4
    }
    return
  }
  if(q.cap&&f<.045||++q.bad<2)return;
  if(q.from<0){q.from=level;q.was=f}
  if(level<last){
    const l=f>.07?less(less(level)):less(level);
    ceiling(less(level));
    setQuality(l);
    return tellLess()
  }
  // drawing the least didn't help, so something else sets the pace, such as a browser saving battery at 30 frames
  if(q.from<last&&q.was<.045&&f>q.was*.9){
    q.cap=true;
    q.top=0;
    q.wait=0;
    setQuality(q.from)
  }
}
function ceiling(l){
  T1.top=Math.min(l,LEVELS.length-1);
  T1.wait=T1.again;
  T1.again=Math.min(T1.again*2,480)
}
// call this when a lot is about to be built at once
function restTune(s=8){T1.rest=Math.max(T1.rest,s)}
// once each time you play, so a plainer picture is never a riddle
function tellLess(){
  if(T1.told||menuUp||level<2)return;
  T1.told=true;
  say('Drawing a little less to stay smooth. You can choose Picture quality in the pause menu')
}
const qText=()=>option('mQual','Picture quality',QN[choice]+(choice=='auto'?`, now ${QW[level]}`:''));
qText();
$('mQual').onclick=()=>{
  const K=Object.keys(QN);
  pickQuality(K[(K.indexOf(choice)+1)%K.length])
};
function pickQuality(c){
  choice=c;
  known=false; // choosing again starts fresh
  T1.top=T1.wait=0;
  setQuality(startLevel());
  qText()
}

/* ---------- If the graphics card gives up, save, draw less and start again ---------- */
cv.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  run=false;
  save();
  level=Math.min(LEVELS.length-1,level+2);
  keepQ();
  let n=0;
  try{n=+sessionStorage.getItem('again')||0;sessionStorage.setItem('again',n+1)}catch(_){n=9}
  const p=document.createElement('div');
  p.id='gone';
  p.textContent=n<2?'The graphics had to restart. Your game is saved. Reopening…':`The graphics keep stopping on this computer. Your game is saved. Close other games and programs, then reopen ${GAMENAME}.`;
  document.body.append(p);
  if(n<2)setTimeout(FRESH.again,1800)
});
