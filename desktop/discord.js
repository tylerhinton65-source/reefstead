// Shows the game on Discord: talks to the Discord app on this computer, never to the internet.
// The game says which line to show (js/game/discord.js). If Discord isn't running, or anything goes wrong, nothing happens and it tries again later.
// How Discord does this: https://docs.discord.com/developers/topics/rpc
const net=require('net'),path=require('path');
const HELLO=0,FRAME=1,CLOSE=2,PING=3,PONG=4;
const GAP=15000,   // Discord ignores changes that come too fast
  RETRY=30000;     // how often to look for Discord while it is closed
const where=n=>process.platform==='win32'?`\\\\?\\pipe\\discord-ipc-${n}`
  :path.join(process.env.XDG_RUNTIME_DIR||process.env.TMPDIR||'/tmp','discord-ipc-'+n);
const pack=(op,o)=>{
  const b=Buffer.from(JSON.stringify(o)),h=Buffer.alloc(8);
  h.writeInt32LE(op,0);
  h.writeInt32LE(b.length,4);
  return Buffer.concat([h,b])
};
const text=t=>typeof t==='string'&&t.trim().length>1?t.trim().slice(0,120):undefined;

// log(text) writes to log.txt. `gap` and `retry` are only changed by tests.
module.exports=(log=()=>{},{gap=GAP,retry=RETRY}={})=>{
  const start=Date.now();
  let want=null,sock=null,ready=false,id='',refused='',shown='',last=0,timer=null,n=0;
  const later=ms=>{
    clearTimeout(timer);
    timer=setTimeout(tick,ms);
    timer.unref&&timer.unref()
  };
  function drop(){
    const s=sock;
    sock=null;
    ready=false;
    shown='';
    if(s)s.destroy()
  }
  // Discord listens on one of ten doors: try each in turn
  function knock(door){
    if(door>9)return later(retry);
    const s=net.connect(where(door));
    let open=false,buf=Buffer.alloc(0);
    sock=s;
    s.on('connect',()=>{open=true;s.write(pack(HELLO,{v:1,client_id:id}))});
    s.on('error',()=>{}); // 'close' always follows
    s.on('close',()=>{
      if(sock!==s)return;
      drop();
      if(!want)return;
      if(open)later(retry);else knock(door+1)
    });
    s.on('data',d=>{
      buf=Buffer.concat([buf,d]);
      while(buf.length>=8){
        const op=buf.readInt32LE(0),len=buf.readInt32LE(4);
        if(len<0||len>1e6)return s.destroy();
        if(buf.length<8+len)return;
        let m={};
        try{m=JSON.parse(buf.subarray(8,8+len).toString('utf8'))||{}}catch(e){}
        buf=buf.subarray(8+len);
        hear(s,op,m)
      }
    })
  }
  function hear(s,op,m){
    if(sock!==s)return;
    if(op===PING)return s.write(pack(PONG,m));
    if(op===CLOSE){
      log('Discord closed the line: '+m.code+' '+m.message);
      if(m.code===4000)refused=id; // it doesn't know this ID, so don't keep asking
      return s.destroy()
    }
    if(op!==FRAME)return;
    if(m.evt==='READY'){ready=true;log('Discord: connected');return tick()}
    if(m.evt==='ERROR')log('Discord: '+(m.data&&m.data.message))
  }
  // Brings Discord in line with what the game wants to show
  function tick(){
    clearTimeout(timer);
    if(!want)return drop(); // hanging up takes the game off your profile
    if(sock&&id!==want.id)drop();
    id=want.id;
    if(refused===id)return;
    if(!sock)return knock(0);
    if(!ready||shown===want.line)return;
    const wait=last+gap-Date.now();
    if(wait>0)return later(wait);
    last=Date.now();
    shown=want.line;
    sock.write(pack(FRAME,{cmd:'SET_ACTIVITY',nonce:String(++n),args:{pid:process.pid,activity:{
      type:0,
      details:want.line,
      timestamps:{start},
      assets:{large_image:'porthole',large_text:'Gone to Atlantis'},
      instance:false
    }}}))
  }
  // show({id,line}) puts the game on your profile, show(null) takes it off
  return{show(q){
    try{
      const line=q&&text(q.line),ok=line&&/^\d{15,22}$/.test(q.id);
      const had=!!want;
      want=ok?{id:q.id,line}:null;
      if(!want||!had||sock)tick() // while Discord is closed, `retry` decides when to look again
    }catch(e){log('Discord: '+e.message)}
  }}
};
