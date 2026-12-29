/* Signs you write on yourself, to name rooms. One global: SIGNS.
   The words are kept on the piece as `name` and saved with it. The empty plate is ITEMS.sign, the words are a picture on top. */
const SIGNS=(()=>{
const MAX=20,W=512,H=128;
const clean=s=>typeof s=='string'?s.replace(/\s+/g,' ').trim().slice(0,MAX):'';

ITEMS.sign={n:'Name sign',w:1.24,d:.07,h:.36,wall:1,sign:1,mk(k){
  k.rb(1.24,.36,.05,.05,0,0,.025,'#d9a441');
  k.rb(1.18,.3,.03,.04,0,0,.045,'#0f3d4c');
  k.fine(()=>{for(const s of[-1,1])k.sp(.014,s*.555,0,.062,'#e9efe9',2,1,1,.6,8)})
}};

/* ---- the words: one picture for each different text ---- */
const seen={},shape=new T.PlaneGeometry(1.06,1.06*H/W);
function paint(c,s){
  const x=c.getContext('2d');
  let n=74;
  const font=()=>x.font=`700 ${n}px Saira,"Arial Narrow",Arial,sans-serif`;
  font();
  while(n>30&&x.measureText(s).width>W-24){n-=2;font()}
  x.clearRect(0,0,W,H);
  x.fillStyle='#fff3d6';
  x.textAlign='center';
  x.textBaseline='middle';
  x.fillText(s,W/2,H/2+4,W-24)
}
function words(s){
  if(seen[s])return seen[s];
  const c=document.createElement('canvas');
  c.width=W;
  c.height=H;
  paint(c,s);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=4;
  if(document.fonts)document.fonts.load('700 62px Saira').then(()=>{paint(c,s);t.needsUpdate=true}).catch(()=>{});
  return seen[s]=new T.MeshBasicMaterial({map:t,transparent:true})
}
// put the words of q on its plate
function draw(q){
  const g=q.g,old=g.userData.words;
  if(old)g.remove(old);
  g.userData.words=null;
  if(!q.name)return;
  const m=new T.Mesh(shape,words(q.name));
  m.position.z=.066;
  g.add(g.userData.words=m)
}

/* ---- writing on it ---- */
// a first idea from what stands in the room
function guess(q){
  const m=cellAt(q.x+Math.sin(q.r)*.4,q.y,q.z+Math.cos(q.r)*.4)?.m,L=m?base.it.filter(o=>o!=q&&!o.link&&cellAt(o.x,o.y+.3,o.z)?.m==m):[],
    has=f=>L.some(o=>f(ITEMS[o.t],o.t));
  const n=has((d,t)=>t=='oxygen'||t=='filter')?'Life support':has(d=>d.cook)?'Kitchen':has(d=>d.beds)?'Bedroom':
    has((d,t)=>t=='tv'||d.tv)?'Living room':has(d=>d.grow)?'Garden':has((d,t)=>t=='desk'||d.bend?.id=='cdesk')?'Study':'My room';
  return n
}
function edit(q){
  unlock();
  D.card=q;
  const end=ok=>{
    if(ok)q.name=clean(i.value)||q.name||guess(q);
    else if(!q.name)q.name=guess(q);
    draw(q);
    i.blur();
    closeCard();
    save();
    lock()
  };
  $('card').replaceChildren();
  card('Name sign','Write what it should say.',[['Done',()=>end(true),'go'],['Close',()=>end(false)]]);
  const i=document.createElement('input');
  i.id='signIn';
  i.maxLength=MAX;
  i.autocomplete='off';
  i.spellcheck=false;
  i.setAttribute('aria-label','Words on the sign');
  i.value=q.name||guess(q);
  // the game must not walk or open things while you type
  for(const n of['keydown','keyup','keypress'])i.addEventListener(n,e=>{
    e.stopPropagation();
    if(n!='keydown')return;
    if(e.code=='Enter'||e.code=='NumpadEnter'){e.preventDefault();end(true)}
    else if(e.code=='Escape')end(false)
  });
  $('card').querySelector('.row').before(i);
  keysOff();
  i.focus();
  i.select()
}
return{draw,edit,clean,MAX,OVER:2.72} // OVER: how high it hangs above a door
})();
