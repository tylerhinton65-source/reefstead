/* ---------- Your own waypoints ----------
   Tyler, Dec 30 2026: "On our map, we need a way to put way points ... it can have a guiding thing like we have on the boat in the tutorial".
   A click on the big map (M) sets one, a click on it opens its little card, dragging moves it. A click on something with a name takes that name.
   One at a time guides you: a tall light in the water, its bubble on the screen (js/game/pins.js), the compass and both maps.
   When you get there the light goes out. The waypoint stays on the map until you remove it.
   WAYPOINTS.L               {i: number, x, z, n: name}
   WAYPOINTS.add(x,z,name)   sets one and guides you there.  .guide(w,on)  .remove(w)
   WAYPOINTS.lead()          the one that guides you now, or undefined
   WAYPOINTS.hit(e)          the one under the pointer on the big map
   Saved as `wp`. */
const WAYPOINTS=(()=>{
const MOST=9,COL='#c6ff5e',THERE=14,REACH=75; // how close is there, and how far away the light is drawn at most
const L=[];
let sel=null,card=null,cv=null,grab=null,late=false;
const id=w=>'way:'+w.i,lead=()=>L.find(w=>PINS.shows(id(w)));
const flat=w=>{const p=D.sub?D.sub.s.p:D.p;return Math.hypot(w.x-p.x,w.z-p.z)};
const close=()=>D.sub?THERE+8:THERE;
function guide(w,on){
  for(const o of L)if(o!=w&&PINS.shows(id(o)))PINS.set(id(o),false);
  PINS.set(id(w),on)
}
function add(x,z,n){
  let i=1;
  while(L.some(w=>w.i==i))i++;
  if(i>MOST)return null;
  const w={i,x,z,n:n||'Waypoint '+i};
  L.push(w);
  G.said.waypoint=1;
  // set right where you are, it is only a mark to find back
  guide(w,flat(w)>close());
  return w
}
function remove(w){
  PINS.set(id(w),false);
  L.splice(L.indexOf(w),1);
  if(sel==w)sel=null;
  save()
}

/* ---- on the big map ---- */
// where the pointer is: dots on the canvas from 0 to 1, and how many pixels the canvas is wide
function dot(e){
  const r=cv.getBoundingClientRect();
  return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,r.width]
}
function hit(e){
  const[u,v,w]=dot(e),least=e.pointerType=='touch'?24:15;
  return L.filter(q=>q.at).map(q=>[q,Math.hypot(q.at[0]-u,q.at[1]-v)*w]).filter(q=>q[1]<least).sort((a,b)=>a[1]-b[1]).map(q=>q[0])[0]
}
// something with a name under the pointer
function named(e){
  const[u,v,w]=dot(e);
  let best=null,least=e.pointerType=='touch'?24:15;
  for(const m of CHART.hits){
    const d=Math.hypot(m.u-u,m.v-v)*w;
    if(d<least){least=d;best=m}
  }
  return best
}
function click(e){
  const moved=late,own=hit(e);
  late=false;
  if(moved)return;
  if(own)return pick(sel==own?null:own);
  if(TRAVEL.over(e))return; // dev mode: that takes you there
  // the first click beside an open card only puts it away
  if(sel)return pick(null);
  const[u,v]=dot(e);
  if(Math.hypot(u-.5,v-.5)>.495)return;
  const m=named(e),[x,z]=m?[m.x,m.z]:WILDS.place(u,v);
  if(Math.hypot(x,z)>WILDS.EDGE)return;
  const w=add(x,z,m&&(m.n=='?'?'Unknown place':m.n));
  if(!w){
    pick(L[0]);
    card.firstChild.textContent='No more than '+MOST;
    card.children[1].textContent='Remove one first, this one for example.';
    return
  }
  SOUND.play('ding');
  pick(w)
}
function button(t,f){
  const b=document.createElement('button');
  b.className='steel';
  b.textContent=t;
  b.onclick=f;
  return b
}
function pick(w){
  sel=w;
  card.hidden=!w;
  if(!w)return;
  const b=document.createElement('b'),s=document.createElement('small'),row=document.createElement('div'),d=flat(w),on=lead()==w;
  b.textContent=w.n;
  s.textContent=d<close()?'You are here':toFeet(d,50)+' to the '+CHART.dir(w.x-D.p.x,w.z-D.p.z)+(on?'. Follow the light.':'');
  if(d>=close())row.append(button(on?'Stop guiding':'Guide me',()=>{guide(w,!on);pick(w)}));
  row.append(button('Remove',()=>{remove(w);pick(null)}));
  card.replaceChildren(b,s,row)
}
// js/game/chart.js calls this after every picture of the map
function onMap(){
  if(!sel||!sel.at||grab&&grab.moved)return void(card.hidden=true);
  const r=cv.getBoundingClientRect(),x=r.left+sel.at[0]*r.width,y=r.top+sel.at[1]*r.height,w=card.offsetWidth||200,h=card.offsetHeight||110;
  card.hidden=false;
  const up=y-h-24>8;
  card.style.left=clamp(x-w/2,8,innerWidth-w-8)+'px';
  card.style.top=clamp(up?y-h-24:y+34,8,innerHeight-h-8)+'px'
}
function install(c){
  cv=c;
  card=document.createElement('div');
  card.id='wcard';
  card.className='metal small';
  card.hidden=true;
  c.parentNode.append(card);
  c.addEventListener('click',click);
  c.addEventListener('pointerdown',e=>{
    late=false;
    if(e.button)return; // the right button moves the map (js/game/chart.js)
    const w=hit(e);
    if(!w)return;
    grab={w,x:e.clientX,y:e.clientY,moved:false};
    try{c.setPointerCapture(e.pointerId)}catch(_){}
  });
  c.addEventListener('pointermove',e=>{
    if(e.buttons>1)return;
    if(!grab){
      if(e.pointerType=='mouse'&&hit(e))c.style.cursor='grab';
      else if(!G.dev)c.style.cursor='crosshair';
      return
    }
    if(!grab.moved&&Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<7)return;
    grab.moved=late=true;
    const[u,v]=dot(e),[x,z]=WILDS.place(u,v);
    if(Math.hypot(u-.5,v-.5)>.485||Math.hypot(x,z)>WILDS.EDGE)return;
    grab.w.x=x;
    grab.w.z=z;
    // it left the place it was named after
    if(!/^Waypoint \d$/.test(grab.w.n))grab.w.n='Waypoint '+grab.w.i
  });
  const drop=()=>{
    if(grab&&grab.moved){pick(grab.w);save()}
    grab=null
  };
  c.addEventListener('pointerup',drop);
  c.addEventListener('pointercancel',drop)
}

/* ---- the light in the water ---- */
const mat=new T.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0,fog:false});
const ROWS=24,uBack={value:1},uHaze={value:0},CLEAR=new T.Color(1,1,1),PALE=new T.Color(.62,.86,1.1);
let beam=null,wait=0;
// each corner is drawn where it stands, but its depth is that of a point uBack times as far on the same line from your eyes. Never beyond the surface
mat.onBeforeCompile=s=>{
  s.uniforms.uBack=uBack;
  s.uniforms.uHaze=uHaze;
  s.vertexShader='uniform float uBack;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
    float up=(modelMatrix*vec4(transformed,1.)).y-cameraPosition.y,to=62.-cameraPosition.y,m=uBack;
    if(up*to>0.)m=max(1.,min(m,to/up*.99));
    vec4 deep=projectionMatrix*vec4(mvPosition.xyz*m,1.);
    gl_Position.z=deep.z/deep.w*gl_Position.w;`);
  // the foot of a far one is lost in the haze
  s.fragmentShader='uniform float uHaze;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    diffuseColor.a*=mix(1.,smoothstep(0.,.3,vMapUv.y),uHaze);`)
};
{ // brightest down at the floor, gone at the top, soft at the sides
  const c=document.createElement('canvas'),x=c.getContext('2d'),I=x.createImageData(c.width=64,c.height=256);
  for(let j=0;j<256;j++)for(let i=0;i<64;i++){
    const u=Math.abs(i-31.5)/32,core=Math.exp(-u*u*70),v=j/255;
    I.data.set([mix(168,240,core),255,mix(70,205,core),255*Math.min(1,core+.42*Math.exp(-u*u*7))*(1-u)**.5*(.12+.88*v)*ss(0,.12,v)],(j*64+i)*4)
  }
  x.putImageData(I,0,0);
  mat.map=new T.CanvasTexture(c);
  mat.map.colorSpace=T.SRGBColorSpace
}
function step(dt){
  const w=lead();
  if((wait-=dt)<=0){
    wait=.2;
    if(w&&D.on&&!grab&&flat(w)<close()){
      guide(w,false);
      SOUND.play('ding');
      say('You made it: '+w.n)
    }
  }
  const see=w&&D.on&&(!D.in||D.deck)&&!D.dry&&!ride&&!FILM.on&&!menuUp;
  if(!see&&!beam)return;
  if(!beam){
    beam=new T.Mesh(new T.PlaneGeometry(1,1,1,ROWS).translate(0,.5,0),mat);
    beam.renderOrder=4;
    beam.frustumCulled=false;
    scene.add(beam)
  }
  beam.visible=!!see;
  if(!see)return;
  // far away it is drawn on the way there, or the water would swallow it
  const p=cam.position,dx=w.x-p.x,dz=w.z-p.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,REACH/d),x=p.x+dx*k,z=p.z+dz*k;
  // but it must look as far as it is (Tyler, Jan 2 2027: "they make it look like stuff is close by"). So its foot is where you would see it from here,
  // near the horizon and lost in haze, never on the ground close by, and it is a thin pale line that grows as you come closer
  const far=ss(REACH,700,d),y=p.y+(H(w.x,w.z)-.5-p.y)*k;
  beam.position.set(x,y,z);
  beam.scale.set((3+d*k*.1)*Math.max(.17,k**.75),Math.max(16,62-y)+(p.y>62?14:0),1);
  uHaze.value=ss(REACH,REACH*3,d);
  mat.color.lerpColors(CLEAR,PALE,far);
  beam.rotation.y=Math.atan2(p.x-x,p.z-z);
  // but in the picture it lies as deep as the waypoint really is, so rocks and rooms in between hide it (Tyler, Dec 30 2026).
  // No deeper than the water still shows well, or things you can't see would cut it off
  uBack.value=Math.max(1,Math.min(d,1.2/scene.fog.density,cam.far*.9)/(d*k));
  mat.opacity=(.62+.12*Math.sin(performance.now()/420))*ss(close()*.8,close()*2,d)*(1-.25*far)
}
return{L,COL,add,guide,remove,lead,hit,pick,onMap,install,step,spare:[mat],get picked(){return sel},get back(){return uBack.value},
  shut(){grab=null;if(card)pick(null)},
  load(s){
    L.length=0;
    for(const[i,x,z,n]of s.wp||[])L.push({i,x,z,n});
    this.shut()
  },
  dump:()=>L.length?{wp:L.map(w=>[w.i,Math.round(w.x),Math.round(w.z),w.n])}:{}}
})();
