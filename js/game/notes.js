/* ---------- Notes you find: a sheet of paper that waits until you have read it ----------
   Tyler, Dec 31 2026: the message in a bottle and the radio log "pop up quick and go away fast so i dont really read them".
   The sheet lies at the side, clear of where you look, and stays as long as its words take to read slowly. That time only
   runs while you can read: not while PAM talks, a menu is open or the game is paused. A second note waits for the first.
   J opens the journal at the note, where the new ones lie on top and the button keeps a dot until you have looked.
   NOTES.show(q)     a find from PLACES.items.  NOTES.step(dt)  every frame.  NOTES.reset()  another game was opened
   NOTES.fresh       notes not looked at in the journal yet, newest first.  NOTES.read()  they have been, now */
const NOTES=(()=>{
const SLOW=2.4,LEAST=9; // words a second for somebody who is swimming too, and the fewest seconds
const ICON={
  bottle:'<path d="M10 3h4v4.500c2 1 3 2.500 3 5V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6.500c0-2.500 1-4 3-5zM10 5.500h4M9.500 13h5M9.500 16h3.500"/>',
  radio:'<path d="M4 9h16v11H4zM7 9l9-5M8.500 14.500m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 13h3.500M14 16h3.500"/>',
  paper:'<path d="M6 3.500h9l3.500 3.500v13.500H6zM15 3.500V7h3.500M9 11h6.500M9 14h6.500M9 17h4"/>'};
const kind=n=>/bottle/i.test(n)?'bottle':/radio|reel/i.test(n)?'radio':'paper';
const secs=t=>Math.max(LEAST,4+t.split(/\s+/).length/SLOW);
const el=document.createElement('button'),fresh=[],queue=[];
el.id='paper';
el.type='button';
el.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"></svg><b></b><small></small><span></span><em></em><i><u></u></i>';
document.body.append(el);
const part=s=>el.querySelector(s);
let now=null,left=0,all=1;
function next(){
  now=queue.shift()||null;
  el.classList.toggle('on',!!now);
  if(!now)return;
  all=left=secs(now.txt);
  const n=PLACES.items;
  part('svg').innerHTML=ICON[kind(now.name)];
  part('b').textContent=now.name;
  part('small').textContent=TYPES[now.site.t].name;
  part('span').textContent=now.txt;
  part('em').textContent=`Note ${n.filter(a=>a.got).length-queue.length} of ${n.length}. ${coarse?'Tap to put it away. It is':'J to read it again. It is'} kept in your journal`;
  part('u').style.transform='scaleX(1)'
}
el.onclick=()=>{
  el.blur();
  next()
};
return{
  fresh,secs,
  get now(){return now},
  get left(){return left},
  show(q){
    fresh.unshift(q);
    queue.push(q);
    LOOT.badge();
    if(!now)next()
  },
  step(dt){
    if(!now||menuUp||VOICE.text||!el.getClientRects().length)return;
    left-=dt;
    part('u').style.transform=`scaleX(${Math.max(0,left/all)})`;
    if(left<=0)next()
  },
  // the journal was opened: no need for the sheets any more
  read(){
    fresh.length=queue.length=0;
    next();
    LOOT.badge()
  },
  reset(){
    fresh.length=queue.length=0;
    next()
  }
}
})();
