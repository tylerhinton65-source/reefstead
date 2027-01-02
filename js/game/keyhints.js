/* ---------- The right key, or the right button, in every hint ----------
   The game writes its hints for the keys it was made with: "Press E at the doors", "E: Open the hatch". This file reads them off the
   screen just before they show and puts in what the player really presses: another key if that was changed (js/keys.js), or a
   picture of the button while a controller is used (js/game/pad.js). Nothing else has to know about it, and with the normal keys
   and no controller it isn't even running.
   WHERE lists the places with hints. A new one goes in there, or it keeps the normal keys. New wordings: RULES.
   KEYHINTS.pic('A') is the picture of a button, in the style of the controller in use. */
const KEYHINTS=(()=>{
const WHERE='#aimT,#msg,#goal,#vox,#ofUse,#ofSkip,#ofBar,#ofGoal,#ltoast,#place,#fillTip,#info,#tools,#side,#subKeys,#invN,#invT,#wmap aside,#wside,#card,#help';

/* ---- pictures of buttons ---- */
const svg=(d,c='')=>`<svg viewBox="0 0 24 24" class="${c}" aria-hidden="true">${d}</svg>`;
const PAD4=at=>svg('<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'+{UP:'<path class="f" d="M9 3h6v6l-3 3-3-3z"/>',DOWN:'<path class="f" d="M9 21h6v-6l-3-3-3 3z"/>',LEFT:'<path class="f" d="M3 9v6h6l3-3-3-3z"/>',RIGHT:'<path class="f" d="M21 9v6h-6l-3-3 3-3z"/>'}[at],'pad4');
const SHAPE={A:svg('<path d="M6 6l12 12M18 6L6 18"/>'),B:svg('<circle cx="12" cy="12" r="7"/>'),X:svg('<path d="M6 6h12v12H6z"/>'),Y:svg('<path d="M12 5l7.500 13h-15z"/>')};
const LINES3=svg('<path d="M5 7h14M5 12h14M5 17h14"/>'),PAGES=svg('<path d="M4 5h11v9H4zM9 14v5h11v-9h-5"/>');
const WORD={xbox:{},steam:{LB:'L1',RB:'R1',LT:'L2',RT:'R2'},ps:{LB:'L1',RB:'R1',LT:'L2',RT:'R2'},switch:{A:'B',B:'A',X:'Y',Y:'X',LB:'L',RB:'R',LT:'ZL',RT:'ZR',VIEW:'−',MENU:'+'}};
const SAID={VIEW:'View',MENU:'Menu',L3:'Left stick, pressed',R3:'Right stick, pressed',LS:'Left stick',RS:'Right stick',UP:'Up arrow',DOWN:'Down arrow',LEFT:'Left arrow',RIGHT:'Right arrow'};
function pic(b){
  const e=document.createElement('span'),s=PAD.pics(),w=WORD[s][b];
  e.className=`pk ${s} k${b}`;
  e.setAttribute('role','img');
  e.setAttribute('aria-label',w||SAID[b]||b);
  if(/^(UP|DOWN|LEFT|RIGHT)$/.test(b)){e.innerHTML=PAD4(b);e.classList.add('bare')}
  else if(/^[LR][S3]$/.test(b)){
    e.innerHTML=svg(`<circle cx="12" cy="12" r="10"/><circle class="f" cx="12" cy="12" r="6.500"/>`)+`<i>${b[0]}</i>${b[1]=='3'?'<u></u>':''}`;
    e.classList.add('bare','stick')
  }else if(s=='ps'&&SHAPE[b]){e.innerHTML=SHAPE[b];e.classList.add('face')}
  else if(w){e.textContent=w;e.classList.add(/^[ABXY]$/.test(b)?'face':'wide')}
  else if(b=='VIEW'||b=='MENU'){e.innerHTML=b=='MENU'?LINES3:PAGES;e.classList.add('face','gray')}
  else{e.textContent=b;e.classList.add(/^[ABXY]$/.test(b)?'face':'wide')}
  return e
}
const NAMEOF=Object.fromEntries(Object.entries(PAD.BTN).map(([n,i])=>[i,n]));
const btn=id=>({b:NAMEOF[PAD.btnOf(id)]});
const raw=b=>({b});

/* ---- which button is which key ---- */
const ACT={E:'use',Q:'light',R:'extra',X:'light',B:'build',L:'light',V:'extra',H:'prev',N:'journal',I:'bag',T:'people',M:'map',J:'journal',P:'pause',C:'down',Space:'up',Shift:'fast'};
const code=k=>k=='Space'?k:k=='Shift'?'ShiftLeft':/\d/.test(k)?'Digit'+k:'Key'+k;
function one(k){ // the key the game wrote: what to show in its place
  if(!PAD.on)return KEYMAP.name(code(k));
  if(k=='F')return btn(D.sub?'light':'extra');
  if(k=='X'&&INTRO.on)return btn('build');
  return ACT[k]?btn(ACT[k]):k
}
// what is clicked in a menu is A, out in the world it is the gather button
const hit=()=>PAD.mode()=='menu'?raw('A'):btn('fire');
const PADRULES=[
  [/A and D to steer, W to go faster/g,()=>[raw('LS'),' to steer and to go faster']],
  [/R to move, (?=hold X)/g,()=>PAD.inRoom()?['']:[btn('extra'),' to move, ']],
  [/Shift \+ click/g,()=>[raw('X')]],
  [/Drag, or 1 to \d: quick slot/g,()=>[raw('Y'),': put it in a quick slot']],
  [/Drag it (?:across|away): .*/g,()=>['']],
  [/Click the map to set a waypoint\./g,()=>[raw('A'),' sets a waypoint.']],
  [/Hold the right button and drag to look around\./g,()=>[raw('RS'),' moves the map.']],
  [/Scroll to zoom in\./g,()=>[raw('RT'),' zooms in.']],
  [/right click or B\b/gi,()=>[btn('back')]],
  [/wheel or R\b/gi,()=>[btn('prev'),btn('next')]],
  [/E higher, Q lower/g,()=>[btn('map'),' higher, ',btn('light'),' lower']],
  [/the mouse button/g,()=>[btn('fire')]],
  [/Hold to gather/g,()=>['Hold ',btn('fire'),' to gather']],
  [/right click/gi,()=>[btn('back')]],
  [/Click as fast as you can/g,()=>['Press ',btn('fire'),' as fast as you can']],
  [/\bClick the water\b/g,()=>['Use ',raw('RS')]],
  [/\bclick a picture\b/gi,()=>['Press ',raw('A'),' on a picture']],
  [/\bclick or\b/gi,()=>[hit(),' or']],
  [/\bclick(?=:| to | the | them )/gi,()=>[hit()]],
  [/WASD|W (?:and|or) S\b/g,()=>[raw('LS')]],
  [/follows your mouse/g,()=>['follows ',raw('RS')]],
  [/drag to look(?: around)?/gi,()=>[raw('RS'),' to look around']],
  [/\b(press) \d(?= for your builder)/gi,m=>[m[1]+' ',btn('build')]],
  [/\b(press) \d(?= for your multitool)/gi,m=>[m[1]+' ',btn('prev'),' or ',btn('next')]],
  [/\b(press) \d(?=\.|,| and )/gi,m=>[m[1]+' ',btn('build')]],
  [/\bEscape\b/g,()=>[raw('B')]]
];
const KEYRULES=[
  [/\bA and D(?= to)/g,()=>[KEYMAP.name('KeyA')+' and '+KEYMAP.name('KeyD')]],
  [/WASD/g,()=>{const L=['W','A','S','D'].map(k=>KEYMAP.name('Key'+k));return[L.every(k=>k.length==1)?L.join(''):L.join(' ')]}],
  [/\bW( and | or )S\b/g,m=>[KEYMAP.name('KeyW')+m[1]+KEYMAP.name('KeyS')]],
  [/(\b[Pp]ress )([1-8])\b/g,m=>[m[1],KEYMAP.name('Digit'+m[2])]]
];
// a letter that is a key and not a word
const LETTERS=[
  [/(\b(?:[Pp]ress|[Hh]old) )([A-Z])(?![\w'])/g,m=>[m[1],one(m[2])]],
  [/(^|\u2003)([A-Z])(?=: )/g,m=>[m[1],one(m[2])]],
  [/(^|[^\w'])([B-HJ-Z])(?= (?:to |higher\b|lower\b|key\b|or [A-Z]\b|and [A-Z]\b|inside\b|turns |at the |for (?:your|up)))/g,m=>[m[1],one(m[2])]],
  [/(\b(?:or|and) )([B-HJ-Z])(?![\w'])/g,m=>[m[1],one(m[2])]],
  [/\b(Space|Shift)\b/g,m=>[one(m[1])]]
];
const memo=new Map;
function turn(t){ // a text, in pieces: words and buttons. Null: nothing to change
  const k=(PAD.on?PAD.pics()+PAD.mode()+!!D.sub+INTRO.on+PAD.inRoom():'')+t;
  if(memo.has(k))return memo.get(k);
  let L=[t],hitAny=false;
  for(const[re,f]of[...(PAD.on?PADRULES:KEYRULES),...LETTERS])L=L.flatMap(s=>{
    if(typeof s!='string')return[s];
    const out=[];
    let at=0;
    for(const m of s.matchAll(re)){
      hitAny=true;
      out.push(s.slice(at,m.index),...f(m).map(q=>typeof q=='string'&&q!=m[1]&&!PAD.on?{k:q}:q));
      at=m.index+m[0].length
    }
    if(!at)return[s];
    out.push(s.slice(at));
    return out.filter(q=>q!=='')
  });
  if(memo.size>400)memo.clear();
  const r=hitAny?L:null;
  memo.set(k,r);
  return r
}
const node=q=>typeof q=='string'?q:q.b?pic(q.b):q.k;
// one key on its own, in a little box
const BOX={WASD:()=>[raw('LS')],Mouse:()=>[raw('RS')],Click:()=>[btn('fire')],'Shift + click':()=>[raw('X')],'1 to 8':()=>[btn('prev'),btn('next')]};
function boxed(t){
  if(PAD.on&&BOX[t])return BOX[t]();
  if(!PAD.on&&t=='WASD')return['W','A','S','D'].map(k=>KEYMAP.name('Key'+k)).join(' ').split('\n');
  if(!/^([A-Z1-8]|Space|Shift)$/.test(t))return null;
  const q=one(t);
  return q==t?null:[q]
}

/* ---- on the screen ---- */
const was=new WeakMap; // what stood there
let on=false,eye=null,roots=[];
function redo(n){ // a piece of text
  const p=n.parentNode;
  if(!p||p.closest('.keyed,.pk'))return;
  const t=n.data,key=p.tagName=='KBD',L=key?boxed(t):turn(t);
  if(!L)return;
  const s=document.createElement('span');
  s.className='keyed';
  s.append(...L.map(node));
  was.set(s,t);
  if(key)p.classList.toggle('haspic',L.some(q=>q.b));
  n.replaceWith(s)
}
function sweep(r){
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),L=[];
  while(w.nextNode())if(w.currentNode.data.trim())L.push(w.currentNode);
  L.forEach(redo)
}
function undo(){
  for(const s of document.querySelectorAll('.keyed')){
    s.parentNode.classList.remove('haspic');
    s.replaceWith(was.get(s)??s.textContent)
  }
}
function seen(M){
  for(const m of M){
    if(m.type=='characterData')redo(m.target);
    else for(const n of m.addedNodes){
      if(n.nodeType==3)redo(n);
      else if(n.nodeType==1&&n.className!='keyed')sweep(n)
    }
  }
}
function find(){ // some panels are made later
  for(const r of document.querySelectorAll(WHERE)){
    if(roots.includes(r))continue;
    roots.push(r);
    sweep(r);
    eye.observe(r,{childList:true,subtree:true,characterData:true})
  }
}
const late=new MutationObserver(find);
function draw(){
  undo();
  if(eye){eye.disconnect();late.disconnect();eye=null;roots=[]}
  on=PAD.on||KEYMAP.moved;
  document.body.classList.toggle('rekeyed',on);
  for(const[id,k]of[['bCrew','T'],['bLog','J'],['bMap','M']])if($(id))$(id).dataset.key=KEYMAP.name('Key'+k); // their letters come from css/inventory.css
  if(!on)return;
  memo.clear();
  eye=new MutationObserver(seen);
  find();
  late.observe(document.body,{childList:true})
}
KEYMAP.on(draw);
PAD.heard(draw);
/* What PAM says out loud can't change with the keys, so lines that name one have a second version without (js/lines.js, KEYLESS) */
const spoken=t=>(PAD.on||KEYMAP.moved)&&KEYLESS[t]||t;
draw();
return{pic,turn,draw,spoken,btn,get on(){return on}}
})();
