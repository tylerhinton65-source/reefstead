/* ---------- The warning light on a mine without power ----------
   Tyler, Jan 1 2027: "We need to make it easier to see when mines are unpowered". A red light with a lightning bolt blinks on top of it.
   It never gets smaller than a thumbnail on the screen, so you see it from far off. Close by, a line under the top bar says it too.
   MINELIGHT.dark() lists the mines that wait for power. A mine a cargo drone charges is fine (MINES.fed). The lantern it shines in is part of
   the mine's model (MINEKIT.LIGHT, one place for each level). All lights together are one set of points, so they cost next to nothing. */
const MINELIGHT=(()=>{
const SEE=190,MOST=32,PLACE=[[0,6.6,0],[0,9.2,0],[0,10.3,0]];
const geo=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(MOST*3),3));
const mat=new T.ShaderMaterial({
  transparent:true,
  depthWrite:false,
  uniforms:{k:{value:1},px:{value:900},see:{value:SEE}},
  vertexShader:`uniform float px,see;varying float a;
void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  a=1.-smoothstep(see*.75,see,length(p.xyz));
  p.xyz*=1.-min(.5,.5/length(p.xyz)); // in front of the lantern's own frame
  gl_Position=projectionMatrix*p;
  gl_PointSize=clamp(1.5*px/max(.1,-p.z),px*.065,px*.3);
}`,
  // a bolt in a disc with a soft glow round it
  fragmentShader:`uniform float k;varying float a;
float cut(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return dot(p-a,vec2(d.y,-d.x));}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){return max(cut(p,a,b),max(cut(p,b,c),cut(p,c,a)));}
void main(){
  vec2 p=(gl_PointCoord-.5)*vec2(2.,-2.);
  float r=length(p),e=.03;
  float bolt=min(tri(p,vec2(.09,.34),vec2(-.2,-.05),vec2(.06,-.02)),tri(p,vec2(-.09,-.34),vec2(.2,.05),vec2(-.06,.02)));
  float disc=1.-smoothstep(.46,.46+e,r),rim=disc*smoothstep(.38,.38+e,r),glow=pow(max(0.,1.-r),2.2)*k*.8;
  vec3 c=mix(vec3(.30,.015,.01),vec3(1.,.13,.05),k);
  c=mix(c,vec3(1.,.5,.3),rim);
  c=mix(c,vec3(1.,.95,.8),1.-smoothstep(0.,e,bolt));
  gl_FragColor=vec4(mix(vec3(1.,.2,.06),c,disc),max(disc*.95,glow)*a);
  #include <colorspace_fragment>
}`});
const pts=new T.Points(geo,mat);
pts.frustumCulled=false;
pts.visible=false;
pts.renderOrder=3;
scene.add(pts);
let L=[],wait=0,T0=0;
const dark=()=>L;
function step(dt){
  T0+=dt;
  if((wait-=dt)<0){
    wait=.5;
    L=G.story?MINES.list().filter(b=>!MINES.fed(b)).slice(0,MOST):[];
    const A=geo.attributes.position;
    L.forEach((b,i)=>{
      const[x,y,z]=(MINEKIT.LIGHT||PLACE)[b.lv||0]||PLACE[2],c=Math.cos(b.r||0),s=Math.sin(b.r||0);
      A.setXYZ(i,b.x+x*c+z*s,b.y+y,b.z-x*s+z*c)
    });
    A.needsUpdate=true;
    geo.setDrawRange(0,L.length);
    pts.visible=L.length>0
  }
  if(!pts.visible)return;
  mat.uniforms.px.value=gl.getDrawingBufferSize(new T.Vector2).y;
  // on for a second, off for half a one, with soft edges
  const t=T0%1.5;
  mat.uniforms.k.value=.12+.88*ss(0,.15,t)*(1-ss(.9,1.15,t))
}
// What the line under the top bar says, only when you are close to one and look at it (Tyler, Jan 2 2027: "i dont need to see it if im way
// far away"). The red light is for the rest
const CLOSE=26,look=new T.Vector3;
function text(){
  if(!L.length||D.dry)return'';
  cam.getWorldDirection(look);
  const b=L.find(b=>{
    const x=b.x-cam.position.x,y=b.y+4-cam.position.y,z=b.z-cam.position.z,d=Math.hypot(x,y,z);
    return d<CLOSE&&(d<5||(x*look.x+y*look.y+z*look.z)/d>.85)
  });
  return b?`This ${MINES.named(b)} mine has no power, so it isn't digging. ${MINES.cure()}`:''
}
return{step,dark,text,spare:[mat]}
})();
