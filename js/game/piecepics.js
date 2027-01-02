/* ---------- The pictures of the build menu, ready before you need them ----------
   Each picture is the real piece, built and drawn once, and a big one takes a fifth of a second or more. The first page shows about sixty,
   so the game stuttered and froze the first time you opened it (Tyler, Jan 1 2027: "froze on me for a second in the build menu").
   Now they are kept on this computer and read back at the start:
   - PIECEPICS.start() is part of loading: it reads what is kept and makes what is missing of the first page. Only the very first start,
     or a new piece, costs time there.
   - The rest is made in the main menu and the pause menu, one at a time, never while you play.
   - A picture older than half a day is made again while the game is paused, so a changed piece gets its new look. Until then the old one
     shows.
   Whatever is still missing when a page opens is made on the spot, as before (nextPic in buildlist.js). */
const PIECEPICS=(()=>{
  const KEEP='reefstead-pics',OLD=12*36e5,old=new Set,made=new Set,dead=new Set;
  let shelf=null,timer=0;
  const ask=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}),
    store=mode=>shelf.transaction('pics',mode).objectStore('pics'),
    has=k=>PIECES[k]||ITEMS[k]||WALLS[k],
    faces=()=>[...new Set([...CATALOG.faces,'dormC'])].filter(has),
    all=()=>[...new Set([...faces(),...Object.values(TABS).flatMap(l=>l.slice(1))])].filter(has);
  async function read(){
    const q=indexedDB.open(KEEP,1);
    q.onupgradeneeded=()=>q.result.createObjectStore('pics',{keyPath:'k'});
    const db=await ask(q);
    shelf=db;
    for(const{k,pic,t}of await ask(store('readonly').getAll())){
      if(!has(k)||thumb[k])continue;
      thumb[k]=pic;
      made.add(k);
      if(Date.now()-t>OLD)old.add(k)
    }
  }
  // keep a picture somebody made
  function keep(k){
    old.delete(k);
    made.add(k);
    if(shelf)try{store('readwrite').put({k,pic:thumb[k],t:Date.now()})}catch(e){shelf=null}
  }
  function make(k){
    try{thumb[k]=partThumb(k)}catch(e){dead.add(k);old.delete(k);return console.warn('picture of '+k+': '+e)}
    keep(k);
    for(const i of document.querySelectorAll('#build img'))if(i.dataset.t==k)i.src=thumb[k]
  }
  const missing=L=>L.find(k=>!thumb[k]&&!dead.has(k));
  async function start(tell){
    // a browser that never answers must not hold up the start
    await Promise.race([read().catch(e=>console.warn('pictures: '+e)),new Promise(r=>setTimeout(r,1500))]);
    const L=faces(),n=L.filter(k=>!thumb[k]).length;
    for(let k,i=0;(k=missing(L))&&i<n;i++){
      tell(i/n);
      make(k);
      await new Promise(r=>setTimeout(r))
    }
    timer=setTimeout(next,600)
  }
  function next(){
    let wait=500;
    if((menuUp||SAVES.paused())&&!document.hidden){
      for(const k in thumb)if(!made.has(k)&&has(k))keep(k); // made on the spot while you played
      const k=missing(all());
      if(k){make(k);wait=60}
      else if(old.size&&!menuUp){make([...old][0]);wait=400}
    }
    timer=setTimeout(next,wait)
  }
  return{start,all,faces,missing:()=>all().filter(k=>!thumb[k]),get old(){return old},get on(){return!!timer}}
})();
