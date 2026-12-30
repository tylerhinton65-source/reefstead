/* ---------- Walls, floors and light: a look of your own for every room ----------
   Tyler, Dec 29 2026: "the more ways to make it yours is worth it". Free, and changed whenever you like. A room nobody touched looks as it always did.
   A room's choice is m.look, kept in the save after everything else:
     w  the color of its walls (WALLC)       p  what the walls are made of (WALLP)
     f  the color of its floor (FLOORC)      g  what the floor is made of (FLOORP)
     m  its light (MOODS)
   Only what was picked is in there. PAINTS.on(k,spec) repaints a room's model right after it was built, and before it goes to the graphics card.
   What a floor or a wall is made of is in the tenths of its surface kind, drawn by floorOf and wallOf in graphics.js.
   The light of a room is a color its lamplight is multiplied by. Up to six rooms with a light of their own, the closest ones, go to the effect (uMoods). */
const PAINTS=(()=>{
const WALLC={
  shell:['Shell white','#ece9e1'],cream:['Cream','#e8d9b5'],sand:['Sand','#cdb48c'],blush:['Blush','#e3b7a8'],coral:['Coral','#dd7357'],clay:['Terracotta','#a8543a'],
  gold:['Mustard','#d1a03c'],sage:['Sage','#a3b494'],kelp:['Kelp green','#456b45'],foam:['Sea foam','#a9d9c8'],teal:['Teal','#1f7f82'],sky:['Sky','#9cc6de'],
  navy:['Deep blue','#223f66'],lilac:['Lilac','#b9a7cf'],plum:['Plum','#6b3a5c'],coal:['Charcoal','#3b444b']
};
const FLOORC={
  oak:['Oak','#ab7547'],honey:['Honey','#cb924f'],walnut:['Walnut','#6d4229'],ebony:['Ebony','#33241d'],drift:['Driftwood','#a79c8a'],white:['White','#e4e4de'],
  sand:['Sand','#cbb592'],grey:['Pearl gray','#a9b3b5'],slate:['Slate','#56646b'],coal:['Charcoal','#2f373c'],navy:['Deep blue','#2a4a72'],teal:['Teal','#2c8285'],
  sage:['Sage','#8fa583'],clay:['Terracotta','#b3603f'],rose:['Rose','#c98f86'],plum:['Plum','#6e3f5f']
};
// [name, tenths of the kind (.04: plain, but less shiny, or specks of sunlight show on dark paint), how much of the room it covers: 1 also the lower panels of square rooms]
const WALLP={plain:['Paint',.04,1],slats:['Wood slats',.1,1],tiles:['Small tiles',.2,1],brick:['Painted brick',-.3,1],stripes:['Stripes',.3,0],scales:['Fish scales',-.1,0],leaves:['Kelp leaves',-.2,0]};
// [name, surface kind, the color it has until you pick one]
const FLOORP={planks:['Planks',16,'oak'],zigzag:['Zigzag wood',16.1,'honey'],tiles:['Large tiles',16.2,'grey'],hex:['Honeycomb',15.8,'white'],check:['Checkerboard',15.7,'coal'],
  marble:['Marble',16.3,'white'],chips:['Terrazzo',15.9,'sand'],carpet:['Carpet',17,'sand']};
// [name, what the lamplight is multiplied by, the color of the thin lines of light]
const MOODS={warm:['Evening',[1.12,.84,.58],'#ffb45e'],candle:['Candlelight',[.82,.45,.2],'#ff9440'],cool:['Morning',[.96,1.1,1.24],'#d8f0ff'],movie:['Movie night',[.2,.23,.34],'#6f86c9'],
  lagoon:['Lagoon',[.36,.95,1.16],'#38d8ff'],kelp:['Kelp forest',[.5,1.05,.6],'#7dff8a'],sunset:['Sunset',[1.3,.62,.5],'#ff7a5e'],violet:['Violet',[.86,.56,1.32],'#c08bff']};
const KEYS={w:WALLC,p:WALLP,f:FLOORC,g:FLOORP,m:MOODS};

/* ---- painting a room ---- */
const lin=h=>new T.Color(h),near=(b,v,c)=>Math.abs(b.c[v*3]-c.r)+Math.abs(b.c[v*3+1]-c.g)+Math.abs(b.c[v*3+2]-c.b)<.004;
const MAIN=[SHELL.PANEL,'#ece8de','#cfcdc4'].map(lin),LOW=lin(SHELL.WAINS),GAP=lin(SHELL.GAP),CEIL=['#d9dbd6','#eceae3'].map(lin),LINES=[SHELL.AQUA,SHELL.WARM,'#ffd9a0','#fff0d4'].map(lin),HALLF=lin('#46606a');
const FLOORK=[15,16,17,18,29];
function on(k,s){
  const L=s.look;
  if(!L)return;
  const wall=L.w||L.p?lin(WALLC[L.w||'shell'][1]):null,wp=WALLP[L.p||'plain'],low=wall&&wall.clone().multiplyScalar(wp[2]&&wp[1]?1:.78),gap=wall&&wall.clone().multiplyScalar(.45),
    fp=L.g&&FLOORP[L.g],floor=L.f||L.g?lin(FLOORC[L.f||fp[2]][1]):null,line=L.m?lin(MOODS[L.m][2]):null,round=PIECES[s.t].dome||SKYP(s.t)?.soft,hall=HALL(s.t)||RAMP(s.t),R=SKYP(s.t)?.R||0;
  for(const b of[k.A,k.B]){
    const set=(v,c)=>{b.c[v*3]=c.r;b.c[v*3+1]=c.g;b.c[v*3+2]=c.b};
    for(let v=0,n=b.p.length/3;v<n;v++){
      const kd=b.m[v*3+1];
      if(b.m[v*3+2]>=0)continue; // not indoors
      if(b.m[v*3]>=.9){
        if(line&&kd==5&&LINES.some(c=>near(b,v,c)))set(v,line);
        continue
      }
      const up=b.n[v*3+1];
      if(floor&&up>.6&&FLOORK.includes(kd)&&(b.u[v*2]>=300&&!CEIL.some(c=>near(b,v,c))||hall&&kd==18&&near(b,v,HALLF))){
        set(v,floor);
        if(fp)b.m[v*3+1]=fp[1]
      }
      else if(wall&&kd==15&&b.u[v*2]<300){
        const main=MAIN.some(c=>near(b,v,c)),lo=!main&&near(b,v,LOW);
        if(!main&&!lo){
          if(near(b,v,GAP))set(v,gap);
          continue
        }
        set(v,lo?low:wall);
        if(wp[1]&&(main||wp[2])){
          b.m[v*3+1]=15+wp[1];
          if(round){
            // how often a pattern fits around: one number for the whole wall, also where its top leans in, or it breaks up
            const r=Math.hypot(b.p[v*3],b.p[v*3+2]);
            b.u[v*2]=700;
            b.u[v*2+1]=R-r<1.3?R:Math.round(r)
          }
        }
      }
    }
  }
}
// what a room has that can be painted, asked once for each room
const HAS={};
function has(m){
  const s={...specOf(m),look:undefined},id=JSON.stringify(s);
  return HAS[id]??=(()=>{
    const k=buildModule(s),r={wall:0,floor:0},hall=HALL(m.t)||RAMP(m.t);
    for(const b of[k.A,k.B])for(let v=0,n=b.p.length/3;v<n;v++){
      if(b.m[v*3+2]>=0||b.m[v*3]>=.9)continue;
      const kd=b.m[v*3+1];
      if(kd==15&&b.u[v*2]<300&&MAIN.some(c=>near(b,v,c)))r.wall++;
      if(b.n[v*3+1]>.6&&FLOORK.includes(kd)&&(b.u[v*2]>=300&&!CEIL.some(c=>near(b,v,c))||hall&&kd==18&&near(b,v,HALLF)))r.floor++
    }
    return r
  })()
}
// a save can hold a look from a newer version, or nonsense
function clean(q){
  if(!q||typeof q!='object')return null;
  const L={};
  for(const k in KEYS)if(typeof q[k]=='string'&&Object.hasOwn(KEYS[k],q[k]))L[k]=q[k];
  return Object.keys(L).length?L:null
}

/* ---- the light of each room ---- */
const tone=new T.Color(1,1,1),want=new T.Color(1,1,1),WHITE=new T.Color(1,1,1);
let here=null,wait=0;
const roomIn=()=>{const c=D.on&&D.dry&&!D.in&&!D.sub&&cellAt(D.p.x,D.p.y-.6,D.p.z);return c?MONO.whole(c.m):null};
function light(){
  const p=cam.position,L=base.m.filter(m=>m.look&&m.look.m).map(m=>{
    const[w,d]=dims(m.t,m.r),x=(m.i-.5)*CE,z=(m.k-.5)*CE,y=m.y0+m.l*LV,top=y+(RAMP(m.t)?LV*2:Math.max(LV,PIECES[m.t].high||0))-.35;
    return{m,x,z,X:x+w*CE,Z:z+d*CE,y:y-.2,top,far:Math.hypot(p.x-x-w*CE/2,p.z-z-d*CE/2)+Math.abs(p.y-y-1.6)*2}
  }).sort((a,b)=>a.far-b.far).slice(0,6);
  U.uMoods.value=L.length;
  L.forEach((q,i)=>{
    const[r,g,b]=MOODS[q.m.look.m][1];
    U.uMoodA.value[i].set(q.x,q.z,q.X,q.Z);
    U.uMoodB.value[i].set(r,g,b,q.y);
    U.uMoodH.value[i]=q.top
  });
  const own=here&&here.look&&here.look.m;
  own?want.setRGB(...MOODS[own][1]):want.copy(WHITE)
}

/* ---- one room after the other, so a whole city can be painted without a hitch ---- */
let todo=[];
const redo=m=>{if(!todo.includes(m))todo.push(m)};
function step(dt){
  tone.lerp(want,Math.min(1,dt*5));
  if(todo.length){
    const t=performance.now();
    while(todo.length&&performance.now()-t<6){const m=todo.shift();if(base.m.includes(m))roomAgain(m)}
    if(!todo.length)FARAWAY.stale();
    restTune()
  }
  if((wait-=dt)>0)return;
  wait=.2;
  const m=roomIn();
  if(m!=here){here=m;if(open)draw()}
  light();
  if(open&&(!D.card||!D.card.paint||$('card').hidden))open=false
}
function put(m,k,v){
  const L={...m.look};
  if(v)L[k]=v;else delete L[k];
  whole(m,L)
}
// the balconies of the grand dome and the platform of a station are rooms of their own, but one room to you
const whole=(m,L)=>{for(const q of[m,...m.parts||[],m.up])if(q&&base.m.includes(q))setLook(q,L)};
function setLook(m,L){
  L=clean(L);
  if(L)m.look=L;else delete m.look;
  redo(m);
  light()
}

/* ---- the panel ---- a small one at the side, so you see the room change */
let open=false,tab='w';
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e};
const TAB={w:'Walls',f:'Floor',m:'Light'};
// a little drawing of each finish, in the color you have
function chip(id,color,wall){
  const c=document.createElement('canvas'),x=c.getContext('2d'),W=c.width=96,H=c.height=56,rect=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},dark='#0006',pale='#fff5';
  rect(0,0,W,H,color);
  x.lineWidth=2;
  x.strokeStyle=dark;
  const line=(...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
  if(wall){
    if(id=='slats')for(let i=0;i<W;i+=12){rect(i,0,3,H,'#0008');rect(i+5,0,2,H,pale)}
    if(id=='tiles'||id=='brick')for(let j=0;j<5;j++)for(let i=-1;i<5;i++){x.strokeStyle=id=='tiles'?'#fff7':'#0005';x.strokeRect(i*24+(j%2)*12,j*12-1,24,12)}
    if(id=='stripes')for(let i=0;i<W;i+=32){rect(i,0,16,H,'#0003');rect(i+7,0,2,H,pale)}
    if(id=='scales')for(let j=0;j<6;j++)for(let i=-1;i<6;i++){x.strokeStyle='#f2cf86aa';x.beginPath();x.arc(i*20+(j%2)*10,j*11-4,10,0,PI);x.stroke()}
    if(id=='leaves')for(let i=16;i<W;i+=32){x.strokeStyle='#0a3a2a99';line(i,0,i+3,20,i-3,40,i,H);for(let j=6;j<H;j+=14)for(const s of[-1,1]){x.beginPath();x.ellipse(i+s*8,j+(s>0?7:0),8,3,-s*.6,0,PI*2);x.fillStyle='#0a3a2a88';x.fill()}}
  }else{
    if(id=='planks')for(let j=0;j<H;j+=14){line(0,j,W,j);line((j*37)%W,j,(j*37)%W,j+14)}
    if(id=='zigzag')for(let j=-20;j<H;j+=12)for(let i=0;i<W;i+=48)line(i,j,i+24,j+24,i+48,j);
    if(id=='tiles')for(let i=0;i<W;i+=28){line(i,0,i,H);line(0,i,W,i)}
    if(id=='hex')for(let j=0;j<5;j++)for(let i=0;i<6;i++){x.beginPath();for(let a=0;a<7;a++)x.lineTo(i*20+(j%2)*10+11*Math.sin(a*PI/3),j*17+11*Math.cos(a*PI/3));x.stroke()}
    if(id=='check')for(let j=0;j<3;j++)for(let i=0;i<5;i++)if((i+j)%2)rect(i*20,j*20,20,20,'#e6e4dc');
    if(id=='marble'){x.strokeStyle='#5558';line(0,40,22,30,40,34,62,14,96,8);x.lineWidth=1;line(40,34,58,46,96,50);line(10,0,22,30)}
    if(id=='chips')for(let i=0;i<46;i++)rect(i*41%W,i*23%H,4+i%4,3+i%3,['#7a4030','#e9e5da','#2f4a50','#0006'][i%4]);
    if(id=='carpet')for(let i=0;i<500;i++)rect(i*61%W,i*37%H,2,2,i%2?'#0002':'#fff2')
  }
  return c
}
function draw(){
  const m=here,c=$('card'),L=m&&m.look||{},H=m?has(m):{wall:0,floor:0};
  if(!m)return;
  const old=c.classList.contains('paint')&&c.querySelector('.body'),at=old&&old.dataset.tab==tab?old.scrollTop:0,tabs=Object.keys(TAB).filter(t=>t=='m'||(t=='w'?H.wall:H.floor));
  if(!tabs.includes(tab))tab=tabs[0];
  card('Walls, floor and light',PIECES[m.t].n,[]);
  c.classList.add('paint');
  const box=c.children[2],top=el('div','tabs'),pick=(k,v)=>{put(m,k,v);SOUND.play('switch');save();draw()};
  for(const t of tabs){
    const b=el('button',tab==t?'on':'',TAB[t]);
    b.onclick=()=>{tab=t;draw()};
    top.append(b)
  }
  box.className='body';
  box.append(top);
  const row=(name,cls,list)=>{box.append(el('h3','',name));const r=el('div',cls);r.append(...list);box.append(r)};
  const first=(k,cls)=>{const b=el('button',cls+(L[k]?'':' on'),'');b.append(el('i','as'),el('span','','As built'));b.onclick=()=>pick(k);return b};
  const dot=(k,id,[n,color])=>{const b=el('button','dot'+(L[k]==id?' on':''));b.style.setProperty('--c',color);b.title=n;b.setAttribute('aria-label',n);b.onclick=()=>pick(k,id);return b};
  const made=(k,P,id,color,wall)=>{const b=el('button','kind'+(L[k]==id?' on':''));b.append(chip(id,color,wall),el('span','',P[id][0]));b.onclick=()=>pick(k,id);return b};
  if(tab=='w'){
    row('Color','dots',[first('w','dot'),...Object.entries(WALLC).map(([id,q])=>dot('w',id,q))]);
    row('Made of','kinds',Object.keys(WALLP).map(id=>{
      const b=made('p',WALLP,id,WALLC[L.w||'shell'][1],1);
      if(id=='plain'){b.classList.toggle('on',!L.p);b.onclick=()=>pick('p')}
      return b
    }))
  }
  if(tab=='f'){
    row('Color','dots',[first('f','dot'),...Object.entries(FLOORC).map(([id,q])=>dot('f',id,q))]);
    row('Made of','kinds',[first('g','kind'),...Object.keys(FLOORP).map(id=>made('g',FLOORP,id,FLOORC[L.f||FLOORP[id][2]][1]))])
  }
  if(tab=='m')row('Lamplight','moods',[first('m','mood'),...Object.entries(MOODS).map(([id,q])=>{
    const b=el('button','mood'+(L.m==id?' on':'')),[r,g,bl]=q[1].map(v=>Math.round(255*Math.min(1,.12+v*.72)));
    b.style.setProperty('--c',`rgb(${r},${g},${bl})`);
    b.append(el('i'),el('span','',q[0]));
    b.onclick=()=>pick('m',id);
    return b
  })]);
  const end=el('div','end'),all=el('button','','Same in every room'),back=el('button','','As built'),done=el('button','go','Done');
  all.onclick=()=>everywhere(L);
  back.disabled=!m.look;
  back.onclick=()=>{whole(m,null);SOUND.play('switch');save();draw()};
  done.onclick=shut;
  end.append(all,back,done);
  box.append(end);
  box.dataset.tab=tab;
  box.scrollTop=at
}
// what this room has goes to all the others. One tap takes it back
function everywhere(L){
  const was=base.m.map(m=>[m,m.look]);
  for(const m of base.m)setLook(m,L);
  SOUND.place();
  save();
  draw();
  say(clean(L)?'Every room looks like this one now':'Every room is as it was built',()=>{
    for(const[m,l]of was)if(base.m.includes(m))setLook(m,l);
    save();
    if(open)draw()
  })
}
function show(){
  if(TECH.no('paint'))return say(TECH.no('paint'));
  here=roomIn();
  if(!here)return say('Go inside the room you want to change');
  D.menu=false;
  diveUI();
  closeCard();
  unlock();
  D.card={paint:1};
  open=true;
  draw()
}
function shut(){
  open=false;
  closeCard();
  lock()
}
/* its picture in the build list: two tins of paint, a brush, and a fan of colors. It is never placed itself */
ITEMS.paint={n:'Walls, floor and light',w:1.6,d:1.4,h:1,mk(k){
  const tin=(x,z,c)=>{
    k.cy(.24,.24,.46,x,.23,z,'#b9c4c7',0,36);
    for(const y of[.02,.44])k.to(.243,.014,x,y,z,'#dfe6e5');
    k.cy(.215,.215,.012,x,.452,z,c,0,32,0,0,0);
    k.cy(.242,.242,.2,x,.23,z,c,0,36);
    k.pipe([[x-.24,.4,z],[x-.2,.62,z+.05],[x+.2,.62,z+.05],[x+.24,.4,z]],.009,'#8d999d')
  };
  tin(-.42,-.12,WALLC.teal[1]);
  tin(.12,-.28,WALLC.coral[1]);
  ['shell','gold','clay','sage','sky','plum'].forEach((c,i)=>k.at(.5,.012+i*.007,.42,-.9+i*.3,()=>k.rb(.13,.006,.62,.03,0,0,-.3,WALLC[c][1])));
  k.at(-.1,.05,.36,1.15,()=>{
    k.rb(.17,.05,.2,.02,0,0,.2,'#e8d9b5',0,0,17);
    k.rb(.18,.05,.1,.02,0,0,.06,'#c2cbcd',0,0,2);
    k.cap(.026,.3,0,0,-.16,'#a8643a',0,PI/2)
  })
}};
COST.paint=[0,0,0];
TABS.decor.splice(1,0,'paint');
return{on,clean,step,show,shut,has,put:whole,everywhere,tone,WALLC,FLOORC,WALLP,FLOORP,MOODS,get open(){return open},get busy(){return todo.length},room:()=>here}
})();
