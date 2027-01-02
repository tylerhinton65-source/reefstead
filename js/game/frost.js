/* ---------- Ice round the edges of the screen ----------
   Tyler, Jan 1 2027: "can i start seeing a bit of ice around the edges at 30%?" A day later: "make the ice look more like ice, right now it
   looks a bit like pine trees" and "When we get to 10% cold, lets make the ice more intense". So it is plates of clear ice now, cracked and
   frozen together, thick at the rim and broken off towards the middle, with a breath of frost in front. Two pictures: THIN from 30% warmth on
   (WARM.frost), and DEEP on top of it from 10%. Both are worked out once, in small bites, as soon as you begin to cool down. After that only
   how clear they are and their size change, so they cost next to nothing.
   FROST.show(k)  every frame, from survive(): 0 none, 1 frozen through.  FROST.warmup()  make the pictures, before they are needed */
const FROST=(()=>{
const W=960,HI=540,ROWS=12; // ROWS: how many lines in one bite
const DEEPER=.66; // how much of show() it takes before the second picture comes: 10% warmth
let box=null,was=-1,step=0;
const layers=[];
// plates: the nearest and second nearest of scattered points, and which one it was. They go round the screen, `many` to a round
const near=[0,0,0,0,0];
function plates(X,Y,many,seed){
  const i0=Math.floor(X),j0=Math.floor(Y);
  let a=9,b=9,n=0,dx=0,dy=0;
  for(let j=j0-1;j<=j0+1;j++)for(let i=i0-1;i<=i0+1;i++){
    const k=(i+many)%many,u=i+hash(k+seed,j)-X,v=j+hash(k,j+seed+7)-Y,d=u*u+v*v;
    if(d<a){b=a;a=d;n=hash(k*3+seed,j*5+1);dx=u;dy=v}
    else if(d<b)b=d
  }
  near[0]=Math.sqrt(b)-Math.sqrt(a);
  near[1]=n;
  near[2]=dx;
  near[3]=dy;
  return near
}
// the ice at one spot of the screen. reach: how far in it comes. Gives [red, green, blue, how solid]
const out=[0,0,0,0];
function ice(x,y,reach){
  const u=Math.abs(x/W*2-1),v=Math.abs(y/HI*2-1),wob=fbm(x*.008+3,y*.008+9)-.5;
  // 0 at the rim of the ice, 1 at the edge of the screen. It is thickest in the corners
  const edge=Math.pow(u**5+v**5,.2),t=(edge-1+reach)/reach+wob*.9;
  if(t<-.6){out[3]=0;return out}
  // big plates point inwards and break off along their own sides, and small splinters fill the gaps
  const round=Math.atan2(y/HI*2-1,x/W*2-1)/(PI*2)+.5;
  let p=plates((round+wob*.02)*46,(edge+wob*.05)*4.6,46,11);
  const gap=p[0],lot=p[1],lean=p[2]*Math.cos(lot*40)+p[3]*Math.sin(lot*40),T1=t+(lot-.5)*.75;
  p=plates((round+wob*.03+edge*.07)*120,edge*15+lot*3,120,31);
  const gap2=p[0],lot2=p[1],lean2=p[2]*Math.cos(lot2*50)+p[3]*Math.sin(lot2*50),T2=t+(lot2-.5)*.5-.12;
  const big=ss(0,.05,T1),bit=ss(0,.05,T2),grain=hash(x,y);
  // clear blue inside, each plate with its own light side, white where two meet
  const crack=(1-ss(.01,.045,gap))*big*(.35+.65*fbm(x*.02+50,y*.02)),crack2=(1-ss(.02,.1,gap2))*bit*ss(.45,.9,lot2)*.5;
  const face=.5+lean*.8+(lot-.5)*.6+(lean2*.45+(lot2-.5)*.25)*bit;
  const rim=big*(1-ss(.05,.2,T1))*.5,milk=ss(.35,1.3,t);
  const shine=Math.pow(clamp(face,0,1),5)*.6;
  const light=clamp(.2+.5*face+crack*.75+crack2*.6+rim*.5+shine+milk*.18+(grain-.5)*.05,0,1);
  const haze=ss(-.5,.9,t)*.3*(.55+.9*fbm(x*.05,y*.05+4));
  out[0]=mix(96,250,light*light*.55+light*.45);
  out[1]=mix(160,254,light);
  out[2]=mix(196,255,light);
  out[3]=clamp(Math.max(haze,big*(.34+.3*light+.3*milk)+bit*.1+crack*.35+crack2*.25+rim*.15),0,.97);
  return out
}
// one picture, a few lines at a time, so the game never waits for it
function paint(reach,done){
  const e=document.createElement('canvas'),c=e.getContext('2d');
  e.width=W;
  e.height=HI;
  let y=0;
  const bite=()=>{
    const im=c.createImageData(W,ROWS),d=im.data;
    for(let j=0;j<ROWS;j++)for(let x=0;x<W;x++){
      const q=ice(x,y+j,reach),i=(j*W+x)*4;
      if(!q[3])continue;
      d[i]=q[0];
      d[i+1]=q[1];
      d[i+2]=q[2];
      d[i+3]=q[3]*255
    }
    c.putImageData(im,0,y);
    y+=ROWS;
    if(y<HI)setTimeout(bite,16);
    else done(e)
  };
  bite()
}
function warmup(){
  if(step)return;
  step=1;
  box=document.createElement('div');
  box.id='frost';
  box.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;opacity:0;overflow:hidden;transition:opacity .6s';
  cv.after(box); // under everything you have to read
  const make=(n,reach,then)=>paint(reach,e=>{
    e.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;will-change:opacity,transform;transition:opacity 1.2s,transform 1.2s';
    box.append(e);
    layers[n]=e;
    was=-1;
    if(then)then()
  });
  make(0,.17,()=>make(1,.42))
}
function show(k){
  k=Math.round(k*100)/100;
  if(k==was)return;
  was=k;
  if(k&&!step)warmup();
  if(!box)return;
  box.style.opacity=k?1:0;
  const[thin,deep]=layers,d=ss(DEEPER-.06,DEEPER+.04,k);
  if(thin){
    thin.style.opacity=k&&.35+.65*ss(0,.4,k);
    thin.style.transform=`scale(${(1.12-.12*ss(0,DEEPER,k)).toFixed(3)})`
  }
  if(deep){
    deep.style.opacity=d;
    deep.style.transform=`scale(${(1.1-.1*ss(DEEPER-.06,1,k)).toFixed(3)})`
  }
}
return{show,warmup,layers,get k(){return Math.max(0,was)}}
})();
