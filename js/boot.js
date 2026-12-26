/* The loading screen: a bar that keeps gliding, and a little coral garden behind it.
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
  const FILES=57;
  let n=0;
  document.addEventListener('load',e=>{
    const s=e.target;
    if(s.tagName!='SCRIPT')return;
    n++;
    boot(Math.min(.5,n/FILES*.5),say[s.src.split('/').pop().split('.')[0]])
  },true);

  // the garden: a few drawings, each its own box so it can sway
  let seed=7;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  // a coral that keeps splitting in two
  const branch=(x,y,a,l,w,out)=>{
    const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l,b=a+(rnd()-.5)*.5;
    out.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)}Q${(x+Math.sin(b)*l*.6).toFixed(1)} ${(y-Math.cos(b)*l*.6).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)}" stroke-width="${w.toFixed(1)}"/>`);
    if(w<2.6)return;
    branch(X,Y,a-.2-rnd()*.45,l*.8,w*.72,out);
    branch(X,Y,a+.2+rnd()*.45,l*.8,w*.72,out)
  };
  const DRAW={
    stag:()=>{
      const o=[];
      for(const a of[-.55,0,.5])branch(100,204,a,46,13,o);
      return o.join('')
    },
    fan:()=>{
      const o=[];
      for(let i=-4;i<5;i++)branch(100,204,i*.19,50,6,o);
      return o.join('')
    },
    tubes:()=>[[52,120],[78,70],[106,96],[130,48],[154,128]].map(([x,y])=>`<path d="M100 208Q${x} 190 ${x} ${y}" stroke-width="21"/><ellipse class="in" cx="${x}" cy="${y-8}" rx="7" ry="3.500"/>`).join(''),
    kelp:()=>[70,102,132].map((x,i)=>{
      const top=30+i*22;
      let s=`<path d="M${x} 206Q${x-14} 150 ${x} ${top+60}T${x} ${top}" stroke-width="4"/>`;
      for(let y=190,k=1;y>top;y-=17,k=-k)s+=`<path class="fill" d="M${x} ${y}q${k*12} -20 ${k*32} -19q${-k*8} 17 ${-k*32} 19"/>`;
      return s
    }).join(''),
    brain:()=>'<path class="fill" d="M20 206C14 132 60 104 102 106S188 140 180 206z"/>'+[0,1,2,3].map(i=>`<path class="in" d="M${44+i*30} 196q-14 -18 0 -32t2 -34" stroke-width="4"/>`).join('')
  };
  // what, where across the screen in %, height in vmin, colour, layer (0 far, 1 near)
  const PLANTS=[
    ['kelp',4,62,'#1d8a94',0],['fan',19,40,'#2391a0',0],['stag',36,30,'#1d8a94',0],['tubes',63,32,'#2391a0',0],['kelp',78,54,'#1d8a94',0],['fan',95,46,'#2391a0',0],
    ['brain',1,24,'#d98a4e',1],['stag',14,38,'#ff7a5c',1],['tubes',28,22,'#f2b84b',1],['brain',73,17,'#c76a8e',1],['fan',84,36,'#e0608a',1],['stag',98,33,'#ff9a5c',1]
  ];
  const g=document.createElement('div');
  g.id='garden';
  g.setAttribute('aria-hidden','true');
  g.innerHTML=PLANTS.map(([k,x,h,c,near],i)=>`<svg class="${near?'near':''} ${k}" viewBox="0 0 200 210" style="left:${x}%;height:${h}vmin;color:${c};animation-duration:${5+i%4}s;animation-delay:-${i*1.7}s">${DRAW[k]()}</svg>`).join('')
    +'<div class="sand"></div>'
    +Array.from({length:12},(_,i)=>`<i style="left:${(i*37+9)%100}%;--s:${(5+i*7%11)}px;animation-duration:${7+i*3%6}s;animation-delay:-${i*2.3}s"></i>`).join('');
  document.getElementById('boot').prepend(g)
}
