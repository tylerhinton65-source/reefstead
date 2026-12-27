/* The loading screen: a bar that shows how far along it really is, and the reef behind it, with a submarine passing by.
   Everything that moves here is a plain CSS or Web animation of whole boxes, because the browser keeps those
   going by itself while the game is busy. Anything redrawn by a script would freeze along with it. */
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
  const pic=(n,c,s='',big='')=>`<img class="${c}" ${big} src="art/${n}.webp" alt="" decoding="async" onload="this.classList.add('in')" style="${s}">`;
  // middle in %, height in vh, seconds for a sway, mirrored
  const KELP=[[2,92,7,0],[11,62,6,1],[89,68,8,0],[98,100,7,1]];
  const g=document.createElement('div');
  g.id='garden';
  g.setAttribute('aria-hidden','true');
  // the look of this screen and the main menu. 'notes' is the night city with sticky notes (css/notes.css), 'reef' the one before it
  const LOOK='notes',notes=LOOK=='notes';
  document.documentElement.classList.toggle('notes',notes);
  if(notes){
    let n=0;
    try{n=+localStorage.getItem('reefstead-reply')||0;localStorage.setItem('reefstead-reply',(n+1)%REPLIES.length)}catch(e){}
    const [about,lines,from]=REPLIES[n%REPLIES.length],b=document.createElement('b'),d=document.createElement('div');
    b.textContent='Automatic reply: '+about;
    d.append(...['To: Jerry',...lines,from].map(t=>{const p=document.createElement('p');p.textContent=t;return p}));
    document.getElementById('reply').append(b,d)
  }
  // the big picture is for screens wider than 1920 real pixels; phones and small windows get the small one
  const SHARP=matchMedia('(pointer:coarse)').matches?'':'srcset="art/city-night.webp 1920w,art/city-night-4k.webp 3840w" sizes="max(104vw,185vh)"';
  g.innerHTML=notes?pic('city-night','city','',SHARP)+'<div class="shade"></div>':pic('reef','reef')
    +`<div class="sub"><div>${pic('sub','')}</div></div>`
    +KELP.map(([x,h,t,m],i)=>`<div class="kelp" style="left:calc(${x}% - ${(h*.22).toFixed(1)}vh);height:${h}vh;animation-duration:${t}s;animation-delay:-${i*2.3}s">${pic('kelp','',m?'transform:scaleX(-1)':'')}</div>`).join('')
    +'<div class="shade"></div>'
    +Array.from({length:14},(_,i)=>`<i style="left:${(i*37+9)%100}%;--s:${(5+i*7%11)}px;animation-duration:${7+i*3%6}s;animation-delay:-${i*2.3}s"></i>`).join('');
  document.getElementById('boot').prepend(g)
}
