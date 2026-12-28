/* ---------- The one look for things that are still locked ----------
   Used by the build list, and by anything else that offers something you can't have yet.
   LOCKS.mark(button, id, why)   makes it look locked: a dim picture, a small padlock, and one or two words on where it opens
   LOCKS.word(id)                those words: 'Greedy Magpie', 'Atlantis'. The whole sentence is TECH.no(id)
   LOCKS.badge()                 just the padlock
   `why` is only needed for things TECH knows nothing about. What is locked is decided in tech.js, never here.
   The look is .lock and .padlock in css/metal.css. */
const LOCKS=(()=>{
const NAMES={galleon:'Pirate ship',wreck:'Aircraft carrier',harbor:'Sunken harbor',atlantis:'Atlantis',cave:'Deep caves',babylon:'Hanging Gardens'};
const badge=()=>{
  const b=document.createElement('span');
  b.className='padlock';
  b.setAttribute('aria-hidden','true');
  b.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="2.600" fill="currentColor"/><path d="M12 14.500v2.600" stroke="#2a1d05" stroke-width="2.400" stroke-linecap="round"/></svg>';
  return b
};
function word(id){
  const P=TECH.PACKS;
  if(TECH.PICKS.some(p=>p.opens.includes(id)))return'Ancient tech';
  // only packs that are still closed: some pieces are locked for another reason first
  const l=Object.keys(P).find(l=>!TECH.opened(l)&&(P[l].opens.includes(id)||l=='galleon'&&TABS.fun.indexOf(id)>0));
  return NAMES[l]||(l?P[l].l:'Explore first')
}
function mark(b,id,why){
  const c=document.createElement('div');
  c.className='cost';
  c.textContent=why||word(id);
  b.classList.add('lock');
  b.append(badge(),c);
  return b
}
return{mark,word,badge}
})();
