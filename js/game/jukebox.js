/* ---------- The music player in the pause menu ----------
   Lists SOUND.tracks. Picking one plays it right away while the game stays paused, and it keeps playing when you go back.
   Shuffle, the normal setting, starts on a random song and plays every one before any comes back. The songs are in js/sound.js.
   The thumbs (Tyler, Dec 31 2026) are the same votes as on the music page (music/index.html), kept on this device. */
const JUKE=(()=>{
const box=$('juke');
box.innerHTML=`<div class="now">
  <button class="prev" aria-label="Previous song"><svg viewBox="0 0 24 24"><path d="M19 5v14L9 12zM5 5h3v14H5z"/></svg></button>
  <button class="play"></button>
  <button class="next" aria-label="Next song"><svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg></button>
  <p role="status"><b></b><span></span></p>
  <button class="vote up" aria-label="Thumbs up for this song"></button>
  <button class="vote down" aria-label="Thumbs down for this song"></button></div>
  <div class="songs"></div>
  <button class="all">All songs and my votes</button>`;
const q=s=>box.querySelector(s),L=[{id:'auto',n:'Shuffle all',t:''},...SOUND.tracks],
  PLAY='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',STOP='<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';
const THUMB='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 10h4v11H2zM8 21h9.200a2.500 2.500 0 0 0 2.400-1.800l2.200-7.400A2.200 2.200 0 0 0 19.700 9H14l.9-4.600A2 2 0 0 0 13 2l-5 7.600z"/></svg>';
let playing=false,shown='';
// {song: 1 or -1}. Read again each time, because the music page writes it too
const VOTES='reefstead-songs';
let votes={};
const readVotes=()=>{
  try{
    votes=JSON.parse(localStorage.getItem(VOTES))||{}
  }catch(e){} // no storage: they last until the game closes
};
function vote(v){
  readVotes();
  const id=SOUND.song;
  if(votes[id]==v)delete votes[id];
  else votes[id]=v;
  try{
    localStorage.setItem(VOTES,JSON.stringify(votes))
  }catch(e){}
  draw()
}
const at=()=>Math.max(0,L.findIndex(s=>s.id==SOUND.track()));
function draw(){
  readVotes();
  const all=!at(),s=L.find(s=>s.id==SOUND.song),b=q('.play');
  q('b').textContent=s.n;
  q('span').textContent=(all?'Shuffle. ':'')+s.t;
  shown=SOUND.song;
  for(const[k,v]of[['up',1],['down',-1]])q('.vote.'+k).setAttribute('aria-pressed',votes[shown]==v);
  const m=SOUND.on&&SOUND.mix('music').on;
  b.innerHTML=m?STOP:PLAY;
  b.setAttribute('aria-label',m?'Turn the music off':'Turn the music on');
  [...q('.songs').children].forEach((e,i)=>{e.setAttribute('aria-pressed',i==at());e.classList.toggle('now',!!i&&L[i].id==SOUND.song);
    const v=votes[L[i].id]||0;
    e.classList.toggle('liked',v>0);
    e.classList.toggle('disliked',v<0);
    e.lastChild.hidden=!v;
    e.setAttribute('aria-label',L[i].n+(v>0?', thumbs up':v<0?', thumbs down':''))
  })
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
  b.innerHTML=`<span></span><i hidden>${THUMB}</i>`;
  b.firstChild.textContent=s.n;
  b.onclick=()=>pick(i);
  q('.songs').append(b)
});
// in the shuffle they step through its order, otherwise through the list
const go=n=>{
  if(at())return pick((at()-1+n+L.length-1)%(L.length-1)+1);
  SOUND.skip(n);
  listen(true)
};
for(const[k,v]of[['up',1],['down',-1]]){
  q('.vote.'+k).innerHTML=THUMB;
  q('.vote.'+k).onclick=()=>vote(v)
}
q('.all').onclick=()=>MUSICPAGE.open(q('.all'));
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
return{vote,pick,listen,set,draw,get playing(){return playing},L}
})();
