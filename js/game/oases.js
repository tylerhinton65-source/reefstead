/* ---------- Coral gardens in the far sea ----------
   Twelve kinds of garden, two for each region, used again and again from 150 metres out to the edge. No two look the same:
   each has its own turn, size, colours and planting. There is at most one in every BLOCK by BLOCK squares of wilds.js, so calm
   sea stays between them, and never on the flat ground that is kept for building. The corals are those of gardens.js.
   A garden grows and goes with its 40 m square, so only the few near you cost anything. Big stones are solid. */
const OASES={}; // tools shared with sands.js
{
  const K=WILDS.kit,{B,GEO,CELL}=K,S=Math.sin,C=Math.cos,TAU=Math.PI*2,BLOCK=4;
  const hs=(i,j,k)=>K.hs(i+500,j+500,k+7000);
  const learn=(id,g,mat,hi,o)=>{
    g.computeBoundingSphere();
    GEO[id]=g;
    B[id]={mat,...o};
    if(hi){
      hi.computeBoundingSphere();
      GEO[id+'+']=hi;
      B[id+'+']={mat,...o}
    }
  };
  for(const k in CORALKIT)learn('c_'+k,CORALKIT[k].g,CORALKIT[k].mat,coarse?null:CORALKIT[k].hi);
  // the clam (js/haul.js), with smoother shells near you
  const shellfish=hi=>{
    const k=new Kit;
    HAULKIT.clam(k,hi);
    return k.geo()
  };
  learn('clam',shellfish(false),mRock,coarse?null:shellfish(true),{});
  const stone=f=>{const k=new Kit;f(k);return weld(k.geo())},hew=(...a)=>CLIFFS.hew(...a),RK=CLIFFS.ROCK;
  // a tall leaning stone
  learn('c_spire',stone(k=>{
    k.add(hew(coarse?2:4,61,[.8,2.7,.75],15),'#ffffff',0,k.m(0,1.5,0,.07,0,.09),RK);
    k.add(hew(2,63,[.5,1.1,.5]),'#ffffff',0,k.m(.75,.35,.3,-.15,1,-.2),RK)
  }),mRock,null,{solid:.8});
  // a stone arch, wide enough to swim through
  learn('c_arch',stone(k=>{
    const path=new T.CatmullRomCurve3([[-4.1,-1.2,0],[-3.7,1.4,.2],[-2.2,3.7,.1],[.3,4.5,-.2],[2.6,3.5,-.1],[3.8,1.2,.2],[4.3,-1.2,.1]].map(p=>new T.Vector3(...p)));
    const g=new T.TubeGeometry(path,coarse?20:44,1,coarse?8:14),p=g.attributes.position,n=g.attributes.normal;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const q=noise(x*.9+y*.7,z*1.1+y*.5)*.9+noise(x*2.3+9,z*2.1+y*1.9)*.35+.12*Math.round(y*1.3)%2-.42+.45*ss(2.4,-.8,y);
      p.setXYZ(i,x+n.getX(i)*q,y+n.getY(i)*q*.8,z+n.getZ(i)*q)
    }
    g.computeVertexNormals();
    k.add(g,'#ffffff',0,null,RK)
  }),mRock,null,{});

  const ring=(k,n,r,s,o={})=>Array.from({length:n},(_,i)=>[k,S(i/n*TAU+.3)*r,C(i/n*TAU+.3)*r,s*(.72+.5*hs(i,n,3)),i*2.4,o]);
  // middle: stones and the big thing you see from afar [kind, x, z, size, turn], 1 is about a metre
  // plan: what grows round it [kind, how many, from, to (0 middle, 1 edge), size from, to, 1: in the colour that stands out]
  // c: sets of colours that go together, the last one of each stands out
  const PLOTS={
    sands:[
      {name:'stone ring',middle:ring('rock',7,6.2,1.7),
        plan:[['c_table',4,.72,1,.9,1.5],['anem',16,0,.42,1.3,2.4,1],['clam',4,0,.4,1.3,2],['c_rose',9,.35,1.05,.6,1.1],['c_bubble',7,.7,1.15,.9,1.6],['c_fan',5,.6,1,1,1.6,1],['sea5',6,.2,1.1,1,1.6]],
        c:[['#ff8a5c','#ffb35c','#ff6f8a','#c58bff'],['#ff9fb0','#ffd28a','#f2785c','#58c8d8']]},
      {name:'giant barrels',middle:[['barrel',-1.6,.4,4.6,0,{c:1}],['barrel',2.1,1.5,3.5,1,{c:1}],['barrel',.7,-2.5,2.8,2,{c:1}],['rock',4.4,-1.8,1.9,0],['rock',-4.6,-2,1.5,2]],
        plan:[['c_fan',8,.35,.95,1.1,1.9,1],['c_thicket',9,.45,1,.8,1.3],['c_bubble',6,.4,1.05,.9,1.6],['c_rose',8,.4,1,.6,1.1],['barrel',5,.5,1.05,.9,1.6],['anem',7,.4,1.1,1.1,1.8]],
        c:[['#d98a5c','#e8a35c','#c9705c','#8f7bf0'],['#b58cd8','#d97fa8','#e8b45c','#ffd24d']]}
    ],
    kelp:[
      {name:'arch in the kelp',middle:[['c_arch',0,0,1.25,0],['rock',3.6,4,1.6,1],['rock',-4,-3.8,1.3,2]],
        plan:[['c_fan',11,.25,.9,1,1.8,1],['c_rose',14,.3,1,.6,1.2],['c_stair',6,.4,1,.8,1.5],['star',9,.2,1,1,1.6],['c_stag',6,.7,1.1,.5,.9]],
        c:[['#58c79a','#a8d86a','#5fb6c9','#ff8a5c'],['#c9a0ff','#7f9bf0','#5fd0c0','#ffd24d']]},
      {name:'sponge chimneys',middle:[['c_tubes',0,0,3,0,{c:1}],['c_tubes',3.4,2,2.1,2,{c:1}],['c_tubes',-3,2.6,1.7,4,{c:1}],['slab',-2.5,-3.4,2,1],['rock',3.8,-2.6,1.6,3]],
        plan:[['c_tubes',7,.5,1,.7,1.3],['c_rose',11,.35,1,.6,1.15],['c_tree',6,.45,1,.9,1.6,1],['anem',9,.3,1,1.1,1.9],['c_stair',6,.45,1,.8,1.4]],
        c:[['#ffc24d','#ff9d5c','#e8604a','#8fe0c8'],['#6f8bf5','#5fc0e6','#8f7bf0','#ff8fb0']]}
    ],
    meadow:[
      {name:'the great brain',middle:[['c_brain',0,0,3.7,0,{c:1}],['c_brain',4.6,1.6,1.5,2,{c:1}],['rock',-4.4,2.6,1.5,1],['rock',-2.6,-4.2,1.2,3]],
        plan:[['c_tree',9,.4,1,.9,1.6,1],['anem',14,.38,1.1,1.1,2],['frill',9,.4,1,1,1.7],['c_rose',8,.45,1,.6,1.1],['c_toadstool',5,.5,1.05,.9,1.6]],
        c:[['#e8c05a','#ffb8c8','#ffffff','#ff7fa8'],['#8fc06a','#ffd98a','#d9b0ff','#ff9d5c']]},
      {name:'rose bed',middle:[['c_rose',0,0,2.7,0,{c:1}],...ring('c_rose',6,3.6,1.7,{c:1}),['rock',-6,-1.5,1.4,1]],
        plan:[['c_rose',15,.5,1,.6,1.3],['pen',11,.5,1.05,1,1.7,1],['c_toadstool',7,.6,1.1,.8,1.4],['clam',4,.5,1,1.1,1.8],['anem',7,.5,1.1,1,1.7]],
        c:[['#ff9fc0','#ffc59a','#ffe0a0','#b58cff'],['#c9a8ff','#ff9fd8','#9fc8ff','#ffd06b']]}
    ],
    ember:[
      {name:'basalt crown',middle:ring('basalt',9,5.6,1.35),
        plan:[['c_pillars',9,0,.42,.9,1.7,1],['c_fan',9,.62,1.05,1,1.8],['tubes',12,.1,1.1,1.6,2.8],['c_elkhorn',5,.6,1.05,1,1.7],['glowg',10,.1,1,1.1,1.8,1]],
        c:[['#e8463c','#ff7a3c','#c23a5c','#ffc24d'],['#ff5f4a','#e8387a','#ff9d4d','#ffe08a']]},
      {name:'fire fans',middle:[['c_spire',0,0,1.7,0],['c_spire',2.7,1.9,1.2,2],['c_spire',-2.4,2,1,4],['basalt',-2.8,-2.8,1.3,0],['rock',3.6,-2.8,1.5,1]],
        plan:[['c_fan',16,.3,1,1.3,2.6,1],['c_elkhorn',8,.4,1,.9,1.6],['c_table',4,.5,.9,.8,1.3],['tubes',10,.3,1.1,1.5,2.5],['frill',7,.35,1,1,1.6]],
        c:[['#7a3a58','#b0404a','#e0683c','#ff5436'],['#d8783c','#8a3f70','#e8a03c','#ff3f6a']]}
    ],
    deep:[
      {name:'ghost garden',middle:[['c_tree',0,0,3.4,0,{c:0}],['c_tree',3.2,2.2,2.3,2,{c:0}],['c_tree',-3,1.8,2,4,{c:0}],['rock',1.8,-3.4,1.7,0],['rock',-3.4,-2.8,1.4,2]],
        plan:[['c_tree',8,.35,1,1,1.8],['glowg',26,.1,1.1,1.5,2.8,1],['c_coil',7,.45,1,1,1.8],['star',8,.3,1,1.1,1.8],['c_rose',7,.4,1,.6,1.1]],
        c:[['#e8f2ff','#bcd8ff','#d8c8ff','#59f5e0'],['#ffe8f6','#d0c0ff','#c0e8ff','#c58cff']]},
      {name:'lantern grotto',middle:[['c_arch',0,0,1.1,0],['lumen',.4,3.4,1.9,0,{c:1}],['lumen',-3.6,-3.2,1.5,2,{c:1}],['lumen',4.6,-2.6,1.3,4,{c:1}]],
        plan:[['c_rose',14,.25,1,.7,1.3],['anem',12,.2,1,1.2,2.1,1],['glowg',18,.2,1.1,1.4,2.4,1],['c_coil',7,.4,1,1,1.7],['c_fan',6,.4,1,1,1.6]],
        c:[['#5f7bf5','#8f6bf0','#4fa8d8','#8affb0'],['#3fb0b8','#6f8ff5','#5f6bd8','#ff9ff0']]}
    ],
    mesa:[
      {name:'coral steps',middle:[['slab',0,0,3.3,0],['slab',.5,.4,2.3,1.2,{up:.5}],['slab',.2,.2,1.4,2.6,{up:.95}],['slab',-4.8,2.2,1.7,3],['slab',4.4,-3.2,1.6,4]],
        plan:[['c_table',9,.42,1,1,2],['frill',14,.35,1.1,1,1.9],['c_rose',7,.45,1,.6,1.1,1],['c_trumpet',7,.5,1.1,.9,1.5],['anem',7,.4,1.1,1,1.7,1]],
        c:[['#e0a35a','#ff8fa0','#c79be8','#7fd0c0'],['#ffb85c','#e8707f','#ffd98a','#8f9bf5']]},
      {name:'candy pillars',middle:[['c_pillars',0,0,3,0,{c:1}],['c_pillars',2.9,1.9,2.1,2,{c:0}],['c_pillars',-2.9,1.4,1.8,4,{c:0}],['slab',1.6,-3.6,1.9,1],['slab',-3.8,-2.6,1.5,2]],
        plan:[['c_pillars',9,.4,1,.8,1.5],['c_trumpet',7,.4,1,.9,1.5],['c_table',4,.55,.95,.9,1.5],['c_fan',7,.4,1,1,1.7,1],['anem',9,.35,1.1,1,1.8]],
        c:[['#ff8fc0','#ffb14d','#7fd0c0','#ff6f8f'],['#b98ad0','#ff9d8a','#ffd07a','#6fd8e8']]}
    ]
  };

  // the garden of block a,b, or null. Tries a few squares and takes the first that is level and free
  const spots=new Map,LEVEL={ember:9.5,deep:7.5,mesa:7};
  const spotOf=(a,b)=>{
    const key=a*1000+b;
    let v=spots.get(key);
    if(v!==undefined)return v;
    v=null;
    if(hs(a,b,1)<.8)for(let t=0;t<12&&!v;t++){
      const i=a*BLOCK+Math.floor(hs(a,b,10+t)*BLOCK),j=b*BLOCK+Math.floor(hs(a,b,20+t)*BLOCK);
      const x=(i+.5)*CELL+(hs(i,j,2)-.5)*8,z=(j+.5)*CELL+(hs(i,j,3)-.5)*8,q=Math.hypot(x,z),r=10.5+hs(i,j,4)*3;
      if(q<158||q>WILDS.EDGE-50||WILDS.pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.R+r))continue;
      if(Object.values(PLACES.list).some(p=>Math.hypot(p.at[0]-x,p.at[1]-z)<p.r+r+14))continue;
      if(WILDS.vents.some(p=>Math.hypot(p.x-x,p.z-z)<r+12)||NOOKKIT.near(x,z,r))continue;
      let lo=1e9,hi=-1e9,open=false;
      for(let k=0;k<13;k++){
        const w=k?r*(k%2?1:.55):0,X=x+S(k*TAU/12)*w,Z=z+C(k*TAU/12)*w,y=H(X,Z);
        lo=Math.min(lo,y);
        hi=Math.max(hi,y);
        if(WILDS.flatAt(X,Z)>.3)open=true
      }
      const id=WILDS.regionAt(x,z).id;
      if(open||hi-lo>(LEVEL[id]||5.5))continue;
      const L=PLOTS[id],n=hs(a,b,5)<.5?0:1,p=L[n];
      v={i,j,x,z,r,id,n,p,name:p.name,turn:hs(i,j,6)*TAU,c:p.c[hs(i,j,7)<.5?0:1],flip:hs(i,j,8)<.5?-1:1}
    }
    spots.set(key,v);
    return v
  };
  const at=(x,z)=>spotOf(Math.floor(x/CELL/BLOCK),Math.floor(z/CELL/BLOCK));
  // the garden at this spot (reach 1: its edge), for keeping other plants out
  WILDS.plot=(x,z,reach=1)=>{
    if(x*x+z*z<140*140)return null;
    const o=at(x,z);
    return o&&Math.hypot(x-o.x,z-o.z)<o.r*reach?o:null
  };
  // how much grass may grow here: none in a garden
  WILDS.bare=(x,z)=>{
    if(x*x+z*z<140*140)return 1;
    const o=at(x,z);
    return o?ss(o.r*.85,o.r*1.15,Math.hypot(x-o.x,z-o.z)+(noise(x*.35,z*.35)-.5)*3):1
  };
  Object.assign(OASES,{learn,stone,spotOf,plotAt:at,plant:(...a)=>plant(...a)});
  // the n nearest of each kind, for travelling in dev mode. get(a,b) gives the place of a block, kind(o) its kind
  const nearest=(size,get,kind,n)=>{
    const all=[],seen={},m=Math.ceil(WILDS.EDGE/CELL/size);
    for(let a=-m;a<m;a++)for(let b=-m;b<m;b++){
      const o=get(a,b);
      if(o)all.push(o)
    }
    all.sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
    return all.filter(o=>(seen[kind(o)]=(seen[kind(o)]||0)+1)<=n)
  };
  OASES.nearest=nearest;
  OASES.samples=n=>nearest(BLOCK,spotOf,o=>o.name,n);

  const tone=new T.Color,SMALL={s_dollar:1,s_conch:1,s_urchin:1,s_eel:1,anem:1,clam:1,sea5:1,s_pad:1,star:1,glowg:1,frill:1,tubes:1};
  // puts what is listed in G (kind: [{x,y,z,s,r,c,b,rx,rz}]) in the square c, with detailed models near you. No colour: that of the rock there
  const plant=(c,G,rn)=>{
    WILDS.settle(c,G);
    for(const kd in G){
      const a=G[kd],im=new T.InstancedMesh(K.geoOf(kd),K.matOf(kd),a.length);
      a.forEach((e,i)=>{
        if(e.c)tone.set(e.c);
        else{
          K.paint(e.x,e.y,e.z,.75,tone);
          tone.offsetHSL(0,0,(rn()-.5)*.06)
        }
        im.setColorAt(i,tone)
      });
      const big=!SMALL[kd]&&kd!='pen',L={im,a,kd,far:big?1e9:80,plot:1};
      const show=q=>{
        q.im.userData.kd=q.kd;
        K.place(q);
        q.im.computeBoundingSphere();
        q.im.receiveShadow=true;
        c.big.push(q);
        scene.add(q.im)
      };
      show(L);
      im.castShadow=big&&!coarse&&kd!='c_fan'&&kd!='c_stag';
      if(coarse)continue;
      const fine=kd=='lumen'?'lumenfine':GEO[kd+'+']&&kd+'+';
      if(!fine)continue;
      // the detailed model near you, in the same places and colours
      const near=new T.InstancedMesh(K.geoOf(fine),K.matOf(fine),a.length);
      near.instanceColor=im.instanceColor;
      L.near=fine=='lumenfine'?40:/^(sea5|s_pad|s_urchin|clam)$/.test(kd)?16:46; // small things only need their detail up close
      show({im:near,a,kd:fine,far:L.near,plot:1});
      near.castShadow=im.castShadow
    }
  };
  WILDS.dress=c=>{
    SANDLIFE(c);
    const o=spotOf(Math.floor(c.i/BLOCK),Math.floor(c.j/BLOCK));
    if(!o||o.i!=c.i||o.j!=c.j)return;
    let sd=0;
    const rn=()=>hs(c.i*7+sd++,c.j*5+3,40),G={},all=c.ore.map(q=>[q.x,q.z,1.4]);
    const hue=(k,v)=>'#'+tone.set(k).offsetHSL((rn()-.5)*.035,0,(rn()-.5)*.08*(v||1)).getHexString();
    const add=(kd,q)=>(G[kd]||=[]).push(q);
    const lean=(x,z)=>[(H(x,z+1)-H(x,z-1))/2,(H(x+1,z)-H(x-1,z))/2];
    const zoom=o.r/11.5;
    for(const[kd,dx,dz,s0,turn,q={}]of o.p.middle){
      const X=dx*o.flip*zoom,Z=dz*zoom,x=o.x+X*C(o.turn)+Z*S(o.turn),z=o.z+Z*C(o.turn)-X*S(o.turn);
      const s=s0*(.9+.2*rn()),rock=!q.c&&q.c!==0,sol=B[kd]?.solid;
      const up=q.up?q.up*s0*.55:0,y=H(x,z)-(rock&&!q.up?.18*s:.08*s)+up;
      const c0=rock?null:hue(o.c[q.c?3:0]);
      add(kd,{x,y,z,s,r:turn+o.turn,c:c0,b:s*1.1});
      if(kd=='c_arch'){
        for(const e of[-1,1])for(let h=0;h<2;h++){
          const w=(4.1-h*.4)*s*e,ax=x+C(turn+o.turn)*w,az=z-S(turn+o.turn)*w;
          c.rocks.push({o:{x:ax,y:y+h*2*s,z:az},q:1.35*s,h:1});
          if(!h)all.push([ax,az,1.7*s])
        }
        c.rocks.push({o:{x,y:y+4.5*s,z},q:1.2*s,h:1})
      }
      else{
        all.push([x,z,s*(kd=='slab'?1.2:kd=='c_brain'?1.15:kd=='barrel'?.5:.85)]);
        if(sol&&s*sol>.8)c.rocks.push({o:c.big&&G[kd].at(-1),q:s*sol,h:kd=='slab'?.5:kd=='basalt'?1.7:kd=='c_spire'?2.6:.85});
        if(kd=='c_brain'&&s>2)c.rocks.push({o:G[kd].at(-1),q:s*.95,h:.95})
      }
    }
    for(const[kd,n0,a,b,s0,s1,pop]of o.p.plan){
      const want=Math.round(n0*zoom*(coarse?.55:1));
      for(let t=0,n=0;t<want*8&&n<want;t++){
        const d=mix(a,b,Math.sqrt(rn()))*o.r,q=rn()*TAU,x=o.x+S(q)*d,z=o.z+C(q)*d,s=mix(s0,s1,rn()*rn());
        const room=s*(kd=='c_table'?1.15:SMALL[kd]?.22:kd=='c_fan'||kd=='c_stag'?.5:.7);
        if(all.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+room*.8))continue;
        const[gz,gx]=lean(x,z);
        if(Math.abs(gx)+Math.abs(gz)>1.4)continue;
        all.push([x,z,room]);
        n++;
        // small things lie along the slope, the big ones stand up
        const f=SMALL[kd]?.9:.35;
        const e={x,y:H(x,z)-.05*s,z,s,r:SMALL[kd]?0:rn()*TAU,b:s*.6,rx:gz*f,rz:-gx*f};
        e.c=hue(pop&&rn()<.75?o.c[3]:o.c[Math.floor(rn()*3)]);
        add(kd,e)
      }
    }
    plant(c,G,rn)
  }
}
