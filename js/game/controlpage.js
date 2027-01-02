/* ---------- Controls, a page of the pause menu and of Options ----------
   Two sides: keyboard and mouse, and controller. Every action is a line with its key; choose it, press another key, done. A key that
   was taken changes places with the old one, so nothing is ever left without. Escape stops waiting.
   The keys themselves: js/keys.js. The buttons: PAD.ACTS in js/game/pad.js. "Restore defaults": js/game/defaults.js. */
const CONTROLPAGE=(()=>{
const page=$('mControls'),mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const tabs=mk('nav','kinds'),note=mk('p','told'),opts=mk('div','opts'),sheet=mk('div','binds');
note.setAttribute('role','status');
page.append(tabs,note,opts,sheet);
let side='keys',wait=null,timer=0;
const KINDS=[['keys','Keyboard and mouse'],['pad','Controller']];
const PICS=[['auto','like your controller'],['xbox','Xbox'],['ps','PlayStation'],['switch','Switch'],['steam','Steam']];
const SIDE={
  keys:'Choose a line, then press the key or the mouse button you want there.',
  pad:'Choose a line, then press the button you want there. The left stick moves you and the right one looks around.'
};

/* ---- settings ---- each with its line in DEFAULTS */
function slider(id,k,name,who){
  const d=mk('div','slide'),i=mk('input'),b=mk('b'),l=mk('span','',name);
  d.id=id;
  d.dataset.for=who;
  i.type='range';
  i.min=.2;
  i.max=3;
  i.step=.05;
  i.setAttribute('aria-label',name);
  i.oninput=()=>KEYMAP.set(k,+i.value);
  d.append(l,i,b);
  opts.append(d);
  return()=>{i.value=KEYMAP.get(k);b.textContent=Math.round(KEYMAP.get(k)*100)+'%'}
}
function choice(id,k,name,who,L){
  const b=mk('button'),v=mk('b');
  b.id=id;
  b.dataset.for=who;
  b.append(mk('span','',name),v);
  b.onclick=()=>KEYMAP.set(k,L[(L.findIndex(q=>q[0]===KEYMAP.get(k))+1)%L.length][0]);
  opts.append(b);
  return()=>{
    v.textContent=(L.find(q=>q[0]===KEYMAP.get(k))||L[0])[1];
    v.classList.toggle('yes',KEYMAP.get(k)===true)
  }
}
const YES=[[false,'off'],[true,'on']];
const LINES2=[
  slider('cMouse','mouse','Mouse speed','keys'),
  choice('cFlip','flip','Mouse up looks down','keys',YES),
  slider('cLook','look','Looking speed','pad'),
  choice('cPadFlip','padflip','Stick up looks down','pad',YES),
  choice('cSwap','swap','Swap the two sticks','pad',YES),
  choice('cShake','shake','Shaking','pad',YES),
  choice('cPics','pics','Button pictures','pad',PICS)
];

/* ---- the lines ---- */
function line(label,what,now,start){
  const b=mk('button','bind'),k=mk('kbd','',what);
  b.append(mk('span','',label),k);
  b.classList.toggle('wait',now);
  if(now)k.replaceChildren('Press…');
  b.onclick=start;
  return b
}
let drawn='';
function draw(){
  const pad=side=='pad';
  for(const[i,b]of[...tabs.children].entries())b.setAttribute('aria-pressed',KINDS[i][0]==side);
  for(const e of opts.querySelectorAll('[data-for]')){
    const row=e.closest('.setrow')||e; // defaults.js puts each in a row of its own
    e.hidden=false;
    row.hidden=e.dataset.for!=side
  }
  for(const f of LINES2)f();
  const sig=side+wait+KEYMAP.all()+PAD.all()+PAD.pics()+PAD.on;
  if(sig!=drawn){
    drawn=sig;
    const at=[...sheet.querySelectorAll('button')].indexOf(document.activeElement);
    sheet.replaceChildren(...(pad?[mk('div','set',...PAD.ACTS.map(([id,t])=>{
      const b=line(t,'',wait==id,()=>listen(id));
      if(wait!=id){const k=b.lastChild;k.replaceWith(KEYHINTS.pic(Object.keys(PAD.BTN).find(n=>PAD.BTN[n]==PAD.btnOf(id))))}
      return b
    }))]:KEYMAP.ACTS.map(([n,L])=>mk('div','set',mk('h3','',n),...L.map(([c,t])=>line(t,KEYMAP.name(c),wait==c,()=>listen(c)))))));
    if(at>=0)sheet.querySelectorAll('button')[at]?.focus({preventScroll:true})
  }
}
function tell(t){
  note.textContent=t||SIDE[side];
  note.classList.toggle('new',!!t)
}
function stop(){
  wait=null;
  clearTimeout(timer);
  KEYMAP.listen(null);
  PAD.listen(null);
  draw();
  if(typeof DEFAULTS!='undefined')DEFAULTS.draw() // it comes later. After a click it looks by itself
}
function listen(id){
  stop();
  wait=id;
  tell();
  draw();
  timer=setTimeout(stop,8000);
  if(side=='pad'){
    PAD.listen(b=>{
      const o=PAD.bind(id,b);
      stop();
      if(o)tell(`That button was "${label(o)}". The two changed places.`)
    });
    KEYMAP.listen(stop); // any key: never mind
    return
  }
  PAD.listen(()=>stop());
  KEYMAP.listen(k=>{
    if(k=='Escape')return stop();
    const o=KEYMAP.bind(id,k);
    stop();
    if(o===null)tell(`${KEYMAP.title(k).replace(/([a-z])([A-Z])/g,'$1 $2')} always does the same, so it can't be used here.`);
    else if(o)tell(`${KEYMAP.title(k)} was "${KEYMAP.LABEL[o]}". The two changed places.`);
    else tell(`${KEYMAP.LABEL[id]}: ${KEYMAP.title(k)}`)
  })
}
const label=id=>PAD.ACTS.find(a=>a[0]==id)[1];
function show(s){
  side=s;
  stop();
  tell();
  draw()
}
for(const[k,n]of KINDS){
  const b=mk('button','',n);
  b.onclick=()=>show(k);
  tabs.append(b)
}
KEYMAP.on(draw);
PAD.heard(draw);
// it opens on the side of what you are holding
new MutationObserver(()=>{if(page.hidden||$('menu').hidden){if(wait)stop()}else show(PAD.on?'pad':'keys')}).observe(page,{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if($('menu').hidden&&wait)stop()}).observe($('menu'),{attributes:true,attributeFilter:['hidden']});
show('keys');
return{show,listen,draw,get waiting(){return wait}}
})();
