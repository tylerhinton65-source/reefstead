/* What makes the office look lived in: the keyboard, the clutter on the desks, the lamps and vents, and the soft shade on floor and walls.
   The room itself is js/office.js, which calls in here; js/game/intro.js puts the shade in. Load after office.js. One global: CUBICLE.
   half(s)(k): the left (-1) or right (1) half of the keyboard, so it can break. legends(s): what is printed on its keys, a flat shape for `ink`.
   desk(k), hall(k), louver(k): things that never move. shade(OFFICE): every soft shadow and patch of sun in one mesh. blob(): one under a person. */
const CUBICLE=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS;
const DARK='#2a2f33',STEEL='#b9c2c4',PAPER='#f2efe6',PLAST='#e9e5da';
const rb=(...a)=>OFFICE.bits.rb(...a),both=f=>{f(1);f(-1)};

/* ---- the keyboard ---- an old beige one, 16 keys wide. [how wide, what is on it]; nothing on it is a gap */
const U=.0268,V=.0245,TOP=.0345,ROWS=[
  [[1,'Esc'],[.5],...['F1','F2','F3','F4'].map(t=>[1,t]),[.25],...['F5','F6','F7','F8'].map(t=>[1,t]),[.25],...['F9','F10','F11','F12'].map(t=>[1,t]),[1,'Del'],[1,'Home']],
  [...'`1234567890-='].map(t=>[1,t]).concat([[2,'Back'],[1,'PgUp']]),
  [[1.5,'Tab'],...[...'QWERTYUIOP[]'].map(t=>[1,t]),[1.5,'\\'],[1,'PgDn']],
  [[1.75,'Caps'],...[...'ASDFGHJKL;\''].map(t=>[1,t]),[2.25,'Enter'],[1,'End']],
  [[2.25,'Shift'],...[...'ZXCVBNM,./'].map(t=>[1,t]),[1.75,'Shift'],[1,'▲'],[1,'Fn']],
  [[1.25,'Ctrl'],[1.25,''],[1.25,'Alt'],[6.25,' '],[1,'Alt'],[1,'Fn'],[1,'Ctrl'],[1,'◄'],[1,'▼'],[1,'►']]
];
const KEYS=ROWS.flatMap((r,j)=>{
  let x=-8;
  return r.map(([w,t])=>{x+=w;return{x:(x-w/2)*U,z:(j-2.5)*V+(j?.0015:-.0015),w:w*U-.0022,t,j}}).filter(q=>q.t!=null)
});
const side=q=>q.t==' '||q.x<0?-1:1; // the space bar stays with the left half when it breaks
function cap(k,w,d,x,y,z,c,h=.0125){ // narrower at the top, like a real one
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position;
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*(w-.0066)/w);p.setZ(i,p.getZ(i)*(d-.006)/d-.0008)}
  g.computeVertexNormals();
  k.add(g,c,0,k.m(x,y,z),21)
}
const half=s=>k=>{
  k.indoor=true;
  const CASE='#cbc3ab',LOW='#a8a18c';
  // the case: a thin base, a rim round the keys, a deeper lip in front, and feet at the back
  rb(k,.216,.008,.166,.004,s*.1125,.001,0,LOW);
  k.bx(.2225,.013,.17,s*.11125,.0145,0,CASE,0,0,0,0,21);
  both(b=>k.bx(.2225,.0045,.0065,s*.11125,.0225,b*.0818,'#d8d1bb',0,0,0,0,21));
  k.bx(.0055,.0045,.157,s*.2197,.0225,0,'#d8d1bb',0,0,0,0,21);
  k.bx(.2,.003,.004,s*.11,.0145,.0862,LOW);
  k.bx(.04,.006,.016,s*.16,-.001,-.06,DARK);
  k.bx(.211,.001,.154,s*.1115,.0213,0,'#57534a'); // the dark between the keys
  for(const q of KEYS)if(side(q)==s){
    const n=hash(q.x*91|0,q.j),grey=q.t.length>1||q.w>.03||'▲◄▼►'.includes(q.t)&&q.t!=='';
    cap(k,q.w,V-.0022,q.x,TOP-.0062,q.z,q.t=='Esc'?'#a9503c':q.t==' '?'#ddd4b8':grey?['#aaa494','#a29c8b'][n>.5?1:0]:['#ebe3cb','#e4dbc0','#e8dfc4'][n*3|0])
  }
  // three little lights, and a sticker from IT
  if(s>0)for(let i=0;i<3;i++)k.bx(.004,.001,.002,.196+i*.0075,.0253,-.0818,i?'#4b5a4d':'#6fe07e',i?0:1);
  else k.bx(.022,.0006,.0045,-.195,.0251,.0818,PAPER)
};
// what is printed on the keys. The ones used most have worn away
const WORN={E:.25,A:.2,S:.3,T:.45,O:.4,N:.45,C:.5,V:.5,Ctrl:.45,Enter:.4,Back:.3};
function legends(s){
  const W=1024,H=384,sc=W/.44,c=document.createElement('canvas'),x=c.getContext('2d');
  c.width=W;
  c.height=H;
  x.textBaseline='middle';
  for(const q of KEYS)if(q.t!=' '&&q.t){
    const X=(q.x+.22)*sc,Y=(q.z+.0825)*sc,one=q.t.length==1,a=WORN[q.t]||.9;
    x.fillStyle=`rgba(${q.t=='Esc'?'255,240,225':'52,50,46'},${a})`;
    x.font=`600 ${one?24:15}px Saira,Arial,sans-serif`;
    x.textAlign=one?'center':'left';
    x.fillText(q.t,one?X-5:X-q.w*sc/2+11,Y-(one?6:4))
  }
  // years of thumbs on the space bar
  const b=KEYS.find(q=>q.t==' '),g=x.createRadialGradient(0,0,0,0,0,60);
  g.addColorStop(0,'rgba(255,252,240,.55)');
  g.addColorStop(1,'rgba(255,252,240,0)');
  x.save();
  x.translate((b.x+.24)*sc,(b.z+.0825)*sc);
  x.scale(1.5,.28);
  x.fillStyle=g;
  x.fillRect(-60,-60,120,120);
  x.restore();
  const t=new T.CanvasTexture(c),x0=s<0?-.22:.0,x1=s<0?.05:.22,p=new T.PlaneGeometry(x1-x0,H/sc),uv=p.attributes.uv;
  t.colorSpace=T.SRGBColorSpace;
  t.anisotropy=8;
  for(let i=0;i<4;i++)uv.setX(i,(x0+uv.getX(i)*(x1-x0)+.22)/.44);
  p.rotateX(-PI/2).translate((x0+x1)/2,TOP+.0006,H/sc/2-.0825);
  p.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(16).fill(1),4));
  const o=new T.Mesh(p,ink(t));
  o.renderOrder=3;
  return o
}
// one see-through material for print and for shade, so there is only one more effect to prepare
let white=null;
function ink(map){
  if(!map&&!white){white=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);white.colorSpace=T.SRGBColorSpace;white.needsUpdate=true}
  return new T.MeshBasicMaterial({map:map||white,vertexColors:true,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
}

/* ---- your desk ---- the top of it is at y */
function desk(k,y){
  k.indoor=true;
  // mouse and mat, a cork coaster under the mug
  rb(k,.23,.003,.2,.012,-2.115,y,-.9,'#33474f',0,0,17);
  k.at(-2.12,y+.003,-.9,.12,()=>{
    k.sp(1,0,.006,0,'#d5cdb5',0,.031,.026,.054,22,0,0);
    k.bx(.0016,.004,.05,0,.0305,-.028,'#8b8471');
    k.cy(.0065,.0065,.005,0,.031,-.027,DARK,0,14,0,PI/2)
  });
  k.pipe([[-2.125,y+.012,-.955],[-2.14,y+.006,-1.03],[-2.2,y+.005,-1.12],[-2.3,y+.005,-1.3]],.0022,'#8b8471');
  k.cy(.052,.052,.004,-1.87,y+.002,-.93,'#b98f5e',0,28);
  // two trays: IN is full, OUT is not
  k.at(-3.62,y,-1.17,.06,()=>{
    for(const h of[0,.09]){
      rb(k,.34,.006,.25,.01,0,h+.012,0,'#3a4146');
      both(s=>k.bx(.006,.05,.25,s*.168,h+.037,0,'#3a4146'));
      k.bx(.34,.05,.006,0,h+.037,-.123,'#3a4146')
    }
    both(s=>both(q=>k.cy(.005,.005,.09,s*.16,.06,q*.115,STEEL,0,8)));
    for(let i=0;i<9;i++)k.bx(.29,.0035,.205,.004*S(i*5),.112+i*.0042,.004*S(i*3),i%4==2?'#efe1a6':PAPER,0,.05*S(i*7));
    k.bx(.29,.003,.205,0,.021,0,PAPER,0,.1)
  });
  // a lamp with a green glass shade, on because it is nearly five
  k.at(-3.99,y,-1.24,0,()=>{
    k.la([[0,0],[.07,0],[.072,.012],[.03,.022],[.012,.035],[0,.035]],0,0,0,'#a98a4a',0,28,2);
    k.pipe([[0,.02,0],[0,.24,0],[.02,.32,.03],[.06,.35,.08]],.007,'#a98a4a');
    k.la([[.02,.045],[.05,.03],[.08,-.005],[.086,-.02],[.08,-.02],[.045,.018],[.018,.03]],.07,.34,.095,'#2f7a58',.22,28,21);
    k.sp(.026,.07,.342,.095,'#ffe2a6',1,1,1,1,14)
  });
  // paper handkerchiefs, for reviews
  k.at(-1.74,y,-1.3,.12,()=>{
    rb(k,.21,.075,.115,.008,0,0,0,'#7fa9b5');
    k.bx(.12,.001,.035,0,.0755,0,DARK);
    for(let i=0;i<4;i++)k.add(new T.ConeGeometry(.035-.004*i,.075,7,1,true),'#fbfaf5',.05,k.m((i-1.5)*.012,.1,.004*S(i*3),.25*S(i*2),i,.35*S(i*4)),17)
  });
  // a desk calendar, still on October
  k.at(-2.98,y,-1.27,.2,()=>{
    k.bx(.17,.12,.004,0,.058,.028,PAPER,0,0,-.42);
    k.bx(.17,.12,.004,0,.058,-.028,'#d9d2c0',0,0,.42);
    k.bx(.17,.024,.0015,0,.1,.0155,'#b8492f',0,0,-.42);
    for(let i=0;i<14;i++)k.to(.006,.0011,-.078+i*.012,.113,0,DARK,0,PI/2,0,TAU,10);
    for(let r=0;r<4;r++)for(let c=0;c<7;c++)k.bx(.009,.008,.0008,-.066+c*.022,.079-r*.0165,.0232+r*.0072,r*7+c>16?'#c4bfb2':'#6f787c',0,0,-.42)
  });
  // pens, clips, a note that says it is urgent
  for(const[x,z,a,c]of[[-2.82,-.86,1.1,'#2d5f9a'],[-1.66,-.93,-.5,'#c0463a']])k.at(x,y+.0045,z,a,()=>{k.cap(.0042,.12,0,0,0,c,0,PI/2);k.cy(.0046,.0046,.03,-.048,0,0,DARK,0,10,0,PI/2)});
  for(let i=0;i<6;i++)k.at(-2.8+hash(i,3)*.16,y+.0015,-1.1+hash(i,5)*.1,hash(i,8)*6,()=>k.pipe([[-.012,0,.003],[.01,0,.003],[.013,0,0],[.01,0,-.003],[-.008,0,-.003],[-.01,0,-.0005],[.006,0,-.0005]],.0007,STEEL));
  k.bx(.076,.004,.076,-2.76,y+.002,-.98,'#f3dc6b',0,.2);
  // notes along the edge of the screen
  k.bx(.052,.052,.002,-2.785,y+.24,-1.244,'#f3dc6b',0,0,0,0);
  k.bx(.052,.052,.002,-2.217,y+.42,-1.244,'#f0a9b4',0,0,0,.08);
  // cables: down the back of the screen and through a hole in the desk
  k.pipe([[-2.5,y+.2,-1.33],[-2.48,y+.06,-1.36],[-2.42,y+.01,-1.38],[-2.3,y+.006,-1.39]],.004,DARK);
  k.cy(.028,.028,.006,-2.28,y+.002,-1.385,DARK,0,20);
  k.pipe([[-2.28,y-.04,-1.385],[-2.26,.4,-1.4],[-2.35,.12,-1.38],[-2.5,.04,-1.36]],.005,DARK);
  rb(k,.3,.035,.055,.01,-2.62,.013,-1.36,PLAST);
  k.bx(.012,.008,.02,-2.49,.05,-1.36,'#ff5a3a',.9);
  // on the side desk: the little boat you look at when Jerry talks
  k.at(-3.9,y,.98,.5,()=>{
    rb(k,.2,.014,.075,.008,0,0,0,'#5a3b26',0,0,29);
    both(s=>k.st([s*.05,.012,0],[s*.05,.04,0],.003,'#c9a24b',8));
    k.sp(1,0,.052,0,'#f2ede0',0,.095,.024,.028,24);
    k.sp(1,0,.057,0,'#2f5f7a',0,.09,.012,.0265,24);
    rb(k,.15,.004,.036,.014,-.004,.069,0,'#b07a4c',0,0,29);
    k.st([.012,.07,0],[.012,.3,0],.0022,'#7b5233',8);
    k.st([.012,.09,0],[-.08,.088,0],.0018,'#7b5233',8);
    const tri=(a,b,c,q)=>both(s=>{const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(s>0?[...a,...b,...c]:[...a,...c,...b],3));g.computeVertexNormals();k.add(g,q,.05,null,17)});
    tri([.008,.095,0],[.008,.29,0],[-.078,.095,.012],'#fbf8ef');
    tri([.018,.085,0],[.085,.076,0],[.016,.26,0],'#e9604a')
  });
  // a shelf of folders over it, held by two brackets
  k.at(-4.2,1.42,.35,PI/2,()=>{
    rb(k,1.5,.03,.25,.01,0,0,.13,'#c08d5c',0,0,29);
    both(s=>{k.bx(.022,.16,.022,s*.6,-.08,.014,DARK);k.st([s*.6,-.15,.02],[s*.6,-.005,.2],.008,DARK,8)});
    let x=-.68;
    for(let i=0;i<13;i++){
      const w=[.055,.07,.045][i%3],h=.29+.02*(i%2),c=['#2f6f7a','#8d3b33','#38434a','#c99a3e','#4d7a5a'][(i*7)%5],lean=i==12?-.24:0;
      k.at(x+w/2+(lean?.05:0),.03,.13,0,()=>{
        k.bx(w,h,.22,0,h/2,0,c,0,0,0,lean,17);
        if(!lean){k.bx(w*.66,.075,.002,0,h*.68,.111,PAPER);k.to(.0085,.0022,0,h*.22,.1112,STEEL,0,0,0,TAU,14)}
      });
      x+=w+.004
    }
    plant(k,.55,.03,.13)
  });
  // the bin, with versions one to thirteen
  k.at(-3.2,0,-1.12,0,()=>{
    k.la([[0,.012],[.1,.012],[.13,.29],[.137,.295],[.137,.28],[.108,.02],[0,.02]],0,0,0,'#4a5257',0,28,2);
    for(let i=0;i<9;i++)k.add(new T.IcosahedronGeometry(.045+.012*hash(i,2),1),i%3?PAPER:'#e2dccb',0,k.m((hash(i,4)-.5)*.13,.22+.06*hash(i,6),(hash(i,9)-.5)*.13,i,i*2),17)
  });
  k.add(new T.IcosahedronGeometry(.045,1),PAPER,0,k.m(-2.98,.05,-.72,1,2),17)
}
function plant(k,x,y,z){ // something small that hangs over the edge
  k.at(x,y,z,0,()=>{
    k.la([[0,0],[.05,0],[.062,.09],[.055,.09],[.05,.08],[0,.08]],0,0,0,'#d9d2c2',0,24);
    for(let i=0;i<12;i++){
      const a=i*2.4,r=.05+.05*hash(i,1),d=i%3?.04:-.12*hash(i,7),q=[S(a)*r,.12+d,C(a)*r+.02];
      k.pipe([[0,.08,0],[S(a)*r*.7,.14,C(a)*r*.7],q],.0025,'#4f7d43');
      k.sp(.03,...q,i%2?'#6aa657':'#4c8743',0,.7,.18,1,8,.4,a)
    }
  })
}

/* ---- the rest of the floor ---- */
function hall(k,{TOP:H,L,RT,END,GLASS,BACK}){
  k.indoor=true;
  // on the ceiling: air vents, sprinklers, a speaker for announcements
  for(const[x,z]of[[-1.5,1.3],[-1.5,-3.7],[-3.3,-6.2],[.9,-11.2]]){
    k.bx(.56,.012,.56,x,H-.008,z,'#cfc9bb');
    k.bx(.5,.004,.5,x,H-.0155,z,'#5d5c57');
    for(let i=0;i<9;i++)k.bx(.5,.014,.034,x,H-.018,z-.216+i*.054,'#e6e1d4',0,0,.6)
  }
  for(const z of[3,.2,-4.8,-8.2,-12])k.at(-1.2,H-.012,z,0,()=>{k.cy(.032,.032,.006,0,0,0,STEEL,0,18);k.cy(.006,.006,.04,0,-.02,0,STEEL,0,8);k.cy(.017,.017,.003,0,-.042,0,'#c0463a',0,14)});
  // a clock over Jerry's door: 4:52, all day
  k.at(-.0,2.49,GLASS+.045,0,()=>{
    k.cy(.15,.15,.03,0,0,.012,DARK,0,40,PI/2);
    k.cy(.136,.136,.004,0,0,.0285,'#f7f3e8',.12,40,PI/2);
    for(let i=0;i<12;i++){const a=i*TAU/12;k.bx(i%3?.006:.011,i%3?.016:.026,.002,S(a)*.115,C(a)*.115,.0315,DARK,0,0,0,-a)}
    for(const[a,l,w]of[[(4+52/60)*TAU/12,.066,.011],[52*TAU/60,.1,.007]])k.bx(w,l,.0025,S(a)*l*.42,C(a)*l*.42,.0335,DARK,0,0,0,-a);
    k.cy(.008,.008,.006,0,0,.034,'#c0463a',0,14,PI/2)
  });
  // the sign with the way out hangs from two rods
  rb(k,.46,.19,.05,.01,0,2.42,2.2,'#e6e2d6');
  both(s=>k.st([s*.17,2.6,2.2],[s*.17,H,2.2],.006,STEEL,8));
  // sockets low on the walls
  for(const z of[1.9,-2.6,-5.6])k.at(L+.006,.32,z,PI/2,()=>{rb(k,.08,.12,.008,.008,0,-.06,0,PAPER);both(s=>k.bx(.006,.018,.002,0,s*.026,.005,DARK))});
  // a post between the windows on the outside wall, so that side isn't one flat sheet
  for(const z of[-8.15,-4.5,-.7,3.1])rb(k,.05,H-.12,.2,.01,RT-.02,.12,z,'#e3dccd');
  // the two empty desks still have a keyboard each, and one a cold cup
  for(const z of[-3,-6])k.at(-2.5,.74,z-.93,.05*S(z),()=>{half(1)(k);half(-1)(k)});
  k.at(-3.2,.74,-3.95,0,()=>{k.la([[0,0],[.032,0],[.042,.1],[.04,.1],[.031,.008],[0,.008]],0,0,0,'#f4f0e6',0,22);k.cy(.0385,.0385,.004,0,.07,0,'#3a2413',0,20);k.cy(.0405,.037,.035,0,.05,0,'#a8744a',0,22)});
  // Jerry has a rug with a border, a lamp and a window sill's worth of awards
  k.at(-3.3,.87,-12.72,0,()=>{for(let i=0;i<4;i++){const x=.12+i*.15;rb(k,.07,.02,.07,.006,x,0,0,'#3a2a20',0,0,29);k.bx(.05,.1+.02*(i%2),.012,x,.07+.01*(i%2),0,['#cfe3e6','#d8b04e','#cfe3e6','#c9a24b'][i],.05,0,0,0,21)}});
  k.at(1.1,0,-12.6,0,()=>{
    k.la([[0,0],[.15,0],[.15,.02],[.02,.035],[0,.035]],0,0,0,'#8a6a34',0,28,2);
    k.cy(.012,.012,1.5,0,.78,0,'#8a6a34',0,12);
    k.la([[.12,0],[.19,-.26],[.185,-.26],[.115,0]],0,1.66,0,'#ffe3b0',.62,30,17);
    k.sp(.04,0,1.5,0,'#fff0cc',1,1,1,1,12)
  })
}
// the grid of thin fins under a strip light. It hangs at y = 0
function louver(k){
  for(let i=-2;i<=2;i++)k.bx(.005,.026,1.18,i*.115,-.022,0,'#dcd8cc',.25);
  for(let i=0;i<9;i++)k.bx(.58,.024,.004,0,-.021,-.54+i*.135,'#dcd8cc',.25)
}

/* ---- soft shade and sun ---- quads whose corners carry how strong they are: nothing here is worked out while you play */
const P=[],Q=[],I=[];
const rgb=c=>{const q=new T.Color(c);return[q.r,q.g,q.b]};
const ease=x=>x*x*(3-2*x);
// a patch: o the middle, u and v half its sides, strongest in the middle, gone at the rim. f: how much of it is soft
function pad(o,u,v,a,f=.6,c='#1a120c',g=f){
  const n0=P.length/3,E=q=>[[-1,0],[-1+q*.33,.26],[-1+q*.66,.74],[-1+q,1],[1-q,1],[1-q*.66,.74],[1-q*.33,.26],[1,0]],X=E(f),Y=E(g),q=rgb(c);
  for(const[t,b]of Y)for(const[s,d]of X){P.push(...[0,1,2].map(i=>o[i]+u[i]*s+v[i]*t));Q.push(...q,a*b*d)}
  for(let j=0;j<7;j++)for(let i=0;i<7;i++){const e=n0+j*8+i;I.push(e,e+8,e+1,e+1,e+8,e+9)}
}
// a band that is strongest along one side (from p, along u) and fades out along v
function band(p,u,v,a,c='#1a120c'){
  const n0=P.length/3,q=rgb(c);
  for(let j=0;j<=5;j++)for(let i=0;i<=1;i++){P.push(...[0,1,2].map(e=>p[e]+u[e]*i+v[e]*j/5));Q.push(...q,a*(1-j/5)**2)}
  for(let j=0;j<5;j++){const e=n0+j*2;I.push(e,e+2,e+1,e+1,e+2,e+3)}
}
function done(){
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('color',new T.Float32BufferAttribute(Q,4));
  g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2).fill(.5),2));
  g.setIndex([...I]);
  P.length=Q.length=I.length=0;
  const m=ink();
  m.side=T.DoubleSide;
  const o=new T.Mesh(g,m);
  o.renderOrder=2;
  return o
}
function shade({TOP:H,L,RT,END,GLASS,BACK,DESKY},WINDOWS,lampAt){
  const F=.0045,R=.0165,len=END-BACK; // just over the wood, just over the carpet
  const floor=(x,z,w,d,a,y=F,f)=>pad([x,y,z],[w/2,0,0],[0,0,d/2],a,f);
  // where walls meet the floor, the ceiling and each other
  for(const[x,s]of[[L,1],[RT,-1]]){
    band([x+s*.022,F,BACK],[0,0,len],[s*.55,0,0],.42);
    band([x+s*.004,H-.01,BACK],[0,0,len],[0,-.45,0],.3);
    band([x+s*.004,.13,BACK],[0,0,len],[0,.5,0],.2);
    for(const[z,q]of[[BACK,1],[END-.03,-1],[GLASS+.05,1],[GLASS-.05,-1]])band([x+s*.0045,0,z],[0,H,0],[0,0,q*.5],.24)
  }
  for(const[z,s]of[[BACK,1],[GLASS,-1],[GLASS,1],[END-.03,-1]])band([L,F,z+s*.03],[RT-L,0,0],[0,0,s*.5],.36);
  band([L,H-.01,BACK+.004],[RT-L,0,0],[0,-.45,0],.3);
  for(const[x,q]of[[L,1],[RT,-1]])band([x,0,BACK+.0045],[0,H,0],[q*.5,0,0],.24);
  // under the desks and against the cubicle walls
  for(const z of[0,-3,-6]){
    floor(-2.65,z-1.12,3.3,1.05,.72,R,.5);
    for(const[a,s]of[[z-1.47,1],[z+1.47,-1]])band([L,R,a],[3.1,0,0],[0,0,s*.45],.42);
    band([-1.13,R,z-1.48],[0,0,1.48],[-.4,0,0],.38);
    band([-1.068,F,z-1.5],[0,0,1.5],[.42,0,0],.46);
    // the padding gets darker towards the floor, and right behind the screen
    band([L,.1,z-1.4735],[3.1,0,0],[0,.62,0],.6);
    pad([-2.5,1.02,z-1.4725],[.46,0,0],[0,.3,0],.42,.8);
    band([L,DESKY+.0012,z-1.47],[3.1,0,0],[0,0,.24],.42);
    band([-1.0695,.1,z-1.5],[0,0,1.5],[0,.5,0],.3)
  }
  floor(-3.85,.35,.95,2.3,.66,R,.5);
  band([L+.02,DESKY+.0012,-.7],[0,0,2.1],[.2,0,0],.4);
  band([L+.004,1.42,-.42],[0,0,1.54],[0,-.42,0],.42); // below the shelf
  // things that stand on your desk
  const top=(x,z,w,d,a=.5,f=.9)=>pad([x,DESKY+.0016,z],[w/2,0,0],[0,0,d/2],a,f);
  top(-2.5,-1.27,.42,.34,.62);top(-1.45,-1.1,.38,.34,.55);top(-1.74,-1.3,.33,.24,.55);top(-3.62,-1.17,.5,.4,.55);top(-2.98,-1.27,.27,.2,.5);
  top(-3.99,-1.24,.26,.26,.5);top(-3.75,.2,.42,.46,.55);top(-3.9,.98,.22,.32,.5);top(-1.87,-.93,.17,.17,.55);
  pad([-3.92,DESKY+.002,-1.14],[.3,0,0],[0,0,.24],.42,1,'#ffd58a'); // what the green lamp lights
  // cabinets, copier, cooler, plants, Jerry's things
  floor(-3.07,-8.55,2.35,1.1,.7,F,.4);floor(-3.3,3.4,1.3,1,.7);floor(-1.5,3.66,.66,.66,.7,F,.8);floor(1.05,3.45,.62,.62,.65,F,.95);
  floor(PRINT[0],PRINT[2],.85,.75,.65,R,.75);
  floor(-1.6,-11.1,2.5,1.4,.72,F,.5);floor(-3.3,-12.7,1.9,.85,.66);floor(-3.75,-9.6,.72,.72,.6,F,.95);floor(1.1,-12.6,.5,.5,.5,F,.95);
  // the polish on the wood gives the strip lights back, longer than they are
  for(const[x,z]of lampAt)if(x==0)pad([.13,.005,z],[.42,0,0],[0,0,1.05],.17,1,'#fff0d2',.9);
  // sun: a low one, late in the afternoon, between the slats of the blinds
  for(const q of WINDOWS)for(let i=0;i<9;i++){
    const x=RT-.28-i*.2,z=q.z+.16+i*.1;
    pad([x,.0056,z],[.052,0,0],[0,0,q.w/2-.12],.4-.026*i,.5,'#ffc673',.09)
  }
  for(const z of[0,-3,-6])for(let i=0;i<5;i++)pad([-1.066,.2+i*.19,z-.72],[0,0,.7],[0,.036,0],.17,.12,'#ffcb80',.6);
  return done()
}
const PRINT=[-1.95,.44,1.2];
function blob(r=.36,a=.62){pad([0,.0175,0],[r,0,0],[0,0,r],a,1);return done()}
return{half,legends,cap,desk,hall,louver,shade,blob}
})();
