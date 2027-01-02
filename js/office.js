/* The office you walk out of at the start of a new game: your cubicle, the hall, Jerry's office and the elevator.
   OFFICE.rooms(k) adds everything that never moves to a Kit. OFFICE.parts are the things that do: at (where), mk(k).
   OFFICE.pictures are flat pictures (screens, posters): at, w, h, ry, draw(x,W,H).
   OFFICE.walls are boxes you can't walk through: [x from, x to, z from, z to].
   The hall runs along z with its middle at x = 0, so the ceiling lamps line up with the light in rooms (every 5 m).
   Your cubicle is on the left of the hall (x -4.2 to -1.1, z -1.5 to 1.5), the elevator at z = 4, Jerry behind the glass at z = -9.
   js/game/intro.js plays it. Load after furniture.js. One global: OFFICE. */
const OFFICE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS;
const WALL='#ece5d8',TRIM='#d8d2c4',CLOTH='#3f8088',FLOOR='#93694a',RUG='#4c6470',STEEL='#b9c2c4',DARK='#2a2f33',PLAST='#e9e5da',DESK='#b98a5e',PAPER='#f2efe6',WOOD='#7b5233';
const TOP=2.75,L=-4.2,RT=1.4,END=4,GLASS=-9,BACK=-13,DESKY=.74;
const both=f=>{f(1);f(-1)};

/* ---- shapes used more than once ---- */
// a box standing on y, with corners of radius r seen from above and a thin soft edge. k.rb has thicker edges, for bigger things
function rb(k,w,h,d,r,x,y,z,c,ry=0,g=0,kd){
  const e=Math.min(.01,h*.24,w*.2,d*.2),a=w/2-e,b=d/2-e,q=Math.max(.001,Math.min(r,a-.001,b-.001)),s=new T.Shape;
  s.moveTo(-a+q,-b);s.lineTo(a-q,-b);s.absarc(a-q,-b+q,q,-PI/2,0);s.lineTo(a,b-q);s.absarc(a-q,b-q,q,0,PI/2);
  s.lineTo(-a+q,b);s.absarc(-a+q,b-q,q,PI/2,PI);s.lineTo(-a,-b+q);s.absarc(-a+q,-b+q,q,PI,PI*1.5);
  const o=new T.ExtrudeGeometry(s,{depth:h-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:2,curveSegments:r>.04?8:4});
  o.rotateX(-PI/2).translate(0,e,0);
  k.add(o,c,g,k.m(x,y,z,0,ry),kd)
}
function partition(k,x0,z0,x1,z1,h=1.42){ // a padded cubicle wall between two spots
  const w=Math.hypot(x1-x0,z1-z0),ry=Math.atan2(-(z1-z0),x1-x0);
  k.at((x0+x1)/2,0,(z0+z1)/2,ry,()=>{
    rb(k,w,h-.12,.05,.01,0,.08,0,CLOTH,0,0,17);
    rb(k,w+.05,.035,.085,.015,0,h-.04,0,DESK,0,0,29);
    k.bx(w,.08,.06,0,.05,0,TRIM);
    both(s=>k.bx(.05,h-.04,.07,s*w/2,h/2-.02,0,TRIM));
    // seams in the padding
    k.fine(()=>{for(let i=1;i<Math.round(w/.75);i++)k.bx(.006,h-.16,.054,-w/2+i*w/Math.round(w/.75),h/2,0,'#2f6970',0,0,0,0,17)})
  })
}
function desk(k,x,z,w,d,ry=0){
  k.at(x,0,z,ry,()=>{
    rb(k,w,.04,d,.02,0,DESKY-.04,0,DESK,0,0,29);
    both(s=>k.bx(.04,DESKY-.05,d-.1,s*(w/2-.06),(DESKY-.05)/2,0,TRIM));
    k.bx(w-.1,.3,.02,0,.55,-d/2+.06,TRIM)
  })
}
function drawers(k,x,z,ry=0){
  k.at(x,0,z,ry,()=>{
    rb(k,.42,.62,.5,.02,0,.04,0,PLAST);
    for(const y of[.14,.34,.54])k.at(0,y,.25,0,()=>{rb(k,.37,.17,.02,.01,0,-.08,0,'#c9c5b6');k.bx(.14,.015,.02,0,.03,.02,STEEL)})
  })
}
function screen(k,x,y,z,ry=0,w=.56,h=.34){ // a monitor. Its picture is separate
  k.at(x,y,z,ry,()=>{
    rb(k,.24,.02,.18,.05,0,0,-.03,DARK);
    k.bx(.05,.2,.03,0,.11,-.06,DARK);
    rb(k,w+.04,h+.05,.035,.015,0,.13,-.03,DARK)
  })
}
function folderBox(k,x,y,z,ry=0){ // a banker's box with a desk's worth of someone's life in it
  k.at(x,y,z,ry,()=>{
    const c='#c79f6d';
    k.bx(.4,.02,.3,0,.01,0,c);
    both(s=>{k.bx(.4,.24,.01,0,.12,s*.15,c);k.bx(.01,.24,.3,s*.2,.12,0,c);k.bx(.1,.03,.012,0,.17,s*.151,'#5d4227')});
    k.bx(.3,.2,.02,-.02,.17,-.08,PAPER,0,.05,.1);
    k.bx(.3,.2,.02,.02,.16,-.04,'#6f97a8',0,-.04,.06);
    k.cy(.045,.035,.11,.12,.22,.05,'#e8e4da',0,18);
    cactus(k,-.1,.15,.06)
  })
}
function cactus(k,x,y,z){ // one plant with two arms, in a pot
  k.at(x,y,z,.5,()=>{
    const G='#5f8f4e';
    k.la([[0,0],[.04,0],[.05,.085],[.056,.085],[.056,.105],[.046,.105],[.045,.09],[0,.09]],0,0,0,'#a7583c',0,24);
    k.cy(.045,.045,.004,0,.092,0,'#4a3626',0,20);
    k.cap(.03,.13,0,.175,0,G);
    k.pipe([[.015,.15,0],[.055,.155,0],[.066,.175,0],[.066,.205,0]],.014,G);
    k.sp(.0145,.066,.206,0,G,0,1,1,1,12);
    k.pipe([[-.015,.18,0],[-.05,.184,0],[-.06,.2,0],[-.06,.225,0]],.0125,G);
    k.sp(.013,-.06,.226,0,G,0,1,1,1,12);
    // ribs, and a flower on top
    for(let i=0;i<10;i++){const a=i*TAU/10;k.st([S(a)*.0295,.1,C(a)*.0295],[S(a)*.0295,.24,C(a)*.0295],.0028,'#86ad6c',5)}
    k.sp(.014,0,.272,0,'#e8637c',0,1,.7,1,10)
  })
}
function plantPot(k,x,z,s=1,sad=0){
  k.at(x,0,z,0,()=>{
    k.la([[0,0],[.15*s,0],[.19*s,.36*s],[.17*s,.36*s],[.16*s,.3*s],[0,.3*s]],0,0,0,'#e6e2d8',0,28);
    k.cy(.16*s,.16*s,.01,0,.31*s,0,'#3b2c20',0,20);
    for(let i=0;i<11;i++){
      const a=i*2.4,l=(.55+.3*S(i*3.7))*s,b=(.25+.12*(i%3)+sad*.2)*s,q=[[0,.3*s,0],[S(a)*b*.4,.3*s+l*.7,C(a)*b*.4],[S(a)*b,.3*s+l*(1-sad*.5),C(a)*b]];
      k.pipe(q,.008*s,sad?'#8f8a4c':'#4f7d43');
      k.sp(.13*s,...q[2],sad?'#a39a55':i%2?'#5c9a4e':'#4c8743',0,.34,.12,1,12,sad?.8:.4,a)
    }
  })
}
function frame(k,x,y,z,ry,w,h,c=DARK){ // round a picture on a wall
  k.at(x,y,z,ry,()=>{
    k.bx(w+.05,.025,.03,0,h/2+.012,0,c);k.bx(w+.05,.025,.03,0,-h/2-.012,0,c);
    both(s=>k.bx(.025,h,.03,s*(w/2+.012),0,0,c))
  })
}
function officeChair(k,c='#2c6f78'){ // around its own foot, facing +z
  for(let i=0;i<5;i++){
    const a=i*TAU/5;
    k.pipe([[0,.13,0],[S(a)*.16,.12,C(a)*.16],[S(a)*.29,.07,C(a)*.29]],.022,DARK);
    k.sp(.035,S(a)*.29,.035,C(a)*.29,'#11181b',0,1,1,1,10)
  }
  k.cy(.03,.03,.36,0,.3,0,STEEL,0,14);
  rb(k,.5,.09,.48,.12,0,.45,0,c,0,0,17);
  rb(k,.46,.6,.07,.03,0,.6,-.25,c,0,0,17);rb(k,.36,.34,.03,.012,0,.78,-.21,c=='#4a2a22'?'#5d372c':'#37848e',0,0,17);
  k.pipe([[0,.46,-.1],[0,.5,-.3],[0,.72,-.3]],.025,DARK);
  both(s=>{k.pipe([[s*.2,.47,0],[s*.29,.5,0],[s*.29,.68,0]],.018,DARK);rb(k,.07,.03,.26,.03,s*.29,.67,.02,DARK)})
}

/* ---- everything that stands still ---- */
const WINDOWS=[[-6.4],[-2.6],[1.2]].map(([z])=>({z,w:2.96})),SILL=.55,HEAD=2.52;
function rooms(k){
  k.indoor=true;
  const w=RT-L,mx=(RT+L)/2,len=END-BACK,mz=(END+BACK)/2;
  k.bx(w,.1,len,mx,-.05,mz,FLOOR,0,0,0,0,16);
  CUBICLE.desk(k,DESKY);
  CUBICLE.hall(k,{TOP,L,RT,END,GLASS,BACK});
  // carpet in the cubicles, in squares: a slightly different one here and there
  for(const z of[0,-3,-6])for(let i=0;i<5;i++)for(let j=0;j<5;j++)k.bx(.598,.012,.592,L+.34+i*.6,.006,z-1.19+j*.595,(i*7+j*3-z)%5?RUG:'#567280',0,0,0,0,17);
  // walls
  k.bx(.1,TOP,len,L-.05,TOP/2,mz,WALL);
  k.bx(w,TOP,.1,mx,TOP/2,BACK-.05,WALL);
  // the side with the windows: below, above and between them
  k.bx(.1,SILL,len,RT+.05,SILL/2,mz,WALL);
  k.bx(.1,TOP-HEAD,len,RT+.05,(TOP+HEAD)/2,mz,WALL);
  let z0=BACK;
  for(const q of[...WINDOWS,{z:END,w:0}]){
    const z1=q.z-q.w/2;
    k.bx(.1,HEAD-SILL,z1-z0,RT+.05,(HEAD+SILL)/2,(z0+z1)/2,WALL);
    z0=q.z+q.w/2
  }
  for(const q of WINDOWS){
    const y=(HEAD+SILL)/2,t=HEAD-SILL;
    rb(k,.26,.04,q.w+.08,.02,RT-.02,SILL-.02,q.z,DESK,0,0,29);
    both(s=>k.bx(.09,t,.05,RT+.05,y,q.z+s*(q.w/2-.02),PLAST));
    both(s=>k.bx(.05,t,.035,RT+.05,y,q.z+s*q.w/6,DARK));
    k.bx(.09,.05,q.w,RT+.05,HEAD-.02,q.z,DARK);
    k.bx(.02,t,q.w-.04,RT+.045,y,q.z,'#fff3d9',.45); // only daylight behind the blinds
    // blinds, shut. The view is for people with a corner office. They glow a little, because it is a nice day out there
    const n=Math.floor((HEAD-SILL-.13)/.048);
    rb(k,.07,.055,q.w,.008,RT-.055,HEAD-.05,q.z,PLAST);
    for(let i=0;i<n;i++){
      k.bx(.056,.0035,q.w-.03,RT-.055,HEAD-.085-i*.048,q.z,'#e5d6b6',.1,0,0,-1.3);
      k.bx(.002,.0055,q.w-.05,RT-.079,HEAD-.0575-i*.048,q.z,'#ffe9b8',.85) // the sun finds the gap
    }
    rb(k,.05,.022,q.w-.06,.006,RT-.055,HEAD-.1-n*.048,q.z,PLAST);
    for(const s of[-.86,-.3,.3,.86])for(const x of[-.028,.028])k.st([RT-.055+x,HEAD-.05,q.z+s*q.w/2],[RT-.055+x,HEAD-.1-n*.048,q.z+s*q.w/2],.0016,'#d5cfc0',4);
    k.st([RT-.1,HEAD-.05,q.z-q.w/2+.12],[RT-.1,1.35,q.z-q.w/2+.12],.004,PAPER,6);k.sp(.011,RT-.1,1.34,q.z-q.w/2+.12,PAPER,0,1,1.6,1,8)
  }
  // skirting
  k.bx(.02,.12,len,L+.01,.06,mz,DESK,0,0,0,0,29);k.bx(.02,.12,len,RT-.01,.06,mz,DESK,0,0,0,0,29);k.bx(w,.12,.02,mx,.06,BACK+.01,DESK,0,0,0,0,29);
  // walnut slats round the elevator, and a line of light over them
  for(let i=0;i<46;i++){const x=L+.03+i*.122;if(Math.abs(x)>.76&&x<RT)k.bx(.075,2.32,.03,x,1.16,END-.012,i%7==3?'#8a5b37':'#7b5233',0,0,0,0,29)}
  k.bx(w,.03,.05,mx,2.345,END-.02,'#ffe6bd',1);
  // the end with the elevator
  for(const[a,b]of[[L,-.69],[.69,RT]])k.bx(b-a,TOP,.12,(a+b)/2,TOP/2,END+.06,WALL); // it ends inside the steel, so no two sides lie in one plane
  k.bx(1.38,TOP-2.19,.12,0,(TOP+2.19)/2,END+.06,WALL);
  both(s=>k.bx(.08,2.11,.18,s*.69,1.055,END+.05,STEEL,0,0,0,0,0));
  k.bx(1.46,.12,.18,0,2.17,END+.05,STEEL,0,0,0,0,0);
  k.bx(1.3,.012,.2,0,.004,END+.06,STEEL,0,0,0,0,0);
  rb(k,.13,.3,.02,.012,.9,.99,END-.04,STEEL,0,0,2);k.cy(.036,.036,.012,.9,1.14,END-.052,DARK,0,24,PI/2);
  k.bx(.05,.006,.004,.9,1.245,END-.052,DARK);k.bx(.05,.006,.004,.9,1.035,END-.052,DARK);
  k.bx(.3,.14,.03,0,2.48,END-.01,DARK);
  // inside the elevator: wood panels, a rail, a mirror that has seen things
  k.bx(1.7,.06,1.7,0,-.025,END+.97,'#4b4038',0,0,0,0,17);
  both(s=>{k.bx(.06,2.4,1.7,s*.85,1.2,END+.97,WOOD,0,0,0,0,29);k.st([s*.77,.95,END+.25],[s*.77,.95,END+1.7],.018,STEEL,12)});
  k.bx(1.7,2.4,.06,0,1.2,END+1.82,WOOD,0,0,0,0,29);
  k.bx(1.3,1,.02,0,1.55,END+1.78,'#a9b9bd',0,0,0,0,0);
  k.st([-.7,.95,END+1.73],[.7,.95,END+1.73],.018,STEEL,12);
  // the walls on both sides of the opening, where the doors slide away behind
  both(s=>k.bx(.23,2.4,.05,s*.775,1.2,END+.168,'#a9b2b4',0,0,0,0,0));
  k.bx(1.7,.3,.044,0,2.274,END+.168,'#a9b2b4',0,0,0,0,0);
  // seams in the wood, a kick plate, and a tiled floor with a brass edge
  both(s=>{for(const z of[.42,.97,1.52])k.bx(.004,2.3,.012,s*.819,1.2,END+z,DARK);k.bx(.006,.2,1.6,s*.818,.12,END+1,STEEL,0,0,0,0,2)});
  k.bx(1.64,.2,.006,0,.12,END+1.788,STEEL,0,0,0,0,2);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)k.bx(.375,.006,.375,-.58+i*.386,.006,END+.41+j*.386,(i+j)%2?'#6b5d50':'#8b7a68',0,0,0,0,21);
  // the panel with the floors: on the wall to your right, where a hand would look for it
  k.at(-.818,1.28,END+.62,PI/2,()=>{
    rb(k,.26,.62,.014,.012,0,-.31,0,STEEL,0,0,2);
    k.bx(.17,.075,.008,0,.235,.008,'#10181b');
    for(let i=0;i<5;i++)k.bx(.012,.03,.004,-.03+i*.015,.235,.013,'#ff8a4a',1);
    k.fine(()=>{
      for(let i=0;i<14;i++){const x=i%2?.05:-.05,y=.15-(i>>1)*.052;k.cy(.021,.021,.008,x,y,.009,DARK,0,20,PI/2);k.cy(.0175,.0175,.016,x,y,.011,i==12?'#ffcf86':PAPER,i==12?.8:0,20,PI/2)}
      for(const[x,c]of[[-.05,'#c0463a'],[.05,'#d9b45a']])k.cy(.022,.022,.018,x,-.245,.011,c,0,20,PI/2);
      for(let i=0;i<4;i++)k.sp(.006,(i%2?1:-1)*.115,(i>>1?1:-1)*.29,.014,DARK,0,1,1,.5,8)
    })
  });

  /* cubicles: yours, and two that are already empty */
  for(const z of[1.5,-1.5,-4.5,-7.5])partition(k,L+.02,z,-1.1,z);
  for(const z of[1.5,-1.5,-4.5])partition(k,-1.1,z-3+.02,-1.1,z-1.5);
  desk(k,-2.65,-1.08,3,.72);
  desk(k,-3.83,.35,2.1,.66,PI/2);
  drawers(k,-1.55,-1.12);
  // what is left of you here: files, notes, a photo of the sea
  k.at(-3.75,DESKY,.2,PI/2,()=>{
    for(let i=0;i<6;i++)k.bx(.31,.045,.23,(i%3-1)*.008,.023+i*.046,0,i%2?PAPER:['#b85a4a','#d9b45a','#4d7d8f'][i>>1],0,.05*S(i*4));
    k.bx(.3,.002,.21,.5,.002,.03,PAPER,0,.3);k.bx(.3,.002,.21,.62,.004,-.05,PAPER,0,-.1);
    k.cy(.04,.036,.1,-.45,.05,.05,DARK,0,18);
    for(let i=0;i<5;i++)k.st([-.45,.03,.05],[-.45+S(i*1.3)*.035,.17+i%2*.02,.05+C(i*1.3)*.035],.004,['#c0463a','#2d5f9a','#2a2d30','#e0b13c','#3b8a5a'][i],6)
  });
  k.fine(()=>{
    for(let i=0;i<7;i++)k.bx(.075,.075,.003,-3.35+i*.13+(i%2)*.02,1.12+.1*S(i*2.6),-1.468,['#f3dc6b','#f0a9b4','#a5dba0'][i%3],0,0,0,.1*S(i*5));
    // a desk lamp nobody has a bulb for, and a phone with one light on
    k.at(-1.45,DESKY,-1.1,-.3,()=>{
      rb(k,.2,.045,.2,.03,0,0,0,DARK);k.cap(.022,.16,-.07,.065,0,'#30363b',0,PI/2);k.sp(.006,.07,.05,-.06,'#ff5a4a',1,1,1,1,8);
      for(let i=0;i<9;i++)k.bx(.018,.008,.016,.015+i%3*.027,.047,.0+(i/3|0)*.027,PLAST);
      k.pipe([[-.07,.05,.1],[-.12,.02,.16],[-.2,.012,.12],[-.24,.012,.02]],.006,DARK)
    })
  });
  for(const z of[-3,-6]){
    desk(k,-2.65,z-1.08,3,.72);
    k.at(-2.5,DESKY,z-1.24,0,()=>screen(k,0,0,0,.35));
    folderBox(k,-2,DESKY,z-1,z==-3?.3:-.4);
    k.at(z==-3?-2.2:-3.1,0,z+.4,z==-3?.6:2.4,()=>officeChair(k))
  }
  // the printer's own little cabinet. It has seen three printers go
  k.at(PRINTER[0],0,PRINTER[2],PI,()=>{
    rb(k,.56,.4,.44,.015,0,.035,0,'#dcd7ca');both(s=>{rb(k,.255,.34,.015,.008,s*.133,.065,.222,'#e6e2d6');k.bx(.012,.08,.02,s*.03,.25,.235,STEEL)});
    k.bx(.5,.035,.38,0,.018,0,DARK)
  });
  // the corner by the elevator: a water cooler, a sad plant, the copier
  k.at(-1.5,0,3.65,PI,()=>{
    rb(k,.32,1,.32,.03,0,0,0,'#e8e6de');k.bx(.24,.2,.02,0,.72,.16,DARK);
    both(s=>k.bx(.03,.04,.05,s*.05,.78,.19,s>0?'#c0463a':'#3f7fb0'));
    k.la([[0,0],[.05,0],[.06,.04],[.14,.12],[.14,.38],[.13,.42],[0,.43]],0,1,0,'#a9d3df',.05,28,21)
  });
  plantPot(k,1.05,3.45,1.05,1);
  k.at(-3.3,0,3.4,PI,()=>{
    rb(k,.95,.75,.62,.03,0,.06,0,PLAST);rb(k,.95,.18,.62,.04,0,.84,0,'#b9bbb6');rb(k,.9,.1,.58,.04,0,1.03,-.02,PLAST);
    k.bx(.26,.02,.14,.28,1.04,.3,DARK,0,0,.5);k.bx(.08,.012,.05,.25,1.055,.31,'#ff7a4a',.9,0,.5);
    for(const y of[.2,.45])k.bx(.8,.2,.02,0,y+.05,.31,'#c5c2b5');
    k.bx(.3,.003,.21,.2,1.14,.05,PAPER,0,.3)
  });
  // between the last cubicle and Jerry: filing cabinets
  for(let i=0;i<4;i++)k.at(-3.85+i*.52,0,-8.6,0,()=>{
    rb(k,.48,1.3,.55,.01,0,0,0,'#dcd7ca');
    for(let j=0;j<4;j++){rb(k,.43,.28,.02,.01,0,.05+j*.31,.28,'#e6e2d6');k.bx(.12,.015,.025,0,.24+j*.31,.3,STEEL);k.bx(.1,.035,.005,0,.29+j*.31,.293,PAPER)}
  });

  /* Jerry's office, behind glass */
  for(const[a,b]of[[L,-.5],[.5,RT]]){
    k.bx(b-a,.09,.07,(a+b)/2,.045,GLASS,DARK);k.bx(b-a,.07,.07,(a+b)/2,2.2,GLASS,DARK);
    for(const x of a==L?[a+.04,-2.35,b-.03]:[a+.03,b-.03])k.bx(.06,2.2,.07,x,1.1,GLASS,DARK);
    k.gl(new T.PlaneGeometry(b-a,2.1),k.m((a+b)/2,1.15,GLASS))
  }
  k.bx(1.1,.08,.09,0,2.2,GLASS,DARK);
  // a cork board for the employee of the month, screwed to the frame, so they hang flat
  rb(k,1.62,.68,.03,.008,-3.05,1.41,GLASS+.055,'#b98a58',0,0,17);frame(k,-3.05,1.75,GLASS+.06,0,1.6,.66,DESK);
  for(let i=0;i<3;i++){k.sp(.011,-3.55+i*.5,1.965,GLASS+.09,['#c0463a','#d9b45a','#3b8a5a'][i],0,1,1,1,10)}
  // a proper frame: a post on each side, a strip the door closes against, and a threshold
  both(s=>{k.bx(.05,2.2,.1,s*.515,1.1,GLASS,DARK);k.bx(.05,2.2,.025,s*.475,1.1,GLASS+.037,DARK)});
  k.bx(1,.05,.025,0,2.145,GLASS+.037,DARK);
  k.bx(1,.012,.12,0,.003,GLASS,STEEL,0,0,0,0,2);
  k.bx(w,TOP-2.23,.08,mx,(TOP+2.23)/2,GLASS,WALL);
  rb(k,2.1,.06,.95,.03,-1.6,.72,-11.1,WOOD,0,0,29);
  both(s=>rb(k,.5,.68,.8,.02,-1.6+s*.72,.04,-11.1,WOOD,0,0,29));
  k.bx(1,.5,.03,-1.6,.45,-10.72,WOOD,0,0,0,0,29);
  rb(k,1.5,.012,1.1,.1,-1.6,.002,-9.75,'#7d3440',0,0,17);
  k.at(-2.25,.78,-11.2,PI-.5,()=>screen(k,0,0,0,0,.5,.3));
  // a name plate, a putting mat, a trophy for something, and a very big mug
  rb(k,.34,.07,.05,.01,-1.45,.78,-10.72,'#c9a24b',0,0,2);
  k.fine(()=>{
    k.la([[0,0],[.05,0],[.05,.015],[.012,.03],[.012,.08],[.05,.12],[.06,.2],[.055,.2],[.04,.13],[0,.1]],-.85,.78,-11.35,'#d8b04e',0,24,2);
    k.la([[0,0],[.055,0],[.06,.02],[.06,.14],[.053,.14],[.053,.02],[0,.02]],-1.05,.78,-10.95,'#e8e4da',0,24);
    k.to(.04,.009,-.985,.85,-10.95,'#e8e4da',0,0);
    rb(k,.4,.015,2.2,.05,.95,.003,-11.4,'#3f8a4f',0,0,17);
    k.cy(.055,.055,.004,.95,.02,-12.2,'#10181b',0,20);k.sp(.021,.95,.04,-10.8,'#ffffff',0,1,1,1,14);
    k.st([1.3,.02,-10.9],[1.36,1,-10.75],.008,STEEL,8);k.bx(.1,.05,.03,1.27,.03,-10.92,STEEL,0,0,0,0,2)
  });
  rb(k,1.5,.85,.4,.02,-3.3,0,-12.75,WOOD,0,0,29);
  for(let i=0;i<14;i++)k.bx(.035+(i%3)*.012,.2+(i%4)*.02,.15,-3.9+i*.055,.95+(i%4)*.01,-12.75,['#7d3440','#2f4c5e','#c9a24b','#3f5a45','#d6d2c4'][i%5]);
  plantPot(k,-3.75,-9.6,1.25);
  frame(k,-1.35,1.75,BACK+.02,0,1.3,.8,'#c9a24b')
}
/* the ceiling is drawn on its own, so it doesn't shade the room from the one light */
const LAMPS=[2.5,0,-2.5,-5,-7.5];
function ceiling(k){
  k.indoor=true;
  const w=RT-L,mx=(RT+L)/2,len=END-BACK,mz=(END+BACK)/2;
  k.bx(w+.2,.08,len+.2,mx,TOP+.04,mz,'#f3ede0',.5);
  for(let i=1;i<w/.6;i++)k.bx(.022,.012,len,L+i*.6,TOP-.004,mz,'#ddd8cc',.24);
  for(let i=1;i<len/.6;i++)k.bx(w,.012,.022,mx,TOP-.004,BACK+i*.6,'#ddd8cc',.24);
  // one brown stain, right above your desk
  k.cy(.2,.2,.004,-2.9,TOP-.01,.3,'#b9a57c',.25,22);k.cy(.13,.13,.004,-2.75,TOP-.012,.42,'#a9946a',.25,20);
  k.bx(1.7,.06,1.7,0,2.42,END+.97,'#e8e2d2',.55)
}
const lampAt=[...LAMPS.flatMap(z=>[[0,z],[-2.8,z]]),[-1.4,-11.2]].filter(([x,z])=>z>GLASS+.5||z<GLASS-1);
const lamp=k=>{k.indoor=true;CUBICLE.louver(k);k.bx(.58,.02,1.18,0,0,0,'#fff4e0',1);k.bx(.62,.03,.02,0,0,.6,TRIM);k.bx(.62,.03,.02,0,0,-.6,TRIM);both(s=>k.bx(.02,.03,1.2,s*.3,0,0,TRIM))};

/* ---- what moves ---- */
// thin brass lines on the elevator doors
const leaf=(k,x,z)=>{for(const s of[-.21,.21])k.bx(.011,1.78,.006,x+s,1.09,z,'#b8923f',0,0,0,0,0);for(const y of[.2,1.98])k.bx(.431,.011,.006,x,y,z,'#b8923f',0,0,0,0,0)};
const PRINTER=[-1.95,.44,1.2];
const parts={
  printer:{at:PRINTER,mk:k=>{ // faces your desk. The base of it is at 0
    k.indoor=true;
    const a='#d8d3c4',b='#c3bdac';
    rb(k,.5,.19,.4,.025,0,.012,0,a);
    rb(k,.5,.05,.4,.02,0,.2,0,b);
    rb(k,.46,.06,.22,.02,0,.25,.08,a);rb(k,.4,.012,.3,.005,0,.31,.08,b,0,-.07);
    // where the paper never comes out, and the tray it says is empty
    k.bx(.34,.035,.02,.04,.165,-.196,'#14191c');rb(k,.34,.012,.12,.005,.04,.135,-.23,b,0,.15);
    k.bx(.4,.06,.012,0,.05,-.2,b);k.bx(.12,.012,.014,0,.07,-.206,DARK);
    rb(k,.3,.01,.22,.004,.02,.315,.12,PAPER);k.bx(.29,.2,.008,.02,.4,.21,b,0,0,.25);k.bx(.21,.24,.004,.02,.42,.2,PAPER,0,0,.25);
    k.bx(.115,.016,.09,-.17,.29,-.03,DARK);k.bx(.32,.088,.03,.0+.08*-1,.247,-.189,DARK);
    for(let i=0;i<4;i++)k.cy(.009,.009,.012,-.205+i*.023,.303,-.045,['#4fae5a','#d9b45a','#d9b45a','#e0463a'][i],i==3?1:.1,12);
    both(s=>{k.bx(.05,.014,.05,s*.2,.007,.15,DARK);k.bx(.05,.014,.05,s*.2,.007,-.15,DARK)});
    k.pipe([[.2,.08,.2],[.24,.05,.25],[.25,.02,.2]],.008,DARK)
  }},
  sheet:{mk:k=>{k.indoor=true;k.bx(.21,.0016,.297,0,0,0,'#f6f3ea');k.fine(()=>{for(const s of[1,-1])for(let i=0;i<7;i++)k.bx(.15-(i%3)*.03,.0004,.008,-(i%3)*.015,s*.001,-.1+i*.03,'#7d868a')})}},
  screen:{at:[-2.5,DESKY,-1.24],mk:k=>{k.indoor=true;screen(k,0,0,0)}},
  keyL:{at:[-2.5,DESKY,-.93],mk:k=>CUBICLE.half(-1)(k)},
  keyR:{at:[-2.5,DESKY,-.93],mk:k=>CUBICLE.half(1)(k)},
  cap:{mk:k=>{k.indoor=true;CUBICLE.cap(k,.0246,.0223,0,0,0,'#e8dfc4')}},
  stapler:{at:[-3.02,DESKY,-.95],mk:k=>{
    k.indoor=true;
    rb(k,.042,.014,.17,.012,0,0,0,DARK);
    rb(k,.036,.03,.165,.012,0,.022,-.002,'#b3261e',0,0,21);k.sp(.02,0,.04,.075,'#b3261e',0,.9,.8,.9,14);
    k.bx(.028,.012,.14,0,.02,0,STEEL,0,0,0,0,2)
  }},
  mug:{at:[-1.87,DESKY+.004,-.93],mk:k=>{
    k.indoor=true;
    k.la([[0,0],[.038,0],[.042,.008],[.042,.1],[.037,.1],[.037,.012],[0,.012]],0,0,0,'#f0ece0',0,28);
    k.to(.028,.007,.05,.052,0,'#f0ece0',0,0);
    k.cy(.0425,.0425,.03,0,.05,0,'#2d7f86',0,28);
    k.cy(.036,.036,.004,0,.085,0,'#2b160b',0,24)
  }},
  // the one Jerry carries about (js/game/jerry.js)
  bossMug:{at:[0,-9,0],mk:k=>{
    k.indoor=true;
    k.la([[0,0],[.038,0],[.042,.008],[.042,.1],[.037,.1],[.037,.012],[0,.012]],0,0,0,'#a5352c',0,28);
    k.to(.028,.007,.05,.052,0,'#a5352c',0,0);
    k.cy(.036,.036,.004,0,.085,0,'#2b160b',0,24)
  }},
  chair:{at:[-2.5,0,-.12],mk:k=>{k.indoor=true;officeChair(k)}},
  badge:{mk:k=>{
    k.indoor=true;
    rb(k,.06,.004,.09,.008,0,0,0,PAPER);
    k.bx(.045,.002,.03,0,.004,-.018,'#2d7f86');
    k.bx(.012,.004,.014,0,.003,-.045,STEEL);
    k.pipe([[0,.004,-.05],[.05,.006,-.1],[.12,.004,-.06],[.1,.005,.02]],.005,'#2d4f86')
  }},
  door:{at:[-.485,0,GLASS],mk:k=>{
    k.indoor=true;
    rb(k,.97,2.145,.045,.006,.485,.012,0,WOOD,0,0,29);
    both(s=>{
      for(const[y,h]of[[.18,.75],[1.12,.85]])rb(k,.68,h,.012,.02,.485,y,s*.024,'#8a5b37',0,0,29);
      k.sp(.03,.88,1.02,s*.07,'#c9a24b',0,1,1,1,16);k.cy(.012,.012,.07,.88,1.02,s*.04,'#c9a24b',0,12,PI/2)
    })
  }},
  // the two halves overlap a little in the middle, so nothing shows between them
  liftL:{at:[-.33,0,END+.05],mk:k=>{
    k.indoor=true;
    k.bx(.7,2.16,.025,0,1.08,0,'#b3bcbe',0,0,0,0,0);
    k.bx(.012,2.16,.03,.344,1.08,0,DARK);
    k.bx(.5,1.9,.006,-.02,1.09,-.014,'#c2cacb',0,0,0,0,0);
    leaf(k,-.02,-.018);
    leaf(k,.0,.0145)
  }},
  liftR:{at:[.33,0,END+.08],mk:k=>{k.indoor=true;k.bx(.7,2.16,.025,0,1.08,0,'#b3bcbe',0,0,0,0,0);k.bx(.5,1.9,.006,.04,1.09,-.014,'#c2cacb',0,0,0,0,0);leaf(k,.04,-.018);leaf(k,.02,.0145)}},
  button:{at:[.9,1.14,END-.058],mk:k=>{k.indoor=true;k.cy(.028,.028,.016,0,0,0,'#fff3d8',.12,22,PI/2)}},
  bossChair:{at:[-1.6,0,-12.05],mk:k=>{k.indoor=true;officeChair(k,'#4a2a22')}}
};

/* ---- pictures ---- */
const text=(x,t,cx,y,s,c,w=700,a='center')=>{x.font=`${w} ${s}px Saira,Arial,sans-serif`;x.textAlign=a;x.fillStyle=c;x.fillText(t,cx,y)};
const poster=(title,line,art)=>(x,W,H)=>{ // the kind every office has, with a caption that gives up halfway
  x.fillStyle='#14181c';x.fillRect(0,0,W,H);
  x.save();x.beginPath();x.rect(W*.07,H*.06,W*.86,H*.56);x.clip();art(x,W,H*.62);x.restore();
  text(x,title,W/2,H*.76,W*.115,'#f4efe2',600);
  line.split('|').forEach((t,i)=>text(x,t,W/2,H*(.85+i*.065),W*.052,'#b9bdbb',400))
};
const sky=(x,W,H,a,b)=>{const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.fillRect(0,0,W,H)};
const slide=(crack=0)=>(x,W,H)=>{
  x.fillStyle='#e9edf0';x.fillRect(0,0,W,H);x.fillStyle='#b8492f';x.fillRect(0,0,W,H*.075);
  text(x,'Q3 Synergy v14 FINAL final (2)',W*.02,H*.055,H*.045,'#fff',500,'left');
  x.fillStyle='#d5dbe0';x.fillRect(0,H*.075,W*.17,H);
  for(let i=0;i<5;i++){x.fillStyle=i==2?'#fff':'#eef1f3';x.fillRect(W*.02,H*(.11+i*.17),W*.13,H*.13);if(i==2){x.strokeStyle='#b8492f';x.lineWidth=3;x.strokeRect(W*.02,H*(.11+i*.17),W*.13,H*.13)}}
  x.fillStyle='#fff';x.fillRect(W*.2,H*.12,W*.77,H*.8);
  text(x,'Leveraging Our Learnings',W*.585,H*.25,H*.085,'#23404f',700);
  ['Do more with less','Then do the less with less','Circle back'].forEach((t,i)=>text(x,'•  '+t,W*.24,H*(.4+i*.12),H*.055,'#46535b',400,'left'));
  for(const[a,b,c]of[[0,3.9,'#2d7f86'],[3.9,5.3,'#e0a33c'],[5.3,6.28,'#b8492f']]){x.beginPath();x.moveTo(W*.8,H*.56);x.arc(W*.8,H*.56,H*.17,a,b);x.fillStyle=c;x.fill()}
  text(x,'Vibes, by quarter',W*.8,H*.82,H*.04,'#46535b',500);
  if(crack){
    x.fillStyle='#0b1014';x.globalAlpha=.55;x.fillRect(0,0,W,H);x.globalAlpha=1;x.strokeStyle='#dfe9ee';
    for(let i=0;i<17;i++){
      let X=W*.42,Y=H*.45,a=i*.37+S(i*7)*.2;
      x.lineWidth=2.4-i%3*.7;
      x.beginPath();
      x.moveTo(X,Y);
      for(let j=0;j<7;j++){a+=S(i*3+j*5)*.35;X+=C(a)*W*.09;Y+=S(a)*W*.09;x.lineTo(X,Y)}
      x.stroke()
    }
    for(const[a,c]of[[.12,'#4fe3ff'],[.61,'#ff4fd0'],[.64,'#7dff6b']]){x.fillStyle=c;x.fillRect(W*a,0,3,H)}
  }
};
const month=(m,i)=>(x,W,H)=>{ // it is always Jerry
  x.fillStyle='#f1eee4';x.fillRect(0,0,W,H);x.fillStyle='#2d5f7a';x.fillRect(0,0,W,H*.16);
  text(x,'EMPLOYEE OF THE MONTH',W/2,H*.105,W*.068,'#fff',700);
  sky(x,1,1,'#fff','#fff');x.fillStyle=['#a9c3cc','#c9b9a2','#b5c4a8'][i];x.fillRect(W*.16,H*.21,W*.68,H*.5);
  x.save();x.beginPath();x.rect(W*.16,H*.21,W*.68,H*.5);x.clip();
  x.fillStyle='#dfe5ea';x.beginPath();x.ellipse(W/2,H*.8,W*.3,H*.2,0,0,TAU);x.fill();
  x.fillStyle='#7a2f35';x.fillRect(W*.475,H*.6,W*.05,H*.2);
  x.fillStyle='#e0ad8d';x.beginPath();x.ellipse(W/2,H*.45,W*.13,H*.125,0,0,TAU);x.fill();
  x.fillStyle='#8a8077';both(s=>{x.beginPath();x.ellipse(W/2+s*W*.125,H*.43,W*.03,H*.055,0,0,TAU);x.fill()});
  x.fillStyle='#2a2320';both(s=>{x.beginPath();x.arc(W/2+s*W*.05,H*.44,W*.012,0,TAU);x.fill()});
  x.strokeStyle='#8a3f38';x.lineWidth=W*.012;x.beginPath();x.arc(W/2,H*.47,W*.06,.35,PI-.35);x.stroke();x.restore();
  text(x,'Jerry',W/2,H*.83,W*.12,'#23404f',700);text(x,m,W/2,H*.93,W*.07,'#6a7378',500)
};
// who reports to whom, on the whiteboard over the empty desk
const org=(x,W,H)=>{
  x.fillStyle='#f4f5f2';x.fillRect(0,0,W,H);x.strokeStyle='#aeb6b8';x.lineWidth=14;x.strokeRect(0,0,W,H);
  text(x,'NEW ORG CHART',W/2,H*.14,H*.085,'#24507a',700);
  x.strokeStyle='#33414a';x.lineWidth=4;
  const box=(t,a,b,w,c='#24507a',r=0)=>{x.save();x.translate(W*a,H*b);x.rotate(r);x.strokeStyle=c;x.strokeRect(-W*w/2,-H*.06,W*w,H*.12);text(x,t,0,H*.019,H*.05,c,600);x.restore()};
  const line=(a,b,c,d)=>{x.beginPath();x.moveTo(W*a,H*b);x.lineTo(W*c,H*d);x.stroke()};
  line(.5,.35,.5,.44);line(.19,.44,.81,.44);for(const a of[.19,.5,.81]){line(a,.44,a,.51);line(a,.63,a,.72)}line(.19,.72,.81,.72);line(.5,.72,.5,.8);
  box('JERRY',.5,.29,.24,'#24507a',-.01);box('JERRY (acting)',.19,.57,.28,'#24507a',.012);box('JERRY\'S IDEAS',.5,.57,.28,'#24507a',-.008);box('KAREN, HR',.81,.57,.28,'#24507a',.01);
  box('EVERYBODY\'S WORK: YOU',.5,.86,.56,'#b8392f',.006)
};
const pictures={
  // both are on your screen, and go where it goes
  desk:{at:[0,.325,-.007],w:.56,h:.34,px:[768,466],draw:slide()},
  broken:{at:[0,.325,-.006],w:.56,h:.34,px:[768,466],draw:slide(1),hide:1},
  wall:[
    {at:[RT-.012,1.6,-.7],w:.6,h:.8,ry:-PI/2,px:[420,560],draw:poster('SYNERGY','It means there are|fewer of you now.',(x,W,H)=>{
      sky(x,W,H,'#e88f4a','#5b2f55');
      x.fillStyle='#1c1622';
      for(let i=0;i<7;i++){x.beginPath();x.moveTo(i*W/6-50,H);x.lineTo(i*W/6,H*(.45+.2*S(i*2)));x.lineTo(i*W/6+60,H);x.fill()}
      x.fillStyle='#ffe3a8';
      x.beginPath();
      x.arc(W*.6,H*.4,W*.08,0,TAU);
      x.fill()
    })},
    {at:[RT-.012,1.6,-4.5],w:.6,h:.8,ry:-PI/2,px:[420,560],draw:poster('TEAMWORK','Because someone has|to do Jerry\'s slides.',(x,W,H)=>{
      sky(x,W,H,'#6fb2c9','#1d4c66');
      x.fillStyle='#e9f1f2';
      for(let i=0;i<3;i++){const y=H*(.42+i*.17),X=W*(.3+i*.16);x.beginPath();x.ellipse(X,y,W*.17,H*.035,0,0,TAU);x.fill();for(let j=0;j<4;j++){x.fillRect(X-W*.12+j*W*.07,y-H*.07,4,H*.13)}}
    })},
    {at:[L+.012,1.95,2.7],w:.6,h:.8,ry:PI/2,px:[420,560],draw:poster('HANG IN THERE','Dental starts after|your first ten years.',(x,W,H)=>{
      sky(x,W,H,'#a7cfa0','#3f6b52');
      x.fillStyle='#5a3b26';
      x.fillRect(0,H*.3,W,H*.05);
      x.fillStyle='#e6913f';
      x.beginPath();
      x.ellipse(W/2,H*.62,W*.1,H*.2,0,0,TAU);
      x.fill();
      x.beginPath();
      x.arc(W/2,H*.42,W*.09,0,TAU);
      x.fill();
      both(s=>{x.fillRect(W/2+s*W*.07-6,H*.3,12,H*.22);x.beginPath();x.moveTo(W/2+s*W*.09,H*.42);x.lineTo(W/2+s*W*.085,H*.3);x.lineTo(W/2+s*W*.02,H*.36);x.fill()});
      x.fillStyle='#1d2422';
      both(s=>{x.beginPath();x.arc(W/2+s*W*.035,H*.42,5,0,TAU);x.fill()})
    })},
    {at:[PRINTER[0]+.02,1.09,1.468],w:.36,h:.25,ry:PI,rz:.03,px:[504,350],draw:(x,W,H)=>{
      x.fillStyle='#f6f1dc';
      x.fillRect(0,0,W,H);
      x.fillStyle='#c0463a';
      x.fillRect(0,0,W,H*.2);
      text(x,'NOTICE',W/2,H*.15,H*.13,'#fff',700);
      text(x,'Do NOT kick the printer.',W/2,H*.42,H*.105,'#1c2226',700);
      text(x,'It can feel fear, and',W/2,H*.59,H*.085,'#1c2226',500);
      text(x,'then it prints in landscape.',W/2,H*.7,H*.085,'#1c2226',500);
      text(x,'— Facilities (outsourced)',W/2,H*.89,H*.07,'#6a7378',500)
    }},
    {at:[.8175,1.5,END+1.245],w:.5,h:.66,ry:-PI/2,px:[420,560],draw:(x,W,H)=>{
      sky(x,W,H,'#23404f','#10202a');
      text(x,'THIS ELEVATOR',W/2,H*.16,W*.105,'#f4efe2',700);
      text(x,'IS GOING PLACES.',W/2,H*.25,W*.105,'#f4efe2',700);
      x.fillStyle='#e0a33c';
      for(let i=0;i<4;i++)x.fillRect(W*(.2+i*.16),H*(.62-i*.075),W*.12,H*(.05+i*.075));
      x.strokeStyle='#e0463a';
      x.lineWidth=W*.02;
      x.beginPath();
      x.moveTo(W*.18,H*.36);
      x.lineTo(W*.8,H*.62);
      x.stroke();
      text(x,'Ask your manager if you are, too.',W/2,H*.78,W*.056,'#cfd6d4',500);
      text(x,'Last inspected: we\'ll circle back.',W/2,H*.9,W*.045,'#8fa0a4',400)
    }},
    // the postcard over your desk
    {at:[-1.75,1.12,-1.468],w:.24,h:.16,ry:.0,rz:-.05,px:[360,240],draw:(x,W,H)=>{
      sky(x,W,H*.6,'#8fd0e6','#fbe7c0');
      x.fillStyle='#1f8f9c';
      x.fillRect(0,H*.55,W,H*.45);
      x.fillStyle='#157080';
      x.fillRect(0,H*.75,W,H*.25);
      x.fillStyle='#fff';
      x.beginPath();
      x.moveTo(W*.6,H*.55);
      x.lineTo(W*.6,H*.2);
      x.lineTo(W*.75,H*.52);
      x.fill();
      x.fillStyle='#c65f3f';
      x.fillRect(W*.52,H*.55,W*.22,H*.05);
      text(x,'Wish you were here',W*.5,H*.93,W*.075,'#fff',700)
    }},
    {at:[0,2.515,2.172],w:.42,h:.15,ry:PI,px:[420,150],draw:(x,W,H)=>{
      x.fillStyle='#1f7a4c';
      x.fillRect(0,0,W,H);
      text(x,'EXIT',W*.4,H*.76,H*.72,'#f4fff4',700);
      x.fillStyle='#f4fff4';
      x.beginPath();
      x.moveTo(W*.7,H*.42);
      x.lineTo(W*.82,H*.42);
      x.lineTo(W*.82,H*.22);
      x.lineTo(W*.95,H*.5);
      x.lineTo(W*.82,H*.78);
      x.lineTo(W*.82,H*.58);
      x.lineTo(W*.7,H*.58);
      x.fill()
    }},
    {at:[L+.02,1.92,-3.05],w:1.3,h:.78,ry:PI/2,px:[832,500],draw:org},
    ...['October','November','December'].map((m,i)=>({at:[L+.012+.0,1.75,-8.2],w:.34,h:.46,px:[300,406],draw:month(m,i),i}))
  ],
  plate:{at:[-1.45,.815,-10.692],w:.32,h:.055,px:[512,88],draw:(x,W,H)=>{x.fillStyle='#caa450';x.fillRect(0,0,W,H);text(x,'JERRY  ·  SENIOR VICE MANAGER',W/2,H*.68,H*.46,'#2a1d0a',700)}},
  chart:{at:[-1.35,1.75,BACK+.012],w:1.3,h:.8,px:[780,480],draw:(x,W,H)=>{
    x.fillStyle='#f6f3ea';
    x.fillRect(0,0,W,H);
    text(x,'JERRY\'S BONUS',W/2,H*.15,H*.1,'#23404f',700);
    x.strokeStyle='#8a9399';
    x.lineWidth=3;
    x.beginPath();
    x.moveTo(W*.1,H*.2);
    x.lineTo(W*.1,H*.88);
    x.lineTo(W*.93,H*.88);
    x.stroke();
    x.strokeStyle='#3b8a5a';
    x.lineWidth=12;
    x.beginPath();
    x.moveTo(W*.12,H*.8);
    x.lineTo(W*.35,H*.7);
    x.lineTo(W*.5,H*.62);
    x.lineTo(W*.7,H*.38);
    x.lineTo(W*.9,H*.22);
    x.stroke();
    x.strokeStyle='#b8492f';
    x.lineWidth=6;
    x.beginPath();
    x.moveTo(W*.12,H*.42);
    x.lineTo(W*.4,H*.6);
    x.lineTo(W*.65,H*.74);
    x.lineTo(W*.9,H*.84);
    x.stroke();
    text(x,'everyone else',W*.8,H*.72,H*.055,'#b8492f',500)
  }},
  boss:{at:[-2.25,1.105,-11.2],w:.5,h:.3,ry:PI-.5,px:[400,240],draw:(x,W,H)=>{
    x.fillStyle='#1d6b3a';
    x.fillRect(0,0,W,H);
    for(let i=0;i<7;i++){
      x.fillStyle='#fff';
      for(let j=0;j<=i;j++){x.fillStyle=j==i?'#fff':'#2f4f9a';x.fillRect(W*(.04+i*.135),H*(.3+j*.06),W*.11,H*.24);x.strokeStyle='#16502b';x.strokeRect(W*(.04+i*.135),H*(.3+j*.06),W*.11,H*.24)}
    }
  }},
  // what the printer has to say, and the page it had in it all along
  jam:{at:[-.08,.247,-.2045],w:.3,h:.072,ry:PI,px:[600,144],live:1,say:(x,W,H,n)=>{
    x.fillStyle='#b4d070';x.fillRect(0,0,W,H);
    const[a,b]=[['Cannot print in black.','Please buy more yellow.'],['Thank you','for your feedback.'],['Now printing','1 of 400.']][n];
    text(x,a,W/2,H*.44,H*.34,'#1d2a14',700);text(x,b,W/2,H*.84,H*.34,'#1d2a14',700)
  }},
  page:{at:[0,-9,0],w:.42,h:.297,px:[840,594],draw:(x,W,H)=>{slide()(x,W,H);x.fillStyle='#b8492f';x.fillRect(0,0,W,H*.12);text(x,'Q3 Synergy v15',W/2,H*.09,H*.085,'#fff',700)}},
  floor:{at:[0,2.48,END-.027],w:.28,h:.12,ry:PI,px:[224,96],live:1}
};
pictures.wall.forEach(q=>{if(q.i!=null)q.at=[-3.55+q.i*.5,1.75,GLASS+.082]});

/* ---- where you can't walk ---- */
const walls=[
  [L-1,L+.02,BACK-1,END+3],[RT,RT+1,BACK-1,END],[L-1,RT+1,BACK-1,BACK],       // round the outside
  [L,-.65,END,END+3],[.65,RT+1,END,END+3],[-1,1,END+1.75,END+3],                // the elevator
  [L,-1.1,1.47,1.53],[L,-1.1,-1.53,-1.47],[L,-1.1,-4.53,-4.47],[L,-1.1,-7.53,-7.47],
  [-1.13,-1.07,-1.48,0],[-1.13,-1.07,-4.48,-3],[-1.13,-1.07,-7.48,-6],
  [L,-1.15,-1.5,-.72],[L,-3.5,-.72,1.4],[L,-1.15,-4.5,-3.72],[L,-1.15,-7.5,-6.72], // desks
  [PRINTER[0]-.28,PRINTER[0]+.28,.96,1.5],[L,-2,-8.95,-8.3],[-1.7,-1.3,3.45,END],[-3.8,-2.8,3.05,END],[.8,1.3,3.2,END],
  [L,-.5,GLASS-.05,GLASS+.05],[.5,RT,GLASS-.05,GLASS+.05],[-2.65,-.55,-11.58,-10.6],[-4.1,-2.5,-13,-12.5],[-4,-3.5,-9.9,-9.3]
];
const bits={rb,text,sky,frame,plantPot,both,screen}; // for the bank and the pier
return{bits,WINDOWS,rooms,ceiling,lamp,lampAt,parts,pictures,walls,TOP,END,GLASS,DESKY,L,RT,BACK}
})();
