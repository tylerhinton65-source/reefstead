/* ---------- The quiet sea behind the pause menu ----------
   One small, blurred picture of the last frame, laid over the whole screen while #menu is open. It is taken once when the menu
   opens, so pausing costs the graphics card nothing. HUSH.look(drawn) is called every frame, right after drawing: the picture
   can only be taken in the same frame as the drawing. */
const HUSH=(()=>{
const c=document.createElement('canvas'),x=c.getContext('2d'),soft='filter'in x;
let open=false;
$('shade').append(c);
function take(){
  // a browser that can't blur a drawing gets a much smaller one: stretched to the screen it is soft as well
  c.width=soft?480:120;
  c.height=Math.max(1,Math.round(c.width*innerHeight/innerWidth));
  x.imageSmoothingQuality='high';
  x.drawImage(cv,0,0,c.width,c.height);
  if(!soft)return;
  // a little larger than the screen, or the blur would leave a pale edge
  x.filter='blur(2.2px) saturate(1.12)';
  x.drawImage(c,-8,-8,c.width+16,c.height+16);
  x.filter='none'
}
function look(drawn){
  const now=!$('menu').hidden;
  if(now==open)return;
  open=now;
  if(!now)return;
  if(!drawn)fx.draw();
  take()
}
// the arrow keys walk through the words
$('menu').addEventListener('keydown',e=>{
  const n=e.code=='ArrowDown'?1:e.code=='ArrowUp'?-1:0;
  if(!n||e.target.tagName=='INPUT')return;
  const L=[...$('menu').querySelectorAll('button')].filter(b=>b.offsetParent),i=L.indexOf(document.activeElement);
  if(!L.length)return;
  L[(i+n+L.length)%L.length].focus();
  e.preventDefault()
});
return{look}
})();
