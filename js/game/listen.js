/* ---------- "Music" on the main menu, and "All songs and my votes" in the pause menu ----------
   Opens the music page (music/index.html: every song, with a thumb up and a thumb down) over the menu. The menu's own music is
   silent meanwhile. To take it away, see docs/systems.md, The music page. */
const MUSICPAGE=(()=>{
const b=document.createElement('button');
b.id='bMusic';
b.textContent='Music';
$('bAqua').after(b);
let page=null,from=b;
function shut(){
  if(!page)return;
  page.remove();
  page=null;
  SOUND.mix('music',{}); // back to the volumes the player chose
  JUKE.draw(); // the votes may be new
  from.focus()
}
function open(by){
  if(page)return;
  from=by;
  page=document.createElement('iframe');
  page.src='music/index.html';
  page.title='Music';
  page.allow='autoplay; clipboard-write';
  page.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:30;background:#04212c';
  page.onload=()=>page&&page.contentWindow.focus();
  document.body.append(page);
  SOUND.level({music:0,sea:0,fx:0})
}
b.onclick=()=>open(b);
addEventListener('message',e=>{if(page&&e.source==page.contentWindow&&e.data=='music-shut')shut()});
return{open}
})();
