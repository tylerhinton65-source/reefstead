/* ---------- Your people: who is doing what, and plus and minus for how many do each job ----------
   Opens with T or the button at the side once they have moved in. The jobs and the rules are in colony.js. */
const CREW=(()=>{
let open=false,wait=0,rows=[],who=[],spare=null,tip=null,life=null,told='';
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const COLOR={air:'#5ff0dc',water:'#5bb4ff',food:'#8fd14f'};
const st=el('style');
st.textContent=`#crew{position:fixed;inset:0;z-index:7;background:#03202cb0;display:grid;place-items:center;padding:12px}#crew[hidden]{display:none}
#crew>div{width:min(520px,100%);max-height:100%;overflow:auto}
#crew .job{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;border-radius:9px;padding:10px 12px;margin:8px 12px 0;background:var(--well);box-shadow:inset 0 1px 3px #000a,0 1px #ffffff1c}
#crew h3{margin:0;font-size:18px;line-height:1.2;color:var(--ink)}#crew p{margin:2px 0 0;font-size:15px;line-height:1.3;color:var(--soft)}
#crew .tip{margin:12px 16px 4px;color:var(--ink);font-weight:600}
#crew .num{display:flex;align-items:center;gap:4px}#crew .num b{min-width:30px;text-align:center;font-size:22px}
#crew .num button{width:46px;height:46px;font-size:26px;font-weight:700;line-height:1}
#crew ul{list-style:none;margin:4px 0 12px;padding:0 16px;font-size:16px;line-height:1.5}#crew li{display:grid;grid-template-columns:60px 1fr;gap:0 8px;margin-top:8px}
#crew .bars{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:14px;line-height:1.3;color:var(--soft)}
#crew .bars i{display:block;height:7px;border-radius:4px;background:var(--well);overflow:hidden;box-shadow:inset 0 1px 2px #000a}
#crew .bars i:after{content:'';display:block;height:100%;width:var(--v,0%);background:var(--c)}
@media(max-width:480px){#crew{padding:8px}}`;
document.head.append(st);
const box=el('div');
box.id='crew';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Your people');
document.body.append(box);
const btn=el('button','ico');
btn.id='bCrew';
btn.hidden=true;
btn.setAttribute('aria-label','Your people and their jobs');
btn.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 11.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.500 2.900-6 6.500-6s6.500 2.500 6.500 6M16 11.300a3.200 3.200 0 1 0-1-6.200M18 14.400c2.100.7 3.500 2.700 3.500 5.600"/></svg>';
btn.onclick=()=>{toggle();btn.blur()};
$('side').append(btn);

function build(){
  const card=el('div','metal'),head=el('div','plate'),x=el('button','x','Close'),names=el('ul');
  x.onclick=()=>toggle(false);
  head.append(el('h2','','Your people'),x);
  tip=el('p','tip');
  life=el('div');
  told='';
  card.append(head,MORALE.panel(),tip,life);
  rows=COLONY.JOBS.map(j=>{
    const r=el('div','job'),t=el('div'),p=el('p'),num=el('div','num'),n=el('b'),less=el('button','','−'),more=el('button','','+');
    less.setAttribute('aria-label',`One fewer: ${j.n}`);
    more.setAttribute('aria-label',`One more: ${j.n}`);
    less.onclick=()=>set(j,-1);
    more.onclick=()=>set(j,1);
    t.append(el('h3','',j.n),p);
    num.append(less,n,more);
    r.append(t,num);
    card.append(r);
    return{j,p,n,less,more}
  });
  const r=el('div','job rest'),t=el('div'),num=el('div','num');
  spare=el('b');
  t.append(el('h3','','Help where needed'),el('p','','Everyone without a job does whatever matters most.'));
  num.append(spare);
  r.append(t,num);
  who=COLONY.L.map(c=>{const li=el('li'),d=el('span');const bars=el('div','bars'),B=CARE.NAMES.map(([k,n])=>{
      const q=el('div','',n),i=el('i');
      i.style.setProperty('--c',COLOR[k]);
      q.append(i);
      bars.append(q);
      return{k,i,v:-1}
    });
    const b=el('button','who',c.w.n);
    b.setAttribute('aria-label',`About ${c.w.n}`);
    b.onclick=()=>STORIES.page(c);
    li.append(b,d,bars);
    names.append(li);
    return{c,d,B}});
  card.append(r,names);
  box.replaceChildren(card)
}
function set(j,n){
  if(!COLONY.assign(j.id,n))return;
  SOUND.play('map');
  save();
  draw()
}
const put=(e,x)=>{if(e.textContent!==String(x))e.textContent=x};
function draw(){
  const f=COLONY.free();
  for(const{j,p,n,less,more}of rows){
    const v=COLONY.want[j.id]||0,room=j.room();
    put(n,v);
    put(p,!room&&j.none?j.none:v>room?`Only work for ${room} here. The rest help elsewhere.`:j.t);
    less.disabled=!v;
    more.disabled=!f
  }
  // wishes and news, made again only when something changed (stories.js)
  const now=STORIES.state();
  if(now!=told){
    told=now;
    const p=STORIES.panel();
    life.replaceWith(p);
    life=p
  }
  put(spare,f);
  put(tip,TOWN.next());
  MORALE.draw();
  for(const{c,d,B}of who){
    put(d,`${COLONY.doing(c)} · ${TOWN.word(TOWN.happy(c))}`);
    for(const b of B){
      const v=Math.round((c.nd?c.nd[b.k]:1)*100);
      if(v==b.v)continue;
      b.v=v;
      b.i.style.setProperty('--v',v+'%');
      b.i.parentNode.setAttribute('aria-label',`${b.k} ${v} percent`)
    }
  }
}
function toggle(v=!open){
  if(v&&!COLONY.here)return;
  open=v;
  box.hidden=!v;
  STORIES.shut();
  if(!v)return;
  INV.toggle(false,true);
  if(WILDS.open)WILDS.toggle(false);
  if(!$('jr').hidden)LOOT.toggle(false);
  if(document.pointerLockElement)document.exitPointerLock();
  build();
  draw()
}
box.addEventListener('pointerdown',e=>{if(e.target==box)toggle(false)});
addEventListener('keydown',e=>{
  if(e.code=='KeyT'&&!e.repeat&&!menuUp&&e.target.tagName!='INPUT')toggle();
  if(e.code=='Escape'&&open)toggle(false)
});
function step(dt){
  const show=COLONY.here&&G.story;
  if(btn.hidden==show)btn.hidden=!show;
  if(!open)return;
  if(!show)return toggle(false);
  if((wait-=dt)>0)return;
  wait=.4;
  if(who.length!=COLONY.L.length||who.some(q=>!COLONY.L.includes(q.c)))build();
  draw()
}
return{toggle,step,get open(){return open}}
})();
