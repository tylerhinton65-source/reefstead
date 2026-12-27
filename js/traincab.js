/* The driver's cab of a monorail train, seen from inside. It stands in for the front car while you drive: same size, same place
   (origin on the rail, front at +z, floor at y .95, the middle of the hull at y 1.42). js/game/train.js holds the rules. */
const CABKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,C:{CRM,STL,DRK,COR,AMB,YEL,LIM}}=MODELS;
// the same pearl, silver and mint as outside (js/monorail.js)
const HUL='#e6eceb',GRY='#aab8bc',PET='#4a5f68',TEA='#7ff0d0';
const R=1.07,Y=1.42,FLOOR=.95,WALL='#d9d6cb',NAVY='#0d3a44',WARM='#ffe2b4',WOOD='#b98552',BRASS='#d0a556';
const EYE=[0,2.02,.42];
const LEVER=[.52,1.32,1.12],DIAL=[0,1.5,1.335];
// the hull tapers to the nose like this: how far from the middle, how far forward
const NOSE=[[1.07,1.05],[.98,1.7],[.73,2.3],[.4,2.6],[.1,2.74]];

/* a strip of the round hull between two angles from the top, facing in */
function shell(a0,a1,z0,z1,r=R){
  const n=Math.max(2,Math.ceil(Math.abs(a1-a0)/.12)),p=[],m=[],u=[],ix=[],g=new T.BufferGeometry;
  for(let i=0;i<=n;i++){
    const a=a0+(a1-a0)*i/n;
    for(const z of[z0,z1]){p.push(S(a)*r,Y+C(a)*r,z);m.push(-S(a),-C(a),0);u.push(i/n,z===z0?0:1)}
    if(i){const q=i*2;a1>a0?ix.push(q-2,q,q-1,q-1,q,q+1):ix.push(q-2,q-1,q,q-1,q+1,q)}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(m,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(ix);
  return g
}
function seat(k,x,z,c,turn=0){
  k.at(x,FLOOR,z,turn,()=>{
    k.rb(.52,.14,.5,.06,0,.44,0,c);
    k.rb(.52,.66,.13,.06,0,.82,-.25,c);
    k.rb(.34,.18,.12,.05,0,1.22,-.26,CRM);
    k.cy(.05,.05,.38,0,.2,0,STL,0,14);
    k.cy(.18,.21,.05,0,.025,0,DRK,0,24);
    k.fine(()=>{for(const s of[-1,1])k.bx(.02,.02,.44,s*.17,.515,0,DRK)})
  })
}
function cab(k){
  k.indoor=true;
  const add=(g,c,glow=0,kind)=>k.add(g,c,glow,null,kind);
  // floor, ceiling and the walls under and over the windows
  k.bx(2,.08,4.4,0,FLOOR-.04,-.3,'#46606a',0,0,0,0,18);
  k.bx(.05,.012,3.6,-.36,FLOOR+.006,-.5,TEA,.9);
  k.bx(.05,.012,3.6,.36,FLOOR+.006,-.5,TEA,.9);
  add(shell(-.62,.62,-2.4,1.05),WALL,0,15);
  for(const s of[-1,1]){
    add(shell(s*1.62,s*2.2,-2.4,1.05),PET);
    add(shell(s*.62,s*.72,-2.4,1.05),HUL);
    add(shell(s*1.52,s*1.62,-2.4,1.05),HUL);
    // the long side window, in three panes
    k.gl(new T.CylinderGeometry(R+.02,R+.02,3.4,14,1,true,s>0?PI-1.6:PI+.68,.92),k.m(0,Y,-.68,PI/2));
    for(const z of[-2.36,-1.2,-.06,1.02]){const L=[];for(let i=0;i<=5;i++){const a=s*(.68+i*.18);L.push([S(a)*(R-.02),Y+C(a)*(R-.02),z])}k.pipe(L,z>1||z<-2?.055:.035,PET)}
    k.pipe([[s*.98,1.36,-2.2],[s*.98,1.36,.8]],.025,STL);
    k.rb(.12,.05,3.3,.02,s*1,1.3,-.68,WOOD,0,0,29)
  }
  // light along the ceiling
  k.bx(.34,.03,2.9,0,Y+R-.05,-.75,WARM,1);
  for(const s of[-1,1])k.bx(.04,.05,3.1,s*.24,Y+R-.07,-.75,GRY);
  // the wall behind, with the door to the next car
  k.at(0,0,-2.4,0,()=>{
    k.cy(R+.02,R+.02,.08,0,Y,0,WALL,0,48,PI/2);
    k.rb(.86,1.36,.06,.1,0,1.65,.05,PET);
    k.rb(.44,.6,.05,.08,0,1.88,.075,NAVY);
    k.bx(.05,.2,.06,.32,1.5,.1,COR);
    k.bx(.8,.04,.03,0,2.4,.08,TEA,1)
  });
  // the glass nose and its frames
  k.gl(new T.LatheGeometry(NOSE.map(([r,z])=>new T.Vector2(r,z)),44),k.m(0,Y,0,PI/2,0,0,1,1,.98));
  k.to(R,.06,0,Y,1.05,HUL,0,0,0,TAU,60);
  for(const a of[-1.35,-.55,.55,1.35])k.pipe(NOSE.map(([r,z])=>[S(a)*r,Y+C(a)*r*.98,z]),.026,PET);
  k.cy(.13,.1,.05,0,Y,2.74,PET,0,24,PI/2);
  // below the glass the nose is closed
  add(shell(1.75,TAU-1.75,1.05,1.75,1),PET);
  k.rb(1.5,.06,1.3,.2,0,1.08,1.75,PET);
  // the driver's desk
  k.rb(1.72,.5,.5,.1,0,1.02,1.28,PET);
  k.at(0,1.34,1.3,0,()=>{
    k.bx(1.62,.05,.5,0,0,0,GRY,0,0,.5);
    k.bx(1.62,.025,.02,0,-.12,-.235,TEA,1)
  });
  // two screens beside the dial: a map of the line and the state of the train
  for(const s of[-1,1])k.at(s*.5,1.52,1.42,s*.22,()=>{
    k.rb(.5,.3,.05,.04,0,0,0,DRK);
    k.bx(.44,.24,.02,0,0,-.03,NAVY);
    if(s<0){
      k.pipe([[-.17,-.05,-.045],[-.06,.05,-.045],[.07,-.02,-.045],[.17,.06,-.045]],.008,TEA,1);
      for(const[x,y]of[[-.17,-.05],[.17,.06]])k.sp(.02,x,y,-.045,AMB,1,1,1,.5,12)
    }else for(let i=0;i<4;i++)k.bx(.1+.07*((i*5)%4),.016,.01,-.1+.03*i,.075-i*.048,-.045,[LIM,TEA,TEA,AMB][i],1)
  });
  k.cy(.2,.2,.05,DIAL[0],DIAL[1],DIAL[2]+.05,DRK,0,40,PI/2);
  k.to(.2,.018,DIAL[0],DIAL[1],DIAL[2]+.02,COR,0,0,0,TAU,44);
  for(let i=0;i<=10;i++){const a=2.2-i*.44;k.bx(.008,i%5?.02:.034,.008,DIAL[0]+S(a)*.165,DIAL[1]+C(a)*.165,DIAL[2]+.02,i>8?COR:CRM,1,0,0,-a)}
  k.fine(()=>{
    for(let i=0;i<7;i++)k.cy(.018,.018,.02,-.62+i*.075,1.405,1.2,[COR,TEA,AMB,LIM][i%4],i%3?0:1,14,.5);
    // the slot of the lever
    k.bx(.1,.02,.34,LEVER[0],LEVER[1]+.02,LEVER[2]+.08,DRK,0,0,.5);
    // a mug
    k.cy(.045,.038,.1,-.72,1.42,1.3,COR,0,20);
    k.to(.03,.008,-.77,1.42,1.3,COR,0,0,PI/2,TAU,18)
  });
  seat(k,0,-.02,COR);
  for(const s of[-1,1])for(const z of[-1.05,-1.85])seat(k,s*.62,z,s>0?'#3f8f95':'#e0a94a');
}
/* the parts that move */
const lever=k=>{
  k.indoor=true;
  k.cy(.018,.022,.24,0,.12,0,STL,0,14);
  k.cap(.036,.09,0,.27,0,COR,0,0,0,PI/2)
};
const needle=k=>{
  k.indoor=true;
  k.bx(.012,.15,.008,0,.06,0,COR,1);
  k.cy(.022,.022,.02,0,0,0,STL,0,18,PI/2)
};

// a low armchair: its back ends well below your eyes, so you see the sea all round
function lounge(k,x,z,c,turn){
  k.at(x,FLOOR,z,turn,()=>{
    k.rb(.54,.15,.52,.06,0,.43,.01,c);
    k.rb(.54,.36,.12,.05,0,.62,-.25,c);
    k.rb(.56,.05,.14,.02,0,.8,-.25,WOOD,0,0,29);
    k.cy(.05,.05,.36,0,.2,0,STL,0,14);
    k.cy(.18,.21,.05,0,.025,0,DRK,0,24)
  })
}
/* ---- a car for passengers, seen from inside. It stands in for the middle car while you ride along ----
   Four pairs of seats round four little tables, and windows from the armrest to the roof */
const HALF=2.44;
// where your eyes are, and which way you look: 0 is toward +z
const SEATS=[[.6,2.1,-1.82,.75],[-.6,2.1,-1.82,-.75],[.6,2.1,1.82,PI-.75],[-.6,2.1,1.82,PI+.75]];
const STRIP={y:2.33,w:.62,z:HALF-.09};
function coach(k){
  k.indoor=true;
  const W0=.5,W1=1.6;
  k.bx(1.9,.08,HALF*2,0,FLOOR-.04,0,'#46606a',0,0,0,0,18);
  k.bx(.62,.012,HALF*2,0,FLOOR+.004,0,'#2f7f83',0,0,0,0,17);
  for(const s of[-1,1])k.bx(.03,.014,HALF*2,s*.33,FLOOR+.006,0,TEA,.9);
  k.add(shell(-W0,W0,-HALF,HALF),WALL,0,null,15);
  for(const s of[-1,1]){
    k.add(shell(s*(W1+.08),s*2.3,-HALF,HALF),WALL,0,null,15);
    k.add(shell(s*W0,s*(W0+.06),-HALF,HALF,R-.02),HUL);
    k.add(shell(s*W1,s*(W1+.1),-HALF,HALF,R-.02),HUL);
    k.gl(new T.CylinderGeometry(R+.02,R+.02,HALF*2,20,1,true,s>0?PI-W1:PI+W0,W1-W0),k.m(0,Y,0,PI/2));
    for(const z of[-HALF+.03,-.62,.62,HALF-.03]){
      const L=[];
      for(let i=0;i<=7;i++){const a=s*(W0+(W1-W0)*i/7);L.push([S(a)*(R-.01),Y+C(a)*(R-.01),z])}
      RAILKIT.rod(k,L,.034,HUL,14,0,10)
    }
    // the sill, a line of light under it, and a rail along the ceiling
    k.rb(.14,.04,HALF*2,.015,s*.99,1.35,0,WOOD,0,0,29);
    k.bx(.02,.02,HALF*2,s*1,1.31,0,TEA,1);
    k.bx(.05,.03,HALF*2-.2,s*.43,Y+R-.13,0,WARM,1);
    RAILKIT.rod(k,[[s*.42,2.27,-HALF+.7],[s*.42,2.27,0],[s*.42,2.27,HALF-.7]],.016,STL,4,0,10);
    k.fine(()=>{for(let i=0;i<6;i++){
      const z=-1.6+i*.64;
      k.bx(.02,.1,.012,s*.42,2.22,z,CRM);
      k.to(.045,.01,s*.42,2.13,z,CRM,0,0,PI/2,TAU,20)
    }});
    // poles by the doors
    k.cy(.018,.018,Y+R-.12-FLOOR,s*.36,(Y+R-.12+FLOOR)/2,0,BRASS,0,14)
  }
  for(const s of[-1,1])for(const e of[-1,1]){
    lounge(k,s*.62,e*2.02,s*e>0?'#3f8f95':'#e0a94a',e>0?PI:0);
    lounge(k,s*.62,e*.5,s*e>0?'#e0a94a':'#3f8f95',e>0?0:PI);
    // a table at the window with a lamp on it
    k.rb(.44,.035,.36,.015,s*.78,1.42,e*1.26,WOOD,0,0,29);
    k.cy(.02,.02,.46,s*.72,1.18,e*1.26,STL,0,12);
    k.fine(()=>{
      k.cy(.045,.05,.012,s*.88,1.445,e*1.32,BRASS,0,18);
      k.cy(.008,.008,.11,s*.88,1.5,e*1.32,BRASS,0,8);
      k.la([[.055,0],[.057,.01],[.032,.06]],s*.88,1.54,e*1.32,'#fff0cf',.9,20);
      if(s*e>0){k.cy(.036,.03,.075,s*.7,1.476,e*1.18,COR,0,18);k.cy(.031,.031,.004,s*.7,1.51,e*1.18,'#5a3825',0,16)}
      else k.rb(.15,.012,.2,.004,s*.7,1.445,e*1.2,'#f1ecdf',0,.3)
    })
  }
  // the ends: a wall with an open doorway of glass, so you see into the next car
  for(const e of[-1,1])k.at(0,0,e*HALF,e>0?PI:0,()=>{
    const f=new T.Shape,h=ROOMS.bits.rr(new T.Path,0,1.62-Y,.82,1.3,.12);
    f.absarc(0,0,R+.02,0,TAU);
    f.holes.push(h);
    k.add(new T.ExtrudeGeometry(f,{depth:.06,bevelEnabled:false,curveSegments:40}),WALL,0,k.m(0,Y,0),15);
    // a smooth collar outside it, in front of the ragged edge of the next car
    const o=new T.Shape,q=new T.Path;
    o.absellipse(0,.22,1.17,1.2,0,TAU);
    q.absarc(0,0,R+.015,0,TAU);
    o.holes.push(q);
    k.add(new T.ExtrudeGeometry(o,{depth:.05,bevelEnabled:false,curveSegments:40}),PET,0,k.m(0,Y,-.045));
    k.gl(new T.BoxGeometry(.82,1.3,.02),k.m(0,1.62,.03));
    for(const s of[-1,1])k.rb(.04,1.36,.1,.015,s*.42,1.62,.04,HUL);
    k.rb(.7,.2,.05,.03,0,STRIP.y+.035,.05,DRK);
    k.bx(.03,.2,.05,.34,1.55,.07,COR)
  })
}
return{cab,coach,lever,needle,EYE,LEVER,DIAL,SEATS,STRIP}
})();
