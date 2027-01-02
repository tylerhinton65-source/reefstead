/* ---------- Report a bug ----------
   F2, anywhere, takes a bug picture at once and the game goes on (`quick`). Ctrl and F2 adds words to it.
   "Report a bug" on the pause menu takes a picture of the game, asks what happened and adds the
   details that help to find it: where you were, what you were doing, the version, the graphics card and the last errors.
   Everything that goes in is shown on the panel first. Nothing private goes in: no names of saves and no folders.
   With an address in INBOX a report goes to the relay in tools/bug-inbox, which puts it in a private place only Tyler sees.
   Without one, or when sending fails, it becomes one picture with the words written underneath, kept by whoever made it.
   This code is public, so a key, a password or a Discord webhook must never be written in here. The relay holds the key.
   In the Windows app (desktop/main.js: snap, keep, pics) a bug picture shows the whole window, menus and buttons too, and goes
   in the folder "Bug pictures" beside the app and on the clipboard. In a browser it is only the sea and the rooms, in Downloads:
   a web page can't photograph its own buttons.
   This file is listed before film.js, inventory.js and saves.js so that it hears keys first. */
const REPORT=(()=>{
const WIDE=1600,LONGEST=1000,RECENT=90000; // how wide the picture gets, how many letters fit, how long words can be added
const errors=[];
let INBOX=''; // the address of the relay. Safe to publish
let made=null,last=null,ours=false,slow=0;
const app=window.desktop&&desktop.snap?desktop:null; // an older app can't do this yet

/* The last things that went wrong. Folders are cut off: on a computer they can hold somebody's name */
const bare=t=>String(t).replace(/(?:file|https?|blob):\/\/[^\s)]*\/|[A-Za-z]:\\[^\s:)]*\\/g,'');
function wrong(e){
  const t=bare(e&&e.stack||e&&e.message||e).split('\n').slice(0,3).map(l=>l.trim()).join(' ').slice(0,300);
  if(errors.at(-1)!=t)errors.push(t);
  if(errors.length>5)errors.shift()
}
addEventListener('error',e=>{if(e.message)wrong(e.error||e.message)});
addEventListener('unhandledrejection',e=>wrong(e.reason));
// called every frame: how long frames take lately
const pace=raw=>{slow+=(Math.min(raw,1)-slow)*(slow?.05:1)};

/* The game as it looks right now. It has to be drawn and copied in one go, or the browser has already cleared it */
function shoot(){
  fx.draw();
  const c=document.createElement('canvas'),k=Math.min(1,WIDE/cv.width),x=c.getContext('2d');
  c.width=Math.round(cv.width*k);
  c.height=Math.round(cv.height*k);
  x.fillStyle='#0a2a36';
  x.fillRect(0,0,c.width,c.height);
  x.drawImage(cv,0,0,c.width,c.height);
  return c
}

function doing(){
  if(menuUp)return'On the main menu';
  if(INTRO.on)return'In the opening at the office';
  if(ride)return'Riding along';
  if(TRAIN.c)return'On a train';
  if(D.sub)return'In a submarine, '+D.sub.d.name;
  if(VISIT.on)return'On the boat of the Lost Cities Society';
  if(D.camp)return'In the inflatable camp';
  if(D.in)return D.deck?'On the deck of the boat':D.boat?'In the boat':'In the pod';
  if(!D.on)return'Looking at the city from above';
  return D.dry?'Walking in a room':'Swimming'
}
function where(){
  const b=UNSTUCK.place(),p=D.p,near=b?TYPES[b.t].name:WILDS.region&&WILDS.region.name||'the home reef';
  return`${near}, at ${[p.x,p.y,p.z].map(v=>Math.round(v*10)/10).join(', ')}, turned ${D.yaw.toFixed(2)}, tilted ${D.pit.toFixed(2)}`
}
const words=i=>{const e=$(i);return e&&!e.hidden&&e.textContent.trim()};
function details(){
  const L=[],add=(k,v)=>{if(v)L.push([k,String(v)])};
  add('When',new Date().toLocaleString('sv').slice(0,16));
  add('Version',(words('version')||'not known').replace(/^Version (from )?/,''));
  add('Doing',doing());
  if(!menuUp&&!INTRO.on){
    add('Where',where());
    add('Game',`${G.story?'survival':'sandbox'}${G.dev?', dev mode':''}, ${base.m.length} rooms, ${COLONY.L.length} colonists, ${day>.4?'day':'night'}`);
    add('Goal',words('goalT'));
    add('Last message',words('msgT'))
  }
  add('Picture',`${QW[level]} (${QN[choice]}), ${cv.width} x ${cv.height}${slow?`, ${Math.round(1/slow)} frames a second`:''}`);
  add('Graphics card',gpu);
  add('Runs in',(window.desktop?'the Windows app, ':'')+navigator.userAgent.replace(/^Mozilla\/5\.0 /,''));
  errors.forEach(t=>add('Error',t));
  return L
}

/* The panel */
const box=document.createElement('div');
box.id='report';
box.hidden=true;
box.setAttribute('role','dialog');
box.setAttribute('aria-label','Report a bug');
box.innerHTML=`<div class="metal">
  <div class="plate"><h2>Report a bug</h2><button class="x">Close</button></div>
  <div class="body">
    <label for="rpText">What happened, and what did you expect?</label>
    <textarea id="rpText" rows="3" maxlength="${LONGEST}"></textarea>
    <figure></figure>
    <details><summary>What else goes in the report</summary><dl></dl></details>
    <p role="status"></p>
    <div class="row"><button class="go">Save report</button><button class="pics" hidden>Open the pictures folder</button></div>
  </div></div>`;
document.body.append(box);
const q=s=>box.querySelector(s),text=q('textarea'),note=q('p'),button=q('.go');
const HOW='This makes one picture with your words under it, to send to whoever makes the game. Nothing is sent by itself.';
const SENDS='This sends your words, the picture and the details to the people who make the game. Only they see it.';

// m: a picture that was taken a moment ago, to add words to
function open(m){
  if(!box.hidden||!FATHOM.ready)return;
  m=m&&m.list?m:{shot:menuUp?null:shoot(),list:details()}; // before pausing, which closes panels and messages
  const{shot,list}=m;
  ours=!SAVES.paused();
  if(ours)SAVES.pause();
  made=m;
  q('figure').replaceChildren(...shot?[shot]:[]);
  q('dl').replaceChildren(...list.flatMap(([k,v])=>{
    const a=document.createElement('dt'),b=document.createElement('dd');
    a.textContent=k;
    b.textContent=v;
    return[a,b]
  }));
  note.textContent=INBOX?SENDS:HOW;
  button.textContent=INBOX?'Send report':'Save report';
  button.disabled=false;
  box.hidden=false;
  if(!coarse)text.focus() // on a phone the keyboard would cover the picture
}
// words that were not saved yet are still there next time
function close(){
  if(box.hidden)return;
  if(made.kept)text.value='';
  box.hidden=true;
  made=null;
  text.blur();
  if(ours)SAVES.resume()
}

/* One picture: what the game showed, then the words, then the details */
function wrap(x,t,w){
  const L=[];
  for(const part of t.split('\n')){
    let l='';
    for(let s of part.split(' ')){
      if(l&&x.measureText(l+' '+s).width>w){L.push(l);l=''}
      // a word longer than the line is cut
      while(x.measureText(s).width>w){
        let n=s.length;
        while(n>1&&x.measureText(s.slice(0,n)).width>w)n--;
        L.push(s.slice(0,n));
        s=s.slice(n)
      }
      l=l?l+' '+s:s
    }
    L.push(l)
  }
  return L
}
function card(m){
  const{shot,list}=m,c=document.createElement('canvas'),x=c.getContext('2d'),W=Math.max(1000,shot?shot.width:0),M=32,IN=170,BIG='600 26px Saira,"Segoe UI",sans-serif',SMALL='500 18px Saira,"Segoe UI",sans-serif';
  const high=shot?Math.round(shot.height*Math.min(1,W/shot.width)):0,wide=shot?Math.min(W,shot.width):0;
  x.font=BIG;
  const told=m.words?wrap(x,m.words,W-M*2):[];
  x.font=SMALL;
  const rows=list.map(([k,v])=>[k,wrap(x,v,W-M*2-IN)]);
  c.width=W;
  c.height=high+M*2+told.length*34+18+rows.reduce((n,r)=>n+r[1].length*25,0);
  x.fillStyle='#0a2a36';
  x.fillRect(0,0,W,c.height);
  if(shot)x.drawImage(shot,(W-wide)/2,0,wide,high);
  x.textBaseline='top';
  let y=high+M;
  x.font=BIG;
  x.fillStyle='#eefaf8';
  for(const l of told){x.fillText(l,M,y);y+=34}
  y+=18;
  x.font=SMALL;
  for(const[k,L]of rows){
    x.fillStyle='#f2cf86';
    x.fillText(k,M,y);
    x.fillStyle='#a9d0d2';
    for(const l of L){x.fillText(l,M+IN,y);y+=25}
  }
  return c
}
// made at once, not a moment later: phones only open the share sheet straight after a tap
const titled=m=>m.name=m.name||`${GAMENAME} bug ${new Date().toLocaleString('sv').replace(/:/g,'.')}.${String(Date.now()%1000).padStart(3,'0')}.jpg`;
function file(m=made){
  if(m==made)m.words=text.value.trim();
  const s=atob(card(m).toDataURL('image/jpeg',.88).split(',')[1]),a=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);
  return new File([a],titled(m),{type:'image/jpeg'})
}
function done(m,t){
  m.kept=true;
  if(made!=m)return;
  note.textContent=t;
  button.textContent='Done';
  button.disabled=false
}
function press(){
  if(made.kept)return close();
  if(!text.value.trim()){
    note.textContent='Write a few words about what happened first.';
    return text.focus()
  }
  INBOX&&!made.failed?send():keep()
}
// If it does not get there, nothing is lost: the words stay, and the next press saves a file
async function send(){
  const m=made;
  button.disabled=true;
  button.textContent='Sending';
  try{
    const picture=m.shot?m.shot.toDataURL('image/jpeg',.85).split(',')[1]:'';
    // plain text, so the browser sends it straight away without asking the relay first
    const r=await fetch(INBOX,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify({text:text.value.trim(),details:m.list,picture}),signal:AbortSignal.timeout(25000)});
    if(!r.ok)throw Error(r.status);
    done(m,'Thank you! Your report is in, and that helps to fix it.')
  }catch(e){
    m.failed=true;
    if(made!=m)return;
    note.textContent='It could not be sent right now. You can save it as a picture instead, or close this and try again later. Your words stay here.';
    button.textContent='Save report';
    button.disabled=false
  }
}
async function keep(){
  const m=made,f=file();
  if(coarse&&navigator.canShare&&navigator.canShare({files:[f]}))
    try{await navigator.share({files:[f]});return done(m,'Thank you! That helps to fix it.')}catch(e){if(e.name=='AbortError')return}
  if(app&&await put(f))return done(m,'Saved in the folder "Bug pictures", and copied: paste it in a chat with Ctrl and V.');
  if(!app)download(f);
  done(m,`Thank you! The report is "${f.name}". Look in Downloads if you weren't asked where.`)
}
// true: the app keeps it in its own folder. Otherwise it is a download
async function put(f){
  if(app)try{if(await app.keep(f.name,new Uint8Array(await f.arrayBuffer())))return true}catch(e){console.warn('bug picture: '+e.message)}
  download(f);
  return false
}
function download(f){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(f);
  a.download=f.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),6e4)
}

/* One key, and the game goes on. The little sign afterwards is never in the next picture */
const sign=document.createElement('div');
sign.id='snapnote';
sign.setAttribute('role','status');
document.body.append(sign);
let signT=0,busy=false;
function tell(t){
  sign.textContent=t;
  sign.classList.add('on');
  clearTimeout(signT);
  signT=setTimeout(()=>sign.classList.remove('on'),4000)
}
async function windowShot(){
  if(sign.classList.contains('on')){
    sign.classList.remove('on');
    await new Promise(r=>setTimeout(r,60))
  }
  const b=await createImageBitmap(new Blob([await app.snap()],{type:'image/jpeg'})),k=Math.min(1,1920/b.width),c=document.createElement('canvas');
  c.width=Math.round(b.width*k);
  c.height=Math.round(b.height*k);
  c.getContext('2d').drawImage(b,0,0,c.width,c.height);
  b.close();
  return c
}
async function quick(){
  if(busy||!FATHOM.ready)return;
  busy=true;
  try{
    const m={list:details(),at:Date.now(),words:''};
    m.shot=app?await windowShot().catch(()=>shoot()):shoot();
    const kept=await put(file(m));
    last=m;
    tell(`Bug picture saved ${kept?'and copied':'in Downloads'}. Ctrl + F2 adds words.`)
  }catch(e){
    tell('The bug picture could not be saved.');
    console.warn('bug picture: '+e.message)
  }
  busy=false
}
if(app){
  q('.pics').hidden=false;
  q('.pics').onclick=()=>app.pics()
}
button.onclick=press;
q('.x').onclick=close;
box.addEventListener('pointerdown',e=>{if(e.target==box)close()});
$('mReport').onclick=()=>open();

// while the panel is up the game and the menus hear no keys, but writing works
addEventListener('keydown',e=>{
  if(!box.hidden){
    e.stopImmediatePropagation();
    if(e.code=='F2')e.preventDefault();
    if(e.code=='Escape'&&!e.repeat)close();
    return
  }
  if(e.code!='F2')return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(e.repeat)return;
  if(e.ctrlKey)open(last&&!last.kept&&Date.now()-last.at<RECENT?last:null);
  else if(INBOX&&!G.dev)open(); // players get the panel that sends
  else quick()
},true);
return{open,close,quick,get last(){return last},pace,file,errors,el:box,get inbox(){return INBOX},set inbox(v){INBOX=v}}
})();
