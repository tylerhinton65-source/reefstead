/* "Fill this room": picks furniture that suits the room, finds places for it, and pays for it like anything else you build.
   One global: FURNISH. A style is a list of steps in STYLES; each step puts down one group from SETS, or one piece.
   Doorways, stairs, whoever stands there and everything already in the room are kept clear, and every door
   and everything you use can always be walked to (`reach`). Nothing goes in front of a fridge, a stove or a locker (FRONT).
   You see the furniture standing in the room before you pay for it (`show`; Tyler, Jan 1 2027). */
const FURNISH=(()=>{
const IN=2.12,STEP=.25;
// the floor that stays free in front of things with doors and drawers, so you can open them and stand there
const FRONT={kfrid:.9,kstove:.8,ksink:.7,kdoors:.7,kcount:.7,kcorn:.6,kitchen:.9,locker:.75,maker:.8};
const WIDE=.34,SLIM=.25; // half the width of a path, and of a tight one
const POTS=['plantp','monst','snake','palm','fern','cactus'],PICS=['art','artw','artp','artc','artm'];
/* Groups stand against a wall. Each piece: [what, along the wall, out from the wall to its middle, quarter turns, height on the wall].
   The first version that fits is used, so the best ones come first. */
const run=L=>{ // kitchen pieces side by side, with cupboards above some of them
  const w=(L.length-1)*.75/2;
  return L.flatMap((t,i)=>{
    const up={kcount:'kwall',kdoors:'kwall',ksink:'kshel'}[t],a=[[t,i*.75-w,.375,0]];
    return up?[...a,[up,i*.75-w,0,0,1.9]]:a
  })
};
const bed=(t,x)=>[[t,0,ITEMS[t].d/2,0],['nights',x,.225,0]];
const watch=(seat,z,o=[])=>[['tv',0,.25,0],[z>3.2?'rug2':'rug',0,z>3.2?1.7:1.5,0],['coffee',0,z-1.25,0],[seat,0,z,2],...o];
const SETS={
  full:[bed('bunk',1.05),bed('bunk',-1.05),[['bunk',0,1.075,0]]],
  twin:[bed('twin',.82),bed('twin',-.82),[['twin',0,1.05,0]]],
  bunks:[[['bunks',0,1.075,0]]],
  kitchen:[
    run(['kfrid','kcount','ksink','kstove','kdoors']),run(['kdoors','kstove','ksink','kcount','kfrid']),
    run(['kfrid','ksink','kstove','kcount']),run(['kcount','kstove','ksink','kfrid']),
    run(['ksink','kstove','kcount']),run(['ksink','kstove'])
  ],
  living:[
    watch('sofa',2.95,[['armch',1.75,1.6,3]]),watch('sofa',2.95,[['armch',-1.75,1.6,1]]),
    watch('sofa',2.95),watch('sofa',3.74),watch('sofa',2.72),watch('sofa2',3.74),watch('sofa2',2.72)
  ],
  desk:[[['desk',0,.625,0]]]
};
// two armchairs around a coffee table, for the middle of a big room: [what, x, z, quarter turns]
const CHAT=[['rug2',0,0,0],['coffee',0,0,0],['armch',0,1.3,2],['armch',0,-1.3,0]];
/* Steps: ['group',name], ['wall',piece,wish], ['mid',piece], ['rug',piece], ['pot'], ['pic'].
   Wishes: corner, window. n is how many squares the room has */
const some=(n,s)=>Array.from({length:n},()=>s);
const extras=n=>[...some(n,['pot']),...some(n+1,['pic'])];
const STYLES={
  bed:{n:'Bedroom',f:n=>[
    ['group','full'],...(n>1?[['group','bunks'],['wall','locker']]:[]),...(n>2?[['group','twin'],['group','twin'],['chat'],['wall','shelf']]:[]),
    ['wall','lampf','corner'],...(n>2?[]:[['rug','rug2']]),...(n>1?[['wall','armch','corner']]:[]),...extras(n)]},
  cook:{n:'Kitchen',f:n=>[
    ['group','kitchen'],['mid','table'],...(n>1?[['mid','kisl']]:[]),...(n>2?[['mid','table']]:[]),['clock'],...extras(n)]},
  live:{n:'Living room',f:n=>[
    // without the plans for a television everybody sits round a table instead
    ...(TECH.no('tv')?[['wall','sofa'],['mid','coffee'],['wall','armch','corner']]:[['group','living']]),...(n>1?[['wall','shelf'],['wall','tank']]:[]),['wall','lampf','corner'],
    ...(n>2?[['wall','sofal','corner'],['chat'],['wall','shelf'],['wall','armch','corner'],['wall','lampf','corner']]:[]),...extras(n)]},
  dorm:{n:'Dorm',f:n=>[
    ...some(n*2,['group','bunks']),['wall','locker'],['wall','lampf','corner'],['rug','rug2'],...extras(n)]},
  study:{n:'Study',f:n=>[
    ['group','desk'],['wall','shelf'],...(n>1?[['group','desk'],['wall','shelf']]:[]),['wall','armch','corner'],['wall','lampf','corner'],
    ...(n>2?[['wall','sofa2'],['wall','shelf'],['chat']]:[['rug','rug2']]),['clock'],...extras(n)]},
  green:{n:'Garden',f:n=>[
    ...some(n>2?3:n,['wall','ftree','window']),['wall','armch','corner'],...some(n*2,['pot']),...(n>2?[['chat']]:[['mid','coffee'],['rug','rug2']]),...some(n,['pic'])]},
  home:{n:'Whole home',min:2,f:n=>[
    ['group','kitchen'],['group','full'],...(n>2?[['group','living'],['mid','table'],['group','desk'],['wall','shelf'],['wall','locker']]:[['mid','table'],['wall','sofa2']]),
    ['wall','lampf','corner'],['rug','rug2'],['clock'],...extras(n)]},
  gaps:{n:'Just plants and pictures',f:n=>[['wall','lampf','corner'],...some(n+1,['pot']),['clock'],...some(n+2,['pic']),['rug','rug2']]}
};

/* ---- what the room looks like ---- */
function survey(m,skip=[]){
  const R={m,used:new Set,y:m.y0+m.l*LV,cells:cellsOf(m),walls:[],box:[],flat:[],hung:[],go:[],front:[],pad:WIDE,lost:new Set};
  const zone=(x,z,hx,hz)=>R.box.push({x,z,hx,hz,h:3,soft:true}); // must stay empty, but you can walk there
  for(const[i,k]of R.cells){
    for(let d=0;d<4;d++){
      const e=edge(m,i,k,d);
      if(e=='open')continue;
      R.walls.push({i,k,d,e});
      if(e!='door'&&e!='hatch')continue;
      const x=i*CE,z=k*CE;
      zone(x+DX[d]*1.75,z+DZ[d]*1.75,DX[d]?.6:.85,DX[d]?.85:.6);
      R.go.push([x+DX[d]*1.6,z+DZ[d]*1.6])
    }
    for(const l of[m.l,m.l-1]){
      const q=linkAt(i,k,l,m.y0);
      if(!q)continue;
      if(q.t=='stairs')R.box.push({x:q.x,z:q.z,hx:1.45,hz:1.45,h:3,stair:1});
      else{zone(i*CE+DX[q.d]*1.5,k*CE+DZ[q.d]*1.5,.65,.65);R.go.push([i*CE+DX[q.d]*.9,k*CE+DZ[q.d]*.9])}
    }
  }
  for(const q of base.it){
    if(skip.includes(q)||q.out||q.link||cellAt(q.x,R.y+.5,q.z)?.m!=m||q.y<R.y-.3||q.y>R.y+3)continue;
    const d=ITEMS[q.t];
    if(d.wall)R.hung.push({x:q.x,z:q.z,y:q.y-R.y,w:d.w,h:d.h});
    else lay(R,boxOf(q.t,q.x,q.z,q.r))
  }
  for(const p of[D.dry?D.p:null,...COLONY.L.map(c=>c.p)])if(p&&cellAt(p.x,R.y+.5,p.z)?.m==m&&p.y>R.y&&p.y<R.y+3)zone(p.x,p.z,.42,.42);
  // what you can't get to now, because of how you built it yourself, is no reason to leave the room empty
  let miss=flood(R,[]);
  if(miss.length){R.pad=SLIM;miss=flood(R,[])}
  for(const g of miss)R.lost.add(g.k);
  return R
}
function lay(R,b){
  (ITEMS[b.t].flat?R.flat:R.box).push(b);
  const f=frontOf(b);
  if(f)R.front.push(f)
}
// the free floor in front of b
function frontOf(b){
  const f=FRONT[b.t];
  if(!f)return null;
  const s=Math.round(Math.sin(b.r)),c=Math.round(Math.cos(b.r)),w=ITEMS[b.t].w/2-.04,o=ITEMS[b.t].d/2+f/2;
  return{x:b.x+s*o,z:b.z+c*o,hx:c?w:f/2,hz:c?f/2:w}
}
const boxOf=(t,x,z,r)=>{
  const d=ITEMS[t],c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));
  return{t,x,z,r,hx:(c*d.w+s*d.d)/2,hz:(s*d.w+c*d.d)/2,h:d.h}
};
const hit=(a,b,g=0)=>Math.abs(a.x-b.x)<a.hx+b.hx+g-.015&&Math.abs(a.z-b.z)<a.hz+b.hz+g-.015;
// is this point inside the room, `pad` away from its walls?
function inside(R,x,z,pad){
  const i=Math.round(x/CE),k=Math.round(z/CE);
  if(!R.cells.some(c=>c[0]==i&&c[1]==k))return false;
  return R.walls.every(w=>w.i!=i||w.k!=k||(x-i*CE)*DX[w.d]+(z-k*CE)*DZ[w.d]<=2.2-pad)
}
const fitsIn=(R,b)=>[-1,0,1].every(u=>[-1,0,1].every(v=>inside(R,b.x+u*b.hx,b.z+v*b.hz,.07)));
function clear(R,b,g=0){
  if(!fitsIn(R,b))return false;
  if(ITEMS[b.t].flat)return!R.flat.some(o=>hit(b,o))&&!R.box.some(o=>o.stair&&hit(b,o));
  const f=frontOf(b);
  return!R.box.some(o=>hit(b,o,g))&&!R.front.some(o=>hit(b,o))&&!(f&&(!fitsIn(R,f)||R.box.some(o=>!o.soft&&hit(f,o))))
}
/* flood the floor from the first door: can you still get to every other door, and to everything you use? */
const reach=(R,add)=>flood(R,add).every(g=>R.lost.has(g.k));
// everything you can't get to: {p, a doorway} or {b, a piece}, with a name in k
function flood(R,add){
  const L=[...R.box.filter(o=>!o.soft&&!o.stair),...add.filter(b=>!ITEMS[b.t].flat)],go=R.go.map(p=>({p,k:p.join()}));
  for(const b of L)if(b.t&&(FRONT[b.t]||ITEMS[b.t].act||ITEMS[b.t].cook||ITEMS[b.t].grow))go.push({b,k:[b.t,b.x,b.z].join()});
  if(!go.length)return go;
  const can=new Map,at=(x,z)=>Math.round(x/STEP)+','+Math.round(z/STEP),
    free=(a,c)=>{
      const j=a+','+c;
      if(!can.has(j)){const x=a*STEP,z=c*STEP;can.set(j,inside(R,x,z,R.pad)&&!L.some(o=>Math.abs(x-o.x)<o.hx+R.pad&&Math.abs(z-o.z)<o.hz+R.pad))}
      return can.get(j)
    };
  const seen=new Set,p0=R.go[0]||[D.p.x,D.p.z],Q=[[Math.round(p0[0]/STEP),Math.round(p0[1]/STEP)]];
  seen.add(Q[0].join());
  while(Q.length){
    const[a,c]=Q.pop();
    for(let d=0;d<4;d++){
      const u=a+DX[d],v=c+DZ[d],j=u+','+v;
      if(!seen.has(j)&&free(u,v)){seen.add(j);Q.push([u,v])}
    }
  }
  return go.filter(g=>{
    if(g.p)return![-1,0,1].some(u=>[-1,0,1].some(v=>seen.has(at(g.p[0]+u*STEP,g.p[1]+v*STEP))));
    const b=g.b,f=frontOf(b);
    // right in front of it, or some spot beside it
    if(f)return![-.25,0,.25].some(u=>[-.25,0,.25].some(v=>seen.has(at(f.x+u,f.z+v))));
    for(let a=-1;a<1.01;a+=.25)for(const s of[-1,1])if(seen.has(at(b.x+a*b.hx,b.z+s*(b.hz+.4)))||seen.has(at(b.x+s*(b.hx+.4),b.z+a*b.hz)))return false;
    return true
  })
}

/* ---- choosing places ---- */
// every place along the walls for something w wide
function* along(R,w){
  for(const o of R.walls)for(let s=-IN+w/2;s<=IN-w/2+.001;s+=.125)yield{o,s:Math.min(s,IN-w/2)}
}
// a spot `out` from the wall and `x` along from s, turned r quarter turns from facing into the room
function spot(o,s,x,out,r){
  const a=o.d*PI/2+PI,c=Math.round(Math.cos(a)),n=Math.round(Math.sin(a)),X=o.i*CE+DX[o.d]*IN+DZ[o.d]*s,Z=o.k*CE+DZ[o.d]*IN-DX[o.d]*s;
  return[X+x*c+out*n,Z-x*n+out*c,(a+r*PI/2)%(PI*2)]
}
// pictures and cupboards need a bare solid wall, and nothing tall in front
function hangs(R,t,x,y,z,o){
  const d=ITEMS[t],i=Math.round(x/CE),k=Math.round(z/CE),w=R.walls.find(q=>q.i==i&&q.k==k&&q.d==o.d);
  if(!w||w.e!='solid'||Math.abs((x-i*CE)*DZ[o.d]-(z-k*CE)*DX[o.d])+d.w/2>IN)return false;
  const b=boxOf(t,x-DX[o.d]*.15,z-DZ[o.d]*.15,o.d*PI/2);
  return!R.box.some(q=>q.h>y-d.h/2-.04&&!q.soft&&hit(b,q))&&
    !R.hung.some(q=>Math.abs(q.x-x)+Math.abs(q.z-z)<(q.w+d.w)/2+(d.row?-.02:.25)&&Math.abs(q.y-y)<(q.h+d.h)/2+.1)
}
function planner(R,rnd){
  const out=[];
  const put=(t,x,z,r,y=0)=>{
    out.push({t,x,y:R.y+y,z,r});
    if(y)R.hung.push({x,z,y,w:ITEMS[t].w,h:ITEMS[t].h});else lay(R,boxOf(t,x,z,r))
  };
  const have=t=>base.it.some(q=>q.t==t&&cellAt(q.x,q.y+.5,q.z)?.m==R.m)||out.some(q=>q.t==t);
  const pick=L=>L[rnd()*L.length|0];
  // the best few places, tried in turn until one leaves the way clear
  const best=(L,use)=>{
    L.sort((a,b)=>b.v-a.v);
    let tries=0;
    for(const c of L){
      if(!reach(R,c.L)){if(++tries>24)return false;continue}
      use(c);
      return true
    }
    return false
  };
  const midX=R.cells.reduce((n,c)=>n+c[0],0)*CE/R.cells.length,midZ=R.cells.reduce((n,c)=>n+c[1],0)*CE/R.cells.length,
    off=b=>Math.hypot(b.x-midX,b.z-midZ);
  const doors=(x,z)=>R.go.length?Math.min(...R.go.map(g=>Math.hypot(g[0]-x,g[1]-z))):3;
  const wallScore=(o,s,w,h,wish)=>{
    const glass=o.e=='win'||o.e=='pano',edgeGap=IN-w/2-Math.abs(s),corner=edgeGap<.13&&inCorner(o,s);
    return rnd()*.9+(h>(o.e=='win'?.95:.3)&&glass?wish=='window'?1.5:h>1.1?-3:-1:0)+(o.e=='door'||o.e=='hatch'?-.6:0)+(corner?wish=='corner'?2.5:.7:wish=='corner'?-.5:0)
  };
  // windows: nothing tall in front of one, and tall things share a wall, so others stay free for a window later
  const glassy=(o,h)=>h>1.2&&(o.e=='win'||o.e=='pano'),middle=(o,s,w,h)=>h>1.2&&o.e=='solid'&&Math.abs(s)<w/2+.55,
    wallId=o=>[o.i,o.k,o.d].join(),shade=(o,s,w,h)=>middle(o,s,w,h)&&!R.used.has(wallId(o))?1.2:0,mark=(o,s,w,h)=>{if(middle(o,s,w,h))R.used.add(wallId(o))};
  const inCorner=(o,s)=>{const d=s>0?(o.d+1)%4:(o.d+3)%4;return R.walls.some(q=>q.i==o.i&&q.k==o.k&&q.d==d)};
  const step={
    group(name){
      if(name=='kitchen'&&base.it.some(q=>ITEMS[q.t].cook&&cellAt(q.x,q.y+.5,q.z)?.m==R.m))return;
      if(name=='living'&&have('tv'))return;
      for(const V of SETS[name]){
        const F=V.filter(p=>p[4]==null),w=Math.max(...F.filter(p=>p[2]<=ITEMS[p[0]].d/2+.01).map(p=>Math.abs(p[1])*2+ITEMS[p[0]].w)),L=[];
        for(const{o,s}of along(R,Math.min(w,IN*2))){
          const B=F.map(([t,x,z,r])=>boxOf(t,...spot(o,s,x,z,r)));
          if(!B.every(b=>clear(R,b)))continue;
          const tall=Math.max(...F.map(p=>ITEMS[p[0]].h));
          L.push({o,s,w,tall,L:B,v:-shade(o,s,w,tall)+wallScore(o,s,w,name=='kitchen'?1.5:1,'')+(name=='kitchen'&&o.e=='solid'?1:0)+(Math.abs(s)<.07?.4:0)})
        }
        // glass is the last resort, for what the room is there for
        const bare=L.filter(c=>!glassy(c.o,c.tall));
        if(best(bare.length?bare:name=='kitchen'||name=='bunks'||name=='living'?L:bare,c=>{
          mark(c.o,c.s,c.w,c.tall);
          c.L.forEach(b=>put(b.t,b.x,b.z,b.r));
          for(const[t,x,,,y]of V)if(y!=null){const[X,Z,r]=spot(c.o,c.s,x,-.01,0);if(hangs(R,t,X,y,Z,c.o))put(t,X,Z,r,y)}
        }))return
      }
    },
    wall(t,wish){
      const d=ITEMS[t],L=[];
      for(const{o,s}of along(R,d.w)){
        const b=boxOf(t,...spot(o,s,0,d.d/2,0));
        if(!glassy(o,d.h)&&clear(R,b,.06))L.push({o,s,L:[b],v:-shade(o,s,d.w,d.h)+wallScore(o,s,d.w,d.h,wish)-(doors(b.x,b.z)<1.6?.5:0)})
      }
      best(L,c=>{mark(c.o,c.s,d.w,d.h);put(t,c.L[0].x,c.L[0].z,c.L[0].r)})
    },
    mid(t){
      const L=[];
      for(const[i,k]of R.cells)for(let x=-2.5;x<2.5;x+=.25)for(let z=-2.5;z<2.5;z+=.25)for(const r of[0,1]){
        const b=boxOf(t,i*CE+x,k*CE+z,r*PI/2);
        if(!clear(R,b,.45))continue;
        const near=Math.min(1.1,...R.box.map(o=>Math.max(Math.abs(o.x-b.x)-o.hx-b.hx,Math.abs(o.z-b.z)-o.hz-b.hz))),
          cook=out.find(q=>ITEMS[q.t].cook);
        L.push({L:[b],v:near*2+rnd()*.4-off(b)*.1-(cook?Math.hypot(cook.x-b.x,cook.z-b.z)*.35:0)})
      }
      if(!L.length&&t=='table'&&!have('table'))return step.wall(t);
      best(L,c=>put(t,c.L[0].x,c.L[0].z,c.L[0].r))
    },
    chat(){
      const L=[];
      for(let x=-2;x<2.01;x+=.25)for(let z=-2;z<2.01;z+=.25)for(const r of[0,1]){
        const B=CHAT.map(([t,u,v,q])=>boxOf(t,midX+x+(r?v:u),midZ+z+(r?u:v),(q+r)%4*PI/2));
        if(B.every(b=>clear(R,b,ITEMS[b.t].flat?0:.5)))L.push({L:B,v:rnd()*.6-Math.hypot(x,z)})
      }
      best(L,c=>c.L.forEach(b=>put(b.t,b.x,b.z,b.r)))
    },
    rug(t){
      const L=[];
      for(const[i,k]of R.cells)for(let x=-2.5;x<2.5;x+=.25)for(let z=-2.5;z<2.5;z+=.25){
        const b=boxOf(t,i*CE+x,k*CE+z,0);
        // on open floor, a little of it may go under things
        if(clear(R,b))L.push({L:[b],v:rnd()*.3-off(b)*.12-R.box.reduce((n,o)=>n+(!o.soft&&hit(b,o)?Math.min(b.hx+o.hx-Math.abs(b.x-o.x),1)*Math.min(b.hz+o.hz-Math.abs(b.z-o.z),1):0),0)*2})
      }
      L.sort((a,b)=>b.v-a.v);
      if(L.length&&L[0].v>-1.9)put(t,L[0].L[0].x,L[0].L[0].z,0)
    },
    pot(){
      const open=POTS.filter(t=>!TECH.no(t)),fresh=open.filter(t=>!have(t));
      step.wall(pick(fresh.length?fresh:open),rnd()<.45?'window':'corner')
    },
    pic(){
      const open=PICS.filter(t=>!TECH.no(t)),fresh=open.filter(t=>!have(t));
      if(open.length)hang(pick(fresh.length?fresh:open),1.68)
    },
    clock(){if(!have('clock'))hang('clock',2)}
  };
  function hang(t,y){
    const d=ITEMS[t],L=[];
    for(const o of R.walls)for(let s=-1.25;s<1.26;s+=.25){
      const[x,z,r]=spot(o,s,0,-.01,0);
      if(!hangs(R,t,x,y,z,o))continue;
      // nicest in the middle above a bed, a couch or a desk, and not crowded together
      const under=R.box.find(b=>b.t&&/bunk$|twin|sofa|desk|armch|nights/.test(b.t)&&Math.hypot(b.x-x,b.z-z)<Math.min(b.hx,b.hz)+.25),
        gap=Math.min(3,...R.hung.map(q=>Math.hypot(q.x-x,q.z-z)));
      L.push({x,z,r,v:rnd()*.5+(under?2:0)+gap*.6+(Math.abs(s)<.01?.4:0)})
    }
    L.sort((a,b)=>b.v-a.v);
    if(L.length)put(t,L[0].x,L[0].z,L[0].r,y)
  }
  return{out,step}
}
/* a list of pieces for this room in this style. The same seed always gives the same room */
function plan(m,id,seed,skip){
  if(ROUND.fits(m))return ROUND.plan(m,id,seed,skip).filter(q=>!TECH.no(q.t));
  let s=seed*7919+13;
  const rnd=()=>(s=(s*16807)%2147483647)/2147483647,R=survey(m,skip),P=planner(R,rnd);
  rnd();
  for(const[k,...a]of STYLES[id].f(R.cells.length))P.step[k](...a);
  return P.out.filter(q=>!TECH.no(q.t)) // not what is still locked
}

/* ---- putting it down, and the cards ---- */
let busy=null,seed=1;
const canPay=t=>!G.story||G.dev||RK.every((k,i)=>G.res[k]>=COST[t][i])&&!HAUL.lack(t).length;
const sum=L=>RK.map((k,i)=>L.reduce((n,q)=>n+COST[q.t][i],0));
const words=L=>sum(L).map((n,i)=>[n,RK[i]]).filter(a=>a[0]).map(a=>a.join(' ')).join(', ');
/* the price under a button on the card, in the colors of the build list. What you are short of is red */
function tag(name,L){
  const b=[...$('card').querySelectorAll('button')].find(b=>b.textContent==name);
  if(!b||!G.story)return;
  const c=document.createElement('div');
  c.className='cost';
  sum(L).forEach((n,i)=>{
    if(!n)return;
    const e=document.createElement('span'),o=document.createElement('i');
    o.style.background=RCOL[RK[i]];
    e.append(o,n+' '+RK[i]);
    if(!G.dev&&G.res[RK[i]]<n)e.className='no';
    c.append(e)
  });
  if(!L.length)c.textContent='No space for it';
  b.append(c)
}
// can this room be filled? While it is still locked (TECH.no('auto')) the buttons for it stay away
const fits=m=>!!m&&!m.todo&&(/^room/.test(m.t)&&!PIECES[m.t].kit||ROUND.fits(m)); // rooms with a kit come furnished
const undo=L=>{for(const q of L)if(base.it.includes(q)){dropItem(q);refund(q.t)}};
// now: all at once. L: this list, the one you saw
function fill(m,id,now,L=plan(m,id,seed)){
  const done=[];
  let short=0;
  L=[...L];
  busy=done;
  const one=()=>{
    if(busy!=done||!base.m.includes(m))return;
    const p=L.shift();
    if(!p){
      busy=null;
      save();
      if(!now)told(done,short);
      return
    }
    if(!canPay(p.t))short++;
    else{
      pay(p.t,1);
      done.push(addItem({...p,out:0,crop:0,age:0}));
      if(!now)SOUND.place()
    }
    // one after the other: it looks nice, and never holds up the game
    if(now)one();else setTimeout(one,p&&short?0:70)
  };
  one();
  return{done,short}
}
function told(done,short){
  if(!done.length)return say('Not enough materials for this');
  say(`${done.length} pieces placed`+(short?`. Not enough materials for ${short} more`:''),()=>{undo(done);save()})
}

/* ---- the preview: the furniture stands in the room, and nothing is paid. What you can't pay for is only made of light ---- */
let seen=null;
function hide(){
  if(!seen)return;
  scene.remove(seen.g);
  seen=null;
  document.body.classList.remove('styling')
}
// what there is: [piece, how many of it, can you pay for all of them]
function counted(L,can){
  const n=new Map;
  L.forEach((q,i)=>{
    const k=ITEMS[q.t].n,o=n.get(k)||[q.t,0,true];
    o[1]++;
    o[2]=o[2]&&can[i];
    n.set(k,o)
  });
  return[...n.values()]
}
// how many of L you can pay for, in that order
function afford(L){
  const left=RK.map(k=>G.res[k]);
  return L.map(q=>{
    if(!G.story||G.dev)return true;
    const c=COST[q.t],ok=c.every((n,i)=>left[i]>=n)&&!HAUL.lack(q.t).length;
    if(ok)c.forEach((n,i)=>left[i]-=n);
    return ok
  })
}
/* The row of styles (Tyler, Jan 2 2027: "can we make this menu cooler? it deserves it"). No window in the way: portholes along the bottom, one for
   each style, and the room itself is the picture. Left and right arrow go through them, R is another look, Enter builds. How it looks: css/styler.css.
   o: n the name, L the pieces, note one more sentence, build and again what the buttons do,
   styles [[name, a piece for its picture, what choosing it does]] and at which of them this is */
let keys=null;
const pics=[]; // pictures still to be made, one at a time
function picture1(t){
  const i=new Image;
  i.alt='';
  if(thumb[t])i.src=thumb[t];
  else if(ITEMS[t]){
    if(!pics.length)setTimeout(next1,60);
    pics.push([i,t])
  }
  return i
}
function next1(){
  const q=pics.shift();
  if(!q)return;
  if(q[0].isConnected)try{q[0].src=thumb[q[1]]||(thumb[q[1]]=partThumb(q[1]))}catch(e){}
  if(pics.length)setTimeout(next1,q[0].isConnected?40:0)
}
const make=(t,c,...x)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...x);return e};
function show(o){
  hide();
  const L=o.L,can=afford(L),g=new T.Group,lack=can.filter(q=>!q).length,at=o.at;
  L.forEach((q,i)=>{
    const p=can[i]?itemG(q.t):ghostOf(q.t).clone();
    p.position.set(q.x,q.y,q.z);
    p.rotation.y=q.r;
    g.add(p)
  });
  scene.add(g);
  D.menu=false;
  diveUI();
  unlock();
  const kw=L.reduce((n,q)=>n+POWER.uses(q.t),0),beds=L.reduce((n,q)=>n+(ITEMS[q.t].beds||[]).length,0);
  let p=L.length?'Just a look, nothing is paid yet.':'There\'s no space left for more.';
  if(beds)p+=` Beds for ${beds}.`;
  if(G.story&&kw)p+=` Uses ${POWER.kw(kw)} kW.`;
  if(o.note&&L.length)p+=' '+o.note;
  if(lack)p+=lack==L.length?' There aren\'t enough materials for it yet.':` There isn't enough for the ${lack} see-through ${lack>1?'pieces':'piece'}.`;
  const end=()=>{hide();closeCard();lock()},some1=L.length>0&&lack<L.length,turn=d=>o.styles[(at+d+o.styles.length)%o.styles.length][2]();
  const build=()=>{
    // you would stand in the middle of it
    const q=D.dry&&L.find(q=>!ITEMS[q.t].flat&&!ITEMS[q.t].wall&&Math.abs(q.y-D.feet)<1&&inRect(q,D.p.x,D.p.z,.25));
    if(q)return say(`Step aside first: the ${ITEMS[q.t].n.toLowerCase()} goes where you stand`);
    end();
    o.build()
  };
  D.card={look:1};
  card(o.n,p,[
    ...(L.length?[['Build it',build,'go',!some1]]:[]),
    ...(o.again&&L.length?[['Another look',o.again]]:[]),
    ['Close',end]
  ]);
  const c=$('card'),[h,q,row]=c.children,B=[...row.children];
  c.classList.add('styler');
  if(L.length)tag('Build it',L);
  if(o.again&&L.length)B[B.length-2].dataset.key='R';
  B[B.length-1].dataset.key='Esc';
  const ports=make('div','styles',...o.styles.map(([n,t,f],i)=>{
    const b=make('button',i==at?'on':'',make('i','hole',picture1(t)),n);
    b.setAttribute('aria-pressed',i==at);
    b.onclick=f;
    return b
  }));
  if(o.styles.length>1)for(const d of[-1,1]){
    const b=make('button','step');
    b.setAttribute('aria-label',d<0?'The style before':'The next style');
    b.onclick=()=>turn(d);
    d<0?ports.prepend(b):ports.append(b)
  }
  const things=make('div','things',...counted(L,can).map(([t,n,ok],i)=>{
    const e=make('span',ok?'':'no',picture1(t),ITEMS[t].n);
    if(n>1)e.append(make('em','','×'+n));
    e.style.animationDelay=i*25+'ms';
    return e
  }));
  c.replaceChildren(ports,make('div','',h,q),things,row);
  document.body.classList.add('styling');
  document.body.style.setProperty('--styler',c.offsetHeight-44+'px');
  keys={ArrowLeft:()=>turn(-1),ArrowRight:()=>turn(1),KeyR:()=>o.again&&L.length&&o.again(),Enter:()=>some1&&build()};
  seen={g,card:D.card,L}
}
addEventListener('keydown',e=>{
  const f=seen&&D.card==seen.card&&!menuUp&&$('menu').hidden&&!/INPUT|TEXTAREA/.test(e.target.tagName)&&keys[e.code];
  if(!f)return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(!e.repeat)f()
},true);
// the piece on the porthole of each style
const FACE={bed:'bunk',cook:'kstove',live:'sofa',dorm:'bunks',study:'desk',green:'ftree',home:'kfrid',gaps:'monst'};
function preview(m,id){
  const L=plan(m,id,seed),ids=stylesFor(m);
  show({n:STYLES[id].n,L,at:ids.indexOf(id),styles:ids.map(k=>[STYLES[k].n,FACE[k],()=>preview(m,k)]),
    build:()=>fill(m,id,false,L),again:()=>{seed++;preview(m,id)}})
}
function stylesFor(m){
  const n=cellsOf(m).length,ids=Object.keys(STYLES).filter(id=>n>=(STYLES[id].min||1));
  if(PIECES[m.t].bare)ids.unshift(...ids.splice(ids.indexOf('dorm'),1)); // what it is for comes first
  return ids
}
// a new window with something tall in front of it: say so, or you wonder why it is dark
function hides(q,t){
  if(t!='win'&&t!='pano'||!ROUND.soft(q.m))return;
  const y=q.m.y0+q.m.l*LV,n=ROUND.slot(q.m,ROUND.angleOf(q.m,q.i,q.k,q.d)),
    o=base.it.find(o=>!o.out&&Math.abs(o.y-y)<1&&cellAt(o.x,o.y+.4,o.z)?.m==q.m&&ROUND.covers(q.m,o).includes(n));
  if(o)say(`The ${ITEMS[o.t].n.toLowerCase()} stands in front of this window. You can move it`)
}
function open(m){
  if(busy)return;
  if(TECH.no('auto'))return say(TECH.no('auto'));
  m=m||D.dry&&cellAt(D.p.x,D.p.y-.6,D.p.z)?.m;
  if(!m)return say('Go inside the room you want to fill');
  if(!fits(m))return say('This works in rooms, not in corridors or farms');
  seed=1+Math.floor(Math.random()*9999);
  preview(m,stylesFor(m)[0])
}

/* ---- with the builder in your hand: a word about it in an empty room, and F to open it in any room (Tyler, Jan 1 2027) ---- */
const tip=document.createElement('button');
tip.id='fillTip';
tip.className='metal small';
tip.hidden=true;
tip.onclick=()=>open();
document.body.append(tip);
let look=0,room=null,left=0;
const SHOW=15;
const here=()=>{const m=TOOLBAR.held=='build'&&D.on&&D.dry&&!D.in&&!D.sub&&!menuUp&&cellAt(D.p.x,D.p.y-.6,D.p.z)?.m;return fits(m)?m:null};
const bare=m=>base.it.filter(q=>!q.out&&!q.link&&!ITEMS[q.t].wall&&!ITEMS[q.t].flat&&cellAt(q.x,q.y+.5,q.z)?.m==m).length<3;
function step(dt){
  if(seen&&(D.card!=seen.card||$('card').hidden))hide();
  if((look+=dt)<.25)return;
  const m=here();
  if(m!=room){room=m;left=m&&bare(m)&&!TECH.no('auto')?SHOW:0}
  const quiet=busy||bp||hold||D.card||D.menu||D.sit||!$('card').hidden;
  if(left>0&&!quiet){left-=look;if(!bare(m))left=0}
  look=0;
  const show=left>0&&!quiet;
  if(tip.hidden==show){
    tip.hidden=!show;
    if(show)tip.innerHTML=(coarse?'':'<kbd>F</kbd>')+'<b>Fill this room</b><span>See it before you pay</span>'
  }
}
addEventListener('keydown',e=>{
  if(e.code!='KeyF'||e.repeat||e.ctrlKey||e.metaKey||/INPUT|TEXTAREA/.test(e.target.tagName)||bp||hold||D.card||D.menu||FILM.on||!here())return;
  e.preventDefault();
  open()
});
return{open,fill,show,hide,hides,preview,get seen(){return seen},tag,plan,fits,words,step,frontOf,boxOf,survey,flood,undo,STYLES,seed(n){seed=n}}
})();
