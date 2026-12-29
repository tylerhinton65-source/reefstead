/* ---------- What there is to do at the ancient places ----------
   Their shapes: a file for each (js/trireme.js). When they are made and shown: js/game/nooks.js. One global: WONDERS, one entry for each place:
     make(o)        its moving parts, once. o.g is the place, in its own space. o.lamps: {on: how bright it is when lit, k: now}
     step(o,dt,t,d) every frame while it shows. d: how far away you are
     spot()         where to aim for the action button, own space. label(): its text, '' if there is nothing to do. act(): do it
     air(p,b)       is this point in its pocket of air, and hello: what you say to yourself in there
     reset()        another game was loaded
   NOOKS.did(id) keeps for good that you did it. */
const WONDERS=(()=>{
const PI=Math.PI;
const LET=NOOKKIT.local;
/* two lights that only show when something wakes: a ray of sun, and the northern lights */
const glowing=(uniforms,vs,fs)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{uT:U.uT,k:{value:1},...uniforms},vertexShader:vs,fragmentShader:fs});
const mRays=glowing({},`varying vec2 v;varying vec3 n,p;
  void main(){v=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;p=q.xyz;gl_Position=projectionMatrix*q;}`,
  `uniform float uT,k;varying vec2 v;varying vec3 n,p;
  void main(){float e=pow(abs(dot(normalize(n),normalize(p))),1.6);
    float s=.82+.18*sin(v.y*30.-uT*1.4+sin(v.x*12.57));
    gl_FragColor=vec4(vec3(1.,.82,.46)*e*s*k*exp(-length(p)*.006),1.);}`);
const mNorth=glowing({},`uniform float uT;varying vec2 v;varying float d;varying vec3 e;
  void main(){v=uv;vec3 q=position;float a=uv.x*9.;
    q.z+=sin(a+uT*.23)*5.+sin(a*2.3-uT*.31)*2.2;q.y+=sin(a*.7+uT*.17)*2.4;q.x+=cos(a*1.3+uT*.19)*2.;
    vec4 p=modelViewMatrix*vec4(q,1.);d=-p.z;e=p.xyz;gl_Position=projectionMatrix*p;}`,
  `uniform float uT,k;varying vec2 v;varying float d;varying vec3 e;
  float h(float x){return fract(sin(x*127.1)*43758.5);}
  float ns(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}
  void main(){float x=v.x*34.+sin(uT*.13)*2.;
    float r=.35+.65*ns(x*1.7+uT*.35),t=.5+.5*ns(x*.45-uT*.22);
    float y=v.y/(.45+.55*t),a=smoothstep(0.,.07,v.y)*pow(max(0.,1.-y),1.5);
    a*=(.55+.45*r)*smoothstep(0.,.12,v.x)*(1.-smoothstep(.88,1.,v.x))*(.5+.5*ns(x*.12+uT*.1+7.));
    // no hard line where the sheet folds and you see it edge-on
    a*=smoothstep(.03,.4,abs(dot(normalize(cross(dFdx(e),dFdy(e))),normalize(e))));
    // it comes up from one side when it wakes
    a*=smoothstep(0.,.35,k*1.35-v.x);
    vec3 c=mix(vec3(.12,1.,.55),vec3(.12,.75,.95),smoothstep(.1,.45,y));c=mix(c,vec3(.72,.3,1.),smoothstep(.4,.95,y));
    gl_FragColor=vec4(c*a*1.7*exp(-d*.004),1.);}`);
// the signs of a place stand in the space of the horse, the ship or the ground
const SPACE={trireme:TRIREME.HORSE.m,longship:LONGSHIP.SHIP};
const w={at:b=>(k,f)=>{const o=k.o;if(SPACE[b.id])k.o=SPACE[b.id].clone();f();k.o=o}};

/* ---- the wooden horse: pull its tail ---- */
{
  const H=TRIREME.HORSE,inv=new T.Matrix4,v=new T.Vector3;
  let k=0,v0=0,pull=0,hatch,tail,eyes; // k: how far the hatch is open
  w.trireme={
    make(o){
      const h=new T.Group;
      h.matrixAutoUpdate=false;
      h.matrix.copy(H.m);
      o.g.add(h);
      hatch=NOOKS.small(h,TRIREME.door);
      hatch.position.set(...H.hinge);
      tail=NOOKS.small(h,TRIREME.tail);
      tail.position.set(...H.tail);
      eyes=NOOKS.small(h,TRIREME.eyes);
      k=v0=NOOKS.gave('trireme')?1:0
    },
    step(o,dt,t){
      const on=NOOKS.gave('trireme');
      if(pull>0){
        pull-=dt;
        if(pull<=1.5&&!on){
          NOOKS.did('trireme');
          SOUND.play('groan');
          const p=NOOKKIT.world(o.b,...v.set(0,5.4,0).applyMatrix4(H.m).toArray().filter((_,i)=>i!=1));
          bubble(p[0],o.b.y+v.y,p[1],coarse?16:40,1.3);
          say('Something in the horse goes clunk')
        }
      }
      // it falls open, swings past and settles
      if(on&&(k!=1||Math.abs(v0)>.001)){v0+=((1-k)*26-v0*3.4)*dt;k+=v0*dt;if(Math.abs(1-k)<.002&&Math.abs(v0)<.02){k=1;v0=0}}
      if(!on)k=v0=0;
      H.open=k>.4;
      hatch.rotation.x=Math.max(0,k)*1.62+(on?.02*Math.sin(t*.7):0);
      const y=pull>0?Math.sin(Math.min(1,(2.1-pull)/.6)*PI)*.42:0;
      tail.rotation.set(.05*Math.sin(t*.8)-y,.09*Math.sin(t*.53),.05*Math.sin(t*.61));
      eyes.visible=on;
      for(const l of o.lamps)l.k=l.on*(on?Math.min(1,Math.max(0,k)):.0)
    },
    spot:()=>v.set(0,6.4,-4.7).applyMatrix4(H.m),reach:4.6,
    label:()=>NOOKS.gave('trireme')||pull>0?'':'Pull the tail',
    act(){pull=2.1;SOUND.play('knock')},
    air(p,b){
      if(!H.open)return false;
      const q=LET(b,p.x,p.z);
      v.set(q[0],p.y-b.y,q[1]).applyMatrix4(inv.copy(H.m).invert());
      return H.inside(v.x,v.y,v.z)
    },
    hello:'Air, from the Bronze Age. It smells of feet',
    reset(){pull=0;k=v0=NOOKS.gave('trireme')?1:0}
  }
}

/* ---- the dragon: blow its horn, and the northern lights come down ---- */
{
  const LONG=70,H=LONGSHIP.HORN,v=new T.Vector3;
  let left=0,k=0,sky=[],eyes,answer=0; // left: seconds they still stay
  w.longship={
    make(o){
      const h=new T.Group;
      h.matrixAutoUpdate=false;
      h.matrix.copy(LONGSHIP.SHIP);
      o.g.add(h);
      eyes=NOOKS.small(h,LONGSHIP.eyes);
      sky=[[0,19,-6,0,90,22],[-8,23,10,.5,80,18],[10,25,2,-.55,76,17]].map(([x,y,z,ry,l,t])=>{
        const m=new T.Mesh(new T.PlaneGeometry(l,t,coarse?40:110,1),mNorth);
        m.geometry.translate(0,t/2,0);
        m.position.set(x,y,z);
        m.rotation.y=ry;
        m.frustumCulled=false;
        m.renderOrder=3;
        o.g.add(m);
        return m
      })
    },
    step(o,dt,t,d){
      if(left>0){
        left-=dt;
        if(answer>0&&(answer-=dt)<=0&&d<120)SOUND.whale(.9,-.4,.4);
        if(left<LONG-1.4&&!NOOKS.gave('longship')){NOOKS.did('longship');say('The northern lights, under the sea')}
      }
      k+=((left>0?1:0)-k)*(1-Math.exp(-dt*(left>0?.55:.35)));
      if(left<=0&&k<.004)k=0;
      mNorth.uniforms.k.value=k;
      for(const m of sky)m.visible=k>0;
      eyes.visible=k>.05;
      for(const l of o.lamps)l.k=l.on*k*(.8+.2*Math.sin(t*.7+l.x))
    },
    spot:()=>v.set(...H).applyMatrix4(LONGSHIP.SHIP),reach:4.2,
    label:()=>left>LONG-12?'':'Blow the horn',
    act(){left=LONG;answer=7.5;SOUND.warhorn()},
    reset(){left=k=0}
  }
}

/* ---- the pyramid: bring the ray of sun to the wall, one mirror at a time ---- */
{
  const M=PYRAMID.MIRRORS,V=a=>new T.Vector3(...a),v=new T.Vector3,Y=new T.Vector3(0,1,0);
  // the way of the light: the ceiling, the mirrors, the sun
  const P=[V([M[0][0],PYRAMID.SKY[1]+2.2,M[0][2]]),...M.map(V),V(PYRAMID.SUN)];
  const turned=[],asleep=[]; // how each mirror stands when it throws the light on, and before
  for(let i=0;i<3;i++){
    const a=P[i].clone().sub(P[i+1]).normalize(),b=P[i+2].clone().sub(P[i+1]).normalize(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),a.add(b).normalize());
    turned.push(q);
    asleep.push(new T.Quaternion().setFromAxisAngle(Y,[2.2,-1.9,2][i]).multiply(q))
  }
  let n=0,ang=[0,0,0],beam=[],mir=[],lid,glow,tower,k=0,rest=0; // n: mirrors turned. k: how awake it is
  const between=(m,a,b,s)=>{ // a ray from a to b, s: how much of the way
    v.copy(b).sub(a);
    const l=v.length();
    m.visible=s>.01;
    m.scale.set(1,Math.max(.01,l*s),1);
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(Y,v.normalize())
  };
  w.pyramid={
    make(o){
      const ray=(r0,r1)=>{const g=new T.CylinderGeometry(r1,r0,1,coarse?14:24,1,true);g.translate(0,.5,0);const m=new T.Mesh(g,mRays);m.renderOrder=3;o.g.add(m);return m};
      beam=P.slice(1).map((_,i)=>ray(i?.3:.5,i==3?.55:.34));
      mir=M.map(p=>{const h=new T.Group;h.position.set(...p);o.g.add(h);NOOKS.small(h,PYRAMID.mirror);return h});
      lid=NOOKS.small(o.g,PYRAMID.lid);
      glow=NOOKS.small(o.g,PYRAMID.glow);
      glow.castShadow=false;
      tower=ray(.5,3.4);
      tower.position.set(0,PYRAMID.TOP+2,0);
      tower.scale.y=58;
      this.reset()
    },
    step(o,dt,t){
      const on=NOOKS.gave('pyramid');
      let go=1;
      rest-=dt;
      M.forEach((_,i)=>{
        ang[i]=Math.min(1,Math.max(0,ang[i]+(n>i?dt/.9:-dt)));
        const e=ss(0,1,ang[i]);
        mir[i].quaternion.slerpQuaternions(asleep[i],turned[i],e);
        // the light goes on once the mirror stands right
        go=i<n?Math.min(go,ang[i]>=1?1:0):0;
        beam[i+1].userData.k=Math.min(1,Math.max(0,(beam[i+1].userData.k||0)+(go?dt*2.6:-dt*8)))
      });
      between(beam[0],P[0],P[1],1);
      for(let i=1;i<4;i++)between(beam[i],P[i],P[i+1],beam[i].userData.k);
      if(n==3&&beam[3].userData.k>=1&&!on){
        NOOKS.did('pyramid');
        SOUND.wake();
        SOUND.play('groan');
        say('The pyramid opens its eyes')
      }
      k+=((on?1:0)-k)*(1-Math.exp(-dt*.9));
      glow.visible=on;
      tower.visible=k>.02;
      mRays.uniforms.k.value=.34+.07*Math.sin(t*.8);
      tower.scale.y=58*Math.min(1,k*1.05);
      const B=PYRAMID.BOX,e=ss(.15,.9,k);
      lid.position.set(B[0]+e*1.25,B[1]+1.15-.62*ss(.6,1,e),B[2]+.02);
      lid.rotation.z=-e*.95*ss(.5,1,e);
      o.lamps.forEach(l=>{l.k=l.on*(l.y==PYRAMID.SUN[1]?k:1)})
    },
    spot:()=>v.set(...M[Math.min(2,n)]),reach:3.4,
    label:()=>n<3&&rest<=0?'Turn the mirror':'',
    act(){n++;rest=1.3;SOUND.play('groan')},
    reset(){n=NOOKS.gave('pyramid')?3:0;ang=[0,0,0].map(()=>n?1:0);k=n?1:0;rest=0;beam.forEach((b,i)=>b.userData.k=n||!i?1:0)}
  }
}

/* ---- the forge: three blows of the hammer, the bolt goes up to Zeus and Talos wakes. As often as you like ---- */
{
  const A=FORGE.ANVIL,P=FORGE.PIVOT,v=new T.Vector3,inv=FORGE.GIANT.clone().invert(),REST=-.42;
  let n=0,swing=0,hit=0,rise=0,bang=0,k=0,yaw=0,pit=0,hammer,cold,hot,zap,head,eyes; // swing: seconds since the hammer went up
  const turned=(a,b,s)=>a+(b-a)*s;
  w.forge={
    make(o){
      const floor=(x,z)=>o.b.floor(x,z),l=new T.Mesh(SMOKERS.geo(...FORGE.lava(floor)),SMOKERS.mLava);
      l.renderOrder=1;
      o.g.add(l);
      hammer=NOOKS.small(o.g,FORGE.hammer);
      hammer.position.set(...P);
      cold=NOOKS.small(o.g,FORGE.cold);
      hot=NOOKS.small(o.g,FORGE.zeus);
      zap=NOOKS.small(o.g,FORGE.strike);
      zap.position.set(...A);
      hot.castShadow=zap.castShadow=false;
      const g=new T.Group;
      g.matrixAutoUpdate=false;
      g.matrix.copy(FORGE.GIANT);
      o.g.add(g);
      head=new T.Group;
      head.position.set(...FORGE.NECK);
      head.rotation.order='YXZ';
      g.add(head);
      NOOKS.small(head,FORGE.head);
      eyes=NOOKS.small(head,FORGE.eyes);
      this.reset()
    },
    step(o,dt,t){
      hit=Math.max(0,hit-dt*1.6);
      bang=Math.max(0,bang-dt);
      let a=REST;
      if(swing>0){
        const was=swing;
        swing+=dt;
        a=swing<.9?REST-.36*ss(0,.9,swing):swing<1.06?(REST-.36)*(1-((swing-.9)/.16)**2):REST*ss(1.3,2.3,swing);
        if(was<1.06&&swing>=1.06){hit=1;SOUND.clang();if(++n==3)rise=.001}
        if(swing>2.3)swing=0
      }
      hammer.rotation.z=a;
      if(rise>0){
        const was=rise;
        rise+=dt;
        if(was<2.6&&rise>=2.6){bang=1.1;SOUND.thunder()}
        if(was<4&&rise>=4&&!NOOKS.gave('forge')){NOOKS.did('forge');SOUND.play('groan');say('Talos is awake, and he has something for you')}
        if(rise>6){rise=0;n=0}
      }
      const up=ss(.7,2.4,rise),gone=rise>2.6;
      hot.visible=!gone&&(rise>0||hit>.25);
      cold.visible=!hot.visible&&!gone;
      hot.position.set(A[0],A[1]+.2+up*2.6,A[2]);
      cold.position.set(A[0],A[1]+.13,A[2]);
      hot.rotation.set(0,up*rise*5,PI/2*(1-up));
      cold.rotation.z=PI/2;
      // it flickers, as lightning does
      zap.visible=bang>.8||bang>.45&&bang<.62;
      const on=NOOKS.gave('forge');
      k+=((on?1:0)-k)*(1-Math.exp(-dt*.7));
      eyes.visible=on;
      // he looks at you, as far as a stiff neck lets him
      o.g.worldToLocal(v.copy(cam.position)).applyMatrix4(inv).sub(head.position);
      const s=1-Math.exp(-dt*1.6),far=v.length()>34;
      yaw=turned(yaw,far?0:Math.max(-1.1,Math.min(1.1,Math.atan2(v.x,v.z))),s);
      pit=turned(pit,far?.05:Math.max(-.5,Math.min(.45,-Math.atan2(v.y-.7,Math.hypot(v.x,v.z)))),s);
      head.rotation.set(turned(.52,pit,k),yaw*k,turned(.2,0,k));
      for(const l of o.lamps){
        const mine=l.x==A[0]&&l.z==A[2];
        l.k=l.on*(mine?.18+n*.2+hit*1.6+up*(gone?0:1)+(zap.visible?5:0):(.86+.14*Math.sin(t*3.1+l.x)*Math.sin(t*1.7+l.z))*(1+hit*.4))
      }
    },
    spot:()=>v.set(A[0]+1.1,A[1]+.1,A[2]),reach:4.6,
    label:()=>swing||rise?'':n?'Strike again':'Strike the bolt',
    act(){swing=.001;SOUND.play('groan')},
    reset(){n=swing=hit=rise=bang=0;k=NOOKS.gave('forge')?1:0;yaw=pit=0}
  }
}
w.spare=[mRays,mNorth];
return w
})();
