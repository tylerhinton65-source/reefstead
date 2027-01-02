/* ---------- The bar along the top (css/topbar.css): your air, with a mark for the swim home, and the supplies ---------- */
const sizeC=(c,x)=>{
  // asking the page for a size makes it lay everything out again, so not for every picture
  if(!c.wide||!(c.ask-->0)){
    c.wide=c.clientWidth;
    c.tall=c.clientHeight;
    c.ask=20
  }
  const r=Math.min(devicePixelRatio||1,2),w=c.wide*r|0,h=c.tall*r|0;
  if(c.width!=w||c.height!=h){c.width=w;c.height=h}
  x.setTransform(r,0,0,r,0,0);
  x.clearRect(0,0,w,h);
  return[c.wide,c.tall]
};
const wx=$('wayC').getContext('2d');
// fills a gauge in the top bar: v is how full, m what would be added, both 0 to 1
const dial=(e,v,m=0)=>{
  const a=clamp(v,0,1).toFixed(3),b=clamp(m,0,1-a).toFixed(3);
  if(e.dv==a&&e.dm==b)return;
  e.style.setProperty('--fill',e.dv=a);
  e.style.setProperty('--add',e.dm=b)
};
// an option in the pause menu: its name, and what it is set to
function option(id,name,v){
  const u=document.createElement('u'),b=document.createElement('b');
  u.textContent=': ';
  b.textContent=v;
  b.className=v=='off'?'':'yes';
  $(id).replaceChildren(name,u,b)
}
const TANK={s:$('pack').querySelector('.air'),home:$('pack').querySelector('.air em')};
// what hangs under the bar follows its height
new ResizeObserver(()=>{
  const b=$('pack').getBoundingClientRect().bottom;
  document.documentElement.style.setProperty('--bar',Math.round(b)+'px')
}).observe($('pack'),{box:'border-box'});
/* On a PC the bar stays on one line (Tyler, Dec 28 2026). When it gets too long, words go one step at a time: s1 to s6 in css/topbar.css.
   Only when even that doesn't fit does it take a second row (`wrap`). Phones have rows of their own */
{
  const e=$('pack'),STEPS=6,EASE=50,pc=matchMedia('(min-width:761px) and (min-height:481px)');
  let at=0,due=0;
  const put=n=>{
    for(let i=1;i<=STEPS;i++)e.classList.toggle('s'+i,i<=n);
    e.classList.toggle('wrap',n>STEPS);
    for(const c of['names','own','big','roomy'])e.classList.remove(c);
    e.style.width=''
  };
  // how much room is left at step n
  const left=(n,...more)=>{
    put(n);
    e.classList.add(...more);
    let w=innerWidth-76-14;
    // at the last step the warning hangs below the bar
    for(const id of n==STEPS?['me','near']:['me','near','alarm'])w-=$(id)&&$(id).offsetWidth?$(id).offsetWidth+8:0;
    return w
  };
  const fit=()=>{
    due=0;
    if(!pc.matches)return put(at=0);
    let n=0;
    // a word comes back only when there is room to spare, or it would come and go with every number
    while(n<=STEPS&&left(n)<(n<at?EASE:0))n++;
    at=n;
    // what the last step gave away for nothing comes back, and the rest is air between the cells
    const more=[];
    if(n>2&&n<5&&left(n,'names')>=(had.has('names')?0:EASE))more.push('names');
    if(n>0&&n<5&&left(n,...more,'own')>=(had.has('own')?0:EASE))more.push('own');
    if(n==5&&left(n,'big')>=(had.has('big')?0:EASE))more.push('big');
    had=new Set(more);
    const air=Math.min(left(n,...more),220);
    if(n<1||n>STEPS||air<10)return;
    e.style.width=e.offsetWidth+air+'px';
    e.classList.add('roomy')
  };
  let had=new Set;
  const ask=()=>{due=due||setTimeout(fit)},seen=new ResizeObserver(ask);
  addEventListener('resize',ask);
  // the base's and the sub's part are made by files that load later
  addEventListener('load',()=>{for(const id of['me','near','alarm'])if($(id))seen.observe($(id))})
}
// and what floats above the bottom of the screen stands on the highest thing there: PAM's words, a message, the build menu
{
  const root=document.documentElement.style,seen=new ResizeObserver(()=>{
    const note=$('ltoast').offsetHeight;
    root.setProperty('--note',note+'px');
    root.setProperty('--dock',Math.min($('dock').offsetHeight,innerHeight-note-16)+'px')
  });
  addEventListener('load',()=>{seen.observe($('dock'));seen.observe($('ltoast'))})
}
/* What is open, as a class on the page, so a style can ask `body.has-note`. A style with `body:has(...)` makes the browser work out the whole
   page again at every change, many times a second. `:not(#_)` in the styles only keeps them as strong as they were with an id in them. */
{
  const OPEN={
    'has-note':['ltoast',e=>e.classList.contains('on')],
    'has-map':['wmap',e=>!e.hidden],
    'has-journal':['jr',e=>!e.hidden],
    'has-saves':['saves',e=>!e.hidden],
    'has-paper':['paper',e=>e.classList.contains('on')],
    'has-hint':['under',e=>[...e.querySelectorAll('p')].some(p=>p.firstChild)]
  };
  addEventListener('load',()=>{
    for(const name in OPEN){
      const[id,open]=OPEN[name],e=$(id);
      if(!e)continue;
      const look=()=>{
        const on=open(e);
        if(document.body.classList.contains(name)!=on)document.body.classList.toggle(name,on)
      };
      new MutationObserver(look).observe(e,id=='under'?{childList:true,subtree:true,characterData:true}:{attributes:true,attributeFilter:['class','hidden']});
      look()
    }
  })
}
let hudT=0,airS=1,packKey='';
/* The second panel: the base you are at or the sub you are in, and your supplies. The supplies are always there
   (Tyler, Dec 30 2026: "maybe that should stay up full time"): with their names at a base, while you build and before there is a base,
   and otherwise as one slim line of stones and numbers */
function nearby(){
  const at=!$('pwr').hidden||D.in||D.menu||!!bp||!!hold||!base.m.length&&!D.sub;
  if($('near').classList.contains('slim')==at)$('near').classList.toggle('slim',!at)
}
function homeOf(p){
  let d=1e9,b=null;
  for(const q of city.b){if(G.story?!givesAir(q):!POWER.on(q))continue;const l=Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-TYPES[q.t].r-AIRBY);if(l<d){d=l;b=q}}
  for(const e of fleet)if(e!=D.sub){const l=Math.max(0,p.distanceTo(e.s.p)-e.d.body.l);if(l<d){d=l;b={x:e.s.p.x,z:e.s.p.z}}}
  {const l=62-p.y;if(l<d-4){d=l;b=b&&{...b,top:1}}}
  for(const q of feetL){const l=Math.max(0,Math.hypot(q.x-p.x,q.z-p.z)-q.r-AIRBY);if(l<d){d=l;b=q}}
  return[d,b]
}
function hudDraw(dt,t){
  if(!D.on||ride)return;
  hudT-=dt;
  if(hudT>0)return;
  hudT=.045;
  const p=D.p,inn=D.in||D.dry||inS()||SURFACE.air||UNDER.air||BELOW.air;
  if(G.story){
    const mx=airMax(),d=Math.min(homeOf(p)[0],UNDER.breath(p)),nd=inn?0:(d/(swimPace()[0]*LOOT.n.swim*NEEDS.slow())*1.15+(d>1?2:0))*LOOT.n.use,a=Math.max(0,G.air),lo=!inn&&!G.dev&&(a<nd+6||a<=LOWAIR()),bad=!inn&&!G.dev&&(a<nd||a<10);
    airS=mix(airS,a/mx,.25);
    $('pAir').textContent=clock(a);
    TANK.s.className='air'+(bad?' bad':lo?' warn':'');
    const nt=inn?(UNDER.air?'Cave air':(SURFACE.air||BELOW.air)&&!D.sub?'Fresh air':D.dry&&!D.in&&SUPPORT.breathing?SUPPORT.breathing>1?'Too little oxygen':'Thin air':D.dry&&!D.in&&!SUPPORT.fresh(p)&&a<mx-.5?'Filling slowly':'Breathing cabin air'):d<1?'Refilling':bad?'Head for air now':lo?a<nd+6?'Time to turn back':'Air is getting low':`Air is ${nd<60?Math.ceil(nd)+' s':clock(nd)} away`;
    if($('pNote').textContent!=nt)$('pNote').textContent=nt;
    dial(TANK.s,airS);
    nearby();
    TANK.home.hidden=!(nd>1&&!inn);
    TANK.home.style.setProperty('--home',Math.min(1,nd/mx).toFixed(3));
    const k=RK.map(k=>G.res[k]).join()+HAUL.row().join()+GEAR.row().join()+base.food+G.dev+STORES.cap();
    if(k!=packKey){
      packKey=k;
      const L=[...RK.map(k=>[RN[k],G.dev?'∞':G.res[k],RCOL[k],k]),...HAUL.row(),...GEAR.row(),...(base.food?[['Food',base.food,'#8fd14f']]:[])];
      $('pRes').replaceChildren(...L.map(([n,v,c,k])=>{
        const l=document.createElement('li'),i=document.createElement('i'),u=document.createElement('strong');
        i.style.background=c;
        u.textContent=v;
        l.append(i,n,u);
        // no room for more (stores.js)
        if(k&&STORES.full(k)){
          const f=document.createElement('em');
          f.textContent='full';
          l.className='full';
          l.title=`Your stores hold ${STORES.cap()} of each`;
          l.append(f)
        }
        return l
      }));
      // always two rows, so the bar keeps its height when new kinds are added
      $('pRes').style.setProperty('--n',L.length<4?L.length:Math.ceil(L.length/2));
      $('pRes').classList.toggle('many',L.length>4)
    }
  }
  // heading strip: where north, home and the places you have found are
  const[w,h]=sizeC($('wayC'),wx),x=wx,hd=((-D.yaw*180/PI)%360+360)%360,span=w>340?150:110,X=a=>{let q=((a-hd+540)%360)-180;return[w/2+q/span*w,Math.abs(q)/span*2]},fade=q=>clamp((1-q)*2.2,0,1);
  x.textAlign='center';
  x.lineCap='round';
  x.shadowColor='#04212c';
  x.shadowBlur=5;
  for(let a=0;a<360;a+=15){
    const[q,f]=X(a);
    if(f>1)continue;
    x.globalAlpha=fade(f);
    x.fillStyle='#fff';
    const big=a%45==0;
    if(big){x.font=`700 ${a%90?13:17}px Saira,sans-serif`;x.fillText(['N','NE','E','SE','S','SW','W','NW'][a/45],q,21)}else x.fillRect(q-.75,12,1.5,6)
  }
  const marks=[];
  if(SHIP.b&&!inn)marks.push([SHIP.b.x,SHIP.b.z,'#ff8a5c',toFeet(p.distanceTo(SHIP.b.g.position)),1]);
  if(VISIT.b&&VISIT.met&&!inn&&Math.hypot(VISIT.b.x-p.x,VISIT.b.z-p.z)<400)marks.push([VISIT.b.x,VISIT.b.z,'#ffe08a',toFeet(Math.hypot(VISIT.b.x-p.x,VISIT.b.z-p.z)),0]);
  if(CAMP.b&&!inn){const d=Math.hypot(CAMP.b.x-p.x,CAMP.b.z-p.z);if(d>5)marks.push([CAMP.b.x,CAMP.b.z,'#ff8a5c',toFeet(d),0])}
  if(G.story||feetL.length||city.b.length){const[d,b]=homeOf(p);if(b&&!b.top&&!inn&&d>4)marks.push([b.x,b.z,'#ff8a5c',toFeet(d),1])}
  for(const e of fleet)if(e!=D.sub){const q=e.s.p,d=p.distanceTo(q);if(d>e.d.body.l+3)marks.push([q.x,q.z,'#6ff5e2',toFeet(d),0])}
  for(const q of PLACES.sites)if(q.seen||G.dev){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d>12)marks.push([q.x,q.z,'#ffe08a',toFeet(d),0])}
  marks.push(...MINES.marks(p));
  marks.push(...HAUL.marks(p));
  marks.push(...SMOKERS.marks());
  marks.push(...LOOT.marks(p));
  for(const b of WARM.marks())marks.push([b.x,b.z,'#ffb14d',toFeet(Math.hypot(b.x-p.x,b.z-p.z)),0]);
  const sig=CHART.next();
  if(sig)marks.unshift([sig.x,sig.z,'#d9a6ff',toFeet(Math.hypot(sig.x-p.x,sig.z-p.z)),2]); // 2: stays on the strip, like home. First, so its distance is never left out
  const old=SECRETS.lead();
  if(old)marks.push([old.x,old.z,'#ffe3a1',toFeet(Math.hypot(old.x-p.x,old.z-p.z)),0]);
  const wp=WAYPOINTS.lead();
  for(const q of WAYPOINTS.L){
    const d=Math.hypot(q.x-p.x,q.z-p.z),m=[q.x,q.z,WAYPOINTS.COL,toFeet(d),q==wp?2:0];
    if(q==wp)marks.unshift(m);else if(d>12)marks.push(m)
  }
  const used=[],ends=[];
  for(const[a,b,c,l,hm]of marks){
    const[q,f]=X(Math.atan2(a-p.x,-(b-p.z))*180/PI);
    let qx=clamp(q,8,w-8);
    if(!hm&&f>1)continue;
    // marks that wait at the same end of the strip stand side by side
    if(hm&&qx!=q){
      while(ends.some(u=>Math.abs(u-qx)<13))qx+=q<w/2?14:-14;
      ends.push(qx)
    }
    x.globalAlpha=hm?1:fade(f);
    x.fillStyle=c;
    x.beginPath();
    if(hm==1){
      x.moveTo(qx,25);
      x.lineTo(qx+7,31);
      x.lineTo(qx+5,31);
      x.lineTo(qx+5,38);
      x.lineTo(qx-5,38);
      x.lineTo(qx-5,31);
      x.lineTo(qx-7,31)
    }else{
      x.moveTo(qx,25);
      x.lineTo(qx+5.5,31.5);
      x.lineTo(qx,38);
      x.lineTo(qx-5.5,31.5)
    }
    x.fill();
    if(l&&Math.abs(qx-w/2)>(w<260?74:66)&&!used.some(u=>Math.abs(u-qx)<54)){used.push(qx);x.font='600 13px Saira,sans-serif';x.fillStyle='#fff';x.fillText(l,clamp(qx,18,w-18),52)}
  }
  x.globalAlpha=1;
  x.fillStyle='#fff';
  x.beginPath();
  x.moveTo(w/2-5,0);
  x.lineTo(w/2+5,0);
  x.lineTo(w/2,5);
  x.fill();
  x.font='700 17px Saira,sans-serif';
  x.fillText(D.boat||VISIT.on?'Sea level':depthText(p.y)+' deep',w/2,h-4);
  x.shadowBlur=0;
  const c=$('cut'),bz=beam.m.visible&&G.tgt;
  c.style.opacity=bz?1:0;
  if(bz)c.firstElementChild.style.strokeDashoffset=126*(1-(fullOf(G.tgt)-G.tgt.hp+clamp(1-G.cool/.42,0,1))/fullOf(G.tgt))
}

/* ---------- Economy: gentle, nothing is ever lost ---------- */
let pop=0,pow=0,air=0,lights=1;
const linked=(x,z)=>city.b.some(b=>(b.t=='dock'||b.t=='station'&&city.l.some(l=>l.a==b||l.b==b))&&Math.hypot(b.x-x,b.z-z)<REACH);
const cheer=(x,z)=>city.b.some(b=>TYPES[b.t].joy&&Math.hypot(b.x-x,b.z-z)<(TYPES[b.t].joyR||JOY));
const room=b=>{const h=TYPES[b.t].home||0;return Math.round(h*(linked(b.x,b.z)?1:.5)*(cheer(b.x,b.z)?1.25:1))};
const open=t=>G.dev||city.all&&!G.story||!(need(t)>best);let best=0,lastOpen='';
function tick(){
  pow=air=0;
  for(const b of city.b){pow+=TYPES[b.t].pow||0;air+=TYPES[b.t].air||0}
  if(solo())pow=air=0;
  pop=0;
  for(const b of city.b){if(TYPES[b.t].home){const m=room(b);if(b.p<m&&pow>=0&&air>=0)b.p=Math.min(m,b.p+Math.max(1,Math.round(m/14)));else if(b.p>m)b.p=m;pop+=b.p}}
  const was=best;
  best=Math.max(best,pop);
  for(const t in TYPES)if(TYPES[t].need>was&&TYPES[t].need<=best&&!city.all&&!solo())say(TYPES[t].name+' unlocked');
  hud()
}
function hud(){
  $('sPop').textContent=pop;
  $('sPow').textContent=pow;
  $('sAir').textContent=air;
  $('dPow').className=pow<0?'cty low':'cty';
  $('dAir').className=air<0?'cty low':'cty';
  const nx=Object.values(TYPES).filter(t=>t.need>best).sort((a,b)=>a.need-b.need)[0];
  let t,w=100,sg;
  const free=city.b.some(b=>TYPES[b.t].home&&b.p<room(b));
  if(pow<0)t='Lights are dim. Add a turbine for more power.';else if(air<0)t=G.story?'Homes are short on air. Add a kelp farm.':'Air is short. Add a kelp farm.';
  else if(G.story&&(sg=storyGoal())){t=sg[0];w=sg[1]}
  else if((!city.all||G.story)&&nx){t=`${nx.name} at ${nx.need} residents${free?'':'. Add homes to grow.'}`;w=pop/nx.need*100}else{t='The whole catalog is yours. Build whatever you like.'}
  GUIDE.paint(sg);
  GUIDE.write(t);
  $('goalB').style.width=clamp(w,0,100)+'%';
  const key=Object.keys(TYPES).map(k=>+open(k)).join('');
  if(key!=lastOpen){lastOpen=key;drawTray()}
}
