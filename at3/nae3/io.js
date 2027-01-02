'use strict';
function wav(r){
 const n=r.right?2:1,buf=new ArrayBuffer(44+r.data.length*n*2),v=new DataView(buf);
 const text=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
 const u=(i,x)=>v.setUint32(i,x,true),h=(i,x)=>v.setInt16(i,x,true);
 text(0,'RIFF');u(4,buf.byteLength-8);text(8,'WAVEfmt ');u(16,16);h(20,1);h(22,n);u(24,r.sr);u(28,r.sr*n*2);h(32,n*2);h(34,16);text(36,'data');u(40,buf.byteLength-44);
 for(let i=0,j=44;i<r.data.length;i++){h(j,r.data[i]*32767);j+=2;if(n===2){h(j,r.right[i]*32767);j+=2}}
 return buf
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data]));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function midi(score){
 const bytes=[],int=(v,n)=>{while(n--)bytes.push(v>>>(n*8)&255)},str=s=>bytes.push(...Array.from(s,c=>c.charCodeAt(0))),delta=v=>{if(v>=128)bytes.push((v>>7)|128);bytes.push(v&127)};
 str('MThd');int(6,4);int(0,2);int(1,2);int(480,2);str('MTrk');int(0,4);bytes.push(0,255,81,3);int(Math.round(60000000/score.bpm),3);
 bytes.push(0,255,88,4,score.meter,Math.log2(score.unit),24,8);
 for(const l of score.lines)for(const e of l.events){
  const k=e.midi+score.transpose;bytes.push(0,144,k,['rest','breath'].includes(e.kind)?0:94);delta(e.ticks);bytes.push(128,k,0)
 }
 bytes.push(0,255,47,0);new DataView((new Uint8Array(bytes)).buffer);
 const r=new Uint8Array(bytes);new DataView(r.buffer).setUint32(18,r.length-22);return r
}
function readMidi(buf){
 const v=new DataView(buf);let i=0;
 const read=n=>{let a=0;while(n--)a=a*256+v.getUint8(i++);return a};
 const delta=()=>{let x=0;for(let n=0;n<4;n++){const b=read(1);x=x*128+(b&127);if(b<128)return x}throw Error('MIDI-Zeit')};
 if(read(4)!==0x4d546864||read(4)!==6||read(2)!==0||read(2)!==1)throw Error('Nur einstimmiges MIDI Typ 0');
 const ppq=read(2);if(!ppq||ppq>=32768||read(4)!==0x4d54726b)throw Error('MIDI-Takt');
 const end=read(4)+i,events=[];let tick=0,last=0,key=null,bpm=100,meter=4,unit=4,status;
 const push=(kind,midi)=>{const ticks=Math.round((tick-last)*480/ppq);if(ticks)events.push({kind,midi,ticks});last=tick};
 while(i<end){
  tick+=delta();if(v.getUint8(i)>=128)status=read(1);
  if(status===255){const type=read(1),n=delta();if(type===81&&n===3)bpm=Math.round(60000000/read(3));else if(type===88&&n===4){meter=read(1);unit=2**read(1);i+=2}else i+=n;continue}
  if(!status||status>=240)throw Error('MIDI-Ereignis');
  const k=read(1),op=status>>4,vol=op===12||op===13?0:read(1);
  if(op===9&&vol){if(key!==null)throw Error('Mehrstimmige MIDI-Spur');push('rest',48);key=k}
  else if((op===8||op===9)&&k===key){push('note',k);key=null}
 }
 push('rest',48);if(!events.length||events.length>64||events.some(e=>e.midi<36||e.midi>76))throw Error('1–64 Ereignisse im Bereich C2–E5');
 return {title:'MIDI',version:1,ppq:480,bpm,meter,unit,transpose:0,lines:[{events,text:events.filter(e=>e.kind==='note').map(()=>'La').join(' '),split:'',chords:'Dm'}]}
}
globalThis.examples=`You were supposed to protect him.
Do you hear the crowd?
When the gates open, only one of us will walk away.
I have seen a thousand men die in this arena.
They promised me freedom. They lied.
Brother, I am afraid.
You have no idea what is waiting behind that gate.
My name will be remembered long after you are gone.
Welcome to Arena Theory.
Death is permanent.
I am not afraid. I am NOT afraid.
Please, I don't want to die.
Stand up. The crowd is watching.
I can barely breathe.
You killed my brother.
We made it. We actually made it.
Is that all you've got?
Tell my family that I tried.
Open the gates!
Look at me. Everything will be fine.
Brother... please... don't leave me.
[whisper] Do not move.
[angry] That was my shield!
The crowd has paid for blood. Mine was on sale.
Are you sure this is the way out?
Forty men went in. Three came home.
The medic says I have a fighting chance. He laughed.
We stand together.
Did you see his eyes?
Keep the left flank clear!
Wait for my signal.
Run!
Marcus, take my hand.
One more step and we are free.
Is anyone still alive?
They forgot to lock the gate.
No more games.
I would like to file a complaint.
That lion looks hungry.
I cannot feel my hands.
Stay with me until the bell.
They called him the undefeated. Briefly.
Do you remember the river?
I told you to duck.
Let the games begin!
You promised.
I know what I saw.
Hold the line!
The sand is cold tonight.
When the last bell rings and the torches go out, the man behind the mask will finally have a name.
We buried him at dawn.
I can hear them coming.`.split('\n')
