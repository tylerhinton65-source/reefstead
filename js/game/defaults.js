/* ---------- Restore defaults, in the pause menu ----------
   Tyler, Dec 30 2026: "can i have a restore defaults for each menu option?"
   A changed setting gets a small arrow at the end of its line, and each page has a button that puts all of it back. After that the button
   says Undo. Only settings of this device are in here, never anything of a saved game. Dev mode is left alone: it changes the game itself.
   A new setting needs one line in LIST: the page, the id of its button (none: no arrow), how to read it, how to set it, what is normal */
const DEFAULTS=(()=>{
const mix=k=>({get:()=>SOUND.mix(k),set:v=>JUKE.set(k,v),normal:SOUND.normal[k]});
const set=k=>({get:()=>KEYMAP.get(k),set:v=>KEYMAP.set(k,v),normal:KEYMAP.NORMAL[k]}); // js/keys.js
const LIST=[
  {page:'Options',id:'mSound',get:()=>SOUND.on,set:v=>{SOUND.toggle(v);sndT()},normal:true},
  {page:'Options',id:'mix-fx',...mix('fx')},
  {page:'Options',id:'mix-music',...mix('music')},
  {page:'Options',id:'mVoice',get:()=>VOICE.mode,set:v=>VOICE.choose(v),normal:'on'},
  {page:'Options',id:'mSubs',get:()=>SUBTITLES.at,set:v=>SUBTITLES.choose(v),normal:'normal'},
  {page:'Options',id:'mQual',get:()=>choice,set:v=>pickQuality(v),normal:'auto'},
  {page:'Options',id:'mStorm',get:()=>WEATHER.wish,set:v=>WEATHER.choose(v),normal:true},
  {page:'Options',id:'mDiscord',get:()=>DISCORD.on,set:v=>DISCORD.choose(v),normal:true},
  {page:'Controls',id:'cMouse',...set('mouse')},
  {page:'Controls',id:'cFlip',...set('flip')},
  {page:'Controls',id:'cLook',...set('look')},
  {page:'Controls',id:'cPadFlip',...set('padflip')},
  {page:'Controls',id:'cSwap',...set('swap')},
  {page:'Controls',id:'cShake',...set('shake')},
  {page:'Controls',id:'cPics',...set('pics')},
  {page:'Controls',get:()=>KEYMAP.all(),set:v=>KEYMAP.all(v),normal:'{}'},
  {page:'Controls',get:()=>PAD.all(),set:v=>PAD.all(v),normal:'{}'},
  {page:'Music',get:()=>SOUND.track(),set:v=>{SOUND.track(v);JUKE.draw()},normal:'auto'},
  {page:'Music',...mix('music')}
];
// one that is hidden can't be seen changing, so it is left as it is
const shown=q=>!q.id||!$(q.id).hidden;
const same=(a,b)=>typeof a=='object'?a.on==b.on&&Math.abs(a.v-b.v)<.001:a===b;
const changed=q=>shown(q)&&!same(q.get(),q.normal);
const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 4.500v5.500H10M5 10a7.500 7.500 0 1 1-.600 4.500"/></svg>';
const button=(c,f)=>{
  const b=document.createElement('button');
  b.className=c;
  b.innerHTML=ARROW;
  b.onclick=f;
  return b
};

for(const q of LIST){
  if(!q.id)continue;
  const b=$(q.id);
  let row=b.parentNode;
  if(!row.matches('#mix div')){
    row=document.createElement('div');
    b.replaceWith(row);
    row.append(b)
  }
  row.classList.add('setrow');
  q.back=button('back',()=>{
    q.set(q.normal);
    b.focus({preventScroll:true})
  });
  row.append(q.back)
}

const pages=[...new Set(LIST.map(q=>q.page))].map(n=>{
  const p={L:LIST.filter(q=>q.page==n),was:null},word=document.createElement('span');
  p.b=button('restore',()=>{
    if(p.was){
      for(const[q,v]of p.was)q.set(v);
      p.was=null;
      return
    }
    const L=p.L.filter(changed);
    p.was=L.map(q=>[q,q.get()]);
    for(const q of L)q.set(q.normal)
  });
  p.word=word;
  p.b.append(word);
  const s=$('menu').querySelector(`section[data-n="${n}"]`),o=s.querySelector('.opts');
  o?o.after(p.b):s.append(p.b);
  return p
});

function draw(){
  for(const q of LIST){
    if(!q.back)continue;
    q.back.hidden=!changed(q);
    const name=$(q.id).firstChild;
    q.back.title='Back to the default';
    q.back.setAttribute('aria-label',`Put ${name?name.textContent:'this'} back to the default`)
  }
  for(const p of pages){
    const n=p.L.some(changed);
    if(n)p.was=null; // something was changed again since
    p.word.textContent=p.was?'Undo':'Restore defaults';
    p.b.disabled=!n&&!p.was
  }
}
// after the button's own work, whichever button it was
for(const e of['click','input'])$('menu').addEventListener(e,draw);
// Undo is only for right after: coming back to the menu later starts over
new MutationObserver(()=>{
  if($('menu').hidden)for(const p of pages)p.was=null;
  else draw()
}).observe($('menu'),{attributes:true,attributeFilter:['hidden']});
draw();
return{LIST,draw,changed}
})();
