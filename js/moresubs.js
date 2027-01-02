/* Fathom City: two more submarines, built with the same pieces as the Minnow.
   Load after models.js and playersub.js. One global: MORESUBS.

   MORESUBS.tadpole  the first sub: a little one-seater with pedals and a dry cabin under a clear dome
   MORESUBS.manatee  the last sub: an expedition ship with rooms to walk through and a moon pool
   Each one has the same fields as PLAYERSUB.MINNOW, so all three go through the same three calls:
     const sub=PLAYERSUB.assemble(MORESUBS.tadpole,build)       models, screens, beams
     PLAYERSUB.drive(state,input,dt,MORESUBS.tadpole.handling)  how it moves and how deep it may go
     sub.place(state); sub.update(time,dt,info,inside)
   The Manatee also has walk: {spawn, floor, eye, ok(x,z), near(x,z)}, in the sub's own coordinates. */
const MORESUBS=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,V=(x,y,z)=>new T.Vector3(x,y,z);
const {WHT,CRM,GRY,STL,DRK,PET,COR,TEA,AMB,YEL,RED,GRN,PNK}=MODELS.C;
const {K,shell,skin,on,within,tube,turn,ringZ,disc,foil,pad,bolt,glowDot,text,gauge,knob,toggle,button,duct,lampAt,propeller,helm,chair,pilot,parts:MP,LS,BLK,PAD,LEA,WOOD,WARM,LENS}=PLAYERSUB.tools;
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(n>1?i/(n-1):0,i)),nul={turn:0,rise:0,thr:0,heading:0,depth:0},P=o=>o||nul,mats=(...m)=>m.reduce((a,b)=>a.multiply(b),new T.Matrix4);
const OLD='#c9b48a',TIN='#8fa3a6',ROPE='#d9bd86',BRASS='#d0a04a',SEA='#2f8f8a';

/* =====================================================================================
   TADPOLE
   ===================================================================================== */
// A round head, a wagging tail and two lamps for eyes. The cabin is dry: a clear dome stands on a collar set into the top of the hull.
const TB=shell([[-1.3,.06,.06,.1,2],[-1.0,.17,.17,.08,2],[-.6,.42,.4,.02,2],[-.15,.63,.56,0,2.1],[.3,.67,.58,0,2.1],[.72,.57,.5,.02,2],[1.0,.35,.33,.04,2],[1.13,.16,.15,.05,2],[1.17,.05,.05,.05,2]]);
const DM={x:0,y:.6,z:.1,r:.64,cap:1.72},DR=DM.r*S(DM.cap),DY=DM.y+DM.r*C(DM.cap); // the dome, and the rim it stands on
// how far the hull is open on top, so that it ends inside the collar's wall. o: the same for the lining, that much further in
const gap=(z,o=0)=>{const q=.372-(z-.1)**2;return q>0?Math.asin(Math.min(.97,Math.sqrt(q)/Math.max(.01,TB.at(z)[0]-o))):0};
const TL=[1,-1].map(s=>({at:[s*.33,.37,.9],to:[s*.05,-.15,1],s:.8,f:1.15}));
const tStripe=z=>mix(2.02,1.5,Math.pow(clamp((1.1-z)/2.3,0,1),1.3)),TSW=.13;
const tadHull=k=>{
  // Paint: yellow over a coral sweep over cream
  const z0=-1.3,z1=1.17;
  for(const s of[-1,1]){
    skin(k,TB,{z0,z1,nz:64,na:36,a0:z=>s>0?gap(z):-tStripe(z),a1:z=>s>0?tStripe(z):-gap(z)},YEL,K.PAINT);
    skin(k,TB,{z0,z1,nz:54,na:4,off:.004,a0:z=>s>0?tStripe(z):-tStripe(z)-TSW,a1:z=>s>0?tStripe(z)+TSW:-tStripe(z)},COR,K.PAINT);
    const P=(o,off,n=30)=>seq(n,t=>{const z=mix(-1.2,1.05,t);return TB.pt(z,s*(tStripe(z)+o),off)});
    tube(k,P(-.012,.003),.006,DRK,0,0,false,1,5);tube(k,P(TSW+.012,.003),.006,DRK,0,0,false,1,5)}
  skin(k,TB,{z0,z1,nz:54,na:40,a0:z=>tStripe(z)+TSW,a1:z=>TAU-tStripe(z)-TSW},CRM,K.PAINT);
  // Two seams with bolts, and a patch from the day it was bought
  for(const z of[-.42,.84]){
    const g=gap(z)&&gap(z)+.12;
    tube(k,seq(57,t=>TB.pt(z,mix(g,TAU-g,t),-.002)),.006,'#8a6a1e',0,0,false,1,4);
    k.fine(()=>{for(let i=0;i<26;i++){const a=mix(g,TAU-g,(i+.5)/26);on(k,TB,z+.035,a,.001,()=>bolt(k,0,0,0,.009,STL))}})
  }
  on(k,TB,-.62,1.0,.004,()=>within(k,k.m(0,0,0,0,0,.14),()=>{pad(k,.19,.14,.016,.007,0,0,0,SEA,K.PAINT);k.fine(()=>{for(const x of[-1,0,1])for(const y of[-1,1])bolt(k,x*.078,y*.052,.01,.008)})}));
  for(const s of[-1,1])on(k,TB,-.1,s*1.52,.012,()=>text(k,'TADPOLE',.36,0,0,0,'#ffffff','#1a5166'));
  // The collar the dome sits in: a steel wall down into the hull, a white rim, a rubber seal
  k.la([[.655,.06],[.66,.36],[.672,DY-.05],[.68,DY-.02],[.676,DY+.012],[.655,DY+.026],[DR-.002,DY+.02],[DR-.03,DY+.01],[DR-.035,DY-.04],[DR-.035,.1]],0,0,DM.z,WHT,0,72,K.PAINT);
  k.to(.677,.012,0,DY-.045,DM.z,COR,0,PI/2,0,TAU,72);k.to(DR+.004,.011,0,DY+.022,DM.z,BLK,0,PI/2,0,TAU,72);
  k.fine(()=>{for(let i=0;i<20;i++){const a=(i+.5)/20*TAU;k.cy(.012,.013,.012,S(a)*.655,DY+.03,DM.z+C(a)*.655,STL,0,6)}});
  // The dome, its hatch, and three ribs, all behind your shoulders so that the view ahead stays clear
  k.gl(new T.SphereGeometry(DM.r,56,34,0,TAU,0,DM.cap),k.m(0,DM.y,DM.z));
  const HR=.21,hq=Math.asin(HR/DM.r),HY=DM.y+DM.r*C(hq);
  k.la([[HR+.028,-.022],[HR+.034,.004],[HR+.02,.026],[HR-.008,.03],[HR-.018,.012],[HR-.014,-.012]],0,HY,DM.z,WHT,0,44,K.PAINT);k.to(HR+.03,.007,0,HY-.012,DM.z,COR,0,PI/2,0,TAU,40);
  tube(k,[[-.07,HY+.02,DM.z+HR-.05],[-.065,HY+.075,DM.z+HR-.07],[.065,HY+.075,DM.z+HR-.07],[.07,HY+.02,DM.z+HR-.05]],.01,YEL,2,0,false,5,8);
  k.fine(()=>{for(const s of[-1,1])pad(k,.045,.045,.1,.014,s*.07,HY+.012,DM.z-HR-.02,STL,2);k.cy(.012,.012,.2,0,HY+.024,DM.z-HR-.045,GRY,0,10,0,0,PI/2)});
  for(const a of[1.95,PI,TAU-1.95]){
    const R=o=>seq(10,t=>{const q=mix(hq+.03,DM.cap,t);return V(S(a)*(DM.r+o)*S(q),DM.y+(DM.r+o)*C(q),DM.z+C(a)*(DM.r+o)*S(q))});
    tube(k,R(.008),.016,WHT,K.PAINT,0,false,2,8);
    tube(k,R(-.01),.012,BLK,K.RUB,0,false,2,6)
  }
  // Two lamps for eyes, on stubby stalks, and a rubber nose for the odd bump
  for(const L of TL){lampAt(k,L,.1,true);k.st([L.at[0]*.82,.22,.8],[L.at[0]*.96,.31,.86],.034,STL,14)}
  ringZ(k,.15,.05,0,.05,1.1,BLK,K.RUB,0,40,12);k.sp(.12,0,.05,1.1,TIN,0,1,1,.55,22);
  // Floats, held by two steel bands each, and skids to rest on
  for(const s of[-1,1]){const x=s*.83,y=-.27;within(k,k.m(x,y,-.05),()=>{
      turn(k,[[0,-.64],[.05,-.63],[.105,-.57],[.15,-.45],[.178,-.28],[.186,0],[.182,.24],[.165,.4],[.125,.51],[.07,.57],[0,.59]],0,0,0,CRM,K.PAINT,36);
      for(const z of[-.24,.22])turn(k,[[.18,-.03],[.194,-.026],[.196,.026],[.18,.03]],0,0,z,COR,K.PAINT,36);
      k.fine(()=>{k.cy(.03,.03,.02,0,.175,.36,STL,0,14);pad(k,.02,.01,.3,.004,s*.186,.03,0,TEA,5)});glowDot(k,s*.15,.08,.4,s>0?'#ff4a3a':'#5dff8a',.017,.8)});
    for(const z of[-.29,.17]){foil(k,[s*.6,-.17,z+.07],[s*.6,-.17,z-.07],[s*.72,-.22,z+.05],[s*.72,-.22,z-.05],.05,.04,WHT)}
    tube(k,[[s*.36,-.6,.98],[s*.36,-.7,.82],[s*.36,-.72,.5],[s*.36,-.72,-.5],[s*.36,-.69,-.68]],.026,STL,2,0,false,5,10);for(const z of[-.4,.42])k.st([s*.3,-.42,z],[s*.36,-.71,z],.02,STL,10)}
  // Tail: guard ring around the propeller
  within(k,k.m(0,.1,-1.4),()=>{
    turn(k,[[.4,-.08],[.418,-.085],[.436,-.03],[.438,.05],[.424,.082],[.405,.075],[.4,-.08]],0,0,0,WHT,K.PAINT,56);
    ringZ(k,.424,.011,0,0,.08,COR,K.PAINT,0,56,6);
    for(let i=0;i<3;i++){const a=i/3*TAU+PI/3;foil(k,[S(a)*.42,C(a)*.42,.05],[S(a)*.42,C(a)*.42,-.05],[S(a)*.17,C(a)*.17-.02,.46],[S(a)*.17,C(a)*.17-.02,.34],.03,.03,WHT)}
    k.st([0,.43,-.07],[0,.03,-.16],.012,STL,8);
    k.st([0,-.43,-.07],[0,-.03,-.16],.012,STL,8)
  });
  // Two bottles of air on its back, and a mast with a flag
  for(const s of[-1,1])within(k,k.m(s*.115,.36,-.86,-.3),()=>{
    k.cap(.088,.34,0,0,0,SEA,0,PI/2);
    k.cy(.026,.034,.05,0,0,.28,STL,0,14,PI/2);
    k.fine(()=>{for(const z of[-.1,.1])ringZ(k,.09,.007,0,0,z,STL,2,0,26,6)})
  });
  k.fine(()=>tube(k,[[-.115,.44,-.58],[0,.48,-.56],[.115,.44,-.58]],.011,BLK,K.RUB,0,false,5,7));
  tube(k,[[.0,.2,-1.0],[.0,.9,-1.03],[0,1.42,-1.1]],.009,STL,2,0,false,8,7);glowDot(k,0,1.44,-1.103,'#ff6a4a',.02,1);
};
const tadIn=k=>{
  k.indoor=true;
  k.to(DR-.036,.009,0,.1,DM.z,TEA,0,PI/2,0,TAU,64);
  // Lining and floor, seat and straps
  for(const s of[-1,1])skin(k,TB,{z0:-.5,z1:.98,nz:40,na:24,off:-.035,flip:1,a0:z=>s>0?gap(z,.04):-PI,a1:z=>s>0?PI:-gap(z,.04)},CRM,0);
  disc(k,.46,0,.02,-.45,WHT);within(k,k.m(0,.03,.95,0,PI),()=>disc(k,.42,0,0,0,WHT));
  for(let i=0;i<5;i++)pad(k,.1,.024,.98,.008,-.22+i*.11,-.4,.2,i%2?'#a9713f':'#94653d',K.WOOD);
  pad(k,.4,.05,.38,.02,0,-.2,-.07,'#94653d',K.WOOD);
  pad(k,.38,.09,.37,.04,0,-.14,-.07,SEA,K.FAB);
  k.fine(()=>{pad(k,.13,.012,.12,.005,.07,-.094,-.02,YEL,K.FAB,0,.3);for(const s of[-1,1])k.st([s*.15,-.38,-.07],[s*.15,-.2,-.07],.02,STL,8)});
  within(k,k.m(0,.06,-.29,-.16),()=>{
    pad(k,.38,.36,.07,.035,0,0,0,'#c25f8a',K.FAB);
    pad(k,.42,.04,.03,.012,0,.17,-.04,'#94653d',K.WOOD);
    k.fine(()=>{for(const s of[-1,1])pad(k,.035,.34,.012,.005,s*.1,0,.04,DRK,K.FAB);pad(k,.11,.1,.01,.004,-.07,-.07,.039,CRM,K.FAB,0,0,.2)})
  });
  // Dash: one plank, one gauge, a bell, a compass and a note
  within(k,k.m(0,.43,.56,-.25),()=>{pad(k,.66,.032,.13,.012,0,0,0,'#a9713f',K.WOOD);pad(k,.66,.09,.022,.008,0,-.045,-.055,'#94653d',K.WOOD)});
  for(const s of[-1,1])k.st([s*.27,.4,.57],[s*.3,.24,.6],.014,STL,8);
  within(k,k.m(0,.5,.545,.62,PI),()=>{
    gauge(k,.072,COR,11);
    turn(k,[[.02,-.05],[.075,-.045],[.084,-.012]],0,0,0,BRASS,2,30);
    turn(k,[[.078,-.012],[.09,-.012],[.092,.012],[.08,.018],[.076,.01]],0,0,0,BRASS,2,34);
    k.gl(new T.CircleGeometry(.072,28),k.m(0,0,.014));
    text(k,'DEPTH',.05,0,-.045,.006,'#ffffff','#0b2028')
  });
  k.st([0,.42,.55],[0,.46,.56],.02,BRASS,12);
  k.fine(()=>{within(k,k.m(.2,.455,.55),()=>{
    k.la([[0,.085],[.018,.083],[.032,.065],[.038,.03],[.054,.008],[.05,.002],[.034,.025],[0,.03]],0,0,0,BRASS,0,28,2);
    k.sp(.012,0,.004,0,DRK);
    tube(k,[[0,.005,0],[.005,-.05,-.02],[-.01,-.12,-.035]],.004,ROPE,K.FAB,0,false,5,5);
    k.sp(.012,-.01,-.125,-.035,COR,0,1,1,1,10)
  });
    within(k,k.m(-.21,.46,.53,-.5),()=>{pad(k,.09,.004,.07,.001,0,0,0,'#fff3b8',0,0,.2);for(let i=0;i<3;i++)pad(k,.055-.012*i,.002,.004,.0008,0,.004,-.018+i*.016,'#36525a',0,0,.2)});
    within(k,k.m(-.31,.475,.56),()=>{k.cy(.03,.034,.035,0,0,0,TIN,0,20);k.st([0,0,0],[0,.03,0],.004,STL)});
    // A tangle of wires
    tube(k,[[-.1,.38,.56],[-.2,.2,.62],[-.28,-.05,.55],[-.2,-.34,.5]],.009,COR,K.RUB,0,false,6,6);
    tube(k,[[.08,.38,.56],[.05,.16,.66],[.18,-.1,.62],[.1,-.36,.5]],.009,YEL,K.RUB,0,false,6,6);
    tube(k,[[.02,.38,.56],[-.06,.2,.68],[.05,.0,.7],[-.02,-.36,.56]],.012,BLK,K.RUB,0,false,6,7)});
  k.st([0,.12,.52],[0,.4,.4],.022,STL,12);
};
// Handlebars turn with the steering. The gloves show only when you are the one driving.
const HB=[0,.415,.375],barAn=(o,t,v,st)=>{o.rotation.order='YXZ';o.rotation.y=mix(o.rotation.y,P(st).turn*.42+S(t*2.3)*.008,.16);o.rotation.x=mix(o.rotation.x,P(st).rise*-.16,.12)};
const tadParts=[
  {at:HB,mk(k){
    tube(k,[[-.31,.035,-.06],[-.22,.03,-.005],[-.1,0,.0],[.1,0,0],[.22,.03,-.005],[.31,.035,-.06]],.0135,TIN,2,0,false,6,10);
    k.cy(.028,.028,.05,0,0,0,STL,0,18);
    for(const s of[-1,1]){
      k.st([s*.265,.0335,-.034],[s*.345,.037,-.079],.022,s>0?COR:BLK,14);
      k.fine(()=>{
        for(let i=0;i<5;i++)k.add(new T.TorusGeometry(.0225,.003,5,16),DRK,0,new T.Matrix4().compose(V(s*(.275+i*.015),.034+i*.0007,-.04-i*.0085),new T.Quaternion().setFromUnitVectors(V(0,0,1),V(s*.87,0,-.49).normalize()),V(1,1,1)),K.RUB)
      })
    }
    k.fine(()=>{k.cy(.02,.02,.012,-.16,.035,-.003,RED,.3,16);k.cy(.024,.026,.01,-.16,.028,-.003,DRK,0,16)})
  },an:barAn},
  {me:1,in:1,at:HB,mk(k){
    for(const s of[-1,1]){
      const X=.3,Y=.04,Z=-.055;
      tube(k,[[s*.36,-.32,-.42],[s*.37,-.17,-.27],[s*(X+.025),Y-.035,Z-.055]],.043,COR,K.FAB,0,false,6,12);
      k.sp(.043,s*X,Y+.006,Z-.012,PET,0,1.05,.72,1.1,18);
      for(let i=0;i<4;i++)k.cap(.0125,.032,s*(X-.03+i*.021),Y+.012,Z+.026-i*.006,PET,0,.9,0,0);
      k.cap(.013,.03,s*(X-.045),Y-.006,Z-.012,PET,0,.3,0,s*.9);
      k.add(new T.TorusGeometry(.044,.009,8,20),YEL,0,k.m(s*(X+.022),Y-.03,Z-.05,-.7,s*-.2),K.RUB)
    }
  },an:barAn},
  // One wobbly propeller, three blades from three different boats
  {at:[0,.1,-1.4],mk(k){
    turn(k,[[0,-.09],[.035,-.08],[.055,-.04],[.058,.03],[.045,.09],[.03,.2]],0,0,0,TIN,2,24);
    [COR,YEL,SEA].forEach((c,i)=>within(k,new T.Matrix4().makeRotationZ(i*TAU/3),()=>{
      const w=.075+i*.012,L=.36-i*.015;
      foil(k,[w,.05,.045],[-w,.05,-.045],[w*1.25,L,.022],[-w*1.1,L,-.022],.04,.022,c);
      if(i==1)k.fine(()=>pad(k,.07,.05,.012,.005,0,.24,.012,CRM,K.FAB,0,-.4,.3))
    }))
  },an:(o,t,v=0,st)=>{
    const u=o.userData,d=u.t==null?0:clamp(t-u.t,0,.1);
    u.t=t;
    u.w=mix(u.w||0,Math.abs(v)*2.4*(v<-.1?-1:1)+P(st).thr*9+.3,Math.min(1,d*3));
    o.rotation.z+=u.w*d;
    const q=o.rotation.z;
    o.position.set(.007*S(q),.1+.007*C(q),-1.4);
    o.rotation.x=.045*S(q);
    o.rotation.y=.045*C(q)
  }},
  // The tail wags
  {at:[0,.1,-1.57],mk(k){
    foil(k,[0,-.07,0],[0,-.02,-.3],[0,.36,-.04],[0,.42,-.46],.05,.03,COR);
    foil(k,[0,.07,0],[0,.02,-.3],[0,-.3,-.04],[0,-.34,-.42],.05,.03,COR);
    k.cy(.024,.024,.24,0,0,0,STL,0,14);
    k.fine(()=>{
      for(const s of[-1,1])within(k,k.m(s*.021,.17,-.19,0,s*PI/2),()=>{pad(k,.13,.1,.012,.006,0,0,0,CRM,K.PAINT,0,0,.2);for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.045,y*.032,.008,.007)})
    })
  },an:(o,t,v,st)=>{
    const u=o.userData,d=u.t==null?0:clamp(t-u.t,0,.1);
    u.t=t;
    u.p=(u.p||0)+d*(1.4+Math.abs(P(st).thr)*6);
    o.rotation.y=mix(o.rotation.y,-P(st).turn*.45+S(u.p)*(.09+.16*Math.abs(P(st).thr)),.25)
  }},
  // Pedals: they go round as fast as you drive
  {in:1,at:[0,-.24,.66],mk(k){
    k.indoor=true;
    k.cy(.05,.05,.03,0,0,0,COR,0,24,0,0,PI/2);
    k.cy(.02,.02,.26,0,0,0,STL,0,14,0,0,PI/2);
    for(const s of[-1,1]){k.st([s*.1,0,0],[s*.1,s*.085,0],.012,STL,10);pad(k,.09,.022,.07,.008,s*.15,s*.085,0,BLK,K.RUB)}
  },an:(o,t,v,st)=>{
    const u=o.userData,d=u.t==null?0:clamp(t-u.t,0,.1);
    u.t=t;
    u.w=mix(u.w||0,P(st).thr*7,Math.min(1,d*3));
    o.rotation.x+=u.w*d
  }},
  // Depth needle
  {at:[0,.5,.545],mk(k){
    k.add(new T.BoxGeometry(.006,.058,.003),COR,.6,k.m(0,.023,.009),0);
    k.cy(.009,.009,.008,0,0,.009,BRASS,0,14,PI/2)
  },an:(o,t,v,st)=>{
    const u=o.userData,x=mix(-2.2,2.2,clamp(P(st).depth/80,0,1));
    u.x=mix(u.x??x,x,.06);
    o.quaternion.setFromEuler(new T.Euler(.62,PI,0,'YXZ')).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,0,-u.x-S(t*7)*.025)))
  }},
  // A rubber duck on the dash leans into every turn
  {in:1,at:[.31,.452,.53],mk(k){
    k.indoor=true;
    within(k,k.m(0,0,0,0,PI-.5),()=>{
      k.sp(.044,0,.034,0,YEL,0,1,.8,1.25,18);
      k.sp(.031,0,.083,.022,YEL,0,1,1,1,18);
      k.sp(.014,0,.078,.053,COR,0,1.2,.5,1.1,12);
      k.sp(.016,0,.052,-.05,YEL,0,.8,1.1,1,10);
      for(const s of[-1,1])k.sp(.005,s*.014,.092,.047,DRK,0,1,1,1,8)
    })
  },an:(o,t,v,st)=>{
    o.rotation.z=mix(o.rotation.z,P(st).turn*.35+S(t*2.7)*.03,.12);
    o.rotation.x=mix(o.rotation.x,P(st).thr*-.14+C(t*2.1)*.02,.1)
  }},
  // The flag
  {at:[0,1.27,-1.075],mk(k){
    const g=new T.PlaneGeometry(.3,.17,14,4).translate(-.15,0,0),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=-p.getX(i)/.3;p.setY(i,p.getY(i)*(1-x*.85));p.setZ(i,S(x*7)*.022*x)}
    g.computeVertexNormals();
    for(const f of[0,PI])k.add(g.clone(),'#ff8a4d',.06,f?k.m(0,0,-.002,0,0,0,1,1,1).multiply(new T.Matrix4().makeRotationY(0)):null,K.FAB);
    const b=g.clone().toNonIndexed(),q=b.attributes.position.array,n=b.attributes.normal.array;
    for(let i=0;i<q.length;i+=9)for(let j=0;j<3;j++){const a=q[i+3+j];q[i+3+j]=q[i+6+j];q[i+6+j]=a}
    for(let i=0;i<n.length;i++)n[i]*=-1;
    k.add(b,'#ff8a4d',.06,null,K.FAB)
  },an:(o,t,v=0)=>{
    o.rotation.y=PI/2*-1+S(t*1.7)*.22+S(t*4.1)*.07*Math.min(1,Math.abs(v))
  }},
];
const tadpole={name:'Tadpole',hull:tadHull,cockpit:tadIn,pilot:k=>within(k,k.m(0,.43,-.74),()=>pilot(k,{suit:COR,hands:[.13,-.1,-.19]})),parts:tadParts,screens:[],lamps:TL,beam:.75,bubble:{at:[0,DM.y,DM.z],r:DM.r,cap:DM.cap,up:1},seat:[0,.79,-.07],
  handling:{top:3.6,fast:4.8,drag:.95,turn:1.25,quick:3,push:2.6,bank:.2,tilt:.45,lift:3.2,slip:1.6,limit:68},cam:5.3,near:1.15,body:{w:1.15,h:.95,l:1.7},cut:[.72,1.28,1.2],bow:1.3,lights:[{at:[0,1.0,-.12],c:0xffdcae,i:.9,d:2}],
  prop:[[0,.1,-1.5]],size:{length:3.2,width:2.05,height:2}};

/* =====================================================================================
   MANATEE
   ===================================================================================== */
const MB=shell([[-6.3,.42,.36,.36,2],[-5.6,.95,.85,.32,2.05],[-4.6,1.55,1.45,.2,2.2],[-3.2,2.0,1.88,.08,2.4],[-1.2,2.2,2.06,.02,2.5],[.8,2.25,2.1,0,2.5],[2.6,2.16,2.06,.02,2.35],[3.6,2.0,1.99,.07,2.12],[4.1,1.925,1.925,.1,2]]);
const SAIL=shell([[-1.5,.05,.05,2.05,2],[-1.25,.22,.62,2.0,2.2],[-.6,.42,.98,2.0,2.6],[.4,.5,1.06,2.0,2.8],[1.0,.46,1.0,2.0,2.6],[1.4,.3,.8,2.0,2.2],[1.6,.06,.2,2.0,2]]);
const NB={x:0,y:.1,z:4.66,r:2,cap:Math.acos(-.28)},FL=-1,OFF=[0,FL+.72,3.65],POOL={z:-2.4,r:.72},DZ=[2.6,-.6,-4.25];
const mStripe=z=>mix(1.9,1.45,Math.pow(clamp((4.1-z)/10.4,0,1),2)),MSW=.085;
const WIN=[{z:3.25,r:.3},{z:.05,r:.36},{z:-1.55,r:.36},{z:-3.2,r:.33}].flatMap(p=>[1,-1].map(s=>({...p,a:s*1.42})));
const ML=[{at:[.62,2.28,3.98],to:[.05,-.16,1]},{at:[-.62,2.28,3.98],to:[-.05,-.16,1]},{at:[1.72,-1.32,3.75],to:[.12,-.22,1],f:2.4},{at:[-1.72,-1.32,3.75],to:[-.12,-.22,1],f:2.4}].map(l=>({f:3,...l}));
const JET={x:2.18,y:.15,z:-4.5,s:2.05};
const manHull=k=>{
  const z0=-6.3,z1=4.1,holes=[...WIN.map(p=>({...p,r:p.r+.03})),{z:POOL.z,a:PI,r:POOL.r+.03}];
  skin(k,MB,{z0,z1,nz:130,na:104,a0:z=>-mStripe(z),a1:mStripe,holes},PET,K.PAINT);
  skin(k,MB,{z0,z1,nz:120,na:70,a0:z=>mStripe(z)+MSW,a1:z=>TAU-mStripe(z)-MSW,holes},CRM,K.PAINT);
  for(const s of[-1,1]){skin(k,MB,{z0,z1,nz:70,na:3,a0:z=>s>0?mStripe(z):-mStripe(z)-MSW,a1:z=>s>0?mStripe(z)+MSW:-mStripe(z),off:.008},COR,K.PAINT);
    const Pt=(o,off,a,b,n)=>seq(n,t=>{const z=mix(a,b,t);return MB.pt(z,s*(mStripe(z)+o),off)});
    tube(k,Pt(-.008,.004,-6.1,4.05,60),.014,DRK,0,0,false,1,5);
    tube(k,Pt(MSW+.006,.004,-6.1,4.05,60),.014,DRK,0,0,false,1,5);
    tube(k,Pt(MSW*.5,.004,-5.2,3.8,54),.034,BLK,0,0,false,1,6);
    tube(k,Pt(MSW*.5,.012,-5.15,3.75,54),.02,TEA,5,1,false,1,6)}
  const seam=(z,n=80)=>tube(k,seq(n,(t,i)=>MB.pt(z,i/n*TAU,-.004)),.012,'#123f50',0,0,true,1,4);for(const z of[3.7,2.6,1.25,-.6,-2.0,-3.55,-4.25,-5.3])seam(z);
  k.fine(()=>{for(const z of[3.7,1.25,-3.55,-5.3])for(let i=0;i<56;i++){
    const a=i/56*TAU+.05;
    on(k,MB,z+.07,a,.002,()=>k.add(new T.CylinderGeometry(.017,.019,.014,6),Math.abs(a>PI?TAU-a:a)>mStripe(z)?GRY:'#3d7387',0,k.m(0,0,0,PI/2),2))
  }
    for(const s of[-1,1])for(const[a,p,q]of[[.55,-4.25,3.7],[1.0,1.25,3.7],[1.0,-3.55,-.6],[2.4,-3.55,3.7]])tube(k,seq(26,t=>MB.pt(mix(p,q,t),s*a,-.004)),.011,'#123f50',0,0,false,1,4)});
  // Collar and the great glass snout
  turn(k,[[1.84,-.18],[1.97,-.18],[2.02,-.13],[2.045,-.03],[2.045,.08],[2.01,.16],[1.93,.2],[1.85,.2],[1.82,.15],[1.82,-.14],[1.84,-.18]],0,NB.y,4.13,WHT,K.PAINT,110);
  ringZ(k,2.045,.026,0,NB.y,4.16,COR,K.PAINT,0,110,7);
  turn(k,[[1.86,.18],[1.93,.18],[1.94,.21],[1.92,.24],[1.87,.245],[1.845,.21],[1.86,.18]],0,NB.y,4.13,BLK,K.RUB,90);
  k.fine(()=>{
    for(let i=0;i<48;i++){const a=(i+.5)/48*TAU;k.add(new T.CylinderGeometry(.025,.028,.024,6),STL,0,k.m(S(a)*1.975,NB.y+C(a)*1.975,4.318,PI/2),2)}
    for(let i=0;i<8;i++)within(k,mats(new T.Matrix4().makeTranslation(0,NB.y,4.13),new T.Matrix4().makeRotationZ(-(i+.5)/8*TAU)),()=>{
      pad(k,.24,.08,.28,.03,0,2.05,0,STL,2);
      for(const x of[-.07,.07])k.cy(.018,.018,.014,x,2.097,0,DRK,0,6)
    })
  });
  k.gl(new T.SphereGeometry(NB.r,84,50,0,TAU,0,NB.cap).rotateX(PI/2),k.m(0,NB.y,NB.z));
  const PR=.78,rr=NB.r*S(PR),rz=NB.z+NB.r*C(PR);
  turn(k,[[rr-.035,-.03],[rr+.025,-.042],[rr+.05,-.022],[rr+.03,.036],[rr-.014,.05],[rr-.042,.03],[rr-.035,-.03]],0,NB.y,rz,WHT,K.PAINT,96);
  ringZ(k,rr-.044,.014,0,NB.y,rz,BLK,K.RUB,0,90,6);
  for(let i=0;i<8;i++){
    const a=(i+.5)/8*TAU,Q=(R)=>seq(12,t=>{const q=mix(PR,1.8,t);return V(S(a)*R*S(q),NB.y+C(a)*R*S(q),NB.z+R*C(q))});
    tube(k,Q(NB.r+.018),.036,WHT,K.PAINT,0,false,2,8);
    tube(k,Q(NB.r-.018),.03,BLK,K.RUB,0,false,2,6);
    k.fine(()=>{for(let j=1;j<6;j++){const q=mix(PR,1.78,j/6),R=NB.r+.054;k.add(new T.SphereGeometry(.013,6,4),STL,0,k.m(S(a)*R*S(q),NB.y+C(a)*R*S(q),NB.z+R*C(q)),2)}})
  }
  // Windows with real glass
  for(const p of WIN)on(k,MB,p.z,p.a,0,()=>{
    const r=p.r;
    turn(k,[[r-.03,-.12],[r+.05,-.08],[r+.085,0],[r+.075,.045],[r+.03,.07],[r-.018,.045],[r-.036,0],[r-.03,-.12]],0,0,0,STL,2,56);
    ringZ(k,r-.018,.013,0,0,.052,BLK,K.RUB,0,50,6);
    k.gl(new T.SphereGeometry(r*1.9,30,8,0,TAU,0,.54).rotateX(PI/2),k.m(0,0,-r*1.6));
    k.fine(()=>{for(let i=0;i<14;i++){const a=i/14*TAU;bolt(k,S(a)*(r+.053),C(a)*(r+.053),.058,.016,GRY)}})
  });
  // Sail with hatch, rails and mast
  skin(k,SAIL,{z0:-1.5,z1:1.6,nz:54,na:60,a0:-1.52,a1:1.52},PET,K.PAINT);
  skin(k,SAIL,{z0:-1.42,z1:1.55,nz:44,na:22,a0:-.62,a1:.62,off:.012},WHT,K.PAINT);
  tube(k,seq(44,t=>SAIL.pt(mix(-1.4,1.54,t),.62,.012)),.02,COR,K.PAINT,0,false,1,6);
  tube(k,seq(44,t=>SAIL.pt(mix(-1.4,1.54,t),-.62,.012)),.02,COR,K.PAINT,0,false,1,6);
  for(const s of[-1,1]){
    on(k,SAIL,.35,s*1.32,.02,()=>text(k,'MANATEE',1.02,0,0,0,'#ffffff','#123f50'));
    k.fine(()=>{for(let i=0;i<5;i++)on(k,SAIL,-1.0,s*(1.05+i*.12),.002,()=>pad(k,.3,.05,.03,.012,0,0,0,i%2?BLK:STL,2))})
  }
  within(k,k.m(0,3.05,.35),()=>{
    k.la([[.34,-.06],[.36,0],[.34,.05],[.29,.05]],0,0,0,STL,0,44,2);
    k.la([[.3,.05],[.295,.085],[.24,.12],[.12,.145],[0,.15]].reverse().map(p=>p).reverse(),0,0,0,COR,0,44,K.PAINT);
    k.fine(()=>{k.to(.13,.014,0,.2,0,YEL,0,PI/2,0,TAU,28);for(let i=0;i<3;i++)k.st([0,.2,0],[S(i*2.1)*.13,.2,C(i*2.1)*.13],.01,YEL,6);k.st([0,.14,0],[0,.2,0],.018,STL,8)})
  });
  k.rail([[-.36,2.96,1.05],[-.4,3.0,.35],[-.35,2.93,-.6]],.42,YEL);k.rail([[.36,2.96,1.05],[.4,3.0,.35],[.35,2.93,-.6]],.42,YEL);
  within(k,k.m(0,2.9,-.72),()=>{
    k.cy(.07,.09,.3,0,.12,0,STL,0,20);
    k.cy(.03,.045,1.0,0,.7,0,GRY,0,14);
    k.fine(()=>{for(const y of[.55,.85])k.bx(.6-(y>.7?.25:0),.022,.022,0,y,0,GRY);k.cy(.05,.05,.08,.16,.2,0,DRK,0,14);k.cy(.012,.012,1.3,.16,.8,0,GRY,0,8)});
    glowDot(k,0,1.24,0,'#ff6a4a',.04,3);
    k.fine(()=>glowDot(k,.16,1.46,0,'#eaffff',.022,1.6))
  });
  // Deck fittings: vents, grab bars, a rescue ring and a rack of tanks
  for(const s of[-1,1]){tube(k,[2.9,2.6,2.0,1.4,1.1].map((z,i)=>MB.pt(z,s*.62,i%4?.12:0)),.026,YEL,0,0,false,5,8);
  tube(k,[-1.9,-2.2,-2.8,-3.4,-3.7].map((z,i)=>MB.pt(z,s*.62,i%4?.12:0)),.026,YEL,0,0,false,5,8);
  k.fine(()=>{for(const z of[2.6,1.4,-2.2,-3.4])k.st(MB.pt(z,s*.62).toArray(),MB.pt(z,s*.62,.12).toArray(),.02,YEL,8);
    on(k,MB,-3.9,s*.95,.01,()=>{pad(k,.55,.42,.04,.03,0,0,0,STL,2);for(let i=0;i<7;i++)pad(k,.48,.026,.04,.01,0,-.15+i*.05,.026,BLK,0,.5)});
    on(k,MB,1.95,s*1.05,.006,()=>{pad(k,.5,.36,.02,.03,0,0,0,'#22637a',K.PAINT);for(const x of[-1,1])for(const y of[-1,1])bolt(k,x*.2,y*.13,.016,.014);pad(k,.14,.026,.02,.008,0,-.08,.016,DRK,0)});
    on(k,MB,-2.4,s*1.0,.05,()=>{k.to(.2,.05,0,0,0,COR,0,0,0,TAU,36);for(let i=0;i<4;i++)within(k,new T.Matrix4().makeRotationZ(i*PI/2+.785),()=>pad(k,.07,.11,.108,.03,0,.2,0,WHT,0))});
    on(k,MB,2.95,s*1.0,.02,()=>text(k,'12',.34,0,0,0,'#ffffff','#d2461f'))})}
  // Tail boom, fins and engines
  turn(k,[[.3,-.35],[.4,-.28],[.44,-.1],[.44,.05]],0,.36,-6.25,STL,2,36);
  foil(k,[0,1.72,-4.34],[0,.85,-5.9],[0,2.55,-5.0],[0,2.35,-5.75],.22,.12,PET);
  k.st([0,2.4,-5.4],[0,2.66,-5.45],.025,STL,8);
  glowDot(k,0,2.7,-5.45,'#eaffff',.035,2);
  for(const s of[-1,1]){foil(k,[s*1.45,.18,-3.4],[s*.9,.3,-5.4],[s*1.62,.15,-3.95],[s*1.62,.15,-5.05],.42,.26,PET);within(k,k.m(s*JET.x,JET.y,JET.z,0,0,0,JET.s,JET.s,JET.s),()=>duct(k,s,0))}
  // Belly: moon pool collar, lamps and feet
  k.to(POOL.r+.05,.07,0,-2.06,POOL.z,STL,0,PI/2,0,TAU,64);
  k.to(POOL.r+.16,.028,0,-2.055,POOL.z,TEA,1,PI/2,0,TAU,64);
  k.fine(()=>{for(let i=0;i<16;i++){const a=i/16*TAU;k.cy(.02,.02,.03,S(a)*(POOL.r+.05),-2.13,POOL.z+C(a)*(POOL.r+.05),DRK,0,6)}});
  for(const s of[-1,1])for(const z of[2.6,.4,-3.9]){
    const a=MB.pt(z,s*2.55,-.05);
    k.st(a.toArray(),[a.x+s*.12,-2.42,z],.07,STL,12);
    k.cy(.17,.22,.09,a.x+s*.12,-2.45,z,BLK,0,24);
    k.fine(()=>{k.cy(.1,.1,.12,a.x+s*.1,-2.32,z,COR,0,18);k.st([a.x,a.y,z-.22],[a.x+s*.1,-2.3,z],.03,GRY,8)})
  }
  k.sp(.34,0,-2.02,1.9,DRK,0,1,.5,1.3,28);k.to(.35,.028,0,-2.02,1.9,STL,0,PI/2,0,TAU,40);
  // Lamps on the brow and cheeks, and whiskers that feel for the bottom
  ML.forEach((L,i)=>{
    const s=Math.sign(L.at[0]);
    if(i<2)foil(k,[s*.54,1.95,4.05],[s*.54,1.95,3.5],[s*.62,2.2,3.98],[s*.62,2.2,3.7],.2,.15,WHT);else k.st([s*1.5,-1.2,3.6],[s*1.72,-1.32,3.62],.06,STL,12);
    lampAt(k,L,i<2?.2:.17,i<2)
  });
  for(const s of[-1,1])for(let i=0;i<3;i++){
    const y=-.75-i*.2,b=[s*(1.9-i*.12),y,4.2];
    tube(k,[b,[s*(2.15-i*.08),y-.05,4.9],[s*(2.05-i*.1),y-.22,5.7-i*.15]],.016,GRY,2,0,false,8,7);
    glowDot(k,s*(2.05-i*.1),y-.22,5.7-i*.15,TEA,.028,.7)
  }
  glowDot(k,2.92,.15,-4.2,'#ff4a3a',.045,2.4);glowDot(k,-2.92,.15,-4.2,'#5dff8a',.045,2.4)};

/* ---------- Rooms ---------- */
const side=(z,y,off=.13)=>{const[w,h,yc,n]=MB.at(z);return(w-off)*Math.pow(Math.max(0,1-Math.pow(Math.abs(y-yc)/(h-off),n)),1/n)};
function bulkhead(k,z,shut){const s=new T.Shape;for(let i=0;i<=72;i++){const p=MB.pt(z,i/72*TAU,-.1);i?s.lineTo(p.x,p.y):s.moveTo(p.x,p.y)}
  if(!shut){
    const h=new T.Path,w=.46,t=1.02,r=.3;
    h.moveTo(-w,FL);
    h.lineTo(-w,t-r);
    h.absarc(-w+r,t-r,r,PI,PI/2,true);
    h.lineTo(w-r,t);
    h.absarc(w-r,t-r,r,PI/2,0,true);
    h.lineTo(w,FL);
    h.lineTo(-w,FL);
    s.holes.push(h)
  }
  k.add(new T.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:10}),CRM,0,k.m(0,0,z-.04),K.WALL);
  if(!shut){
    const P=[[-.46,FL,0],[-.46,.3,0],[-.46,.72,0],[-.37,.93,0],[-.16,1.02,0],[.16,1.02,0],[.37,.93,0],[.46,.72,0],[.46,.3,0],[.46,FL,0]].map(p=>[p[0],p[1],z]);
    tube(k,P,.055,COR,K.PAINT,0,false,4,10);
    for(const e of[-.06,.06])tube(k,P.map(p=>[p[0]*1.1,p[1]+(p[1]>.5?.045:0),z+e]),.02,STL,2,0,false,4,7);
    k.fine(()=>{for(const y of[-.5,.1,.65])for(const s of[-1,1])pad(k,.1,.07,.14,.02,s*.53,y,z,STL,2)});
    pad(k,.92,.035,.2,.012,0,FL+.018,z,STL,2)
  }}
function leaf(k,x,z,f){
  within(k,k.m(x,.02,z,0,f),()=>{
    pad(k,.86,1.92,.07,.09,0,0,0,WHT,K.PAINT);
    pad(k,.72,1.76,.085,.07,0,0,0,'#dfe9e6',K.PAINT);
    ringZ(k,.15,.03,0,.45,.045,STL,2,0,36,8);
    disc(k,.145,0,.45,.0475,'#1c6f86',.3,0,28);
    ringZ(k,.13,.016,0,-.15,.11,COR,K.PAINT,0,32,8);
    for(let i=0;i<4;i++)k.st([0,-.15,.11],[S(i*PI/2)*.13,-.15+C(i*PI/2)*.13,.11],.01,COR,7);
    k.cy(.028,.034,.08,0,-.15,.07,STL,0,16,PI/2)
  })
}
const mug=(k,x,y,z,c)=>{k.la([[0,-.001],[.03,0],[.032,.015],[.032,.075],[.028,.075],[.027,.02],[0,.014]],x,y,z,c,0,22,0);k.to(.02,.006,x+.04,y+.04,z,c,0,0,0,TAU,16)};
const books=(k,x,y,z,n,ry=0)=>within(k,k.m(x,y,z,0,ry),()=>{
  let u=0;
  for(let i=0;i<n;i++){const w=.024+.018*((i*7)%3)/2,h=.17+.05*((i*5)%4)/3;pad(k,w,h,.14,.004,u+w/2,h/2,0,[COR,PET,YEL,SEA,'#7d4a6a',CRM,'#94653d'][(i*3)%7],0,0,0,i==n-1?-.18:0);u+=w+.003}
});
const wallLamp=(k,x,y,z)=>{k.sp(.05,x,y,z,WARM,1,1,1,1,16);k.to(.055,.008,x,y,z,BRASS,0,0,0,TAU,22);k.to(.055,.008,x,y,z,BRASS,0,0,PI/2,TAU,22)};
const manIn=k=>{k.indoor=true;
  const holes=WIN.map(p=>({...p,r:p.r+.01})),zb=DZ[2],zf=4.02;
  // Walls: cream above, wood below, with beams
  skin(k,MB,{z0:zb,z1:zf,nz:64,na:44,a0:-1.25,a1:1.25,off:-.11,flip:1},CRM,K.WALL);
  for(const s of[-1,1]){skin(k,MB,{z0:zb,z1:zf,nz:104,na:18,a0:s>0?1.25:-1.72,a1:s>0?1.72:-1.25,off:-.11,flip:1,holes},CRM,K.WALL);
  skin(k,MB,{z0:zb,z1:zf,nz:52,na:14,a0:s>0?1.72:-2.6,a1:s>0?2.6:-1.72,off:-.11,flip:1},'#a8713f',K.WOOD); // down past the floor, also where the hull is slim
    tube(k,seq(40,t=>MB.pt(mix(zb,zf,t),s*1.72,-.125)),.03,WHT,0,0,false,1,8);
    for(const[a,b]of[[-4.1,-.75],[-.45,2.45],[2.75,3.85]]){
      tube(k,seq(16,t=>MB.pt(mix(a,b,t),s*.6,-.15)),.045,WHT,0,0,false,1,8);
      tube(k,seq(16,t=>MB.pt(mix(a+.08,b-.08,t),s*.6,-.18)),.028,WARM,5,.95,false,1,8)
    }}
  for(const z of[3.62,1.62,.62,-1.02,-2.35,-3.7])tube(k,seq(44,t=>MB.pt(z,mix(-2.25,2.25,t),-.14)),.045,WHT,0,0,false,1,8);
  k.fine(()=>{
    for(const z of[3.62,1.62,.62,-1.02,-2.35,-3.7])for(let i=0;i<15;i++)on(k,MB,z,mix(-1.6,1.6,i/14),-.188,()=>k.cy(.014,.014,.008,0,0,0,DRK,0,10,PI/2));
    for(const[a,r,c]of[[.14,.028,STL],[.2,.018,COR],[.25,.015,TEA],[-.16,.03,STL],[-.23,.016,YEL]])tube(k,seq(30,t=>MB.pt(mix(zb,3.95,t),a,-.13)),r,c,2,0,false,1,8);
    for(let z=-3.9;z<3.9;z+=.65)on(k,MB,z,.03,-.13,()=>pad(k,.05,1.0,.012,.004,0,0,0,DRK,0,0,0,PI/2))
  });
  for(const p of WIN)on(k,MB,p.z,p.a,-.11,()=>{
    const r=p.r;
    turn(k,[[r-.04,-.05],[r+.09,-.045],[r+.115,-.02],[r+.105,.02],[r-.04,.04],[r-.05,-.01],[r-.04,-.05]],0,0,0,WHT,0,54);
    ringZ(k,r-.034,.018,0,0,-.045,LEA,K.FAB,0,48,6);
    k.fine(()=>{for(let i=0;i<12;i++){const a=i/12*TAU;k.add(new T.SphereGeometry(.012,7,5),STL,0,k.m(S(a)*(r+.045),C(a)*(r+.045),-.05),2)}})
  });
  turn(k,[[1.84,.2],[1.8,.15],[1.76,.04],[1.77,-.1],[1.84,-.16]],0,NB.y,4.13,WHT,0,90);turn(k,[[1.775,.09],[1.755,.06],[1.755,-.02],[1.775,-.05]],0,NB.y,4.13,LEA,K.FAB,90);
  // Floors
  const floor=(a,b,c,kd,hole)=>{
    const s=new T.Shape,p=seq(14,t=>{const z=mix(a,b,t);return[side(z,FL,.1),z]});
    p.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));
    [...p].reverse().forEach(([x,z])=>s.lineTo(-x,-z));
    if(hole){const h=new T.Path;h.absarc(0,-POOL.z,POOL.r,0,TAU,true);s.holes.push(h)}
    k.add(new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false,curveSegments:32}).rotateX(-PI/2),c,0,k.m(0,FL-.06,0),kd)
  };
  floor(DZ[2],DZ[1],'#50656d',K.RUB,1);floor(DZ[1],DZ[0],'#b98550',K.WOOD);floor(DZ[0],4.1,'#2a5563',K.FAB);
  k.cy(1.6,1.6,.06,0,FL-.03,NB.z,'#2a5563',0,72);k.to(1.6,.03,0,FL-.005,NB.z,STL,0,PI/2,0,TAU,80);k.to(1.5,.012,0,FL+.004,NB.z,TEA,1,PI/2,0,TAU,80);
  bulkhead(k,DZ[0]);bulkhead(k,DZ[1]);bulkhead(k,DZ[2],1);leaf(k,-1.04,DZ[0]+.09,0);leaf(k,1.04,DZ[1]-.09,PI);
  k.at(0,1.24,DZ[0]-.05,PI,()=>text(k,'BRIDGE',.4,0,0,0,'#ffffff','#1a5166'));
  k.at(0,1.24,DZ[1]+.05,0,()=>text(k,'WORKSHOP',.5,0,0,0,'#ffffff','#d2461f'));
  k.at(0,1.24,DZ[0]+.05,0,()=>text(k,'CABIN',.36,0,0,0,'#ffffff','#1a5166'));
  k.at(0,1.24,DZ[1]-.05,PI,()=>text(k,'CABIN',.36,0,0,0,'#ffffff','#1a5166'));

  /* Bridge */
  within(k,k.m(...OFF),()=>{helm(k,'MANATEE');chair(k);
    // throttle stand at the pilot's right, armrest at the left
    for(const s of[-1,1]){
      pad(k,.2,.05,.44,.02,s*.56,-.275,.62,WHT,K.PAINT);
      k.cy(.035,.05,.44,s*.56,-.5,.62,STL,0,18);
      k.cy(.12,.14,.03,s*.56,FL-OFF[1]+.015,.62,DRK,0,26);
      if(s>0)pad(k,.14,.05,.34,.024,s*.56,-.235,.6,LEA,K.FAB);else k.fine(()=>{
        pad(k,.09,.008,.2,.003,-.56,-.247,.64,STL,2);
        for(let i=0;i<7;i++)k.bx(.022,.003,.003,-.52,-.242,.56+i*.026,i==3?COR:WHT,.7)
      })
    }});
  for(const s of[-1,1]){within(k,k.m(s*1.56,0,3.22,0,-s*PI/2),()=>{pad(k,.95,.07,.5,.03,0,-.28,.06,WHT,K.PAINT);
  pad(k,.95,.05,.03,.012,0,-.28,.32,WOOD,K.WOOD);
  pad(k,.86,.66,.36,.05,0,-.64,-.02,PET,K.PAINT);
  within(k,k.m(0,-.02,-.12,-.3),()=>{
    pad(k,.92,.46,.07,.03,0,0,0,'#1d343e',0);
    if(s>0){
      k.bx(.4,.3,.01,-.21,.03,.035,'#04161c');
      for(let i=0;i<3;i++)k.to(.05+.045*i,.004,-.21,.03,.043,TEA,.9,0,0,TAU,30);
      k.fine(()=>{
        for(let i=0;i<7;i++)k.sp(.007,-.21+S(i*2.4)*(.04+i*.014),.03+C(i*2.4)*(.04+i*.012),.044,i%3?TEA:AMB,1,1,1,1,8);
        within(k,k.m(.14,.08,.035),()=>gauge(k,.07,TEA,11));
        within(k,k.m(.33,.08,.035),()=>gauge(k,.07,AMB,11));
        for(let i=0;i<8;i++)button(k,.06+i*.045,-.1,.034,.03,[TEA,CRM,COR,CRM,AMB][i%5],i%3==0)
      })
    }else{
      for(let i=0;i<2;i++){
        k.bx(.26,.2,.01,-.29+i*.29,.08,.035,'#04161c');
        k.fine(()=>{for(let j=0;j<6;j++)k.bx(.05+.13*((j*5+i*3)%4)/3,.01,.004,-.33+i*.29,.15-j*.026,.042,[TEA,CRM,COR][(j+i)%3],.9)})
      }
      k.fine(()=>{for(let i=0;i<5;i++)for(let j=0;j<4;j++)knob(k,.24+i*.044,.14-j*.05,.011,[DRK,COR,WHT][(i+j)%3],i+j);for(let i=0;i<14;i++)toggle(k,-.4+i*.06,-.12,(i*5)%3)})
    }
  });
      k.fine(()=>{for(let i=0;i<20;i++)button(k,-.36+(i%10)*.08,0,.05,.03,CRM,0)})});
    // stools
    within(k,k.m(s*.95,FL,3.3),()=>{k.cy(.2,.22,.03,0,.015,0,DRK,0,28);k.cy(.035,.04,.44,0,.24,0,STL,0,16);k.cy(.19,.17,.09,0,.5,0,LEA,0,32);k.to(.185,.018,0,.47,0,STL,0,PI/2,0,TAU,36)})}
  k.la([[0,1.72],[.36,1.73],[.42,1.78],[.4,1.84]].reverse(),0,0,3.25,STL,0,48,2);k.cy(.34,.34,.02,0,1.72,3.25,WARM,.95,48);

  /* Cabin: bunks, galley, chart table, reading corner */
  const bx=side(1.4,-.5,.13);
  for(const[y,c,c2]of[[-.62,SEA,CRM],[.42,COR,'#f3d9c4']]){
    pad(k,.86,.1,2.02,.03,bx-.42,y-.1,1.42,'#a9713f',K.WOOD);
    pad(k,.8,.13,1.94,.06,bx-.42,y,1.42,'#efe8da',K.FAB);
    pad(k,.84,.09,1.3,.045,bx-.43,y+.055,1.1,c,K.FAB);
    pad(k,.84,.06,.24,.03,bx-.43,y+.09,1.76,c2,K.FAB);
    pad(k,.5,.13,.32,.06,bx-.4,y+.12,2.16,WHT,K.FAB,-.25);
    pad(k,.035,.2,1.9,.012,bx-.86,y+.0,1.42,'#94653d',K.WOOD);
    k.fine(()=>{pad(k,.03,.05,.5,.01,bx-.85,y+.24,1.9,YEL,0);for(const z of[1.7,2.1])k.cy(.012,.012,.2,bx-.85,y+.14,z,YEL,0,8);wallLamp(k,bx-.12,y+.5,2.32)})
  }
  for(const z of[.4,2.44]){k.st([bx-.87,FL,z],[bx-.87,1.15,z],.032,WHT,12)}k.ladder(bx-.93,.68,FL,.62,PI/2);
  k.fine(()=>{pad(k,.5,.28,.75,.03,bx-.45,-.86,.9,'#94653d',K.WOOD);pad(k,.5,.28,.75,.03,bx-.45,-.86,1.78,'#94653d',K.WOOD);for(const z of[.9,1.78])pad(k,.02,.03,.18,.008,bx-.71,-.84,z,BRASS,2);
    // half-drawn curtain, a teddy and a photo string
    for(let i=0;i<9;i++)k.cap(.03,.78,bx-.86,.93-.06,.46+i*.05,i%2?'#c96a86':'#d97f98',0,0,0,0);
    within(k,k.m(bx-.35,.62,1.95),()=>{
      k.sp(.075,0,0,0,'#b98550',0,1,1.1,.9,16);
      k.sp(.058,0,.115,.01,'#b98550',0,1,1,1,16);
      for(const s of[-1,1]){k.sp(.022,s*.045,.165,.0,'#94653d',0,1,1,1,10);k.sp(.03,s*.07,-.05,.05,'#94653d',0,1,1,1.3,10);k.sp(.006,s*.02,.125,.062,'#1b2a30',0,1,1,1,6)}
      k.sp(.022,0,.1,.055,'#efd9b0',0,1,.8,.8,10)
    });
    const st=seq(10,t=>[1.55-S(t*PI)*.0,1.0-S(t*PI)*.09,mix(-.4,.42,t)])});
  // Galley along the other side
  within(k,k.m(-(side(1.45,-.5,.13)-.3),FL,1.45,0,PI/2),()=>{pad(k,1.95,.84,.56,.03,0,.42,0,SEA,K.PAINT);pad(k,2.0,.055,.62,.02,0,.87,.01,'#b98550',K.WOOD);
    k.fine(()=>{for(let i=0;i<4;i++){pad(k,.44,.6,.02,.012,-.72+i*.48,.42,.29,'#37a09a',K.PAINT);pad(k,.14,.02,.03,.008,-.72+i*.48,.64,.31,BRASS,2)}
      // sink, tap, hob, kettle, bread, mugs
      pad(k,.44,.02,.36,.02,-.6,.9,.0,STL,2);
      pad(k,.38,.02,.3,.02,-.6,.904,0,'#5c6d73',2);
      tube(k,[[-.6,.9,-.2],[-.6,1.1,-.2],[-.6,1.15,-.12],[-.6,1.1,-.06]],.013,BRASS,2,0,false,6,8);
      pad(k,.5,.016,.4,.02,.36,.9,0,'#1b262b',0);
      for(const s of[-1,1]){k.to(.075,.007,.36+s*.12,.912,.0,s>0?'#ff7a3a':GRY,s>0?1:0,PI/2,0,TAU,28)}
      within(k,k.m(.48,.915,0),()=>{
        k.la([[0,0],[.075,0],[.085,.03],[.075,.09],[.045,.12],[0,.125]].reverse().reverse(),0,0,0,COR,0,30,K.PAINT);
        k.sp(.014,0,.137,0,BLK,0,1,1,1,10);
        tube(k,[[-.05,.1,0],[-.04,.19,0],[.04,.19,0],[.05,.1,0]],.008,BLK,0,0,false,6,7);
        k.st([.07,.05,0],[.13,.1,0],.012,COR,10)
      });
      pad(k,.34,.025,.2,.01,-.1,.91,.05,'#94653d',K.WOOD);k.cap(.05,.13,-.12,.965,.05,'#c98a45',0,0,0,PI/2);mug(k,.82,.9,.1,YEL);mug(k,.86,.9,-.06,WHT);
      // shelf with jars and plates
      pad(k,1.5,.03,.2,.01,.1,1.42,-.14,'#94653d',K.WOOD);
      for(const x of[-.55,.75])k.st([x,1.41,-.08],[x,1.28,-.22],.01,BRASS,7);
      for(let i=0;i<5;i++){const x=-.5+i*.15;k.cy(.045,.045,.12,x,1.495,-.13,[AMB,'#c96a4a',GRN,'#e8d9a8',PNK][i],0,20);k.cy(.047,.047,.02,x,1.565,-.13,BRASS,0,20)}
      for(let i=0;i<4;i++)within(k,k.m(.38+i*.045,1.53,-.14,0,0,.12),()=>k.cy(.095,.095,.01,0,0,0,i%2?WHT:'#bfe3e6',0,30,0,0,PI/2));
      k.plant(.72,1.43,-.13,.4,GRN);
      k.cy(.045,.035,.07,.72,1.46,-.13,COR,0,18)});
    for(let i=0;i<5;i++)k.st([-.8+i*.09,1.2,-.2],[-.8+i*.09,1.02+.02*(i%2),-.18],.007,STL,7);k.st([-.88,1.2,-.2],[-.36,1.2,-.2],.009,BRASS,8)});
  // Chart table with a live map
  within(k,k.m(1.42,FL,-.08),()=>{
    pad(k,.98,.07,.82,.04,0,.82,0,'#94653d',K.WOOD);
    pad(k,.88,.03,.72,.02,0,.85,0,'#0b2028',0);
    k.cy(.07,.09,.78,0,.4,0,BRASS,0,24);
    k.cy(.28,.32,.05,0,.025,0,DRK,0,36);
    k.fine(()=>{for(let i=0;i<4;i++)k.sp(.02,(i%2?1:-1)*.45,.875,(i>1?1:-1)*.37,BRASS,0,1,.6,1,12);mug(k,-.36,.866,.26,COR);tube(k,[[.3,.875,.3],[.42,.875,.1]],.008,YEL,0,0,false,2,6)})
  });
  within(k,k.m(.72,FL,-.08),()=>{k.cy(.17,.19,.03,0,.015,0,DRK,0,24);k.cy(.03,.035,.42,0,.22,0,STL,0,14);k.cy(.17,.15,.07,0,.46,0,SEA,0,28)});
  // Reading corner
  within(k,k.m(-1.42,FL,-.1,0,1.15),()=>{
    pad(k,.7,.22,.66,.08,0,.26,0,'#c25f8a',K.FAB);
    pad(k,.56,.14,.56,.06,0,.42,.04,'#d97f98',K.FAB);
    pad(k,.7,.66,.18,.08,0,.62,-.28,'#c25f8a',K.FAB,-.16);
    for(const s of[-1,1])pad(k,.15,.3,.62,.07,s*.34,.46,.02,'#b3527c',K.FAB);
    for(const x of[-1,1])for(const z of[-1,1])k.st([x*.26,.16,z*.24],[x*.29,0,z*.27],.024,WOOD,10);
    k.fine(()=>{pad(k,.3,.28,.1,.05,.08,.62,-.13,YEL,K.FAB,-.25,0,.2)})
  });
  k.fine(()=>{
    within(k,k.m(-1.88,.62,.02,0,PI/2),()=>{});
    pad(k,.18,.03,.62,.01,-1.86,.92,-.2,'#94653d',K.WOOD);
    books(k,-1.86,.935,.06,9,PI/2);
    k.cy(.1,.07,.16,-1.05,FL+.08,-.42,COR,0,24);
    k.plant(-1.05,FL+.14,-.42,1.15,GRN)
  });
  k.st([-1.8,FL,-.46],[-1.8,.62,-.46],.014,BRASS,10);
  k.la([[.13,-.13],[.06,.0],[.05,0],[.12,-.13]].reverse(),-1.8,.72,-.46,'#fff1cf',.7,28);
  pad(k,1.15,.014,1.5,.006,-.32,FL+.007,1.2,'#b4533a',K.FAB);
  k.fine(()=>{
    pad(k,.95,.016,1.3,.006,-.32,FL+.008,1.2,'#e2b26a',K.FAB);
    pad(k,.78,.018,1.12,.006,-.32,FL+.009,1.2,'#b4533a',K.FAB);
    for(let i=0;i<3;i++)pad(k,.26,.02,.26,.004,-.32,FL+.01,.85+i*.35,[SEA,'#e2b26a',SEA][i],K.FAB,0,PI/4)
  });
  // Pictures, a clock and little lamps on a string
  k.fine(()=>{const pic=(x,y,z,ry,w,h,f)=>within(k,k.m(x,y,z,0,ry),()=>{pad(k,w+.06,h+.06,.03,.01,0,0,.015,'#94653d',K.WOOD);const g=new T.PlaneGeometry(w,h,22,16);k.add(g,f,.12,k.m(0,0,.032),0)});
    pic(1.12,.62,DZ[1]+.045,0,.5,.36,(x,y)=>y<-.07+S(x*18)*.02?'#e6cf98':Math.hypot(x-.12,y-.08)<.05?'#ffd27a':y<.02+S(x*11+1)*.03?'#2f8f8a':'#8fd6dc');
    pic(-1.05,.72,DZ[0]-.045,PI,.34,.44,(x,y)=>Math.hypot(x*1.5,y-.03)<.13?'#f8653c':y<-.14?'#1a5166':'#f1e4c8');
    pic(1.02,.8,DZ[0]-.045,PI,.3,.24,(x,y)=>Math.abs(y-S(x*22)*.03)<.03?'#ffc21f':'#7d4a6a');
    within(k,k.m(-1.0,.8,DZ[1]+.05),()=>{
      ringZ(k,.15,.02,0,0,.02,BRASS,2,0,36,8);
      disc(k,.145,0,0,.022,'#f8f2e2',.15,0,32);
      for(let i=0;i<12;i++){const a=i/12*TAU;k.bx(.008,i%3?.014:.028,.003,S(a)*.12,C(a)*.12,.025,DRK,0,0,0,-a)}
      k.st([0,0,.028],[.05,.05,.028],.005,DRK,6);
      k.st([0,0,.03],[-.03,.1,.03],.0035,COR,6)
    });
    for(const z of[DZ[1]+.07,DZ[0]-.07]){
      const L=seq(13,t=>[mix(-1.45,1.45,t),1.52-Math.pow(mix(-1,1,t),2)*.32-Math.abs(S(t*PI*4))*.07,z]);
      tube(k,L,.005,DRK,0,0,false,3,5);
      L.forEach((p,i)=>i&&i<12&&k.sp(.022,p[0],p[1]-.02,p[2],[AMB,PNK,TEA][i%3],.95,1,1.2,1,10))
    }});
  // Way up to the sail
  k.la([[.42,1.86],[.46,1.84],[.46,1.94],[.4,1.96]].reverse(),0,0,.35,STL,0,44,2);
  k.cy(.4,.4,.02,0,1.93,.35,COR,0,40);
  k.fine(()=>{k.to(.13,.014,0,1.88,.35,YEL,0,PI/2,0,TAU,26);for(let i=0;i<3;i++)k.st([0,1.88,.35],[S(i*2.1)*.13,1.88,.35+C(i*2.1)*.13],.009,YEL,6)});

  /* Workshop and moon pool */
  k.add(new T.CylinderGeometry(POOL.r,POOL.r,1.12,64,1,true),'#8fb4b8',0,k.m(0,-1.56,POOL.z,0,0,0,-1,1,1),K.WALL);
  turn2(k);
  function turn2(k){
    k.la([[POOL.r-.02,-.06],[POOL.r-.03,.05],[POOL.r,.1],[POOL.r+.07,.1],[POOL.r+.11,.06],[POOL.r+.12,0]].reverse(),0,FL,POOL.z,WHT,0,72,K.PAINT);
    k.to(POOL.r+.05,.012,0,FL+.105,POOL.z,YEL,0,PI/2,0,TAU,72);
    k.to(POOL.r-.02,.018,0,FL-.12,POOL.z,TEA,1,PI/2,0,TAU,72)
  }
  k.fine(()=>{for(let i=0;i<24;i++){const a=i/24*TAU;within(k,k.m(S(a)*(POOL.r+.22),FL+.004,POOL.z+C(a)*(POOL.r+.22),0,a),()=>pad(k,.11,.006,.13,.002,0,0,0,i%2?YEL:BLK,0))}});
  // Rail behind the pool, and its ladder
  {
    const A=seq(9,t=>{const a=PI+mix(-1.05,1.05,t);return[S(a)*(POOL.r+.34),FL,POOL.z+C(a)*(POOL.r+.34)]});
    for(const y of[.5,.95])tube(k,A.map(p=>[p[0],p[1]+y,p[2]]),.02,YEL,0,0,false,3,8);
    for(let i=0;i<9;i+=2)k.st(A[i],[A[i][0],FL+.95,A[i][2]],.02,YEL,8)
  }
  for(const s of[-1,1])tube(k,[[s*.17,-2.0,POOL.z+POOL.r-.05],[s*.17,FL+.2,POOL.z+POOL.r-.05],[s*.17,FL+.55,POOL.z+POOL.r+.06],[s*.17,FL+.5,POOL.z+POOL.r+.24],[s*.17,FL,POOL.z+POOL.r+.28]],.018,STL,2,0,false,6,8);
  for(let i=0;i<4;i++)k.st([-.17,-1.2-i*.22,POOL.z+POOL.r-.05],[.17,-1.2-i*.22,POOL.z+POOL.r-.05],.015,STL,8);
  // Workbench
  const wx=side(-2.6,-.4,.13);
  within(k,k.m(wx-.4,FL,-2.4,0,-PI/2+.11),()=>{pad(k,2.5,.08,.62,.025,0,.88,0,'#b98550',K.WOOD);
  for(const x of[-1.15,-.38,.38,1.15])pad(k,.07,.86,.5,.02,x,.43,0,PET,K.PAINT);
  pad(k,.7,.7,.5,.03,-.77,.45,0,COR,K.PAINT);
  pad(k,2.4,.03,.45,.01,0,.2,0,STL,2);
    k.fine(()=>{for(let i=0;i<4;i++){pad(k,.64,.15,.02,.01,-.77,.2+i*.165,.255,'#ff8a62',K.PAINT);pad(k,.22,.018,.03,.007,-.77,.22+i*.165,.275,DRK,0)}
      // vice, wrench, gears, a half-built scooter motor
      within(k,k.m(.95,.92,.18),()=>{
        pad(k,.12,.09,.14,.02,0,.05,0,SEA,K.PAINT);
        pad(k,.16,.07,.04,.01,0,.12,.03,STL,2);
        pad(k,.16,.07,.04,.01,0,.12,.1,STL,2);
        k.st([0,.1,.1],[0,.1,.24],.014,STL,10);
        k.st([-.08,.1,.24],[.08,.1,.24],.007,STL,8)
      });
      within(k,k.m(.35,.96,.02,0,.5),()=>{
        turn(k,[[0,-.16],[.06,-.15],[.085,-.08],[.085,.08],[.06,.15],[.02,.17]],0,.06,0,YEL,K.PAINT,28);
        for(const z of[-.06,0,.06])ringZ(k,.087,.006,0,.06,z,DRK,0,0,28,5);
        for(let i=0;i<3;i++)within(k,mats(new T.Matrix4().makeTranslation(0,.06,.18),new T.Matrix4().makeRotationZ(i*2.1)),()=>pad(k,.03,.1,.008,.003,0,.06,0,GRY,2,0,.5))
      });
      for(const[x,z,r]of[[-.1,.12,.06],[.02,.16,.04],[-.2,.02,.045]]){
        k.cy(r,r,.018,x,.93,z,STL,0,20);
        for(let i=0;i<10;i++)within(k,k.m(x,.93,z,0,i/10*TAU),()=>pad(k,.016,.018,.02,.003,0,0,r,STL,2));
        k.cy(r*.3,r*.3,.02,x,.932,z,DRK,0,12)
      }
      pad(k,.26,.02,.05,.006,-.55,.93,.2,GRY,2,0,.4);k.to(.035,.012,-.68,.93,.14,GRY,0,PI/2,0,TAU,16);
      // pegboard
      pad(k,.72,.6,.03,.012,.03,1.45,-.3,'#c9a46a',0);
      for(let i=0;i<4;i++){
        const x=-.23+i*.175;
        pad(k,.028,.14,.024,.008,x,1.36,-.265,[COR,YEL,SEA][i%3],0);
        pad(k,.014,.16,.012,.004,x,1.5,-.27,STL,2);
        if(i%2)pad(k,.09,.035,.02,.006,x,1.59,-.268,STL,2)
      }
      for(let i=0;i<5;i++)pad(k,.12,.09,.13,.012,-1.1+i*.145,1.03,-.18,[SEA,COR,YEL,PET,CRM][i],0)});
    // fabricator
    within(k,k.m(-1.0,.92,.0),()=>{});
    tube(k,[[.05,.93,-.22],[.05,1.25,-.2],[.12,1.35,-.02]],.014,BRASS,2,0,false,6,8);
    k.la([[.09,-.08],[.03,0],[.02,0],[.08,-.08]].reverse(),.13,1.36,0,COR,0,26,0);
    k.sp(.035,.13,1.3,0,WARM,1,1,1,1,14)});
  // Suit rack and tanks. Turned a little, because the hull gets narrower towards the stern
  within(k,k.m(-(side(-2.6,-.4,.13)-.37),FL,-2.3,0,PI/2-.13),()=>{pad(k,2.6,.12,.52,.03,0,.06,0,WHT,K.PAINT);
  pad(k,2.6,.09,.44,.03,0,1.98,-.04,WHT,K.PAINT);
  for(const x of[-1.28,-.42,.42,1.28])pad(k,.05,1.85,.46,.015,x,1.02,0,'#c8d6d4',0);
  k.bx(2.4,.02,.03,0,1.925,.14,WARM,1);
    [[-.85,COR],[0,YEL]].forEach(([x,c],i)=>within(k,k.m(x,.12,.02),()=>{ // hanging dive suits
      k.add(new T.CapsuleGeometry(.17,.42,8,20),c,0,k.m(0,1.0,0,0,0,0,1.1,1,.62),K.FAB);
      pad(k,.2,.17,.05,.02,0,1.08,.1,DRK,K.RUB);
      k.bx(.06,.014,.01,-.04,1.12,.13,TEA,1);
      for(const s of[-1,1]){
        tube(k,[[s*.17,1.27,0],[s*.26,1.0,.02],[s*.25,.72,.04]],.056,c,K.FAB,0,false,5,12);
        k.sp(.05,s*.25,.68,.045,DRK,0,.9,1.1,.8,12);
        tube(k,[[s*.09,.78,0],[s*.1,.45,.02],[s*.1,.14,.01]],.075,PET,K.FAB,0,false,4,12);
        pad(k,.1,.06,.3,.025,s*.1,.04,.08,BLK,K.RUB)
      }
      k.sp(.17,0,1.5,0,WHT,0,1,1,1,26);k.add(new T.SphereGeometry(.13,22,14),'#0d3c4a',0,k.m(0,1.5,.07,0,0,0,1,.85,.9),14);k.to(.125,.016,0,1.5,.1,STL,0,0,0,TAU,28)}));
    k.fine(()=>{
      for(let i=0;i<4;i++){
        const x=.56+i*.2;
        k.cap(.078,.5,x,.5,0,[YEL,SEA,YEL,COR][i],0);
        k.cy(.024,.03,.07,x,.87,0,STL,0,14);
        k.to(.081,.01,x,.6,0,DRK,0,PI/2,0,TAU,24);
        k.to(.081,.01,x,.36,0,DRK,0,PI/2,0,TAU,24)
      }
      pad(k,.76,.03,.4,.01,.85,1.12,0,'#c8d6d4',0);
      for(let i=0;i<3;i++){within(k,k.m(.62+i*.24,1.16,.04,-.5),()=>{pad(k,.17,.02,.3,.01,0,0,0,[COR,TEA,YEL][i],K.RUB)})}
      for(let i=0;i<3;i++)within(k,k.m(.62+i*.24,1.55,.0),()=>{pad(k,.17,.09,.06,.03,0,0,.02,BLK,K.RUB);pad(k,.14,.06,.02,.02,0,0,.045,'#5fd0e6',14)})
    })});
  // The engines reach in through the wall here: each has a housing round it, with slots for the air
  for(const s of[-1,1])within(k,k.m(s*(side(-3.78,.62,.06)-.28),.13,-3.78,0,s*.27),()=>{
    pad(k,.56,1.0,.94,.08,0,0,0,WHT,K.PAINT);
    k.fine(()=>{for(let i=0;i<5;i++)pad(k,.02,.03,.56,.008,-s*.28,.22-i*.09,0,DRK,0);pad(k,.02,.07,.7,.008,-s*.28,-.32,0,COR,K.PAINT)})
  });
  // Engine room door, pipes and a warm glow
  within(k,k.m(0,0,DZ[2]+.04),()=>{pad(k,1.0,1.95,.07,.12,0,0,.03,COR,K.PAINT);
  pad(k,.84,1.78,.1,.1,0,0,.03,WHT,K.PAINT);
  turn(k,[[.16,-.02],[.2,-.01],[.205,.03],[.18,.05],[.155,.03]],0,.42,.08,STL,2,38);
  disc(k,.16,0,.42,.1,'#ffb25a',.85,0,30);
  ringZ(k,.16,.018,0,-.2,.18,COR,K.PAINT,0,36,8);
  for(let i=0;i<5;i++)k.st([0,-.2,.18],[S(i*TAU/5)*.16,-.2+C(i*TAU/5)*.16,.18],.011,COR,7);
  k.cy(.03,.04,.12,0,-.2,.12,STL,0,18,PI/2);
  text(k,'ENGINES',.4,0,.78,.085,'#ffffff','#d2461f');
    k.fine(()=>{
      for(const s of[-1,1]){
        for(let i=0;i<4;i++){
          const x=s*(.68+i*.13);
          tube(k,[[x,FL,.1],[x,.2,.1],[x+s*.06,.7,.12],[x+s*.02,1.2,.08]],.034-.005*(i%2),[STL,COR,BRASS,GRY][i],2,0,false,5,10);
          k.to(.044,.012,x,-.3+i*.12,.1,DRK,0,PI/2,0,TAU,18)
        }
        within(k,k.m(s*.88,-.05,.16),()=>gauge(k,.09,s>0?AMB:TEA,11));
        within(k,k.m(s*.98,.28,.17),()=>gauge(k,.06,COR,9))
      }
    })});
  within(k,k.m(-.78,FL,-.95),()=>{k.fine(()=>{pad(k,.36,.36,.3,.04,0,.2,0,YEL,K.PAINT);pad(k,.38,.05,.32,.02,0,.39,0,DRK,0);for(const s of[-1,1])pad(k,.03,.2,.04,.01,s*.1,.3,.155,DRK,0)})});
};
const w2=(f,s)=>k=>within(k,k.m(0,0,0,0,0,0,s,s,s),()=>f(k));
const manParts=[
  ...MP.slice(0,2).map((p,i)=>({at:[(i?-1:1)*JET.x,JET.y,JET.z+.06],mk:w2(k=>propeller(k,i?-1:1),JET.s),an:(o,t,v,st)=>{p.an(o,t,(v||0)*.45,st&&{...st,thr:st.thr*.45,turn:st.turn*.5})}})),
  // The broad flat tail that gives the ship its name
  {at:[0,.36,-6.5],mk(k){
    const g=new T.SphereGeometry(1,60,24),p=g.attributes.position;
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=(1-z)/2,w=.34+1.02*Math.pow(S(PI*Math.min(1,u*.86+.02)),.8);p.setXYZ(i,x*w,y*(.17*(1-u*.62)+.012),z*.95-.86)}
    g.computeVertexNormals();
    k.add(g,PET,0,null,K.PAINT);
    k.cy(.17,.17,.5,0,0,.05,STL,0,26,0,0,PI/2);
    k.fine(()=>{
      for(const s of[-1,1]){
        tube(k,[[s*.18,.1,-.35],[s*.4,.075,-.9],[s*.5,.045,-1.4]],.018,COR,K.PAINT,0,false,6,7);
        tube(k,[[s*.18,-.1,-.35],[s*.4,-.075,-.9],[s*.5,-.045,-1.4]],.018,COR,K.PAINT,0,false,6,7)
      }
    });
    glowDot(k,0,.02,-1.83,'#ff6a4a',.045,2.2)
  },an:(o,t,v,st)=>{
    const u=o.userData,d=u.t==null?0:clamp(t-u.t,0,.1);
    u.t=t;
    u.p=(u.p||0)+d*(.7+Math.abs(P(st).thr)*1.5);
    o.rotation.x=S(u.p)*(.06+.2*Math.abs(P(st).thr))+P(st).rise*.12;
    o.rotation.y=mix(o.rotation.y,-P(st).turn*.12,.05)
  }},
  // Flippers
  ...[1,-1].map(s=>({at:[s*2.02,-.72,2.35],mk(k){
    k.sp(.26,0,0,0,PET,0,.7,1,1,24);
    foil(k,[s*.05,.02,.36],[s*.05,.02,-.42],[s*1.0,-.62,-.18],[s*.95,-.6,-.72],.2,.09,PET);
    foil(k,[s*.72,-.44,-.03],[s*.7,-.43,-.63],[s*1.03,-.645,-.2],[s*.98,-.625,-.74],.13,.1,COR);
    k.fine(()=>{for(let i=0;i<5;i++)k.cy(.02,.02,.02,s*.17,S(i*1.257)*.15,C(i*1.257)*.15,GRY,0,8,0,0,PI/2)})
  },an:(o,t,v,st)=>{
    o.rotation.x=mix(o.rotation.x,P(st).rise*-.45,.05);
    o.rotation.z=S(t*.75+s*.4)*.07*s-P(st).turn*.16;
    o.rotation.y=S(t*.55)*.05*s
  }})),
  {at:[0,1.95,-5.9],mk(k){foil(k,[0,-.86,.02],[0,-.95,-.38],[0,.5,.12],[0,.42,-.3],.11,.08,COR)},an:(o,t,v,st)=>o.rotation.y=mix(o.rotation.y,-P(st).turn*.45,.05)},
  ...MP.filter(p=>p.in).map(p=>({...p,off:OFF})),
];
/* Water in the moon pool */
function pool(g){const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},d:{value:1}},vertexShader:'varying vec3 w,o;void main(){o=position;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform float t,d;varying vec3 w,o;float h(vec2 p){float r=length(p);return sin(p.x*13.+t*1.7)*.5+sin(p.y*15.-t*1.3+p.x*5.)*.5+sin((p.x+p.y)*22.+t*2.3)*.3+sin(r*26.-t*2.6)*.35;}void main(){vec2 p=o.xz;float e=.01;vec3 n=normalize(vec3((h(p)-h(p+vec2(e,0.)))*.9,1./.09*e*10.,(h(p)-h(p+vec2(0.,e)))*.9));vec3 V=normalize(w);float f=pow(1.-abs(dot(n,V)),3.);float g=pow(max(0.,dot(reflect(V,n),normalize(vec3(.3,.9,.2)))),24.);float c=pow(max(0.,h(p*1.3)*.5+.35),3.);vec3 a=mix(vec3(.05,.42,.5),vec3(.6,.95,.95),f);gl_FragColor=vec4((a+vec3(.5,1.,.95)*c*.35)*mix(.45,1.,d)+vec3(1.,.95,.8)*g*.8,.42+.4*f+c*.15);}'});
  const m=new T.Mesh(new T.CircleGeometry(POOL.r,56).rotateX(-PI/2),mat);m.position.set(0,FL-.2,POOL.z);m.renderOrder=3;g.add(m);return(t)=>{mat.uniforms.t.value=t}}
/* Where you can stand. x and z in the sub's own space; near() says what is within reach. */
const BOX=[[1.02,2.3,.3,2.6],[-2.3,-1.12,.42,2.5],[.86,2.3,-.56,.36],[.5,.94,-.3,.14],[-2.3,-1.02,-.6,.3],[-1.2,-.88,-.55,-.28],[1.3,2.3,-4.2,-1.15],[-2.3,-1.46,-4.2,-1.1],[-1.0,-.56,-1.14,-.76],[1.2,2.3,2.6,3.75],[-2.3,-1.2,2.6,3.75],[.76,1.2,3.08,3.52],[-1.2,-.76,3.08,3.52],[-.3,.3,3.98,4.5]],RAD=.2;
const ok=(x,z)=>{const q=Math.abs(x);
let i=false;
if(z>2.86&&z<4.75&&q<1.5)i=true;
if(Math.hypot(x,z-NB.z)<1.36)i=true;
if(z>2.2&&z<2.95&&q<.26)i=true;
if(z>-.36&&z<2.36&&q<1.75)i=true;
if(z>-.95&&z<-.3&&q<.26)i=true;
if(z>-4.0&&z<-.84&&q<1.7)i=true;
if(!i)return false;
  for(const b of BOX)if(x>b[0]-RAD&&x<b[1]+RAD&&z>b[2]-RAD&&z<b[3]+RAD)return false;
  if(Math.hypot(x,z-POOL.z)<POOL.r+.12+RAD*.7)return false;const rx=x,rz=z-(OFF[2]+.8),r=Math.hypot(rx,rz),a=Math.abs(Math.atan2(rx,rz));if(r>.5-RAD*.4&&r<1.02+RAD*.7&&a<1.25)return false;
  {const a=Math.atan2(x,z-POOL.z),r=Math.hypot(x,z-POOL.z);if(Math.abs(Math.abs(a)-PI)<1.1&&r<POOL.r+.34+.12)return false}return true};
const near=(x,z)=>Math.hypot(x,z-4.1)<.95&&z<4.7?'helm':Math.hypot(x,z-POOL.z)<POOL.r+.75?'pool':x>.1&&z>.7&&z<2.2?'bunk':'';
const manatee={name:'Manatee',hull:manHull,cockpit:manIn,pilot:k=>within(k,k.m(...OFF),()=>pilot(k,{suit:SEA})),parts:manParts,
  screens:[...LS.map(s=>({...s,m:new T.Matrix4().makeTranslation(...OFF).multiply(s.m)})),{id:'map',w:.84,h:.5145,px:[640,392],m:mats(new T.Matrix4().makeTranslation(1.42,FL+.868,-.08),new T.Matrix4().makeRotationY(-PI/2),new T.Matrix4().makeRotationX(-PI/2))}],
  lamps:ML,beam:1.7,bubble:{at:[0,NB.y,NB.z],r:NB.r,cap:NB.cap},extra:pool,seat:[0,.36+OFF[1],.8+OFF[2]],
  handling:{top:4.6,fast:6.4,drag:.45,turn:.52,quick:1.05,push:1.25,bank:.36,tilt:.3,lift:2.1,slip:.95,limit:130},cam:19,near:2.95,body:{w:2.3,h:2.15,l:5.6},cut:[2.24,2.1,6.4],bow:6.2,
  prop:[[JET.x,JET.y,JET.z-.7],[-JET.x,JET.y,JET.z-.7]],
  walk:{floor:FL,eye:1.62,spawn:[.0,3.6],ok,near,pool:[0,POOL.z],out:[0,-3.3,POOL.z]},
  lights:[{at:[0,1.45,3.3],c:0xffdcae,i:3,d:4.6},{at:[0,1.4,1.0],c:0xffd4a0,i:3.4,d:4.8},{at:[0,1.4,-2.5],c:0xfff0dc,i:3.4,d:5}],size:{length:14.4,width:6,height:6.2}};
return{tadpole,manatee,all:[tadpole,PLAYERSUB.MINNOW,manatee]};
})();
/* What the test page and the game need to know about the Minnow in the same words */
Object.assign(PLAYERSUB.MINNOW,{cam:8.4,near:1.75,body:{w:1.12,h:1.08,l:2.7},cut:[1.1,1.1,2.4],lights:[{at:[0,.72,-.05],c:0xffdcae,i:1.9,d:3},{at:[0,.3,1.25],c:0x7ff0e6,i:.5,d:1.5}],bow:2.4,prop:[[1.03,.1,-2.45],[-1.03,.1,-2.45]],size:PLAYERSUB.size});
