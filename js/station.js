/* Monorail station models. A station is two base pieces, one above the other, on the same 5 by 5 squares as rooms:
   `stop`, the hall you walk into, 1 by 3 squares and two storeys tall, and `plat`, the glass platform on top of it.
   Trains stop outside the glass on both long sides. Along the station is z here; js/game/mono.js holds the rules. */
const STATIONKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const {Kit,C:{CRM,GRY,STL,DRK,COR,TEA,AMB,YEL,LIM,RED}}=MODELS;
// the outside of every building: pearl white, with soft gray for frames and legs
const HUL='#dbe3e2',PET='#8399a0';
const {PIECES,wall,bits:{plate,legs}}=ROOMS;
const WARM='#ffdfa8',FLOOR='#5d6f77',PALE='#cfcdc4',GLOW='#fff1d2';
const UP=7.2,         // the platform floor, two storeys up
  RAIL=4.1,           // how far to the side the trains run
  HALF=7.5,           // half the length
  LIFT=[1.36,-6.36],  // the lift: beside the end wall, clear of every doorway
  R=.7,
  BEAM=UP-1.15;       // the middle of the rail
const SEATS=[[0,5],[0,-3.1]]; // benches on the platform

PIECES.stop={n:'Monorail station',w:1,d:3};
PIECES.plat={n:'Platform',w:1,d:3,part:1};

/* walls are given by the way they face in the world, so turn them back for a station that lies along x */
const local=(c,r)=>[0,1,2,3].map(d=>c.e[(d+r)%4]);
const each=(sp,f)=>{
  const r=sp.r%2||(sp.cells.length>1&&Math.abs(sp.cells[0].x)>.5?1:0);
  sp.cells.forEach((c,n)=>f({n,z:(n-1)*5,e:local(c,r),c}));
  return r
};
const turned=(k,sp,f)=>{
  const r=sp.r%2||(sp.cells.length>1&&Math.abs(sp.cells[0].x)>.5?1:0);
  k.at(0,0,0,r*PI/2,()=>f(r))
};
const hole=[{x:LIFT[0],z:LIFT[1],r:R+.06}];

/* the glass tube of the lift from y0 to y1, with a doorway at y0 */
function tube(k,y0,y1,top){
  k.at(LIFT[0],0,LIFT[1],-PI/4,()=>{
    const door=2.15,a=1.02; // half the width of the opening, as an angle
    k.gl(new T.CylinderGeometry(R,R,door,30,1,true,a*.62,TAU-a*1.24),k.m(0,y0+door/2,0));
    if(y1-y0>door+.1)k.gl(new T.CylinderGeometry(R,R,y1-y0-door,36,1,true),k.m(0,(y0+door+y1)/2,0));
    for(const y of[y0+.03,y0+door,y1-.04])k.to(R,.045,0,y,0,y==y0+door?COR:STL,0,PI/2,0,TAU,40);
    for(const s of[-1,1]){
      k.cy(.045,.045,door,S(s*a*.62)*R,y0+door/2,C(a*.62)*R,COR,0,14);
      k.bx(.02,door-.3,.02,S(s*a*.62)*(R+.05),y0+door/2,C(a*.62)*(R+.05),TEA,1)
    }
    for(let i=0;i<3;i++){const b=PI*.55+i*PI*.45;k.cy(.03,.03,y1-y0,S(b)*R,(y0+y1)/2,C(b)*R,STL,0,10)}
    // call button on a post
    k.cy(.035,.045,1.05,.72,y0+.52,.62,GRY,0,14);
    k.rb(.16,.24,.07,.03,.72,y0+1.12,.62,DRK);
    k.cy(.04,.04,.02,.72,y0+1.15,.665,top?AMB:LIM,1,18,PI/2)
  })
}

/* ---- the hall: ordinary walls below, so corridors and rooms join it, and tall windows above ---- */
function hall(k,sp){
  turned(k,sp,()=>{
    each(sp,({n,z,e,c})=>k.at(0,0,z,0,()=>{
      plate(k,5,5,.24,0,-.3,0,[],HUL,1);
      plate(k,5,5,.06,0,-.06,0,[],FLOOR,18);
      // inlaid path down the middle
      for(const s of[-1,1])k.bx(.05,.012,5,s*.62,.004,0,TEA,.9);
      k.fine(()=>{for(let i=-2;i<3;i++)k.bx(1.1,.01,.05,0,.004,i,CRM)});
      e.forEach((q,d)=>k.at(0,0,0,d*PI/2,()=>{
        if(q=='open')return;
        wall(k,q,5,0,n*3+d);
        // the storey above: one wide window
        k.bx(4.98,.34,.3,0,3.72,2.36,HUL,0,0,0,0,1);
        k.bx(4.98,.44,.3,0,6.68,2.36,HUL,0,0,0,0,1);
        k.bx(4.98,.05,.05,0,3.93,2.53,TEA,1);
        for(const x of[-2.36,-.8,.8,2.36])k.bx(.15,2.66,.24,x,5.18,2.36,PET);
        k.gl(new T.BoxGeometry(4.7,2.62,.03),k.m(0,5.18,2.38))
      }));
      // lights hang from the ceiling
      plate(k,5,5,.05,0,6.6,0,n?[]:[{x:LIFT[0],z:LIFT[1]+5,r:R+.06}],'#d9dbd6',15);
      for(const s of[-1,1]){
        k.cy(.02,.02,.8,s*1.1,6.2,n?0:.9,STL,0,8);
        k.la([[.03,.24],[.1,.22],[.34,.02],[.36,-.02],[.3,-.02]],s*1.1,5.62,n?0:.9,s>0?COR:PET,0,32);
        k.sp(.17,s*1.1,5.6,n?0:.9,GLOW,1,1,.7,1,18)
      }
      if(c.legs)legs(k,2.1,-.3,c.legs)
    }));
    // corner posts all the way up
    for(const x of[-1,1])for(const z of[-1,1]){
      k.cy(.33,.33,7.3,x*2.36,3.35,z*7.36,HUL,0,24);
      for(const y of[3.3,6.9])k.cy(.37,.37,.13,x*2.36,y,z*7.36,COR,0,24);
      k.cy(.37,.4,.21,x*2.36,-.205,z*7.36,PET,0,24);
      k.cy(.05,.05,5.6,x*2.62,3.4,z*7.62,TEA,1,10)
    }
    tube(k,0,6.62);
    // the rails, held out on both sides
    for(const s of[-1,1]){
      k.rb(.74,.62,15.6,.12,s*RAIL,BEAM,0,'#dfe9e7');
      for(const q of[-1,1])k.bx(.05,.1,15.6,s*RAIL+q*.38,BEAM,0,TEA,1);
      for(const z of[-6.4,-2.2,2.2,6.4]){
        k.pipe([[s*2.45,3.75,z],[s*3.1,4.05,z],[s*RAIL,BEAM-.35,z]],.15,HUL);
        k.rb(1.7,.2,.42,.08,s*3.45,BEAM-.4,z,PET);
        k.fine(()=>{k.to(.19,.04,s*2.62,3.83,z,COR,0,PI/2);k.sp(.05,s*4.3,BEAM-.4,z+.22,STL,0,1,1,.6,8)})
      }
    }
    // timetable, a planter and a map of the line on the walls
    k.fine(()=>{
      k.at(0,3.05,-2.5,0,()=>{
        k.bx(2.6,.62,.1,0,.75,0,DRK);
        for(let i=0;i<3;i++){k.bx(.9,.06,.02,-.65,.92-i*.17,.06,AMB,1);k.bx(.5,.06,.02,.7,.92-i*.17,.06,i==1?LIM:TEA,1)}
        for(const s of[-1,1])k.st([s*1.1,1.05,0],[s*1.1,3.5,0],.02,STL,6)
      })
    })
  })
}

/* ---- the platform ---- */
function glassDoor(k,s){
  // two sliding leaves where the train stops
  k.at(0,0,0,s>0?PI/2:-PI/2,()=>{
    for(const q of[-1,1]){
      k.bx(.14,2.5,.24,q*.98,1.25,2.36,COR);
      k.rb(.9,2.3,.07,.04,q*.46,1.17,2.4,GRY);
      k.rb(.6,1.5,.1,.06,q*.46,1.35,2.4,'#0d3a44');
      k.bx(.03,2,.1,q*.84,1.2,2.27,TEA,1);
      k.fine(()=>k.bx(.04,.6,.12,q*.1,1.1,2.4,STL))
    }
    k.bx(2.2,.3,.34,0,2.56,2.36,PET);
    k.bx(1.7,.07,.02,0,2.56,2.18,AMB,1);
    k.bx(1.9,.03,.9,0,.012,1.72,YEL,0,0,0,0,4);
    // the bridge between the platform and the train
    k.rb(1.9,.1,.42,.04,0,-.06,2.7,STL,0,0,18)
  })
}
function platform(k,sp){
  turned(k,sp,()=>{
    each(sp,({n,z,e,c})=>k.at(0,0,z,0,()=>{
      const H=n?[]:[{x:LIFT[0],z:LIFT[1]+5,r:R+.06}];
      plate(k,5.1,5,.24,0,-.3,0,H,HUL,1);
      plate(k,5,5,.06,0,-.06,0,H,FLOOR,18);
      plate(k,5,5,.05,0,2.98,0,[],'#d9dbd6',15);
      plate(k,5.3,5,.3,0,3.03,0,[],HUL,1);
      e.forEach((q,d)=>{
        if(q=='open')return;
        if(d%2){
          const s=d==1?1:-1;
          if(n==1)glassDoor(k,s);
          // glass from the floor up, so you see the train come in
          k.at(0,0,0,d*PI/2,()=>{
            k.bx(4.98,.16,.26,0,.05,2.38,PET);
            k.bx(4.98,.3,.26,0,2.86,2.38,HUL,0,0,0,0,1);
            const parts=n==1?[[-1.75,1.45],[1.75,1.45]]:[[-1.25,2.44],[1.25,2.44]];
            for(const[x,w]of parts){
              k.gl(new T.BoxGeometry(w,2.6,.03),k.m(x,1.42,2.38));
              k.bx(.09,2.62,.2,x-w/2,1.42,2.38,STL);
              k.bx(.09,2.62,.2,x+w/2,1.42,2.38,STL);
              k.pipe([[x-w/2,1.02,2.2],[x+w/2,1.02,2.2]],.03,COR)
            }
            k.bx(n==1?0.01:4.7,.02,.12,0,.012,1.8,YEL,.2)
          })
        }else k.at(0,0,0,d*PI/2,()=>wall(k,q=='door'?'door':'pano',5,0,n+d))
      });
      k.bx(.5,.04,4,0,2.95,0,WARM,.95)
    }));
    for(const x of[-1,1])for(const z of[-1,1]){
      k.cy(.3,.3,3.6,x*2.4,1.5,z*7.36,HUL,0,24);
      k.cy(.34,.34,.12,x*2.4,2.95,z*7.36,COR,0,24)
    }
    tube(k,0,2.98,true);
    // a wing on each side keeps the sand off the trains
    const wing=(s,z0,z1)=>{
      const P=[[2.55,3.3],[3.4,3.62],[4.5,3.72],[5.6,3.5],[6.3,3.05]],g=new T.BufferGeometry,p=[],ix=[];
      P.forEach(([x,y],i)=>{p.push(s*x,y,z0,s*x,y,z1);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)});
      g.setAttribute('position',new T.Float32BufferAttribute(p,3));
      g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length*4),2));
      g.setIndex(ix);
      g.computeVertexNormals();
      k.gl(g,new T.Matrix4)
    };
    for(const s of[-1,1]){
      wing(s,-7.7,7.7);
      for(const z of[-7.7,-3.85,0,3.85,7.7])k.pipe([[s*2.4,3.1,z],[s*3.4,3.6,z],[s*4.5,3.7,z],[s*5.6,3.48,z],[s*6.32,3.02,z]],z%7.7?.07:.11,z%7.7?HUL:COR);
      k.pipe([[s*6.32,3.02,-7.75],[s*6.32,3.02,7.75]],.09,HUL);
      k.bx(.05,.05,15,s*6.36,3.14,0,TEA,1);
      k.at(s*2.75,3.62,0,s*PI/2,()=>k.sign('MONORAIL',4.6,0,.42,.1,0,'#ffffff','#d2461f'));
      for(const z of[-7.4,7.4])k.beacon(s*6.3,3.1,z,z>0?'#3cf08c':RED,2.4,.9)
    }
    for(const z of[-1,1])k.at(0,3.62,z*7.5,z>0?0:PI,()=>k.sign('MONORAIL',2.6,0,.35,.1,0,'#ffffff','#d2461f'));
    k.rb(3.2,.36,11,.16,0,3.5,0,PET);
    k.fine(()=>{k.vent(-.8,3.7,3,.9,1);k.cy(.5,.56,.24,.7,3.78,-3,GRY,0,26);k.to(.5,.05,.7,3.9,-3,COR,0,PI/2,0,TAU,30)});
    // benches, back to back
    for(const[x,z]of SEATS)k.at(x,0,z,0,()=>{
      for(const s of[-1,1])k.rb(.36,.09,1.7,.04,s*.22,.44,0,'#b98552',0,0,16);
      k.rb(.07,.5,1.7,.03,0,.72,0,'#a8713f',0,0,16);
      for(const q of[-.65,.65])k.bx(.62,.42,.07,0,.21,q,DRK)
    })
  })
}
ROOMS.MORE={stop:hall,plat:platform};

/* the part that moves: the lift's floor and roof ring. The rest of a station is its two pieces */
const lift=k=>{
  k.indoor=true;
  k.cy(R-.05,R-.05,.07,0,-.02,0,GRY,0,36);
  k.to(R-.07,.03,0,.03,0,TEA,1,PI/2,0,TAU,36);
  k.cy(R-.05,R-.05,.06,0,2.2,0,HUL,0,36);
  k.cy(.3,.3,.02,0,2.16,0,GLOW,1,28);
  for(let i=0;i<3;i++){const a=PI*.55+i*PI*.45-PI/4;k.cy(.02,.02,2.2,S(a)*(R-.08),1.1,C(a)*(R-.08),STL,0,8)}
};
return{UP,RAIL,HALF,LIFT,R,BEAM,SEATS,lift}
})();
