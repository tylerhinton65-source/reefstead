/* What lies on the sand on the open side of the Greedy Magpie: the wreckage you see first when you come from home, and what makes her film well.
   Load after galleon.js, before wilds.js. One global: FLOTSAM. GALLEON makes it with the ship (parts), asks it what is solid (hit),
   and wilds.js keeps its own plants and ore off it (near).
   Everything is in level space: a is out from the ship (the hole is on +a), y up from the sand level, b along her (bow is +b).
   It all stays within 59 m of her middle: closer than 60 nobody can build, so it can never end up inside somebody's rooms.
   The way in is a lane from (59,-4) by (36,-1) to the hole at (12,1.5). Keep it free: PATH below is what the test swims. */
const FLOTSAM=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{hash}=MODELS;
const mix=(a,b,t)=>a+(b-a)*t,cl=(v,a,b)=>v<a?a:v>b?b:v;
const PATH=[[59,-4],[48,-1],[36,-1],[26,1],[12,1.5]];

/* where the big things lie: the middle, and how far round it nothing else may grow */
const WAVE={a:42,b:18.5,ry:PI-.3,R:6.8,L:11.5},BOAT={a:49,b:-15,ry:2.5},ANCHOR={a:47,b:30},MAST={a:41,b:-33};
const SPOTS=[[42,14,8],[49,-15,5],[47,30,4],[40,33,4],[33,37,4],[26,38,4],[41,-33,4],[33,-32.5,3],[54,-2,3.5],[50,5,2.5],[33,-13,3.5],[29,16,3.5],[56,12,2.5],[37,-22,3.5],[43,-7,2.5],[-22,-12,4],[-21,4,3]];
const near=(a,b,r=0)=>SPOTS.some(q=>Math.hypot(q[0]-a,q[1]-b)<q[2]+r)||PATH.some((q,i)=>i&&seg(a,b,PATH[i-1],q)<2+r);
function seg(a,b,p,q){
  const x=q[0]-p[0],z=q[1]-p[1],t=cl(((a-p[0])*x+(b-p[1])*z)/(x*x+z*z),0,1);
  return Math.hypot(a-p[0]-x*t,b-p[1]-z*t)
}

/* ---- what you bump into: thick lines, and the torn piece of hull ---- */
let lines=[];
const bar=(p,q,r)=>{
  const d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]];
  lines.push({p,d,r,l:d[0]*d[0]+d[1]*d[1]+d[2]*d[2]||1})
};
function hit(a,y,b){
  if(Math.abs(a)<13||Math.hypot(a,b)>64||y>30)return false;
  for(const{p,d,r,l}of lines){
    const x=a-p[0],h=y-p[1],z=b-p[2],t=cl((x*d[0]+h*d[1]+z*d[2])/l,0,1),e=x-d[0]*t,f=h-d[1]*t,g=z-d[2]*t;
    if(e*e+f*f+g*g<r*r)return true
  }
  return false
}

function*parts(K){
  const{small,p,wood,pole,rope,belt,gold,lathe,ball,chest,crate,barrel,heap,goblet,crown,candle,anchor,basket,onSand,tilt,level,flat,bed,grow,sails,toShip,rail,c:{OAK,TAR,PALE,BLUE,RED,GOLD,BRASS,IRON,ROPE,LINEN}}=K;
  const add=(...q)=>K.k.add(...q),m=(...q)=>K.k.m(...q);
  lines=[];
  // something grown on: a, height above the sand, b
  const sprout=(kd,a,h,b,s,c,ry)=>{const v=level([a,bed(a,b)+h,b],-1);grow(kd,...v,s,c,ry)};
  const PINK=['#ff7fa6','#ff8a5c','#ffc04d','#b98cff','#5fd0e6','#ff5f8a'],GREEN=['#7fa84a','#5f8f4a','#a3b352'];
  const tuft=(a,h,b,i,s=1)=>{const n=Math.floor(hash(i,a)*5);sprout(['stag','frill','fanc','anem','fern'][n],a,h,b,[.6,1,.9,1,1][n]*s,n==4?GREEN[i%3]:PINK[Math.floor(hash(b,i)*6)])};
  // from a thing's own space to level space, for what is solid and what grows on it
  const from=(q,h=0)=>{
    const M=new T.Matrix4().makeTranslation(q.a,bed(q.a,q.b)+h,q.b).multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(q.rx||0,q.ry||0,q.rz||0,'YXZ')));
    return(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(M).toArray()
  };

  /* ---- a piece of her side, torn out whole: it stands in the sand like a breaking wave, ribs inside, and you can swim under it ---- */
  yield p('wave',[41,3,14],11,190,()=>{
    const{R,L}=WAVE,at=(x,t,o=0)=>[x,(R+o)*S(t)-.5,R-(R+o)*C(t)],out=t=>[0,S(t),-C(t)];
    // how far up it still has its planks, along its length
    const edge=x=>1.95-.75*Math.abs(x/L)**1.5*2-.34*hash(Math.floor(x/1.4)+9,2);
    onSand(WAVE.a,WAVE.b,0,WAVE.ry,0,()=>{
      const rows=small?9:13,step=2.02/rows;
      for(let j=0;j<rows;j++){
        const t=(j+.5)*step;
        // each row is two or three planks, and stops where the piece broke off
        let x=-L/2-hash(j,3)*1.3;
        for(let i=0;x<L/2;i++){
          const l=3+hash(j,i+5)*3,e=Math.min(x+l,L/2+hash(j,7)*1.5),mid=(x+e)/2;
          const gap=j>2&&hash(j*3+i,8)<.13||Math.hypot((mid-1.4)/1.5,(t-1.02)/.17)<1;
          if(t<edge(mid)&&e-x>.7&&!gap){
            const c=t>1.3?BLUE:t>.72?RED:TAR;
            wood(e-x-.03,R*step*1.12,.13,mid,at(0,t,.16)[1],at(0,t,.16)[2],c,{in:0,rx:-t+.05,rz:(hash(i,j)-.5)*.012})
          }
          x=e
        }
      }
      // the ribs stand out above the planks
      for(let i=0;i<6;i++){
        const x=-L/2+.7+i*(L-1.4)/5,top=Math.min(2.25,edge(x)+.3+hash(i,4)*.35),q=[];
        for(let n=0;n<=(small?7:13);n++)q.push(at(x,top*n/(small?7:13),-.05));
        belt(q,j=>out(top*j/(q.length-1)).map(v=>-v),.4,.4,TAR,{in:-.2,taper:t=>1-.35*t})
      }
      // a gold strip runs along it, as on the ship
      const g=[];
      for(let i=0;i<=8;i++)g.push(at(mix(-L/2+.6,L/2-1.4,i/8),1.3,.24));
      belt(g,()=>out(1.3),.3,.12,GOLD,{kd:52})
    });
    const W=from(WAVE);
    for(const x of small?[-4,0,4]:[-5,-3,-1,1,3,5]){
      const top=Math.min(2.1,edge(x)+.1);
      for(let i=0;i<6;i++)bar(W(...at(x,top*i/6)),W(...at(x,top*(i+1)/6)),1.05*.55)
    }
    // weed hangs from its crest, and coral sits on its back
    const rib=i=>-L/2+.7+i*(L-1.4)/5; // all of it on the ribs, since planks are missing between them
    for(let i=0;i<(small?3:6);i++){const x=rib(small?i*2+.5|0:i),t=Math.min(1.85,edge(x)),q=W(...at(x,t,-.05));sprout('vine',q[0],q[1]-bed(q[0],q[2]),q[2],.55+hash(i,6)*.4,GREEN[i%3],WAVE.ry)}
    for(let i=0;i<(small?5:16);i++){const x=rib(i%6)+(hash(i,21)-.5)*.2,t=.75+hash(i,22)*.75;if(t>edge(x)-.1)continue;const q=W(...at(x,t,.1));tuft(q[0],q[1]-bed(q[0],q[2]),q[2],i,.75)}
  });

  /* ---- the ship's rowing boat. It had room for six people, or for the gold ---- */
  yield p('rowing boat',[49,1,-15],7,170,()=>{
    const q={a:BOAT.a,b:BOAT.b,ry:BOAT.ry,rx:-.5,rz:.24},h=-.12,L=3.7,H=1.25;
    // half as wide as it is at t (-1 stern, 1 bow), its keel, its edge, and a spot on its side: g 0 is the keel, 1 the edge
    const w=t=>t>0?1.32*Math.pow(1-Math.pow(t,2.3),.75)+.03:1.32*(1-.28*t*t),low=t=>t>.4?.55*((t-.4)/.6)**2:0,high=t=>H+.42*Math.max(0,t)**2+.12*t*t;
    const at=(s,t,g,o=0)=>[s*(w(t)*Math.pow(1-Math.pow(1-g,2.3),.6)+o),mix(low(t),high(t),g),t*L];
    tilt3(q,h,()=>{
      const n=small?8:16,rows=small?5:7;
      for(const s of[-1,1])for(let j=0;j<rows;j++){
        const g=(j+.55)/rows,run=[];
        for(let i=0;i<=n;i++)run.push(at(s,mix(-1,.985,i/n),g,.02+(j%2)*.025));
        // two planks are stove in on one side
        const cut=s>0&&(j==rows-2||j==rows-3)?[Math.round(n*.45),Math.round(n*.68)]:null;
        const pl=r=>r.length>2&&belt(r,()=>[s*(.25+g),g-1,0],H/rows*(1.75-.55*g),.07,j==rows-1?RED:j%2?PALE:'#c29a68');
        if(cut){pl(run.slice(0,cut[0]+1));pl(run.slice(cut[1]))}else pl(run)
      }
      for(const s of[-1,1]){const e=[];for(let i=0;i<=n;i++)e.push(at(s,mix(-1,.985,i/n),1,.02));belt(e,()=>[0,1,0],.17,.12,OAK)}
      const keel=[];
      for(let i=0;i<=n;i++){const t=mix(-1,1,i/n);keel.push([0,low(t)-.12,t*L])}
      keel.push([0,high(1)+.35,L+.22]);
      belt(keel,()=>[0,1,-.3],.18,.16,TAR);
      // the flat back
      const b=new T.Shape,N=10;
      for(let i=-N;i<=N;i++){const v=at(Math.sign(i)||1,-1,Math.abs(i)/N);i==-N?b.moveTo(v[0],v[1]):b.lineTo(v[0],v[1])}
      add(new T.ExtrudeGeometry(b,{depth:.12,bevelEnabled:false}),BLUE,0,m(0,0,-L-.06),50);
      // ribs and seats
      for(let i=0;i<(small?4:8);i++){const t=-.8+i*(small?.5:.215);for(const s of[-1,1]){const r=[];for(let j=0;j<=6;j++)r.push(at(s,t,j/6*.95,-.06));belt(r,()=>[-s,.3,0],.13,.07,TAR,{in:-.1})}}
      for(const t of[-.62,.02,.52])wood(w(t)*2-.1,.09,.4,0,H*.7,t*L,OAK,{in:0});
      // gold up to the seats
      heap(0,.3,-.55,1.5,.95,.72,1.45,0,0,1);
      for(let i=0;i<(small?3:8);i++)goblet((hash(i,1)-.5)*1.1,.85+hash(i,2)*.12,-1.6+hash(i,3)*2.4,.5,.6+hash(i,4))
      chest(.1,1.02,.55,.35,.95,1,{in:0,free:1})
    });
    function tilt3(q,h,f){onSand(q.a,q.b,0,0,0,()=>tilt(0,h,0,q.rx,q.ry,q.rz,f))}
    const W=from(q,h);
    bar(W(0,.6,-L*.8),W(0,.75,L*.75),1.05);
    // one oar stuck in the sand, one lying where it fell
    const oar=(x,y,z,rx,ry,rz)=>onSand(x,z,0,0,0,()=>tilt(0,y,0,rx,ry,rz,()=>{pole([0,0,-2],[0,0,1.9],.06,.05,PALE,7);add(ball(1,10).scale(.17,.045,.62),RED,0,m(0,0,2.35),47)}));
    oar(45.4,1.75,-11.8,-1.2,.5,0);
    oar(53.2,.1,-11.5,.04,1.9,.2);
    // the rope it was lowered on
    const r=W(0,high(1)+.1,L+.1),pts=[r];
    for(let i=1;i<=9;i++){const a=mix(r[0],33,i/9)+S(i*1.7)*.9,b=mix(r[2],-6.5,i/9)+C(i*2.1)*.8;pts.push([a,bed(a,b)+.06,b])}
    flat(()=>pts.forEach((v,i)=>i&&rope(pts[i-1],v,.06,i==1?.5:0)))
    for(const[s,t,i]of[[1,.4,1],[-1,-.3,2],[1,-.72,5]]){const v=W(...at(s,t,.97,.03)); // on its edge
      tuft(v[0],v[1]-bed(v[0],v[2]),v[2],i,.6)}
  });

  /* ---- the top of the third mast. It toppled over the rail, and leans there with a yard, a torn sail and its crow's nest ---- */
  yield p('fallen mast',[27,10,-32],19,0,()=>{
    const A=level(rail,1),B=[MAST.a,bed(MAST.a,MAST.b)-.7,MAST.b],on=t=>A.map((v,i)=>mix(v,B[i],t)),up=new T.Vector3(...B).sub(new T.Vector3(...A)).normalize();
    A[0]-=up.x*2.4;A[1]-=up.y*2.4;A[2]-=up.z*2.4;
    A[1]+=.5;
    flat(()=>{
      pole(A,B,.56,.3,OAK,12);
      for(const t of[.12,.34,.56,.78])band(on(t),.62-.24*t);
      // splinters where it broke
      const dir=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),up.clone().negate());
      for(let i=0;i<8;i++){
        const a=i/8*TAU,v=new T.Vector3(S(a)*.36,.4,C(a)*.36).applyQuaternion(dir);
        add(new T.ConeGeometry(.15,1.2+hash(i,4)*1.3,4),PALE,0,new T.Matrix4().compose(new T.Vector3(...A).add(v),dir,new T.Vector3(1,1,1)),50)
      }
      // the yard hangs askew from it
      const q=on(.5),Y=[[q[0]+1.2,q[1]-1.6,q[2]-6.8],[q[0]-.6,q[1]+1.3,q[2]+6.6]];
      pole(q,Y[0],.27,.12,OAK,9);pole(q,Y[1],.27,.12,OAK,9);
      bar(Y[0],Y[1],.3);
      // ropes from its ends, down to the sand and back up to the rail
      const g=[q[0]+7,0,q[2]+8];g[1]=bed(g[0],g[2]);
      rope(Y[1],g,.05,.8);
      const e=[q[0]+6,0,q[2]-9];e[1]=bed(e[0],e[2]);
      rope(Y[0],e,.05,.5);
      rope(on(.08),Y[0],.05,.9);
      rope(on(.1),Y[1],.05,.6);
      for(let i=1;i<4;i++){const v=mix3(Y[0],Y[1],i/4);rope(v,[v[0]+.5,v[1]-2.4-i,v[2]+.3],.04)}
    });
    function band(q,r){
      const o=new T.Matrix4().compose(new T.Vector3(...q),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),up),new T.Vector3(1,1,1));
      add(new T.TorusGeometry(r,.07,5,14),IRON,0,o,47)
    }
    function mix3(a,b,t){return a.map((v,i)=>mix(v,b[i],t))}
    bar(A,B,.62);
    // the sail still hangs from the yard
    const q=on(.5),v=level([q[0]+.3,q[1]-.25,q[2]],-1);
    sails.push({x:v[0],y:v[1],z:v[2],w:10.5,h:6.2,ry:PI/2-.13,rz:-.21,sd:41,bad:.62});
    // the crow's nest came off, and lies on its side beside the mast
    onSand(45,-30,0,0,0,()=>tilt(0,1.25,0,PI/2-.25,.9,0,()=>basket(0,0,1.8,1)));
    bar([45,bed(45,-30)+1,-30],[45,bed(45,-30)+1.3,-30],1.5);
    for(let i=0;i<(small?3:7);i++){const t=.2+i*(small?.25:.1),v=on(t);sprout(i%3?'vine':'frill',v[0],v[1]-bed(v[0],v[2])+(i%3?-.4:.35),v[2],.6+hash(i,3)*.4,i%3?GREEN[i%3]:PINK[i%6],PI/2)}
  });

  /* ---- the second anchor and its chain, up to the bow ---- */
  yield p('chain',[37,4,34],24,190,()=>{
    onSand(ANCHOR.a,ANCHOR.b,0,0,0,()=>tilt(0,1.05,0,-1.05,2.2,.5,()=>tilt(0,-2.3,0,0,0,0,()=>anchor())));
    const F=new T.Matrix4().makeRotationFromEuler(new T.Euler(-1.05,2.2,.5)),y0=bed(ANCHOR.a,ANCHOR.b)+1.05,O=(x,y,z)=>{
      const v=new T.Vector3(x,y-2.3,z).applyMatrix4(F);
      return[v.x+ANCHOR.a,v.y+y0,v.z+ANCHOR.b]
    };
    bar(O(0,.4,0),O(0,6,0),.4);
    bar(O(-2.1,1.4,0),O(2.1,1.4,0),.6);
    const ring=O(0,6.7,0),hole=level(K.hawse,1),P=[ring];
    // over the sand in slow curves, then up to her side
    const L=[[44.5,35.5],[40,33],[36.5,35.5],[33,39],[28.5,38.5],[25,37]];
    L.forEach(([a,b],i)=>P.push([a,bed(a,b)+(i%2?.02:.12),b]));
    const end=P[P.length-1];
    for(let i=1;i<=6;i++){const t=i/6;P.push([mix(end[0],hole[0],t),mix(end[1],hole[1],t)-6*t*(1-t),mix(end[2],hole[2],t)])}
    const way=new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...q)),false,'centripetal'),len=way.getLength(),step=small?1.05:.78,n=Math.floor(len/step),up=new T.Vector3(0,0,1),t=new T.Vector3;
    flat(()=>{
      for(let i=0;i<=n;i++){
        const v=way.getPointAt(i/n);
        way.getTangentAt(i/n,t);
        const o=new T.Matrix4().compose(v,new T.Quaternion().setFromUnitVectors(up,t),new T.Vector3(1,1,1)).multiply(m(0,0,0,0,0,(i%2?.25:PI/2+.2)+hash(i,2)*.3)).multiply(m(0,0,0,PI/2));
        add(new T.TorusGeometry(.3,.095,small?4:6,small?7:12).scale(1,(small?1.95:1.5),1),'#5a4a3e',0,o,47)
      }
    });
    for(const[a,b,i]of[[48.6,31,2],[45.5,28.4,3],[41.6,34.6,1],[31,40.4,5],[27.5,40,8]])tuft(a,-.08,b,i,1.1)
  });

  /* ---- cannons that rolled out of the hole ---- */
  yield p('cannons',[36,1,-2],27,150,()=>{
    const barrelOf=(rich)=>{
      const g=lathe([[0,-1.75],[.12,-1.7],[.16,-1.6],[.1,-1.5],[.3,-1.42],[.44,-1.35],[.44,-1.2],[.4,-1.15],[.37,-.3],[.4,-.25],[.4,-.15],[.34,-.1],[.27,1.5],[.36,1.62],[.38,1.74],[.3,1.8],[.17,1.8],[.16,1.2],[0,1.2]],small?10:20);
      add(g.rotateX(PI/2),rich?BRASS:IRON,0,null,rich?52:47);
      add(new T.CylinderGeometry(.1,.1,1.15,10),rich?BRASS:IRON,0,m(0,0,-.1,0,0,PI/2),rich?52:47)
    };
    // a, b, how high its middle is, how it points, and if it is a brass one
    for(const[a,b,h,rx,ry,rich,q]of[
      [33,-13,.42,-.06,1.35,0,1.25],[32,-14.6,.5,.12,.35,1,1.25],   // two that fell across each other's way
      [29,16,1.15,-1.05,.7,1,1.3],                                  // one stands on its end, and something lives in it
      [56,12,.55,-.3,2.2,0,1.25],[37,-22,.3,.08,-.6,0,1.25],[-22,-12,.35,.1,.8,0,1.25]]){
      onSand(a,b,0,0,0,()=>tilt(0,h,0,rx,ry,0,()=>K.scaled(q,()=>barrelOf(rich))));
      const W=from({a,b,rx,ry},h);
      bar(W(0,0,-1.5*q),W(0,0,1.7*q),.45*q);
      if(rx<-1){const v=W(0,0,1.85*q);sprout('anem',v[0],v[1]-bed(v[0],v[2])-.1,v[2],.75,'#ff8fb4')}
    }
    // a carriage without its cannon
    onSand(35.5,-16.4,0,2,0,()=>tilt(0,.15,0,.12,0,.5,()=>{
      for(const s of[-1,1]){wood(.2,.75,2.5,s*.46,.68,-.2,RED,{in:0});for(const e of[-1,1])add(new T.CylinderGeometry(.32,.32,.2,12),TAR,0,m(s*.68,.32,e*.8-.2,0,0,PI/2),50)}
      wood(.9,.2,2.2,0,.5,-.2,OAK,{in:0})
    }));
    // balls: a small pile, and the ones that rolled off
    for(const[x,z]of[[34.6,-10.9],[27,14.2]])onSand(x,z,0,0,0,()=>{
      for(const[a,b,y]of[[0,0,.12],[.44,0,.12],[.22,.38,.12],[-.22,.38,.12],[.66,.38,.12],[.22,-.38,.12],[.22,.13,.48]])add(ball(.22,10),IRON,0,m(a,y,b),47)
    });
    for(let i=0;i<(small?5:12);i++)onSand(33+(hash(i,1)-.4)*13,-11+(hash(i,2)-.5)*9,0,0,0,()=>add(ball(.22,10),IRON,0,m(0,.06,0),47))
  });

  /* ---- the trail: what they could not carry, more and more of it the closer you come ---- */
  yield p('cargo',[42,0,-1],22,130,()=>{
    // the great chest lies on its back edge at the start, and has poured itself out
    onSand(53,-7.6,0,0,0,()=>tilt(0,.02,0,.3,1.15,.1,()=>chest(0,0,0,0,2.1,1,{in:0,free:1})));
    onSand(54.9,-6.6,0,0,0,()=>heap(0,-.05,0,1.9,.7,1.25,1,0,[54.9,-6.6]));
    bar([53.4,bed(53,-7.6)+.8,-8.5],[52.6,bed(53,-7.6)+.8,-6.7],1.2);
    // coins all the way to the ship, in a line that wanders
    const lane=t=>{const f=t*(PATH.length-1),i=Math.min(PATH.length-2,Math.floor(f)),e=f-i;return[mix(PATH[i][0],PATH[i+1][0],e),mix(PATH[i][1],PATH[i+1][1],e)+S(t*9)*1.1]};
    for(let i=0;i<(small?70:260);i++){
      const t=.1+hash(i,1)*.66,q=lane(t),w=(hash(i,2)+hash(i,3)-1)*(1+1.5*t),a=q[0]+(hash(i,5)-.5),b=q[1]+w;
      onSand(a,b,0,0,0,()=>add(new T.CylinderGeometry(.13,.13,.035,small?7:9),GOLD,0,m(0,.02+hash(i,6)*.02,0,(hash(i,7)-.5)*.7,0,(hash(i,8)-.5)*.7),52))
    }
    for(const[t,o,f]of[[.2,1.2,()=>goblet(0,.05,0,.7,1.25)],[.29,-1.5,()=>crown(0,.17,0,.45,1)],[.4,1.4,()=>candle(0,-.03,0,1.5)],[.47,-1.3,()=>goblet(0,.07,0,.7,-1.3)],[.56,1.8,()=>gold(new T.TorusGeometry(.4,.06,6,20),0,.06,0,PI/2-.15)],[.64,-1.7,()=>goblet(0,-.05,0,.8,.3)]]){
      const q=lane(t);
      onSand(q[0],q[1]+o,0,0,0,f)
    }
    for(let i=0;i<4;i++){
      const q=lane(.24+i*.13);
      onSand(q[0],q[1]+(i%2?-1:1)*1.05,0,i*1.3,0,()=>tilt(0,.1,0,-1.32,0,.2,()=>{
        gold(new T.CylinderGeometry(.42,.42,.04,18),0,0,0,PI/2);
        gold(new T.TorusGeometry(.42,.035,5,18));
        gold(ball(.14,10).scale(1,1,.4),0,0,.02)
      }))
    }
    // casks and crates, sunk in as they fell. a, b, size, lean, turn
    for(const[a,b,q,x,r]of[[50.4,4.6,1.7,1.25,.4],[51.9,6.1,1.45,.35,2],[44.8,-6.6,1.5,1.4,2.4],[38.5,4.4,1.6,.5,1],[31.4,-5.2,1.5,1.3,.2],[24.6,-9.6,1.5,.2,1],[-21,4,1.6,1.2,1.4]]){
      onSand(a,b,0,0,0,()=>tilt(0,x>1?.45*q:-.3,0,x,r,0,()=>barrel(0,x>1?-.6*q:0,0,q,{in:0})));
      bar([a,bed(a,b)+.2,b],[a,bed(a,b)+(x>1?.5:1)*q*.7,b],.62*q)
    }
    for(const[a,b,q,x,r]of[[48.9,6.6,1.5,.22,.5],[42.6,-7.9,1.3,-.3,1.2],[36.4,5.6,1.7,.35,.2],[28.8,-8.6,1.6,-.2,.9],[56.4,1.8,1.1,.4,.7],[-22.4,6.2,1.5,.25,.6]]){
      onSand(a,b,0,0,0,()=>tilt(0,-.34*q,0,x,r,.14,()=>crate(0,0,0,q,0,{in:0})));
      bar([a,bed(a,b),b],[a,bed(a,b)+.35*q,b],.62*q)
    }
    // jars
    const jar=(a,b,q,x,r,c)=>onSand(a,b,0,0,0,()=>tilt(0,x>1?.36*q:-.2,0,x,r,0,()=>{
      add(lathe([[0,0],[.16,.02],[.4,.5],[.42,.85],[.2,1.2],[.16,1.45],[.24,1.55],[.18,1.55],[.12,1.4],[0,1.3]].map(([a,b])=>[a*q,b*q]),14),c,0,null,47);
      for(const s of[-1,1])add(new T.TorusGeometry(.2*q,.035*q,5,9,PI),c,0,m(s*.19*q,1.2*q,0,0,0,-s*PI/2),47)
    }));
    jar(47.2,3.6,1,1.4,.7,'#b5764a');jar(46.2,4.6,.9,.3,1,'#c9b182');jar(39.6,-4.8,1.1,1.45,2.6,'#7fa3a0');jar(33.9,3.4,1,.4,.2,'#b5764a');
    // a ship's wheel, half in the sand
    onSand(43.6,-3.9,0,.95,0,()=>tilt(0,.72,0,-.42,0,.3,()=>{
      add(new T.TorusGeometry(1.15,.1,7,small?16:30),OAK,0,null,50);
      gold(new T.TorusGeometry(1.15,.05,6,small?16:30),0,0,.08);
      gold(new T.CylinderGeometry(.24,.24,.3,14),0,0,0,PI/2);
      for(let i=0;i<8;i++){const a=i/8*TAU;pole([S(a)*.2,C(a)*.2,0],[S(a)*1.62,C(a)*1.62,0],.055,.05,OAK,6);add(ball(.09,8).scale(1,1,1),OAK,0,m(S(a)*1.62,C(a)*1.62,0),50)}
    }));
    // coral takes the bigger things first
    for(const[a,b,h,i]of[[50.6,4.2,1.15,1],[48.9,6.4,.85,3],[36.4,5.6,1,4],[42.6,-7.9,.75,6],[28.8,-8.6,.9,9],[54.6,-10,-.05,5],[50.7,-7.2,-.05,2],[46,7.4,-.05,8],[39.4,6.6,-.05,11],[31.2,-7,-.05,13],[26.6,16.8,-.05,7],[35.2,-12.6,-.05,14],[56.6,14,-.05,10],[30.6,17.8,-.05,12]])tuft(a,h,b,i,.95)
  });

  /* ---- planks, farther apart the farther out, some sticking up ---- */
  yield p('planks out',[38,0,0],30,120,()=>{
    for(let i=0;i<(small?20:50);i++){
      const a=31+hash(i,61)**1.3*27,b=(hash(i,62)-.5)*56;
      if(Math.hypot(a,b)>58||PATH.some((q,j)=>j&&seg(a,b,PATH[j-1],q)<3)||SPOTS.some(q=>q[2]>3.6&&Math.hypot(q[0]-a,q[1]-b)<q[2]-.8))continue;
      const l=1.6+hash(i,63)*4,up=hash(i,64)<.2,c=[OAK,PALE,TAR,OAK,PALE,RED,BLUE][Math.floor(hash(i,65)*7)];
      onSand(a,b,0,hash(i,66)*6,0,()=>tilt(0,up?l*.2:.04,0,up?-.5-hash(i,67)*.7:(hash(i,67)-.5)*.16,0,(hash(i,68)-.5)*.4,()=>wood(.42+hash(i,69)*.3,.13,l,0,0,0,c,{in:0})))
    }
    // three ribs of the hole that fell outward stand in a row beside the lane, lower and lower
    for(const[a,b,r,q]of[[33,8.6,PI+.15,1],[37,9.2,PI,.8],[25,-13,.2,.9]])onSand(a,b,0,r,0,()=>{
      const L=[];
      for(let i=0;i<=(small?6:10);i++){const t=i/(small?6:10);L.push([0,-.5+4.6*q*S(t*1.75),3.6*q*(1-C(t*1.75))])}
      belt(L,()=>[0,.4,-1],.45,.42,TAR,{taper:t=>1-.4*t})
    })
  })
}
return{parts,hit,near,PATH,SPOTS}
})();
