/* Small things for shelves, tables and window sills, and shelves to put them on. Adds to ROOMS.ITEMS.
   `small` marks what stands on other furniture: js/game/tabletop.js decides where, and takes it along when the furniture moves.
   Every one stands on y = 0, its middle at 0,0, its front at +z, and is as big as the real thing. Keep one under about 3,000 triangles:
   people will put dozens in a room. No lamps in them, and nothing that moves. */
const TRINKETS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash,fishShape}=MODELS,{ITEMS,bits:{rr}}=ROOMS,{board,soft,tube,facet,slabOf,bits:{candle,books}}=FURNITURE;
const OAK='#c0925f',WALNUT='#75503a',BIRCH='#dcc39c',CREAM='#efe7d8',CLAY='#c65f3f',OCHRE='#dba441',SAGE='#7d9a83',PINE='#446b5c',NAVY='#2d485c',BLUSH='#dda491',INK='#2a363c',
  BRASS='#d0a556',STEEL='#a9b6ba',WHITE='#f1f0ea',GLOW='#ffdfa8',CORAL='#ff7a4d',TEAL='#2f9fa0',SAND='#e2cfa0',GREEN='#5d8f57';
const WOOD=29,CLOTH=17,GLOSS=21,METAL=2;
const all={};
const lathe=(k,p,x,y,z,c,kd=GLOSS,n=28)=>k.la(p,x,y,z,c,0,n,kd);
const ball=(k,r,x,y,z,c,sx=1,sy=1,sz=1,kd=GLOSS,n=16)=>k.add(new T.SphereGeometry(r,n,Math.max(6,n*.6|0)),c,0,k.m(x,y,z,0,0,0,sx,sy,sz),kd);
const glass=(k,g,x,y,z,sx=1,sy=1,sz=1)=>k.gl(g,k.m(x,y,z,0,0,0,sx,sy,sz));
const book=(k,w,h,d,x,y,z,c,ry=0)=>k.at(x,y,z,ry,()=>{ // lying flat, its spine to the front
  k.bx(w,h*.16,d,0,h*.08,0,c,0,0,0,0,CLOTH);
  k.bx(w,h*.16,d,0,h*.92,0,c,0,0,0,0,CLOTH);
  k.bx(w,h,.012,0,h/2,d/2-.004,c,0,0,0,0,CLOTH);
  k.bx(w-.014,h*.7,d-.016,0,h/2,-.004,'#efe6d0');
  k.bx(w*.6,h*.3,.002,0,h/2,d/2+.003,BRASS)
});
const stem=(k,p,c=GREEN,r=.004)=>tube(k,p,r,c,{n:5,seg:8});
const add=(id,n,w,d,h,cost,blurb,mk,more)=>{all[id]={n,w,d,h,cost,blurb,mk,small:1,flat:1,...more}};

/* ---------- desk and shelf ---------- */
add('t_books','Stack of books',.3,.24,.2,[0,1,0],'Four good ones, and one you say you have read.',k=>{
  let y=0;
  [[.27,.045,.2,NAVY,.05],[.25,.035,.19,CLAY,-.12],[.24,.05,.18,SAGE,.1],[.21,.03,.16,OCHRE,-.3]].forEach(([w,h,d,c,r])=>{book(k,w,h,d,0,y,0,c,r);y+=h});
  k.la([[0,0],[.02,0],[.024,.012],[.014,.03],[0,.034]],.03,y,.01,CREAM,0,14,GLOSS)
});
add('t_row','Row of books',.42,.2,.26,[1,1,0],'With a brass whale at each end, so they stay up.',k=>{
  books(k,-.14,0,0,.3,7.3,.22);
  for(const s of[-1,1])k.at(s*.175,0,0,s>0?0:PI,()=>{
    board(k,.05,.012,.13,0,.006,0,WALNUT,WOOD,.015);
    k.add(new T.SphereGeometry(.05,16,10),BRASS,0,k.m(.005,.055,.01,0,0,0,.55,.8,1.05),METAL);
    tube(k,[[.005,.06,-.03],[.005,.09,-.055],[.005,.135,-.05]],.011,BRASS,{kind:METAL});
    for(const e of[-1,1])k.add(new T.SphereGeometry(.024,10,6),BRASS,0,k.m(.005+e*.02,.145,-.052,0,0,e*.5,1.2,.3,.7),METAL)
  })
});
add('t_globe','Globe',.26,.26,.4,[1,1,1],'Mostly blue. You are somewhere in the blue part.',k=>{
  lathe(k,[[0,0],[.095,0],[.1,.012],[.07,.025],[.022,.035],[.016,.075],[0,.08]],0,0,0,WALNUT,WOOD);
  k.at(0,.23,0,0,()=>{
    // the lands: [around, up, how wide, how high]
    const LAND=[[.2,.45,.5,.42],[.55,-.25,.32,.5],[1.5,.6,.45,.3],[1.9,.1,.3,.3],[2.7,.5,.7,.4],[3.2,.0,.3,.22],[3.6,-.5,.32,.22],[4.6,.4,.42,.45],[5.0,-.3,.26,.5],[5.6,.7,.25,.2]];
    k.add(new T.SphereGeometry(.115,52,30),(x,y,z)=>{
      const a=Math.atan2(z,x)+PI,u=y/.115;
      if(Math.abs(u)>.93)return'#f3f6f4';
      let n=0;
      for(const[A,U,w,h]of LAND){const d=Math.abs((a-A+PI*3)%TAU-PI)*Math.sqrt(1-u*u);n=Math.max(n,1.25-Math.hypot(d/w,(u-U)/h)+.1*S(a*7+u*5)+.07*S(u*13-a*4))}
      return n>.62?'#b99a5c':n>.2?'#6f9a57':'#2f7fa8'
    },0,k.m(0,0,0,.4),GLOSS);
    k.add(new T.TorusGeometry(.128,.0055,7,32,PI*1.06),BRASS,0,k.m(0,0,0,0,0,-PI/2-.02-.4),METAL);
    for(const s of[-1,1])k.sp(.008,s*.128*S(.4),s*.128*C(.4),0,BRASS)
  });
  k.cy(.006,.006,.05,.0,.095,0,BRASS,0,10)
});
add('t_scope','Brass spyglass',.34,.2,.3,[1,0,2],'Stands by the window. There is always something out there.',k=>{
  k.at(0,.22,0,.35,()=>{
    const L=[[.026,.13,-.1,WALNUT,WOOD],[.0215,.11,.01,BRASS,METAL],[.017,.09,.1,BRASS,METAL]];
    for(const[r,l,z,c,kd]of L){
      k.add(new T.CylinderGeometry(r,r,l,20),c,0,k.m(0,0,-z*1.0,PI/2-.16+.16,0,0),kd);
      for(const e of[-1,1])k.add(new T.TorusGeometry(r+.001,.003,6,20),BRASS,0,k.m(0,0,-z+e*l/2),METAL)
    }
    k.add(new T.CylinderGeometry(.029,.029,.012,20),BRASS,0,k.m(0,0,.17,PI/2),METAL);
    k.add(new T.CircleGeometry(.024,20),'#2a5a6b',0,k.m(0,0,.177),GLOSS)
  });
  for(let i=0;i<3;i++){const a=i/3*TAU+.4;k.st([S(a)*.02,.2,C(a)*.02],[S(a)*.1,.004,C(a)*.1],.006,WALNUT,8);k.sp(.009,S(a)*.1,.007,C(a)*.1,BRASS)}
  k.cy(.018,.022,.03,0,.195,0,BRASS,0,16)
});
add('t_hour','Hourglass',.13,.13,.24,[0,1,1],'Exactly one lunch break, by office rules.',k=>{
  for(const y of[.008,.222])k.cy(.06,.06,.016,0,y,0,WALNUT,0,24);
  for(let i=0;i<3;i++){const a=i/3*TAU;k.cy(.005,.005,.2,S(a)*.05,.115,C(a)*.05,BRASS,0,8)}
  k.gl(new T.LatheGeometry([[.006,0],[.036,.02],[.042,.045],[.028,.08],[.006,.1],[.028,.12],[.042,.155],[.036,.18],[.006,.2]].map(p=>new T.Vector2(...p)),24),k.m(0,.015,0));
  k.la([[0,0],[.034,.004],[.036,.02],[.014,.045],[0,.052]],0,.018,0,SAND,0,20,7);
  k.la([[0,-.03],[.012,-.022],[.03,.004],[0,.008]],0,.15,0,SAND,0,20,7);
  k.cy(.0015,.0015,.07,0,.09,0,SAND,0,6)
});
add('t_bottle','Ship in a bottle',.36,.15,.17,[0,2,0],'Nobody knows how it got in there. It is not leaving either.',k=>{
  for(const s of[-1,1])board(k,.022,.04,.11,s*.08,.02,0,WALNUT,WOOD,.01);
  const P=[[0,-.16],[.055,-.158],[.066,-.14],[.068,.03],[.052,.075],[.022,.1],[.02,.15],[.026,.155]];
  k.gl(new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),28),k.m(0,.095,0,0,0,-PI/2));
  k.cy(.0195,.0195,.035,.16,.095,0,'#a9764a',0,14,0,0,PI/2);
  k.add(new T.SphereGeometry(.062,24,12,0,TAU,PI/2,PI/2),'#2a7f9a',0,k.m(-.04,.086,0,0,0,0,1.75,.8,1),GLOSS);
  k.add(new T.CircleGeometry(.062,28),'#3f9fb8',0,k.m(-.04,.086,0,-PI/2,0,0,1.75,1,1),GLOSS);
  const hull=new T.SphereGeometry(.04,16,8,0,TAU,PI/2,PI/2);
  k.add(hull,WALNUT,0,k.m(-.04,.104,0,0,0,0,1.25,.62,.45),WOOD);
  k.bx(.095,.004,.03,-.04,.105,0,OAK);
  for(const[x,h]of[[-.068,.042],[-.038,.05],[-.01,.038]]){
    k.cy(.0014,.0018,h,x,.106+h/2,0,WALNUT,0,6);
    for(const j of[.32,.72])k.add(new T.CylinderGeometry(.012,.012,h*.36,8,1,true,PI*.05,PI*.9),'#f6efdc',0,k.m(x-.007,.106+h*j,0,PI/2*0,0,0,1,1,1.05),CLOTH)
  }
  k.bx(.012,.007,.001,-.038,.16,0,CORAL)
});
add('t_radio','Old radio',.3,.14,.2,[1,1,1],'Gets one station. It is mostly whales.',k=>{
  board(k,.28,.18,.12,0,.1,0,WALNUT,WOOD,.05);
  k.bx(.17,.11,.004,-.035,.105,.062,'#cdb58a',0,0,0,0,CLOTH);
  for(let i=0;i<7;i++)k.bx(.004,.11,.006,-.107+i*.024,.105,.064,WALNUT,0,0,0,0,WOOD);
  k.cy(.03,.03,.006,.092,.13,.063,'#f4e6bd',.35,24,PI/2);
  k.bx(.002,.024,.002,.092,.138,.068,CORAL,0,0,0,-.5);
  for(const x of[.075,.11]){k.cy(.011,.012,.016,x,.065,.068,CREAM,0,18,PI/2);k.bx(.002,.009,.002,x,.068,.077,INK)}
  k.to(.031,.003,.092,.13,.066,BRASS,0,0,0,TAU,24);
  k.pipe([[-.09,.19,0],[-.08,.215,0],[.08,.215,0],[.09,.19,0]],.006,BRASS);
  for(const s of[-1,1])k.cy(.01,.008,.012,s*.11,.006,0,INK,0,12)
});
add('t_type','Typewriter',.36,.34,.24,[2,0,1],'For letters of resignation, and for better things.',k=>{
  k.rb(.33,.05,.3,.04,0,.01,0,TEAL,0,0,GLOSS);
  slabOf(k,[[-.15,0],[.15,0],[.13,.1],[-.13,.1]],.11,0,.055,-.09,TEAL,GLOSS,{e:.02});
  for(let r=0;r<4;r++)for(let i=0;i<10-(r==0?3:0);i++){
    const x=(i-(r?4.5:3))*.026+(r%2)*.008,y=.066+(3-(3-r))*.013,z=.125-r*.03;
    if(r==0){if(i==3)board(k,.14,.008,.016,0,y,z,CREAM,GLOSS,.006);continue}
    k.cy(.0095,.0105,.006,x,y,z,CREAM,0,12)
  }
  k.cy(.021,.021,.34,0,.175,-.1,INK,0,20,0,0,PI/2);
  for(const s of[-1,1])k.cy(.024,.024,.02,s*.18,.175,-.1,BRASS,0,20,0,0,PI/2);
  k.add(new T.CylinderGeometry(.024,.024,.21,20,1,true,-.6,PI*.95),'#fbf8ee',0,k.m(0,.175,-.1,0,0,PI/2),CLOTH);
  k.bx(.21,.1,.002,0,.235,-.122,'#fbf8ee',0,0,-.14);
  for(let i=0;i<4;i++)k.bx(.15-hash(i,3)*.05,.003,.001,-.01-hash(i,3)*.02,.215+i*.014,-.117-i*.002,'#59646a',0,0,-.14);
  k.st([-.19,.18,-.09],[-.21,.23,-.02],.004,STEEL);
  k.sp(.008,-.21,.23,-.02,BRASS)
});
add('t_pens','Pen cup',.1,.1,.2,[1,0,0],'None of these came from the office supply room. Honest.',k=>{
  lathe(k,[[0,.003],[.036,.003],[.04,.01],[.04,.095],[.036,.095],[.035,.01],[0,.01]],0,0,0,CLAY);
  [[CORAL,.02,.3],[NAVY,-.015,-.35],[OCHRE,.005,2.2],[PINE,-.01,1.4]].forEach(([c,o,a],i)=>{
    const L=.16+i*.008,t=[S(a)*.045,L,C(a)*.045],b=[-S(a)*.02,.015,-C(a)*.02];
    k.st(b,t,.0042,c,6);
    if(i%2)k.sp(.006,...t,'#e9a9a0');else k.sp(.0045,...t,BRASS)
  });
  k.st([.0,.015,.01],[.03,.17,.0],.0025,STEEL);
  k.to(.012,.003,.034,.178,0,CORAL,0,0,0,TAU,14)
});
add('t_lamp','Little lamp',.18,.18,.32,[1,0,1],'A small warm light. Good company late at night.',k=>{
  lathe(k,[[0,0],[.055,0],[.06,.01],[.055,.02],[.016,.03],[.014,.06],[.045,.1],[.05,.13],[.03,.165],[.01,.175],[0,.176]],0,0,0,TEAL);
  k.add(new T.CylinderGeometry(.055,.085,.12,28,1,true),'#ffe6b8',.62,k.m(0,.245,0),CLOTH);
  k.add(new T.CylinderGeometry(.054,.084,.12,28,1,true).scale(-1,1,1),'#ffe6b8',.75,k.m(0,.245,0),CLOTH);
  for(const[r,y]of[[.056,.305],[.086,.185]])k.to(r,.0025,0,y,0,BRASS,0,PI/2,0,TAU,28);
  k.sp(.022,0,.235,0,'#fff2cf',1)
});
add('t_photo','Framed dolphin',.24,.12,.22,[0,1,0],'It swam up, posed, and swam off. A professional.',k=>{
  k.at(0,.105,0,0,()=>{
    const g=()=>{
      k.bx(.2,.16,.008,0,0,-.006,'#2f86a3',0,0,0,0,0);
      k.add(new T.PlaneGeometry(.17,.13,1,6),(x,y)=>y>.03?'#7fd3dc':y>-.02?'#3fa7bd':'#1f6f8c',.12,k.m(0,0,.001),0);
      for(const s of[-1,1]){k.bx(.222,.022,.016,0,s*.078,.002,OAK,0,0,0,0,WOOD);k.bx(.022,.135,.016,s*.1,0,.002,OAK,0,0,0,0,WOOD)}
      // the dolphin, leaping
      const P=[[-.055,-.012],[-.03,.018],[0,.03],[.03,.022],[.05,.002],[.066,-.006],[.05,-.01],[.03,-.004],[0,.004],[-.03,-.008],[-.05,-.022],[-.07,-.02]];
      slabOf(k,P,.008,0,.006,.006,'#8fa9b5',GLOSS,{e:.003});
      slabOf(k,[[-.006,.026],[-.014,.05],[.012,.03]],.006,0,.006,.006,'#7c97a4',GLOSS,{e:.002});
      slabOf(k,[[.012,.004],[-.004,-.02],[.022,.002]],.006,0,.006,.009,'#7c97a4',GLOSS,{e:.002});
      for(let i=0;i<5;i++)k.sp(.004+hash(i,2)*.003,-.06+i*.012,-.035+hash(i,5)*.012,.004,'#e9fbff')
    };
    k.add(new T.BoxGeometry(.05,.17,.006),WALNUT,0,k.m(0,-.015,-.045,.36),WOOD);
    k.o=k.o.clone().multiply(k.m(0,0,0,-.16));
    g()
  })
});
add('t_cup','Trophy',.2,.13,.3,[0,0,2],'First place. You were the only one who signed up.',k=>{
  k.rb(.11,.045,.11,.01,0,0,0,INK,0,0,GLOSS);
  k.bx(.07,.018,.003,0,.024,.056,BRASS);
  lathe(k,[[0,.045],[.04,.045],[.042,.055],[.014,.068],[.011,.1],[.02,.112],[.05,.15],[.062,.2],[.064,.265],[.068,.27],[.06,.272],[.056,.2],[0,.17]],0,0,0,'#e4b64f',METAL,32);
  for(const s of[-1,1])tube(k,[[s*.058,.245,0],[s*.095,.25,0],[s*.1,.2,0],[s*.05,.16,0]],.0055,'#e4b64f',{kind:METAL});
  slabOf(k,Array.from({length:10},(_,i)=>{const r=i%2?.011:.025,a=i/10*TAU;return[S(a)*r,C(a)*r]}),.006,0,.225,.064,CREAM,GLOSS,{e:.0015})
});

/* ---------- cozy ---------- */
add('t_candles','Three candles',.24,.18,.18,[0,1,0],'Safe down here. Mostly.',k=>{
  k.la([[0,0],[.1,0],[.112,.012],[.108,.014],[.098,.006],[0,.006]],0,0,0,BRASS,0,32,METAL);
  [[-.045,.02,.026,.12,CREAM],[.04,.035,.022,.075,BLUSH],[.03,-.04,.028,.1,'#d9e2d6']].forEach(([x,z,r,h,c])=>{
    k.la([[0,.006],[r,.006],[r,h],[r*.9,h+.003],[r*.6,h-.004],[0,h-.004]],x,0,z,c,0,18,0);
    k.cy(.001,.001,.012,x,h+.004,z,INK,0,5);
    k.add(new T.SphereGeometry(.007,10,8),'#ffd48a',1,k.m(x,h+.02,z,0,0,0,.75,1.7,.75))
  })
});
add('t_lantern','Lantern',.16,.16,.3,[1,1,0],'A bit of campfire, without the smoke.',k=>{
  for(const y of[.008,.2])k.rb(.14,.014,.14,.012,0,y-.007,0,INK);
  for(const x of[-1,1])for(const z of[-1,1])k.cy(.005,.005,.19,x*.058,.105,z*.058,INK,0,8);
  k.gl(new T.BoxGeometry(.11,.18,.11),k.m(0,.107,0));
  k.add(new T.ConeGeometry(.095,.055,4,1).rotateY(PI/4),INK,0,k.m(0,.235,0),0);
  k.to(.03,.004,0,.285,0,BRASS,0,0,0,TAU,18);
  k.cy(.026,.026,.08,0,.055,0,CREAM,0,16);
  k.add(new T.SphereGeometry(.012,10,8),'#ffc870',1,k.m(0,.115,0,0,0,0,.75,1.8,.75))
});
add('t_vase','Vase of flowers',.2,.2,.42,[0,1,0],'Anemones, on their best behavior.',k=>{
  lathe(k,[[0,.003],[.036,.003],[.055,.04],[.058,.08],[.032,.14],[.028,.16],[.036,.17],[.03,.17],[.024,.155],[0,.15]],0,0,0,'#e9e2d2');
  k.la([[.0555,.045],[.0592,.06],[.0592,.08],[.055,.09]],0,0,0,TEAL,0,28,GLOSS);
  const F=[[0,.36,.01,CORAL],[.06,.32,.03,'#f3d9e2'],[-.055,.33,.03,OCHRE],[.02,.3,-.06,'#f3d9e2'],[-.03,.29,.07,CORAL],[.075,.27,-.03,OCHRE]];
  F.forEach(([x,y,z,c],i)=>{
    stem(k,[[x*.1,.15,z*.1],[x*.5,(y+.15)/2,z*.5],[x,y,z]]);
    k.at(x,y,z,Math.atan2(x,z+.05),()=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,.75));
      for(let j=0;j<7;j++){const a=j/7*TAU+i;k.add(new T.SphereGeometry(.014,6,5),c,0,k.m(S(a)*.019,.002,C(a)*.019,0,a,0,.75,.45,1.25),19)}
      k.sp(.0095,0,.006,0,i%2?'#7a4a2c':'#f7d774',0,1,.8,1,8);
      k.o=o
    })
  });
  for(let i=0;i<5;i++){const a=i/5*TAU+.5;k.add(new T.SphereGeometry(.03,8,6),GREEN,0,k.m(S(a)*.055,.2+.03*(i%2),C(a)*.055,.8,a,0,.45,.08,1.3),19)}
});
add('t_coral','Dried coral',.24,.18,.34,[0,1,0],'Found it like this. Finders keepers.',k=>{
  board(k,.13,.03,.1,0,.015,0,WALNUT,WOOD,.03);
  const grow=(x,y,z,t,l,r,n)=>{
    const X=x+S(t)*l,Y=y+C(t)*l,Z=z+(hash(n*7+x*90,y*50)-.5)*l*.5;
    k.st([x,y,z],[X,Y,Z],r,'#e8785a',7);
    k.sp(r*1.06,X,Y,Z,n?'#e8785a':'#f4a58c',0,1,1,1,7);
    if(n)for(const s of[-1,1])grow(X,Y,Z,t+s*(.3+hash(n,x*70+s)*.3),l*(.72+hash(y*40,n+s)*.14),r*.76,n-1)
  };
  grow(0,.025,0,.05,.075,.0125,4)
});
add('t_snow','Snow globe',.16,.16,.2,[0,2,0],'Your first dome, in the winter it never had.',k=>{
  lathe(k,[[0,0],[.07,0],[.075,.01],[.066,.04],[.058,.045],[0,.045]],0,0,0,WALNUT,WOOD);
  k.bx(.05,.016,.003,0,.022,.071,BRASS,0,0,-.14);
  k.gl(new T.SphereGeometry(.072,28,18),k.m(0,.112,0));
  k.add(new T.SphereGeometry(.063,24,10,0,TAU,PI*.62,PI*.38),'#f5fafb',0,k.m(0,.112,0),0);
  k.add(new T.CircleGeometry(.0585,24),'#f5fafb',0,k.m(0,.0885,0,-PI/2),0);
  k.add(new T.SphereGeometry(.028,20,10,0,TAU,0,PI/2),'#e8eceb',0,k.m(0,.095,0),GLOSS);
  k.cy(.0282,.0282,.009,0,.092,0,'#e8eceb',0,20);
  for(let i=0;i<4;i++){const a=i*PI/2+.4;k.sp(.0075,S(a)*.0255,.105,C(a)*.0255,'#ffd98c',.9,1,1,1,8)}
  for(const[x,z,h]of[[.038,.015,.03],[-.035,-.02,.036]])for(let j=0;j<3;j++)k.add(new T.ConeGeometry(.012-j*.003,.014,8),'#3f7a5c',0,k.m(x,.095+j*h*.3,z),0);
  for(let i=0;i<34;i++){
    const a=hash(i,1)*TAU,y=hash(i,2)*.08+.095,r=Math.sqrt(Math.max(0,.0042-(y-.112)**2))*Math.sqrt(hash(i,3));
    k.add(new T.OctahedronGeometry(.0018),'#ffffff',.3,k.m(S(a)*r,y,C(a)*r))
  }
});
add('t_shells','Bowl of shells',.26,.26,.12,[0,1,0],'One for every good swim.',k=>{
  lathe(k,[[0,.004],[.05,.004],[.055,.012],[.1,.045],[.118,.075],[.112,.076],[.094,.05],[.05,.02],[0,.018]],0,0,0,SAGE);
  const shell=(x,y,z,r,c,a,t)=>{
    const p=[],n=9;
    p.push([0,-r*.55]);
    for(let i=0;i<=n*2;i++){const q=-1.15+i/(n*2)*2.3,s=r*(i%2?1:.92);p.push([S(q)*s,C(q)*s*.86-r*.1])}
    k.at(x,y,z,a,()=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,t));
      slabOf(k,p,r*.32,0,0,0,c,GLOSS,{e:r*.13});
      for(let i=-3;i<4;i++)k.bx(r*.035,r*.95,r*.03,S(i*.34)*r*.42,r*.18,r*.165,'#ffffff66',0,0,0,-i*.34);
      k.o=o
    })
  };
  shell(-.045,.068,.028,.05,'#f0a884',.4,-.95);
  shell(.048,.066,.03,.046,'#f3ead6',-.5,-1);
  shell(.0,.074,-.045,.05,'#d9766c',.1,-.7);
  // a spiral one on top
k.at(.012,.1,.018,.9,()=>{
  let y=0;
  for(let i=0;i<11;i++){const r=.021*Math.pow(.84,i);k.add(new T.TorusGeometry(r*.62,r*.5,7,14),i%2?'#e7c9a5':'#c98f63',0,k.m(y-.03,0,0,0,PI/2,0),GLOSS);y+=r*.78}
  k.sp(.012,-.034,.0,0,'#f7dcc6',0,.6,1,1,10)
})
});
add('t_glassjar','Jar of sea glass',.13,.13,.2,[0,1,0],'Old bottles, sanded smooth by a hundred years of tide.',k=>{
  k.gl(new T.LatheGeometry([[0,.002],[.05,.002],[.056,.012],[.056,.13],[.04,.152],[.04,.165]].map(p=>new T.Vector2(...p)),28),k.m(0,0,0));
  k.cy(.043,.043,.022,0,.172,0,'#a9764a',0,20);
  const c=['#6fc7b5','#3f9f8f','#bfe6dc','#4f8fc0','#e8f3ea','#9fd06f','#d98c5a'];
  for(let i=0;i<44;i++){
    const a=i*2.4,r=.044*Math.sqrt(hash(i,4)),y=.012+i/44*.1;
    k.add(facet(new T.DodecahedronGeometry(.0125)),c[i%7],.12,k.m(S(a)*r,y,C(a)*r,hash(i,1)*6,hash(i,2)*6,0,1.1,.55,.85),GLOSS)
  }
});
add('t_cacti','Three little cacti',.32,.14,.18,[0,1,0],'They like it here. It is hard to tell, but they do.',k=>{
  [[-.1,CLAY],[0,CREAM],[.1,TEAL]].forEach(([x,c],i)=>{
    k.at(x,0,0,0,()=>{
      lathe(k,[[0,.002],[.03,.002],[.04,.055],[.036,.055],[.034,.048],[0,.048]],0,0,0,c);
      k.cy(.034,.034,.004,0,.049,0,'#4a3022',0,16);
      const rib=(X,Y,Z,r,h)=>{
        for(let j=0;j<8;j++){const a=j/8*TAU;k.add(new T.SphereGeometry(r*.45,6,6),j%2?'#5d9a5a':'#4f8a4f',0,k.m(X+S(a)*r*.66,Y,Z+C(a)*r*.66,0,0,0,1,h/r/.45,1),19)}
        k.add(new T.SphereGeometry(r*.86,12,10),'#4f8a4f',0,k.m(X,Y,Z,0,0,0,1,h/r*1.08,1),19)
      };
      if(i==0)rib(0,.085,0,.034,.036);
      if(i==1){rib(0,.1,0,.018,.055);rib(.026,.115,0,.01,.022);k.st([.012,.095,0],[.026,.1,0],.007,'#4f8a4f')}
      if(i==2){rib(0,.078,0,.03,.03);rib(.004,.12,.002,.02,.02);k.sp(.009,.004,.145,.002,'#f08fb0',0,1,.7,1,8)}
      if(i==0)for(let j=0;j<6;j++)k.sp(.005,S(j)*.008,.122,C(j)*.008,'#ffd76b',0,1,1,1,6)
    })
  })
});
add('t_bonsai','Tiny tree',.3,.22,.32,[0,2,0],'Seventy years old, and very patient with you.',k=>{
  board(k,.2,.04,.13,0,.03,0,NAVY,GLOSS,.03);
  for(const x of[-1,1])k.bx(.02,.012,.1,x*.07,.006,0,NAVY);
  k.add(new T.SphereGeometry(.085,20,8,0,TAU,0,PI/2),'#6f8f4a',0,k.m(0,.048,0,0,0,0,1,.24,.6),17);
  tube(k,[[-.03,.05,0],[-.045,.1,.005],[.0,.14,-.005],[.02,.19,0],[-.005,.24,0]],.0115,'#6b4a35',{kind:13});
  tube(k,[[.0,.14,0],[.06,.165,.015],[.09,.17,.01]],.007,'#6b4a35',{kind:13});
  tube(k,[[-.035,.11,0],[-.08,.14,-.01],[-.1,.15,0]],.006,'#6b4a35',{kind:13});
  for(const[x,y,z,r]of[[-.005,.265,0,.062],[.035,.245,.02,.045],[-.04,.245,-.01,.045],[.095,.185,.01,.045],[.065,.195,-.01,.035],[-.105,.165,0,.04],[-.075,.175,.01,.03]])
    for(let i=0;i<6;i++){const a=i*2.4+x*30;k.add(new T.IcosahedronGeometry(r*.52,1),i%2?'#5f9a52':'#4c8646',0,k.m(x+S(a)*r*.55,y+hash(i,x*99)*.012,z+C(a)*r*.5,0,a,0,1,.55,1),19)}
  k.sp(.012,.06,.058,.025,'#9aa3a2',0,1.3,.7,1,8)
});
add('t_fruit','Fruit bowl',.32,.32,.2,[0,1,0],'For looking at. Snacks are in the kitchen.',k=>{
  lathe(k,[[0,0],[.06,0],[.062,.012],[.045,.02],[.09,.045],[.14,.085],[.146,.095],[.138,.095],[.085,.055],[0,.04]],0,0,0,OAK,WOOD,36);
  for(const[x,y,z,c]of[[-.05,.095,.04,'#d9502f'],[.05,.095,.045,'#e2932f'],[.0,.098,-.055,'#8fb545'],[.065,.1,-.03,'#d9502f']]){
    ball(k,.043,x,y,z,c,1,.93,1);
    k.cy(.0018,.0022,.014,x,y+.044,z,'#5a3a26',0,5)
  }
  for(let i=0;i<3;i++)tube(k,Array.from({length:7},(_,j)=>{const t=-1+j/3;return[-.02+i*.022+t*.01,.15-t*t*.028+i*.004,t*.085]}),.0145-(i==1?0:.001),'#f0c63f',{n:8,kind:GLOSS});
  k.cy(.006,.009,.02,.0,.13,-.09,'#6b4a2c',0,8,.9)
});
add('t_tea','Tea set',.4,.28,.17,[1,1,0],'Two cups. In case someone drops by, or drops in.',k=>{
  board(k,.38,.014,.25,0,.008,0,WALNUT,WOOD,.04);
  const c='#e6efe9';
  k.at(-.07,.015,-.01,0,()=>{
    lathe(k,[[0,.002],[.036,.002],[.055,.03],[.058,.06],[.044,.092],[.03,.1],[0,.1]],0,0,0,c);
    lathe(k,[[.032,.1],[.03,.108],[.012,.116],[.006,.12],[.01,.128],[.006,.136],[0,.137]],0,0,0,c);
    k.pipe([[.05,.045,0],[.078,.06,0],[.092,.098,0]],.0085,c);
    tube(k,[[-.052,.085,0],[-.09,.082,0],[-.09,.04,0],[-.052,.032,0]],.005,BRASS,{kind:METAL});
    for(let i=0;i<7;i++){const a=i/7*TAU;k.add(new T.SphereGeometry(.009,8,6),TEAL,0,k.m(S(a)*.0565,.05,C(a)*.0565,0,a,0,1,1.5,.25),GLOSS)}
  });
  for(const[x,z]of[[.075,.055],[.12,-.045]])k.at(x,.015,z,.7,()=>{
    lathe(k,[[0,.002],[.03,.002],[.046,.008],[.045,.011],[.028,.007],[0,.007]],0,0,0,c);
    lathe(k,[[0,.009],[.016,.009],[.027,.022],[.031,.046],[.028,.046],[.024,.024],[0,.02]],0,0,0,c);
    k.cy(.027,.027,.002,0,.038,0,'#9a5a2c',0,18);
    k.to(.012,.003,.038,.03,0,c,0,0,0,TAU,12)
  })
});
add('t_cookies','Cookie jar',.18,.18,.25,[0,1,0],'The lid clinks. Everyone can hear you.',k=>{
  k.gl(new T.LatheGeometry([[0,.002],[.06,.002],[.075,.02],[.078,.12],[.062,.16],[.062,.17]].map(p=>new T.Vector2(...p)),28),k.m(0,0,0));
  lathe(k,[[0,.165],[.068,.165],[.07,.178],[.05,.192],[.012,.2],[.016,.212],[.014,.226],[0,.23]],0,0,0,CORAL);
  for(let i=0;i<16;i++){
    const a=i*2.1,r=.032+(i%3)*.006,y=.016+i*.0085;
    k.at(S(a)*r,y,C(a)*r,a,()=>{
      const o=k.o;
      k.o=o.clone().multiply(k.m(0,0,0,.35*(i%2?1:-1)));
      k.cy(.028,.03,.009,0,0,0,'#c98d4f',0,14);
      for(let j=0;j<4;j++)k.sp(.0038,S(j*1.7+i)*.016,.006,C(j*1.7+i)*.016,'#4a2c1c',0,1,1,1,6);
      k.o=o
    })
  }
});
add('t_clock','Alarm clock',.15,.09,.2,[1,0,0],'Set to never.',k=>{
  k.cy(.06,.06,.045,0,.08,0,CORAL,0,32,PI/2);
  k.cy(.053,.053,.003,0,.08,.024,'#fbf6e6',.15,32,PI/2);
  k.to(.057,.004,0,.08,.024,BRASS,0,0,0,TAU,32);
  for(let i=0;i<12;i++){const a=i/12*TAU;k.bx(.003,i%3?.005:.01,.001,S(a)*.044,.08+C(a)*.044,.0265,INK,0,0,0,-a)}
  k.bx(.004,.026,.0015,.01,.088,.027,INK,0,0,0,-1);
  k.bx(.003,.038,.0015,-.011,.094,.028,INK,0,0,0,.6);
  k.cy(.0035,.0035,.004,0,.08,.028,BRASS,0,10,PI/2);
  for(const s of[-1,1]){
    k.at(s*.036,.145,0,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,0,0,-s*.5));k.la([[0,.022],[.012,.02],[.022,.008],[.024,0],[0,0]],0,0,0,BRASS,0,18,METAL);k.o=o});
    k.st([s*.03,.03,.0],[s*.045,.004,0],.005,BRASS)
  }
  k.st([0,.14,0],[0,.165,0],.003,BRASS);k.sp(.007,0,.168,0,BRASS)
});

/* ---------- for fun ---------- */
add('t_chess','Chess set',.36,.36,.12,[1,1,0],'It is always your move.',k=>{
  board(k,.34,.022,.34,0,.012,0,WALNUT,WOOD,.012);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)k.bx(.038,.002,.038,(i-3.5)*.038,.0235,(j-3.5)*.038,'#e6d3a8',0,0,0,0,WOOD);
  const man=(i,j,c,h,top)=>{
    const x=(i-3.5)*.038,z=(j-3.5)*.038;
    k.la([[0,0],[.012,0],[.0125,.004],[.006,.01],[.0045,h*.7],[.0085,h*.78],[top?.007:.004,h],[0,h]],x,.024,z,c,0,8,GLOSS);
    top==1&&k.sp(.0075,x,.024+h,z,c,0,1,1,1,6);
    if(top==2){k.bx(.003,.012,.003,x,.03+h,z,c);k.bx(.009,.003,.003,x,.031+h,z,c)}
  };
  for(const[c,b,p]of[['#f0e6cf',7,6],['#3a2b25',0,1]]){
    for(let i=0;i<8;i++)man(i,p+(i==4?(p==6?-2:2):i==3&&p==1?1:0),c,.028,1);
    [.036,.034,.042,.05,.056,.042,.034,.036].forEach((h,i)=>{if(!(p==6&&i==6))man(i,b,c,h,i==4?2:i==3||i==2||i==5?1:0)})
  }
  man(5,5,'#f0e6cf',.034,0)
});
add('t_duck','Rubber duck',.13,.13,.13,[0,1,0],'Waterproof. It checks out.',k=>{
  const Y='#ffd23f';
  ball(k,.05,0,.042,-.005,Y,1,.8,1.15);
  k.add(new T.ConeGeometry(.026,.05,12),Y,0,k.m(0,.066,-.055,-.95),GLOSS);
  ball(k,.034,0,.096,.022,Y);
  k.add(new T.SphereGeometry(.016,12,8),'#f0803a',0,k.m(0,.092,.056,0,0,0,1.1,.42,1),GLOSS);
  for(const s of[-1,1]){
    k.add(new T.SphereGeometry(.026,12,8),'#f6c22c',0,k.m(s*.045,.05,-.008,0,s*.2,0,.35,.75,1.2),GLOSS);
    k.sp(.0055,s*.0145,.104,.049,'#1d2428',0,1,1,1,8);
    k.sp(.002,s*.0135,.1065,.0535,'#ffffff',.3,1,1,1,6)
  }
});
add('t_sub','Toy submarine',.28,.12,.17,[1,1,0],'Handles better than the real one, and is easier to park.',k=>{
  const Y='#f0b429';
  k.cap(.045,.13,0,.07,0,Y,0,0,0,PI/2);
  board(k,.075,.05,.04,-.005,.125,0,Y,GLOSS,.018);
  k.pipe([[0,.145,0],[0,.165,0],[.022,.168,0]],.005,CORAL);
  for(const x of[-.05,0,.05])for(const s of[-1,1]){k.cy(.0165,.0165,.006,x,.074,s*.044,BRASS,0,18,PI/2);k.cy(.012,.012,.008,x,.074,s*.0445,'#2a6f86',0,16,PI/2)}
  k.cy(.012,.012,.02,-.118,.07,0,CORAL,0,12,0,0,PI/2);
  for(let i=0;i<3;i++){const a=i/3*TAU;k.add(new T.SphereGeometry(.018,8,6),CORAL,0,k.m(-.127,.07+S(a)*.018,C(a)*.018,a,0,0,.2,.5,1),GLOSS)}
  for(const s of[-1,1]){k.bx(.13,.008,.012,0,.016,s*.028,INK);for(const x of[-.04,.04])k.cy(.004,.004,.02,x,.026,s*.028,INK,0,8)}
});
add('t_whale','Plush whale',.3,.24,.17,[0,1,0],'For hugging. Company policy no longer applies.',k=>{
  k.add(new T.SphereGeometry(.09,28,18),(x,y,z)=>y<-.018?'#f1ece0':'#6f9fc0',0,k.m(0,.076,.02,0,0,0,1,.82,1.25),CLOTH);
  tube(k,[[0,.075,-.07],[0,.09,-.12],[0,.125,-.145]],.022,'#6f9fc0',{kind:CLOTH,n:10});
  for(const s of[-1,1]){
    k.add(new T.SphereGeometry(.036,14,8),'#6f9fc0',0,k.m(s*.032,.135,-.152,.3,0,s*.45,1.15,.32,.7),CLOTH);
    k.add(new T.SphereGeometry(.036,14,8),'#5f8fb2',0,k.m(s*.092,.045,.04,0,s*.4,s*-.5,1.1,.28,.62),CLOTH);
    k.sp(.0075,s*.072,.082,.088,'#1d2428',0,1,1,1,10);
    k.sp(.012,s*.066,.06,.1,'#eba79a',0,1,.7,.4,8)
  }
  tube(k,[[-.03,.056,.126],[0,.048,.133],[.03,.056,.126]],.002,'#3b5a70',{n:5});
  for(const s of[-1,0,1])stem(k,[[0,.146,.03],[s*.012,.17,.03],[s*.03,.168-Math.abs(s)*.008,.03]],'#bfe3ee',.003)
});
add('t_octo','Plush octopus',.26,.26,.17,[0,1,0],'Gives the best hugs. It is simple arithmetic.',k=>{
  const c='#e58a78';
  k.add(new T.SphereGeometry(.068,24,16),c,0,k.m(0,.098,0,0,0,0,1,1.08,1),CLOTH);
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU;
    tube(k,[[S(a)*.03,.055,C(a)*.03],[S(a)*.075,.026,C(a)*.075],[S(a)*.11,.018,C(a)*.11],[S(a+.12)*.122,.034,C(a+.12)*.122]],.0165,c,{kind:CLOTH,n:9,seg:12});
    k.sp(.0165,S(a+.12)*.122,.034,C(a+.12)*.122,c,0,1,1,1,8)
  }
  for(const s of[-1,1]){k.sp(.013,s*.024,.108,.062,'#ffffff',0,1,1,.5,12);k.sp(.0075,s*.022,.107,.068,'#1d2428',0,1,1,.6,10);k.sp(.01,s*.04,.088,.053,'#f3b3a6',0,1,.7,.5,8)}
  tube(k,[[-.012,.086,.064],[0,.08,.067],[.012,.086,.064]],.002,'#7a3b30',{n:5})
});
add('t_cradle',"Newton's cradle",.2,.14,.18,[1,0,0],'Click. Click. Click. You brought one thing from the office, and it was this.',k=>{
  k.rb(.18,.016,.12,.012,0,0,0,INK,0,0,GLOSS);
  for(const z of[-1,1])k.pipe([[-.075,.016,z*.045],[-.075,.16,z*.045],[.075,.16,z*.045],[.075,.016,z*.045]],.0035,STEEL);
  for(let i=0;i<5;i++){const x=(i-2)*.024,X=i==4?x+.045:x,y=i==4?.065:.05;k.sp(.012,X,y,0,'#dfe6e8',0,1,1,1,14);for(const z of[-1,1])k.st([X,y+.01,0],[x,.16,z*.045],.0006,'#e7eef0',4)}
});
add('t_jelly','Stapler in jelly',.24,.16,.12,[0,1,0],'A classic. It still staples, a little.',k=>{
  lathe(k,[[0,.002],[.09,.002],[.115,.012],[.113,.015],[.088,.007],[0,.007]],0,0,0,WHITE,GLOSS,36);
  // a tall round pudding with waves in its side, and the stapler half in it
  const J=new T.LatheGeometry([[.074,.008],[.071,.022],[.065,.042],[.058,.056],[.046,.064],[.03,.067],[0,.067]].map(p=>new T.Vector2(...p)),48),P=J.attributes.position;
  for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),f=1+.055*C(Math.atan2(x,z)*12)*Math.min(1,(.07-P.getY(i))/.03);P.setXYZ(i,x*f*1.12,P.getY(i),z*f)}
  J.computeVertexNormals();
  k.add(J,'#ffb52a',.2,k.m(0,0,0),GLOSS);
  k.at(0,.05,0,.35,()=>{
    const o=k.o;
    k.o=o.clone().multiply(k.m(0,0,0,0,0,.2));
    k.rb(.1,.008,.022,.005,0,-.006,0,INK);
    k.rb(.092,.016,.02,.007,.0,.016,0,'#c7302b',0,0,GLOSS);
    k.bx(.09,.01,.014,0,.01,0,STEEL);
    k.sp(.009,-.042,.012,0,'#c7302b');
    k.o=o
  })
});
add('t_mug','Boss mug',.13,.1,.12,[0,1,0],'"World\'s Okayest Boss." You are the boss now, so it is yours.',k=>{
  lathe(k,[[0,.003],[.036,.003],[.042,.01],[.043,.1],[.039,.1],[.037,.012],[0,.012]],0,0,0,WHITE,GLOSS,32);
  k.cy(.038,.038,.002,0,.085,0,'#4a2c1c',0,24);
  k.to(.026,.0055,-.048,.053,0,WHITE,0,0,0,TAU,20);
k.sign('OKAYEST BOSS',.066,0,.056,.0434,0,'#ffffff','#c65f3f')
});
add('t_game','Handheld game',.2,.12,.12,[1,0,1],'One more level. Then bed. Probably.',k=>{
  k.at(0,.004,0,0,()=>{
    const o=k.o;
    k.rb(.05,.012,.05,.008,0,0,-.012,INK);
    k.o=o.clone().multiply(k.m(0,.058,0,-.28));
    slabOf(k,rr(new T.Shape,0,0,.18,.095,.024),.018,0,0,0,'#e8553f',GLOSS,{e:.005});
    k.bx(.094,.066,.002,0,.002,.0096,'#123');
    k.add(new T.PlaneGeometry(.088,.06,1,6),(x,y)=>y>.012?'#8fe0ea':y>-.012?'#3fb3c9':'#e2cfa0',.75,k.m(0,.002,.0108),5);
    k.bx(.012,.008,.001,-.02,-.004,.0114,'#ffd23f',.9);
    for(const[x,y]of[[.01,-.012],[.022,-.004],[.034,.006]])k.bx(.012,.004,.001,x,y,.0114,'#7a4a2c',.7);
    k.bx(.024,.007,.004,-.068,.008,.011,INK);k.bx(.007,.024,.004,-.068,.008,.011,INK);
    for(const[x,y,c]of[[.066,.002,'#ffd23f'],[.078,.014,'#5fd0c0']])k.cy(.006,.006,.005,x,y,.0115,c,0,14,PI/2);
    for(let i=0;i<4;i++)k.bx(.012,.0016,.001,.07,-.024-i*.004,.0095,'#8a2c20');
    k.o=o
  })
});
add('t_music','Music box',.18,.14,.17,[0,1,1],'Lift the lid and a jellyfish turns, slowly, for as long as you like.',k=>{
  for(const s of[-1,1]){k.bx(.16,.06,.008,0,.036,s*.054,WALNUT,0,0,0,0,WOOD);k.bx(.008,.06,.1,s*.076,.036,0,WALNUT,0,0,0,0,WOOD)}
  k.bx(.16,.008,.116,0,.005,0,WALNUT,0,0,0,0,WOOD);
  k.bx(.146,.004,.1,0,.048,0,'#8d3a4a',0,0,0,0,CLOTH);
  k.at(0,.066,-.058,0,()=>{const o=k.o;k.o=o.clone().multiply(k.m(0,0,0,-1.85));k.bx(.16,.012,.116,0,.006,.058,WALNUT,0,0,0,0,WOOD);k.bx(.14,.002,.096,0,-.001,.058,'#cfe6ea',.1,0,0,0,GLOSS);k.o=o});
  k.cy(.002,.002,.05,0,.072,.008,BRASS,0,8);
  k.la([[.026,-.004],[.03,0],[.026,.018],[.012,.028],[0,.03]],0,.1,.008,'#f3b7d3',.35,20,GLOSS);
  for(let i=0;i<7;i++){const a=i/7*TAU;tube(k,[[S(a)*.018,.099,.008+C(a)*.018],[S(a)*.022,.085,.008+C(a)*.022],[S(a+.5)*.017,.07,.008+C(a+.5)*.017]],.0016,'#f7cfe1',{n:4,glow:.3})}
  k.bx(.016,.012,.004,0,.05,.06,BRASS);
  k.st([.08,.035,0],[.096,.035,0],.003,BRASS);k.st([.096,.035,0],[.096,.05,0],.003,BRASS);k.sp(.006,.096,.053,0,CREAM)
});
add('t_diver','Tiny diver',.14,.13,.24,[1,1,0],'An old copper-helmet diver. He nods when the trains go by.',k=>{
  const cu='#c98a4f',su='#c9b98f';
  k.cy(.055,.06,.016,0,.008,0,WALNUT,0,24);
  for(const s of[-1,1]){k.cap(.017,.04,s*.022,.06,0,su);k.rb(.03,.02,.048,.009,s*.022,.016,.006,'#5a4a3a');k.cap(.013,.05,s*.05,.118,.008,su,0,.2,0,s*.55);k.sp(.014,s*.066,.088,.014,'#8a6a45')}
  k.cap(.034,.035,0,.115,0,su);
  k.la([[.022,.15],[.045,.146],[.047,.155],[.03,.166]],0,0,0,cu,0,22,METAL);
  k.sp(.037,0,.193,0,cu,0,1,1,1,22);
  for(const[a,r]of[[0,.017],[1.35,.012],[-1.35,.012]]){
    k.add(new T.TorusGeometry(r,.0035,7,18),BRASS,0,k.m(S(a)*.034,.195,C(a)*.034,0,a),METAL);
    k.add(new T.CircleGeometry(r,16),'#24505f',0,k.m(S(a)*.0355,.195,C(a)*.0355,0,a),GLOSS)
  }
  k.pipe([[0,.21,-.032],[.03,.21,-.06],[.045,.15,-.05],[.034,.12,-.02]],.0045,'#9a3b2a');
  k.bx(.03,.036,.01,0,.125,.034,'#8f9a9c')
});
add('t_plane','Paper plane',.2,.26,.12,[0,0,0],'Folded from a memo about folding memos.',k=>{
  k.cy(.028,.03,.01,0,.005,0,WALNUT,0,18);
  k.st([0,.01,0],[0,.075,-.01],.0025,BRASS);
  const g=(P)=>{
    const q=new T.BufferGeometry;
    q.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));
    q.setAttribute('uv',new T.Float32BufferAttribute(P.flatMap(()=>[0,0]),2));
    q.computeVertexNormals();
    return q
  };
  const n=[0,.115,.12],b=[0,.078,-.1],m=[0,.095,-.1];
  for(const s of[-1,1]){
    const w=[s*.085,.108,-.1],i=[s*.012,.1,-.1],F=(p,q,r,c)=>{k.add(g([p,q,r]),c,0,k.m(0,0,0));k.add(g([p,r,q]),c,0,k.m(0,0,0))};
    F(n,i,w,'#fbfaf3');
    F(n,b,i,'#e4e2d6');
    for(let j=1;j<5;j++)k.bx(.026,.001,.002,s*(.022+j*.006),.1062,-.085+j*.02,'#9aa7ab')
  }
});

/* ---------- shelves to put them on ---------- */
const shelf={
  t_shelf:{n:'Wall shelf',w:1.1,d:.24,h:.2,wall:1,cost:[1,0,0],blurb:'An empty board on two brass brackets. Fill it with small things.',mk(k){
    board(k,1.1,.035,.22,0,0,.12,OAK,WOOD,.02);
    for(const s of[-1,1]){k.st([s*.38,-.02,.2],[s*.38,-.14,.015],.008,BRASS);k.st([s*.38,-.02,.015],[s*.38,-.15,.015],.008,BRASS);k.fine(()=>k.sp(.013,s*.38,-.15,.018,BRASS))}
  }},
  t_ledges:{n:'Two wall shelves',w:1.2,d:.24,h:.8,wall:1,at:1.32,cost:[2,0,0],blurb:'Two boards, one above the other, a little out of step.',mk(k){
    for(const[x,y]of[[-.12,-.25],[.12,.2]]){board(k,.94,.04,.22,x,y,.12,WALNUT,WOOD,.02);board(k,.94,.07,.02,x,y-.03,.015,WALNUT,WOOD,.008)}
  }},
  t_case:{n:'Open bookcase',w:1.2,d:.36,h:1.85,cost:[2,1,0],blurb:'Four empty shelves. What goes on them is up to you.',mk(k){
    for(const s of[-1,1])board(k,.035,1.85,.34,s*.58,.925,0,OAK,WOOD,.012);
    for(const y of[.09,.53,.97,1.41,1.83])board(k,1.13,.03,.33,0,y,0,OAK,WOOD,.008);
    k.bx(1.13,1.72,.012,0,.97,-.158,CREAM,0,0,0,0,WOOD);
    k.bx(1.13,.07,.02,0,.035,.12,INK)
  }},
  t_side:{n:'Sideboard',w:1.6,d:.44,h:.78,cost:[2,1,0],blurb:'Doors below, and a long clear top for the things you love.',mk(k){
    board(k,1.6,.035,.44,0,.762,0,WALNUT,WOOD,.02);
    board(k,1.54,.5,.4,0,.49,0,WALNUT,WOOD,.015);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.375;
      board(k,.36,.45,.02,x,.49,.205,'#e9dfc8',WOOD,.012);
      k.fine(()=>{for(let j=-3;j<4;j++)k.bx(.008,.41,.006,x+j*.045,.49,.217,'#cbbd9d',0,0,0,0,WOOD);k.sp(.012,x+(i%2?-1:1)*.15,.52,.226,BRASS)})
    }
    for(const x of[-.68,.68])for(const z of[-.15,.15])k.add(new T.CylinderGeometry(.02,.012,.24,12),BRASS,0,k.m(x,.12,z),METAL)
  }},
  t_plinth:{n:'Display stand',w:.4,d:.4,h:1,round:1,cost:[1,1,0],blurb:'Puts one thing in the spotlight.',mk(k){
    k.la([[0,0],[.19,0],[.19,.05],[.165,.06],[.16,.07],[.16,.92],[.165,.93],[.195,.94],[.195,.98],[.19,.985],[0,.985]],0,0,0,'#eceae3',0,40,15);
    k.to(.178,.004,0,.932,0,BRASS,0,PI/2,0,TAU,40)
  }},
  t_low:{n:'Clear low table',w:1.15,d:.62,h:.4,cost:[2,1,0],blurb:'Nothing on it. That part is up to you.',mk(k){
    board(k,1.15,.035,.62,0,.382,0,OAK,WOOD,.28);
    board(k,.88,.02,.4,0,.16,0,OAK,WOOD,.05);
    for(const x of[-1,1])for(const z of[-1,1])k.st([x*.46,0,z*.2],[x*.4,.366,z*.17],.017,WALNUT,10)
  }},
  t_round:{n:'Little round table',w:.46,d:.46,h:.56,round:1,cost:[1,1,0],blurb:'Goes beside a chair. Holds one lamp and one good book.',mk(k){
    lathe(k,[[0,.535],[.215,.535],[.228,.541],[.23,.55],[.225,.56],[0,.56]],0,0,0,WALNUT,WOOD,40);
    lathe(k,[[0,0],[.14,0],[.145,.008],[.13,.018],[.022,.026],[.016,.05],[.016,.5],[.05,.535],[0,.535]],0,0,0,BRASS,METAL,30)
  }}
};
Object.assign(all,shelf);
for(const id in all){const{cost,blurb,...I}=all[id];ITEMS[id]=I}
const L=Object.keys(all),from=(a,b)=>L.slice(L.indexOf(a),L.indexOf(b)+1);
return{
  TABS:{shelve:['Shelves to fill',...Object.keys(shelf)],small:['For desk and shelf',...from('t_books','t_cup')],cozy:['Cozy things',...from('t_candles','t_clock')],play:['For fun',...from('t_chess','t_plane')]},
  COST:Object.fromEntries(L.map(id=>[id,all[id].cost])),
  BLURBS:Object.fromEntries(L.map(id=>[id,all[id].blurb]))
}
})();
