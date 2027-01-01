/* ---------- A workbench and a water fountain for your base ----------
   The same workshop as on the boat, so nobody has to swim back for every tool (Tyler, Dec 28 2026). It opens the window of js/game/gear.js
   and takes ancient finds as well. In the build list under Tools, open from the start, and the tutorial asks for it after the farm dome.
   Tyler, Dec 31 2026: "more futuristic and sleek and less workbenchy". The plate has to stay where it is: js/game/making.js builds over it. */
{
const{board,soft,tube,slabOf,bits:{sleeve}}=FURNITURE,{ITEMS,bits:{rr}}=ROOMS,T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos;
const SHELL_='#eef1ee',PEARL='#d5ddda',DARK='#16262e',DEEP='#21404b',STEEL='#aebbc0',CYAN='#7cf3ea',AMBER='#ffb54a',CORAL='#ff7a4d',METAL=2,GLOSS=21;
// a flat plate with round ends, lying down. y: its middle
const slab=(k,w,d,h,x,y,z,c,r,kind=GLOSS,o={})=>slabOf(k,rr(new T.Shape,0,0,w,d,r),h,x,y,z,c,kind,{rx:-PI/2,e:Math.min(.012,h*.3),n:6,...o});
// a line of light round the edge of such a plate
const rim=(k,w,d,r,x,y,z,c,t=.005)=>{
  const P=rr(new T.Shape,0,0,w,d,r).getSpacedPoints(48).map(q=>new T.Vector3(x+q.x,y,z-q.y));
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.slice(0,-1),true),72,t,4,true),c,1)
};
ITEMS.workbench={n:'Workbench',w:1.7,d:.8,h:1.75,power:0,act:'Use the workbench',use:()=>NEEDS.bench(),mk(k){
  // two smooth legs on a low foot, and a white top that seems to float
  slab(k,1.5,.6,.05,0,.03,0,DARK,.16,0);
  for(const s of[-1,1]){
    soft(k,.3,.8,.5,s*.5,.44,0,SHELL_,{r:.1,puff:0,n:2,kind:GLOSS});
    k.bx(.012,.6,.006,s*.5,.44,.2515,CYAN,1)
  }
  slab(k,1.7,.76,.07,0,.875,0,SHELL_,.2);
  slab(k,1.62,.68,.012,0,.915,0,DARK,.17,0);
  rim(k,1.66,.72,.19,0,.9115,0,CYAN);
  // your supplies in three lit tubes between the legs: iron, sand, copper
  slab(k,.62,.26,.035,0,.13,.02,DEEP,.1,0);
  slab(k,.62,.26,.035,0,.73,.02,DEEP,.1,0);
  [['#b5573c',.34],['#e6d29c',.44],['#35a48d',.27]].forEach(([c,h],i)=>{
    const x=(i-1)*.19;
    k.cy(.062,.062,h,x,.148+h/2,.02,c,.18,20);
    k.to(.064,.004,x,.15+h,.02,c,.9,PI/2,0,TAU,20);
    k.gl(new T.CylinderGeometry(.073,.073,.565,20,1,true),k.m(x,.43,.02))
  });
  // the plate everything is made on
  k.la([[0,0],[.24,0],[.245,.008],[.235,.026],[.2,.034],[.198,.03],[0,.03]],0,.921,.05,SHELL_,0,32,GLOSS);
  k.cy(.196,.196,.004,0,.953,.05,DARK,0,40);
  k.to(.205,.0055,0,.957,.05,CYAN,1,PI/2,0,TAU,36);
  k.fine(()=>{
    for(const r of[.06,.125])k.to(r,.0022,0,.9555,.05,CYAN,.8,PI/2,0,TAU,36);
    for(let i=0;i<12;i++){const a=i/12*TAU;k.bx(.022,.002,.0035,S(a)*.165,.956,.05+C(a)*.165,CYAN,.8,0,a+PI/2)}
  });
  // the screen behind it: one thin curved sheet, with the plan of what comes next
  const R=1.9,W=.72,at=(u,d=0)=>[S(u)*(R-d),-.3+R-C(u)*(R-d)],sheet=(u0,u1,y0,y1,d,c,g,kind)=>{
    const p=[],ix=[],n=14;
    for(let i=0;i<=n;i++){const[x,z]=at(u0+(u1-u0)*i/n,d);p.push(x,y0,z,x,y1,z);if(i<n){const q=i*2;ix.push(q,q+2,q+1,q+1,q+2,q+3)}}
    const e=new T.BufferGeometry;
    e.setAttribute('position',new T.Float32BufferAttribute(p,3));
    e.setIndex(ix);
    e.computeVertexNormals();
    k.add(e,c,g,null,kind)
  },H=W/R;
  return screen(k,at,sheet,H)
}};
// what the screen shows, and the two arms beside it
function screen(k,at,sheet,H){
  sheet(H,-H,1.06,1.68,-.022,SHELL_,0,GLOSS);
  sheet(-H,H,1.06,1.68,0,DARK,0);
  for(const[y0,y1]of[[1.05,1.064],[1.676,1.69]]){
    sheet(-H,H,y0,y1,.006,SHELL_,0,GLOSS);
    const P=[-1,-.5,0,.5,1].map(u=>{const[x,z]=at(u*H,-.01);return[x,(y0+y1)/2,z]});
    tube(k,P,.014,SHELL_,{n:8,seg:20,kind:GLOSS})
  }
  for(const s of[-1,1]){const[x,z]=at(s*H,-.01);k.cap(.014,.61,x,1.37,z,SHELL_)}
  for(const s of[-1,1])tube(k,[[s*.3,.9,-.24],[s*.3,1,-.29],[s*.3,1.1,-.3]],.02,STEEL,{n:10,kind:METAL});
  const on=(u,y,d=.008)=>{const[x,z]=at(u/1.9,d);return[x,y,z]},line=(a,b,c=CYAN,r=.0026,g=.9)=>k.st(on(...a),on(...b),r,c,4);
  const glow=(P,c,r=.0028)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q=>new T.Vector3(...on(...q))),false,'catmullrom',.02),P.length*2,r,3),c,1);
  sheet(-H+.012,H-.012,1.075,1.665,.003,'#0f3a47',.25);
  // a little sub as a plan, its circles and its lines
  const O=[];
  for(let i=0;i<=20;i++){const a=i/20*TAU;O.push([S(a)*.2,1.38+C(a)*.085])}
  glow(O,CYAN);
  glow([[-.19,1.4],[-.27,1.46],[-.27,1.3],[-.19,1.36]],CYAN);
  glow([[-.06,1.463],[-.05,1.52],[.05,1.52],[.06,1.463]],CYAN);
  k.fine(()=>{
    for(const x of[-.08,.0,.08]){const q=[];for(let i=0;i<=12;i++)q.push([x+S(i/12*TAU)*.022,1.39+C(i/12*TAU)*.022]);glow(q,AMBER,.002)}
    glow([[.2,1.38],[.3,1.38],[.33,1.45],[.42,1.45]],AMBER,.002);
    glow([[0,1.295],[0,1.23],[.12,1.23]],AMBER,.002);
    const bar=(x,y,w,h,c)=>sheet((x-w/2)/1.9,(x+w/2)/1.9,y-h/2,y+h/2,.007,c,.85);
    for(let i=0;i<4;i++)bar(.5-i%2*.03,1.57-i*.032,.2-i%2*.06,.009,i?CYAN:AMBER);
    bar(.5,1.45,.16,.03,AMBER);
    for(let i=0;i<6;i++){bar(-.6+i*.036,1.16+[.02,.045,.03,.06,.05,.075][i]/2,.022,[.02,.045,.03,.06,.05,.075][i],CYAN)}
    for(let i=0;i<5;i++)bar(-.52-(i%2)*.02,1.6-i*.034,.2-(i%3)*.04,.008,CYAN);
    for(let i=0;i<7;i++)bar(.28+i*.055,1.13,.03,.03,i==2?AMBER:'#2b7f88')
  });
  // two folded arms, ready beside the plate
  for(const s of[-1,1])k.at(s*.62,.92,-.06,0,()=>{
    k.la([[0,0],[.075,0],[.078,.008],[.07,.03],[.045,.045],[0,.045]],0,0,0,PEARL,0,26,GLOSS);
    k.sp(.04,0,.07,0,DARK,0,1,1,1,16);
    tube(k,[[0,.07,0],[s*.035,.2,-.01],[s*.03,.33,.0]],.024,SHELL_,{n:12,seg:12,kind:GLOSS});
    k.sp(.034,s*.03,.335,0,CORAL,0,1,1,1,16);
    tube(k,[[s*.03,.335,0],[-s*.06,.37,.03],[-s*.17,.345,.06]],.017,SHELL_,{n:12,seg:12,kind:GLOSS});
    k.sp(.024,-s*.17,.343,.06,DARK,0,1,1,1,14);
    k.cy(.006,.016,.07,-s*.185,.3,.066,STEEL,0,12,0,0,-s*.2);
    k.sp(.0075,-s*.192,.263,.067,CYAN,1,1,1,1,10)
  })
}

/* Drinking water for a young base (Tyler, Dec 31 2026): a drink at the wall, but nothing to take along. Rules: js/game/needs.js reads `drink` */
ITEMS.fountain1={n:'Water fountain',w:.52,d:.46,h:1.5,drink:1,craft:1,mk(k){
  const z=-.02;
  // one white shape from the floor to the bowl, with a dark panel behind the bow of water
  slab(k,.44,.34,.04,0,.025,-.04,DARK,.1,0);
  sleeve(k,0,-.04,[[.19,.145,.09,.04],[.175,.13,.085,.2],[.17,.125,.085,.5],[.185,.145,.1,.68],[.235,.2,.13,.82],[.245,.21,.135,.87],[.24,.205,.13,.885],[.222,.187,.118,.889]],SHELL_,GLOSS);
  sleeve(k,0,-.04,[[.223,.188,.118,.889],[.212,.177,.112,.875],[.17,.135,.095,.83],[.1,.075,.06,.812]],STEEL,METAL,1);
  k.cy(.022,.022,.004,0,.811,-.04,DARK,0,18);
  k.to(.027,.004,0,.811,-.04,STEEL,0,PI/2,0,TAU,20);
  board(k,.44,.62,.05,0,1.17,-.2,SHELL_,GLOSS,.1);
  board(k,.38,.55,.012,0,1.175,-.172,DARK,GLOSS,.08);
  // light: a line under the bowl and a halo on the panel
  k.add(new T.TorusGeometry(.098,.0045,6,44),CYAN,1,k.m(0,1.26,-.1645));
  k.bx(.008,.42,.005,0,.36,.0885,CYAN,1);
  // a drop of water in the halo
  const d=new T.Shape;
  d.moveTo(0,.062);
  d.bezierCurveTo(.012,.03,.04,.008,.04,-.018);
  d.absarc(0,-.018,.04,0,-PI,true);
  d.bezierCurveTo(-.04,.008,-.012,.03,0,.062);
  slabOf(k,d,.01,0,1.252,-.163,CYAN,0,{glow:.75,e:.003});
  // the tap, a button to press, and the bow of water
  k.la([[0,0],[.024,0],[.022,.018],[.014,.028],[.012,.05],[0,.052]],-.13,.885,-.1,STEEL,0,18,METAL);
  tube(k,[[-.13,.93,-.1],[-.13,.955,-.095],[-.115,.972,-.088],[-.1,.975,-.08]],.0095,STEEL,{n:10,seg:12,kind:METAL});
  k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[-.098,.976,-.079],[-.06,1.01,-.065],[-.01,1.012,-.05],[.035,.96,-.04],[.06,.87,-.034],[.066,.832,-.032]].map(a=>new T.Vector3(...a))),26,.0062,8),'#c4f4ff',.45,null,GLOSS);
  k.cy(.026,.028,.012,.15,.9,-.1,STEEL,0,20);
  k.cy(.019,.019,.01,.15,.909,-.1,CYAN,.9,20);
  k.fine(()=>{
    for(let i=0;i<3;i++)k.bx(.05+i%2*.02,.006,.003,0,1.085-i*.018,-.164,i?'#3b8f97':CYAN,.8);
    for(let i=0;i<8;i++){const a=i/8*TAU;k.cy(.0035,.0035,.003,S(a)*.045,.8125,-.04+C(a)*.032,DARK,0,6)}
  })
}}
}
