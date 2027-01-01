/* ---------- Saved games, the main menu and pausing ----------
   Every game is one entry in this browser's storage. The two oldest keys came first and are still used, so old saves show up as games.
   A game saves itself as you play. A save point (point:1) never changes: opening one carries on as a new game beside it.
   Pausing is simply "the menu is open": anything that hides #menu carries on playing. */
const SAVES=(()=>{
  const KEY='fathom-city-1',SKEY='fathom-story-1',MINE=/^fathom-(city-1|story-1|game-\d+)$/;
  let cur=null,name='',busy=false,home=false,begun=()=>{};
  const read=k=>{try{const s=JSON.parse(localStorage.getItem(k));return s&&s.v==1&&s.b&&s.l?s:null}catch(e){return null}};
  const put=(k,s)=>{try{localStorage.setItem(k,JSON.stringify(s));return true}catch(e){return false}};
  const nameOf=s=>s.name||(s.story?'My survival game':'My city');
  const list=()=>{
    const L=[];
    try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(MINE.test(k)){const s=read(k);if(s)L.push({k,s})}}}catch(e){}
    return L.sort((a,b)=>(b.s.at||0)-(a.s.at||0))
  };
  const newest=st=>list().find(g=>!!g.s.story==!!st&&!g.s.point);
  const newKey=()=>{let n=Date.now();while(localStorage.getItem('fathom-game-'+n))n++;return'fathom-game-'+n};
  const newName=st=>{const w=st?'Survival ':'Sandbox ',L=list().map(g=>nameOf(g.s));let n=1;while(L.includes(w+n))n++;return w+n};
  // a name nobody has yet: Finished city, Finished city 2
  const own=n=>{const L=list().map(g=>nameOf(g.s));let q=n,i=2;while(L.includes(q))q=n+' '+i++;return q};
  // Seconds played in this game, saved as `pt`. Pausing, menus and photo mode don't count. Games from before start from what hunger counted
  let played=0;
  /* Three groups in the list while the game is being made, each in its own color (Tyler, Dec 29 2026 and Jan 1 2027): real playthroughs, good
     places to test from, and the rest. Saved as `keep`: 1, 2 or 0. Nobody has to sort: a save point starts with the playthroughs, all else with
     the rest. Nothing moves or goes away by itself */
  const GROUP=[[1,'Playthroughs','The games you are really playing','play'],[2,'Good for testing','Places to start a test from','test'],
    [0,'Everything else','Quick tries and old games','rest']];
  const kept=s=>s.keep??(s.point?1:0),groupOf=v=>GROUP.find(q=>q[0]==v)||GROUP[2];
  let keep; // what the game on the screen has
  const clock=dt=>{if(!menuUp&&cur)played+=Math.min(dt,1)};
  const timeOf=s=>s.pt??(s.nd&&s.nd.t)??0;
  const span=t=>{const m=t/60|0;return m<1?'under a minute':m<60?m+' min':`${m/60|0} h ${m%60} min`};
  const write=()=>!busy&&!SHOTS.on&&!!cur&&put(cur,{...dump(),name,at:Date.now(),pt:Math.round(played),...keep==null?{}:{keep}});

  // The game saving by itself. A small sign says so, about once a minute; a save that fails says so every time
  const sign=document.createElement('div');
  sign.id='saved';
  sign.setAttribute('aria-hidden','true');
  document.body.append(sign);
  let shown=0,hide=0;
  function auto(){
    if(busy||!cur||paused()||SHOTS.on)return;
    const ok=write(),now=performance.now();
    if(ok&&now-shown<60000)return;
    shown=ok?now:0;
    sign.textContent=ok?'Saved':'Not saved: storage is full';
    sign.className=ok?'on':'on bad';
    clearTimeout(hide);
    hide=setTimeout(()=>sign.className=ok?'':'bad',ok?2200:6000)
  }

  const journal=()=>{const j=$('jr');return!!j&&!j.hidden};
  const shut=()=>{INV.toggle(false,true);if(WILDS.open)WILDS.toggle(false);if(journal())LOOT.toggle(false);if(CREW.open)CREW.toggle(false)};
  // Put a game on screen. If it will not open, its save is left alone and play goes on in a new one.
  function show(s,k,n){
    busy=true;
    let ok=true;
    if(ride)stopRide();
    shut();
    cancel();
    select(null);
    msgHold=0;
    msgNext=null;
    $('msg').hidden=true; // its Undo belongs to the game being left
    jump=null;
    try{load(s)}catch(e){console.error(e);ok=false;load(s.story?START_STORY:START)}
    played=ok?timeOf(s):0;
    keep=ok&&k?s.keep:undefined; // a game that starts from a save point stays with the rest until you move it
    cur=ok&&k||newKey();
    name=ok&&n||newName(s.story);
    busy=false;
    stale=true;
    return ok
  }
  const enter=()=>{
    home=false;
    $('menu').hidden=$('saves').hidden=true;
    if(menuUp)begun()
  };
  function open(k){
    const s=read(k);
    if(!s)return;
    const age=SHOWCASE.age(s);
    if(age==1&&(k!=cur||home))return SHOWCASE.renew(k,s);
    if(k!=cur){
      save();
      const ok=show(s,s.point?0:k,s.point?0:nameOf(s));
      enter();
      save();
      if(!ok)say('That save would not open. It is still in your list, and this is a new game.')
    }else enter();
    if(age)SHOWCASE.offer(s)
  }
  // k: build it in this save, instead of a new one
  function fresh(s,n,k){
    save();
    const had=list().length;
    show(s,k,n);
    if(n&&!k)name=own(n);
    enter();
    save();
    if(had)say('New game started. Your others are in Saved games.');else if(s.story)say('Drag to look around. Swim out when you\'re ready.')
  }
  function play(st){
    const g=newest(st);
    // the starter city may already be on screen behind the main menu
    if(!g&&!st&&cur&&!G.story&&menuUp&&!home){enter();save();return}
    // a finished city from before they could update themselves: a new one opens, and the old one stays in the list
    if(g&&SHOWCASE.age(g.s)==2){
      put(g.k,{...g.s,city:{plan:1,sum:0}});
      SHOWCASE.open();
      return say('The finished city has new buildings, so this is a new one. Your old one is in Saved games')
    }
    g?open(g.k):fresh(st?START_STORY:START)
  }

  /* The main menu */
  function labels(){
    const L=list();
    const notes=document.documentElement.classList.contains('notes');
    $('gsT').textContent=notes?newest(true)?'Continue':'New game':newest(true)?'Continue survival':'Survival';
    $('bNew').textContent=notes?'New game':'New survival game';
    $('goSand').firstChild.textContent=newest(false)?'Continue sandbox':'Sandbox';
    // the list stays reachable with no saves, so a backup can be opened on a new computer
    $('bootRow').hidden=false;
    $('bNew').hidden=!L.length;
    $('bSaved').textContent=L.length?`Saved games (${L.length})`:'Saved games'
  }
  function menu(f){
    begun=f;
    labels();
    $('goStory').onclick=()=>play(true);
    $('goSand').onclick=()=>play(false)
  }
  let bootT;
  function hideMenu(){
    words('Paused','Resume');
    const b=$('boot');
    b.style.opacity=0;
    b.style.pointerEvents='none';
    clearTimeout(bootT);
    bootT=setTimeout(()=>b.hidden=true,750)
  }
  function goHome(){
    // leaving without a save would lose progress, so stay and say why
    if(!write()){$('menu').hidden=true;return say(FULL)}
    shut();
    greet()
  }
  // the main menu, over whatever game is on screen
  function greet(){
    unlock();
    home=menuUp=true;
    $('menu').hidden=$('saves').hidden=true;
    document.body.classList.add('menu');
    clearTimeout(bootT);
    const b=$('boot');
    b.hidden=false;
    b.style.opacity=1;
    b.style.pointerEvents='';
    labels()
  }
  const FULL='Could not save: this browser\'s storage is full or blocked. Deleting an old save may help.';
  // what shows behind the main menu, or a game handed over by a page reload
  function backdrop(d){
    if(d)return show(d);
    if(SOLO){show(BACKDROP);cur=null;return}
    const g=newest(false);
    show(g?g.s:START,g&&g.k,g&&nameOf(g.s))
  }

  /* The list */
  const ago=t=>{
    if(!t)return'Earlier save';
    const m=(Date.now()-t)/6e4;
    return m<1?'Just now':m<60?`${m|0} min ago`:new Date(t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
  };
  const note=(t,f)=>{
    const n=$('svNote');
    n.textContent=t;
    if(f){const b=document.createElement('button');b.textContent='Undo';b.onclick=f;n.append(b)}
  };
  // the save itself stays as it is, only its group changes
  function move(k,v){
    const q=read(k);
    if(!q)return draw();
    if(!put(k,{...q,keep:v}))return note(FULL);
    if(k==cur)keep=v;
    draw();
    note(`"${nameOf(q)}" is now in ${groupOf(v)[1]}.`)
  }
  let look=''; // the save to go to when the list is drawn next
  function draw(){
    // the game a save belongs to, by name. Points from before they kept that are called after it
    const L=list(),names=new Map(L.filter(g=>!g.s.point).map(g=>[g.k,nameOf(g.s)])),
      family=({k,s})=>s.point?names.get(s.from)||s.game||nameOf(s).replace(/ save point( \d+)?$/,''):nameOf(s);
    const box=$('svList'),top=box.scrollTop;
    const card=({k,s})=>{
      const a=document.createElement('article'),i=document.createElement('input'),t=document.createElement('span'),r=document.createElement('div'),here=k==cur&&(!menuUp||home);
      i.value=nameOf(s);
      i.maxLength=40;
      i.setAttribute('aria-label','Name of this save');
      i.onchange=()=>{
        const q=read(k),v=i.value.trim();
        if(!q||!v)return void(i.value=nameOf(q||s));
        if(k==cur)name=v;
        put(k,{...q,name:v})||note(FULL)
      };
      const rooms=s.base&&s.base.m?s.base.m.length:0,n=s.b.length;
      a.className=groupOf(kept(s))[3];
      a.dataset.k=k;
      const b=document.createElement('b');
      b.textContent=span(timeOf(s));
      t.append(...timeOf(s)?[b,' played, ']:[],[rooms?`${rooms} room${rooms>1?'s':''}`:n>1?`${n} buildings`:'',ago(s.at),s.story?'':'sandbox',here?'playing now':s.point?'save point':''].filter(Boolean).join(', '));
      r.className='row';
      const p=document.createElement('button'),x=document.createElement('button');
      p.textContent=here?'Resume':'Play';
      if(s.point)p.title='Starts a new game from here. The save point stays as it is';
      p.className='go';
      p.onclick=()=>open(k);
      x.textContent='Delete';
      x.className='bad';
      x.disabled=here;
      x.onclick=()=>{
        const back=[k,localStorage.getItem(k)];
        localStorage.removeItem(k);
        if(k==cur)cur=null;
        draw();
        note(`"${nameOf(s)}" deleted.`,()=>{try{localStorage.setItem(...back)}catch(e){return note(FULL)}draw();note('It is back.')})
      };
      const m=document.createElement('button');
      const to=document.createElement('div');
      m.textContent='Move';
      m.setAttribute('aria-expanded',false);
      to.className='to';
      to.hidden=true;
      to.append('Move to',...GROUP.filter(q=>q[0]!=groupOf(kept(s))[0]).map(([v,n,,c])=>{
        const b=document.createElement('button');
        b.textContent=n;
        b.className=c;
        b.onclick=()=>move(k,v);
        return b
      }));
      m.onclick=()=>m.setAttribute('aria-expanded',!(to.hidden=!to.hidden));
      r.append(p,m,x);
      a.append(i,t,r,to);
      return a
    };
    // one that comes with the game (starts.js): nothing of it is in storage, so it can be played and not renamed, moved or deleted
    const ready=q=>{
      const a=document.createElement('article'),i=document.createElement('input'),t=document.createElement('span'),r=document.createElement('div'),p=document.createElement('button'),b=document.createElement('b');
      a.className='made';
      i.value=q.n;
      i.readOnly=true;
      i.setAttribute('aria-label','Name of this save');
      b.textContent=span(timeOf(q.s));
      t.append(b,' played, comes with the game');
      r.className='row';
      p.textContent='Play';
      p.className='go';
      p.title='Starts a new game from here. Your own games stay as they are';
      p.onclick=()=>fresh(JSON.parse(JSON.stringify(q.s)),q.n);
      r.append(p);
      a.append(i,t,r);
      return a
    };
    const group=([v,n,why,c])=>{
      const G=L.filter(g=>groupOf(kept(g.s))[0]==v);
      const h=document.createElement('h3'),b=document.createElement('small');
      h.className=c;
      h.textContent=`${n} (${G.length})`;
      b.textContent=why;
      h.append(b);
      // save points stand right under each other with the game they are from, the newest game first
      const F=new Map;
      for(const g of G){const f=family(g);F.has(f)?F.get(f).push(g):F.set(f,[g])}
      return[h,...[...F].flatMap(([f,M])=>{
        if(M.length<2)return M.map(card);
        const t=document.createElement('h4');
        t.textContent=`${f}: ${M.length} saves`;
        return[t,...M.map(card)]
      })]
    };
    // the saves Claude made stand first, in gold (Tyler, Jan 1 2027: "a section up top that are just the saves you made")
    const mine=document.createElement('h3'),why=document.createElement('small');
    mine.className='made';
    mine.textContent=`Made by Claude (${STARTS.length})`;
    why.textContent='Ready to play, no file needed';
    mine.append(why);
    box.replaceChildren(...STARTS.length?[mine,...STARTS.map(ready)]:[],...L.length?GROUP.flatMap(group):[]);
    box.scrollTop=top;
    // just opened from a file: go there and let it light up
    const e=look&&[...box.querySelectorAll('article')].find(a=>a.dataset.k==look);
    look='';
    if(e){e.classList.add('found');e.scrollIntoView({block:'center'})}
    if(menuUp)labels()
  }
  function openList(){
    if(!menuUp)write();
    draw();
    note('Games save themselves as you play. Tap a name to change it.');
    $('saves').hidden=false
  }
  $('bSaved').onclick=$('mSaved').onclick=openList;
  $('svClose').onclick=()=>$('saves').hidden=true;
  $('bNew').onclick=$('svNew').onclick=()=>fresh(START_STORY);
  $('svSand').onclick=()=>fresh(START);
  $('mHome').onclick=goHome;
  $('bOffice').onclick=()=>{
    home=false;
    hideMenu();
    INTRO.begin(()=>{
      step(.02); // the sea again, behind the menu
      greet()
    })
  };

  // The game on the screen was written when its player came to the menu. The aquarium takes its place, and "Continue" opens it again
  function borrow(start){
    home=false;
    cur=null;
    hideMenu();
    menuUp=false;
    document.body.classList.remove('menu');
    start(()=>{
      backdrop();
      step(.02);
      greet()
    })
  }
  $('bAqua').onclick=()=>borrow(AQUA.start);

  /* Backups: every game in one file, to keep safe or carry to another device */
  const pack=()=>JSON.stringify({reefstead:1,games:list().map(({k,s})=>({k,s}))});
  async function backup(){
    if(!menuUp||home)write();
    const n=list().length;
    if(!n)return note('There are no saved games to back up yet.');
    const file=`${GAMENAME} saves ${new Date().toLocaleDateString('sv')}.json`,b=new File([pack()],file,{type:'application/json'});
    // phones hand files to the share sheet, computers download them
    if(coarse&&navigator.canShare&&navigator.canShare({files:[b]}))
      try{await navigator.share({files:[b]});return note('Backup made.')}catch(e){if(e.name=='AbortError')return}
    const a=document.createElement('a');
    a.href=URL.createObjectURL(b);
    a.download=file;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),6e4);
    note(`Saving ${n} game${n>1?'s':''} to "${file}". Look in Downloads if you weren't asked where.`)
  }
  // Adds what is in the file beside what is here. Nothing already here is changed.
  function restore(text){
    let L;
    try{const f=JSON.parse(text);L=f.reefstead&&f.games.filter(g=>g&&g.s&&g.s.v==1&&Array.isArray(g.s.b)&&Array.isArray(g.s.l))}catch(e){}
    if(!L||!L.length)return note('That file is not a backup from this game.');
    let added=0,same=0,first='',in1='';
    for(const{k,s}of L){
      if(typeof s.name!='string')delete s.name;
      const twin=list().find(g=>JSON.stringify(g.s)==JSON.stringify(s));
      if(twin){same++;in1=in1||twin.k;continue}
      const free=MINE.test(k)&&k!=cur&&localStorage.getItem(k)==null;
      const to=free?k:newKey();
      if(!put(to,free?s:{...s,name:nameOf(s)+' (backup)'})){draw();return note(FULL)}
      first=first||to;
      added++
    }
    look=first||in1;
    const s1=read(look),where=s1?` ${added+same>1?'The first one':'It'} is in ${groupOf(kept(s1))[1]}, lit up below.`:'';
    draw();
    note(added?`Added ${added} game${added>1?'s':''} from the backup.${where}${same?` ${same} already here.`:''}`:`Everything in that backup is already here.${where}`)
  }
  $('svOut').onclick=backup;
  $('svIn').onclick=()=>$('svFile').click();
  $('svFile').onchange=async e=>{
    const f=e.target.files[0];
    if(f)restore(await f.text());
    e.target.value=''
  };
  /* Save game: the moment you are at gets a name and a group right there, so a save point is easy to find again (Tyler, Jan 1 2027) */
  const at=$('svAt'),as=$('svName'),told=$('svTold');
  function ask(){
    if(!write()||!cur)return say(FULL),void($('menu').hidden=true);
    told.textContent=`Keeps the game exactly as it is now, ${span(played)} in. Your game also goes on saving by itself.`;
    as.value=own(`${name}, ${span(played)}`.slice(0,40));
    at.classList.remove('done');
    at.hidden=false;
    as.focus();
    as.select()
  }
  // v: which group, 1 or 2
  function point(v){
    const n=own(as.value.trim()||`${name}, ${span(played)}`),s={...dump(),name:n,at:Date.now()-1,pt:Math.round(played),point:1,keep:v,from:cur,game:name};
    if(!put(newKey(),s))return void(told.textContent=FULL);
    told.textContent=`Saved as "${n}". It is in Saved games, in ${groupOf(v)[1]}.`;
    at.classList.add('done');
    $('svOk').focus()
  }
  const shutAt=()=>{at.hidden=true};
  $('mSave').onclick=ask;
  $('svKeep').onclick=()=>point(1);
  $('svTest').onclick=()=>point(2);
  $('svNo').onclick=$('svOk').onclick=shutAt;
  $('svSee').onclick=()=>{shutAt();openList()};
  // what you type is for the name, not for the game
  at.addEventListener('keydown',e=>{
    e.stopPropagation();
    if(e.key=='Escape')shutAt();
    if(e.key=='Enter'&&e.target==as&&as.value.trim())point(1)
  });

  /* Pausing */
  let was=false,stale=true,since=0,relock=false,ours=false;
  const paused=()=>home||!$('menu').hidden;
  // Options on the main menu: the pause menu, without what belongs to a game in progress (css/notes.css)
  const optionsUp=()=>menuUp&&!$('menu').hidden;
  function pause(){
    if(menuUp||paused())return;
    relock=relock||locked();
    shut();
    $('menuBtn').onclick();
    unlock();
    keysOff();
    G.grab=false;
    since=performance.now()
  }
  function resume(){
    $('menu').hidden=$('saves').hidden=$('svAt').hidden=true;
    if(relock&&!menuUp)lock()
  }
  $('mResume').onclick=$('shade').onclick=resume;
  // the same panel under two names
  const words=(a,b)=>{$('menu').querySelector('h2').textContent=a;$('mResume').textContent=b};
  $('bOpts').onclick=()=>{words('Options','Back');$('menuBtn').onclick()};
  if(window.desktop){$('bQuit').hidden=false;$('bQuit').onclick=()=>desktop.quit()}
  // Called every frame. True while paused: nothing moves and the last picture stays, which also rests the graphics card.
  function held(){
    const p=paused();
    if(p!=was){
      was=p;
      stale=true;
      SOUND.hide(p);
      if(p){save();$('mTime').textContent='Played '+span(played);$('mUnstuck').hidden=!D.on||INTRO.on}else relock=false
    }
    if(p&&stale){stale=false;fx.draw()}
    return p
  }
  addEventListener('resize',()=>stale=true);
  $('menu').addEventListener('click',()=>stale=true); // picture quality can change while paused
  document.addEventListener('visibilitychange',()=>stale=true);
  // Escape gives the mouse back without telling the page, so losing the mouse when the game did not ask for it means pause.
  const letGo=document.exitPointerLock;
  let had=false;
  if(letGo)document.exitPointerLock=()=>{ours=!!document.pointerLockElement;return letGo.call(document)};
  document.addEventListener('pointerlockchange',()=>{
    if(locked()){ours=false;had=true;return}
    // a request for the mouse that fell through is not the same as losing it
    const asked=ours||!had;
    ours=had=false;
    if(!asked&&D.on&&!ride&&!FILM.on&&!SHOTS.on){relock=true;pause()}
  });
  const busyScreen=()=>ride||hold||bp||sel||mode||D.card||D.on&&D.menu||WILDS.open||journal()||CREW.open||FOOD.open||AID.open||PLANTER.on||$('top').style.visibility=='hidden';
  // a ride goes on where you paused it, so Escape never puts you off the train
  const onTrain=()=>TRAIN.c&&!D.card&&$('top').style.visibility!='hidden';
  // the mouse was refused just now: ask once more, unless something else is on the screen by now
  const retake=()=>{if(D.on&&!paused()&&!menuUp&&!INV.open&&!busyScreen()&&document.hasFocus())lock('again')};
  addEventListener('keydown',e=>{
    const esc=e.code=='Escape',listUp=!$('saves').hidden;
    if(!listUp&&!paused()){
      if(e.target.tagName=='INPUT')return; // writing on a sign
      if(menuUp||e.repeat||!(e.code=='KeyP'||e.code=='Pause'||esc&&(!busyScreen()||onTrain())))return;
      e.stopImmediatePropagation();
      return pause()
    }
    // paused: the game hears no keys, but buttons and text boxes still work
    if(e.code=='F3'||e.code=='F4'||e.code=='F11')return;
    e.stopImmediatePropagation();
    if(e.target.tagName=='INPUT'&&!esc)return void(e.code=='Enter'&&e.target.blur());
    if(e.repeat||performance.now()-since<300)return;
    if(esc)listUp?$('saves').hidden=true:home&&!optionsUp()||resume();
    else if(e.code=='KeyP'&&!listUp&&(!home||optionsUp()))resume()
  },true);
  return{clock,get played(){return played},auto,pack,restore,write,play,fresh,open,list,menu,hideMenu,backdrop,held,paused,pause,resume,retake,goHome,borrow,get cur(){return cur}}
})();
