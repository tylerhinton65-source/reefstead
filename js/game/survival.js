/* ---------- Survival: three materials, a tank of air, and a pod to come home to ---------- */
const RK=['iron','sand','copper'],RN={iron:'Iron',sand:'Sand',copper:'Copper'},RCOL={iron:'#c2552f',sand:'#e3c67c',copper:'#2a9f83'};
// how much the bag holds; the big satchel blueprint raises it
Object.defineProperty(window,'BAG',{get:()=>LOOT.n.bag,configurable:true});
/* The game is a solo survival builder now. true hides the city: the sandbox town, and in survival every city
   building except the ones in KEEP. Nothing is deleted; set it to false and the whole city is back. */
const SOLO=true,KEEP=['station','dock','turbine','solar'],solo=()=>SOLO&&G.story;
const COST={
  pods:[6,3,0],
  turbine:[5,0,4],
  kelp:[6,5,2],
  terrace:[10,8,2],
  station:[8,6,4],
  dock:[12,4,6],
  garden:[2,6,0],
  spire:[24,20,12],
  aqua:[12,24,6],
  market:[14,14,4],
  lab:[14,14,12],
  airplant:[18,10,10],
  tower:[30,40,12],
  yard:[30,6,16],
  vent:[34,10,30],
  dome:[20,50,8],
  solar:[4,6,3]
};
const AIR=120; // seconds of air in the first tank
const G={story:false,res:{iron:0,sand:0,copper:0},bag:{iron:0,sand:0,copper:0},air:AIR,tgt:null,grab:false,pulse:false,cool:0,warn:0,out:0};
const bagN=()=>RK.reduce((a,k)=>a+G.bag[k],0),airMax=()=>AIR+LOOT.n.air+5*Math.min(city.b.length-1+(SOLO?base.m.length:0),15);
const short=t=>{
  if(!G.story||G.dev||!COST[t])return'';
  const L=RK.map((k,i)=>[COST[t][i]-G.res[k],k]).filter(a=>a[0]>0);
  return L.length?'Needs '+L.map(a=>`${a[0]} more ${a[1]}`).join(' and '):''
};
const pay=(t,d)=>{if(G.story&&COST[t]&&!(G.dev&&d>0)){RK.forEach((k,i)=>G.res[k]=Math.max(0,G.res[k]-COST[t][i]*d));resHud()}};
const need=t=>solo()?0:G.story&&t=='spire'?20:TYPES[t].need;
function resHud(){
  $('res').replaceChildren(...RK.map(k=>{
    const d=document.createElement('span'),i=document.createElement('i');
    i.style.background=RCOL[k];
    d.append(i,`${RN[k]} ${G.dev?'∞':G.res[k]}`);
    if(G.bag[k]){const e=document.createElement('em');e.textContent=' +'+G.bag[k];d.append(e)}
    return d
  }),...(base.food?[(()=>{const d=document.createElement('span'),i=document.createElement('i');i.style.background='#6bb33a';d.append(i,`Food ${base.food}`);return d})()]:[]));
  $('sBag').textContent=`${bagN()}/${BAG}`;
  $('dBag').className=bagN()>=BAG?'low':'';
  if(!hold)drawTray();
  hud()
}
let gotT;const got=t=>{$('got').textContent=t;$('got').style.opacity=1;clearTimeout(gotT);gotT=setTimeout(()=>$('got').style.opacity=0,1100)};
// ore scattered over the reef; the first few sit close to the pod
const ores=(()=>{
  const L=[],add=(k,x,z,s)=>L.push({k,x,z,y:H(x,z),s,r:hash(x,z)*6.3,hp:3,back:0});
  [['iron',10,7],['iron',-11,9],['iron',4,-14],['sand',12,-6],['sand',-5,14],['sand',-14,-4],['copper',23,11],['copper',-21,-15],['copper',5,27],['iron',17,17],['sand',20,-12],['iron',-18,18]].forEach(a=>add(a[0],a[1],a[2],1));
  const C={iron:[78,16,104],sand:[66,16,92],copper:[62,30,106]};
  for(const k in C){
    const[n,a,b]=C[k];
    let c=0;
    for(let i=0;c<n&&i<900;i++){
      const q=hash(i*1.7+a,k.length*3.1)*6.283,r=a+(b-a)*Math.sqrt(hash(i*2.3+b,k.length*5.7)),x=Math.sin(q)*r,z=Math.cos(q)*r,y=H(x,z);
      if(y<-36||k=='sand'&&y<-18||Math.abs(H(x+1,z)-y)+Math.abs(H(x,z+1)-y)>1.3||L.some(o=>Math.hypot(o.x-x,o.z-z)<5)||VENTS.some(v=>Math.hypot(v.x-x,v.z-z)<5)||PLACES.sites.some(b=>Math.hypot(b.x-x,b.z-z)<TYPES[b.t].r+1)||decor.some(d=>d.rock&&d.L.some(o=>o.s>1.4&&Math.hypot(o.x-x,o.z-z)<o.s*1.3+.6)))continue;
      add(k,x,z,.75+hash(x,i)*.6);
      c++
    }
  }
  const S={};
  for(const k of RK){
    const K=new Kit;
    ORE[k](K,!coarse);
    const N=L.filter(o=>o.k==k),im=new T.InstancedMesh(K.geo(),mRock,N.length);
    im.castShadow=im.receiveShadow=true;
    im.frustumCulled=false;
    scene.add(im);
    const h=new T.Points(haloGeo(N.map(o=>[o.x,o.y+.7*o.s,o.z,RCOL[k],2.6])),mHalo);
    h.frustumCulled=false;
    scene.add(h);
    S[k]={N,im,h}
  }
  return{
    L,
    S,
    draw(){
      for(const k of RK){
        const{N,im,h}=S[k],z=h.geometry.attributes.size;
        N.forEach((o,i)=>{
          o.on=G.story&&o.hp>0&&!city.b.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<TYPES[b.t].r+1)&&!feetL.some(b=>Math.hypot(b.x-o.x,b.z-o.z)<b.r+.4);
          O.position.set(o.x,o.y-.08,o.z);
          O.rotation.set(0,o.r,0);
          O.scale.setScalar(o.on?o.s*(.55+.15*o.hp):0);
          O.updateMatrix();
          im.setMatrixAt(i,O.matrix);
          z.array[i]=o.on?2.6:0
        });
        im.instanceMatrix.needsUpdate=z.needsUpdate=true;
        im.visible=h.visible=G.story
      }
      NEEDS.draw();
      dirtyShadow=true
    }
  }
})();
const beam=(()=>{
  const m=new T.Mesh(new T.CylinderGeometry(.018,.03,1,8,1,true).translate(0,.5,0).rotateX(PI/2),new T.MeshBasicMaterial({color:new T.Color(.6,3,2.6),transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false})),
    b=new T.Mesh(new T.SphereGeometry(.09,12,8),new T.MeshBasicMaterial({color:new T.Color(2.5,3.5,3)}));
  m.visible=b.visible=false;
  scene.add(m,b);
  return{m,b}
})();
const bits=RK.reduce((a,k)=>{
  a[k]=Array.from({length:4},()=>{
    const K=new Kit;
    K.add(new T.IcosahedronGeometry(.11,1),RCOL[k],.25,null,13);
    const m=new T.Mesh(K.geo(),mRock);
    m.visible=false;
    m.userData.t=1;
    scene.add(m);
    return m
  });
  return a
},{});
function gather(dt){
  const p=D.p;
  G.cool-=dt;
  let best=null,bs=0;
  if(!hold&&!sel&&!bp&&!D.card)
    for(const o of ores.L){
      if(!o.on)continue;
      const x=o.x-p.x,y=o.y+.4*o.s-p.y,z=o.z-p.z,d=Math.hypot(x,y,z);
      if(d>6.2)continue;
      const c=(x*fw.x+y*fw.y+z*fw.z)/d,v=c-d*.03;
      if(c>(d<2.5?.2:.72)&&v>bs){bs=v;best=o}
    }
  G.tgt=best;
  const busy=best&&(G.grab||keys.KeyE||G.pulse);
  beam.m.visible=beam.b.visible=!!busy;
  if(busy){
    NEEDS.tip(va);
    vb.set(best.x+Math.sin(U.uT.value*31)*.12,best.y+.4*best.s,best.z+Math.cos(U.uT.value*27)*.12);
    beam.m.position.copy(va);
    beam.m.lookAt(vb);
    beam.m.scale.set(1,1,va.distanceTo(vb));
    beam.b.position.copy(vb);
    beam.b.scale.setScalar(.7+R()*.7);
    if(R()<dt*22)bubble(vb.x,vb.y,vb.z,1,.15);
    if(G.cool<=0){
      G.pulse=false;
      if(bagN()>=BAG){got('Bag is full. Head home.');G.cool=1.2}else{
        G.cool=.42/LOOT.n.cut;
        best.hp--;
        const n=best.hp<=0&&NEEDS.has('claw')&&bagN()<BAG-1?2:1;
        G.bag[best.k]+=n;
        const m=bits[best.k].find(m=>m.userData.t>=1)||bits[best.k][0];
        m.position.copy(vb);
        m.userData.t=0;
        m.visible=true;
        bubble(vb.x,vb.y,vb.z,5,.35);
        got(`+${n} ${best.k}`);
        SOUND.pick();
        if(best.hp<=0)best.back=240;
        ores.draw();
        resHud()
      }
    }
  }
  else G.pulse=false
}
function survive(dt){
  for(const k of RK)for(const m of bits[k])
    if(m.userData.t<1){
      m.userData.t+=dt*2.2;
      va.set(0,-.4,-.7).applyMatrix4(cam.matrixWorld);
      m.position.lerp(va,Math.min(1,dt*7));
      m.rotation.x+=dt*9;
      m.scale.setScalar(1.1-m.userData.t*.7);
      if(m.userData.t>=1)m.visible=false
    }
  let redraw=false;
  for(const o of ores.L)if(o.hp<=0&&(o.back-=dt)<0&&(!D.on||Math.hypot(o.x-D.p.x,o.z-D.p.z)>40)){o.hp=3;redraw=true}
  if(redraw)ores.draw();
  if(!D.on||G.out)return;
  NEEDS.step(dt);
  if(G.out)return;
  const p=D.p,mx=airMax()+(G.snack||0),
    full=SURFACE.air||WILDS.air||inS()||D.in||ride||city.b.some(b=>POWER.on(b)&&Math.hypot(b.x-p.x,b.z-p.z)<TYPES[b.t].r+4.5&&p.y<b.y+TYPES[b.t].h+5),
    near=full||D.dry||nearBase(p);
  if(near){
    // a base without power keeps you safe, but only fills half a tank
    G.air=Math.min(mx,Math.max(G.air,Math.min(full||POWER.roomOn(p)?mx:mx/2,G.air+dt*32)));
    G.warn=0;
    if(bagN()&&!ride&&!D.sub){ // in a sub it goes in the hold, see aboard.js
      const t=RK.filter(k=>G.bag[k]).map(k=>`${G.bag[k]} ${k}`).join(', ');
      RK.forEach(k=>{G.res[k]+=G.bag[k];G.bag[k]=0});
      got('Stored '+t);
      SOUND.store();
      resHud();
      save()
    }
  }
  else{
    if(G.dev)G.air=mx;else if(!ABOARD.breathe(dt,mx))G.air-=dt*LOOT.n.use;
    if(G.air<25&&G.warn<1){G.warn=1;SOUND.warn();say('Air is getting low. A building, an air plant or the surface refills it.')}
    if(G.air<10&&G.warn<2){G.warn=2;SOUND.warn();say('Ten seconds of air left')}
    if(G.air<=0)blackout()
  }
  $('sTank').textContent=Math.max(0,Math.ceil(G.air))+' s';
  $('dTank').className=G.air<25?'low':'';
  $('red').style.opacity=clamp((16-G.air)/16,0,1)*(.6+.25*Math.sin(U.uT.value*5))
}
function blackout(why='You blacked out. The pod reeled you in, and your bag is safe.'){
  G.out=1;
  G.grab=false;
  cancel();
  select(null);
  $('fade').style.opacity=1;
  setTimeout(()=>{if(!G.out)return;G.air=airMax();G.out=0;podIn();$('fade').style.opacity=0;say(why)},1100)
}
const podB=()=>city.b.find(b=>b.t=='pod');
function podCard(){
  if(!D.in)return;
  card('Life pod','Air is full and your finds are stored.',[['Swim out',podOut,'go'],[D.menu?'Close list':'Build',()=>{D.menu=!D.menu;diveUI();podCard()}],['Tools',()=>{NEEDS.bench();podCard()}],['Sleep',()=>{$('fade').style.opacity=1;setTimeout(()=>{city.time=.3;jump=null;grow(150);$('fade').style.opacity=0;say('Good morning')},1000)}]]);
  $('goal').hidden=false
}
function podIn(){
  const b=podB();
  if(!b)return;
  leaveSub();
  if(ride)stopRide();
  unlock();
  D.dry=false;
  D.sit=D.climb=null;
  G.snack=0;
  G.grab=false;
  G.tgt=null;
  beam.m.visible=beam.b.visible=false;
  if(!D.on){D.on=true;U.uFade.value.set(.4,1.6);cam.near=.06;size()}
  D.in=true;
  D.menu=D.cruise=false;
  D.v.set(0,0,0);
  D.yaw=b.r+PI;
  D.pit=-.02;
  hold&&cancel();
  sel&&select(null);
  diveUI();
  podCard()
}
function podOut(){
  const b=podB();
  snack();
  D.in=false;
  D.menu=false;
  D.p.set(b.x-Math.sin(b.r)*5.4,b.y+3,b.z-Math.cos(b.r)*5.4);
  D.yaw=b.r;
  D.pit=0;
  cancel();
  diveUI();
  $('goal').hidden=false;
  if(lastPtr!='touch')lock();
  if(!G.told){
    G.told=1;
    say(coarse?'Left thumb swims, right thumb looks. Hold Grab near ore.':'WASD to swim, Space and C for up and down. Hold the mouse button on ore and your multitool cuts it loose.')
  }
}
function inPod(dt){
  const b=podB(),t=U.uT.value,c=Math.cos(b.r),s=Math.sin(b.r),z=.05;
  cam.position.set(b.x+s*z,b.y+3.28+Math.sin(t*.8)*.012,b.z+c*z);
  D.p.copy(cam.position);
  cam.rotation.set(D.pit,D.yaw,Math.sin(t*.5)*.006,'YXZ');
  cam.updateMatrixWorld();
  fw.set(-Math.sin(D.yaw)*Math.cos(D.pit),Math.sin(D.pit),-Math.cos(D.yaw)*Math.cos(D.pit));
  V.now=22;
  V.x=V.gx=b.x;
  V.z=V.gz=b.z;
  V.yaw=V.gy=D.yaw;
  torch.intensity=0;
  $('aimT').textContent=hold||bp||coarse?'':'WASD to swim out';
  $('sDep').textContent=Math.round(62-b.y)+' m';
  if(hold){const a=aimSpot();if(Math.round(a.x)!=hold.x||Math.round(a.z)!=hold.z||a.no!=hold.no)moveHold(a.x,a.z,a.no)}
}
function homeMark(){
  const e=$('home'),p=D.p;
  let b=null,d=1e9;
  for(const q of city.b){const l=Math.hypot(q.x-p.x,q.z-p.z)-TYPES[q.t].r;if(l<d){d=l;b=q}}
  for(const q of feetL){const l=Math.hypot(q.x-p.x,q.z-p.z)-q.r;if(l<d){d=l;b={t:'base',x:q.x,z:q.z,y:q.y}}}
  if(!b)return;
  e.hidden=true||D.in||D.dry||!!bp||d<9||!!hold;
  if(e.hidden)return;
  va.set(b.x,b.y+5,b.z).project(cam);
  let x=va.x,y=va.y;
  if(va.z>1){x=-x;y=-1}
  const k=Math.max(Math.abs(x)/(innerWidth<innerHeight?.76:.88),Math.abs(y)/.62,1);
  e.style.left=(x/k*.5+.5)*100+'%';
  e.style.top=(.5-y/k*.5)*100+'%';
  e.textContent=`${b.t=='pod'?'Pod':b.t=='base'?'Base':'Air'} ${Math.round(d)} m`
}
function storyGoal(){
  const has=t=>city.b.some(b=>b.t==t),
    w=t=>{
      const c=COST[t],have=k=>G.res[k]+G.bag[k]+ABOARD.cargo(k),L=RK.map((k,i)=>[k,c[i]]).filter(a=>a[1]),n=L.reduce((a,[k,q])=>a+Math.min(q,have(k)),0),q=L.reduce((a,x)=>a+x[1],0),nm=TYPES[t]?TYPES[t].name:PN(t);
      return[!short(t)?`You can build ${nm} now`:n>=q?`Head home, then build ${nm}`:`For ${nm}: `+L.map(([k,q])=>`${k} ${Math.min(q,have(k))}/${q}`).join(', '),n/q*100]
    };
  if(SOLO)return NEEDS.goal(w)||POWER.goal(w);
  for(const t of['pods','turbine','kelp','terrace'])if(!has(t))return w(t);
  if(!has('spire'))return best>=20?w('spire'):[`Command Spire at 20 residents`,pop/20*100];
  return null
}
