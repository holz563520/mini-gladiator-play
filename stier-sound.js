'use strict';
// STIERE · LAUTE (künstlich erzeugt, WebAudio, ST10): Muhen, Brüllen, Schnauben, Scharren, Schmerzlaut, Todeslaut. Yak und Kaffernbüffel grunzen statt zu muhen.
// Lautpaket je Rasse aus Bauart und Gewicht (STIER.audio.profileOf), Tonhöhe nach Gewicht des Tiers, der Ochse etwas höher und ruhiger. Vorlage: hund-sound.js.
// Schnittstelle: STIER.audio = {ac, bus, play, playFor, allow, profileOf, pitchOf, KINDS}. Wann gespielt wird, entscheidet der Benutzer (bis Phase D nur der Stier-Editor, Reiter Laute).
// Wird nur geladen, wenn ein Rind gebraucht wird. Notausschalter: ?stierLaut=0 (alle Laute stumm).
(()=>{
const S=window.STIER;if(!S)return;const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2;
const OFF=(()=>{try{return new URLSearchParams(location.search).get('stierLaut')==='0';}catch(e){return false;}})();
let AC=null;const lastS={};
function ac(){if(OFF)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}if(AC?.state==='suspended')AC.resume();return AC;}
const VOLUME=.3;
// Ein Rauschpuffer für alles (4 s), wird mit zufälligem Versatz abgespielt: kein neuer Puffer je Laut
function noise(a){if(a._stNoise)return a._stNoise;const b=a.createBuffer(1,a.sampleRate*4,a.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;last=last*.6+w*.4;d[i]=last*1.6;}return a._stNoise=b;}
function noiseSrc(a,t0,dur){const s=a.createBufferSource();s.buffer=noise(a);s.start(t0,Math.random()*Math.max(0,3.9-dur),dur+.1);return s;}
// Ausgang wie bei den Hunden: Kompressor gegen Übersteuern, etwas Raumhall (Arena, Stall)
function bus(a){if(a._stBus)return a._stBus;const master=a.createGain();master.gain.value=VOLUME;master.connect(a.destination);const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(master);
 const len=Math.floor(a.sampleRate*1.4),ir=a.createBuffer(2,len,a.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2)*.5;}
 const rev=a.createConvolver();rev.buffer=ir;const wet=a.createGain();wet.gain.value=.22;rev.connect(wet).connect(comp);return a._stBus={dry:comp,rev};}
// Stimme (aus hund-sound.js): Sägezahn mit Zittern, Knarren (Stimmbänder flattern), Atemrauschen, Maul und Rachen als Formantfilter; lp darf wandern (Maul geht auf und zu)
function voice(a,t0,dur,{f0,jitter=.02,fry=0,fryRate=30,noise:nz=.15,noiseF=1200,formants,lp=3000,att=.03,rel=.25,peak=.8,swell=null}){
 const B=bus(a),mix=a.createGain(),env=a.createGain(),filt=a.createBiquadFilter();filt.type='lowpass';
 if(Array.isArray(lp)){filt.frequency.setValueAtTime(lp[0],t0);for(let i=1;i<lp.length;i++)filt.frequency.linearRampToValueAtTime(lp[i],t0+dur*i/(lp.length-1));}else filt.frequency.value=lp;
 mix.connect(filt).connect(env);env.connect(B.dry);const send=a.createGain();send.gain.value=.6;env.connect(send).connect(B.rev);
 const o=a.createOscillator();o.type='sawtooth';const n=Math.ceil(dur/.015);for(let i=0;i<=n;i++){const u=i/n;o.frequency.setValueAtTime(Math.max(16,f0(u)*(1+(Math.random()*2-1)*jitter)),t0+u*dur);}
 let src=o;if(fry){const am=a.createGain();am.gain.value=1-fry;const len=Math.ceil(a.sampleRate*(dur+.1)),pb=a.createBuffer(1,len,a.sampleRate),d=pb.getChannelData(0);let i=0;
  while(i<len){const per=Math.floor(a.sampleRate/(fryRate*(.7+Math.random()*.6))),on=Math.floor(per*(.25+Math.random()*.2));for(let j=0;j<on&&i+j<len;j++)d[i+j]=fry*(1-j/on);i+=per;}
  const ps=a.createBufferSource();ps.buffer=pb;ps.connect(am.gain);o.connect(am);src=am;ps.start(t0);ps.stop(t0+dur+.1);}
 for(const F of formants){const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=F.q;const g=a.createGain();g.gain.value=F.g;
  if(Array.isArray(F.f)){bp.frequency.setValueAtTime(F.f[0],t0);for(let i=1;i<F.f.length;i++)bp.frequency.linearRampToValueAtTime(F.f[i],t0+dur*i/(F.f.length-1));}else bp.frequency.value=F.f;src.connect(bp).connect(g).connect(mix);}
 if(nz){const ns=noiseSrc(a,t0,dur),bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=noiseF;bp.Q.value=.8;const g=a.createGain();g.gain.value=nz;ns.connect(bp).connect(g).connect(mix);}
 env.gain.setValueAtTime(.0001,t0);env.gain.exponentialRampToValueAtTime(peak,t0+att);
 if(swell)for(const [u,v] of swell)env.gain.linearRampToValueAtTime(peak*v,t0+u*dur);
 env.gain.setValueAtTime(peak*.5,t0+dur-rel);env.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.start(t0);o.stop(t0+dur+.05);}
// Tiefer Schlag (Brustkorb beim Brüllen, Huf auf dem Boden)
function thump(a,t0,f,dur,g){const B=bus(a),o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.5,t0);o.frequency.exponentialRampToValueAtTime(f,t0+dur*.6);const e=a.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+.008);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(e).connect(B.dry);o.start(t0);o.stop(t0+dur+.02);}
// Gefiltertes Rauschen mit Hüllkurve (Atem, Sand, Röcheln); am: Flattern der Nüstern oder Rasseln (Hz)
function puff(a,t0,dur,{f,f1=f,q=1,g=.5,att=.02,am=0,amD=.6,to='dry'}){const B=bus(a),s=noiseSrc(a,t0,dur),bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=q;bp.frequency.setValueAtTime(f,t0);bp.frequency.linearRampToValueAtTime(f1,t0+dur);
 const e=a.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+att);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(bp).connect(e);
 if(am){const m=a.createGain();m.gain.value=1-amD;const lfo=a.createOscillator();lfo.frequency.value=am;const lg=a.createGain();lg.gain.value=amD;lfo.connect(lg).connect(m.gain);e.connect(m);m.connect(B.dry);lfo.start(t0);lfo.stop(t0+dur+.05);}
 else e.connect(B.dry);if(to==='both'){const r=a.createGain();r.gain.value=.4;e.connect(r).connect(B.rev);}}

// Lautpaket je Rasse: Grundton f (Hz, Stier) nach dem Rassengewicht, Ruf (moo, grunt, roar), Knarren, Nasenklang, Länge
// Echte Tiere: Bullen muhen um 80–150 Hz, je schwerer desto tiefer; Zebus klingen höher und näseln; Bisonbullen brüllen eher als dass sie muhen;
// Yak und Kaffernbüffel grunzen; Wasserbüffel muhen klagend und lang; Urzeitrinder (Annahme) sehr tief und rau.
const BAU={A:{call:'moo',fry:.35,nasal:1,len:1.5},B:{call:'moo',fry:.25,nasal:1,len:1.8},C:{call:'moo',fry:.25,nasal:1.05,len:1.7},D:{call:'moo',fry:.15,nasal:1.25,len:1.3},
 E:{call:'moo',fry:.3,nasal:.95,len:1.6},F:{call:'moo',fry:.3,nasal:.9,len:2.1},G:{call:'roar',fry:.6,nasal:.85,len:1.6},H:{call:'roar',fry:.7,nasal:.8,len:2}};
const EIGEN={yak:{call:'grunt'},cape:{call:'grunt',fry:.6},minizebu:{nasal:1.35}};
const PROF={};
function profileOf(x){const id=typeof x==='string'?x:(x?.breed||S.FIRST);if(PROF[id])return PROF[id];const B=S.breed(id);
 return PROF[id]={id:B.id,f:Math.round(118*Math.pow(600/B.kg0,.28)),...BAU[B.bauart]||BAU.A,...EIGEN[B.id]||{}};}
// Tonhöhe des einzelnen Tiers: schwerer als die Rasse = etwas tiefer; Ochse etwas höher (kein Testosteron, schmalerer Hals)
function pitchOf(D){if(!D||!D.breed)return 1;const B=S.breed(D.breed);return cl(Math.pow((B.kg0||600)/(D.weight||B.kg0||600),.25),.85,1.15)*(D.form==='ox'?1.07:1);}
const KINDS=[['moo','Muhen'],['bellow','Brüllen'],['snort','Schnauben'],['paw','Scharren'],['pain','Schmerzlaut'],['death','Todeslaut']];

// kind: Laut; pitch: Faktor; vol: Lautstärke; opt: {sp: Lautpaket, ox: ruhiger, a: eigener AudioContext, z. B. OfflineAudioContext für Tests}. Gibt die Dauer in Sekunden zurück (0 = nichts gespielt).
function play(kind,pitch=1,vol=1,opt={}){const a=opt.a||ac();if(!a)return 0;const t0=a.currentTime+.02,sp=opt.sp||profileOf(S.FIRST),P=pitch,F=sp.f*P,nas=sp.nasal,ox=!!opt.ox,fry=sp.fry*(ox?.6:1),v=vol;
 const call=kind==='moo'?sp.call:kind;
 if(call==='moo'){// „Mmm-ÖÖH-uh“: Maul geschlossen, geht auf, schließt wieder; Ton steigt kurz und fällt
  const d=sp.len*(.9+Math.random()*.2)*(ox?1.1:1);
  voice(a,t0,d,{f0:u=>F*(u<.25?.9+u*.5:1.03-(u-.25)*.22),jitter:.025,fry,fryRate:F/2.4,noise:.12,noiseF:900*nas,att:.12,rel:.4,peak:.8*v,lp:[380,1500*nas,1700*nas,700],
   formants:[{f:[280,620*nas,560*nas,380],q:3,g:1.2},{f:[750,1150*nas,1050*nas,800],q:4,g:.5},{f:2400*nas,q:7,g:.08},{f:170,q:2,g:.5}],swell:[[.3,1],[.75,.8]]});return d;}
 if(call==='grunt'){// Grunzen (Yak, Kaffernbüffel): drei kurze, tiefe Stöße mit geschlossenem Maul, wie ein Mann, der etwas Schweres hebt
  const n=3,dd=.32;for(let i=0;i<n;i++){const t=t0+i*(dd+.14+Math.random()*.08),G=F*.72*(1-i*.04);
   voice(a,t,dd,{f0:u=>G*(1.08-u*.25),jitter:.06,fry:.75,fryRate:24,noise:.35,noiseF:600,att:.02,rel:.15,peak:.75*v*(1-i*.12),lp:700,formants:[{f:300,q:2.5,g:1.1},{f:720,q:3,g:.4}]});}
  return n*(dd+.2);}
 if(call==='bellow'||call==='roar'){// Brüllen: tief, lang, rau aus der Brust, in zwei Atemwellen; Bison und Urzeitrind fast ein Löwengrollen
  const roar=call==='roar'||sp.call==='roar',d=(roar?2.2:2.4)*(.9+Math.random()*.2)*(kind==='moo'?.6:1),G=F*(roar?.6:.72)*(ox?1.05:1);
  voice(a,t0,d,{f0:u=>G*(u<.15?.85+u:1-(u-.15)*.25)*(1+.05*Math.sin(u*TAU*2.5)),jitter:.05,fry:cl(fry+.3,0,.85),fryRate:roar?22:28,noise:roar?.45:.25,noiseF:700*nas,att:.15,rel:.5,peak:.9*v,
   lp:[500,roar?1300:1800*nas,roar?1100:1500*nas,600],formants:[{f:[300,560*nas,520*nas,350],q:2.5,g:1.3},{f:[700,1000*nas,950*nas,700],q:3.5,g:.55},{f:140,q:2,g:.8}],swell:[[.2,1],[.45,.6],[.6,1],[.9,.6]]});
  thump(a,t0+.05,46*P,.5,.5*v);thump(a,t0+d*.55,44*P,.5,.4*v);return d;}
 if(call==='snort'){// Schnauben: zwei kräftige Stöße durch die Nüstern, die Nüstern flattern; vor dem Angriff
  puff(a,t0,.32,{f:520,f1:380,q:1.2,g:2.2*v,att:.015,am:34,amD:.5,to:'both'});puff(a,t0,.32,{f:1900,f1:1300,q:1.5,g:.6*v,att:.01});
  puff(a,t0+.42,.45,{f:480,f1:320,q:1.2,g:1.8*v,att:.02,am:28,amD:.55,to:'both'});return .9;}
 if(call==='paw'){// Scharren: der Vorderhuf schlägt auf und reißt den Sand nach hinten, drei Schläge, dazwischen eine Pause
  const n=3;for(let i=0;i<n;i++){const t=t0+i*(.62+Math.random()*.12);thump(a,t,70*P,.12,.55*v);
   puff(a,t+.02,.3,{f:1700,f1:900,q:.9,g:.55*v,att:.03});puff(a,t+.25,.35,{f:3200,f1:2400,q:2,g:.12*v,att:.08});}// Sand rieselt nach
  return n*.7;}
 if(call==='pain'){// Schmerzlaut: kurzes, lautes Aufblöken, Maul weit offen, Ton springt hoch
  const d=.75*(.9+Math.random()*.2),G=F*1.7;
  voice(a,t0,d,{f0:u=>G*(u<.15?.8+u*1.6:1.04-(u-.15)*.35),jitter:.04,fry:fry*.5,fryRate:G/3,noise:.35,noiseF:1500,att:.025,rel:.25,peak:.95*v,lp:3200*nas,
   formants:[{f:780*nas,q:3,g:1.2},{f:1350*nas,q:4,g:.6},{f:2600,q:7,g:.15}]});return d;}
 if(call==='death'){// Todeslaut: langes Blöken, das bricht und tief abfällt, dann Röcheln und ein letzter Atem
  const d=2.1,G=F*1.35;
  voice(a,t0,d,{f0:u=>G*(u<.12?.85+u*1.4:1.02-(u-.12)*.62)*(1+.04*Math.sin(u*TAU*5)),jitter:.06,fry:cl(.25+fry,0,.9),fryRate:20,noise:.3,noiseF:900,att:.05,rel:.8,peak:.85*v,lp:[2600*nas,1600*nas,700],
   formants:[{f:[700*nas,560*nas,380],q:3,g:1.2},{f:[1250*nas,1000*nas,750],q:4,g:.5},{f:170,q:2,g:.5}],swell:[[.15,1],[.5,.75],[.8,.4]]});
  puff(a,t0+d*.85,1.1,{f:420,f1:260,q:1.4,g:.35*v,att:.15,am:14,amD:.8});// Röcheln
  puff(a,t0+d+1.1,.9,{f:600,f1:300,q:.8,g:.2*v,att:.25,to:'both'});return d+2;}
 return 0;}
// nicht aufdringlich wie bei den Hunden: höchstens ein Laut alle 0,8 s (Schmerz und Tod ausgenommen), gleiche Art seltener
let lastAny=0;function allow(kind,key,gap){const now=performance.now();if(!['pain','death'].includes(kind)&&now-lastAny<800)return false;if(now-(lastS[key]||0)<gap)return false;lastS[key]=now;lastAny=now;return true;}
// Laut für ein bestimmtes Rind (STIER.create): Lautpaket der Rasse, Tonhöhe nach Gewicht, Ochse ruhiger
function playFor(kind,D,vol){return play(kind,pitchOf(D)*(.96+Math.random()*.08),vol,{sp:profileOf(D),ox:D?.form==='ox'});}
S.audio={ac,bus,play,playFor,allow,profileOf,pitchOf,KINDS,off:OFF};
})();
