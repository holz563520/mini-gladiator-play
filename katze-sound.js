'use strict';
// KATZEN · LAUTE (KA8, künstlich erzeugt, WebAudio): Brüllen, Fauchen, Knurren, Schnurren, Prusten, Schmerzlaut, Todeslaut, dazu Drohknurren und Krallenwetzen.
// Vorlage hund-sound.js (gleiche Stimme: Sägezahn mit Zittern, Knarren, Atemrauschen, Formantfilter, Kompressor und Gewölbehall), eigenständig ohne DOG.
// Lautpaket je Bauart (Löwe, Tiger, Leopard „sägt“, Jaguar „hustet“, Puma schreit, Gepard zwitschert, Kleinkatzen miauen …), Tonhöhe nach Gewicht.
// Schnittstelle: KATZE.playSound(art, Katze, Lautstärke) (mit Abstand gegen Dauerbeschallung), KATZE.audio = {ac, play, playFor, render, resolve, allow, LAUTE}.
// Notausschalter: ?katzeLaute=0 (stumm, Reiter Laute im Katzen-Editor ausgeblendet).
(()=>{
const K=window.KATZE;if(!K)return;const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const OFF=(()=>{try{return new URLSearchParams(location.search).get('katzeLaute')==='0';}catch(e){return false;}})();
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}if(AC?.state==='suspended')AC.resume();return AC;}
const VOLUME=.3;// wie die Hunde
// Rauschen einmal je Tonumgebung (Hunde: bei jedem Laut neu), Ausschnitte daraus mit zufälligem Anfang
function noise(a){if(a._kn)return a._kn;const b=a.createBuffer(1,a.sampleRate*4,a.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=last*.6+(Math.random()*2-1)*.4;d[i]=last*1.6;}return a._kn=b;}
function nsrc(a,t0,dur){const s=a.createBufferSource();s.buffer=noise(a);s.loop=true;s.start(t0,Math.random()*3);s.stop(t0+dur+.1);return s;}
// Knarren: unregelmäßige Pulse, je Stärke und Takt einmal gerechnet (3 s, läuft im Kreis, zufälliger Anfang)
function fryBuf(a,fry,rate){const key=Math.round(fry*10)+':'+Math.round(rate/3),C=a._kfry||(a._kfry={});if(C[key])return C[key];const len=a.sampleRate*3,b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);let i=0;
 while(i<len){const per=Math.max(2,Math.floor(a.sampleRate/(rate*(.7+Math.random()*.6)))),on=Math.floor(per*(.25+Math.random()*.2));for(let j=0;j<on&&i+j<len;j++)d[i+j]=fry*(1-j/on);i+=per;}return C[key]=b;}
function bus(a){if(a._kbus)return a._kbus;const master=a.createGain();master.gain.value=VOLUME;master.connect(a.destination);const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(master);
 const len=Math.floor(a.sampleRate*1.4),ir=a.createBuffer(2,len,a.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*.5;}
 const rev=a.createConvolver();rev.buffer=ir;const wet=a.createGain();wet.gain.value=.22;rev.connect(wet).connect(comp);return a._kbus={dry:comp,rev};}
// Stimme (wie hund-sound.js): f0(u) Tonverlauf, fry Knarren, noise Atem, formants Mundraum, swell Lautstärkeverlauf
function voice(a,t0,dur,{f0,jitter=.02,fry=0,fryRate=30,noise:nz=.15,noiseF=1400,noiseQ=.8,formants,lp=4000,att=.012,rel=.15,peak=.8,swell=null,type='sawtooth'}){
 const B=bus(a),mix=a.createGain(),env=a.createGain(),filt=a.createBiquadFilter();filt.type='lowpass';filt.frequency.value=lp;mix.connect(filt).connect(env);env.connect(B.dry);const send=a.createGain();send.gain.value=.6;env.connect(send).connect(B.rev);
 const o=a.createOscillator();o.type=type;const n=Math.ceil(dur/.01);for(let i=0;i<=n;i++){const u=i/n;o.frequency.setValueAtTime(Math.max(16,f0(u)*(1+(Math.random()*2-1)*jitter)),t0+u*dur);}
 let src=o;if(fry){const am=a.createGain();am.gain.value=1-fry;const ps=a.createBufferSource();ps.buffer=fryBuf(a,fry,fryRate);ps.loop=true;ps.connect(am.gain);o.connect(am);src=am;ps.start(t0,Math.random()*2);ps.stop(t0+dur+.1);}
 for(const F of formants){const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=F.q;const g=a.createGain();g.gain.value=F.g;
  if(Array.isArray(F.f)){bp.frequency.setValueAtTime(F.f[0],t0);for(let i=1;i<F.f.length;i++)bp.frequency.linearRampToValueAtTime(F.f[i],t0+dur*i/(F.f.length-1));}else bp.frequency.value=F.f;src.connect(bp).connect(g).connect(mix);}
 if(nz){const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=noiseF;bp.Q.value=noiseQ;const g=a.createGain();g.gain.value=nz;nsrc(a,t0,dur).connect(bp).connect(g).connect(mix);}
 env.gain.setValueAtTime(.0001,t0);env.gain.exponentialRampToValueAtTime(peak,t0+att);
 if(swell)for(const [u,v] of swell)env.gain.linearRampToValueAtTime(Math.max(.0001,peak*v),t0+u*dur);
 env.gain.setValueAtTime(peak*.55,t0+Math.max(att,dur-rel));env.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.start(t0);o.stop(t0+dur+.05);}
// reines Rauschen (Fauchen, Prusten, Krallen): Band, Lautstärke über Punkte [Zeit s, Wert]
function hissN(a,t0,dur,{f=3000,q=.7,hp=0,pts,peak=.7}){const B=bus(a),bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;const e=a.createGain();let n=nsrc(a,t0,dur);
 if(hp){const h=a.createBiquadFilter();h.type='highpass';h.frequency.value=hp;n.connect(h);n=h;}n.connect(bp).connect(e);e.connect(B.dry);const s=a.createGain();s.gain.value=.4;e.connect(s).connect(B.rev);
 e.gain.setValueAtTime(.0001,t0);for(const [u,v] of pts)e.gain.linearRampToValueAtTime(Math.max(.0001,v*peak),t0+u);e.gain.linearRampToValueAtTime(.0001,t0+dur);}
function thump(a,t0,f,dur,g){const B=bus(a),o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.4,t0);o.frequency.exponentialRampToValueAtTime(f,t0+dur*.6);const e=a.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+.01);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(e).connect(B.dry);o.start(t0);o.stop(t0+dur+.02);}

// ---------------------------------------------------------------- Lautpakete
// roar: Art des Brüllens (null = kann nicht brüllen, dann alt), alt: Ersatz für Brüllen, chuff: prustet, purr: schnurrt, tone: Stimmfarbe (1 = Löwe)
const PACK={A:{roar:'lion',chuff:0,purr:0,tone:1},B:{roar:'tiger',chuff:1,purr:0,tone:1.04},C:{roar:'saw',chuff:0,purr:0,tone:1.1},D:{roar:'cough',chuff:1,purr:0,tone:.96},
 E:{roar:null,alt:'yowl',chuff:1,purr:1,tone:1.05},F:{roar:null,alt:'scream',chuff:0,purr:1,tone:1},G:{roar:null,alt:'chirp',chuff:0,purr:1,tone:1.1},H:{roar:null,alt:'yowl',chuff:0,purr:1,tone:1},
 I:{roar:null,alt:'yowl',chuff:0,purr:0,tone:.85},J:{roar:'lion',chuff:0,purr:0,tone:.95},K:{roar:'lion',chuff:0,purr:0,tone:1}};
// Einzelne Sorten: Ngandong-Tiger brüllt wie ein Tiger, Amerikanischer Gepard zwitschert, Tigon (Tigervater) prustet
const PACK_ID={ngandong:{roar:'tiger',chuff:1,purr:0,tone:.95},americancheetah:PACK.G,tigon:{roar:'tiger',chuff:1,purr:0,tone:1.02},liger:{roar:'lion',chuff:1,purr:0,tone:.98}};
const packOf=D=>{const id=typeof D==='string'?D:D?.breed;return PACK_ID[id]||PACK[K.breed(id).bauart]||PACK.A;};
const LAUTE=[['roar','Brüllen','roars'],['hiss','Fauchen','hisses'],['growl','Knurren','growls'],['snarl','Drohknurren','snarls'],['purr','Schnurren','purrs'],['chuff','Prusten','chuffs'],['pain','Schmerzlaut','cries out in pain'],['death','Todeslaut','dies'],['scratch','Krallen wetzen','scratches']];
const ALT_DE={scream:'Schrei (Puma)',chirp:'Zwitschern (Gepard)',yowl:'Miauen und Jaulen',huff:'Schnauben',rumble:'leises Brummen',purr:'Schnurren',chuff:'Prusten'};
// Welcher Laut wirklich erklingt: Brüllen nur Löwe, Tiger, Leopard, Jaguar; Großkatzen schnurren nicht (Prusten oder Brummen); Prusten nur Tiger, Jaguar, Schnee- und Nebelparder
function resolve(kind,D){const P=packOf(D);
 if(kind==='roar')return P.roar?'roar':P.alt;if(kind==='purr')return P.purr?'purr':P.chuff?'chuff':'rumble';if(kind==='chuff')return P.chuff?'chuff':'huff';return kind;}
// Tonhöhe: Grundton fällt mit der Masse (Kubikwurzel), schwere Katze der Sorte etwas tiefer
const scaleOf=D=>{const B=K.breed(D?.breed),kg=D?.weight||B.kg0;return cl(Math.pow(200/kg,1/3),.6,2.8)/(packOf(D).tone||1);};

function play(kind,sc=1,vol=1,P=PACK.A,a=ac()){if(!a)return 0;const t0=a.currentTime+.01,v=vol,R=()=>.95+Math.random()*.1;let T=0;
 if(kind==='roar'){const F=130*sc*R();
  if(P.roar==='lion'||P.roar==='tiger'){const tg=P.roar==='tiger',d=tg?1.9:1.6;// ein langer Ruf: Mund öffnet (Formanten steigen), Ton steigt und fällt
   voice(a,t0,d,{f0:u=>F*(tg?.62:.7)*(1+.75*Math.sin(Math.PI*Math.pow(u,tg?.8:.65)))*(1+.04*Math.sin(u*TAU*5)),jitter:.05,fry:tg?.5:.4,fryRate:F*.35,noise:tg?.55:.35,noiseF:700,att:.12,rel:.5,peak:.95*v,lp:2600,
    formants:[{f:[260,520,640,420],q:2.5,g:1.3},{f:[700,1100,1250,800],q:3.5,g:.6},{f:2200,q:6,g:.15},{f:180,q:2,g:.7}],swell:[[.15,.7],[.45,1],[.8,.7]]});
   thump(a,t0+.1,50*sc,.5,.5*v);T=d;
   if(!tg){let t=d+.35;const n=5+Math.floor(Math.random()*3);for(let i=0;i<n;i++){const g=.32-i*.015;// danach die „Grunzer“ des Löwen, immer schneller und leiser
    voice(a,t0+t,g,{f0:u=>F*.6*(1+.4*Math.sin(Math.PI*u)),jitter:.05,fry:.55,fryRate:F*.3,noise:.4,noiseF:600,att:.04,rel:.18,peak:.8*v*(1-i/(n+3)),lp:1800,formants:[{f:[300,480,300],q:2.5,g:1.2},{f:800,q:3.5,g:.5}]});t+=g+.36-i*.03;}T=t;}
   else{voice(a,t0+d+.5,1.1,{f0:u=>F*.55*(1+.5*Math.sin(Math.PI*u)),jitter:.06,fry:.55,fryRate:F*.3,noise:.6,noiseF:650,att:.08,rel:.4,peak:.7*v,lp:2200,formants:[{f:[260,520,360],q:2.5,g:1.2},{f:[700,1100,700],q:3.5,g:.6}]});T=d+1.6;}}
  else if(P.roar==='saw'){let t=0;const n=10+Math.floor(Math.random()*5);// Leopard: „Sägen“, rau beim Aus- (laut, tief) und Einatmen (leise, höher)
   for(let i=0;i<n;i++){const ex=i%2===0,g=ex?.22:.17;voice(a,t0+t,g,{f0:u=>F*(ex?.75:.95)*(1+.25*Math.sin(Math.PI*u)),jitter:.08,fry:.75,fryRate:F*.22,noise:ex?.6:.8,noiseF:ex?900:1300,att:.03,rel:.1,peak:(ex?.85:.45)*v,lp:2400,formants:[{f:ex?420:560,q:2.5,g:1.2},{f:ex?1000:1300,q:3.5,g:.5}]});t+=g+(ex?.05:.12);}T=t;}
  else{let t=0;const n=5+Math.floor(Math.random()*4);// Jaguar: tiefe, heisere Huster
   for(let i=0;i<n;i++){voice(a,t0+t,.24,{f0:u=>F*.7*(1.15-u*.4),jitter:.07,fry:.7,fryRate:F*.25,noise:.7,noiseF:800,att:.015,rel:.12,peak:.9*v,lp:2000,formants:[{f:380,q:2.5,g:1.3},{f:950,q:3.5,g:.5}]});thump(a,t0+t,46*sc,.18,.45*v);t+=.24+.3+Math.random()*.08;}T=t;}}
 else if(kind==='scream'){const F=600*sc*R(),d=1.5;// Puma: schriller, langer Schrei
  voice(a,t0,d,{f0:u=>F*(u<.25?1+u*1.4:1.35-(u-.25)*.75),jitter:.05,fry:.3,fryRate:70,noise:.25,noiseF:2500,att:.05,rel:.45,peak:.75*v,lp:5000,formants:[{f:[900,1400,1100],q:3,g:1},{f:2600,q:5,g:.6},{f:4000,q:8,g:.15}],swell:[[.2,1],[.7,.8]]});T=d;}
 else if(kind==='chirp'){let t=0;const F=950*sc*R(),n=3+Math.floor(Math.random()*3);// Gepard: helles Zwitschern wie ein Vogel
  for(let i=0;i<n;i++){voice(a,t0+t,.13,{f0:u=>F*(.8+u*.7),jitter:.01,noise:.05,noiseF:3000,att:.01,rel:.06,peak:.5*v,lp:6000,type:'triangle',formants:[{f:[1200,2000],q:4,g:1.2},{f:3200,q:6,g:.3}]});t+=.13+.12;}T=t;}
 else if(kind==='yowl'){const F=300*sc*R(),d=.95;// Kleinkatzen, Schnee- und Nebelparder, Säbelzahn: „Mrrauu“ (bei Großen tief wie ein Stöhnen)
  voice(a,t0,d,{f0:u=>F*(u<.3?.85+u:1.15-(u-.3)*.55),jitter:.03,fry:.2,fryRate:50,noise:.15,noiseF:1800,att:.05,rel:.3,peak:.6*v,lp:4500,formants:[{f:[500,1100,700],q:3,g:1.1},{f:[1500,2200,1600],q:5,g:.5},{f:3200,q:8,g:.1}]});T=d;}
 else if(kind==='growl'||kind==='snarl'||kind==='rumble'){const sn=kind==='snarl',ru=kind==='rumble',d=sn?.6:ru?1.4:1.6+Math.random()*.6,F=(sn?62:48)*sc*R();// Knurren tief aus der Brust, Drohknurren offen mit Zähnen
  voice(a,t0,d,{f0:u=>F*(1+.08*Math.sin(u*TAU*2.4)+(sn?u*.3:0)),jitter:.07,fry:.75,fryRate:sn?38:24,noise:sn?.35:.12,noiseF:sn?1600:800,att:sn?.04:.3,rel:.3,peak:(ru?.35:sn?.8:.65)*v,lp:sn?2800:ru?700:1600,
   formants:[{f:sn?520:300,q:3,g:1.1},{f:sn?1250:720,q:4,g:.45},{f:2100,q:7,g:.1}],swell:sn?null:[[.25,1],[.5,.6],[.65,1],[.9,.7]]});
  if(sn)hissN(a,t0,d,{f:2600*Math.min(1.4,sc),q:.6,pts:[[.03,.5],[d*.5,.35],[d*.9,.2]],peak:.5*v});T=d;}
 else if(kind==='hiss'){const d=.75+Math.random()*.2,f=cl(2200*sc,1500,5200);// Fauchen: Spucken am Anfang, dann zischender Atem
  hissN(a,t0,d,{f,q:.6,hp:900,pts:[[.008,1],[.05,.45],[.12,.8],[d*.7,.6]],peak:.8*v});thump(a,t0,70*sc,.08,.3*v);T=d;}
 else if(kind==='purr'){const d=3.2,f=cl(24*Math.pow(sc,.3),18,30);// Schnurren: 25 Pulse je Sekunde, lauter beim Aus-, leiser beim Einatmen
  const B=bus(a),o=a.createOscillator();o.type='sawtooth';o.frequency.value=f;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const e=a.createGain();o.connect(lp).connect(e);
  const am=a.createGain();am.gain.value=.4;const lfo=a.createOscillator();lfo.frequency.value=f;const lg=a.createGain();lg.gain.value=.6;lfo.connect(lg).connect(am.gain);
  const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=260*Math.sqrt(sc);bp.Q.value=1.5;nsrc(a,t0,d).connect(bp).connect(am).connect(e);e.connect(B.dry);
  e.gain.setValueAtTime(.0001,t0);const pk=.55*v;for(let t=0;t<d;t+=1.6){e.gain.linearRampToValueAtTime(pk,t0+t+.15);e.gain.linearRampToValueAtTime(pk*.8,t0+t+.8);e.gain.linearRampToValueAtTime(pk*.35,t0+t+.95);e.gain.linearRampToValueAtTime(pk*.4,t0+t+1.5);}
  e.gain.linearRampToValueAtTime(.0001,t0+d);o.start(t0);lfo.start(t0);o.stop(t0+d+.05);lfo.stop(t0+d+.05);T=d;}
 else if(kind==='chuff'){let t=0;const n=2+Math.floor(Math.random()*3);// Prusten (Tiger zur Begrüßung): weiches „prrff“ durch die Nase, Lippen flattern
  for(let i=0;i<n;i++){voice(a,t0+t,.2,{f0:()=>40*sc,jitter:.1,fry:.9,fryRate:30,noise:1,noiseF:650*Math.sqrt(sc),noiseQ:1.2,att:.015,rel:.12,peak:.55*v,lp:1400,formants:[{f:400,q:2,g:.5}]});t+=.2+.14;}T=t;}
 else if(kind==='huff'){// Schnauben: ein kurzer Atemstoß
  voice(a,t0,.25,{f0:()=>70*sc,jitter:.08,fry:.8,fryRate:22,noise:.9,noiseF:700,att:.015,rel:.15,peak:.45*v,lp:1100,formants:[{f:420,q:2,g:.6},{f:900,q:3,g:.3}]});T=.25;}
 else if(kind==='pain'){const F=210*sc*R(),d=.38;// Schmerzlaut: kurzes, heiseres Aufbrüllen (Kleinkatzen kreischen höher)
  voice(a,t0,d,{f0:u=>F*(u<.2?1+u*2.5:1.5-(u-.2)*1.1),jitter:.06,fry:.45,fryRate:F*.3,noise:.4,noiseF:1500,att:.01,rel:.15,peak:.85*v,lp:3800,formants:[{f:[700,900,600],q:3,g:1.1},{f:1500,q:5,g:.45},{f:2600,q:8,g:.12}]});T=d;}
 else if(kind==='death'){const F=150*sc*R(),d=2.3;// Todeslaut: langes, fallendes Stöhnen, die Stimme bricht ins Knarren, dann der letzte Atem
  voice(a,t0,d,{f0:u=>F*(u<.1?1+u*3:1.3-(u-.1)*.75),jitter:.06,fry:.35,fryRate:F*.25,noise:.3,noiseF:900,att:.04,rel:.8,peak:.75*v,lp:2600,formants:[{f:[650,450,280],q:2.5,g:1.1},{f:[1200,800,600],q:4,g:.45}],swell:[[.15,1],[.6,.6],[.9,.3]]});
  hissN(a,t0+d-.2,.9,{f:700*Math.sqrt(sc),q:.9,pts:[[.15,.4],[.6,.15]],peak:.5*v});T=d+.7;}
 else if(kind==='scratch'){let t=0;for(let i=0;i<4;i++){hissN(a,t0+t,.14,{f:3500,q:1.4,hp:1500,pts:[[.02,.8],[.1,.5]],peak:.35*v});thump(a,t0+t,110,.05,.12*v);t+=.2+Math.random()*.06;}T=t;}
 return T;}
// Laut einer bestimmten Katze: Ersatz nach Sorte (resolve), Tonhöhe nach Gewicht, kleine Streuung
function playFor(kind,D,vol=1,a){const k=resolve(kind,D);return play(k,scaleOf(D)*(.97+Math.random()*.06),vol*(k==='rumble'?.8:1),packOf(D),a);}
// Für Editor und Tests: Laut ohne Lautsprecher rechnen (OfflineAudioContext), liefert {buf, kind, dur}
function render(kind,D,sr=22050){const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!O)return Promise.resolve(null);const k=resolve(kind,D),a=new O(1,Math.ceil(sr*8),sr);
 const dur=play(k,scaleOf(D),1,packOf(D),a);return a.startRendering().then(buf=>({buf,kind:k,dur}));}
// nicht aufdringlich (wie bei den Hunden): höchstens ein Laut alle 0,7 s (Schmerz und Tod ausgenommen), dieselbe Art derselben Katze seltener
const lastS={},GAP={roar:4000,purr:6000,growl:2500,chuff:3000,scratch:1500};let lastAny=-1e9;
function allow(kind,key){const n=performance.now();if(kind!=='pain'&&kind!=='death'&&n-lastAny<700)return false;if(n-(lastS[key]??-1e9)<(GAP[kind]||600))return false;lastS[key]=n;lastAny=n;return true;}
K.audio={ac,play,playFor,render,resolve,allow,packOf,scaleOf,LAUTE,ALT_DE,off:OFF};
K.playSound=(kind,D,vol=1)=>{if(OFF||!D)return;if(!allow(kind,(D.id||D.breed)+':'+kind))return;playFor(kind,D,vol);};
})();
