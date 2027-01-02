/* ---------- The list of pieces in the build menu, and their pictures ---------- */
// a click on a piece in the build menu: hold it, let go of it, or say why not
function pickPiece(k){
  if(TECH.no(k))return CATALOG.tell(k,true);
  if(bp&&bp.t==k){cancel();return lock()}
  if(TYPES[k]){
    if(hold&&hold.t==k)return cancel();
    if(D.dry||D.in)return say('Swim outside to build this');
    begin(k)
  }else if(NEEDS.tool(k))NEEDS.make(k);
  else if(D.in)return say('Swim outside to build this');
  else beginPart(k);
  if(bp&&bp.t==k||hold&&hold.t==k)CATALOG.used(k)
}
function drawParts(){
  const f=$('fixrow');
  f.hidden=D.in||!(base.m.length||base.f.length||base.it.length);
  f.children[0].onclick=()=>FIX.start('move');
  f.children[1].onclick=()=>FIX.start('apart');
  const t=$('tray'),x=t.scrollLeft,y=t.scrollTop;
  wantPic.clear(); // the page you are looking at comes first
  if(CATALOG.front){
    CATALOG.none(false);
    CATALOG.cards();
    return missing()
  }
  const P=CATALOG.parts();
  CATALOG.none(!P.some(p=>p[2].length||p[3]&&p[3].length));
  const piece=k=>{
    const b=document.createElement('button'),i=new Image,s=document.createElement('span');
    i.dataset.t=k;
    if(thumb[k])i.src=thumb[k];else if(!TYPES[k])picture(k);
    i.alt='';
    s.textContent=PN(k);
    b.append(i,s);
    const shut=TECH.no(k);
    b.className=shut?'':k=='auto'||k=='paint'?'big':bp&&bp.t==k||hold&&hold.t==k?'on':GUIDE.wants(k)?'want':'';
    if(shut)LOCKS.mark(b,k);
    else if(NEEDS.has(k)){const c=document.createElement('div');c.className='cost';c.textContent='Made';b.append(c)}
    else if(G.story){
      const c=document.createElement('div');
      c.className='cost';
      if(k=='auto')c.textContent='Pay per piece';else if(!COST[k].some(Boolean))c.textContent='Free';
      RK.forEach((q,j)=>{
        const n=COST[k][j];
        if(!n)return;
        const e=document.createElement('span'),o=document.createElement('i');
        o.style.background=RCOL[q];
        e.append(o,''+n);
        if(!G.dev&&G.res[q]<n)e.className='no';
        c.append(e)
      });
      HAUL.tag(k,c);
      b.append(c)
    }
    b.dataset.k=k;
    b.setAttribute('aria-label',PN(k)+(shut?', locked':k=='auto'?', you pay for each piece':G.story?', costs '+[...RK.map((q,j)=>COST[k][j]+' '+q),HAUL.words(k)].filter(Boolean).join(', '):''));
    b.onclick=()=>pickPiece(k);
    if(!shut&&k!='auto'&&k!='paint')b.append(CATALOG.starOf(k));
    return b
  };
  // one short list below the other, each under its own heading
  t.replaceChildren(...P.flatMap(([l,name,L,shut])=>{
    const B=L.map(piece);
    if(shut&&shut.length)B.push(CATALOG.folded(l,shut));
    if(!name)return B;
    const h=document.createElement('h3');
    h.dataset.l=l;
    h.textContent=name;
    return[h,...B]
  }));
  t.scrollLeft=x;
  t.scrollTop=y;
  CATALOG.place();
  missing()
}
// ask for every picture that is still to be made
function missing(){
  for(const i of document.querySelectorAll('#build img'))if(!i.src&&!TYPES[i.dataset.t])picture(i.dataset.t)
}
// the pictures are made one at a time, so a long list opens at once
const wantPic=new Set;
let picT=0;
function picture(k){
  wantPic.add(k);
  if(!picT)picT=setTimeout(nextPic,10)
}
function nextPic(){
  const[k]=wantPic;
  picT=0;
  if(!k)return;
  if(!thumb[k])thumb[k]=partThumb(k);
  wantPic.delete(k);
  for(const i of document.querySelectorAll('#build img,#crew .piece img'))if(i.dataset.t==k)i.src=thumb[k];
  if(wantPic.size)picT=setTimeout(nextPic,10)
}
// a whole piece by itself, as it looks from the outside
function partModel(t){
  let g;
  if(PIECES[t]){
    const w=PIECES[t].w,d=PIECES[t].d;
    if(DECKS.flat(t))g=build(kitB(DECKS.is(t)?DECKS.ghost(t):foundation([0,0,0,0])));else{
      const L=cellsOf({t,i:0,k:0,r:0});
      g=build(kitB(buildModule({
        t,
        r:0,
        i:0,
        k:0,
        l:0,
        cells:L.map(([i,k])=>({
          x:i-(w-1)/2,
          z:k-(d-1)/2,
          e:[0,1,2,3].map(q=>t=='hall'||t=='bridge'?(q%2?'win':'door'):t=='turn'?(q<2?'door':'win'):RAMP(t)?'door':L.some(c=>c[0]==i+DX[q]&&c[1]==k+DZ[q])?'open':q==0&&i==(SKYP(t)?.soft&&PIECES[t].w>2?1:0)?'hatch':first(t)),
          hu:0,
          hd:0,
          top:false,
          legs:false
        }))
      })))
    }
  }else if(WALLS[t]){const k=new Kit;ROOMS.wall(k,t,CE,-2.35,1);g=build(kitB(k))}else g=itemG(t);
  if(DOME(t))SUPPORT.sample(g,t);
  if(SKYP(t))SKY.sample(g,t);
  if(PIECES[t]&&PIECES[t].kit)TOWN.sample(g,t);
  if(ITEMS[t]&&ITEMS[t].sample)ITEMS[t].sample(g);
  if(ITEMS[t]&&ITEMS[t].grow){const B=cropB(t,ITEMS[t].plant||(ITEMS[t].tree?'orange':t=='plot'?'pumpkin':'tomato'),3),m=new T.Mesh(B.a,mLeaf);g.add(m)}
  return g
}
// `size`: in dots, when it is shown bigger than in the menus
function partThumb(t,size){
  const g=partModel(t);
  const done=ITEMS[t]?.out&&FOOTING.bare(g);
  g.rotation.y=WALLS[t]?-.45:ITEMS[t]&&ITEMS[t].wall?-.3:.55;
  g.updateMatrixWorld(true);
  const bb=new T.Box3;
  g.traverse(o=>{if(o.isMesh)bb.expandByObject(o)});
  if(PIECES[t])bb.min.y=Math.max(bb.min.y,-1.2);
  const c=bb.getCenter(new T.Vector3),s=bb.getSize(new T.Vector3),z=Math.max(s.y*.62,s.x*.42)*1.08,k=new T.PerspectiveCamera(22,1.26,.1,300);
  k.position.set(c.x,c.y+z*1.9,c.z+z*5.4);
  k.lookAt(c);
  const pic=snap(g,k,{size,ground:0xb8b0a0,hemi:1.5,sun:0xfff4e0,bright:2.2,from:[5,8,7]});
  if(done)done();
  if(PIECES[t])g.traverse(o=>{if(o.isMesh)o.geometry.dispose()}); // built for this picture alone: don't leave it on the graphics card
  return pic
}
