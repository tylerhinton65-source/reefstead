/* ---------- What lies and lives on the Long Sands ----------
   Open sand with things worth swimming to. Every 40 m square of sand is one of a few kinds of place (PATCH): a colony of garden
   eels, a shell bank, a field of sea pens, a small coral island, rope sponges, or nothing at all, so it stays calm.
   And in every WIDE by WIDE squares there can be one big find (FINDS): a whale's bones, the ribs of an old boat, spilled jars,
   columns from Atlantis or a coral tower. Only looks: nothing here can be taken. Nothing goes on the flat ground kept for building. */
const SANDLIFE=(()=>{
  const K=WILDS.kit,{CELL}=K,{learn,stone,spotOf,plant}=OASES,S=Math.sin,C=Math.cos,TAU=Math.PI*2,WIDE=3;
  const hs=(i,j,k)=>K.hs(i+900,j+900,k+9000);
  const q=new T.Color,W='#ffffff',RK=CLIFFS.ROCK;
  const tint=(c,f)=>q.set(c).multiplyScalar(f);

  /* ---- small things ---- */
  // sand dollar: a flat disc with a five-petal flower on it
  learn('s_dollar',stone(k=>{
    const g=new T.CylinderGeometry(.17,.2,.05,coarse?14:30,1),p=g.attributes.position;
    k.add(g,(x,y,z)=>{const r=Math.hypot(x,z)/.18;return tint(W,y>0?.78+.2*r:.6)},.03,k.m(0,.02,0,.1),10);
    for(let i=0;i<5;i++){const a=i/5*TAU;k.sp(.05,S(a)*.075,.048,C(a)*.075+.002,'#a8907a',0,.42,.2,1.05,8,0,a)}
    p.needsUpdate=true
  }),mRock,null,{});
  // conch: a spiral shell with knobs and a pink mouth
  const conch=n=>stone(k=>{
    const N=n?46:16,g=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:16},(_,i)=>{const t=i/15,a=t*TAU*3.2,r=.17*Math.pow(1-t,.9)+.004;return new T.Vector3(S(a)*r,.16+C(a)*r,.3*t-.1)})),N,1,n?10:6);
    const p=g.attributes.position,m=g.attributes.normal,sides=n?10:6;
    for(let i=0;i<p.count;i++){
      const t=Math.floor(i/(sides+1))/N,r=.135*Math.pow(1-t,1.05)*(1+(n?.22:.1)*Math.max(0,S(t*60)))+.006-1;
      p.setXYZ(i,p.getX(i)+m.getX(i)*r,p.getY(i)+m.getY(i)*r,p.getZ(i)+m.getZ(i)*r)
    }
    g.computeVertexNormals();
    k.add(g,(x,y,z)=>tint(W,.7+.3*S(z*70)),.03,null,10);
    k.sp(.1,.03,.12,-.19,'#ff9f8f',.08,.75,1.05,1.5,n?14:8)
  });
  learn('s_conch',conch(0),mRock,coarse?null:conch(1),{});
  // sea urchin: a dark ball of long thin spines
  const urchin=n=>stone(k=>{
    k.sp(.12,0,.1,0,'#6a5f78',0,1,.8,1,n?16:8);
    const N=n?110:36;
    for(let i=0;i<N;i++){
      const y=1-(i+.5)/N*1.35,r=Math.sqrt(1-y*y),a=i*2.4,d=new T.Vector3(S(a)*r,y,C(a)*r),l=.28+.16*hash(i,3);
      const m=new T.Matrix4().compose(d.clone().multiplyScalar(.1+l/2).add(new T.Vector3(0,.1,0)),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d),new T.Vector3(1,1,1));
      k.add(new T.ConeGeometry(n?.009:.016,l,n?5:3,1,true),(x,Y)=>tint(W,.55+.6*(Y/l+.5)),.04,m,0)
    }
  });
  learn('s_urchin',urchin(0),mRock,coarse?null:urchin(1),{});
  // starfish: the common one with five arms (its plain model is in places.js) and a fat cushion star.
  // No sun star with its eleven arms: it looked like two starfish on one spot (Tyler, Dec 28 2026)
  const star=(o,fine)=>stone(k=>PLACES.starfish(k,{...o,fine})),PAD={len:.3,wide:.17,tall:.15,curl:.01};
  learn('sea5',star({},false),mRock,coarse?null:star({},true),{});
  learn('s_pad',star(PAD,false),mRock,coarse?null:star(PAD,true),{});
  // tube anemone: a soft tube with a crown of long arms that hang over
  const tube=n=>{const k=new Kit;
    k.add(new T.CylinderGeometry(.075,.1,.55,n?12:7,1,true),(x,y)=>tint('#8f7f8f',.6+.6*(y+.3)),0,k.m(0,.2,0),12);
    for(const[N,L,w,up]of n?[[34,.8,.017,1],[24,.34,.012,2]]:[[14,.8,.03,1]])for(let i=0;i<N;i++){
      const a=i*2.4,l=L*(.75+.4*hash(i,up)),g=new T.PlaneGeometry(w*2,l,1,n?7:4),p=g.attributes.position;
      for(let j=0;j<p.count;j++){
        const t=p.getY(j)/l+.5,b=up==1?t*2.3:t*.7;
        p.setXYZ(j,p.getX(j)*(1-t*.7),l*(up==1?S(b)*.62:t),l*(up==1?(1-C(b))*.42:t*t*.3))
      }
      g.computeVertexNormals();
      k.add(g,(x,y,z)=>up==2?tint('#fff0c8',.9):tint(W,.55+.6*Math.min(1,z/l*1.7)),.12,k.m(S(a)*.055,.46,C(a)*.055,0,a),12)
    }
    return k.geo()};
  learn('s_tube',tube(0),null,coarse?null:tube(1),{sway:.35});
  // rope sponge: long soft arms, all from one foot
  const rope=n=>stone(k=>{
    for(let i=0;i<(n?9:6);i++){
      const a=i*2.4,l=.9+1.1*hash(i,5),r=.12+.3*hash(i,6),u=hash(i,7);
      const at=t=>[S(a+t*u)*(r*t+.04),l*t-.08,C(a+t*u)*(r*t+.04)+.1*S(t*7+i)*t];
      taper(k,[at(0),at(.3),at(.62),at(1)],.075,.055,n?12:4,n?9:5,(x,y)=>tint(W,.6+.32*y));
      if(n){const e=at(.5),b=a+1.5;taper(k,[e,[e[0]+S(b)*.14,e[1]+.2,e[2]+C(b)*.14],[e[0]+S(b)*.2,e[1]+.55,e[2]+C(b)*.2]],.055,.045,6,8,(x,y)=>tint(W,.6+.32*y))}
    }
  });
  learn('s_rope',rope(0),mRock,coarse?null:rope(1),{});
  learn('s_eel',CREATURES.eel(!coarse).geo(),mEel,null,{});

  /* ---- the big finds, each one model ---- */
  const BONE=(x,y,z)=>tint('#fff0d2',.72+.4*noise(x*2.3+y,z*2.3+y*2)+.16*Math.min(1,Math.max(0,y)));
  learn('s_whale',stone(k=>{
    // she lies along z, head to +z, half sunk at the tail
    const back=z=>[.35*S(z*.33),z>0?1.95-.02*z*z:Math.max(-.25,1.95-.045*z*z),z],n=coarse?1:2;
    for(let i=0;i<27;i++){
      const z=4.2-i*.46,[x,y]=back(z),r=.27-.007*i;
      if(i%9==7&&i>10)continue;
      k.add(new T.CylinderGeometry(r,r*.94,.33,6+4*n),BONE,.02,k.m(x,y,z,Math.PI/2,0,hash(i,3)*.2),0);
      if(i<21)k.add(new T.ConeGeometry(.085,.62-.012*i,5),BONE,.02,k.m(x,y+r+.2,z-.08,-.35,0,0,.6,1,1.5),0);
      if(i>3&&i<20)for(const s of[-1,1])k.add(new T.ConeGeometry(.07,.55-.012*i,5),BONE,.02,k.m(x+s*(r+.18),y,z,0,0,-s*1.5,1.4,1,.7),0)
    }
    for(let i=0;i<11;i++)for(const s of[-1,1]){
      const z=3.6-i*.52,[x,y]=back(z),w=1.75-Math.pow((i-4)/8,2)*1.1,cut=hash(i,s+4)<.2;
      const P=[[x+s*.2,y,z],[x+s*w*.62,y+.22,z-.12],[x+s*w,y*.62,z-.42],[x+s*w*.93,y*.2,z-.72],[x+s*w*.62,-.3,z-.9]];
      taper(k,cut?P.slice(0,3):P,.105,.05,(cut?5:9)*n,3+2*n,BONE,0)
    }
    // two ribs that fell on the sand
    taper(k,[[2.6,.05,1.4],[3.2,.16,.7],[3.3,.1,-.1],[3,.02,-.8]],.09,.05,6*n,5,BONE,0);
    taper(k,[[-2.7,.03,-1.2],[-3.3,.14,-1.8],[-3.2,.05,-2.7]],.08,.05,6*n,5,BONE,0);
    // the skull: a round back and two long beams that meet at the snout, and the lower jaws lying open
    const[hx,hy]=back(4.4);
    k.add(CLIFFS.hew(n+1,71,[.95,.72,.85],5),BONE,.02,k.m(hx,hy-.45,5.1),0);
    for(const s of[-1,1]){
      taper(k,[[hx+s*.55,hy-.35,5.3],[hx+s*.62,hy-.15,6.3],[hx+s*.42,hy-.55,7.8],[hx+s*.08,.35,9.3]],.3,.1,8*n,4+3*n,BONE,0);
      taper(k,[[hx+s*.95,.45,5],[hx+s*1.5,.3,6.2],[hx+s*1.3,.16,7.9],[hx+s*.35,.05,9.7]],.2,.12,8*n,4+3*n,BONE,0);
      k.sp(.24,hx+s*.98,hy-.5,5.35,'#6e6656',0,.5,.8,1,10)
    }
    k.sp(.2,hx,hy-.05,5.9,'#6e6656',0,.7,.5,1.5,10)
  }),mRock,null,{});

  const OLD=(x,y,z)=>{const g=.35+.75*noise(z*1.1+x*9,y*9)+.25*noise(x*2+z*3,y*2+5);return q.setRGB(.42*g+.05,.3*g+.05,.22*g+.045).lerp(MOSSY,Math.max(0,noise(x*1.3+3,z*1.3+y)-.55)*1.5)},MOSSY=new T.Color('#5f7f4c');
  learn('s_boat',stone(k=>{
    const n=coarse?1:2,half=z=>2.15*Math.pow(Math.max(0,1-Math.pow(Math.abs(z)/6.6,2.4)),.8)+.08,foot=z=>.02*z*z*(z>0?1.5:.9);
    taper(k,[[0,2.9,7.6],[0,1.6,7],[0,.35,5.6],[0,-.05,3],[0,-.1,-2],[0,.1,-5.5]],.17,.2,12*n,4+n*2,OLD,0);
    taper(k,[[0,.1,-5.5],[.1,1.2,-6],[.05,1.9,-6.1]],.2,.14,4*n,6,OLD,0);
    for(let i=0;i<12;i++){
      const z=5.6-i*.98,w=half(z),y=foot(z);
      for(const s of[-1,1]){
        const h=(s>0?.5+.5*hash(i,2):.75+.25*hash(i,5))*(1.9+.05*z),P=[[0,y,z],[s*w*.6,y+.08+.1*h,z],[s*w*.96,y+.42*h+.1,z],[s*w*1.06,y+h,z]];
        taper(k,P,.12,.075,6*n,4+n,OLD,0)
      }
    }
    // planks that still hold, on one side
    for(let j=0;j<6;j++){
      const z0=4.9-hash(j,7)*2.2,z1=z0-2.5-hash(j,8)*4,t=.18+j*.135;
      const m=(coarse?5:14),g=new T.BoxGeometry(.24,.055,1,1,1,m),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const z=mix(z1,z0,p.getZ(i)+.5),w=half(z),y=foot(z),a=t*1.45,u=p.getX(i),v=p.getY(i);
        const X=w*(.35+.72*S(a))+.13+v,Y=y+(1-C(a))*2.05*(.95+.02*z)+.1+u;
        p.setXYZ(i,-X,Y,z)
      }
      g.computeVertexNormals();
      k.add(g,OLD,0,null,0)
    }
    // the mast, broken and lying across, and some loose boards
    taper(k,[[1.2,2.2,.3],[2.6,1.35,-.4],[4.4,.35,-1.3],[6.2,.02,-2.1]],.17,.12,8*n,6+n*2,OLD,0);
    for(let i=0;i<7;i++)k.bx(.24,.05,1.4+hash(i,1),S(i*2.4)*(1.4+i*.5),.05+.05*hash(i,2),C(i*2.4)*(2+i*.5),'#6b5744',0,i*1.9,.08*S(i),.1*C(i*3),0);
    // the anchor, off the bow
    k.at(-2.4,.16,7.4,.7,()=>{
      const I='#6f5d55';
      k.cy(.07,.09,1.9,0,.08,0,I,0,8,Math.PI/2);
      k.to(.62,.085,0,.1,.35,I,0,Math.PI/2,0,Math.PI,coarse?12:26);
      k.to(.15,.035,0,.1,-1.08,I,0,Math.PI/2,0,TAU,16);
      k.cy(.05,.05,.95,0,.1,-.82,I,0,8,0,0,Math.PI/2);
      for(const s of[-1,1])k.add(new T.ConeGeometry(.15,.32,4),I,0,k.m(s*.62,.12,.3,-.5,0,s*.3,1,1,.4),0)
    })
  }),mRock,null,{});

  const jar=(k,x,y,z,rx,ry,rz,s,c,broke)=>{
    const m=k.m(x,y,z,rx,ry,rz,s,s,s),P=[[.05,-.95],[.1,-.82],[.24,-.5],[.36,-.1],[.38,.18],[.3,.42],[.13,.58],[.1,.86],[.15,.93],[.12,.95],[.075,.86],[.1,.58]];
    const g=new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),coarse?12:26,0,broke?4.1:TAU);
    k.add(g,(X,Y,Z)=>q.set(c).multiplyScalar(.62+.34*noise(X*6+x*9,Y*6+Z*3)+(Math.abs(Y-.12)<.05||Math.abs(Y+.02)<.02?-.3:0)),.02,m,0);
    for(const e of[-1,1]){
      const h=new T.TorusGeometry(.19,.032,6,coarse?6:12,Math.PI*1.05);
      k.add(h,c,.02,m.clone().multiply(k.m(e*.13,.58,0,0,0,e>0?-1.57:1.57,1.35,.95,1)),0)
    }
  };
  learn('s_jars',stone(k=>{
    const RED='#c4754c',TAN='#d3a06a';
    jar(k,0,.5,0,.35,0,.3,1.25,RED);
    jar(k,1.3,.28,.6,1.45,.8,0,1.15,TAN);
    jar(k,-1.1,.26,.9,1.6,-1.1,.1,1.1,RED,1);
    jar(k,.5,.25,1.8,1.5,2.4,0,1.05,RED);
    jar(k,-1.7,.62,-.8,-.25,1,.4,1.15,TAN);
    jar(k,1.9,.45,-1.1,.6,2,-.5,1.2,RED,1);
    jar(k,-.4,.2,-2.1,1.45,.4,0,1,TAN);
    jar(k,3.2,.2,.9,1.5,-.6,.1,.95,RED);
    jar(k,-3,.15,1.2,1.7,2.2,0,1,TAN);
    // shards
    for(let i=0;i<14;i++){
      const a=i*2.4,r=1+i*.22,g=new T.SphereGeometry(.3,5,3,0,.9,1.1,.7);
      k.add(g,i%2?RED:TAN,.02,k.m(S(a)*r,.0,C(a)*r,hash(i,1)*2-1,a,hash(i,2)*2-1),0)
    }
  }),null,null,{}); // clay stands still. No material of its own: the shared one that shows both sides, for the broken ones

  // columns from Atlantis: pale fluted stone, old gold, and a line of light that still works
  const PALE=(x,y,z)=>tint('#fff6e4',.72+.42*noise(x*1.7+y*2.1,z*1.7+y)-.16*Math.max(0,noise(x*5,z*5+y*3)-.5)),GOLD='#d2a552';
  const flute=(k,m,r,h,jag)=>{
    const n=coarse?20:60,g=new T.CylinderGeometry(r*.92,r,h,n,jag?3:1),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=Math.hypot(x,z);
      if(d<.01){if(jag&&y>0)p.setY(i,y-.25);continue}
      const a=Math.atan2(x,z),f=1-.07*Math.pow(Math.abs(C(a*10)),3)*(coarse?0:1);
      p.setXYZ(i,x*f,y-(jag&&y>h*.45?.55*noise(a*1.9+7,h)+.2*noise(a*6+9,h):0),z*f)
    }
    g.computeVertexNormals();
    k.add(g,PALE,.02,m,0)
  };
  learn('s_columns',stone(k=>{
    k.at(0,0,0,.06,()=>{
      k.add(new T.BoxGeometry(7.6,.7,3.2,8,1,4),PALE,.02,k.m(0,.02,0,.03,0,-.05),0);
      k.add(new T.BoxGeometry(6.8,.45,2.5,8,1,4),PALE,.02,k.m(-.1,.55,0,.03,0,-.05),0);
      // the light in the step: broken in the middle
      for(const[x,w]of[[-2.3,2.5],[2.35,1.7]])k.add(new T.BoxGeometry(w,.055,.03),'#7ff5e4',.85,k.m(x,.62-x*.05,1.27,.03,0,-.05),5)
    });
    const post=(x,y,z,h,jag)=>{
      k.cy(.62,.68,.2,x,y+.1,z,'#f2e8d2',.02,coarse?14:30);
      k.to(.55,.09,x,y+.25,z,GOLD,.06,Math.PI/2,0,TAU,coarse?14:30);
      flute(k,k.m(x,y+.3+h/2,z),.5,h,jag)
    };
    post(-2.6,.85,0,4.1,0);
    post(0,.75,0,2.5,1);
    post(2.6,.62,0,1.1,1);
    // the head of the one that still stands
    k.to(.5,.08,-2.6,5.22,0,GOLD,.06,Math.PI/2,0,TAU,coarse?14:30);
    k.cy(.82,.5,.34,-2.6,5.42,0,'#fff3df',.02,coarse?14:30);
    k.bx(1.75,.26,1.75,-2.6,5.72,0,'#fff3df',.02,.05,0,0,0);
    // drums that rolled away, and a beam with a golden wave on it
    for(const[x,z,a,h]of[[3.9,2.6,.5,1.5],[2.2,3.6,1.3,1.2],[5.2,.8,2.3,1.3],[-1,3.3,.9,1.4]])flute(k,k.m(x,.34,z,Math.PI/2,a,0),.48,h,0);
    k.at(-4.6,.45,1.9,.75,()=>{
      k.add(new T.BoxGeometry(1,.95,3.9,2,2,8),PALE,.02,k.m(0,0,0,.16,0,.2),0);
      for(let i=0;i<7;i++)k.add(new T.TorusGeometry(.16,.035,5,coarse?6:14,4.2),GOLD,.06,k.m(.53,.12-.075*(i-3),-1.45+i*.48,0,Math.PI/2,.2),0)
    })
  }),mRock,null,{});

  // a coral tower: a knobbly rock pillar. rad: how thick it is at height y in direction a. The corals that cover it are placed with this too
  const TALL=8.4,rad=(a,y)=>{
    const t=y/TALL,x=S(a),z=C(a);
    return(2.5-1.15*t+.55*S(t*8.5+.8)*(1-t*.4)+.75*(noise(x*1.6+5+y*.35,z*1.6+y*.5)-.5)+.4*(noise(x*4+y*1.3,z*4+9)-.5))*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,t-.72)/.28,2.4)))
  };
  learn('s_tower',stone(k=>{
    const g=new T.CylinderGeometry(1,1,TALL+1.2,coarse?18:44,coarse?16:40,true),p=g.attributes.position;
    for(let i=0;i<p.count;i++){
      const y=p.getY(i)+(TALL+1.2)/2-1.2,a=Math.atan2(p.getX(i),p.getZ(i)),r=rad(a,Math.min(TALL,Math.max(0,y)))+(y<0?-y*.3:0);
      p.setXYZ(i,S(a)*r,y,C(a)*r)
    }
    g.computeVertexNormals();
    k.add(g,W,0,null,RK)
  }),mRock,null,{});

  /* ---- where they go ---- */
  // kind, solid balls [x, y, z, radius], how wide, corals that settled around it
  const FINDS=[
    {kd:'s_whale',s:1.1,r:9,balls:[[0,1,5.6,1.2],[0,.6,7.6,.8],[0,2,2,.5],[0,2,0,.5],[0,1.4,-3,.4]],grow:['c_stag','star','c_fan','s_urchin'],n:16},
    {kd:'s_boat',s:1.15,r:8.5,balls:[[0,0,0,.7],[0,.8,6.4,.6],[-2.1,1,1,.6],[-2,1,3,.5],[-2.1,1,-1.5,.6],[-1.7,1,-3.7,.5],[2,.9,1,.4],[2,.9,-2,.4]],grow:['c_rose','anem','c_fan','c_stag','c_tubes'],n:22},
    {kd:'s_jars',s:1.2,r:5,balls:[[0,.4,0,.6]],grow:['anem','c_rose','s_conch','star','c_brain'],n:18},
    {kd:'s_columns',s:1.15,r:7,balls:[[-2.6,1.5,0,.8],[-2.6,3,0,.75],[-2.6,4.6,0,.9],[0,1.5,0,.8],[0,2.7,0,.7],[2.6,1,0,.8],[-1.3,.3,0,1.1],[1.3,.3,0,1.1],[-4.6,.4,1.9,1]],grow:['c_fan','c_brain','anem','c_stag','c_tubes'],n:20},
    {kd:'s_tower',s:1,r:7,balls:[[0,.8,0,2.6],[0,3,0,2.2],[0,5,0,1.9],[0,7,0,1.4]],grow:['c_table','c_rose','anem','c_fan','c_thicket','c_brain'],n:20,tower:1}
  ];
  // how often each comes up. Whale bones are rare: Old Grandfather is the place to see those
  const OFTEN=[0,1,1,1,2,2,2,3,3,3,4,4,4,4];
  const HUES=[['#ff8a5c','#ffb35c','#ff6f8a','#c58bff'],['#ffd28a','#f2785c','#ff9fb0','#58c8d8'],['#d9a0ff','#ff8fb8','#ffc070','#6fd0c0']];
  const free=(x,z,r)=>{
    if(x*x+z*z<175*175||Math.hypot(x,z)>WILDS.EDGE-45||WILDS.pads.some(p=>Math.hypot(p.x-x,p.z-z)<p.R+r))return false;
    if(Object.values(PLACES.list).some(p=>Math.hypot(p.at[0]-x,p.at[1]-z)<p.r+r+12))return false;
    for(let i=0;i<7;i++){
      const a=i*TAU/6,w=i<6?r:0;
      if(WILDS.flatAt(x+S(a)*w,z+C(a)*w)>.3)return false
    }
    return true
  };
  const memo=new Map;
  // the big find of block a,b, or null
  const findOf=(a,b)=>{
    const key=a*1000+b;
    let v=memo.get(key);
    if(v!==undefined)return v;
    v=null;
    if(hs(a,b,1)<.85)for(let t=0;t<9&&!v;t++){
      const i=a*WIDE+t%3,j=b*WIDE+Math.floor(t/3),x=(i+.5)*CELL+(hs(i,j,2)-.5)*12,z=(j+.5)*CELL+(hs(i,j,3)-.5)*12;
      if(hs(i,j,4)<.35||WILDS.sandy(x,z)<.6)continue;
      const o=spotOf(Math.floor(i/4),Math.floor(j/4));
      if(o&&Math.hypot(o.x-x,o.z-z)<34)continue;
      if(!free(x,z,8))continue;
      const f=FINDS[OFTEN[Math.floor(hs(a,b,5)*OFTEN.length)]],y=H(x,z);
      let d=0;
      for(let k=0;k<8;k++)d=Math.max(d,Math.abs(H(x+S(k*TAU/8)*f.r*.8,z+C(k*TAU/8)*f.r*.8)-y));
      if(d>1.7)continue;
      v={i,j,x,z,r:f.r*.7,f,turn:hs(i,j,6)*TAU,c:HUES[Math.floor(hs(i,j,7)*3)]}
    }
    memo.set(key,v);
    return v
  };

  // what a square of sand can be: how likely, then [kind, how many, from, to (metres from its middle), size from, to, colours]
  const SHELLY=['#f2dcc0','#e8b89a','#fff0dc','#d9a58c'],STARRY=['#ff9552','#f2675e','#ffb23c','#dc74bd','#9d90f2','#f5bd96'],SPINY=['#8f7bb8','#5f5a78','#c0506a','#4a4560'],PATCH=[
    {p:.22,eels:3,L:[['s_dollar',7,2,16,.8,1.5,SHELLY]]},
    {p:.16,L:[['s_dollar',12,0,11,.8,1.6,SHELLY],['s_urchin',5,1,12,.9,1.5,SPINY],['s_conch',9,0,12,.8,1.7,SHELLY],['clam',4,1,11,.9,1.6,['#e6d6b4','#d9b0c8']],['sea5',11,0,14,.9,1.7,STARRY],['s_pad',3,0,13,.9,1.5,STARRY]]},
    {p:.18,L:[['pen',15,0,15,1,1.9,['#ff9d6c','#ffd06b','#ff8fb0']],['s_tube',13,0,14,1,1.8,['#c78bff','#7fd0e6','#ff9fc0','#ffd98a']],['s_dollar',5,2,15,.8,1.4,SHELLY],['s_urchin',5,2,14,.9,1.5,SPINY],['sea5',6,2,15,.9,1.5,STARRY]]},
    {p:.2,rock:3,L:[['c_brain',3,1.5,5,.5,1],['c_rose',6,1.5,6,.5,1],['c_stag',4,2,6.5,.5,.9],['c_fan',3,1.5,5,.9,1.5],['anem',6,1.5,7,.9,1.6],['s_urchin',8,2,8,.9,1.5,SPINY],['sea5',6,2,10,.9,1.5,STARRY],['s_pad',2,2,9,.9,1.4,STARRY]]},
    {p:.12,rock:2,L:[['s_rope',11,1.5,10,1,2,['#ff7a3c','#ffc24d','#e8506a']],['s_urchin',12,1,11,.9,1.6,SPINY],['sea5',8,2,12,.9,1.6,STARRY]]}
  ];
  const lay=(x,z,o)=>({x,z,y:H(x,z)-.03*o.s,rx:(H(x,z+.6)-H(x,z-.6))/1.2*o.f,rz:-(H(x+.6,z)-H(x-.6,z))/1.2*o.f,s:o.s,r:o.r,b:o.s*.5,c:o.c});

  OASES.findOf=findOf;
  OASES.finds=n=>OASES.nearest(WIDE,findOf,o=>o.f.kd,n);
  return c=>{
    if(Math.hypot(c.x,c.z)<150||WILDS.sandy(c.x,c.z)<.5)return;
    const g=spotOf(Math.floor(c.i/4),Math.floor(c.j/4));
    if(g&&g.i==c.i&&g.j==c.j)return;
    let sd=0;
    const rn=()=>hs(c.i*7+sd++,c.j*5+3,40),G={},all=c.ore.map(o=>[o.x,o.z,1.3]),add=(kd,e)=>(G[kd]||=[]).push(e);
    const pick=L=>'#'+q.set(L[Math.floor(rn()*L.length)]).offsetHSL((rn()-.5)*.03,0,(rn()-.5)*.08).getHexString();
    const FLAT={s_dollar:1,s_conch:1,sea5:1,s_pad:1,clam:1,s_urchin:1};
    const grow=(kd,x,z,s,col)=>{
      const room=s*(FLAT[kd]?.25:kd=='anem'||kd=='star'||kd=='s_tube'?.3:kd=='c_table'?1.1:.6);
      if(all.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+room)||WILDS.flatAt(x,z)>.3||WILDS.plot(x,z,0))return false;
      all.push([x,z,room]);
      add(kd,lay(x,z,{s,f:FLAT[kd]?1:.4,r:FLAT[kd]&&Math.abs(H(x+.6,z)-H(x-.6,z))+Math.abs(H(x,z+.6)-H(x,z-.6))>.15?0:rn()*TAU,c:col}));
      return true
    };
    const find=findOf(Math.floor(c.i/WIDE),Math.floor(c.j/WIDE));
    if(find&&find.i==c.i&&find.j==c.j){
      const{x,z,f,turn}=find,s=f.s,y=H(x,z),st=S(turn),ct=C(turn),tx=(H(x,z+3)-H(x,z-3))/6,tz=-(H(x+3,z)-H(x-3,z))/6;
      const out=(a,b)=>[x+(a*ct+b*st)*s,z+(b*ct-a*st)*s];
      // tilting happens before turning in place(), so only the round ones may lean with the slope
      add(f.kd,{x,y:y-.05,z,s,r:turn,b:4,rx:0,rz:0,c:f.tower?null:W});
      for(const[a,h,b,r]of f.balls){
        const[X,Z]=out(a,b);
        c.rocks.push({o:{x:X,y:y+h*s,z:Z},q:r*s,h:1});
        all.push([X,Z,r*s*(h<1.2?1:.3)])
      }
      if(f.tower)for(let i=0;i<(coarse?22:46);i++){
        // corals all over the tower, each standing out from the rock. up: the way they point
        const a=i*.5698*TAU+rn()*.4,h=.45+(TALL-.9)*((i*.7549+rn()*.05)%1),r=rad(a,h),e=.25;
        const n=new T.Vector3(S(a),0,C(a)).multiplyScalar(1);
        n.y=Math.max(-.2,-(rad(a,Math.min(TALL,h+e))-rad(a,Math.max(0,h-e)))/(2*e))+.45;
        n.normalize();
        const kd=['c_rose','c_rose','c_fan','c_stag','anem','c_brain','c_tubes','c_table','c_pillars'][Math.floor(rn()*9)];
        const A=a+turn,N=new T.Vector3(S(A)*Math.hypot(n.x,n.z),n.y,C(A)*Math.hypot(n.x,n.z)),k=(kd=='c_table'?.8:kd=='anem'?1.15:kd=='c_tubes'?.5:.7)*(.7+.6*rn())*(1.15-.045*h);
        add(kd,{x:x+S(A)*(r-.08),y:y-.05+h,z:z+C(A)*(r-.08),s:k,r:0,b:3,rx:Math.atan2(N.z,N.y),rz:-Math.asin(N.x),c:pick(rn()<.25?[find.c[3]]:find.c)})
      }
      for(let i=0,n=0;i<f.n*6&&n<f.n;i++){
        const a=rn()*TAU,d=f.r*s*(.35+.85*Math.sqrt(rn())),kd=f.grow[Math.floor(rn()*f.grow.length)];
        if(grow(kd,x+S(a)*d,z+C(a)*d,kd=='anem'||kd=='star'||kd=='s_conch'||kd=='s_urchin'?1+.8*rn():kd=='c_table'?.9+.6*rn():.5+.6*rn(),pick(rn()<.3?[find.c[3]]:find.c)))n++
      }
    }
    else{
      let t=hs(c.i,c.j,30),P=null;
      for(const p of PATCH){
        if(!P&&t<p.p)P=p;
        t-=p.p
      }
      if(!P)return;
      const x0=c.x+(rn()-.5)*10,z0=c.z+(rn()-.5)*10,few=coarse?.55:1;
      if(!free(x0,z0,3))return;
      for(let i=0;i<(P.rock||0);i++){
        const a=i*2.3+rn(),d=i?1.6+rn():0,s=(i?.7:1.3)+rn()*.8,x=x0+S(a)*d,z=z0+C(a)*d,e={x,y:H(x,z)-.2*s,z,s,r:rn()*TAU,b:s*1.1,c:null};
        add('rock',e);
        all.push([x,z,s*.85]);
        c.rocks.push({o:e,q:s*.92,h:.85})
      }
      for(let i=0;i<(P.eels||0);i++){
        const a=i*2.1+rn(),d=i?5+rn()*6:0,n=(14+rn()*14)*few;
        for(let k=0;k<n;k++){
          const b=rn()*TAU,w=Math.sqrt(rn())*2.8,x=x0+S(a)*d+S(b)*w,z=z0+C(a)*d+C(b)*w;
          if(all.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+.1)||WILDS.flatAt(x,z)>.3)continue;
          all.push([x,z,.12]);
          add('s_eel',{x,y:H(x,z)-.03,z,s:1.1+rn()*.8,r:(rn()-.5)*.7,b:.3,c:W})
        }
      }
      for(const[kd,n0,a,b,s0,s1,cs]of P.L){
        const want=Math.round(n0*few);
        for(let i=0,n=0;i<want*5&&n<want;i++){
          const u=rn()*TAU,d=mix(a,b,Math.sqrt(rn()));
          if(grow(kd,x0+S(u)*d,z0+C(u)*d,mix(s0,s1,rn()*rn()),pick(cs||HUES[Math.floor(hs(c.i,c.j,31)*3)])))n++
        }
      }
    }
    plant(c,G,rn)
  }
})();
