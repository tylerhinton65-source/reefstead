/* The loading screen: a bar that keeps gliding, and the reef behind it, with a submarine passing by.
   Everything that moves here is a plain CSS or Web animation of whole boxes, because the browser keeps those
   going by itself while the game is busy. Anything redrawn by a script would freeze along with it. */
const BOOT_KEY='reefstead-load'; // how many seconds the long part took last time on this device
let bootGlide=null,bootT0=0;
// k: how far along, 0 to 1. While the bar is gliding it only listens to the message
function boot(k,t){
  const $=i=>document.getElementById(i),b=$('bar'),i=b.firstChild;
  if(t)$('bootmsg').textContent=t;
  b.setAttribute('aria-valuenow',Math.round(k*100));
  if(bootGlide&&k<1)return;
  if(bootGlide){
    i.style.transform=getComputedStyle(i).transform;
    bootGlide.cancel();
    bootGlide=null;
    i.getBoundingClientRect();
    try{localStorage.setItem(BOOT_KEY,((performance.now()-bootT0)/1000).toFixed(1))}catch(e){}
  }
  i.style.transform=`translateX(${k*100-100}%)`
}
// the long part: glide from k at the pace of last time, then ever slower, so it never stops and never arrives early
function bootAlong(k){
  let s=9;
  try{s=Math.min(90,Math.max(1.5,+localStorage.getItem(BOOT_KEY)||s))}catch(e){}
  const i=document.getElementById('bar').firstChild,at=v=>({transform:`translateX(${v*100-100}%)`});
  bootT0=performance.now();
  if(!i.animate)return;
  bootGlide=i.animate([
    at(k),
    {...at(k+(1-k)*.86),offset:.2},
    {...at(k+(1-k)*.95),offset:.45},
    at(.995)
  ],{duration:s*5000,fill:'forwards'})
}
{
  // the first half follows the files as each one finishes
  const say={three:'Shaping rooms and buildings',models:'Hiding a wreck and a cave',places:'Filling the wide sea',arms:'Assembling the submarines',core:'Preparing the light',graphics:'Planting the corals',reef:'Placing the landmarks',city:'Setting up your base'};
<<<<<<< Updated upstream
  const FILES=63;
=======
  const FILES=63;
>>>>>>> Stashed changes
  let n=0;
  document.addEventListener('load',e=>{
    const s=e.target;
    if(s.tagName!='SCRIPT')return;
    n++;
    boot(Math.min(.5,n/FILES*.5),say[s.src.split('/').pop().split('.')[0]])
  },true);

  // the sea behind it: pictures taken in the game itself. They fade in as they arrive and hold nothing up
  const pic=(n,c,s='')=>`<img class="${c}" src="art/${n}.webp" alt="" decoding="async" onload="this.classList.add('in')" style="${s}">`;
  // middle in %, height in vh, seconds for a sway, mirrored
  const KELP=[[2,92,7,0],[11,62,6,1],[89,68,8,0],[98,100,7,1]];
  const g=document.createElement('div');
  g.id='garden';
  g.setAttribute('aria-hidden','true');
  g.innerHTML=pic('reef','reef')
    +`<div class="sub"><div>${pic('sub','')}</div></div>`
    +KELP.map(([x,h,t,m],i)=>`<div class="kelp" style="left:calc(${x}% - ${(h*.22).toFixed(1)}vh);height:${h}vh;animation-duration:${t}s;animation-delay:-${i*2.3}s">${pic('kelp','',m?'transform:scaleX(-1)':'')}</div>`).join('')
    +'<div class="shade"></div>'
    +Array.from({length:14},(_,i)=>`<i style="left:${(i*37+9)%100}%;--s:${(5+i*7%11)}px;animation-duration:${7+i*3%6}s;animation-delay:-${i*2.3}s"></i>`).join('');
  document.getElementById('boot').prepend(g)
}
