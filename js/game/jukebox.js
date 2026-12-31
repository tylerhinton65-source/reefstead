/* ---------- The music player in the pause menu ----------
   Lists SOUND.tracks. Picking one plays it right away while the game stays paused, and it keeps playing when you go back.
   Shuffle, the normal setting, starts on a random song and plays every one before any comes back. The songs are in js/sound.js. */
const JUKE=(()=>{
const box=$('juke');
box.innerHTML=`<div class="now">
  <button class="prev" aria-label="Previous song"><svg viewBox="0 0 24 24"><path d="M19 5v14L9 12zM5 5h3v14H5z"/></svg></button>
  <button class="play"></button>
  <button class="next" aria-label="Next song"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg></button>
  <p role="status"><b></b><span></span></p></div>
  <div class="songs"></div>`;
const q=s=>box.querySelector(s),L=[{id:'auto',n:'Shuffle all',t:''},...SOUND.tracks],
  PLAY='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',STOP='<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
let playing=false,shown='';
const at=()=>Math.max(0,L.findIndex(s=>s.id==SOUND.track()));
function draw(){
  const all=!at(),s=L.find(s=>s.id==SOUND.song),b=q('.play');
  q('b').textContent=s.n;
  q('span').textContent=(all?'Shuffle. ':'')+s.t;
  shown=SOUND.song;
  const m=SOUND.on&&SOUND.mix('music').on;
  b.innerHTML=m?STOP:PLAY;
  b.setAttribute('aria-label',m?'Turn the music off':'Turn the music on');
  [...q('.songs').children].forEach((e,i)=>{e.setAttribute('aria-pressed',i==at());e.classList.toggle('now',!!i&&L[i].id==SOUND.song)})
}
// the switches and volumes for sound effects and for music, in the pause menu's options
const rows={fx:'Sound effects',music:'Music'};
for(const k in rows){
  const row=$('mix').appendChild(document.createElement('div')),b=document.createElement('button'),v=document.createElement('input');
  b.id='mix-'+k;
  Object.assign(v,{type:'range',min:0,max:1.5,step:.05});
  v.setAttribute('aria-label',rows[k]+' volume');
  row.append(b,v);
  b.onclick=()=>set(k,{on:!SOUND.mix(k).on});
  v.oninput=()=>set(k,{v:+v.value,on:+v.value>0})
}
function set(k,o){
  if(o&&o.on&&!SOUND.mix(k).v)o={...o,v:.5}; // switched on again after sliding it all the way down
  const m=SOUND.mix(k,o),b=$('mix-'+k);
  option(b.id,rows[k],m.on?'on':'off');
  b.nextSibling.value=m.on?m.v:0;
  if(o&&k=='music'){if(!m.on&&playing)listen(false);else draw()}
}
function listen(v){
  if(v&&!SOUND.mix('music').on)set('music',{on:true});
  playing=SOUND.listen(v);
  option('mSound','All sound',SOUND.on?'on':'off'); // listening switches the sound on
  draw()
}
function pick(i){
  SOUND.track(L[(i+L.length)%L.length].id);
  listen(true)
}
L.forEach((s,i)=>{
  const b=document.createElement('button');
  b.textContent=s.n;
  b.onclick=()=>pick(i);
  q('.songs').append(b)
});
// in the shuffle they step through its order, otherwise through the list
const go=n=>{
  if(at())return pick((at()-1+n+L.length-1)%(L.length-1)+1);
  SOUND.skip(n);
  listen(true)
};
q('.prev').onclick=()=>go(-1);
q('.next').onclick=()=>go(1);
setInterval(()=>{if(SOUND.song!=shown)draw()},700);
// the same switch as Music in the options: off means off everywhere, until it is switched on again
q('.play').onclick=()=>SOUND.on&&SOUND.mix('music').on?set('music',{on:false}):listen(true);
for(const k in rows)set(k);
// back in the game, or out of sight: the player stops and the sea comes back
const hide=SOUND.hide;
SOUND.hide=h=>{
  hide(h);
  if(playing&&!SOUND.listen())playing=false;
  // the main menu has music, so its options keep it going
  if(h&&menuUp&&!document.hidden&&SOUND.ready&&SOUND.on&&SOUND.mix('music').on&&!playing)listen(true);
  draw()
};
const toggle=SOUND.toggle;
SOUND.toggle=v=>{const on=toggle(v);if(!on&&playing)listen(false);draw();return on};
draw();
return{pick,listen,set,draw,get playing(){return playing},L}
})();
