/* What you see from the office on the nineteenth floor: downtown on a nice day, and past it the sea.
   A handful of boxes with one small effect that draws the windows, the haze and the glitter, so all of it is one thing to draw.
   DOWNTOWN.build(picture) gives a group for the office's own space (x to the sea, y = 0 at your floor); step(t) moves the blimp.
   DOWNTOWN.pictures are the signs, drawn like the ones in office.js. Load after office.js. One global: DOWNTOWN. */
const DOWNTOWN=(()=>{
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,{text,sky}=OFFICE.bits,STREET=-66,SHORE=205;
const h=(a,b=0)=>{const v=S(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)};
// kinds: 0 glass tower, 1 stone with windows, 2 plain, 3 sea, 4 sky
const VS=`attribute vec3 tint;attribute vec4 at;varying vec3 vC;varying vec4 vA;varying vec3 vP;
void main(){vC=tint;vA=at;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=`uniform float uT;varying vec3 vC;varying vec4 vA;varying vec3 vP;
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
void main(){
  vec3 c=vC,v=vP-cameraPosition;float d=length(v),k=vA.z;vec2 u=vA.xy,w=fwidth(u);
  vec3 low=vec3(.62,.76,.84),top=vec3(.16,.40,.66);
  if(k>3.5){
    float e=normalize(v).y;c=mix(low,top,smoothstep(-.02,.55,e));
    vec2 q=vec2(u.x*.012+uT*.004,u.y*.035);float f=n2(q)*.55+n2(q*2.3)*.28+n2(q*5.1)*.17;
    c=mix(c,vec3(.97,.97,.95),smoothstep(.5,.78,f)*smoothstep(.02,.14,e)*.85);
  }else if(k>2.5){
    float a=smoothstep(0.,300.,u.x);c=mix(vec3(.05,.33,.42),vec3(.08,.28,.45),a);
    float r=n2(vec2(u.x*.5-uT*.5,u.y*.16))*.6+n2(vec2(u.x*1.7+uT*.7,u.y*.5))*.4;
    c+=(r-.5)*.09;c+=vec3(1.,.95,.85)*smoothstep(.70,.86,r)*.55*exp(-pow((u.y+34.)/46.,2.));
    c=mix(vec3(.75,.80,.74),c,smoothstep(0.,3.,u.x));
  }else if(k<1.5){
    vec2 g=k<.5?vec2(1.7,3.4):vec2(3.1,3.4),q=u/g,i=floor(q),f=fract(q);
    vec2 a=k<.5?vec2(.05,.16):vec2(.24,.24),s=w/g*.7+.004;
    float in1=smoothstep(a.x-s.x,a.x+s.x,f.x)*smoothstep(1.-a.x+s.x,1.-a.x-s.x,f.x)*smoothstep(a.y-s.y,a.y+s.y,f.y)*smoothstep(1.-a.y*.6+s.y,1.-a.y*.6-s.y,f.y);
    float far=smoothstep(.35,1.1,max(w.x/g.x,w.y/g.y)),r=h2(i+vA.w*17.);
    vec3 gl=mix(vec3(.10,.17,.22),vec3(.34,.52,.62),clamp(u.y/90.+r*.5,0.,1.));
    gl=mix(gl,vec3(.80,.74,.60),step(.93,r)*.6);
    float mean=(1.-2.*a.x)*(1.-1.6*a.y);
    c=mix(c,gl*(k<.5?1.15:.9),mix(in1,mean,far)*.92);
  }
  if(k<2.5)c=mix(c,low,1.-exp(-max(0.,d-25.)*.0027));
  else if(k<3.5)c=mix(c,low,smoothstep(120.,460.,d)*.75);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
function build(picture){
  const p=[],n=[],a=[],id=[],c=new T.Color;
  const face=(q,col,uv,kind,seed)=>{
    const b=p.length/3;
    c.set(col[0]).multiplyScalar(col[1]);
    q.forEach((v,i)=>{p.push(...v);n.push(c.r,c.g,c.b);a.push(...uv[i],kind,seed)});
    id.push(b,b+1,b+2,b,b+2,b+3)
  };
  const box=(x,y,z,w,hh,d,col,kind=2,seed=0)=>{ // standing on y
    const X0=x-w/2,X1=x+w/2,Y=y+hh,Z0=z-d/2,Z1=z+d/2,B=y-STREET;
    face([[X0,y,Z0],[X0,y,Z1],[X0,Y,Z1],[X0,Y,Z0]],[col,.86],[[0,B],[d,B],[d,B+hh],[0,B+hh]],kind,seed);
    face([[X0,y,Z1],[X1,y,Z1],[X1,Y,Z1],[X0,Y,Z1]],[col,.66],[[0,B],[w,B],[w,B+hh],[0,B+hh]],kind,seed+.3);
    face([[X1,y,Z0],[X0,y,Z0],[X0,Y,Z0],[X1,Y,Z0]],[col,1.06],[[0,B],[w,B],[w,B+hh],[0,B+hh]],kind,seed+.6);
    face([[X0,Y,Z0],[X0,Y,Z1],[X1,Y,Z1],[X1,Y,Z0]],[kind<2?'#a9a498':col,1.1],[[0,0],[1,0],[1,1],[0,1]],2,seed)
  };
  const flat=(x0,x1,z0,z1,y,col,kind)=>face([[x0,y,z0],[x0,y,z1],[x1,y,z1],[x1,y,z0]],[col,1],[[x0-SHORE,z0],[x0-SHORE,z1],[x1-SHORE,z1],[x1-SHORE,z0]],kind,0);
  // sky, sea, the ground, and the streets running down to the water
  face([[470,-80,-560],[470,-80,560],[470,420,560],[470,420,-560]],['#ffffff',1],[[-560,0],[560,0],[560,500],[-560,500]],4,0);
  flat(SHORE,560,-560,560,STREET-.5,'#ffffff',3);
  flat(4,SHORE,-560,560,STREET,'#b3aea2',2);
  for(let i=-9;i<=9;i++){flat(4,SHORE-6,i*31-20,i*31-10,STREET+.05,'#4d5257',2);flat(4,SHORE-6,i*31-15.2,i*31-14.8,STREET+.1,'#d9d3bf',2)}
  for(let i=0;i<6;i++)flat(14+i*34,22+i*34,-560,560,STREET+.12,'#4d5257',2);
  const STONE=['#d9cdb4','#c98e6c','#b9b3a6','#e2dccd','#a86a52','#cfc2ac'],GLASSY=['#7f97a3','#5f8791','#93a7ad','#6d7f92'];
  for(let i=0;i<5;i++)for(let j=-9;j<=9;j++){
    const x=35+i*34,z=j*31,r=h(i+3,j),q=h(j,i+9),mid=Math.exp(-((z+6)**2)/2600);
    if(i==2&&j==1){ // a park, with a pond
      flat(x-11,x+11,z-9,z+9,STREET+.3,'#6e9a58',2);
      flat(x-4,x+3,z-5,z+2,STREET+.5,'#4b8fa3',2);
      for(let t=0;t<26;t++){const X=x-10+20*h(t,1),Z=z-8+16*h(t,2);if(Math.abs(X-x)<5&&Math.abs(Z-z+1)<5)continue;box(X,STREET,Z,.5,2,.5,'#5a4632');box(X,STREET+1.6,Z,3+h(t),2.6,3+h(t,4),t%2?'#4f8347':'#5f9650');box(X,STREET+4,Z,2,1.4,2,'#6ea55a')}
      continue
    }
    // low in the middle, so the sea shows, and tall to both sides
    let H=(16+38*r)*(1-.45*mid)+(q>.72&&mid<.3?34+30*h(i,j+5):0);
    if(!i)H=Math.min(H+12,j==0||j==-1?46:56);
    if(i==1&&!j)H=59; // the one with the billboard
    const glass=q>.5,col=(glass?GLASSY:STONE)[Math.floor(r*97)%(glass?4:6)],w=19-4*h(i+1,j),d=17-3*h(j+4,i),kind=glass?0:1,seed=i*20+j+11;
    box(x,STREET,z,w,H,d,col,kind,seed);
    if(H>38&&q<.85&&(i!=1||j))box(x,STREET+H,z,w*.68,H*.22,d*.68,col,kind,seed+3),H*=1.22;
    box(x,STREET+H,z,w*(H>46?.6:.98),.9,d*(H>46?.6:.98),'#c9c4b7');
    box(x+3*(r-.5),STREET+H+.9,z+4*(q-.5),4,2.2,3.4,'#8f9490');
    if(r>.4)box(x-3,STREET+H+.9,z+3,1.6,1.4,1.6,'#b8bcb8');
    if(!glass&&q>.2){box(x+3.4,STREET+H+2.4,z-3.6,2.6,3,2.6,'#8a6a4c');box(x+3.4,STREET+H+5.4,z-3.6,1.8,.7,1.8,'#6e533b')}
    if(H>66)box(x,STREET+H,z,.3,11,.3,'#d5d8d6')
  }
  // cars, and the harbor
  for(let i=0;i<120;i++){const s=i%2,z=Math.floor(h(i,3)*13-6)*31-(s?17:12.6),x=14+h(i,7)*180;box(x,STREET+.3,z,4.2,.8,1.8,['#e8e6de','#2f3a44','#b3392c','#e0b13c','#7f8b92','#2f6f8a'][i%6]);box(x,STREET+1.1,z,2.2,.6,1.6,'#2a3339')}
  for(let i=-5;i<=5;i++){box(SHORE+13,STREET-.4,i*24,26,.8,2.4,'#8a7a62');for(let t=0;t<6;t++){const x=SHORE+5+t*4,s=t%2?1:-1;box(x,STREET-.4,i*24+s*5,1.7,1.1,6,'#f4f2ea');box(x,STREET+.7,i*24+s*5,1.1,.9,2.4,'#dfe6e6');if(h(i,t)>.5)box(x,STREET+.7,i*24+s*5-1,.14,9,.14,'#f4f2ea')}}
  // sails far out, and one long ship that has been waiting to unload since spring
  for(let i=0;i<9;i++){const x=270+h(i,2)*130,z=-150+300*h(i,5);box(x,STREET-.4,z,2.4,1,8,'#f4f2ea');face([[x,STREET+.8,z-3],[x,STREET+.8,z+3.6],[x,STREET+12,z-.4],[x,STREET+12,z-.6]],['#ffffff',1.05],[[0,0],[1,0],[1,1],[0,1]],2,0)}
  box(400,STREET-.4,46,9,5,74,'#9c3b2e');for(let i=0;i<9;i++)box(400,STREET+4.6,16+i*6.6,8,3+3*Math.round(h(i,8)*2),6,['#c0563a','#2f6f8a','#d9b45a','#4b7f5a'][i%4]);box(400,STREET+4.6,78,8,12,6,'#f0ede2');
  const g=new T.BufferGeometry;
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('tint',new T.Float32BufferAttribute(n,3));
  g.setAttribute('at',new T.Float32BufferAttribute(a,4));
  g.setIndex(id);
  const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,uniforms:{uT:{value:0}},side:T.DoubleSide}),all=new T.Group,o=new T.Mesh(g,m);
  o.frustumCulled=false;
  all.add(o);
  const sign=picture(pictures.sign).o,b=picture(pictures.blimp).o,ship=new T.Group;
  b.geometry=new T.SphereGeometry(1,36,20).scale(3.6,3.6,10.5);
  b.material.color.set('#fff');
  sign.material.color.set('#fff');
  ship.add(b);
  const fin=new T.MeshBasicMaterial({color:'#b8492f',side:T.DoubleSide});
  for(let i=0;i<4;i++){const e=new T.Mesh(new T.BoxGeometry(.16,3.2,3.4),fin);e.rotation.z=i*PI/2+PI/4;e.position.set(-S(e.rotation.z)*2.6,C(e.rotation.z)*2.6,-8);ship.add(e)}
  const cabin=new T.Mesh(new T.BoxGeometry(1.4,1.1,3.6),new T.MeshBasicMaterial({color:'#dfe3e2'}));
  cabin.position.y=-3.9;
  ship.add(cabin);
  all.add(sign,ship);
  all.step=t=>{m.uniforms.uT.value=t;ship.position.set(92,15+S(t*.3)*.5,-46+(t*.75+34)%120)};
  all.step(0);
  return all
}
const pictures={
  sign:{at:[58.6,-1.2,2],w:22,h:8.8,ry:-PI/2,px:[900,360],draw:(x,W,H)=>{
    sky(x,W,H*.62,'#8fd6ee','#e6f6f4');
    x.fillStyle='#1f93a6';x.fillRect(0,H*.6,W,H*.4);
    x.fillStyle='#ffffff66';for(let i=0;i<40;i++)x.fillRect((i*173)%W,H*(.63+(i%12)*.03),W*.05,2);
    x.fillStyle='#fff';x.beginPath();x.moveTo(W*.78,H*.62);x.lineTo(W*.95,H*.62);x.lineTo(W*.92,H*.75);x.lineTo(W*.81,H*.75);x.fill();x.fillRect(W*.83,H*.5,W*.07,H*.12);
    x.fillStyle='#23404f';x.fillRect(W*.84,H*.53,W*.05,H*.05);
    text(x,'YOU COULD BE',W*.05,H*.3,H*.24,'#12384a',800,'left');
    text(x,'ON A BOAT',W*.05,H*.56,H*.24,'#b8492f',800,'left');
    text(x,'Honest Hank\'s Boats. We take savings.',W*.05,H*.86,H*.1,'#fff',600,'left')
  }},
  blimp:{at:[0,0,0],w:1,h:1,px:[1400,512],draw:(x,W,H)=>{ // wrapped round, so the words are there on both sides
    x.fillStyle='#f3efe4';x.fillRect(0,0,W,H);
    x.fillStyle='#b8492f';x.fillRect(0,H*.34,W,H*.03);x.fillRect(0,H*.66,W,H*.03);
    for(const u of[0,.5,1])text(x,'LATTES $9',W*u,H*.57,H*.2,'#23404f',800)
  }}
};
return{build,pictures}
})();
