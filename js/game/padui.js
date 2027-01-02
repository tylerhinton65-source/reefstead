/* ---------- Menus with a controller ----------
   Works on whatever is on the screen: it looks for buttons, boxes to write in and sliders that are really in sight (`list`), so a
   new menu needs nothing. A ring of light sits on the chosen one. The left stick or the arrows go to the nearest one that way, A
   presses it as a mouse would, B goes back, the right stick scrolls, LB and RB change the page.
   On the map, in the view from above and in the tech tree planner the left stick moves a pointer instead (`roams`).
   Boxes to write in open a small keyboard (`type`). */
const PADUI=(()=>{
const SEL='button:not(:disabled),input:not([type=hidden]):not([type=file]):not(:disabled),textarea,select,a[href],summary,[role=button]';
// always on the screen while you play, so they don't count as a menu
const HUD='#side,#top,#tools,#hand,#goal,#pack,#msg,#fillTip,#train,#mini,#version';
const mk=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
const ring=mk('div'),dot=mk('div'),foot=mk('div');
ring.id='padring';
dot.id='paddot';
foot.id='padfoot';
ring.hidden=dot.hidden=foot.hidden=true;
document.body.append(ring,dot,foot);
let cur=null,box=null,words='',pos=[innerWidth/2,innerHeight/2],roaming=false,pressed=null,slotting=null,found=0,pulling=false,mapped=false;

/* ---- what can be chosen ---- */
function clipOf(e){ // the nearest thing it scrolls in
  for(let p=e.parentElement;p&&p!=document.body;p=p.parentElement){
    const s=getComputedStyle(p);
    if(/auto|scroll/.test(s.overflowY+s.overflowX)&&(p.scrollHeight>p.clientHeight+4||p.scrollWidth>p.clientWidth+4))return p
  }
  return null
}
const inside=(a,b)=>!!a&&!!b&&(a==b||a.contains(b)||b.contains(a));
function onTop(e,x,y){
  const h=document.elementFromPoint(x,y);
  return!!h&&(h==e||e.contains(h)||h.tagName=='LABEL'&&h.contains(e))
}
function seen(e){
  if(e.checkVisibility&&!e.checkVisibility({visibilityProperty:true}))return false;
  const r=e.getBoundingClientRect();
  if(r.width<4||r.height<4)return false;
  const x=r.left+r.width/2,y=r.top+r.height/2;
  if(x>=0&&y>=0&&x<innerWidth&&y<innerHeight&&onTop(e,x,y))return true;
  // scrolled out of sight, in a box that is itself in sight
  const c=clipOf(e);
  if(!c)return false;
  const q=c.getBoundingClientRect(),out=x<q.left||x>q.right||y<q.top||y>q.bottom,cx=q.left+q.width/2,cy=Math.min(innerHeight-2,q.top+q.height/2);
  return out&&inside(c,document.elementFromPoint(cx,cy))
}
const hud=e=>!!e.closest(HUD);
function list(){
  const A=[...document.querySelectorAll(SEL)].filter(e=>e!=cv&&!e.closest('#padfoot')),B=A.filter(e=>!hud(e)&&seen(e));
  return B
}
const busy=()=>{for(const e of document.querySelectorAll(SEL))if(e!=cv&&!hud(e)&&!e.closest('#padfoot')&&seen(e))return true;return false};

/* ---- choosing ---- */
const fire=(e,n,K=PointerEvent,more={})=>e.isConnected&&e.dispatchEvent(new K(n,{bubbles:!/enter|leave/.test(n),cancelable:true,view:window,clientX:pos[0],clientY:pos[1],pointerType:'mouse',pointerId:77,...more}));
function off(e){
  if(!e)return;
  for(const n of['pointerout','pointerleave'])fire(e,n);
  for(const n of['mouseout','mouseleave'])fire(e,n,MouseEvent)
}
const writes=e=>e&&(e.tagName=='TEXTAREA'||e.tagName=='INPUT'&&!/^(range|checkbox|radio|button)$/.test(e.type));
function choose(e){
  if(e==cur)return;
  off(cur);
  cur=e;
  if(!e)return;
  const c=clipOf(e);
  if(c)e.scrollIntoView({block:'nearest',inline:'nearest'});
  const r=box=e.getBoundingClientRect();
  words=say1(e);
  pos=[r.left+r.width/2,r.top+r.height/2];
  if(!writes(e))e.focus({preventScroll:true});
  for(const n of['pointerover','pointerenter','pointermove'])fire(e,n);
  for(const n of['mouseover','mouseenter'])fire(e,n,MouseEvent);
}
const say1=e=>(e.getAttribute('aria-label')||e.textContent||e.id||'').slice(0,60);
// where to begin: the main button, or the page that is open, or the first one
function first(L){
  const z=L.filter(e=>!/\bx\b|\bback\b/.test(e.className)),S=z.length?z:L;
  return packing()&&S.find(e=>e.closest('.pack .cells'))||S.find(e=>e.matches('.go,#goStory'))||S.find(e=>e.matches('.want'))||S.find(e=>!e.closest('nav,#mTabs')&&e.matches('.on,[aria-pressed=true]'))||S.find(e=>!e.closest('nav,#tabs,.plate'))||S[0]||null
}
// menus are often drawn again. The same button, or else the nearest, is chosen again
function mend(){
  if(cur&&cur.isConnected&&!cur.disabled&&seen(cur)){box=cur.getBoundingClientRect();return}
  const L=list(),b=box;
  if(!L.length)return choose(null);
  if(!b)return choose(first(L));
  const far=e=>{const r=e.getBoundingClientRect();return Math.hypot(r.left+r.width/2-b.left-b.width/2,r.top+r.height/2-b.top-b.height/2)},
    same=L.filter(e=>words&&say1(e)==words).sort((a,c)=>far(a)-far(c))[0],near=[...L].sort((a,c)=>far(a)-far(c))[0];
  cur=null;
  choose(same||(far(near)<160?near:first(L)))
}
function go(dx,dy){
  if(cur&&cur.type=='range'&&dx){
    const s=+cur.step||1,n=Math.max(s,(cur.max-cur.min)/20);
    cur.value=+cur.value+dx*n;
    fire(cur,'input',Event);
    fire(cur,'change',Event);
    return
  }
  const L=list(),a=cur&&cur.isConnected?cur.getBoundingClientRect():null;
  if(!a)return choose(first(L));
  let best=null,least=1e9;
  for(const e of L){
    if(e==cur||cur.contains(e))continue;
    const r=e.getBoundingClientRect();
    // how far on, edge to edge, and how far beside. What overlaps straight ahead wins
    const on=dx?dx>0?r.left-a.right:a.left-r.right:dy>0?r.top-a.bottom:a.top-r.bottom,
      mid=dx?dx*(r.left+r.width/2-a.left-a.width/2):dy*(r.top+r.height/2-a.top-a.height/2),
      gap=dx?Math.max(0,r.top-a.bottom,a.top-r.bottom):Math.max(0,r.left-a.right,a.left-r.right),
      side=dx?Math.abs(r.top+r.height/2-a.top-a.height/2):Math.abs(r.left+r.width/2-a.left-a.width/2);
    if(mid<4||on<-Math.min(dx?a.width:a.height,dx?r.width:r.height)*.6)continue;
    const d=Math.max(0,on)+gap*3+side*.3;
    if(d<least){least=d;best=e}
  }
  if(best)choose(best)
}

/* ---- pressing ---- */
// what is under the pointer on the map, in the view from above and in the planner
const PLAN=()=>typeof PLANNER!='undefined'&&!PLANNER.el.hidden;
const above=()=>!SAVES.paused()&&!menuUp&&!D.on&&!ride&&!INTRO.on;
const roams=()=>!SAVES.paused()&&!osk&&(WILDS.open||PLAN()||above());
const under=()=>roaming?document.elementFromPoint(...pos):cur;
function down(more){
  const e=under();
  if(!e||roaming&&e.id=='dim')return; // beside the map is nothing to press
  pressed=e;
  if(writes(e))return;
  PAD.mouse('down',0,e,...pos,more)
}
function up(more){
  const e=pressed;
  pressed=null;
  if(!e||!e.isConnected)return;
  if(writes(e))return type(e);
  PAD.mouse('up',0,undefined,...pos,more,e);
  if(slotting){
    const q=slotting,i=[...(cur?.parentNode?.children||[])].indexOf(cur);
    slotting=null;
    if(cur?.closest('#invQ')&&i>=0){
      choose(q.isConnected?q:null);
      PAD.tapKey('Digit'+(i+1));
      return
    }
  }
  const t=(roaming?e.closest(SEL):e)||e;
  t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,clientX:pos[0],clientY:pos[1],detail:1,...more}))
}
const act=more=>{down(more);up(more)};
function back(){
  if(osk)return shut();
  if(slotting){
    const q=slotting;
    slotting=null;
    return q.isConnected&&choose(q)
  }
  if(!SAVES.paused()&&!menuUp&&D.on&&(D.menu||D.card)&&TOOLBAR.leave())return;
  if(!$('svAt').hidden)return $('svNo').click();
  // the window you are in hears it first, as with a real key
  const at=cur&&cur.isConnected&&!writes(cur)?cur:document.body;
  KEYMAP.send('keydown','Escape',at,{key:'Escape'});
  KEYMAP.send('keyup','Escape',at.isConnected?at:document.body,{key:'Escape'})
}
// LB and RB: along the row of pages on top
const ROWS=['#invN','#mTabs','#jr nav','#tabs'];
function page(n){
  const row=ROWS.map(q=>document.querySelector(q)).find(e=>e&&[...e.querySelectorAll('button')].some(seen));
  if(!row)return;
  const B=[...row.querySelectorAll('button')].filter(b=>!b.matches('.x,.back')&&seen(b));
  if(B.length<2)return;
  const i=B.findIndex(b=>b.matches('.on,[aria-pressed=true],[aria-expanded=true]')),b=B[i<0?0:(i+n+B.length)%B.length];
  b.click();
  cur=box=null;
}
const packing=()=>INV.open&&INV.page=='have'&&!SAVES.paused();
function extra(k){ // X and Y
  if(osk)return k=='X'?rub():put(' ');
  if(k=='X'){
    if(packing())return act({shiftKey:true});
    return
  }
  if(packing()&&cur&&!cur.closest('#invQ')){
    const q=document.querySelector('#invQ button');
    if(!q)return;
    const from=cur;
    choose(q);
    slotting=from;
    return
  }
  if(D.on&&D.menu)PAD.tapKey('KeyF') // a star for a piece in the build menu
}

/* ---- a keyboard ---- */
let osk=null,into=null,caps=true;
const KEYS=['1234567890','qwertyuiop','asdfghjkl\'','zxcvbnm,.!?-'];
function type(e){
  into=e;
  caps=!e.value;
  osk=mk('div','metal');
  osk.id='padkeys';
  osk.append(mk('output'));
  for(const r of KEYS){
    const q=mk('div','r');
    for(const c of r){
      const b=mk('button','',c);
      b.onclick=()=>put(caps?c.toUpperCase():c);
      q.append(b)
    }
    osk.append(q)
  }
  const q=mk('div','r'),b=(t,f,c='')=>{const x=mk('button',c,t);x.onclick=f;q.append(x)};
  b('Shift',()=>{caps=!caps;letters()});
  b('Space',()=>put(' '),'wide');
  b('Delete',rub);
  b('Done',()=>{const e=into;shut();if(e.isConnected)KEYMAP.send('keydown','Enter',e,{key:'Enter'})},'go');
  osk.append(q);
  document.body.append(osk);
  letters();
  cur=null;
  choose(osk.querySelectorAll('.r')[1].firstChild)
}
function letters(){
  for(const b of osk.querySelectorAll('.r:not(:last-child) button'))b.textContent=caps?b.textContent.toUpperCase():b.textContent.toLowerCase();
  osk.firstChild.textContent=into.value+'▏'
}
function write(v){
  if(into.maxLength>0)v=v.slice(0,into.maxLength);
  into.value=v;
  fire(into,'input',Event);
  letters()
}
function put(c){
  write(into.value+c);
  if(caps){caps=false;letters()}
}
const rub=()=>write(into.value.slice(0,-1));
function shut(){
  const e=into;
  osk.remove();
  osk=into=null;
  cur=null;
  if(e.isConnected)choose(e)
}

/* ---- every frame ---- */
let hold1=null,wait=0,was='';
function dir(p){
  const{L,now}=p,B=PAD.BTN;
  if(now[B.LEFT])return[-1,0];
  if(now[B.RIGHT])return[1,0];
  if(now[B.UP])return[0,-1];
  if(now[B.DOWN])return[0,1];
  if(roams()||Math.hypot(...L)<.55)return null;
  return Math.abs(L[0])>Math.abs(L[1])?[Math.sign(L[0]),0]:[0,Math.sign(L[1])]
}
function roam(dt,{L,R,now,down:dn,up:upI}){
  const B=PAD.BTN,map=WILDS.open&&!PLAN(),far=above();
  if(far&&!roaming)roaming=true;
  // the pointer begins in the middle of the map, and stays there until the stick moves: the map finds its size a moment after it opens
  if(map&&!mapped){
    const r=document.querySelector('#wmap canvas').getBoundingClientRect();
    off(cur);
    roaming=true;
    pos=[r.left+r.width/2,r.top+r.height/2]
  }
  mapped=map&&(mapped||Math.hypot(...L)>0);
  if(Math.hypot(...L)>0){
    if(!roaming)off(cur);
    roaming=true;
    const k=(900*Math.hypot(...L)+150)*dt;
    pos=[clamp(pos[0]+L[0]*k,2,innerWidth-2),clamp(pos[1]+L[1]*k,2,innerHeight-2)];
    const e=pressed||document.elementFromPoint(...pos);
    if(e)PAD.mouse('move',0,e,...pos)
  }
  const z=(now[B.RT]?1:0)-(now[B.LT]?1:0),canvas=map&&document.querySelector('#wmap canvas');
  if(z){
    const e=map?canvas:document.elementFromPoint(...pos);
    if(e)e.dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,deltaY:-z*900*dt,clientX:pos[0],clientY:pos[1]}))
  }
  const r=Math.hypot(...R);
  if(far){ // from above the right stick turns the view
    if(r)turn(-R[0]*dt*2,R[1]*dt*1.2)
  }else if(map){ // and on the map it moves the sheet, which the right mouse button does
    if(r&&!pulling){pulling=[innerWidth/2,innerHeight/2];PAD.mouse('down',2,canvas,...pulling)}
    if(pulling&&r){pulling=[pulling[0]-R[0]*700*dt,pulling[1]-R[1]*700*dt];PAD.mouse('move',2,canvas,...pulling)}
    if(pulling&&!r){PAD.mouse('up',2,canvas,...pulling);pulling=false}
  }
}
function step(dt,p){
  const{R,down:dn,up:upI}=p,B=PAD.BTN;
  if(roams())roam(dt,p);
  else roaming=mapped=false;
  const d=dir(p),sig=d?d.join():'';
  if(sig!=was){
    was=sig;
    wait=.38;
    if(d){
      if(roaming){roaming=false;cur=null;box={left:pos[0],top:pos[1],width:0,height:0};const q=list();cur=null;if(q.length)near(q)}
      else{mend();go(...d)}
    }
  }else if(d&&!roaming&&(wait-=dt)<0){wait=.1;go(...d)}
  if((found-=dt)<0){found=.12;if(!roaming)mend()}
  if(dn(B.A)){if(!roaming)mend();down();hold1=B.A}
  if(upI(B.A)&&hold1!=null){hold1=null;up();found=.05}
  if(dn(B.B)){back();found=.05}
  if(dn(B.X))extra('X');
  if(dn(B.Y))extra('Y');
  if(dn(B.LB))page(-1);
  if(dn(B.RB))page(1);
  // the button that opened it closes it too
  if(dn(B.MENU)&&!osk&&(SAVES.paused()||D.on||ride))SAVES.paused()?PAD.tapKey('KeyP'):PAD.tapKey('KeyP');
  if(dn(B.VIEW)&&!osk&&!SAVES.paused()&&!menuUp)INV.open?PAD.tapKey('KeyI'):back();
  if(!roams()&&Math.abs(R[1])>0){
    const c=cur&&(clipOf(cur)||cur.closest('.body,#tray'))||document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.body,main,#tray');
    if(c)c.scrollTop+=R[1]*1100*dt
  }
  paint()
}
function near(L){
  const at=e=>{const r=e.getBoundingClientRect();return Math.hypot(r.left+r.width/2-pos[0],r.top+r.height/2-pos[1])};
  choose(L.sort((a,b)=>at(a)-at(b))[0])
}
let told='';
function paint(){
  const r=!roaming&&cur&&cur.isConnected?cur.getBoundingClientRect():null;
  ring.hidden=!r;
  dot.hidden=!roaming;
  if(r){
    ring.style.transform=`translate(${r.left-5}px,${r.top-5}px)`;
    ring.style.width=r.width+10+'px';
    ring.style.height=r.height+10+'px';
    ring.style.borderRadius=Math.min(22,parseFloat(getComputedStyle(cur).borderRadius)+5||9)+'px'
  }else if(roaming)dot.style.transform=`translate(${pos[0]}px,${pos[1]}px)`;
  const L=osk?[['A','Type'],['X','Delete'],['Y','Space'],['B','Close']]:slotting?[['A','Put it here'],['B','Never mind']]:[['A','Choose'],...(menuUp&&$('menu').hidden&&$('saves').hidden?[]:[['B','Back']])];
  if(!osk&&!slotting){
    if(packing())L.push(['X','Eat'],['Y','Quick slot']);
    else if(D.on&&D.menu&&!SAVES.paused())L.push(['Y','Favorite']);
    if(INV.open&&!SAVES.paused())L.push(['LB RB','Page']);
    if(WILDS.open&&roams())L.push(['RS','Move'],['LT RT','Zoom'])
  }
  const s=L.join('|')+PAD.pics();
  foot.hidden=!cur&&!roaming;
  label(L,s)
}
function label(L,s){
  if(s==told)return;
  told=s;
  foot.replaceChildren(...L.map(([b,t])=>mk('span','',...b.split(' ').map(q=>KEYHINTS.pic(q)),t)))
}
// what the buttons do while you drive a train, where the panel has only words
function tips(L){
  foot.hidden=!L.length;
  if(L.length)label(L,L.join('|')+PAD.pics())
}
function leave(){ // back to playing
  if(pulling){PAD.mouse('up',2,document.querySelector('#wmap canvas')||cv);pulling=false}
  off(cur);
  if(cur&&document.activeElement==cur)cur.blur();
  cur=box=pressed=hold1=slotting=null;
  roaming=false;
  was='';
  pos=[innerWidth/2,innerHeight/2];
  ring.hidden=dot.hidden=foot.hidden=true;
  told=''
}
function show(v){if(!v){if(osk)shut();leave()}}
return{step,leave,show,tips,busy,list,go,choose,act,back,page,get at(){return cur},get roaming(){return roaming},get typing(){return!!osk}}
})();
