/* Long films with sound (js/game/aquarium.js): puts pictures and sound that are already packed into one .mp4 file. An hour is several
   gigabytes, so the pieces are Blobs, which the browser keeps on the disk, and only the lists of where everything is stay in memory.
   LONGFILM.track(kind, codec, facts) makes an empty track, track.add([{data,key}]) puts one piece at its end, track.again(6) repeats it, and
   LONGFILM.file([video, audio]) gives the finished file. Pieces of about two seconds, so sound and picture lie side by side in it. */
const LONGFILM=(()=>{
const RATE={video:60000,audio:48000};
const text=s=>new TextEncoder().encode(s);
const n8=(...L)=>new Uint8Array(L);
const n16=(...L)=>new Uint8Array(L.flatMap(n=>[n>>8&255,n&255]));
// a list of 32 bit numbers. They can be hundreds of thousands long, so no spreading
function n32(...L){
  const a=L.length==1&&typeof L[0]!='number'?L[0]:L,d=new DataView(new ArrayBuffer(a.length*4));
  for(let i=0;i<a.length;i++)d.setUint32(i*4,a[i]);
  return new Uint8Array(d.buffer)
}
function n64(a){
  const d=new DataView(new ArrayBuffer(a.length*8));
  a.forEach((n,i)=>d.setBigUint64(i*8,BigInt(n)));
  return new Uint8Array(d.buffer)
}
function join(L){
  const out=new Uint8Array(L.reduce((a,p)=>a+p.length,0));
  let at=0;
  for(const p of L){
    out.set(p,at);
    at+=p.length
  }
  return out
}
const box=(name,...L)=>{const b=join(L);return join([n32(b.length+8),text(name),b])};
const full=(name,flags,...L)=>box(name,n32(flags),...L); // version 0
const MATRIX=n32(0x10000,0,0,0,0x10000,0,0,0,0x40000000);

/* facts for video: w, h, fps, extra (what the decoder needs), color. For audio: extra. each: how much time one packed bit lasts */
function track(kind,codec,facts){
  const q={kind,codec,facts,each:kind=='video'?RATE.video/facts.fps:codec=='aac'?1024:960,pieces:[],sizes:[],keys:[],bytes:0};
  q.add=L=>{
    if(!L.length)return;
    const blob=new Blob(L.map(f=>f.data));
    q.pieces.push({blob,n:L.length,size:blob.size});
    q.bytes+=blob.size;
    for(const f of L){
      q.sizes.push(f.data.length);
      if(f.key)q.keys.push(q.sizes.length)
    }
  };
  // the whole track so many times one after the other. A Blob can lie in the file more than once, so this takes no room until it is saved
  q.again=times=>{
    const one={pieces:[...q.pieces],sizes:[...q.sizes],keys:[...q.keys],bytes:q.bytes};
    for(let i=1;i<times;i++){
      const n=one.sizes.length*i;
      q.pieces=q.pieces.concat(one.pieces);
      q.sizes=q.sizes.concat(one.sizes);
      q.keys=q.keys.concat(one.keys.map(k=>k+n));
      q.bytes+=one.bytes
    }
  };
  Object.defineProperty(q,'seconds',{get:()=>q.sizes.length*q.each/RATE[kind]});
  return q
}
// how the colors were turned into video, so every player turns them back the same way
function color(c){
  if(!c)return[];
  const P={bt709:1,bt470bg:5,smpte170m:6},M={rgb:0,...P},R={bt709:1,smpte170m:6,'iec61966-2-1':13};
  return[box('colr',text('nclx'),n16(P[c.primaries]??2,R[c.transfer]??2,M[c.matrix]??2),n8(c.fullRange?128:0))]
}
// length of what follows, the way the sound's own box wants it
const part=(tag,b)=>join([n8(tag,128,128,128,b.length),b]);
function sample({kind,codec,facts:f}){
  const head=join([new Uint8Array(6),n16(1)]);
  if(kind=='video'){
    const look=join([head,new Uint8Array(16),n16(f.w,f.h),n32(0x480000,0x480000,0),n16(1),new Uint8Array(32),n16(24,65535)]);
    return codec=='avc1'?box('avc1',look,box('avcC',f.extra),...color(f.color))
      :box('vp09',look,full('vpcC',0x1000000,n8(0,41,0x82,2,2,2),n16(0)),...color(f.color))
  }
  const ear=join([head,new Uint8Array(8),n16(2,16,0,0),n32(RATE.audio*65536)]);
  if(codec=='aac'){
    const es=join([n16(0),n8(0),part(4,join([n8(0x40,0x15,0,0,0),n32(256000,192000),part(5,f.extra)])),part(6,n8(2))]);
    return box('mp4a',ear,full('esds',0,part(3,es)))
  }
  const e=f.extra,lead=e&&e.length>=12?e[10]|e[11]<<8:312;
  return box('Opus',ear,box('dOps',n8(0,2),n16(lead),n32(RATE.audio),n16(0),n8(0)))
}
// runs of pieces that hold equally much: [first piece, how much, 1]
function runs(q){
  const L=[];
  q.pieces.forEach((p,i)=>{if(!i||q.pieces[i-1].n!=p.n)L.push(i+1,p.n,1)});
  return L
}
function describe(q,id,at){
  const v=q.kind=='video',long=q.sizes.length*q.each,ms=Math.round(q.seconds*1000);
  return box('trak',
    full('tkhd',3,n32(0,0,id,0,ms,0,0),n16(0,0,v?0:256,0),MATRIX,n32(v?q.facts.w*65536:0,v?q.facts.h*65536:0)),
    box('mdia',
      full('mdhd',0,n32(0,0,RATE[q.kind],long),n16(0x55C4,0)),
      full('hdlr',0,n32(0),text(v?'vide':'soun'),new Uint8Array(12),text(v?'Picture\0':'Sound\0')),
      box('minf',v?full('vmhd',1,new Uint8Array(8)):full('smhd',0,new Uint8Array(4)),
        box('dinf',full('dref',0,n32(1),full('url ',1))),
        box('stbl',
          full('stsd',0,n32(1),sample(q)),
          full('stts',0,n32(1,q.sizes.length,q.each)),
          ...v?[full('stss',0,n32(q.keys.length),n32(q.keys))]:[],
          full('stsc',0,n32(runs(q).length/3),n32(runs(q))),
          full('stsz',0,n32(0,q.sizes.length),n32(q.sizes)),
          full('co64',0,n32(at.length),n64(at))))))
}
function file(T){
  T=T.filter(q=>q&&q.sizes.length);
  // everything in the order it is needed: a piece goes where its first moment is
  const all=T.flatMap(q=>{
    let n=0;
    return q.pieces.map((p,i)=>{
      const o={q,i,p,t:n*q.each/RATE[q.kind]};
      n+=p.n;
      return o
    })
  }).sort((a,b)=>a.t-b.t);
  const lists=new Map(T.map(q=>[q,q.pieces.map(()=>0)]));
  const top=box('ftyp',text('isom'),n32(512),text('isomiso2mp41'));
  const about=()=>box('moov',
    full('mvhd',0,n32(0,0,1000,Math.round(Math.max(...T.map(q=>q.seconds))*1000),0x10000),n16(256,0),n32(0,0),MATRIX,new Uint8Array(24),n32(T.length+1)),
    ...T.map((q,i)=>describe(q,i+1,lists.get(q))));
  // the list of places is always equally long, so it can be made once to know its size, and again with the right numbers
  let at=top.length+about().length+16;
  const size=all.reduce((a,o)=>a+o.p.size,16);
  for(const o of all){
    lists.get(o.q)[o.i]=at;
    at+=o.p.size
  }
  return new Blob([top,about(),n32(1),text('mdat'),n64([size]),...all.map(o=>o.p.blob)],{type:'video/mp4'})
}
return{track,file}})();
