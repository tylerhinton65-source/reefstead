// Records every song of js/sound.js into a file, exactly as the player in the pause menu plays it, for the music page (music/).
//   node tools/music/render.js /tmp/songs          all of them, or add ids: ... /tmp/songs jelly leap
// It needs Playwright and ffmpeg. The wandering moods are made up as they go, so each recording is one take.
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const[out,...only]=process.argv.slice(2),src=fs.readFileSync(path.join(__dirname,'../../js/sound.js'),'utf8'),RATE=44100;
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  const b=await chromium.launch(),list=await b.newPage();
  const L=await list.evaluate(s=>new Function(s+';return SOUND')().tracks,src);
  const todo=L.filter(q=>!only.length||only.includes(q.id));
  const one=async({id})=>{
    const p=await b.newPage();
    const r=await p.evaluate(async([src,id,RATE])=>{
      let go;
      window.setInterval=f=>{go=f;return 1}; // the player's own timer, called by hand below
      const S=new Function(src+';return SOUND')(),end=S.turnOf(id),sec=end+9,C=new OfflineAudioContext(2,sec*RATE,RATE);
      const wait=C.suspend.bind(C),on=C.resume.bind(C);
      C.resume=C.suspend=()=>Promise.resolve(); // the player asks for these too, and must not get them
      S.track(id);
      // written a few seconds ahead at a time: thousands of notes waiting for their turn make it very slow
      let set,t=0;
      const write=to=>{for(;t<Math.min(to,end-.5);t+=.1){set(t);go()}};
      S._offline(C,f=>{set=f;set(0);S.listen(true);write(6)});
      for(let k=4;k<end;k+=4)wait(k).then(()=>{write(k+6);on()});
      const B=await C.startRendering(),i=new Int16Array(B.length*2);
      for(let c=0;c<2;c++)B.getChannelData(c).forEach((x,k)=>{i[k*2+c]=Math.max(-1,Math.min(1,x))*32767});
      if(S.track()!=id)throw new Error(id+' ran on into the next song');
      const u=new Uint8Array(i.buffer);
      let s='';
      for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode(...u.subarray(k,k+32768));
      return btoa(s)
    },[src,id,RATE]);
    await p.close();
    const raw=path.join(out,id+'.raw');
    fs.writeFileSync(raw,Buffer.from(r,'base64'));
    encode(['-f','s16le','-ar',RATE,'-ac',2,'-i',raw],id);
    fs.unlinkSync(raw)
  };
  for(let q;q=todo.splice(0,3),q.length;)await Promise.all(q.map(one));
  await b.close()
})();
// 96k is plenty: the player's filter takes away what is above 3,400 Hz. All equally loud, so a quiet song doesn't lose votes for being quiet
function encode(input,id){
  const cut='silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.2,areverse,silenceremove=start_periods=1:start_threshold=-55dB,afade=d=2.5,areverse';
  const m=require('child_process').spawnSync('ffmpeg',['-hide_banner',...input.map(String),'-af',cut+',ebur128=peak=true','-f','null','-'],{encoding:'utf8'}).stderr;
  const I=+m.match(/I:\s+(-?[\d.]+) LUFS\s+Threshold/)[1],db=-17-I;
  execFileSync('ffmpeg',['-v','error','-y',...input.map(String),'-vn','-af',`${cut},volume=${db}dB,alimiter=limit=.89:level=0`,'-ar','44100','-c:a','aac','-b:a','96k','-movflags','+faststart',path.join(out,id+'.m4a')]);
  console.log(id,'was',I,'LUFS')
}
if(only[0]=='--file')encode(['-i',only[1]],only[2]); // a finished recording: --file song.mp3 name
