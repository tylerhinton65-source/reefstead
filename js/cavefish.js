/* Two small fish that live only in the Lantern Deep (models; js/game/deeplife.js moves them). They face +z and are about 1.6 long.
   gem: slim and dark, with a line of light from the nose to the tail and a lit flank below it. veil: tall and silver, with a big
   golden eye, a row of lamps along the belly and long trailing fins. hue: which of the colors in HUES it has. */
const CAVEFISH=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{Kit}=MODELS,{sheet,torso,nz}=CREATURES,{edgeOf,eye,oval}=SEAKIT;
const K=c=>new T.Color(c),mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{
  x=Math.max(0,Math.min(1,(x-a)/(b-a)));
  return x*x*(3-2*x)
};
const HUES={gem:[['#3ff0ff','#ff4f7a'],['#8f9bff','#ff9a3c'],['#7dffb0','#2f8bff']],veil:[['#bfe9ff','#ffb8e6'],['#ffe3a8','#9fe8ff']]};
// a fin as thin as paper, like SEAKIT.sail, that lets a little light through
const sail=(k,n,m,at,len,col)=>{
  for(const s of[1,-1])sheet(k,n,m,(u,v)=>{
    const[p,d,w=[1,0,0]]=at(u),r=len(u)*v,t=s*.012*(1-v*.8)*Math.sqrt(Math.max(0,1-Math.pow(2*u-1,6)));
    return p.map((q,i)=>q+d[i]*r+w[i]*t)
  },col,24,.42,s<0)
};
const hump=u=>Math.pow(S(PI*Math.min(1,u*.86+.1)),.65);

function gem(hi,hue=0){
  const k=new Kit,[LINE,FLANK]=HUES.gem[hue].map(K),BACK=K('#26402f').lerp(K('#1c2c5c'),.5),OLIVE=K('#6d7f78'),PEARL=K('#e8eef4'),INK=K('#0b1220');
  const B=torso([[-.76,.0,.002,.03],[-.74,0,.014,.055],[-.62,0,.026,.062],[-.44,0,.05,.1],[-.2,-.004,.078,.158],[.06,-.008,.096,.198],[.3,-.004,.1,.196],[.5,.0,.092,.158],[.63,.002,.072,.112],[.71,-.002,.046,.068],[.755,-.006,.02,.03],[.765,-.006,.001,.002]],oval);
  const lineY=z=>.05+.03*S((z+.7)*1.9);
  sheet(k,hi?40:16,hi?60:24,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*8+3,y*12+9)-.5,c=OLIVE.clone().lerp(BACK,sst(.03,.12,y));
    // scales, each a little darker at its edge
    const gx=z*26,gy=y*30+.5*(Math.floor(gx)%2),e=Math.hypot(gx-Math.floor(gx)-.5,gy-Math.floor(gy)-.5);
    c.multiplyScalar(1-.28*sst(.3,.6,e)*sst(.5,.35,z));
    c.lerp(PEARL,sst(.0,-.09,y)*sst(-.12,.1,z)*.85);
    c.lerp(FLANK,sst(.02,-.02,y-.02+.03*m)*sst(.12,-.12,z)*.95);
    // the cheek: a bright plate with a dark edge
    const gill=z-.4-.3*y*y*8;
    c.lerp(PEARL,sst(.0,.03,gill)*sst(.07,-.05,y)*.5);
    c.lerp(INK,.55*Math.exp(-gill*gill*2600)*sst(.14,.1,Math.abs(y)));
    const lip=y+.012;
    return c.lerp(INK,sst(.7,.73,z)*Math.exp(-lip*lip*22000)*.85)
  },24,.2);
  // the light: a strip that lies on the skin, thin at both ends
  for(const s of[-1,1])for(const[at,w,from,to,col,g]of[[lineY,.024,-.7,.6,LINE,1.25],[z=>-.045-.02*S((z+.7)*2),.03,-.66,-.02,FLANK,.5]])
    sheet(k,hi?30:12,2,(u,v)=>{
      const z=mix(from,to,s>0?u:1-u),h=w*Math.pow(S(PI*Math.min(1,.04+u*.92)),.5),y=at(z)+(v-.5)*2*h,p=B.on(B.aOf(y,z,s),z);
      return[p[0]+s*.004,p[1],p[2]]
    },(u,v)=>col.clone().lerp(PEARL,.35*(1-Math.abs(v-.5)*2)),24,g);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?18:8,m=hi?5:3;
  const glass=c=>(u,v)=>PEARL.clone().lerp(c,.35+.4*v).multiplyScalar(.75+.25*Math.pow(S(u*42),2)).lerp(PEARL,sst(.82,.95,v)*.8);
  sail(k,n,m,u=>{const z=mix(.12,-.16,u);return[[0,back(z)-.015,z],[0,.85,-.5]]},u=>.26*Math.pow(1-u,.6)+.05,glass(LINE));
  sail(k,5,3,u=>{const z=mix(-.42,-.5,u);return[[0,back(z)-.01,z],[0,.7,-.8]]},u=>.07*hump(u)+.02,glass(FLANK));
  sail(k,n,m,u=>{const z=mix(-.06,-.52,u);return[[0,under(z)+.015,z],[0,-.85,-.5]]},u=>.06+.17*Math.pow(1-u,1.4),glass(FLANK));
  sail(k,hi?18:9,m,u=>{const f=mix(-1,1,u);return[[0,.055*f,-.73],[0,S(f*.72),-C(f*.72)]]},u=>.12+.27*Math.pow(Math.abs(2*u-1),1.3),glass(FLANK));
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.06,.32,s),.32);
    sail(k,hi?9:5,m,u=>{const f=mix(-1,.7,u);return[[x-s*.008,y+.04*f,z],[s*.55,S(f)*.7-.1,-C(f)*.85],[.7,0,s*.5]]},u=>.19*hump(u)+.03,glass(LINE));
    sail(k,5,3,u=>[[s*.03,under(.1)+.02,.12-.06*u],[s*.25,-.8,-.55]],u=>.15*hump(u)+.02,glass(FLANK));
    eye(k,B,.035,.575,s,.05,'#c9f4ff',hi)
  }
  return k
}

function veil(hi,hue=0){
  const k=new Kit,[LAMP,FIN]=HUES.veil[hue].map(K),SILVER=K('#c4d4ee').lerp(K(HUES.veil[hue][0]),.25),LILAC=K('#7c6cc8').lerp(K(HUES.veil[hue][1]),.2),PEARL=K('#f6f3ff'),INK=K('#181430');
  const B=torso([[-.62,.0,.002,.03],[-.6,0,.014,.07],[-.5,0,.026,.085],[-.36,0,.052,.18],[-.14,.004,.08,.31],[.1,.01,.096,.37],[.32,.008,.098,.33],[.48,-.004,.088,.24],[.6,-.02,.064,.15],[.67,-.034,.036,.075],[.705,-.04,.012,.022],[.71,-.04,.001,.002]],oval);
  sheet(k,hi?44:18,hi?60:24,(u,v)=>B.skin(u*TAU,v),(u,v,x,y,z)=>{
    const m=nz(z*7+2,y*7+30)-.5,c=SILVER.clone().lerp(LILAC,sst(-.02,.3,y+.05*m)*.9);
    c.lerp(PEARL,sst(.02,-.24,y)*.7);
    // scales in rows, and soft bars that fade toward the belly
    const gx=z*22+.5*(Math.floor(y*22)%2),e=Math.hypot(gx-Math.floor(gx)-.5,y*22-Math.floor(y*22)-.5);
    c.multiplyScalar(1-.2*sst(.3,.62,e)*sst(.42,.3,z));
    c.lerp(LILAC,.4*Math.pow(Math.max(0,S(z*19+1)),3)*sst(-.16,.12,y)*sst(.45,.3,z));
    const gill=z-.37-.55*y*y;
    c.lerp(INK,.45*Math.exp(-gill*gill*2200)*sst(.24,.17,Math.abs(y)));
    const lip=y+.048;
    return c.lerp(INK,sst(.64,.67,z)*Math.exp(-lip*lip*16000)*.8)
  },24,.42);
  const back=edgeOf(B,1),under=edgeOf(B,-1),n=hi?22:9,m=hi?7:3;
  // lamps along the belly, and one on the cheek
  for(const s of[-1,1]){
    for(let i=0;i<8;i++){
      const z=mix(-.42,.36,i/7),h=under(z),p=B.on(B.aOf(h*.74,z,s),z),r=.013+.008*S(PI*i/7);
      k.sp(r,p[0],p[1],p[2],LAMP,1.7,.6,1,1,hi?10:6)
    }
    const c=B.on(B.aOf(-.1,.5,s),.5);
    k.sp(.026,c[0],c[1],c[2],LAMP,1.7,.5,.7,1,hi?12:7)
  }
  const silk=(u,v)=>PEARL.clone().lerp(FIN,.3+.6*v).multiplyScalar(.72+.28*Math.pow(S(u*46),2)).lerp(PEARL,sst(.8,.98,v)*.7);
  // the long ones wave with the tail
  sail(k,n,m,u=>{const z=mix(.22,-.42,u);return[[0,back(z)-.02,z],[0,.8-.25*u,-.6-.5*u]]},u=>.2+.42*Math.pow(S(PI*(.1+u*.8)),2)*(.4+u),silk);
  sail(k,n,m,u=>{const z=mix(.12,-.42,u);return[[0,under(z)+.02,z],[0,-.75+.2*u,-.65-.5*u]]},u=>.16+.4*Math.pow(S(PI*(.1+u*.8)),2)*(.4+u),silk);
  sail(k,hi?20:9,m,u=>{const f=mix(-1,1,u);return[[0,.065*f,-.58],[0,S(f*.6),-C(f*.6)]]},u=>.36+.24*Math.pow(Math.abs(2*u-1),1.6),silk);
  for(const s of[-1,1]){
    const[x,y,z]=B.on(B.aOf(-.05,.26,s),.26);
    sail(k,hi?10:5,m,u=>{const f=mix(-1,.8,u);return[[x-s*.01,y+.05*f,z],[s*.6,S(f)*.7,-C(f)*.8],[.7,0,s*.5]]},u=>.24*hump(u)+.04,silk);
    sail(k,4,m,u=>[[s*.03,under(.2)+.02,.2-.04*u],[s*.22,-.85,-.6]],u=>.52-.2*u,silk);
    eye(k,B,.03,.51,s,.066,'#ffc94a',hi)
  }
  return k
}
return{gem,veil,HUES}})();
