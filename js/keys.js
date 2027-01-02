/* ---------- Keys you can change, and how fast the mouse turns you ----------
   Loaded before everything else, so it hears every key first. The rest of the game only knows the keys it was made with ("KeyE" is
   use). When you choose another key for something, the press is passed on as the key the game knows, so no other file needs to ask
   what is set. With nothing changed, every press goes straight through untouched.
   A new key in the game gets a line in ACTS, or it can't be changed and somebody may put another action on it.
   KEYMAP.name(code): what the key for something is called now, for hints on screen (js/game/keyhints.js).
   KEYMAP.send(type,code): presses a game key. The controller (js/game/pad.js) plays with these.
   Kept on this device under `reefstead-controls`, never in saves. */
const KEYMAP=(()=>{
const ACTS=[
  ['Move',[['KeyW','Forward'],['KeyS','Back'],['KeyA','Left'],['KeyD','Right'],['Space','Up, or jump'],['KeyC','Down'],['ShiftLeft','Go fast']]],
  ['Do',[['KeyE','Use, or raise a piece'],['KeyQ','Lower a piece'],['KeyR','Turn or move a piece'],['KeyX','Take apart (hold)'],['KeyB','Builder'],
    ['KeyF','Fill a room, lights in a sub'],['KeyL','Flashlight or room lights'],['KeyV','Look from outside a sub'],['KeyH','Train horn'],['KeyN','Skip a side goal']]],
  ['Open',[['KeyI','Inventory'],['KeyT','Your people'],['KeyM','Map'],['KeyJ','Journal'],['KeyP','Pause']]],
  ['Quick slots',[1,2,3,4,5,6,7,8].map(n=>['Digit'+n,'Slot '+n])]
];
const CODES=ACTS.flatMap(g=>g[1].map(a=>a[0])),LABEL=Object.fromEntries(ACTS.flatMap(g=>g[1]));
// these always do the same, so you can never lock yourself out of a menu
const FIXED=/^(Escape|Enter|NumpadEnter|Arrow\w+|F\d+|Meta\w+|ContextMenu|PrintScreen)$/;
const AT='reefstead-controls';
const NORMAL={mouse:1,flip:false,look:1,padflip:false,pics:'auto',swap:false,shake:true};
let S={...NORMAL,keys:{},pad:{}};
try{
  const q=JSON.parse(localStorage.getItem(AT));
  if(q&&typeof q=='object'){
    for(const k in NORMAL)if(typeof q[k]==typeof NORMAL[k])S[k]=q[k];
    for(const c in q.keys||{})if(CODES.includes(c)&&typeof q.keys[c]=='string')S.keys[c]=q.keys[c];
    for(const a in q.pad||{})if(Number.isInteger(q.pad[a]))S.pad[a]=q.pad[a]
  }
}catch(e){}
const keep=()=>{try{localStorage.setItem(AT,JSON.stringify(S))}catch(e){}};
const heard=new Set; // who wants to know that something changed
function changed(){
  keep();
  draw();
  for(const f of heard)f()
}

/* ---- which key does what ---- */
const keyOf=c=>S.keys[c]||c;
let moved=false,means=new Map; // means: the key you press, and the game's own key for it
function draw(){
  for(const c in S.keys)if(S.keys[c]==c)delete S.keys[c];
  moved=Object.keys(S.keys).length>0;
  means=new Map(CODES.map(c=>[keyOf(c),c]))
}
draw();
// gives an action another key. What had that key before gets the old one, so nothing is ever left without a key. Returns that action
function bind(c,key){
  if(FIXED.test(key)||!CODES.includes(c))return null;
  const old=keyOf(c),other=CODES.find(q=>q!=c&&keyOf(q)==key);
  S.keys[c]=key;
  if(other)S.keys[other]=old;
  changed();
  return other||''
}
const all=v=>{
  if(v===undefined)return JSON.stringify(S.keys,Object.keys(S.keys).sort());
  S.keys=JSON.parse(v);
  changed()
};
const NAMES={ShiftLeft:'Shift',ShiftRight:'Right Shift',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',AltLeft:'Alt',AltRight:'Right Alt',Space:'Space',Tab:'Tab',CapsLock:'Caps Lock',
  Backspace:'Backspace',Delete:'Delete',Insert:'Insert',Home:'Home',End:'End',PageUp:'Page Up',PageDown:'Page Down',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:'\'',
  BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',IntlBackslash:'\\',Mouse1:'Wheel click',Mouse3:'Mouse back',Mouse4:'Mouse forward',
  NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .'};
// another keyboard has other letters on the same keys: what was really pressed is remembered as the key's name
let seen={};
try{seen=JSON.parse(localStorage.getItem(AT+'-names'))||{}}catch(e){}
const title=k=>NAMES[k]||seen[k]||k.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
function learn(e){
  if(!/^(Key|Digit|Bracket|Semicolon|Quote|Comma|Period|Slash|Minus|Equal|Back|Intl)/.test(e.code)||e.key.length!=1||e.shiftKey||e.altKey||e.ctrlKey)return;
  const k=e.key.toUpperCase();
  if(/^Digit/.test(e.code)||seen[e.code]==k||!seen[e.code]&&title(e.code)==k)return;
  seen[e.code]=k;
  delete NAMES[e.code];
  try{localStorage.setItem(AT+'-names',JSON.stringify(seen))}catch(q){}
  for(const f of heard)f()
}
const name=c=>title(keyOf(c));

/* ---- passing presses on ---- */
const ours=new WeakSet;
function send(type,code,at=document.body,more={}){
  const e=new KeyboardEvent(type,{code,key:code.replace(/^Key|^Digit/,'').replace('Space',' ').replace(/^Shift.*/,'Shift'),bubbles:true,cancelable:true,...more});
  ours.add(e);
  at.dispatchEvent(e);
  return e
}
const writing=e=>{const t=e.target;return!!t&&(t.tagName=='TEXTAREA'||t.tagName=='INPUT'&&!/^(range|checkbox|button)$/.test(t.type))};
// the film camera, the aquarium and the tech tree planner have keys of their own, which stay as they are
const aside=()=>typeof FILM!='undefined'&&FILM.on||typeof AQUA!='undefined'&&AQUA.on||typeof PLANNER!='undefined'&&!PLANNER.el.hidden;
const held=new Map; // pressed key: what it was passed on as
let ear=null;       // the controls page waits for a key
function listen(f){ear=f}
function down(key,e){
  if(ear){
    e.preventDefault();
    e.stopImmediatePropagation();
    if(e.repeat)return;
    const f=ear;
    ear=null;
    deaf=key; // and its letting go is nobody's business
    f(key);
    return
  }
  if(!moved||writing(e)||aside())return;
  const c=means.get(key);
  if(c==key)return;
  if(c){
    held.set(key,c);
    e.stopImmediatePropagation();
    if(send('keydown',c,e.target.dispatchEvent?e.target:document.body,{repeat:!!e.repeat,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey}).defaultPrevented||/^Mouse/.test(key))e.preventDefault()
  }else if(CODES.includes(key))e.stopImmediatePropagation() // this key had a job, and it moved to another one
}
let deaf='';
function up(key,e){
  if(deaf==key){
    deaf='';
    e.preventDefault();
    return e.stopImmediatePropagation()
  }
  const c=held.get(key);
  if(!c)return;
  held.delete(key);
  e.stopImmediatePropagation();
  send('keyup',c,e.target.dispatchEvent?e.target:document.body)
}
addEventListener('keydown',e=>{
  if(ours.has(e)||!e.isTrusted&&!ear)return;
  learn(e);
  down(e.code,e)
},true);
addEventListener('keyup',e=>{if(!ours.has(e))up(e.code,e)},true);
// the wheel button and the two at the side of a mouse can be keys as well
addEventListener('mousedown',e=>{if(e.isTrusted&&(e.button==1||e.button>2))down('Mouse'+e.button,e)},true);
addEventListener('mouseup',e=>{if(e.isTrusted&&(e.button==1||e.button>2))up('Mouse'+e.button,e)},true);
addEventListener('pointerdown',e=>{if(e.isTrusted&&(e.button==1||e.button>2)&&(ear||moved&&means.has('Mouse'+e.button)))e.stopImmediatePropagation()},true);
addEventListener('blur',()=>{
  for(const c of held.values())send('keyup',c);
  held.clear()
});

/* ---- the mouse ---- */
addEventListener('mousemove',e=>{
  if(!e.isTrusted||S.mouse==1&&!S.flip||!document.pointerLockElement)return;
  const x=e.movementX*S.mouse,y=e.movementY*S.mouse*(S.flip?-1:1);
  Object.defineProperty(e,'movementX',{value:x});
  Object.defineProperty(e,'movementY',{value:y})
},true);

return{ACTS,CODES,LABEL,FIXED,NORMAL,bind,all,name,title,keyOf,send,writing,aside,listen,ours,get moved(){return moved},get waiting(){return!!ear},
  get:k=>S[k],set(k,v){S[k]=v;changed()},get pad(){return S.pad},on:f=>heard.add(f),changed}
})();
