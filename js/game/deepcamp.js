/* ---------- The botanist's camp ----------
   On the big island of the Starry Lake: a tent with a cot, a work table, a chair by the water, a garden in pots, a string of lights and the
   small boat Out of Office, pulled up on the shore. DEEPCAMP(g,kitted) builds it once, from under.js, a slice at a time.
   What you find there (journal notes and light seeds) lies on the furniture: js/places.js and js/parts.js. */
const DEEPCAMP=function*(g,kitted){
  const K=DEEPKIT,TAU=Math.PI*2,S=Math.sin,C=Math.cos,k=new Kit,hi=!coarse,{sheet}=CREATURES;
  const CX=77.5,CZ=-103.5,WOODY='#8a6a45',f=(x,z)=>K.floorAt(x,z,-33)??-36.4,at=(x,z,ry,h)=>k.at(CX+x,f(CX+x,CZ+z),CZ+z,ry,h);
  const tone=new T.Color,shade=(c,m)=>tone.set(c).multiplyScalar(m);
  // for things that stand on a slope: they lean with the ground
  const lean=(x,z,ry,up,h)=>{
    const X=CX+x,Z=CZ+z,n=new T.Vector3(f(X-.8,Z)-f(X+.8,Z),1.6,f(X,Z-.8)-f(X,Z+.8)).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n),was=k.o;
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry));
    k.o=new T.Matrix4().compose(new T.Vector3(X,f(X,Z)+up,Z),q,new T.Vector3(1,1,1));
    h();
    k.o=was
  };
  // a lantern to carry: glass with a flame in it, a wire cage, a cap and a handle
  const lantern=(x,y,z,s=1)=>{
    k.cy(.085*s,.1*s,.05*s,x,y+.025*s,z,'#33404a',0,20);
    k.cy(.066*s,.066*s,.17*s,x,y+.135*s,z,'#ffb861',.42,20);
    k.sp(.024*s,x,y+.12*s,z,'#fff0c4',1.1,1,1.9,1,12);
    for(let i=0;i<4;i++){const a=i/4*TAU+.4;k.st([x+S(a)*.078*s,y+.04*s,z+C(a)*.078*s],[x+S(a)*.072*s,y+.24*s,z+C(a)*.072*s],.0055*s,'#33404a',6)}
    k.la([[.09,0],[.085,.02],[.05,.05],[.03,.08],[.034,.095],[0,.1]].map(q=>q.map(v=>v*s)),x,y+.225*s,z,'#33404a',0,20);
    k.pipe(Array.from({length:11},(_,i)=>{const a=(i/10-.5)*Math.PI;return[x+S(a)*.085*s,y+.27*s+C(a)*.12*s,z]}),.006*s,'#8d9aa3')
  };

  // the tent: canvas that hangs between its poles, a back wall, flaps tied open, a floor, and a bed in it
  lean(-1.1,-6.1,.7,.01,()=>{
    const W=1.5,H=2.15,L=1.75,sag=z=>H-.1*(1-(z/L)*(z/L)),CLOTH='#e08a42';
    // across: -1 at one hem, 0 on the ridge, 1 at the other hem
    const skin=(s,z,o=1)=>{const a=Math.abs(s),h=sag(z);return[s*W*o-Math.sign(s)*.1*S(a*Math.PI)*(1-.6*Math.abs(z/L)),(h*(1-a)-.04*S(a*Math.PI))*o+.02,z*o]};
    const seam=v=>1-.16*Math.pow(Math.abs(C(v*Math.PI*3)),24);
    sheet(k,hi?36:14,hi?16:6,(u,v)=>skin(u*2-1,(v*2-1)*L),(u,v)=>shade(CLOTH,(.8+.2*S(u*Math.PI))*seam(v)*(1-.12*CREATURES.nz(u*9,v*7))),17,.1);
    sheet(k,hi?36:14,hi?10:6,(u,v)=>skin(u*2-1,(v*2-1)*L,.982),(u,v)=>shade('#f3b46a',(.6+.35*S(u*Math.PI))*seam(v)),17,.34);
    // the back wall, a little blown out
    for(const[o,c,e]of[[1,CLOTH,.1],[.975,'#f3b46a',.34]])sheet(k,hi?18:8,hi?12:6,(u,v)=>{
      const s=(u*2-1),y=(1-v)*sag(L)*o,w=v*W*o;
      return[s*w-Math.sign(s)*.1*S(v*Math.PI)*.4*Math.abs(s),y+.02,-L*o-.1*S(v*Math.PI)*(1-s*s)]
    },(u,v)=>shade(c,.72+.24*v),17,e);
    // hems and edges are rolled, so the cloth has a thickness
    for(const s of[-1,1]){
      k.pipe(Array.from({length:9},(_,i)=>skin(s*(1-i/8),L)),.022,'#b9672c');
      k.pipe(Array.from({length:9},(_,i)=>skin(s*(1-i/8),-L)),.022,'#b9672c');
      k.pipe(Array.from({length:9},(_,i)=>skin(s,(i/4-1)*L)),.024,'#b9672c');
      // a flap, gathered to the side and tied
      sheet(k,hi?20:8,hi?16:7,(u,v)=>{
        const p=skin(s*(.06+.92*v),L),tie=1-.62*Math.exp(-Math.pow((v-.55)/.16,2)),w=.34*(.25+.75*v)*tie;
        return[p[0]-s*w*u,p[1]-.03-.05*u,L+.03+.07*tie*S(u*Math.PI*5)*(.4+.6*v)]
      },(u,v)=>shade(CLOTH,.72+.28*C(u*Math.PI*5)),17,.1);
      const t=skin(s*.57,L);
      k.to(.075,.013,t[0]-s*.05,t[1]-.02,L+.03,'#f3e6c4',0,0,0,TAU,20);
      // poles at both ends, ropes to pegs
      k.st([0,0,s*(L-.05)],[0,sag(L)+.12,s*(L-.05)],.03,WOODY,10);
      k.sp(.042,0,sag(L)+.13,s*(L-.05),'#c9a24a',0,1,1,1,12);
      const peg=(a,b)=>{k.st(a,b,.009,'#efe2bf',6);k.st([b[0],b[1]-.12,b[2]],[b[0]+(b[0]-a[0])*.04,b[1]+.08,b[2]+(b[2]-a[2])*.04],.018,WOODY,7)};
      peg([0,sag(L)+.06,s*(L-.05)],[.25*s,.02,s*(L+1.35)]);
      for(const z of[-1,0,1])peg([s*W,.05,z*(L-.12)],[s*(W+.28),.02,z*(L-.02)])
    }
    k.st([0,sag(L),-L],[0,sag(L),L],.024,WOODY,8);
    sheet(k,10,8,(u,v)=>[(u*2-1)*W*.95,.035+.012*S(u*21)*S(v*17),(v*2-1)*L*.97],(u,v)=>shade('#5d6f6a',.8+.2*S(u*60)*S(v*60)),17);
    // the bed: a frame, a sleeping bag turned open, a pillow with a dent
    for(const x of[-.98,-.22])k.st([x,.36,-1.45],[x,.36,.55],.022,'#a98a5a',8);
    for(const z of[-1.35,-.45,.45])for(const s of[-1,1])k.st([-.6-s*.38,.36,z],[-.6+s*.3,.03,z],.018,'#a98a5a',7);
    k.rb(.74,.03,1.98,.012,-.6,.375,-.45,'#d9cba4');
    k.rb(.68,.14,1.36,.065,-.6,.46,-.16,'#3f7f8c');
    k.rb(.69,.1,.3,.05,-.6,.53,-.72,'#f0c987');
    for(let i=0;i<4;i++)k.rb(.685,.02,.025,.008,-.6,.53,-.42+i*.27,'#2f6370');
    k.rb(.52,.13,.34,.06,-.6,.46,-1.18,'#f6eeda');
    // a crate for a night table: a cup, a lantern
    k.rb(.5,.34,.42,.02,.62,.2,-1.1,'#8d6a42');
    for(const y of[.1,.2,.3])k.rb(.52,.012,.44,.004,.62,y,-1.1,'#5f452a');
    k.rb(.54,.03,.46,.01,.62,.385,-1.1,'#a37b50');
    lantern(.72,.4,-1.18,.8);
    // boots by the door
    for(const s of[0,1]){k.rb(.11,.22,.13,.04,.98+s*.15,.15,1.12,'#4b6b3c');k.rb(.11,.09,.26,.04,.98+s*.15,.085,1.19,'#4b6b3c');k.to(.045,.012,.98+s*.15,.26,1.12,'#6f9458',0,Math.PI/2,0,TAU,16)}
  });

  // the table: four planks on two trestles, a microscope, a lantern and far too many jars
  at(1.6,-2.2,-.35,()=>{
    for(let i=0;i<4;i++)k.rb(2.3+.05*S(i*7),.045,.19,.01,.02*S(i*5),.8,-.3+i*.2,['#a87f52','#9c7448','#b0875a','#a2794d'][i]);
    for(const x of[-.82,.82]){
      k.rb(.08,.07,.8,.012,x,.745,0,WOODY);
      for(const s of[-1,1])for(const e of[-1,1])k.st([x+e*.02,.74,s*.1],[x+e*.15,-.12,s*.37],.026,WOODY,8);
      k.st([x-.09,.3,-.26],[x-.09,.3,.26],.018,WOODY,7)
    }
    k.st([-.82,.4,0],[.82,.4,0],.02,WOODY,8);
    const y=.823;
    // microscope: foot, arm, stage, tube, eyepiece
    k.rb(.2,.03,.26,.012,-.5,y+.015,.02,'#2b353e');
    k.pipe([[-.5,y+.02,-.07],[-.5,y+.13,-.1],[-.5,y+.25,-.08],[-.5,y+.31,-.02]],.019,'#c9a24a');
    k.rb(.13,.014,.13,.005,-.5,y+.115,.03,'#2b353e');
    k.st([-.5,y+.15,.045],[-.5,y+.31,-.005],.022,'#c9a24a',14);
    k.st([-.5,y+.31,-.005],[-.5,y+.4,-.035],.027,'#2b353e',14);
    k.cy(.022,.022,.09,-.5,y+.2,-.085,'#e8d28c',0,14,0,0,Math.PI/2);
    lantern(.93,y,-.04);
    // jars: glass, a light of its own in each, a cork
    for(let i=0;i<6;i++){
      const x=-.12+(i%3)*.25+.03*S(i*4),z=-.2+(i/3|0)*.24,h=.12+.05*hash(i,3);
      k.la([[0,0],[.052,0],[.06,.012],[.06,h],[.045,h+.02],[.045,h+.035]],x,y,z,shade(K.LEAF[i%4],.8).getStyle(),.28,20);
      k.sp(.024,x,y+h*.45,z,K.LEAF[i%4],1.1,1,1.2,1,12);
      k.cy(.046,.04,.035,x,y+h+.045,z,'#c49a5a',0,16)
    }
    // an open notebook and a pencil
    for(const s of[-1,1])k.rb(.15,.016,.21,.006,-.86+s*.077,y+.012,.2,'#f6efd8');
    k.rb(.32,.008,.225,.003,-.86,y+.003,.2,'#7a2f3a');
    for(let i=0;i<5;i++)k.bx(.1,.001,.005,-.94,y+.021,.13+i*.03,'#6a7a88');
    k.st([-.72,y+.028,.12],[-.8,y+.028,.29],.0055,'#e0a030',6);
    // a stool
    k.cy(.19,.18,.05,-.1,.47,.78,'#a37b50',0,26);
    for(let i=0;i<3;i++){const a=i/3*TAU+.3;k.st([-.1+S(a)*.1,.45,.78+C(a)*.1],[-.1+S(a)*.2,-.06,.78+C(a)*.2],.018,WOODY,8)}
    k.to(.155,.009,-.1,.2,.78,WOODY,0,Math.PI/2,0,TAU,24)
  });

  // the garden: small lantern plants in pots, each with a stick and a label
  lean(4.6,1.4,.3,-.02,()=>{
    for(let i=0;i<12;i++){
      const x=(i%4)*.78-1.15+.08*S(i*3),z=(i/4|0)*.82-.8+.06*S(i*5),c=[...K.LAMP,K.WARM[1]][i%4],e=.8+.35*hash(i,8);
      k.la([[0,0],[.13,0],[.155,.03],[.19,.2],[.215,.21],[.215,.25],[.185,.25],[.175,.21],[0,.2]],x,0,z,['#c07048','#b0623e','#cb8058'][i%3],0,hi?28:14);
      k.cy(.176,.176,.01,x,.205,z,'#3a2a22',0,18);
      WILLOWS.small(k,x,.2,z,.2*e,i*1.7,{h:1.9+hash(i,4),R:.52,c,id:i+40},hi);
      k.st([x+.24,-.06,z+.05],[x+.24,.26,z+.05],.009,'#a37b50',6);
      k.rb(.13,.075,.012,.004,x+.24,.29,z+.05,'#f6efd8')
    }
    // a watering can, for the look of it
    k.cy(.11,.13,.22,1.95,.11,.2,'#5f8f9a',0,24);
    k.st([2.05,.08,.2],[2.27,.25,.2],.019,'#5f8f9a',10);
    k.cy(.045,.02,.05,2.29,.27,.2,'#7fb0ba',0,16,0,0,-.9);
    k.pipe([[1.86,.19,.2],[1.78,.24,.2],[1.76,.14,.2],[1.83,.05,.2]],.012,'#7fb0ba')
  });
  yield*kitted(k,60);

  // a string of lights from the great willow to a pole
  const s=new Kit;
  {
    const tree=K.giants.find(m=>m.id==900),q=WILLOWS.lines(tree).trunk[2],a=[q[0],f(CX+3,CZ-4)+4.3,q[2]],px=74.5,pz=-99.6,b=[px,f(px,pz)+2.75,pz];
    const p=Array.from({length:29},(_,i)=>{const t=i/28;return[mix(a[0],b[0],t),mix(a[1],b[1],t)-S(t*Math.PI)*.75,mix(a[2],b[2],t)]});
    s.pipe(p,.009,'#2a323a');
    s.st([px,f(px,pz)-.4,pz],[px,b[1]+.12,pz],.045,WOODY,10);
    s.sp(.06,px,b[1]+.13,pz,'#c9a24a',0,1,1,1,12);
    for(let i=3;i<27;i+=2){
      const[x,y,z]=p[i],c=['#ffc977','#ffab7c','#ffe2ae'][i%3];
      s.cy(.017,.021,.05,x,y-.03,z,'#2a323a',0,10);
      s.la([[.017,0],[.034,-.022],[.043,-.052],[.036,-.083],[.016,-.1],[0,-.104]].reverse(),x,y-.052,z,c,.5,hi?22:10)
    }
  }
  // a folding chair that faces the water, and a gramophone
  const c=new Kit,put=(x,z,ry,h)=>c.at(CX+x,f(CX+x,CZ+z),CZ+z,ry,h);
  put(-.5,1.5,2.9,()=>{
    for(const e of[-1,1]){
      c.st([e*.3,.02,.3],[e*.3,1,-.38],.015,'#c9d2d6',10);
      c.st([e*.27,.02,-.34],[e*.27,.5,.27],.015,'#c9d2d6',10);
      c.rb(.05,.025,.46,.01,e*.32,.66,0,WOODY);
      c.st([e*.3,.44,-.0],[e*.32,.66,.18],.012,'#c9d2d6',8)
    }
    c.st([-.3,1,-.38],[.3,1,-.38],.015,'#c9d2d6',10);
    c.st([-.3,.5,.27],[.3,.5,.27],.015,'#c9d2d6',10);
    // the seat is one cloth from the top bar to the front bar
    const L=[[.5,.27],[.42,.17],[.38,.02],[.4,-.1],[.5,-.2],[.7,-.27],[1,-.38]];
    sheet(c,8,hi?24:10,(u,v)=>{
      const e=v*(L.length-1),i=Math.min(L.length-2,e|0),t=e-i,w=S(u*Math.PI)*.035*S(v*Math.PI);
      return[(u-.5)*.57,mix(L[i][0],L[i+1][0],t)-w,mix(L[i][1],L[i+1][1],t)-w]
    },u=>shade((u*5|0)%2?'#f0e4cc':'#d3503f',1),17)
  });
  put(.7,3.1,-.4,()=>{
    c.rb(.44,.2,.44,.02,0,.1,0,'#6d4630');
    c.rb(.48,.03,.48,.012,0,.015,0,'#56351f');
    c.rb(.47,.025,.47,.01,0,.21,0,'#7d5338');
    c.cy(.18,.18,.014,0,.235,0,'#17191d',0,36);
    c.cy(.055,.055,.016,0,.236,0,'#c8493c',0,22);
    c.st([.17,.24,.17],[.03,.26,.08],.008,'#d9ab45',8);
    c.pipe([[.17,.22,.17],[.21,.36,.1],[.14,.46,-.02],[.02,.5,-.1]],.018,'#d9ab45');
    // the horn, open to the front, with petals
    sheet(c,hi?48:20,hi?14:6,(u,v)=>{
      const a=u*TAU,r=(.02+.27*Math.pow(v,2.1))*(1+.07*v*Math.abs(C(a*4))),l=.42*v;
      return[.02+S(a)*r,.5+C(a)*r*.8+l*.62,-.1+l*.78-C(a)*r*.6]
    },(u,v)=>shade('#e0b24c',.7+.35*Math.abs(C(u*TAU*4))*v+.1*(1-v)),21,.04);
    c.st([.22,.1,0],[.31,.1,0],.008,'#c9d2d6',8);
    c.st([.31,.1,0],[.31,.18,.03],.008,'#c9d2d6',8)
  });

  // the Out of Office: a rowing boat, pulled up on two logs, with its oars in it
  {
    const X=CX-3.7,Z=CZ+.3,n=new T.Vector3(f(X-1,Z)-f(X+1,Z),2,f(X,Z-1)-f(X,Z+1)).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n);
    q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),.35));
    const own=c.o;
    c.o=new T.Matrix4().compose(new T.Vector3(X,f(X,Z)+.16,Z),q,new T.Vector3(1,1,1));
    const LEN=1.75,wide=z=>.66*Math.pow(Math.max(0,1-Math.pow(Math.max(0,(z+.5)/(LEN+.52)),2.3)),.8)*(z<-.5?1-.2*Math.pow((-z-.5)/1.25,2):1),rail=z=>.5+.2*Math.pow(Math.max(0,z)/LEN,2)+.04*z*z/3;
    const keel=z=>.03+.3*Math.pow(Math.max(0,(z-.5)/(LEN-.5)),2.6);
    // u goes from one rail under the keel to the other
    const hull=(u,z,e)=>{const a=(u*2-1),w=wide(z)-e,t=1-Math.pow(Math.abs(a),2.4),y=mix(rail(z)-e*.2,keel(z)+e,t);return[Math.sign(a)*Math.max(0,w)*Math.pow(Math.abs(a),.62),y,z]};
    const Z0=-1.7,zz=v=>mix(Z0,LEN,v),strake=u=>1-.13*Math.pow(Math.abs(C(Math.abs(u*2-1)*Math.PI*4)),18);
    sheet(c,hi?48:20,hi?28:12,(u,v)=>hull(u,zz(v),0),(u,v)=>Math.abs(u*2-1)>.8?shade('#c23d33',1):shade('#f1ebdc',strake(u)),21);
    sheet(c,hi?48:20,hi?28:12,(u,v)=>hull(u,zz(v*.985),.028),u=>shade('#b98a58',.75*strake(u)),16);
    // the flat stern
    const stern=e=>sheet(c,hi?24:12,6,(u,v)=>{const p=hull(u,Z0,.0);return[p[0],mix(p[1],rail(Z0),v),Z0+e]},()=>shade('#c23d33',.95),21);
    stern(0);
    stern(.035);
    for(const s of[-1,1])c.pipe(Array.from({length:15},(_,i)=>{const z=zz(i/14);return[s*(wide(z)-.008),rail(z)+.004,z]}),.024,'#8a5a34');
    c.st([-wide(Z0),rail(Z0)+.004,Z0+.015],[wide(Z0),rail(Z0)+.004,Z0+.015],.026,'#8a5a34',10);
    c.pipe(Array.from({length:12},(_,i)=>{const z=mix(Z0,LEN,i/11);return[0,keel(z)-.02,z]}),.022,'#8a5a34');
    for(const[z,y]of[[-1.15,.33],[-.1,.33],[.9,.37]])c.rb(wide(z)*2-.1,.03,.24,.01,0,y,z,'#a9784a');
    for(let i=0;i<7;i++)c.rb(.3,.018,.05,.005,0,.115,-1.2+i*.3,'#8f6a42');
    // oars laid inside, oarlocks, a rope
    for(const s of[-1,1]){
      c.st([s*.24,.375,-1.35],[s*.13,.44,.9],.017,'#d8b57c',10);
      c.rb(.1,.014,.42,.006,s*.115,.45,1.08,'#d8b57c');
      c.to(.032,.008,s*(wide(-.35)+.0),rail(-.35)+.05,-.35,'#c9a24a',0,0,0,TAU,18)
    }
    for(let i=0;i<4;i++)c.to(.12-.012*i,.012,.02,.125+i*.02,1.18,'#e5d6ae',0,Math.PI/2,0,TAU,26);
    c.sign('OUT OF OFFICE',.78,0,.36,Z0-.012,Math.PI,'#fff6e2','#c23d33');
    // the logs under it
    for(const z of[-.85,.75])c.cy(.085,.085,1.5,0,-.09,z,'#6f553a',0,16,0,0,Math.PI/2);
    c.o=own
  }
  yield*kitted(s,60);
  yield*kitted(c,60);
  for(const q of c.signs)g.add(signMesh(q));
  // you walk round the table and the crates, not through them
  const y=f(CX+1.6,CZ-2.2)+.45;
  K.stick([CX+.6,y,CZ-2.55],[CX+2.6,y,CZ-1.85],.45);
  K.stick([CX-4.1,f(CX-3.7,CZ+.3)+.3,CZ-.9],[CX-3.3,f(CX-3.7,CZ+.3)+.3,CZ+1.4],.55)
};
