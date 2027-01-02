/* Fathom City: all sound, made in code. No audio files. One global: SOUND.
   SOUND.start()          call on the first tap or key press (browsers only allow sound after one).
   SOUND.toggle(on)       on or off. Remembers the choice in 'fathom-sound', as the game's first sound file did.
   SOUND.update(dt,s)     every frame. s: {on, out, depth, speed, day, region, ring, cave, lair, wreck, buoy, dry, rise, ride}  ride: 0 to 1, how hard the hand scooter pulls
   SOUND.play(name)       place, note, grab, stored, build, remove, splash, low, map, tap, hatch, comm,
                          alarm, gate, gateup, burst, groan, drip, horn, ding, lower, plunge (out into the sea), drain (in from the sea), rung, land, weld, switch, powerdown, powerup
   SOUND.near({air, spin, dig, sub})  0 to 1 each: how close a pump, a turbine, a mine and your submarine's engine are. pass, drop, side: a sub going by (wake.js). dull: heard through a wall
             leak, rail (a train passing; run: its speed), lift, crane, the same way
             heat: a running heater
   SOUND.tide(n,k,at,dull,go)  a stroke of the water filter outside, or 'rinse' (water.js)
   SOUND.duck(on)         turns the sea and music down while the base computer speaks
   For the survival rules: play cold, warm, dusk, grump and bump (a shark), trap, faint, mybag, bandage, pony (a spare air tank)
   It also answers every call of the first sound file: tick hide bubble breath pick store place door found warn whale clicks tone.
   SOUND.mix('music' or 'fx',{on,v})  the player's switch and volume (0 to 1.5) for each, remembered per device
   Volumes: SOUND.level({music, sea, fx}) each 0..1. */
const SOUND=(()=>{
const cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
let A=null,N={},on=true,ex={},clock=null,cruise=0,vol={music:.75,sea:.7,fx:1.15};
const now=()=>clock??A.currentTime,to=(p,v,t=.3)=>p.setTargetAtTime(v,now(),t);
const gain=(v,out)=>{
  const g=A.createGain();
  g.gain.value=v;
  out&&g.connect(out);
  return g
},filt=(t,f,q,out)=>{
  const b=A.createBiquadFilter();
  b.type=t;
  b.frequency.value=f;
  b.Q.value=q;
  out&&b.connect(out);
  return b
};
const noiseB=(sec,kind)=>{
  const n=A.sampleRate*sec|0,b=A.createBuffer(2,n,A.sampleRate);
  for(let c=0;c<2;c++){
    const d=b.getChannelData(c);
    let l=0,p0=0,p1=0,p2=0;
    for(let i=0;i<n;i++){
      const w=Math.random()*2-1;
      if(kind=='brown'){l=(l+.02*w)/1.02;d[i]=l*3.4}else if(kind=='pink'){p0=.99765*p0+w*.099046;p1=.963*p1+w*.2965164;p2=.57*p2+w*1.0526913;d[i]=(p0+p1+p2+w*.1848)*.19}else d[i]=w
    }
    const f=A.sampleRate*.4|0;
    for(let i=0;i<f;i++){const t=i/f;d[i]=d[i]*Math.sqrt(t)+d[n-f+i]*Math.sqrt(1-t)}
  }
  b.loopLen=(n-(A.sampleRate*.4|0))/A.sampleRate;
  return b
};
const loop=(b,out,rate=1)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=b.loopLen;s.playbackRate.value=rate;s.connect(out);s.start(0,Math.random()*b.loopLen);return s};
const osc=(type,f,out,t0,t1)=>{const o=A.createOscillator();o.type=type;o.frequency.value=f;o.connect(out);o.start(t0);t1&&o.stop(t1);return o};
const env=(g,t,a,v,h,r)=>{
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(v,t+a);
  g.gain.setValueAtTime(v,t+a+h);
  g.gain.exponentialRampToValueAtTime(.0001,t+a+h+r);
  g.gain.setValueAtTime(0,t+a+h+r+.01)
};
const pan=(v,out)=>{if(!A.createStereoPanner)return out;const p=A.createStereoPanner();p.pan.value=cl(v,-1,1);p.connect(out);return p};
function make(ctx){A=ctx;
const lim=A.createDynamicsCompressor();
lim.threshold.value=-14;
lim.ratio.value=6;
lim.attack.value=.006;
lim.release.value=.25;
{const hp=filt('highpass',48,.6,A.destination);lim.connect(hp)}
;
N.master=gain(0,lim);
  // a big soft room for whales, bells and music
  const L=A.sampleRate*4.5|0,ir=A.createBuffer(2,L,A.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const t=i/L;lp+=((Math.random()*2-1)-lp)*mix(.55,.06,Math.sqrt(t));d[i]=lp*Math.pow(1-t,2.6)*Math.min(1,i/900)}}
  N.rev=A.createConvolver();
  N.rev.buffer=ir;
  N.revOut=gain(.9,N.master);
  N.rev.connect(N.revOut);
  N.music=gain(vol.music,N.master);N.sea=gain(vol.sea,N.master);N.fx=gain(vol.fx,N.master);N.music.connect(gain(1.07,N.rev));tape();N.wet=gain(wet(),N.rev); // the echoes follow the volumes too

  const br=N.br=noiseB(7,'brown'),pk=N.pk=noiseB(6,'pink');N.wh=noiseB(3,'white');
  // under water: a low rolling hush, a deep drone, and tiny reef crackles
  N.under=gain(0,N.sea);
  N.uf=filt('lowpass',260,.4,filt('highpass',95,.4,N.under));
  loop(br,N.uf);
  const u2=filt('bandpass',420,.5,gain(.42,N.under));
  N.usw=gain(1,u2);
  loop(pk,N.usw,.6);
  osc('sine',.07,gain(.35,N.usw.gain),0);
  N.drone=gain(0,N.under);
  osc('sine',43,N.drone,0);
  osc('sine',43.35,N.drone,0);
  osc('sine',64.6,gain(.35,N.drone),0);
  // above water: two sets of waves breathing out of step, and wind
  N.over=gain(0,N.sea);
  for(const[f,q,r,s,v]of[[520,.5,.9,.093,.75],[1100,.4,1.05,.131,.42]]){const g=gain(.5,gain(v,N.over)),b=filt('lowpass',f*2,.3,g);filt;loop(pk,b,r);osc('sine',s,gain(.42,g.gain),0)}
  const wf=filt('bandpass',430,.9,gain(.16,N.over));
  loop(pk,wf,.8);
  osc('sine',.05,gain(190,wf.frequency),0);
  // moving: water past the ears
  N.rush=gain(0,N.fx);N.rf=filt('bandpass',500,.6,N.rush);loop(pk,N.rf,1.1);
  // the hand scooter, for long rides: a soft electric hum in tune with itself, and the slow gurgle of its propeller. No buzz and no whine
  N.ride=gain(0,N.fx);
  {
    const soft=filt('lowpass',620,.4,N.ride),wash=gain(.5,N.ride);
    N.rideO=[[1,.42,'sine'],[1.004,.2,'sine'],[2,.3,'triangle'],[3,.07,'sine']].map(([m,v,t])=>[osc(t,98*m,gain(v,soft),0),m]);
    N.rideF=filt('lowpass',340,.5,wash);
    loop(pk,N.rideF,.7);
    N.rideB=osc('sine',4.5,gain(.22,wash.gain),0);
    osc('sine',.11,gain(60,soft.frequency),0) // it drifts a little, so it never stands still
  }
  // the ring's one long note, with slow beats in it
  N.ring=gain(0,N.sea);N.ring.connect(gain(.6,N.rev));N.rs=[[110,.4],[110.45,.4],[165.2,.26],[220.7,.24],[329.4,.13]].map(([f,v])=>osc('sine',f,gain(v,N.ring),0));
  // dry inside a base: soft air and a faint hum
  N.dry=gain(0,N.sea);loop(br,filt('lowpass',700,.2,gain(.35,N.dry)),1.4);osc('sine',120,gain(.02,N.dry),0);
  // the waterfall in the Lantern Deep: one long low rush, no hiss
  N.fall=gain(0,N.fx);N.fallF=filt('lowpass',420,.3,N.fall);loop(br,N.fallF,1.3);loop(pk,filt('lowpass',900,.3,gain(.16,N.fallF)),.8);
  // the cutting beam
  N.cut=gain(0,N.fx);loop(noiseB(2,'white'),filt('bandpass',2100,5,gain(.5,N.cut)));osc('sawtooth',138,gain(.12,filt('lowpass',900,2,N.cut)),0);
  // machines close by: a pump that breathes, blades turning in the current, a drill in the rock, a submarine's engine
  const mach=(n,b)=>{N[n]=gain(0,N.fx);b(N[n+'F']=filt('lowpass',2400,.3,N[n]))};
  mach('air',o=>{osc('sine',98,gain(.3,o),0);osc('sine',196.6,gain(.1,o),0);const g=gain(.35,o);loop(pk,filt('bandpass',900,.8,g),.9);osc('sine',.42,gain(.3,g.gain),0)});
  // clean water running up through sand (js/game/water.js)
  mach('flow',o=>{const g=gain(.4,o);loop(pk,filt('bandpass',520,1.1,g),.8);osc('sine',.31,gain(.2,g.gain),0);osc('sine',73.4,gain(.16,o),0);osc('sine',110.2,gain(.06,o),0)});
  mach('spin',o=>{const g=gain(.45,o);loop(br,filt('bandpass',210,.8,g),1.2);osc('sine',.85,gain(.38,g.gain),0);osc('sine',61,gain(.12,o),0)});
  mach('dig',o=>{const g=gain(.3,o);loop(br,filt('bandpass',330,1.4,g),1.7);osc('square',5.5,gain(.26,g.gain),0);osc('sawtooth',52,gain(.13,filt('lowpass',260,1,o)),0)});
  // a heater: a low, even hum with warm air going slowly up and down in it
  mach('heat',o=>{
    osc('sine',82.4,gain(.34,o),0);
    osc('sine',123.6,gain(.12,o),0);
    osc('triangle',165.2,gain(.04,o),0);
    const g=gain(.3,o);
    loop(br,filt('bandpass',260,.6,g),1.1);
    osc('sine',.19,gain(.14,g.gain),0)
  });
  // water spraying in through a wall, a train on its beam, the lift, the crane over the dock
  mach('leak',o=>{const g=gain(.5,o);loop(N.wh,filt('bandpass',1900,.5,gain(.16,g)));loop(pk,filt('bandpass',620,.8,g),1.2);osc('sine',3.1,gain(.1,g.gain),0)});
  mach('rail',o=>{const g=gain(.5,o);loop(br,filt('bandpass',170,.9,g),1.5);N.r1=osc('triangle',150,gain(.12,o),0);N.r2=osc('sine',303,gain(.07,o),0);osc('sine',6.3,gain(.16,g.gain),0)});
  mach('lift',o=>{osc('sine',118,gain(.4,o),0);osc('triangle',236.8,gain(.14,o),0);const g=gain(.2,o);loop(br,filt('bandpass',420,1,g),1.3);osc('sine',7,gain(.09,g.gain),0)});
  mach('crane',o=>{osc('triangle',88,gain(.34,o),0);osc('sine',177,gain(.12,o),0);const g=gain(.25,o);loop(pk,filt('bandpass',700,2,g),.7);osc('square',3.4,gain(.12,g.gain),0)});
  // a storm: a long low roar that comes and goes with the push of the water, and rain on the surface far above
  mach('storm',o=>{
    N.stormS=gain(.6,o);
    loop(br,filt('lowpass',230,.5,N.stormS),.8);
    loop(pk,filt('bandpass',340,.6,gain(.3,N.stormS)),.5);
    N.stormR=gain(.05,o);
    loop(N.wh,filt('bandpass',3300,.4,N.stormR))
  });
  // a submarine going past: rushing water and its engine, both a little higher while it comes and lower once it is by
  N.passAt=A.createStereoPanner?A.createStereoPanner():gain(1);
  N.passAt.connect(N.fx);
  N.pass=gain(0,N.passAt);
  N.passF=filt('lowpass',2400,.3,N.pass);
  N.pw=filt('bandpass',420,.7,gain(1,N.passF));
  loop(pk,N.pw,1.1);
  N.p1=osc('triangle',86,gain(.2,N.passF),0);
  N.p2=osc('sine',173,gain(.12,N.passF),0);
  mach('sub',o=>{
    N.s1=osc('sawtooth',31,gain(.3,filt('lowpass',240,1,o)),0);
    N.s2=osc('sine',62.4,gain(.4,o),0);
    N.s3=osc('triangle',124,gain(.12,o),0);
    N.sw=gain(0,o);
    loop(pk,filt('bandpass',520,.5,N.sw),.8)
  });
  T0={mus:now()+1.5,crack:0,whale:now()+rnd(25,50),gull:now()+3,bell:now()+2,drip:now()+1,creak:now()+4,bub:0,rel:now()+3}}
let T0={};
// the wire all music runs through. A new one for each song, so the song before it can fade out at once
function tape(){
  const old=N.fade,g=N.fade=gain(1,N.music);
  N.mus=filt('lowpass',N.mus?N.mus.frequency.value:2600,.3,g);
  if(!old)return;
  to(old.gain,0,.35);
  setTimeout(()=>old.disconnect(),4000)
}
/* ---------- small sounds ---------- */
const bub=(t,f,v,p,out=N.fx)=>{
  const g=gain(0,pan(p,out)),o=osc('sine',f,g,t,t+.12);
  o.frequency.setValueAtTime(f,t);
  o.frequency.exponentialRampToValueAtTime(f*rnd(1.5,2.3),t+.07);
  env(g,t,.005,v,.01,.07)
};
const breath=t=>{for(let i=0;i<16;i++)bub(t+i*.055+rnd(0,.05),rnd(190,620),rnd(.05,.11)*(1-i/22),rnd(-.4,.4));puff(t,.9,420,.05)};
const puff=(t,len,f,v,out=N.fx,f2=f)=>{
  const g=gain(0,out),b=filt('bandpass',f,.7,g),s=A.createBufferSource();
  s.buffer=N.pk;
  s.loop=true;
  b.frequency.setValueAtTime(f,t);
  b.frequency.exponentialRampToValueAtTime(f2,t+len);
  s.connect(b);
  s.start(t,Math.random()*4);
  s.stop(t+len+.1);
  env(g,t,len*.25,v,len*.1,len*.6)
};
const bell=(t,f,v,out,p=[[1,1,1],[2.01,.5,.7],[2.76,.35,.5],[5.4,.16,.25],[8.9,.07,.12]],len=2.4)=>{
  for(const[r,a,l]of p){const g=gain(0,out);osc('sine',f*r,g,t,t+len*l+.2);env(g,t,.004,v*a,.01,len*l)}
};
const soft=(t,f,v,len,out)=>{const g=gain(0,out),g2=gain(.35,g);osc('triangle',f,g2,t,t+len+1);const o=osc('sine',f*2.002,gain(.16,g),t,t+len*.6);osc('sine',f,g,t,t+len+1);env(g,t,.012,v,.04,len)};
// A whale calls out once: one long, low cry. k: how loud, at: left to right, close: 0 far to 1 near.
// Each is [pitch at the start, the middle and the end, seconds]. The higher voices on top let small speakers play it too.
const WCALL=[[120,185,130,4],[105,150,96,4.4],[135,290,330,3.4],[190,265,175,3.8]];
let wlast=-1;
const whale=(t,k=1,at=rnd(-.8,.8),close=0)=>{
  let i=Math.random()*WCALL.length|0;
  if(i==wlast)i=(i+1)%WCALL.length;
  wlast=i;
  const[f0,f1,f2,l0]=WCALL[i],low=rnd(.88,1.06),l=l0*rnd(.95,1.15);
  const p=pan(at,N.wet),near=close>0?filt('lowpass',mix(400,1300,close),.3,gain(.5*close,pan(at,N.fx))):null;
  const g=gain(0,p),b=filt('lowpass',mix(700,1700,close),.8,g);
  if(near)g.connect(near);
  for(const[h,a,kind]of[[1,1,'sine'],[2,.34,'triangle'],[3,.16,'sine'],[4.02,.07,'sine']]){
    const o=osc(kind,f0*low*h,gain(a,b),t,t+l+.3);
    o.frequency.setValueAtTime(f0*low*h,t);
    o.frequency.exponentialRampToValueAtTime(f1*low*h,t+l*.5);
    o.frequency.exponentialRampToValueAtTime(f2*low*h,t+l);
    osc('sine',4.4,gain(f0*h*.01,o.frequency),t,t+l+.3)
  }
  env(g,t,l*.28,.2*k,l*.22,l*.45)
};
// A grouper that has had enough: two low thumps, felt more than heard. The higher voice lets small speakers play it
const grunt=(t,k=1,at=0)=>{
  const p=pan(at,N.fx);
  for(const[d,v]of[[0,1],[.2,.7]]){
    const g=gain(0,p);
    for(const[h,a]of[[1,1],[2,.45],[3.1,.16]]){
      const o=osc('sine',88*h,gain(a,g),t+d,t+d+.4);
      o.frequency.setValueAtTime(88*h,t+d);
      o.frequency.exponentialRampToValueAtTime(52*h,t+d+.24)
    }
    env(g,t+d,.012,.34*k*v,.04,.24)
  }
};
// Killer whales talk: short squealing calls that jump up or slide down, with an answer or two. k: how loud, at: left to right
const OCALL=[[620,1150,900,.7],[980,720,1420,.55],[540,560,1250,.9],[1300,860,620,.6]];
const orca=(t,k=1,at=0)=>{
  let x=t;
  for(let i=0,n=2+(Math.random()*2|0);i<n;i++){
    const[f0,f1,f2,l0]=pick(OCALL),low=rnd(.85,1.1),l=l0*rnd(.9,1.3),v=(i?.55:1)*.075*k,p=pan(Math.max(-1,Math.min(1,at+rnd(-.3,.3)*(i?1:0))),N.wet);
    const g=gain(0,p),b=filt('bandpass',1500,.6,g);
    for(const[h,a,kind]of[[1,1,'sawtooth'],[2.01,.4,'triangle'],[3.02,.2,'sine']]){
      const o=osc(kind,f0*low*h,gain(a,b),x,x+l+.2);
      o.frequency.setValueAtTime(f0*low*h,x);
      o.frequency.exponentialRampToValueAtTime(f1*low*h,x+l*.45);
      o.frequency.exponentialRampToValueAtTime(f2*low*h,x+l)
    }
    env(g,x,.05,v,l*.5,l*.45);
    x+=l+rnd(.15,.7)
  }
};
// a killer whale breathes out at the surface, and falls back into the sea
const blow=(t,k=1)=>{puff(t,.5,1500,.2*k,N.fx,700);puff(t+.5,.55,900,.05*k,N.fx,1500)};
const crash=(t,k=1)=>{puff(t,1.1,420,.6*k,N.fx,140);puff(t+.04,1.5,1900,.24*k,N.fx,800);for(let i=0;i<14;i++)bub(t+.15+rnd(0,.9),rnd(200,700),.035*k,rnd(-.7,.7))};
// A sea lion says hello: three hoarse barks, muffled by the water
const bark=(t,k=1,at=0)=>{
  const p=pan(at,N.fx);
  for(let i=0;i<3;i++){
    const x=t+i*rnd(.27,.33),g=gain(0,p),b=filt('bandpass',620,1.4,g),o=osc('sawtooth',210,b,x,x+.3),f=rnd(.92,1.08);
    o.frequency.setValueAtTime(190*f,x);
    o.frequency.linearRampToValueAtTime(265*f,x+.06);
    o.frequency.linearRampToValueAtTime(170*f,x+.22);
    b.frequency.setValueAtTime(480,x);
    b.frequency.linearRampToValueAtTime(880,x+.07);
    b.frequency.linearRampToValueAtTime(420,x+.22);
    env(g,x,.02,.2*k,.06,.13)
  }
};
const gull=t=>{
  const p=pan(rnd(-.9,.9),N.over),v=rnd(.02,.045),n=2+Math.random()*4|0,f0=rnd(1050,1450);
  for(let i=0;i<n;i++){
    const x=t+i*rnd(.26,.34),g=gain(0,p),b=filt('bandpass',f0*1.6,1.1,g);
    const o=osc('sawtooth',f0,b,x,x+.32);
    o.frequency.setValueAtTime(f0*.8,x);
    o.frequency.linearRampToValueAtTime(f0*1.22,x+.06);
    o.frequency.exponentialRampToValueAtTime(f0*.72,x+.25);
    env(g,x,.025,v*(1-i*.12),.06,.16)
  }
};
const creak=t=>{
  const g=gain(0,N.wet),b=filt('bandpass',rnd(240,420),7,g),o=osc('sawtooth',30,b,t,t+1.8);
  o.frequency.setValueAtTime(rnd(26,38),t);
  o.frequency.linearRampToValueAtTime(rnd(44,70),t+1.1);
  o.frequency.linearRampToValueAtTime(24,t+1.7);
  env(g,t,.5,.16,.3,.8)
};
/* ---------- music ---------- slow, made up as it goes. Each region has its own chords and scale. */
const nt=m=>440*Math.pow(2,(m-69)/12),MODE={
 home:{ch:[[38,57,62,65,72],[34,58,62,65,69],[41,57,60,64,67],[36,55,60,62,67]],sc:[62,65,67,69,72,74,77]},
 sands:{ch:[[43,59,62,66,69],[40,55,59,62,66],[36,55,59,64,66],[38,57,62,64,69]],sc:[62,64,67,69,71,74,76]},
 kelp:{ch:[[40,55,59,62,66],[36,55,59,64,67],[45,57,60,64,67],[43,55,59,62,69]],sc:[59,62,64,67,69,71,74]},
 meadow:{ch:[[41,57,60,64,67],[43,59,62,64,69],[45,60,64,67,71],[36,55,60,64,69]],sc:[60,64,67,69,72,74,76]},
 ember:{ch:[[38,57,60,65,69],[39,58,62,65,70],[36,55,58,63,67],[34,53,58,62,65]],sc:[58,60,62,65,67,70,72]},
 deep:{ch:[[33,52,57,60,64],[32,51,56,59,63],[29,53,57,60,64],[28,52,55,59,66]],sc:[57,59,60,64,66,69,71]},
 mesa:{ch:[[45,57,61,64,68],[42,57,61,64,69],[38,57,61,66,69],[40,56,59,64,66]],sc:[61,64,66,68,69,73,76]},
 top:{ch:[[43,59,62,67,71],[36,60,64,67,71],[38,57,62,66,69],[40,59,62,67,71]],sc:[67,69,71,74,76,79,81]}};
let bar=0,mel=3;
const pad=(t,m,v,len)=>{
  const f=nt(m),g=gain(0,pan(rnd(-.5,.5),N.mus)),b=filt('lowpass',mix(800,1700,Math.random()),.4,g);
  for(const d of[-.0022,.0024])osc('sawtooth',f*(1+d),gain(.16,b),t,t+len+4);
  osc('sine',f,gain(.5,b),t,t+len+4);
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(v,t+len*.42);
  g.gain.linearRampToValueAtTime(v*.7,t+len*.75);
  g.gain.linearRampToValueAtTime(0,t+len+3.6)
};
function phrase(t,M,day){const c=M.ch[bar++%4],len=9;pad(t,c[0],.07,len);if(c[0]<42)pad(t,c[0]+12,.05,len);c.slice(1).forEach((m,i)=>pad(t+i*.35,m,.075,len));
  if(bar%9>1){
    const n=(day>.4?2:1)+(Math.random()*3|0);
    let x=t+rnd(.4,2.2);
    for(let i=0;i<n;i++){
      mel=cl(mel+pick([-2,-1,-1,1,1,2]),0,M.sc.length-1);
      const m=M.sc[mel];
      soft(x,nt(m+(day<.4&&Math.random()<.4?-12:0)),rnd(.075,.12),2.6,N.mus);
      if(Math.random()<.3)soft(x+.22,nt(m+12),.04,1.8,N.mus);
      x+=pick([.75,1.5,1.5,2.25])
    }
  }
  // now and then a small tune of four notes, and its answer a little lower
  if(bar%5==3){
    const S=M.sc,a=2+Math.random()*(S.length-4)|0,k=pick([[0,1,2,1],[2,1,0,1],[0,2,1,0]]);
    for(const[at,dn]of[[3.2,0],[6.4,1]])k.forEach((d,i)=>{
      const m=S[cl(a+d-dn,0,S.length-1)];
      soft(t+at+i*.62+rnd(0,.03),nt(m),.1-i*.01,2.8,N.mus);
      if(!i)soft(t+at,nt(m-12),.05,3.2,N.mus)
    })
  }
  // and at times a slow run up or down the chord in the left hand, with one high note over it
  if(bar%7==5){
    const up=Math.random()<.6,a=c.slice(1);
    if(!up)a.reverse();
    a.forEach((m,i)=>soft(t+.6+i*.5+rnd(0,.03),nt(m),.085-i*.008,2.8,N.mus));
    soft(t+.6+a.length*.5+.25,nt(a[a.length-1]+12),.06,3.4,N.mus);
    if(Math.random()<.5)a.slice(0,3).forEach((m,i)=>soft(t+5.4+i*.5,nt(m+12),.05-i*.006,3,N.mus))
  }
  return len}
/* ---------- written songs ---------- a few bars at a time. chords: low note first. tune: for each bar, [beat, note] pairs.
   Every third time round the tune rests, and the time after that it is doubled an octave up. */
// a chord that opens and closes like a jellyfish: it takes its time to swell, and longer to go
const bloom=(t,m,v,len,top)=>{
  const f=nt(m),g=gain(0,pan(rnd(-.7,.7),N.mus)),b=filt('lowpass',240,.4,g);
  for(const d of[-.0045,.0045])osc('sawtooth',f*(1+d),gain(.15,b),t,t+len+.2);
  osc('triangle',f,gain(.38,b),t,t+len+.2);
  b.frequency.setValueAtTime(240,t);
  b.frequency.linearRampToValueAtTime(top,t+len*.26);
  b.frequency.exponentialRampToValueAtTime(230,t+len);
  env(g,t,len*.26,v,len*.05,len*.68)
};
// a far voice that slides up into its note and shakes slowly
const lone=(t,m,v,len)=>{
  const f=nt(m),end=t+len+.3,g=gain(0,N.mus),b=filt('lowpass',900,.5,g);
  for(const[h,a]of[[1,.75],[2,.22],[3,.08],[.5,.26]]){
    const o=osc(h==1?'triangle':'sine',f*h,gain(a,b),t,end),d=gain(0,o.frequency);
    o.frequency.setValueAtTime(f*h*.944,t);
    o.frequency.exponentialRampToValueAtTime(f*h,t+len*.22);
    osc('sine',4.2,d,t,end);
    d.gain.setValueAtTime(0,t+len*.3);
    d.gain.linearRampToValueAtTime(f*h*.005,t+len*.6)
  }
  env(g,t,len*.35,v,len*.15,len*.5)
};
// something struck. parts: [times the pitch, loudness, seconds to fade, seconds to rise]
const strike=(t,f,v,out,parts)=>{
  for(const[r,a,d,up=.002]of parts){
    const g=gain(0,out);
    osc('sine',f*r,g,t,t+d*1.6+.1);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(v*a,t+up);
    g.gain.setTargetAtTime(0,t+up,d/4.2)
  }
};
// a vibraphone: metal bars that ring for long, with fans turning under them
const vibe=(t,m,v,at)=>{
  const out=gain(.51,pan(at,N.mus));
  osc('sine',3.1,gain(.22,out.gain),t,t+8.2);
  strike(t,nt(m),v,out,[[1,1,5,.006],[1.0016,.28,4.4,.008],[2,.14,2.6,.012],[3.99,.17,1.3,.004]])
};
const pluck=(t,m,v,at)=>strike(t,nt(m),v,pan(at,N.mus),[[1,1,.5,.004],[2,.2,.3],[3.98,.18,.16]]);
// a low note that is held, and a soft drum like a heartbeat
const low=(t,m,v,len)=>{
  const g=gain(0,N.mus),f=nt(m);
  osc('sine',f,g,t,t+len+.1);
  osc('triangle',f*2,gain(.22,g),t,t+len+.1);
  env(g,t,.09,v,len*.35,len*.6)
};
const heart=(t,v)=>{
  const g=gain(0,N.mus),o=osc('sine',62,g,t,t+.4);
  o.frequency.setValueAtTime(105,t);
  o.frequency.exponentialRampToValueAtTime(56,t+.07);
  env(g,t,.006,v,.03,.26)
};
// a wooden bar, short and round
const wood=(t,m,v,len=.45)=>{
  const f=nt(m),g=gain(0,N.mus),h=gain(0,N.mus);
  osc('sine',f,g,t,t+len+.1);
  osc('triangle',f,gain(.3,g),t,t+len+.1);
  osc('sine',f*3.98,h,t,t+.16);
  env(g,t,.004,v,.015,len);
  env(h,t,.002,v*.3,.004,.09)
};
// and a whistle that jumps up to its note, for the leaps
const whoop=(t,m,v)=>{
  const f=nt(m),g=gain(0,pan(rnd(-.4,.4),N.mus)),o=osc('sine',f,g,t,t+.5);
  o.frequency.setValueAtTime(f*.72,t);
  o.frequency.exponentialRampToValueAtTime(f,t+.08);
  o.frequency.setValueAtTime(f,t+.2);
  o.frequency.exponentialRampToValueAtTime(f*.9,t+.42);
  env(g,t,.03,v,.12,.24)
};
/* A song can also have lead(t,note,v), what its tune is played on, and alt(bar,chord), what is heard while the tune rests */
const SONGS={
 /* for the jellyfish, and the calm brother of the music in the promo video: a vibraphone over long tones that never quite stop.
    It plays its own tune in bar(), so `tune` is empty. Bars of three seconds. how: 0 only the long tones, 1 to 3 more and more beat.
    calls: far voices that answer each other, [bar, note, bars long, loudness] */
 jelly:{beat:.75,n:4,tune:Array(24).fill([]),
  ch:[[38,54,57,61,64],[38,54,57,61,64],[38,54,57,61,64],[38,52,56,59,64],[38,54,57,61,64],[35,50,54,57,61],[43,50,54,57,59],[45,52,54,59,61],
   [38,54,57,61,64],[42,52,54,57,61],[43,50,54,57,59],[45,52,54,59,61],[45,52,54,59,61],[38,54,57,61,64],[35,50,54,57,61],[43,50,54,57,59],
   [45,52,54,59,61],[43,50,54,57,59],[42,52,54,57,61],[35,50,54,57,61],[38,52,56,59,64],[38,54,57,61,64],[43,50,54,57,59],[45,52,54,59,61]],
  how:[0,0,0,0,1,1,1,1,2,2,2,1,2,3,3,3,3,3,3,2,0,1,0,0],
  vib:[[],[[2,64]],[],[[0,59],[2,64]],[],[[2,57],[3,61]],[[0,66],[1.5,64],[2.5,59]],[[0,64],[2.5,59]],
   [[0,57],[.5,61],[1,64],[2,69],[3,66]],[[0,69],[1,66],[1.5,64],[2.5,61]],[[0,66],[1,62],[1.5,59],[2.5,62]],[[0,61],[2,59]],[[0,59],[1,61],[2,64],[3,66]],
   [[0,57],[1,61],[2,64]],[[0,69],[1.5,66],[2.5,64]],[[0,66],[1.5,62],[2.5,59]],[[0,71],[2,64],[3,66]],[[0,71],[1.5,69],[2.5,66]],[[0,69],[1.5,64],[2.5,61]],
   [[0,66],[2,61]],[[0,56],[2,59]],[[0,61],[3,64]],[[0,62],[2,59]],[[0,61],[2,64]]],
  calls:[[0,57,2.3,.085],[1.4,64,2,.05],[2,66,2.4,.05],[3.5,61,2.5,.045],[5.5,66,2.4,.036],[8,69,2.5,.036],[10,66,2.6,.036],[12,64,1.8,.045],
   [13,69,2.6,.045],[15,71,2.6,.045],[17,66,2.6,.045],[19.5,68,1.4,.06],[21,64,2,.045],[22.5,59,1.6,.05]],
  bar(t,b,c){
    const S=SONGS.jelly,i=S.ch.indexOf(c),be=S.how[i],big=be>2,L=S.n*b,root=c[0]+(c[0]<36?12:0);
    for(const[a,m,len,v]of S.calls)if((a|0)==i){
      lone(t+(a-i)*L,m,v,L*len);
      if(i>1)lone(t+(a-i)*L+.35,m-12,v*.5,L*len*.9)
    }
    if(!i)return; // the first voice is alone
    // each chord lasts nearly two bars, so there is always one fading under the next
    c.slice(1).forEach((m,k)=>bloom(t+k*.12,m,(i<2?.026:big?.066:.046)*(k>2?.8:1),L*1.8,i<2?800:big?1700:1500));
    if(i>2)bloom(t+L*.45,c[1]+(c[1]<53?12:0),.03,L*1.7,1200);
    if(be>1)bloom(t+.3,c[3]+12,big?.034:.018,L*1.5,1900);
    if(i>1)low(t,root,big?.055:be?.045:.041,L*.92);
    S.vib[i].forEach(([q,m],k)=>{
      const v=(i<3?.1:big?.185:be?.15:.125)*(k?.9:1);
      vibe(t+q*b,m,v,-.1);
      if(big&&!k)vibe(t+q*b+.02,m-12,v*.45,.25)
    });
    if(!be)return;
    [0,2,1,3,2,1,3,2].forEach((k,n)=>{if(be>1||n%2==0||n==3)pluck(t+n*b/2,c[k+1],[0,.022,.03,.043][be]*(n%3?.85:1.3),n%2?.5:-.5)});
    if(be>1){low(t+1.5*b,c[0]+(c[0]<41?12:0),.026,b*.9);low(t+3*b,root,.034,b*.9)}
    for(const q of[[],[0,2],[0,1.5,3],[0,1,2,3]][be])heart(t+q*b,[0,.038,.06,.11][be]*(q?.75:1))
  }},
 // written to the sea lions and dolphins: a cheeky call, a leap for an answer, and a barrel roll while the tune rests
 leap:{beat:.15,n:12,len:.5,
  ch:[[43,50,59,62,67],[43,50,59,62,67],[48,43,60,64,67],[49,43,58,61,64],[50,43,59,62,67],[40,47,56,62,64],[45,40,55,61,64],[50,45,54,60,66],
   [43,50,59,62,67],[47,42,57,63,66],[48,43,60,64,67],[48,43,57,63,67],[50,43,59,62,67],[40,47,56,62,64],[45,40,55,61,64],[50,45,54,60,66]],
  tune:[[[0,67],[2,69],[3,71],[5,74],[8,71]],[[2,79],[3,83],[5,86],[9,83]],[[0,76],[2,74],[3,72],[5,76],[8,79]],[[2,76],[3,79],[5,82],[6,85],[9,82]],
   [[0,83],[3,79],[5,74],[6,79]],[[2,80],[3,83],[5,76],[8,74]],[[0,73],[2,76],[3,79],[5,78],[6,76],[9,73]],[[0,74],[3,72],[5,69],[6,66]],
   [[0,67],[2,69],[3,71],[5,74],[8,71]],[[2,75],[3,78],[5,81],[9,78]],[[0,79],[2,76],[3,72],[5,76],[6,79],[8,84]],[[0,84],[3,81],[5,75],[6,79]],
   [[0,83],[2,81],[3,79],[5,74],[8,71]],[[0,68],[2,71],[3,74],[5,76],[6,80],[9,83]],[[0,81],[3,79],[5,76],[6,73],[8,69]],[[0,72],[2,74],[3,78],[6,84],[9,86]]],
  alt:(i,c)=>i%2?[[0,c[2]+12],[1,c[3]+12],[2,c[4]+12],[3,c[2]+24],[6,c[4]+12],[9,c[3]+12]]:[[0,c[2]],[2,c[2]],[6,c[4]],[8,c[4]]],
  lead(t,m,v){wood(t,m,v*.85,.5);soft(t,nt(m),v*.22,.4,N.mus);if(m>82)whoop(t,m,v*.28)},
  bar(t,b,c){
    for(const[q,k]of[[0,0],[6,1]]){soft(t+q*b,nt(c[k]),.08,.42,N.mus);wood(t+q*b,c[k]+12,.03,.2)}
    for(const[q,v]of[[3,.034],[9,.034],[5,.012],[11,.015]])c.slice(2).forEach((m,i)=>wood(t+q*b+i*.004,m,v,q%3?.14:.24))
  }},
 // the mahi mahi in their loud colors: a sunny island bounce, with the low notes pushing ahead of the beat
 shirt:{beat:.2,n:8,len:.7,
  ch:[[41,48,57,60,65],[41,48,57,60,65],[46,41,58,62,65],[48,43,58,60,64],[41,48,57,60,65],[38,45,57,62,65],[43,50,58,62,67],[48,43,58,60,64],
   [41,48,57,60,65],[41,48,57,60,63],[46,41,58,62,65],[46,41,58,61,65],[48,41,57,60,65],[38,45,57,60,66],[43,48,58,62,64],[41,48,57,60,65]],
  tune:[[[0,69],[1,72],[3,77],[5,76],[6,72]],[[0,69],[1,72],[3,74],[4,72],[6,69]],[[0,70],[1,74],[3,77],[5,79],[6,77]],[[0,76],[2,72],[3,70],[5,67]],
   [[0,69],[1,72],[3,77],[5,79],[6,81]],[[0,81],[2,77],[3,74],[5,77]],[[0,79],[1,77],[3,74],[4,70],[6,74]],[[0,76],[3,79],[4,76],[6,72]],
   [[0,77],[1,77],[2,81],[4,77],[6,72]],[[0,75],[1,75],[2,81],[4,77],[6,75]],[[0,74],[1,77],[3,82],[5,81],[6,77]],[[0,73],[1,77],[3,82],[5,80],[6,77]],
   [[0,84],[2,81],[3,77],[5,72],[6,77]],[[0,78],[2,74],[3,72],[5,69]],[[0,70],[1,74],[2,79],[4,77],[6,76]],[[0,77],[3,72],[4,74],[5,76],[6,77]]],
  alt:(i,c)=>i%2?[[0,c[4]+12],[2,c[3]+12],[3,c[2]+12],[5,c[3]+12],[6,c[4]+12]]:[[0,c[2]+12],[3,c[2]+12],[6,c[3]+12]],
  lead(t,m,v){pluck(t,m,v*1.25,-.15);wood(t,m,v*.45,.3);soft(t+.006,nt(m-12),v*.3,.4,N.mus)},
  bar(t,b,c){
    for(const[q,k,v]of[[0,0,.08],[3,1,.06],[6,0,.068]])soft(t+q*b,nt(c[k]),v,.34,N.mus);
    for(const[q,v]of[[2,.03],[4,.018],[5,.026],[7,.032]])c.slice(2).forEach((m,i)=>pluck(t+q*b+i*.012,m,v,.4));
    heart(t,.065);
    heart(t+4*b,.045);
    for(const q of[2,6])wood(t+q*b,86,.012,.06)
  }},
 // the tuna, who are late for something: a cool walk that runs, a low riff that never sits down, and a big bright second half
 rush:{beat:.13,n:16,len:.6,
  ch:[[45,52,60,64,67],[38,45,60,66,69],[45,52,60,64,67],[38,45,60,66,69],[41,48,57,60,65],[43,50,59,62,67],[40,48,60,64,67],[40,47,56,62,64],
   [41,48,57,60,65],[43,50,59,62,67],[40,47,59,64,67],[45,52,60,64,67],[38,45,57,62,65],[43,50,59,62,67],[40,47,57,62,64],[40,47,56,62,64]],
  tune:[[[0,69],[3,72],[6,74],[8,76],[11,74],[14,72]],[[0,74],[3,72],[6,69],[10,66]],[[0,69],[3,72],[6,74],[8,76],[11,79],[14,81]],[[0,78],[4,76],[6,74],[10,72]],
   [[0,77],[3,76],[6,72],[8,69],[11,72]],[[0,74],[3,71],[6,67],[8,71],[11,74],[14,76]],[[0,79],[3,76],[6,72],[10,76]],[[0,76],[4,80],[8,83],[12,80]],
   [[0,81],[2,81],[6,84],[8,81],[12,77]],[[0,79],[2,79],[6,83],[8,79],[12,74]],[[0,76],[2,76],[6,79],[8,83],[12,79]],[[0,81],[6,76],[8,72],[10,69]],
   [[0,74],[2,77],[6,81],[8,79],[12,77]],[[0,74],[2,79],[6,83],[8,81],[12,79]],[[0,81],[4,80],[8,76],[12,74]],[[0,71],[4,74],[8,76],[10,80],[12,83]]],
  alt:(i,c)=>i%2?[[6,c[4]+12],[8,c[3]+12],[11,c[4]+12],[14,c[2]+12]]:[[0,c[2]+12],[2,c[2]+12],[6,c[3]+12]],
  lead(t,m,v){soft(t,nt(m),v*.62,.42,N.mus);soft(t+.01,nt(m)*1.004,v*.3,.4,N.mus);wood(t,m,v*.4,.2)},
  bar(t,b,c){
    for(const[q,m,v]of[[0,c[0],.08],[3,c[0],.05],[6,c[1],.064],[8,c[0],.06],[10,c[0]+12,.042],[14,c[1],.056]])soft(t+q*b,nt(m),v,.26,N.mus);
    for(const[q,v]of[[4,.036],[7,.018],[12,.036],[15,.02]])c.slice(2).forEach((m,i)=>wood(t+q*b+i*.004,m,v,.12));
    for(const[q,v]of[[0,.085],[8,.07],[11,.035]])heart(t+q*b,v);
    for(let q=2;q<16;q+=4)wood(t+q*b,91,.01,.05)
  }},
 waltz:{beat:.6,n:3,
  ch:[[48,55,60,64],[45,55,60,64],[41,53,57,64],[43,53,59,62],[48,55,60,64],[45,57,60,64],[38,53,57,60],[43,53,59,62],[48,55,60,64]],
  tune:[[[0,76],[2,74]],[[0,72],[1,74],[2,76]],[[0,77],[2,76]],[[0,74]],[[0,76],[2,79]],[[0,81],[1,79],[2,76]],[[0,77],[1,76],[2,74]],[[0,71],[2,74]],[[0,72]]],
  bar(t,b,c,v){soft(t,nt(c[0]),.09,2.2,N.mus);for(const q of[1,2])c.slice(1).forEach((m,i)=>soft(t+q*b+i*.015,nt(m),.03,.9,N.mus))}},
 lantern:{beat:.72,n:4,
  ch:[[45,57,60,64,71],[41,57,60,64,67],[48,55,60,64,67],[43,55,59,62,69],[45,57,60,64,71],[41,57,60,64,69],[38,57,60,65,69],[40,56,59,64,68]],
  tune:[[[0,76]],[[0,72],[2,76]],[[0,79],[3,76]],[[0,74]],[[0,76],[3,79]],[[0,81]],[[0,77],[2,76]],[[0,71]]],
  bar(t,b,c,v){soft(t,nt(c[0]),.08,3,N.mus);[1,2,3,4,3,2,3,2].forEach((k,i)=>soft(t+i*b/2+rnd(0,.012),nt(c[k]),i%4?.036:.05,1.3,N.mus))}},
 blue:{beat:.84,n:4,
  ch:[[38,60,65,69,76],[43,59,65,69,76],[36,59,64,67,74],[45,61,67,70,76],[38,60,65,69,76],[43,59,65,68,75],[36,59,64,67,74],[36,59,64,69,74]],
  tune:[[[1.5,77],[2,76],[3,72]],[[1,74],[2.5,71]],[[0,72],[1.5,67]],[[2,73],[3,76]],[[.5,77],[1,79],[2.5,77]],[[1,75],[2,74],[3,71]],[[0,72]],[]],
  bar(t,b,c,v){soft(t,nt(c[0]),.1,2.4,N.mus);soft(t+2.5*b,nt(c[0]+7),.05,1.2,N.mus);for(const[q,a]of[[0,.036],[1.62,.028]])c.slice(1).forEach((m,i)=>soft(t+q*b+i*.02,nt(m),a,q?1.1:2.2,N.mus))}},
 bubbles:{beat:.34,n:8,
  ch:[[43,59,62,67],[40,59,64,67],[48,60,64,67],[50,57,62,66]],
  tune:[[[0,74],[1,79],[3,76],[4,74],[6,71]],[[0,71],[2,74],[3,76],[5,79]],[[0,76],[1,79],[3,81],[4,79],[6,76]],[[0,74],[2,69],[4,71],[5,74]]],
  bar(t,b,c,v){for(const q of[0,3,6])soft(t+q*b,nt(c[0]),.07,.5,N.mus);for(const q of[2,5,7])c.slice(1).forEach(m=>soft(t+q*b,nt(m),.022,.28,N.mus))},len:.5},
 home:{beat:.95,n:4,
  ch:[[40,55,59,64],[48,55,60,64],[43,55,59,62],[38,54,57,62],[40,55,59,64],[48,55,60,64],[45,57,60,64],[43,55,59,62]],
  tune:[[[0,71],[2,74]],[[0,76],[3,74]],[[0,71]],[[0,69],[2,74]],[[0,71],[2,74]],[[0,79],[2,76]],[[0,76],[1,74],[2,72]],[[0,71]]],
  bar(t,b,c,v){pad(t,c[0]+12,.05,b*4);c.forEach((m,i)=>soft(t+i*.03,nt(m),i?.04:.08,3.2,N.mus))}}
};
const TRACKS=[
 {id:'home',n:'Home reef',t:'Slow and warm, where you start'},{id:'sands',n:'Open sands',t:'Wide and calm'},{id:'kelp',n:'In the kelp',t:'Green and a little sad'},
 {id:'meadow',n:'Meadow',t:'Soft and bright'},{id:'ember',n:'Ember vents',t:'Dark and warm'},{id:'deep',n:'The deep',t:'Low and strange'},
 {id:'mesa',n:'Mesa',t:'High and glassy'},{id:'top',n:'Above water',t:'Belongs to a glowing place far below'},
 {id:'waltz',n:'No meetings today',t:'A small piano waltz'},{id:'lantern',n:'Slow lantern',t:'Rolling piano for building'},{id:'blue',n:'Bar at the bottom of the sea',t:'Late and jazzy'},
 {id:'bubbles',n:'Crab with a plan',t:'Bouncy and silly'},{id:'home2',s:'home',n:'The long way home',t:'Slow, like a hymn'},
 {id:'jelly',n:'Nowhere to be',t:'Floating, slow and dreamy'},{id:'leap',n:'Showing off',t:'For the sea lions and dolphins'},
 {id:'shirt',n:'Loud shirt',t:'New: sunny, for the mahi mahi'},{id:'rush',n:'Tuna traffic',t:'New: cool and quick, for the tuna'}];
let track='auto',heard='',at4=0;
// the shuffle: every song once, in a new random order each time round, and never the same one twice in a row
const TURN=150; // seconds for one song, and then to the end of its tune
const songOf=id=>{const q=TRACKS.find(q=>q.id==id);return q&&(q.s||SONGS[id]&&id)};
let order=[],turn=0,since0=0;
// one song belongs to the Lantern Deep and stays out of the shuffle (Tyler loves it there). It starts when you come down,
// has two turns, and then takes turns with the shuffle for as long as you stay
const LAIR='top';
let lair=false,wasLair=false,mine=false;
const here=()=>track!='auto'?track:mine?LAIR:order[turn];
let few=null; // only these songs, while Aquarium mode is on
function deal(){
  const last=order[order.length-1],L=few?[...few]:TRACKS.map(q=>q.id).filter(id=>id!=LAIR);
  for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}
  // the wandering moods sound alike, so a written song comes between two of them
  const A=L.filter(songOf),B=L.filter(id=>!songOf(id));
  order=[];
  while(A.length||B.length)order.push(...(A.length>B.length?[A,B]:[B,A]).filter(q=>q.length).slice(0,1).map(q=>q.shift()));
  if(order[0]==last)[order[0],order[2]]=[order[2],order[0]];
  turn=0
}
deal();
function skip(n){
  since0=0;
  turn+=n;
  if(turn<0)turn=0;
  if(turn>=order.length)deal()
}
// an animal with a song of its own is close: that song comes up next, at the end of the tune that is playing. Once in each shuffle
let asked='';
function cue(){
  const id=asked,i=order.indexOf(id),k=songOf(order[turn]);
  if(!id||i<=turn||since0<45||k&&at4%SONGS[k].ch.length)return false;
  order.splice(i,1);
  order.splice(turn+1,0,id);
  skip(1);
  return true
}
function song(t,id){
  const S=SONGS[id],n=S.ch.length,round=at4/n|0,rest=round%3==1,high=round%3==2,L=S.n*S.beat;
  const i=at4%n;
  at4++;
  S.bar(t,S.beat,S.ch[i],1);
  const T=rest?S.alt?S.alt(i,S.ch[i]):[]:S.tune[i];
  for(const[q,m]of T){
    if(S.lead)S.lead(t+q*S.beat+rnd(0,.012),m,rest?.075:.1);
    else soft(t+q*S.beat+rnd(0,.015),nt(m),.1,S.len||2.4,N.mus);
    if(high)soft(t+q*S.beat+.02,nt(m+12),.03,S.len||1.8,N.mus)
  }
  return L
}
function music(t,s){
  let gap=0;
  if(lair!=wasLair){
    wasLair=mine=lair;
    if(lair&&heard==order[turn])skip(1) // the song that was playing has had its turn
  }
  // a song you picked had its turn: on with the shuffle. It used to stay for good, even after a restart (Tyler: "the same song over and over")
  if(track!='auto'&&track==heard&&since0>=TURN&&(!songOf(track)||at4%SONGS[songOf(track)].ch.length==0)){
    const i=order.indexOf(track);
    if(i>turn)order.splice(i,1);
    else if(i==turn)skip(1);
    track='auto';
    gap=4
  }
  else if(track=='auto'&&mine){
    if(heard==LAIR&&since0>=TURN*2){mine=false;gap=4}
  }
  else if(track=='auto'){
    // change over between two rounds of a tune, with a breath in between
    const id=order[turn],k=songOf(id);
    if(id==heard&&cue())gap=3;
    else if(id==heard&&since0>=TURN&&(!k||at4%SONGS[k].ch.length==0)){skip(1);mine=lair;gap=4}
  }
  const id=here(),k=songOf(id);
  if(id!=heard){heard=id;at4=0;since0=0}
  const L=gap+(k?song(t+gap,k):phrase(t+gap,MODE[id]||MODE.home,s.day??1));
  since0+=L;
  return L
}
/* ---------- each frame ---------- */
let was={},bp=9,mac={},noted=null;
const api={get on(){return on},get ready(){return!!A}};
try{on=localStorage.getItem('fathom-sound')!=='0'}catch(e){}
api.start=()=>{if(A||!on)return;const Q=window.AudioContext||window.webkitAudioContext;if(!Q)return;try{make(new Q)}catch(e){A=null;return}to(N.master.gain,.95,.9)};
api.toggle=v=>{on=v??!on;if(on&&!A)api.start();if(A){if(on)A.resume();to(N.master.gain,on?.95:0,.25)}try{localStorage.setItem('fathom-sound',on?'1':'0')}catch(e){}return on};
let hidden=false,solo=false,solot=0;
const rest=()=>{if(A&&on&&A.suspend)hidden&&!solo?A.suspend():A.resume()};
api.hide=h=>{hidden=h;if(solo&&(!h||document.hidden))api.listen(false);rest()};
/* the music player (js/game/jukebox.js). SOUND.track(id) picks a song, which plays for one turn before the shuffle goes on, or 'auto', the shuffle.
   SOUND.skip(1) goes to the next one in the shuffle, SOUND.song is the one playing.
   SOUND.listen(on) plays just the music while the game is paused */
const cut=()=>{if(!A)return;tape();T0.mus=now()+.12;at4=0;heard=''};
api.cue=id=>{asked=id||''}; // the song of the animal close by, or nothing
api.tracks=TRACKS;
// the shuffle keeps to these songs, a new one right away. Nothing: all of them again
api.only=L=>{
  few=L||null;
  track='auto';
  mine=false;
  deal();
  cut()
};
api.skip=n=>{if(mine)mine=false;else skip(n);cut()};
Object.defineProperty(api,'song',{get:here});
api.track=id=>{
  if(id!=null&&id!=track&&(id=='auto'||TRACKS.some(q=>q.id==id))){
    track=id;
    cut()
  }
  return track
};
// music and sound effects each have a switch and a volume of their own. The sea counts as an effect. Kept per device
const MIX={music:{on:true,v:vol.music},fx:{on:true,v:1}},SEA=vol.sea,FX=vol.fx;
const wet=()=>.9*vol.fx/FX;
const levels=()=>{const m=MIX.music,f=MIX.fx.on?MIX.fx.v:0;return{music:m.on?m.v:0,sea:SEA*f,fx:FX*f}};
api.normal={music:{...MIX.music},fx:{...MIX.fx}}; // how they start, for "Restore defaults"
for(const k in MIX)try{
  const v=parseFloat(localStorage.getItem('reefstead-'+k));
  if(v>=0&&v<=1.5)MIX[k].v=v;
  MIX[k].on=localStorage.getItem('reefstead-'+k+'-on')!=='0'
}catch(e){}
Object.assign(vol,levels());
api.mix=(k,o)=>{
  if(o){
    Object.assign(MIX[k],o);
    api.level(levels());
    try{localStorage.setItem('reefstead-'+k,MIX[k].v);localStorage.setItem('reefstead-'+k+'-on',MIX[k].on?'1':'0')}catch(e){}
  }
  return{...MIX[k]}
};
api.listen=v=>{
  if(v&&!on)api.toggle(true);
  if(v&&!A)api.start();
  if(v==null||!A||v==solo)return solo;
  solo=v;
  clearInterval(solot);
  for(const k of['sea','fx'])to(N[k].gain,v?0:vol[k],v?.02:.3);
  to(N.wet.gain,v?0:wet(),v?.02:.3);
  if(v){
    to(N.mus.frequency,3400,.1);
    const go=()=>{const t=now();if(t>T0.mus-1){T0.mus=Math.max(T0.mus,t+.05);T0.mus+=music(T0.mus,{region:'home',day:1})}};
    solot=setInterval(go,300)
  }
  rest();
  return solo
};
api.tick=(dt,s)=>{ex=s||{}};
api.near=o=>{mac=o||{}};
api.level=o=>{
  Object.assign(vol,o);
  if(!A)return;
  for(const k in o)if(!solo||k=='music')to(N[k].gain,vol[k],.1);
  if(!solo)to(N.wet.gain,wet(),.1)
};
// turn the sea and the music down while someone speaks
api.duck=v=>{if(A&&!solo)for(const k of['music','sea'])to(N[k].gain,vol[k]*(v?.35:1),v?.12:.6)};
api.update=(dt,s)=>{lair=!!s.lair;
if(!A||!on||noted)return;
const t=now();
to(N.fall.gain,(s.fall||0)*.5,.3);
to(N.fallF.frequency,s.dry?900:380,.3);
to(N.cut.gain,ex.cut?.16:0,.04);
const out=!!s.out,dry=!!s.dry,u=s.on&&!out&&!dry,dp=cl((s.depth||0)/140,0,1);
  to(N.under.gain,u?.5:dry?.1:s.on?.04:.3,.18);
  to(N.uf.frequency,mix(520,190,dp),.8);
  to(N.drone.gain,u?mix(.008,.085,dp):0,1.5);
  to(N.over.gain,out?dry?.16:.62:u&&s.depth<12?.13*(1-s.depth/12):0,.16);
  to(N.dry.gain,dry?.6:0,.3);
  const sp=s.on&&!dry?cl(s.speed/17,0,1):0;to(N.rush.gain,sp*sp*.42+sp*.05,.12);to(N.rf.frequency,mix(260,1050,sp)*(out?1.6:1),.12);{
    // sounds from behind a wall lose their top
    const f=mac.dull?420:2400;
    for(const[k,v]of[['air',.075],['flow',.1],['heat',.1],['spin',.16],['dig',.32],['leak',.4],['rail',.36],['lift',.09],['crane',.1]]){
      const x=s.on?mac[k]||0:0;
      to(N[k].gain,x*x*v,.25);
      to(N[k+'F'].frequency,k=='air'?1900:f,.2)
    }
    {
      const x=s.on?mac.storm||0:0;
      to(N.storm.gain,x*(out&&!dry?1.1:dry?.42:.85),.5);
      to(N.stormF.frequency,out&&!dry?6500:dry?420:mix(3600,700,dp),.4);
      to(N.stormS.gain,.45+.55*cl(mac.surge||0,0,1.3),.5);
      to(N.stormR.gain,out?.2:.06*(1-dp),.4)
    }
    {
      const x=s.on?mac.pass||0:0,d=mac.drop||0,up=1+.3*d;
      to(N.pass.gain,x*x*.36,.07);
      to(N.passF.frequency,f,.2);
      to(N.pw.frequency,(330+520*x)*up,.09);
      to(N.p1.frequency,86*up,.09);
      to(N.p2.frequency,173*up,.09);
      if(N.passAt.pan)to(N.passAt.pan,(mac.side||0)*.8,.09)
    }
    const ru=cl(mac.run||0,0,1);
    to(N.r1.frequency,110+ru*130,.4);
    to(N.r2.frequency,222+ru*265,.4);
    const e=s.on?mac.sub||0:0,q=cl(mac.push||0,0,1);
    to(N.sub.gain,e*(.08+q*.15),.25);to(N.s1.frequency,31+q*24,.5);to(N.s2.frequency,62.4+q*48,.5);to(N.s3.frequency,124+q*97,.5);to(N.sw.gain,q*.8,.3)
  }
  // the hand scooter: up when it starts to pull, and after a few seconds of cruising it settles down and stays in the background
  const pull=s.on&&!dry?cl(s.ride||0,0,1):0;
  cruise+=(pull-cruise)*Math.min(1,dt/(pull>cruise?5:1.5));
  to(N.ride.gain,pull*(.2-.09*cruise),pull?.25:.4);
  for(const[o,m]of N.rideO)to(o.frequency,(98+33*pull)*m,.45);
  to(N.rideF.frequency,300+180*pull,.4);
  to(N.rideB.frequency,4+3*pull,.5);
  to(N.mus.frequency,out?5200:dry?3400:mix(3400,1800,dp),1);
  const rg=s.on?cl(1-(s.ring??1e9)/55,0,1):0;
  to(N.ring.gain,rg*rg*.2,.5);
  const half=s.day<.35?1.0595:1;
  N.rs.forEach((o,i)=>to(o.frequency,[110,110.45,165.2,220.7,329.4][i]*half,6));
  if(s.mute)T0.mus=Math.max(T0.mus,t+3);
  if(t>T0.mus-1){T0.mus=Math.max(T0.mus,t+.05);T0.mus+=music(T0.mus,s)}
  if(u){const cave=cl(1-(s.cave??1e9)/20,0,1);
  if(t>T0.crack){
    T0.crack=t+rnd(.05,.5)*(1+dp*3);
    const g=gain(0,pan(rnd(-1,1),N.under)),b=filt('bandpass',rnd(2400,5200),4,g),q=A.createBufferSource();
    q.buffer=N.wh;
    q.connect(b);
    q.start(t,Math.random()*2);
    q.stop(t+.03);
    env(g,t,.001,rnd(.03,.11)*(1-dp*.7),.001,.012)
  }
    if(t>T0.whale){T0.whale=t+rnd(160,320);if(!ex.whaleNear)whale(t+.1,.6)}
    if(cave>0&&t>T0.drip){T0.drip=t+rnd(.5,2.2);soft(t,nt(pick([74,77,79,81,84,86,89])),.035*cave,1.6,N.wet)}
    if((s.wreck??1e9)<26&&t>T0.creak){T0.creak=t+rnd(6,15);creak(t)}
    if(s.rise!=null&&s.rise>bp+.5)breath(t+.02)}bp=s.rise??bp;
  if(out){if(s.day>.35&&t>T0.gull){T0.gull=t+rnd(3,11);gull(t+.05)}}
  if((out||s.depth<6)&&(s.buoy??1e9)<70&&t>T0.bell){T0.bell=t+rnd(2.4,5.5);bell(t,392,.09*cl(1-s.buoy/70,0,1),out?N.fx:filt('lowpass',600,.5,N.fx))}
  if(s.on&&was.on&&out!=was.out)api.play('splash');was={on:s.on,out,dry}};
let clicks=0;
api.play=n=>{if(!A||!on||noted)return;const t=now()+.01;
  if(n=='place'){[62,69,74,77,81].forEach((m,i)=>soft(t+i*.16,nt(m),.075,3.4,N.fx));[62,69,74].forEach((m,i)=>soft(t+i*.16,nt(m),.04,3,N.wet))}
  // gear made at a workbench (js/game/making.js): the plan lights up, every part clicks a little higher, and it is done
  else if(n=='plan'){clicks=0;puff(t,.7,300,.12,N.fx,2400);[57,64,69,76].forEach((m,i)=>soft(t+i*.11,nt(m),.03,1.2,N.fx));for(let i=0;i<14;i++)bell(t+.15+i*.05,1500+i*90,.007,N.fx,[[1,1,.12]],.4)}
  else if(n=='click'){const f=nt([64,67,69,72,74,76,79,81,84,86,88,91][Math.min(11,clicks++)]);bell(t,f,.045,N.fx,[[1,1,.35],[2.76,.4,.15],[5.4,.2,.08]],.8);puff(t,.05,2400,.14,N.fx,900)}
  else if(n=='made'){puff(t,.5,900,.12,N.fx,3800);[69,76,81,85,88].forEach((m,i)=>soft(t+i*.05,nt(m),.05,2.2,N.fx))}
  else if(n=='note'){puff(t,.22,2600,.09,N.fx,1500);puff(t+.16,.3,3200,.06,N.fx,1700);[76,83].forEach((m,i)=>soft(t+.28+i*.12,nt(m),.06,1.8,N.fx))}
  else if(n=='grab'){bell(t,rnd(620,760),.07,N.fx,[[1,1,.5],[2.4,.6,.35],[4.1,.35,.2]],.5);puff(t,.12,900,.1,N.fx,500);bub(t+.05,420,.05,0)}
  else if(n=='stored')[67,72,79].forEach((m,i)=>soft(t+i*.07,nt(m),.06,1,N.fx));
  else if(n=='build'){
    puff(t,.5,180,.4,N.fx,90);
    bell(t+.04,196,.07,N.fx,[[1,1,.6],[1.5,.5,.5],[2.02,.4,.3]],1);
    [60,67,72].forEach((m,i)=>soft(t+.2+i*.09,nt(m),.06,1.4,N.fx));
    for(let i=0;i<10;i++)bub(t+.1+i*.05,rnd(200,500),.035,rnd(-.5,.5))
  }
  else if(n=='remove'){puff(t,.4,300,.2,N.fx,120);[67,60].forEach((m,i)=>soft(t+i*.1,nt(m),.05,.9,N.fx))}
  else if(n=='splash'){puff(t,.55,900,.5,N.fx,380);puff(t+.03,.9,2600,.16,N.fx,1200);for(let i=0;i<12;i++)bub(t+.1+rnd(0,.5),rnd(260,900),.035,rnd(-.7,.7))}
  else if(n=='low')[0,.28].forEach(d=>soft(t+d,nt(64),.07,.4,N.fx));
  else if(n=='map'){puff(t,.18,1800,.08,N.fx,2600);soft(t+.05,nt(72),.04,.8,N.fx)}
  // out through a hatch: a rush of water closes over you, the bright sounds go under, and bubbles run up past your ears
  else if(n=='plunge'){
    puff(t,.35,1500,.36,N.fx,420);
    puff(t+.08,1.5,520,.36,N.fx,130);
    puff(t+.02,.9,3000,.12,N.fx,700);
    const g=gain(0,N.fx),o=osc('sine',95,g,t,t+.7);
    o.frequency.setValueAtTime(95,t);
    o.frequency.exponentialRampToValueAtTime(38,t+.5);
    env(g,t,.01,.2,.05,.45);
    for(let i=0;i<34;i++){const x=Math.pow(i/34,1.5);bub(t+.12+x*1.9,rnd(180,520)+x*260,rnd(.05,.12)*(1-x*.75),rnd(-.9,.9))}
  }
  // in from the sea: the water runs out, air hisses in, and you drip on the floor
  else if(n=='drain'){
    puff(t,1.1,700,.3,N.fx,190);
    puff(t+.25,.8,3400,.09,N.fx,5200);
    for(let i=0;i<12;i++)bub(t+.1+i*.06+rnd(0,.05),rnd(200,420),.06*(1-i/14),rnd(-.6,.6));
    for(let i=0;i<9;i++)bub(t+1+i*.23+rnd(0,.16),rnd(900,1700),.035*(1-i/11),rnd(-.5,.5))
  }
  else if(n=='land'){puff(t,.13,190,.38,N.fx,80);bell(t,104,.04,N.fx,[[1,1,.5],[2.7,.4,.3]],.5)}
  else if(n=='rung')bell(t,rnd(480,560),.05,N.fx,[[1,1,.5],[2.76,.5,.3],[5.4,.25,.2]],.35);
  else if(n=='weld'){
    for(let i=0;i<5;i++)puff(t+rnd(0,.3),.03,rnd(2600,4400),rnd(.16,.34),N.fx,rnd(1800,2600));
    puff(t,.32,1700,.11,N.fx,2100);
    if(Math.random()<.4)bell(t+.1,rnd(300,420),.045,N.fx,[[1,1,.5],[2.4,.6,.35],[4.1,.3,.2]],.45)
  }
  else if(n=='switch'){puff(t,.03,2600,.24,N.fx,1500);puff(t+.07,.04,1300,.26,N.fx,700);bell(t+.07,740,.018,N.fx,[[1,1,.4],[2.4,.5,.3]],.3)}
  else if(n=='powerdown'||n=='powerup'){
    const up=n=='powerup',g=gain(0,filt('lowpass',900,.6,N.fx)),o=osc('sawtooth',60,g,t,t+1.9),o2=osc('sine',120,g,t,t+1.9);
    for(const[q,k]of[[o,1],[o2,2]]){q.frequency.setValueAtTime((up?34:128)*k,t);q.frequency.exponentialRampToValueAtTime((up?128:30)*k,t+1.4)}
    env(g,t,up?.7:.02,.1,.3,up?.8:1.4);
    puff(t+(up?1.1:0),.05,1500,.2,N.fx,600);
    if(up)[67,74].forEach((m,i)=>soft(t+1.2+i*.12,nt(m),.05,1,N.fx))
  }
  // a bulkhead door: a motor pushes it across, and it lands heavily. Open is the same the other way round, and lighter
  else if(n=='gate'||n=='gateup'){
    const shut=n=='gate',g=gain(0,filt('lowpass',700,.8,N.fx)),o=osc('sawtooth',70,g,t,t+.9);
    o.frequency.setValueAtTime(shut?62:86,t);
    o.frequency.linearRampToValueAtTime(shut?92:60,t+.6);
    env(g,t,.05,.1,.42,.14);
    puff(t,.6,900,.08,N.fx,1500);
    if(shut){puff(t+.58,.16,170,.5,N.fx,70);bell(t+.58,96,.1,N.fx,[[1,1,.6],[1.6,.6,.45],[2.7,.35,.3],[4.3,.15,.2]],1.3)}
    else puff(t+.02,.1,420,.2,N.fx,200)
  }
  // a wall gives way
  else if(n=='burst'){
    puff(t,.12,300,.55,N.fx,110);
    bell(t,122,.08,N.fx,[[1,1,.5],[1.7,.6,.4],[2.9,.4,.25]],.9);
    puff(t+.06,1.3,1500,.26,N.fx,900)
  }
  else if(n=='groan'){
    const g=gain(0,N.wet),b=filt('bandpass',rnd(210,300),5,g),o=osc('sawtooth',34,b,t,t+1.4);
    g.connect(gain(.6,N.fx));
    o.frequency.setValueAtTime(rnd(30,38),t);
    o.frequency.linearRampToValueAtTime(rnd(52,66),t+.8);
    o.frequency.linearRampToValueAtTime(28,t+1.3);
    env(g,t,.3,.8,.3,.6);
    for(let i=0;i<4;i++)bub(t+.9+i*.33+rnd(0,.1),rnd(1000,1700),.05,rnd(-.4,.4))
  }
  else if(n=='drip')for(let i=0;i<2;i++)bub(t+i*rnd(.2,.4),rnd(900,1700),.11,rnd(-.5,.5));
  // the train's horn: two reeds that swell, then ring away through the water
  else if(n=='horn')for(const[f,v]of[[185,.09],[233.1,.075],[277.2,.04]]){
    const g=gain(0,N.fx),b=filt('lowpass',900,.9,g),o=osc('sawtooth',f*.97,b,t,t+1.9);
    g.connect(gain(.5,N.wet));
    osc('square',f*1.003,gain(.3,b),t,t+1.9);
    o.frequency.setValueAtTime(f*.97,t);
    o.frequency.linearRampToValueAtTime(f,t+.12);
    env(g,t,.09,v,.75,.8)
  }
  else if(n=='ding')[79,84].forEach((m,i)=>bell(t+i*.16,nt(m),.05,N.fx,[[1,1,1],[2,.3,.5],[3,.12,.3]],1.1));
  // the crane sets a new submarine down in the water
  else if(n=='lower'){
    const g=gain(0,filt('lowpass',800,.7,N.fx)),o=osc('sawtooth',96,g,t,t+1.6);
    o.frequency.setValueAtTime(96,t);
    o.frequency.linearRampToValueAtTime(58,t+1.3);
    env(g,t,.1,.09,1,.3);
    for(let i=0;i<6;i++)puff(t+i*.2,.04,1300,.12,N.fx,700);
    puff(t+1.3,.9,420,.4,N.fx,130);
    for(let i=0;i<16;i++)bub(t+1.35+i*.07,rnd(180,460),.08*(1-i/20),rnd(-.8,.8))
  }
  // thunder: through water only the low part is left. Far: a long roll, close: a crack first
  else if(n=='thunder'||n=='thunderfar'){
    const near=n=='thunder',wet=!was.out,v=near?.95:.5;
    if(near)puff(t,.5,wet?210:900,wet?.5:.7,N.fx,70);
    for(let i=0;i<(near?6:4);i++){
      const x=t+(near?.05:.2)+i*rnd(.35,.7),g=gain(0,pan(rnd(-.6,.6),N.fx)),b=filt('lowpass',(wet?105:240)*rnd(.8,1.3),.5,g),q=A.createBufferSource();
      q.buffer=N.br;q.loop=true;q.connect(b);q.start(x,Math.random()*5);q.stop(x+3.2);
      env(g,x,rnd(.08,.3),v*(1-i*.12),.25,rnd(1.2,2.4))
    }
  }
  else if(n=='alarm')[0,.34,.68].forEach(d=>{soft(t+d,nt(69),.08,.3,N.fx);soft(t+d+.14,nt(65),.08,.3,N.fx)});
  else if(n=='comm'){puff(t,.12,2400,.05,N.fx,3200);[74,81].forEach((m,i)=>soft(t+.06+i*.11,nt(m),.06,.5,N.fx))}
  else if(n=='tap')soft(t,nt(79),.03,.14,N.fx);
  else if(n=='hatch'){puff(t,.7,700,.22,N.fx,240);bell(t+.5,130,.09,N.fx,[[1,1,.4],[1.6,.6,.3],[2.7,.3,.2]],.8)}};
const live0=api.play;
// the office (js/game/intro.js): soft steps on carpet, knuckles on a wall, plastic, and things that break
const OFFICE_FX={
  knock:t=>[0,.17].forEach(d=>{puff(t+d,.05,420,.5,N.fx,190);bell(t+d,210,.05,N.fx,[[1,1,.3],[2.3,.5,.2]],.2)}),
  whoosh:t=>puff(t,.24,420,.3,N.fx,1700),
  clatter:t=>{for(let i=0;i<3;i++){const d=i*rnd(.04,.08);puff(t+d,.04,rnd(1200,2400),.32/(i+1),N.fx,700);bell(t+d,rnd(620,900),.05/(i+1),N.fx,[[1,1,.3],[2.7,.6,.2]],.18)}},
  smash:t=>{
    puff(t,.09,260,.7,N.fx,90);
    for(let i=0;i<9;i++)puff(t+.01+rnd(0,.22),.025,rnd(1700,3800),rnd(.1,.26),N.fx,rnd(900,1800));
    for(let i=0;i<4;i++)bell(t+rnd(.02,.3),rnd(1100,2300),.022,N.fx,[[1,1,.3],[2.4,.5,.2]],.22)
  },
  till:t=>{bell(t,1980,.05,N.fx,[[1,1,.6],[2.7,.5,.4]],.6);bell(t+.09,2640,.05,N.fx,[[1,1,.8],[2.7,.4,.5]],.8);puff(t+.02,.05,1500,.2,N.fx,700)},
  gull:t=>[0,.42,.75].forEach((d,i)=>{
    const g=gain(0,N.fx),o=osc('triangle',1500,g,t+d,t+d+.34);
    o.frequency.setValueAtTime(1150,t+d);
    o.frequency.linearRampToValueAtTime(1750,t+d+.08);
    o.frequency.linearRampToValueAtTime(1050,t+d+.32);
    g.gain.setValueAtTime(0,t+d);
    g.gain.linearRampToValueAtTime(.025/(i+1),t+d+.05);
    g.gain.linearRampToValueAtTime(0,t+d+.33)
  }),
  tune:t=>{
    puff(t,.9,2600,.12,N.fx,900);
    for(const[d,a,b]of[[.05,700,2100],[.5,1900,900]]){
      const g=gain(0,N.fx),o=osc('sine',a,g,t+d,t+d+.36);
      o.frequency.setValueAtTime(a,t+d);
      o.frequency.exponentialRampToValueAtTime(b,t+d+.34);
      g.gain.setValueAtTime(0,t+d);
      g.gain.linearRampToValueAtTime(.02,t+d+.06);
      g.gain.linearRampToValueAtTime(0,t+d+.35)
    }
  },
  putt:t=>puff(t,.07,rnd(85,110),.2,N.fx,45),
  crash:t=>{puff(t,.2,170,.85,N.fx,55);puff(t+.02,.12,900,.35,N.fx,300);bell(t+.02,88,.1,N.fx,[[1,1,.5],[1.7,.6,.35],[2.9,.4,.2]],.7);puff(t+.19,.08,240,.35,N.fx,100)},
};
// eating, drinking and something in the pan (js/game/food.js)
Object.assign(OFFICE_FX,{
  // the inflatable camp (js/game/camp.js): air rushes in and the rubber creaks, all of it runs out again, and the zip of its door
  inflate:t=>{
    puff(t+.7,2.5,700,.3,N.fx,2600);
    puff(t+.7,2.3,3800,.08,N.fx,5200);
    for(let i=0;i<7;i++){const d=1.1+i*.27+rnd(0,.12),g=gain(0,N.fx),o=osc('triangle',90+i*14,g,t+d,t+d+.2);o.frequency.linearRampToValueAtTime(150+i*18,t+d+.16);env(g,t+d,.03,.035,.05,.09)}
    for(let i=0;i<20;i++)bub(t+.8+rnd(0,2.4),rnd(260,800),.045,rnd(-.7,.7))
  },
  deflate:t=>{puff(t,1.9,2400,.28,N.fx,420);puff(t,1.5,5000,.07,N.fx,1500);for(let i=0;i<18;i++)bub(t+rnd(0,1.6),rnd(300,900),.05,rnd(-.7,.7))},
  zip:t=>{for(let i=0;i<22;i++)puff(t+i*.022,.016,1500+i*90,.13,N.fx,1100+i*70)},
  crunch:t=>{for(let i=0;i<5;i++)puff(t+i*.028+rnd(0,.02),.03,rnd(900,2600),rnd(.16,.3),N.fx,rnd(500,1100));puff(t+.02,.12,320,.2,N.fx,160)},
  gulp:t=>{
    for(const d of[0,.12]){
      const g=gain(0,N.fx),o=osc('sine',210,g,t+d,t+d+.16);
      o.frequency.setValueAtTime(230-d*300,t+d);
      o.frequency.exponentialRampToValueAtTime(105,t+d+.12);
      env(g,t+d,.015,.12,.02,.08)
    }
    bub(t+.1,420,.04,0)
  },
  pour:t=>{
    puff(t,1.1,1500,.07,N.fx,900);
    for(let i=0;i<9;i++){
      const d=.08+i*.1,g=gain(0,N.fx),o=osc('sine',420,g,t+d,t+d+.09);
      o.frequency.setValueAtTime(380+i*45,t+d);
      o.frequency.linearRampToValueAtTime(520+i*60,t+d+.08);
      g.gain.setValueAtTime(.05,t+d);
      g.gain.exponentialRampToValueAtTime(.001,t+d+.09)
    }
  },
  fry:t=>{puff(t,2.6,4200,.07,N.fx,3200);for(let i=0;i<26;i++)puff(t+rnd(.05,2.5),.02,rnd(2400,5200),rnd(.03,.1),N.fx,rnd(1500,3000))}
});
// the survival rules: cold, warm, nightfall, a shark that wants to be left alone, the fish trap, passing out and what you dropped.
// Notes and round thumps, no hiss: short bursts of noise sound like a bad radio (Tyler, Dec 27 2026)
const shiver=(t,m,v,len)=>{
  const g=gain(0,N.fx),w=gain(.6,g);
  osc('triangle',nt(m),w,t,t+len+.3);
  osc('sine',nt(m)*2.003,gain(.25,w),t,t+len+.3);
  osc('sine',9.5,gain(.4,w.gain),t,t+len+.3);
  env(g,t,.1,v,len*.3,len*.6)
};
const slide=(t,type,f,f2,v,len,out=N.fx)=>{
  const g=gain(0,out),o=osc(type,f,g,t,t+len+.1);
  o.frequency.setValueAtTime(f,t);
  o.frequency.exponentialRampToValueAtTime(f2,t+len);
  env(g,t,len*.2,v,len*.2,len*.5)
};
const swell=(t,m,v,len)=>{const g=gain(0,N.fx);osc('triangle',nt(m),g,t,t+len+.1);osc('sine',nt(m)*1.004,g,t,t+len+.1);env(g,t,len*.35,v,len*.1,len*.5)};
Object.assign(OFFICE_FX,{
  cold:t=>{shiver(t,69,.085,.9);shiver(t+.42,64,.085,1.1);shiver(t+.42,65,.038,1.1)},
  warm:t=>{[[0,57],[.16,61],[.32,64],[.5,69]].forEach(([d,m])=>soft(t+d,nt(m),.05,1.3,N.fx));swell(t,45,.05,2)},
  dusk:t=>{swell(t,38,.045,6);swell(t+.5,45,.03,5.5);swell(t+1.1,53,.021,5);swell(t+1.8,64,.013,4.5);soft(t+2.2,nt(69),.03,2.4,N.fx);soft(t+3.3,nt(65),.026,2.8,N.fx)},
  grump:t=>{
    for(const[d,f,f2,len,v]of[[0,78,58,.75,.24],[.95,92,52,.5,.28]]){
      const w=gain(.6,filt('lowpass',420,1.2,N.fx));
      osc('sine',17,gain(.4,w.gain),t+d,t+d+len+.2);
      slide(t+d,'sawtooth',f,f2,v,len,w);
      slide(t+d,'triangle',f*2.01,f2*2,v*.5,len,w)
    }
    for(let i=0;i<5;i++)bub(t+1.35+i*.08,rnd(160,320),.05*(1-i/7),rnd(-.4,.4))
  },
  // a jellyfish sting: a quick crackle that fizzles out, and a small start
  sting:t=>{
    for(let i=0;i<7;i++){const d=i*.028+rnd(0,.012),v=1-i/8;puff(t+d,.018,rnd(2600,4200),.2*v,N.fx,1500);slide(t+d,'sawtooth',rnd(700,1100),240,.045*v,.03)}
    slide(t,'triangle',620,170,.12,.22);
    puff(t+.18,.3,2400,.05,N.fx,900);
    for(let i=0;i<5;i++)bub(t+.1+i*.06,rnd(300,700),.05*(1-i/6),rnd(-.5,.5))
  },
  // a shark's bite: a rush of water, the jaws clap shut (two hard clacks, close together), a low thud, bubbles
  chomp:t=>{
    puff(t,.1,300,.3,N.fx,1400);
    for(const[d,v]of[[.085,1],[.115,.55]]){slide(t+d,'square',520,130,.1*v,.05);slide(t+d,'triangle',1500,420,.16*v,.035);puff(t+d,.03,2300,.4*v,N.fx,900)}
    slide(t+.09,'sine',120,38,.42,.34);
    puff(t+.1,.2,190,.34,N.fx,70);
    for(let i=0;i<14;i++)bub(t+.16+i*.05,rnd(200,620),.07*(1-i/16),rnd(-.7,.7))
  },
  bump:t=>{slide(t,'sine',150,44,.24,.3);puff(t,.12,210,.26,N.fx,80);for(let i=0;i<12;i++)bub(t+.08+i*.05,rnd(200,560),.07*(1-i/14),rnd(-.7,.7))},
  trap:t=>{
    [0,.11,.3,.38].forEach((d,i)=>bell(t+d,[330,262,349,277][i],.1,N.fx,[[1,1,.12],[2.6,.4,.06]],.6));
    for(let i=0;i<4;i++)bub(t+.45+i*.09,rnd(300,620),.04,rnd(-.4,.4));
    soft(t+.75,nt(67),.05,.5,N.fx);
    soft(t+.9,nt(74),.05,.9,N.fx)
  },
  faint:t=>{slide(t,'sine',220,55,.09,2.6);slide(t,'triangle',331,82,.03,2.6);[.2,.45,1.3,1.55,2.7,2.95].forEach((d,i)=>slide(t+d,'sine',64,40,.22*(1-i*.12),.2))},
  mybag:t=>{slide(t,'sine',190,95,.12,.16);puff(t,.16,480,.12,N.fx,260);[62,66,69,74].forEach((m,i)=>soft(t+.14+i*.1,nt(m),.05,.55+i*.15,N.fx))},
  pony:t=>{
    bell(t,1240,.09,N.fx,[[1,1,.12],[2.6,.4,.06]],.5);
    puff(t+.05,.34,760,.42,N.fx,1350);
    for(let i=0;i<5;i++)bub(t+.3+i*.06,rnd(380,760),.07*(1-i/7),rnd(-.4,.4));
    bell(t+.42,930,.06,N.fx,[[1,1,.1]],.4)
  },
  bandage:t=>{[0,.26].forEach(d=>puff(t+d,.22,520,.13,N.fx,900));[.56,.7].forEach(d=>slide(t+d,'sine',170,110,.16,.09));soft(t+.86,nt(69),.045,.8,N.fx);soft(t+.86,nt(73),.03,.8,N.fx)}
});
api.play=n=>{if(OFFICE_FX[n]){if(A&&on&&!noted)OFFICE_FX[n](now()+.01)}else live0(n)};
api.quiet=()=>{if(!A)return;tape();T0.mus=now()+3}; // the music fades out, and waits while update() is told to mute
const live=f=>(...a)=>{if(noted)noted.push([noted.t||0,f,a]);else if(A&&on)f(now()+.01,...a)};
/* The water filter outside (js/game/water.js). Each of its three plungers has a note of its own, so together they make a slow little tune:
   a push, a round wooden note, a gulp and a trickle. n: which plunger, or 'rinse' for when it washes its sand. k: how near, at: left to right,
   dull: heard from indoors, go: how fast it turns. It gets lower as it stops */
const TIDES=[50,57,54];
api.tide=live((t,n,k=1,at=0,dull=false,go=1)=>{
  if(k<.004)return;
  const p=filt('lowpass',dull?520:3600,.3,pan(at*.8,N.fx)),v=k*(dull?.6:1);
  if(n=='rinse'){
    bell(t,147,.05*v,p,[[1,1,.4],[2.7,.5,.3],[4.6,.2,.2]],.5);
    puff(t+.1,1.6,260,.3*v,p,900);
    puff(t+1.4,3.6,900,.2*v,p,420);
    for(let i=0;i<46;i++){const x=i/46;bub(t+.3+x*5+rnd(0,.1),rnd(170,420)+x*260,rnd(.03,.08)*v*(1-x*.6),at+rnd(-.3,.3),p)}
    [62,66,69].forEach((m,i)=>soft(t+6+i*.2,nt(m),.03*v,1.2,p));
    return
  }
  const f=nt(TIDES[n])*(.62+.38*go),g=gain(0,p),o=osc('sine',f,g,t,t+.7),h=gain(0,p),q=osc('sine',f*1.5,h,t+.1,t+.4);
  puff(t,.3,340,.17*v,p,130);
  o.frequency.setValueAtTime(f*1.12,t);
  o.frequency.exponentialRampToValueAtTime(f,t+.05);
  env(g,t,.008,.15*v,.03,.5);
  bell(t,f*3.93,.018*v,p,[[1,1,.2]],.5);
  q.frequency.setValueAtTime(f*1.4,t+.1);
  q.frequency.exponentialRampToValueAtTime(f*3,t+.26);
  env(h,t+.1,.02,.055*v,.03,.12);
  for(let i=0;i<4;i++)bub(t+.32+i*.11+rnd(0,.05),rnd(700,1500),.022*v*(1-i*.18),0,p)
});
// The Listening Ring (js/game/chimes.js). Its stones stand in tune with its hum, dusk included: `lift` is how far that has moved.
const STONES=[220,277.2,330.4,370,440],lift=()=>N.rs[0].frequency.value/110;
// a struck stone: a dull knock, a clear note, and a long tail that goes out into the sea
const chime=(t,i,k=1,at=0)=>{
  const f=STONES[i]*lift(),o=pan(at,N.fx),far=pan(at,N.wet),p=[[1,1,1],[2.004,.3,.7],[2.74,.2,.32],[5.2,.1,.14]];
  puff(t,.06,420,.2*k,o,170);
  bell(t,f,.11*k,o,p,4.2);
  bell(t+.012,f,.09*k,far,[[1,1,1],[2.004,.3,.6]],5.2);
  soft(t,f/2,.05*k,2.6,o)
};
// the whale sings the same five notes back, an octave down, in one breath. k, at, close: as for whale()
const TUNE5=[0,2,4,3,1];
const sing=(t,k=1,at=0,close=0)=>{
  const b0=lift(),p=pan(at,N.wet),near=close>0?filt('lowpass',mix(500,1500,close),.3,gain(.5*close,pan(at,N.fx))):null;
  const b=filt('lowpass',mix(800,1900,close),.8,p),g=gain(0,b),STEP=1.15,len=STEP*5+1.2;
  if(near)b.connect(near);
  for(const[h,a,kind]of[[1,1,'sine'],[2,.36,'triangle'],[3,.17,'sine'],[4.02,.07,'sine']]){
    const o=osc(kind,STONES[0]/2*b0*h,gain(a,g),t,t+len);
    o.frequency.setValueAtTime(STONES[0]/2*b0*h*.94,t);
    TUNE5.forEach((n,i)=>o.frequency.setTargetAtTime(STONES[n]/2*b0*h,t+i*STEP,i?.11:.2));
    // she slides off the last note
    o.frequency.setTargetAtTime(STONES[1]/2*b0*h*.86,t+5*STEP,.6);
    osc('sine',4.6,gain(STONES[0]/2*h*.009,o.frequency),t,t+len)
  }
  g.gain.setValueAtTime(0,t);
  TUNE5.forEach((n,i)=>{
    g.gain.setTargetAtTime(.17*k,t+i*STEP,.13);
    g.gain.setTargetAtTime(.085*k,t+i*STEP+.86,.1)
  });
  g.gain.setTargetAtTime(0,t+5*STEP,.35)
};
// the ring wakes: a deep breath, then one great chord that opens upward
const wake=t=>{
  const f=110*lift();
  puff(t,2.6,240,.22,N.fx,900);
  [[.5,.13],[1,.12],[1.5,.08],[2,.08],[2.52,.06],[3,.055],[4,.05],[5.04,.03],[6,.025]].forEach(([r,v],i)=>{
    soft(t+i*.085,f*r,v*.8,7.5-i*.4,N.fx);
    soft(t+i*.085+.1,f*r,v*.7,8,N.wet)
  });
  STONES.forEach((q,i)=>bell(t+.5+i*.13,q*2*lift(),.03,N.wet,[[1,1,1],[2,.3,.6]],4))
};
// through the curtain of light in the great ring
const veil=t=>{
  puff(t,1.1,700,.12,N.fx,2400);
  [2,3,4,6].forEach((r,i)=>soft(t+i*.07,110*r*lift(),.035,2.4,N.wet))
};
// Atlantis comes up out of the sea floor (js/game/veil.js): stone on stone, then a chord that keeps opening, and bells when its lamps come on
const rise=t=>{
  const f=55*lift();
  puff(t,7.5,90,.5,N.fx,210);
  puff(t+.5,6.5,240,.16,N.wet,520);
  for(let i=0;i<14;i++)puff(t+.3+i*.46+rnd(0,.4),rnd(.5,1.3),rnd(110,260),rnd(.08,.2),pan(rnd(-.7,.7),N.fx),rnd(70,130));
  [[2,.05,0],[3,.05,.6],[4,.045,1.4],[5.04,.04,2.3],[6,.04,3.1],[8,.035,3.8],[10.08,.03,4.4],[12,.025,4.9]].forEach(([r,v,d])=>{
    for(const[out,k]of[[N.fx,.8],[N.wet,1]]){
      const g=gain(0,out),o=osc('triangle',f*r,g,t+d,t+13);
      osc('sine',4.4,gain(f*r*.004,o.frequency),t+d,t+13);
      env(g,t+d,1.7,v*k,Math.max(.5,7-d),3.6)
    }
  });
  STONES.forEach((q,i)=>bell(t+4.5+i*.5,q*2*lift(),.05,N.wet,[[1,1,1],[2,.3,.6]],5));
  [[1,.1],[1.5,.07],[2,.07],[2.52,.06],[3,.05],[4,.04]].forEach(([r,v])=>soft(t+6.2,110*r*lift(),v,7,N.wet))
};
// The bone yard (js/game/bones.js): a slow, soft heart. The higher voice lets small speakers beat too
const heartbeat=(t,k=1)=>{
  for(const[d,v,f]of[[0,1,58],[.36,.62,49]]){
    for(const[h,a]of[[1,1],[2,.42],[3.02,.13]]){
      const g=gain(0,N.fx),o=osc('sine',f*h*1.5,g,t+d,t+d+.6);
      o.frequency.setValueAtTime(f*h*1.5,t+d);
      o.frequency.exponentialRampToValueAtTime(f*h,t+d+.09);
      env(g,t+d,.012,.2*k*v*a,.03,.3)
    }
  }
};
// the heart is touched: warmth that swells and goes out over the yard
const bones=t=>{
  puff(t,3.2,180,.2,N.fx,620);
  [[65.4,.1],[98,.09],[130.8,.08],[196,.06],[261.6,.05],[329.6,.045],[392,.035],[493.9,.025]].forEach(([f,v],i)=>{
    soft(t+.15+i*.22,f,v,8-i*.3,N.fx);
    soft(t+.3+i*.22,f,v*.7,9,N.wet)
  })
};
// Noodle in the Lantern Deep (js/game/deeplife.js): something very big and very friendly, singing with its mouth shut
const croon=(t,k=1,at=0)=>{
  const p=pan(at,N.wet);
  [[110,0,1.6],[138.6,1.4,1.5],[123.5,2.7,2.4]].forEach(([f,d,l])=>{
    for(const[h,a]of[[1,.12],[2,.05],[3,.02]]){
      const g=gain(0,p),o=osc('sine',f*h,g,t+d,t+d+l+.6);
      o.frequency.setValueAtTime(f*h*.92,t+d);
      o.frequency.exponentialRampToValueAtTime(f*h,t+d+.4);
      env(g,t+d,.35,a*k,l*.45,l*.5)
    }
  })
};
// a great horn, blown by hand: two long notes, the second a fifth higher, and the sea hums along
const warhorn=t=>{
  puff(t,.5,300,.12,N.fx,180);
  [[0,73.4,2.1],[2.3,110,3.6]].forEach(([d,f,l])=>{
    [[1,.13],[2,.11],[3,.07],[4,.04],[5,.02]].forEach(([h,v])=>{
      for(const[out,k]of[[N.fx,.8],[N.wet,.9]]){
        const g=gain(0,out),o=osc('sine',f*h*.94,g,t+d,t+d+l+1.4);
        o.frequency.setValueAtTime(f*h*.94,t+d);
        o.frequency.exponentialRampToValueAtTime(f*h,t+d+.28);
        env(g,t+d,.22,v*k,l*.6,.9)
      }
    })
  });
  [[293.7,.03,3.4],[440,.026,4.2],[587.3,.022,5],[880,.014,5.8]].forEach(([f,v,d])=>soft(t+d,f,v,7,N.wet))
};
// a great bronze hammer on an anvil, and thunder close by
const clang=t=>{
  puff(t,.12,240,.8,N.fx,70);
  puff(t,.05,2600,.3,N.fx,1200);
  bell(t,196,.16,N.fx,[[1,1,1.6],[2.76,.7,1.1],[5.4,.45,.6],[8.9,.25,.3]],1.4);
  bell(t,196,.08,N.wet,[[1,1,2.4],[2.76,.6,1.6]],2)
};
const thunder=t=>{
  puff(t,.09,3200,.55,N.fx,900);
  puff(t+.03,.5,700,.7,N.fx,120);
  puff(t+.1,3.6,150,.9,N.fx,42);
  puff(t+.5,3,90,.6,N.wet,38);
  for(let i=0;i<16;i++)bub(t+.2+rnd(0,1.6),rnd(180,620),.03,rnd(-.8,.8))
};
Object.assign(api,{warhorn:live(warhorn),clang:live(clang),thunder:live(thunder),croon:live(croon),heart:live(heartbeat),bones:live(bones),chime:live(chime),sing:live(sing),wake:live(wake),rise:live(rise),veil:live(veil),grunt:live(grunt),bark:live(bark),orca:live(orca),blow:live(blow),crash:live(crash),bubble:live((t,n=1,v=.05)=>{
  for(let i=0;i<n;i++)bub(t+Math.random()*.09*n,rnd(280,900),v*1.3,rnd(-.6,.6))
}),breath:live(t=>{
  puff(t,1,480,.05,N.fx,980);
  breath(t+1.25)
}),whale:live((t,v,at,close)=>whale(t,v,at,close)),
 clicks:live(t=>{
   for(let i=0;i<9;i++)bell(t+i*.05+rnd(0,.02),rnd(2400,3300),.02,N.wet,[[1,1,1]],.03);
   for(const[d,a,b]of[[.6,1300,3000],[.95,2600,1500]]){
     const g=gain(0,N.wet),o=osc('sine',a,g,t+d,t+d+.5);
     o.frequency.setValueAtTime(a,t+d);
     o.frequency.exponentialRampToValueAtTime(b,t+d+.3);
     env(g,t+d,.04,.035,.05,.3)
   }
 }),
 tone:live((t,f,v=.04,at=.01,dc=.4)=>soft(t,f,v,dc,N.fx)),pick:()=>api.play('grab'),store:()=>api.play('stored'),place:()=>api.play('build'),door:()=>api.play('hatch'),found:()=>api.play('place'),warn:()=>api.play('low'),alarm:()=>api.play('alarm')});
// for tests: run it without a speaker
api._offline=(ctx,fn)=>{make(ctx);on=true;N.master.gain.value=.95;fn(t=>{clock=t});clock=null};
/* Sound for a long film (js/game/aquarium.js). While it is drawn, slower or faster than real time, nothing is played: note(t) writes down
   which animal called at which second instead, and note(null) hands over that list. Afterwards score() plays the sea, one song and
   those calls into a buffer, much faster than real time. */
api.note=t=>{
  if(t==null){
    const L=noted||[];
    noted=null;
    return L
  }
  noted||=[];
  noted.t=t
};
// seconds for one turn of a song, to the end of its last round. The music starts at 1.5
api.turnOf=id=>{
  const k=songOf(id),S=SONGS[k],L=k?S.ch.length*S.n*S.beat:9;
  return Math.ceil(TURN/L)*L
};
// calls: [second, voice, what it was given], as from note(). s(t): what update() is told at that second.
// It is written a few seconds ahead at a time, because thousands of notes waiting for their turn make it slow
api.score=(id,sec,calls,s)=>{
  const C=new OfflineAudioContext(2,Math.ceil(sec*48000),48000),end=1.5+api.turnOf(id)-1.2,STEP=4;
  const all=()=>[A,N,T0,clock,on,track,heard,at4,since0,lair,wasLair,mine,ex,mac,was,bp,bar,mel,noted,{...vol}];
  const set=q=>{
    [A,N,T0,clock,on,track,heard,at4,since0,lair,wasLair,mine,ex,mac,was,bp,bar,mel,noted]=q;
    Object.assign(vol,q.at(-1))
  };
  let own=null,n=0,i=0;
  // the game's own sound is set aside for a moment, and put back before anything else runs
  const write=(to,first)=>{
    const game=all();
    try{
      if(own)set(own);
      if(first)first();
      for(;n*.1<Math.min(sec,to);n++){
        clock=n*.1;
        api.update(.1,{...s(clock),mute:clock>end});
        for(;i<calls.length&&calls[i][0]<clock+.1;i++)calls[i][1](Math.max(0,calls[i][0]),...calls[i][2])
      }
      own=all()
    }finally{set(game)}
  };
  write(STEP*2,()=>{
    N={};
    noted=null;
    on=true;
    clock=0;
    Object.assign(vol,{music:.75,sea:.7,fx:1.15});
    make(C);
    N.master.gain.value=.95;
    track=id;
    heard='';
    at4=since0=0;
    lair=wasLair=mine=false;
    ex={};
    mac={};
    was={}
  });
  let bad=null;
  for(let t=STEP;t<sec-STEP;t+=STEP)C.suspend(t).then(()=>{
    try{write(t+STEP*2)}catch(e){bad=e}
    C.resume()
  }).catch(e=>{bad=e});
  return C.startRendering().then(b=>{
    if(bad)throw bad;
    return b
  })
};
return api})();
