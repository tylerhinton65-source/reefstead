/* ---------- Ice round the edges of the screen ----------
   Tyler, Jan 1 2027: "can i start seeing a bit of ice around the edges at 30%?" Ferns of frost, as on a cold window. They show from 30% warmth
   and creep further in as you get colder (WARM.frost). It is one picture, drawn once, the first time it is needed; after that only its size and
   how clear it is change, so it costs next to nothing.
   FROST.show(k)  every frame, from survive(): 0 none, 1 frozen through */
const FROST=(()=>{
const W=1280,HI=720;
let box=null,was=-1;
// a crystal: a line with shorter ones on both sides, each a smaller crystal of its own
function fern(c,x,y,a,l,n){
  const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;
  c.lineWidth=.5+n*.6;
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(X,Y);
  c.stroke();
  if(n<1)return;
  const many=Math.max(3,Math.round(l/11));
  for(let i=1;i<=many;i++){
    const t=i/(many+1),s=l*.42*(1-t*.75);
    for(const e of[-1,1])fern(c,x+(X-x)*t,y+(Y-y)*t,a+e*(.95+.12*hash(x+i,y)),s*(.75+.5*hash(i,X+e)),n-1)
  }
}
function paint(){
  const e=document.createElement('canvas'),c=e.getContext('2d');
  e.width=W;
  e.height=HI;
  // a pale haze first, thick in the corners
  const g=c.createRadialGradient(W/2,HI/2,HI*.5,W/2,HI/2,W*.6);
  g.addColorStop(0,'#dff6ff00');
  g.addColorStop(.55,'#dff6ff38');
  g.addColorStop(1,'#f2fcffd0');
  c.fillStyle=g;
  c.fillRect(0,0,W,HI);
  c.strokeStyle='#f4fcff';
  c.lineCap='round';
  const long=2*(W+HI),N=96;
  for(let i=0;i<N;i++){
    let d=(i+.8*hash(i,3))/N*long,x,y,a;
    if(d<W){x=d;y=-4;a=PI/2}
    else if((d-=W)<HI){x=W+4;y=d;a=PI}
    else if((d-=HI)<W){x=d;y=HI+4;a=-PI/2}
    else{x=-4;y=d-W;a=0}
    // longer towards the corners
    const corner=Math.hypot((x-W/2)/(W/2),(y-HI/2)/(HI/2))-1;
    c.globalAlpha=.3+.45*hash(i,7);
    fern(c,x,y,a+(hash(i,5)-.5)*1.1,(38+95*hash(i,11))*(.75+1.3*corner),2)
  }
  return e.toDataURL('image/png')
}
function show(k){
  k=Math.round(k*100)/100;
  if(k==was)return;
  was=k;
  if(!box){
    if(!k)return;
    box=document.createElement('div');
    box.id='frost';
    box.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;will-change:opacity,transform;transition:opacity .6s,transform .6s;background:center/100% 100% no-repeat url('+paint()+')';
    cv.after(box) // under everything you have to read
  }
  box.style.opacity=k&&.6+.4*k;
  box.style.transform=`scale(${1.13-.13*k})`
}
return{show,get k(){return Math.max(0,was)}}
})();
