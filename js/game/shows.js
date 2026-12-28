/* ---------- The film and the posters in the movie theater, and the water in the pool ----------
   One global: SHOWS. base.js calls fit when a piece is put together, and step every frame. js/reels.js paints the film and the posters.
   Every screen shares one picture, drawn 20 times a second and only while you are near enough to see it. The water is one drawn
   pattern on two flat sheets that slide. Both use the same simple look as signs and televisions, so there is no new effect to prepare. */
const SHOWS=(()=>{
const {W,H,LOOP}=REELS,NEAR=22,{SCREEN,POOL}=VENUES;
let x=null,tex=null,mat=null,last=-1,wet=null;
const flat=(c,o)=>{
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;
  t.generateMipmaps=false;
  t.minFilter=T.LinearFilter;
  return new T.MeshBasicMaterial({map:t,transparent:true,...o})
};
const board=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function start(){
  const c=board(W,H);
  x=c.getContext('2d');
  mat=flat(c,{});
  tex=mat.map;
  REELS.draw(x,12)
}
/* posters: four pictures on one sheet, painted the first time one is needed. All the posters of a piece are one shape */
let sheet=null,hung=null,ask=0;
const poster=L=>{
  if(!sheet){
    hung=REELS.posters();
    sheet=flat(hung.c,{})
  }
  const p=[],u=[],I=[],w=.5,h=.75;
  L.forEach(([a,y,z,r,n,big=1],i)=>{
    for(const[s,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(a+s*w*big*Math.cos(r),y+v*h*big,z-s*w*big*Math.sin(r));
      u.push((n+(s+1)/2)/4,(v+1)/2)
    }
    I.push(...[0,1,2,0,2,3].map(q=>q+i*4))
  });
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  g.setIndex(I);
  return new T.Mesh(g,sheet)
};

/* ---- the pool: the net of light that moving water makes. Its edges meet, so it can slide for ever ---- */
function water(){
  const N=256,P=[],pic=o=>{
    const c=board(N,N),q=c.getContext('2d'),d=q.createImageData(N,N);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){
      let a=9,b=9;
      for(const[X,Y]of P){
        const u=Math.abs(i/N-X),v=Math.abs(j/N-Y),e=Math.hypot(Math.min(u,1-u),Math.min(v,1-v));
        if(e<a){b=a;a=e}else if(e<b)b=e
      }
      const l=Math.pow(1-Math.min(1,(b-a)*9),2.6),k=(j*N+i)*4;
      d.data[k]=o.c[0]+(255-o.c[0])*l;
      d.data[k+1]=o.c[1]+(255-o.c[1])*l;
      d.data[k+2]=o.c[2]+(255-o.c[2])*l;
      d.data[k+3]=255*(o.a+(o.top-o.a)*l)
    }
    q.putImageData(d,0,0);
    const m=flat(c,{depthWrite:false});
    m.map.wrapS=m.map.wrapT=T.RepeatWrapping;
    m.map.repeat.set(2.4,1.7);
    return m
  };
  for(let i=0;i<26;i++)P.push([hash(i,31),hash(i,77)]);
  return[pic({c:[70,190,205],a:.46,top:.56}),pic({c:[150,235,235],a:0,top:.3})]
}
return{
  fit(t,g){
    const s=t=='cscreen'?SCREEN:ITEMS[t].screen,tub=ITEMS[t].tub;
    if(s){
      if(!x)start();
      const m=new T.Mesh(new T.PlaneGeometry(s.w,s.h),mat);
      m.position.set(0,s.y,s.z);
      g.add(m);
      g.userData.film=m
    }
    if(ITEMS[t].posters){
      const m=poster(ITEMS[t].posters);
      g.add(m);
      g.userData.posters=m
    }
    if(ITEMS[t].water){
      // a pool of another shape brings its own flat pieces of water
      if(!wet)wet=water();
      g.userData.water=[POOL.y,.075].map((y,i)=>{
        const m=new T.Mesh(ITEMS[t].water(y),wet[i]);
        m.renderOrder=i?1:3;
        g.add(m);
        return m
      })
    }
    if(tub){
      // a round hot tub: the same water, a round piece of it
      if(!wet)wet=water();
      g.userData.water=[tub.y,.07].map((y,i)=>{
        const m=new T.Mesh(new T.CircleGeometry(tub.r,36).rotateX(-PI/2),wet[i]);
        m.position.y=y;
        m.renderOrder=i?1:3;
        g.add(m);
        return m
      })
    }
    if(t=='pool'){
      if(!wet)wet=water();
      const L=[POOL.y,.075].map((y,i)=>{
        const m=new T.Mesh(new T.PlaneGeometry(POOL.w-POOL.t*2,POOL.d-POOL.t*2).rotateX(-PI/2),wet[i]);
        m.position.y=y;
        m.renderOrder=i?1:3;
        g.add(m);
        return m
      });
      g.userData.water=L
    }
  },
  step(t){
    let show=false,swim=false,read=false;
    for(const q of base.it){
      const m=q.g.userData.film,w=q.g.userData.water,o=q.g.userData.posters;
      if(!m&&!w&&!o)continue;
      const d=cam.position.distanceTo(q.g.position);
      if(o){
        o.visible=d<40;
        read=read||o.visible
      }
      if(m){m.visible=POWER.on(q)&&d<(coarse?28:48);show=show||m.visible&&d<NEAR}
      if(w){w[1].visible=d<30;swim=swim||d<30}
    }
    if(swim){
      wet[0].map.offset.set(t*.013,t*.009+Math.sin(t*.5)*.008);
      wet[1].map.offset.set(-t*.016,t*.012)
    }
    // the posters again, now with their pictures
    if(read&&!hung.ready&&++ask%20==0){
      hung=REELS.posters(hung.c);
      if(hung.ready)sheet.map.needsUpdate=true
    }
    // smooth on a good card, calmer on a slow one
    const pace=level>1?12:20,f=Math.floor(t*pace);
    if(!show||f==last)return;
    last=f;
    REELS.draw(x,f/pace%LOOP);
    tex.needsUpdate=true
  }
}
})();
