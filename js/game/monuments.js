/* ---------- Monuments and status symbols at work (shapes and prices: js/monuments.js) ----------
   They are the late game's answer to "what do I do with all this ore": dear, grand and good for the mood.
   - The people on the statues come from people/statues.js, one small file that is only fetched when a statue is built or shown (`got`).
     The giant Poseidon is worked out bit by bit, a few milliseconds a frame (`carve`). Until a figure is there you see its plinth.
   - `joy()` is what they add to the base's happiness, 0 to 15. Several of the same kind count for less and less, and one without power for nothing.
   - The pyramid is a base piece. Its walls, pillars and tomb are in SKY (js/game/skyline.js) through the marks in PIECES.pyr. */
const MONUMENTS=(()=>{
const{LIST,JOY,CRY}=MONUMENTKIT;
const VERSION=2,MOST=15; // raise VERSION when people/statues.js changes, or browsers keep the old one
const figures={},wait=[];
let asked=false,job=null,cry=null,sum=0,due=0;

/* ---- figures ---- */
// who: a shape. shade: how light each corner was on the painted picture, so a tie and hair still show in one metal
function cast(who,c,kd,glow=0){
  const f=figures[who],n=f.p.length/3,K=new T.Color(c),C=new Float32Array(n*3),M=new Float32Array(n*3),g=new T.BufferGeometry;
  for(let i=0;i<n;i++){
    const s=f.s?mix(.66,1.12,ss(.05,.5,f.s[i])):1;
    C[i*3]=K.r*s;
    C[i*3+1]=K.g*s;
    C[i*3+2]=K.b*s;
    M[i*3]=glow;
    M[i*3+1]=kd;
    M[i*3+2]=1
  }
  const set=(k,a,s)=>g.setAttribute(k,new T.BufferAttribute(a,s));
  set('position',f.p,3);
  set('normal',f.n,3);
  set('color',C,3);
  set('mk',M,3);
  set('uv',new Float32Array(n*2),2);
  g.setIndex(new T.BufferAttribute(f.i,1));
  return g
}
const made={};
function put(g,t){
  const d=ITEMS[t].man,L=made[t]||(made[t]=[cast(d.who,d.c,d.kd,d.glow),...d.also?[cast(d.also[0],d.also[1],2,.08)]:[]]);
  for(const q of L){
    // in a ghost or a picture, whatever the plinth looks like there
    const m=new T.Mesh(q,g.children[0].material);
    m.position.y=d.y;
    m.scale.setScalar(d.s);
    m.castShadow=m.receiveShadow=g.children[0].castShadow;
    m.renderOrder=g.children[0].renderOrder;
    m.visible=g.children[0].visible;
    g.add(m)
  }
}
function fit(g,t){
  const{who}=ITEMS[t].man;
  if(figures[who])return put(g,t);
  wait.push([g,t]);
  if(who=='poseidon')job=job||carve();
  else if(!asked){
    asked=true;
    const s=document.createElement('script');
    s.src='people/statues.js?v='+VERSION;
    s.onerror=()=>{asked=false};
    document.head.append(s)
  }
}
function ready(){
  for(let i=wait.length-1;i>=0;i--){
    const[g,t]=wait[i];
    if(!figures[ITEMS[t].man.who])continue;
    wait.splice(i,1);
    put(g,t);
    dirtyShadow=true;
    // its picture in the build list was taken without the figure
    if(thumb[t]){delete thumb[t];picture(t)}
  }
}
// people/statues.js calls this. For each: how many corners, how many for triangles, and the numbers: places, ways they face, shades, triangles
function got(all){
  for(const who in all){
    const[n,m,text]=all[who],b=Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer,at=new Int16Array(b,0,n*3),to=new Int8Array(b,n*6,n*3),d=new DataView(b);
    figures[who]={p:Float32Array.from(at,v=>v/8192),n:Float32Array.from(to,v=>v/127),s:Float32Array.from(new Uint8Array(b,n*9,n),v=>v/255),i:Uint16Array.from({length:m},(_,i)=>d.getUint16(n*10+i*2,true))}
  }
  ready()
}
// the giant, in pieces small enough for one frame
function*carve(){
  const P=[],N=[],I=[];
  for(const[f,a,b,fine]of MONUMENTKIT.giant()){
    const g=yield*ATLANTIS.giant.skinOf(f,a,b,coarse?fine*1.5:fine),o=P.length/3;
    for(const v of g.attributes.position.array)P.push(v);
    for(const v of g.attributes.normal.array)N.push(v);
    for(const v of g.index.array)I.push(v+o);
    yield
  }
  figures.poseidon={p:Float32Array.from(P),n:Float32Array.from(N),i:Uint32Array.from(I)};
  ready()
}

/* ---- happiness ---- */
const power=q=>ITEMS[q.t]?.free||POWER.on(q);
// [name, points] for each kind that stands here
function list(){
  const n={};
  for(const q of[...base.it,...base.m])if(JOY[q.t]&&power(q))n[q.t]=(n[q.t]||0)+1;
  return Object.keys(n).map(t=>[PN(t),JOY[t]*(2-Math.pow(.5,n[t]-1))])
}
const joy=()=>sum;
if(typeof MORALE!='undefined')MORALE.PLACES.push({id:'monuments',n:'Monuments',pts:joy});

/* ---- what the card says ---- */
const ABOUT={
  mdiver:'That is you, more or less. The lantern comes on at dusk.',
  mjerry:'Solid gold, and still telling you to get back to work.',
  mfount:'A fountain under water had to be made of something else, so this one is light and bubbles.',
  mwhale:'She jumps, and she never comes down.',
  mbill:'Twice the size of a house. Click to change what it starts with.',
  mpos:'The giant of Atlantis, with both his arms this time.'
};
for(const t of LIST){
  const d=ITEMS[t];
  if(!d)continue;
  d.text=q=>`${ABOUT[t]} People like living near it.${d.free?'':POWER.on(q)?` Uses ${POWER.kw(POWER.uses(t))} kW.`:' It has no power.'}`;
  if(d.man)d.fit=g=>fit(g,t);
  // these are big: never on top of you, never through the surface
  d.clear=(x,y,z)=>{
    const r=d.round?d.w/2:Math.hypot(d.w,d.d)/2;
    if(y+d.h>58)return'It would stick out of the water here. Find a deeper spot';
    return Math.hypot(D.p.x-x,D.p.z-z)<r+.8&&D.p.y<y+d.h+1?'Back up a little':''
  }
}

/* ---- in the pyramid: the coffin of your career ---- */
const WORDS=['Here lies my career. It did not suffer.','Twelve years of service. They gave you a mug.','Died of meetings that could have been emails.','It is survived by one stapler.','No flowers, please. Jerry would expense them.'];
let word=0;
const tomb=()=>base.m.find(m=>m.t=='pyr'&&Math.abs(D.feet-m.y0-m.l*LV)<1&&Math.hypot(...SKY.own(m,D.p.x,D.p.z))<4.6);
NEAR.L.push(()=>{
  const m=D.dry&&!D.climb&&!D.sit&&tomb();
  if(!m)return null;
  const[x,z]=SKY.mid(m),v=NEAR.score(x,D.feet+1.1,z,4.4);
  return v>0?{v,n:'Pay your respects',f:()=>say(WORDS[word++%WORDS.length])}:null
});

/* ---- every frame ---- */
function step(dt,t){
  if(job){
    const t0=performance.now();
    while(performance.now()-t0<budget(3))if(job.next().done){job=null;break}
  }
  if((due-=dt)<0){
    due=.7;
    sum=Math.min(MOST,Math.round(list().reduce((a,q)=>a+q[1],0)))
  }
  for(const m of base.m){
    if(m.t!='pyr'||!m.g)continue;
    let c=m.g.userData.crystal;
    if(!c){
      cry=cry||MONUMENTKIT.crystal().geo();
      c=m.g.userData.crystal=new T.Mesh(cry,mHull);
      m.g.add(c)
    }
    c.visible=POWER.on(m);
    c.position.y=CRY+.25*Math.sin(t*.7);
    c.rotation.y=t*.35
  }
  if(D.dry)return;
  for(const q of base.it){
    const b=ITEMS[q.t].bub;
    if(b&&R()<dt*9&&POWER.on(q)&&cam.position.distanceToSquared(q.g.position)<2500)bubble(q.x+b[0],q.y+b[1],q.z+b[2],1,.35)
  }
}
return{got,fit,joy,list,step,get busy(){return!!job||wait.length>0}}
})();
