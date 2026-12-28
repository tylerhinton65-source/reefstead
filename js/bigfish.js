/* ---------- A sailfish and an ocean sunfish ----------
   Models only, js/game/bigfish.js moves them. Both face +z and are about 1.7 long before the game makes them bigger.
   sailfish: {body, sail}. The sail is a part of its own, so it can be raised and folded: it stands on the height SAIL.
   sunfish: {body, top, under}. Its two tall fins row from side to side. Each has its joint at 0 and goes to TOP and UNDER.
   The fish effect waves whatever is wider than .17, so the sunfish is modelled thin and the game makes it FAT times wider. */
const BIGFISHKIT=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit,hash}=MODELS,{sheet,torso,nz}=CREATURES,{sail,edgeOf,eye,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
// soft round blotches: two noises at an angle, so no squares show
const blot=(a,b)=>.5+.72*(nz(a,b)+nz(a*.77+b*.64+31,b*.77-a*.64+17)-1);
const SAIL=.075,TOP=[0,.42,-.42],UNDER=[0,-.42,-.42],FAT=1.5;
/* ---------- sailfish ---------- long and slim, a spear for a nose, bronze bars that light up blue, and the great blue sail */
function sailfish(hi){
  const body=new Kit,fin=new Kit;
  const NAVY=K('#0f2a6e'),COBALT=K('#1c55c8'),SILVER=K('#d3dfe6'),PEARL=K('#f5f4ec'),BRONZE=K('#9a7440'),ICE=K('#7fd0ff'),INK=K('#0b1430');
  const B=torso([[-.95,0,.002,.002],[-.93,0,.014,.022],[-.84,0,.02,.03],[-.7,0,.034,.05],[-.45,0,.056,.088],[-.15,0,.072,.118],[.12,0,.078,.128],[.32,0,.074,.118],[.44,-.004,.062,.094],[.52,-.01,.046,.066],[.58,-.012,.03,.038],
    [.66,-.008,.017,.019],[.8,-.002,.011,.012],[.96,.006,.006,.0065],[1.02,.009,.001,.001]],oval);
  sheet(body,hi?44:18,hi?110:36,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*6+4,y*11+2)-.5,c=SILVER.clone().lerp(PEARL,sst(-.02,-.09,y));
    c.lerp(COBALT,sst(.0,.045,y+.03*m));
    c.lerp(NAVY,sst(.04,.095,y+.02*m)*.9);
    // rows of pale blue spots make up its bars
    const q=z*13,bar=sst(.36,.16,Math.abs(q-Math.floor(q)-.5)),dot=sst(.5,.2,Math.abs(((y*44)%1+1)%1-.5));
    c.lerp(ICE,.7*bar*(.35+.65*dot)*sst(-.075,-.03,y)*sst(-.8,-.68,z)*sst(.42,.32,z));
    c.lerp(BRONZE,.45*sst(.02,.0,Math.abs(y-.012))*sst(.5,.3,z));
    c.lerp(INK,.75*sst(.56,.7,z)*sst(-.03,.02,y));
    // the gill cover and the mouth under the spear
    c.lerp(NAVY,.5*sst(.012,.002,Math.abs(z-.36+2.4*Math.pow(y,2)))*sst(.1,.06,Math.abs(y)));
    const d=y+.026-.05*(z-.55);
    return c.lerp(INK,sst(.47,.5,z)*sst(.62,.58,z)*Math.exp(-d*d*90000)*.85)
  },24);
  const back=edgeOf(B,1),under=edgeOf(B,-1),m=hi?6:3;
  // the sail: tall in the middle, notched between its rays, dark with rows of darker spots
  const n=hi?120:30,rays=20;
  sail(fin,n,hi?18:7,u=>{const z=mix(.36,-.5,u);return[[0,back(z)-SAIL-.02,z],[0,1,-.26-.22*u]]},u=>(.1+.34*Math.pow(S(PI*Math.min(1,u*.86+.13)),.75))*sst(1.02,.86,u)*sst(-.02,.08,u)*(1-.05*Math.abs(S(u*rays*PI))),(u,v)=>{
    const ray=Math.pow(Math.abs(C(u*rays*PI)),10),gx=u*rays,gy=v*8,ix=Math.floor(gx),iy=Math.floor(gy),c=COBALT.clone().lerp(ICE,.4*(1-v)*sst(0,.4,v));
    if(hash(ix+5,iy+9)>.35)c.lerp(INK,.85*sst(.42,.2,Math.hypot((gx-ix-.5)*1.2,gy-iy-.5)));
    return c.lerp(NAVY,.65*ray).lerp(ICE,.5*sst(.94,1,v))
  });
  // small second fins above and below, and the anal fin
  sail(body,hi?8:4,m,u=>{const z=mix(-.62,-.72,u);return[[0,back(z)-.01,z],[0,.8,-.6]]},u=>.055*(1-u)+.015,()=>NAVY);
  sail(body,hi?8:4,m,u=>{const z=mix(-.62,-.72,u);return[[0,under(z)+.01,z],[0,-.8,-.6]]},u=>.05*(1-u)+.015,()=>NAVY);
  sail(body,hi?10:5,m,u=>{const z=mix(-.34,-.52,u);return[[0,under(z)+.015,z],[0,-.85,-.5]]},u=>.13*Math.pow(1-u,1.6)+.02,()=>COBALT);
  // the tail: a tall, narrow crescent
  for(const t of[-1,1])sail(body,hi?12:6,hi?10:4,u=>{const z=mix(-.85,-.93,u);return[[0,t*.012,z],[0,t*(.9-.1*u),-.42-.22*u]]},u=>.42*Math.pow(1-u,.9)+.05,(u,v)=>NAVY.clone().lerp(COBALT,.4*v));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.045,.3,s),.3);
    sail(body,hi?8:4,m,u=>[[x-s*.008,y+.012-.03*u,z-.03*u],[s*.3,-.35,-.9],[.8,0,s*.4]],u=>.24*Math.pow(1-u,.7)+.02,(u,v)=>NAVY.clone().lerp(COBALT,.5*v));
    // two long threads under its chest
    body.st([s*.018,-.112,.26],[s*.04,-.19,-.02],.006,'#122a66',hi?7:4);
    body.st([s*.04,-.19,-.02],[s*.045,-.2,-.2],.004,'#122a66',hi?7:4);
    eye(body,B,.004,.47,s,.021,'#dfe9ef',hi)
  }
  return{body,sail:fin}
}
/* ---------- ocean sunfish ---------- a huge round head with fins: silver gray and blotched, a tiny round mouth, a frill for a tail */
function sunfish(hi){
  const body=new Kit,top=new Kit,low=new Kit;
  const GRAY=K('#9aa6ac'),DARK=K('#5a6872'),PALE=K('#e6ebe9'),ROSE=K('#b9a6a0'),INK=K('#23292f');
  const B=torso([[-.66,0,.002,.4],[-.65,0,.018,.44],[-.58,0,.04,.475],[-.42,0,.075,.51],[-.16,0,.11,.525],[.1,0,.13,.5],[.32,-.002,.13,.425],[.5,-.006,.112,.32],[.62,-.01,.088,.225],[.71,-.014,.064,.14],[.765,-.016,.044,.08],[.79,-.017,.03,.045],[.797,-.017,.002,.004]],oval);
  const skin=(x,y,z)=>{
    const a=blot(z*5+7,y*5+3),b=blot(z*12+30,y*12+9),c=GRAY.clone().lerp(PALE,.75*sst(.1,-.35,y+.15*(a-.5)));
    c.lerp(DARK,.6*sst(.5,.72,a)*sst(-.3,.1,y));
    c.lerp(PALE,.7*sst(.62,.78,b)*sst(-.35,.05,y));
    return c.lerp(ROSE,.3*sst(.55,.8,blot(z*3+60,y*3+20)))
  };
  sheet(body,hi?96:30,hi?90:30,(u,v)=>{
    const p=B.skin(u*TAU,v);
    // brows and soft folds of thick skin
    p[0]*=1+.05*S(p[2]*22+p[1]*9)*sst(.1,.5,p[2])+.08*Math.exp(-((p[1]-.1)**2)*90-((p[2]-.46)**2)*60);
    return p
  },(u,v,x,y,z)=>{
    const c=skin(x,y,z);
    c.lerp(DARK,.35*Math.pow(Math.max(0,S(z*44+y*18)),6)*sst(.0,.4,z));
    // the gill, a small dark oval before the fin, and the round mouth
    c.lerp(INK,.85*sst(1.1,.7,Math.hypot((z-.235)/.022,(y+.02)/.045)));
    return c.lerp(INK,.95*sst(.03,.018,Math.hypot(y+.017,x*1.3))*sst(.775,.79,z))
  },24);
  // lips
  const L=hi?18:9,ring=i=>[.03*S(i/L*TAU),-.017+.034*C(i/L*TAU),.79];
  for(let i=0;i<L;i++)body.st(ring(i),ring(i+1),.0095,'#c3c7c4',hi?8:5);
  body.sp(.03,0,-.017,.775,'#15191c',0,1,1.1,.6,hi?14:8);
  // the frill where other fish have a tail
  sail(body,hi?70:20,hi?7:3,u=>{const f=mix(-1,1,u);return[[0,.46*f,-.62+.05*(1-f*f)],[0,.32*f,-1]]},u=>(.13+.05*C((u-.5)*PI))*(1-.16*Math.pow(Math.abs(S(u*8*PI)),1.5)),(u,v)=>GRAY.clone().lerp(DARK,.35+.35*v).lerp(PALE,.45*sst(.86,1,v)));
  // the two tall fins, pointed and swept back a little
  const blade=(k,t)=>sail(k,hi?22:9,hi?22:8,u=>{const f=mix(.17,-.17,u);return[[0,-t*.05,f],[0,t*(1-.02*u),-.3-.2*(.5-u)]]},u=>.82*Math.pow(S(PI*(.12+.76*u)),.55)*mix(1,.72,u),(u,v)=>GRAY.clone().lerp(DARK,.3+.5*v).lerp(PALE,.2*nz(u*6+3,v*9+5)));
  blade(top,1);
  blade(low,-1);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.02,.17,s),.17);
    sail(body,hi?12:6,hi?6:3,u=>{const f=mix(-.9,.9,u);return[[x-s*.01,y+.05*f,z],[s*.45,S(f)*.8,-C(f)*.8],[.7,0,s*.5]]},u=>.16+.02*C((u-.5)*PI),(u,v)=>GRAY.clone().lerp(DARK,.4+.4*v));
    eye(body,B,.075,.5,s,.036,'#c9b489',hi)
  }
  return{body,top,under:low}
}
return{sailfish,sunfish,SAIL,TOP,UNDER,FAT}})();
