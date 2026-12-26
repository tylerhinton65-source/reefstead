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
  <label>Music volume<input type="range" min="0" max="1.5" step=".05"></label>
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
  b.innerHTML=playing?STOP:PLAY;
  b.setAttribute('aria-label',playing?'Stop listening':'Listen');
  [...q('.songs').children].forEach((e,i)=>{e.setAttribute('aria-pressed',i==at());e.classList.toggle('now',!!i&&L[i].id==SOUND.song)})
}
function listen(v){
  playing=SOUND.listen(v);
  $('mSound').textContent='Sound: '+(SOUND.on?'on':'off'); // listening switches the sound on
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
q('.play').onclick=()=>listen(!playing);
const v=q('input');
v.value=SOUND.loud();
v.oninput=()=>SOUND.loud(+v.value);
// back in the game, or out of sight: the player stops and the sea comes back
const hide=SOUND.hide;
SOUND.hide=h=>{hide(h);if(playing&&!SOUND.listen()){playing=false}draw()};
const toggle=SOUND.toggle;
SOUND.toggle=v=>{const on=toggle(v);if(!on&&playing)listen(false);return on};
draw();
return{pick,listen,get playing(){return playing},L}
})();
