// Keys of your own, and a controller. This one begins at the main menu, without start()
module.exports=async({p,phone,run,ONLY})=>{
  // keys of your own, and a controller. Nobody has one here, so the test pretends there is one
  const pad=`const GP=window.GP=window.GP||{id:'Xbox 360 Controller (XInput STANDARD GAMEPAD)',index:0,connected:true,mapping:'standard',buttons:Array.from({length:17},()=>({pressed:false,value:0})),axes:[0,0,0,0]},
      wrong=[],want=(ok,t)=>ok||wrong.push(t),$=i=>document.getElementById(i),S=(n=1)=>{for(let i=0;i<n;i++){PAD.step(1/30);if(!SAVES.held())F.step(1/30)}},
      B=(k,v)=>GP.buttons[PAD.BTN[k]]={pressed:!!v,value:v?1:0},tap=k=>{B(k,1);S(2);B(k,0);S(2)},axes=(...a)=>GP.axes=a;PAD.test=true;navigator.getGamepads=()=>window.noPad?[]:[GP];`;
  const controls=!phone&&(!ONLY||/controls|controller/.test(ONLY)),rest=n=>p.waitForTimeout(n);
  if(controls){
    await p.evaluate(`if($('saves')&&!$('saves').hidden)$('svClose').click();window.CK=Object.entries(localStorage).filter(e=>/^reefstead-controls/.test(e[0]));SAVES.fresh(JSON.parse(JSON.stringify(STARTS[1].s)));$('boot').style.display='none';for(let i=0;i<8;i++)FATHOM.step(1/30)`);await rest(400);
    await p.evaluate(`window.HK=[];window.hk=e=>HK.push(e.code);document.addEventListener('keydown',hk);KEYMAP.bind('KeyE','KeyU')`);await p.keyboard.press('u');await p.keyboard.press('k');
    await run('controls keys',pad+`document.removeEventListener('keydown',hk);want(HK[0]=='KeyE','U does not do what E did: '+HK);want(KEYMAP.name('KeyE')=='U','the hints do not say U');KEYMAP.all('{}');want(KEYMAP.name('KeyE')=='E','E did not come back');
      for(const k in KEYLESS)want(Object.values(LINES).flat().includes(k),'PAM no longer says: '+k);return{fail:wrong.join(', ')}`);
    await p.evaluate(`(()=>{const F=FATHOM;${pad}window.noPad=false;tap('A');S(9)})()`);await rest(500);
    await run('controller swims',pad+`want(PAD.on,'it did not wake');S(9);want(PAD.mode()=='play','not playing: '+PAD.mode());D.dry=false;D.in=false;D.p.set(40,H(40,40)+6,40);D.v.set(0,0,0);S(3);
      const a=D.p.clone(),y=D.yaw;axes(0,-1,0,0);S(40);axes(0,0,.8,0);S(15);axes(0,0,0,0);S(2);want(a.distanceTo(D.p)>1.5,'the left stick moved '+a.distanceTo(D.p));want(Math.abs(D.yaw-y)>.2,'the right stick does not turn');let felt=0;GP.vibrationActuator={playEffect:async()=>felt++};SOUND.play('chomp');want(felt==1,'a bump is not felt');KEYMAP.set('shake',false);SOUND.play('chomp');want(felt==1,'it shakes though that is off');KEYMAP.set('shake',true);return{fail:wrong.join(', ')}`);
    await run('controller map',pad+`tap('UP');want(INV.open&&INV.page=='map','no map')`+`;return{fail:wrong.join(', ')}`);await rest(400);
    await run('controller waypoint',pad+`S(4);axes(.7,-.2,0,0);S(5);axes(0,0,0,0);tap('A');want(/Waypoint/.test($('wcard').textContent),'no waypoint: '+$('wcard').textContent);tap('B');S(2);want(!INV.open,'B does not close the map');return{fail:wrong.join(', ')}`);await rest(400);
    await run('controller pause',pad+`S(10);tap('MENU');want(SAVES.paused(),'not paused');return{fail:wrong.join(', ')}`);await rest(400);
    await run('controller page',pad+`[...document.querySelectorAll('#mTabs button')].find(b=>b.textContent=='Controls').click();S(4);want(!$('mControls').hidden,'no Controls page');want(document.querySelectorAll('#mControls .bind').length>20,'too few lines');
      want(!$('padfoot').hidden&&$('padfoot').querySelector('.pk'),'no button pictures');const u=PADUI.at;tap('DOWN');want(PADUI.at&&PADUI.at!=u,'the D-pad does not move');
      const was=PAD.btnOf('use');PAD.bind('use',PAD.BTN.Y);want(PAD.btnOf('use')==PAD.BTN.Y&&PAD.btnOf('build')==was,'two buttons did not trade places');PAD.all('{}');return{fail:wrong.join(', ')}`);await rest(400);
    await run('controller gone',pad+`tap('MENU');S(4);want(!SAVES.paused(),'it stays paused');window.noPad=true;S(2);want(!PAD.on&&SAVES.paused(),'the game goes on without it');want(!document.querySelector('.keyed .pk'),'button pictures stay');SAVES.resume();return{fail:wrong.join(', ')}`);
    await p.evaluate(`PAD.test=false;for(const k of Object.keys(localStorage))if(/^reefstead-controls/.test(k))localStorage.removeItem(k);for(const[k,v]of CK)localStorage.setItem(k,v);if(!SAVES.paused())SAVES.goHome()`);await rest(400)
  }
};
