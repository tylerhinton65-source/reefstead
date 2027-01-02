/* ---------- Subtitles ----------
   Everybody who speaks in this game already has their words on the screen: PAM and the Society boat in #vox, the office and the radio
   in #ofSay. This is the size of those words, and a switch to hide them while the voices go on. What nobody says out loud (your own
   thoughts in the office) always shows. Without PAM's voice her words stay whatever is set here, or she would be gone.
   Kept on this device under `reefstead-subtitles`. */
const SUBTITLES=(()=>{
const AT='reefstead-subtitles',NAMES={normal:'on',big:'large',huge:'very large',off:'off'};
let v='normal';
try{const q=localStorage.getItem(AT);if(NAMES[q])v=q}catch(e){}
function show(){
  for(const k in NAMES)document.body.classList.toggle('sub-'+k,k==v&&!(k=='off'&&(VOICE.mode!='on'||!SOUND.on)));
  option('mSubs','Subtitles',NAMES[v])
}
function choose(q){
  v=q;
  try{localStorage.setItem(AT,v)}catch(e){}
  show()
}
$('mSubs').onclick=()=>{const L=Object.keys(NAMES);choose(L[(L.indexOf(v)+1)%L.length])};
$('menu').addEventListener('click',show); // the voice may have been switched off just now
show();
return{choose,show,get at(){return v}}
})();
