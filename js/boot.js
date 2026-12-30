/* The loading screen: a bar that shows how far along it really is, and the reef behind it, with a submarine passing by.
   Everything that moves here is a plain CSS or Web animation of whole boxes, because the browser keeps those
   going by itself while the game is busy. Anything redrawn by a script would freeze along with it. */
const GAMENAME=document.title; // the name players see. It is written once, as the <title> in index.html
const BOOT_KEY='reefstead-ready'; // the version this device last got ready. A new one has to prepare its graphics again
let bootAt=0,bootMove=null,bootWait=false,bootFrom=0,bootTo=0;
const BOOT_CREEP=24000;
let bootSlide=700; // how long the slide takes, in thousandths of a second
const bootEnd=()=>bootTo<1?bootTo+(1-bootTo)*.08:1;
// where the bar is on the screen right now. The browser moves it while the game is busy, so work it out from the clock
function bootShown(){
  if(!bootMove||bootMove.startTime===null)return bootFrom;
  const t=performance.now()-bootMove.startTime,mix=(a,b,u)=>a+(b-a)*Math.max(0,Math.min(1,u));
  return t<bootSlide?mix(bootFrom,bootTo,t/bootSlide):mix(bootTo,bootEnd(),(t-bootSlide)/BOOT_CREEP)
}
// k: how far along, 0 to 1. The bar slides there softly, then creeps on a little, so it never stands still and never goes back
function boot(k,t,slide=700){
  const $=i=>document.getElementById(i),b=$('bar'),i=b.firstChild,at=v=>({transform:`translateX(${(v*100-100).toFixed(2)}%)`});
  if(t)$('bootmsg').textContent=t;
  if(k<=bootAt)return;
  // a slide that has not reached the screen yet must not be replaced, or a quick row of steps would hold the bar still
  if(bootMove&&bootMove.startTime===null&&k<1){
    if(!bootWait)bootMove.ready.then(()=>boot(bootWait),()=>{}).then(()=>{bootWait=false});
    bootWait=k;
    return
  }
  bootAt=k;
  b.setAttribute('aria-valuenow',Math.round(k*100));
  if(!i.animate){
    i.style.transform=at(k).transform;
    return
  }
  bootFrom=bootShown();
  bootTo=Math.max(bootFrom,k);
  bootSlide=slide;
  if(bootMove)bootMove.cancel();
  const long=slide+BOOT_CREEP;
  bootMove=i.animate([at(bootFrom),{...at(bootTo),offset:slide/long},at(bootEnd())],{duration:long,fill:'forwards'})
}
// a second, smaller line: why this start takes longer than usual
function bootNote(t){document.getElementById('bootnote').textContent=t}
const bootVersion=()=>(location.pathname.match(/\/versions\/([0-9a-f]{40})\//)||[])[1]||document.lastModified;
// the still picture of the city, for the main menu of a computer that doesn't show the living one
function bootStill(){
  const e=document.querySelector('#garden .places');
  if(!e||e.querySelector('.menu'))return;
  e.insertAdjacentHTML('beforeend','<img class="city menu" src="art/city-night.webp" alt="" decoding="async" onload="this.classList.add(\'in\')">')
}
function bootDone(){
  boot(1,'Ready');
  try{localStorage.setItem(BOOT_KEY,bootVersion())}catch(e){}
}
try{
  if(localStorage.getItem(BOOT_KEY)!=bootVersion())bootNote(Object.keys(localStorage).some(k=>/^(fathom|reefstead)-/.test(k))
    ?'Getting the new version ready. This takes longer only the first time after an update.'
    :'Getting ready for this computer. This takes longer only the first time.')
}catch(e){}
{
  // the first third, while the files arrive, is one long slide: starting a new one for each file would hold the bar still
  boot(.3,'',3500);
  const say={three:'Shaping rooms and buildings',models:'Hiding a wreck and a cave',places:'Filling the wide sea',arms:'Assembling the submarines',core:'Preparing the light',graphics:'Planting the corals',reef:'Placing the landmarks',city:'Setting up your base'};
  document.addEventListener('load',e=>{
    const s=e.target;
    if(s.tagName!='SCRIPT')return;
    const t=say[s.src.split('/').pop().split('.')[0]];
    if(t)document.getElementById('bootmsg').textContent=t
  },true);

  // the sea behind it: pictures taken in the game itself. They fade in as they arrive and hold nothing up
  const pic=(n,c,s='')=>`<img class="${c}" src="art/${n}.webp" alt="" decoding="async" onload="this.classList.add('in')" style="${s}">`;
  // middle in %, height in vh, seconds for a sway, mirrored
  const KELP=[[2,92,7,0],[11,62,6,1],[89,68,8,0],[98,100,7,1]];
  const g=document.createElement('div');
  g.id='garden';
  g.setAttribute('aria-hidden','true');
  // the look of this screen and the main menu. 'notes' (the logo was a sticky note at first) is the logo over the home reef, then the living menu (css/notes.css, js/game/lobby.js), 'reef' the one before it
  const LOOK='notes',notes=LOOK=='notes';
  document.documentElement.classList.toggle('notes',notes);
  // loading shows only the home reef, never a landmark: those are for the player to find (Tyler, Dec 29), and it is packed with animals, as sharp as the screen can show
  // (Tyler, Dec 29). Another view first at every start. A place is fetched when its turn comes, so a quick start only fetches one
  const BEST=[['whale','58% 60%'],['sealion','68% 60%'],['manta','66% 60%']];
  // three sizes: 1280 wide for phones and small windows, 2560, and 3840. The picture is drawn up to 11% larger than the window (css/notes.css)
  const wide=Math.max(innerWidth,innerHeight*16/9)*(devicePixelRatio||1)*1.11,slow=navigator.connection&&navigator.connection.downlink<4;
  const small=matchMedia('(pointer:coarse)').matches||wide<1450,cut=small?'-small':wide<2700||slow?'-mid':'';
  let turn=0;
  try{
    turn=(+localStorage.getItem('reefstead-place')||0)%BEST.length;
    localStorage.setItem('reefstead-place',turn+1)
  }catch(e){}
  const place=()=>{const[n,at]=BEST[turn++%BEST.length];return pic('load-'+n+cut,'city',`object-position:${at}`)};
  const BUBBLES=Array.from({length:14},(_,i)=>`<i style="left:${(i*37+9)%100}%;--s:${(5+i*7%11)}px;animation-duration:${7+i*3%6}s;animation-delay:-${i*2.3}s"></i>`).join('');
  g.innerHTML=notes?'<div class="places">'+place()+'</div><div class="shade"></div>'+BUBBLES:pic('reef','reef')
    +`<div class="sub"><div>${pic('sub','')}</div></div>`
    +KELP.map(([x,h,t,m],i)=>`<div class="kelp" style="left:calc(${x}% - ${(h*.22).toFixed(1)}vh);height:${h}vh;animation-duration:${t}s;animation-delay:-${i*2.3}s">${pic('kelp','',m?'transform:scaleX(-1)':'')}</div>`).join('')
    +'<div class="shade"></div>'
    +BUBBLES;
  document.getElementById('boot').prepend(g);
  // every ten seconds the next place fades in over the one before
  if(notes){
    const all=g.querySelector('.places'),next=setInterval(()=>{
      if(document.getElementById('boot').classList.contains('ready'))return clearInterval(next);
      if(!all.lastChild.classList.contains('in'))return; // still on its way
      if(all.children.length>1)all.firstChild.remove();
      all.insertAdjacentHTML('beforeend',place())
    },10000)
  }
}
