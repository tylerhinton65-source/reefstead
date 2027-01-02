/* ---------- The first aid station: how many bandages? ----------
   Tyler, Jan 1 2027: "lets make sure the first aid station has a menu to choose how many bandages to make instead of just making 3 by
   default". E patches you up when you are hurt. If you have kelp for a bandage and room for it, three pictures follow: one, two or three.
   Since Jan 2 2027 they are first aid kits ("so it makes more sense to heal me when im cold"). A click or the keys 1 to 3 make them. What a bandage costs, and how many you can carry, is in warm.js (TUNE.kelp, TUNE.most).
   AID.open  the menu is up.  AID.toggle(true)  opens it */
const AID=(()=>{
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const css=el('style');
css.textContent=`#aid{position:fixed;inset:0;z-index:7;background:#03202c99;display:grid;place-items:center;padding:12px}
#aid[hidden]{display:none}
#aid>div{width:min(640px,100%)}
#aid p{margin:0 0 14px;font-size:17px;line-height:1.4;color:var(--soft)}
#aid .all{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
#aid .all button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:0 6px 12px;overflow:hidden;border-radius:16px;
  background:linear-gradient(#123f4d,#072631)}
#aid .all button:not(:disabled):hover,#aid .all button:focus-visible{box-shadow:0 0 0 2px #8ff5e4,0 0 16px #8ff5e466}
#aid .scene{display:flex;justify-content:center;align-items:center;width:calc(100% + 12px);height:118px;margin:0 -6px 8px;
  background:radial-gradient(75% 80% at 50% 45%,#a5f3e255,#6fe0cf00),linear-gradient(#2a8a98,#0e4552)}
#aid .scene img{width:190px;margin:0 -66px}
#aid b{font-size:19px;color:var(--ink)}
#aid small{font-size:15px;font-weight:600;color:var(--soft)}
#aid button:disabled .scene{opacity:.4}`;
document.head.append(css);
const win=el('div'),panel=el('div','metal'),head=el('div','plate'),shut=el('button','x','Close'),body=el('div','body'),text=el('p'),all=el('div','all');
win.id='aid';
win.hidden=true;
win.setAttribute('role','dialog');
win.setAttribute('aria-label','First aid station');
shut.onclick=()=>toggle(false);
head.append(el('h2','','First aid station'),shut);
body.append(text,all);
panel.append(head,body);
win.append(panel);
document.body.append(win);
win.addEventListener('pointerdown',e=>{if(e.target==win)toggle(false)});

let pic='';
function make(n){
  if(!WARM.roll(n))return;
  GUIDE.note('aid');
  toggle(false)
}
// why there is no such button, or what it costs
function costs(n){
  const{TUNE,S}=WARM;
  return n>TUNE.most-S.aid?'No room':G.dev?'Free':`${n*TUNE.kelp} kelp`
}
function draw(healed){
  const{TUNE,S}=WARM,k=Math.floor(GEAR.S.kelp);
  pic=pic||partThumb('bandage',[240,190]);
  text.textContent=`${healed?'Patched up, good as new. ':''}How many first aid kits? Each one is half a health bar. `+
    `You carry ${S.aid||'none'}${S.aid?` of ${TUNE.most}`:''}, and have ${k} kelp.`;
  all.replaceChildren(...Array.from({length:TUNE.most},(_,i)=>{
    const n=i+1,b=el('button'),s=el('span','scene');
    for(let j=0;j<n;j++){
      const m=new Image;
      m.src=pic;
      m.alt='';
      s.append(m)
    }
    b.append(s,el('b','',`Make ${n}`),el('small','',costs(n)));
    b.disabled=n>WARM.can();
    b.onclick=()=>make(n);
    return b
  }))
}
function toggle(v,healed){
  if(v==!win.hidden)return;
  if(v){
    if(bp||hold)cancel();
    if(D.card)closeCard();
    unlock();
    keysOff();
    draw(healed)
  }
  win.hidden=!v;
  if(!v&&!menuUp&&$('menu').hidden&&lastPtr=='mouse')lock()
}
// while it is open the game hears no keys, but the buttons do
addEventListener('keydown',e=>{
  if(win.hidden)return;
  e.stopImmediatePropagation();
  const n=+(e.code.match(/^(?:Digit|Numpad)(\d)$/)||[])[1];
  if(e.code=='Escape'||e.code=='KeyE'&&!e.repeat)toggle(false);
  else if(n&&n<=WARM.can())make(n)
},true);

ITEMS.aid.use=()=>{
  const{TUNE,S}=WARM;
  if(!WARM.on)return say('You feel fine.');
  const healed=WARM.patch();
  if(WARM.can())return toggle(true,healed);
  if(healed)return;
  say(S.aid>=TUNE.most?`You carry ${TUNE.most} first aid kits, which is all you can.`:`A first aid kit takes ${TUNE.kelp} kelp. Pick some from the tall plants outside.`);
  GUIDE.note('aid')
};
return{toggle,get open(){return !win.hidden}}
})();
