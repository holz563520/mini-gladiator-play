'use strict';
// BÄREN · LAUTE (B8, künstlich erzeugt, WebAudio): Brummen, Schnauben, Kieferklappern, Brüllen, Schmerzlaut, Todeslaut, Gähnen.
// Vorlage hund-sound.js (Stimme aus Sägezahn mit Zittern und Knarren, Atemrauschen, Mundraum als Formantfilter, Kompressor, Raumhall);
// eigene Kopie der Stimme, hund-sound.js bleibt unverändert und wird nicht gebraucht. Lädt nur im Bären-Editor und im Bären-Kampf-Editor.
// Lautpaket je Sorte: BAER.soundOf(id) = Paket der Bauart (A–I) + Tonhöhe nach Sortengewicht + BAER.SOUND_BY[id] (Phase C trägt dort ein).
// Schnittstelle: BAER.audio = {ac, play, playFor, allow, on, vol, analyser}; BAER.playSound(art, bär) für Käfig und Editor,
// BAER.sound(art, kämpfer) für den Kampf (still beim Rechnen von Serien). Notausschalter ?baerLaut=0: alles stumm.
(()=>{
const B=window.BAER;if(!B)return;
const AUS=/[?&]baerLaut=0/.test(location.search||'');
const cl=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,R=()=>Math.random();
let AC=null;
function ac(){if(AUS)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){AC=null;}}if(AC?.state==='suspended'&&!AC.startRendering)AC.resume();return AC;}
const VOLUME=.32;
// Rauschen einmal vorrechnen (3 s), jede Nutzung startet an zufälliger Stelle: kein neuer Puffer je Laut
function noise(a){if(a._bN)return a._bN;const b=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=b.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=last*.6+(R()*2-1)*.4;d[i]=last*1.6;}return a._bN=b;}
function nsrc(a,t0,dur){const s=a.createBufferSource();s.buffer=noise(a);s.start(t0,R()*Math.max(0,2.9-dur),dur+.05);return s;}
// Ausgang: Lautstärke, Kompressor, Hall (Gewölbe/Arena), Messfühler für das Wellenbild im Editor
function bus(a){if(a._bus)return a._bus;const master=a.createGain();master.gain.value=VOLUME*A.vol;const an=a.createAnalyser();an.fftSize=1024;master.connect(an);an.connect(a.destination);
 const comp=a.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(master);
 const len=Math.floor(a.sampleRate*1.4),ir=a.createBuffer(2,len,a.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(R()*2-1)*Math.pow(1-i/len,3.2)*.5;}
 const rev=a.createConvolver();rev.buffer=ir;const wet=a.createGain();wet.gain.value=.22;rev.connect(wet).connect(comp);if(!a.startRendering)A.analyser=an;return a._bus={dry:comp,rev,master};}
// Stimme (wie beim Hund): Sägezahn mit Zittern, Knarren, Atemrauschen, Formanten; dazu Beben (trem) für Trillern und Schluchzen
function voice(a,t0,dur,{f0,jitter=.03,fry=0,fryRate=30,noise:nz=.15,noiseF=900,formants,lp=3000,att=.02,rel=.2,peak=.8,swell=null,trem=null}){
 const Bu=bus(a),mix=a.createGain(),env=a.createGain(),filt=a.createBiquadFilter();filt.type='lowpass';filt.frequency.value=lp;mix.connect(filt).connect(env);env.connect(Bu.dry);const send=a.createGain();send.gain.value=.65;env.connect(send).connect(Bu.rev);
 const o=a.createOscillator();o.type='sawtooth';const n=Math.ceil(dur/.012);for(let i=0;i<=n;i++){const u=i/n;o.frequency.setValueAtTime(Math.max(16,f0(u)*(1+(R()*2-1)*jitter)),t0+u*dur);}
 let src=o;if(fry){const am=a.createGain();am.gain.value=1-fry;const len=Math.ceil(a.sampleRate*(dur+.1)),pb=a.createBuffer(1,len,a.sampleRate),d=pb.getChannelData(0);let i=0;
  while(i<len){const per=Math.floor(a.sampleRate/(fryRate*(.7+R()*.6))),on=Math.floor(per*(.25+R()*.2));for(let j=0;j<on&&i+j<len;j++)d[i+j]=fry*(1-j/on);i+=per;}
  const ps=a.createBufferSource();ps.buffer=pb;ps.connect(am.gain);o.connect(am);src=am;ps.start(t0);ps.stop(t0+dur+.1);}
 for(const F of formants){const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=F.q;const g=a.createGain();g.gain.value=F.g;
  if(Array.isArray(F.f)){bp.frequency.setValueAtTime(F.f[0],t0);for(let i=1;i<F.f.length;i++)bp.frequency.linearRampToValueAtTime(F.f[i],t0+dur*i/(F.f.length-1));}else bp.frequency.value=F.f;src.connect(bp).connect(g).connect(mix);}
 if(nz){const ns=nsrc(a,t0,dur),bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=noiseF;bp.Q.value=.8;const g=a.createGain();g.gain.value=nz;ns.connect(bp).connect(g).connect(mix);}
 if(trem){const lfo=a.createOscillator(),lg=a.createGain(),tg=a.createGain();lfo.frequency.value=trem.rate;lg.gain.value=trem.depth*.5;tg.gain.value=1-trem.depth*.5;lfo.connect(lg).connect(tg.gain);filt.disconnect();filt.connect(tg).connect(env);lfo.start(t0);lfo.stop(t0+dur+.05);}
 env.gain.setValueAtTime(.0001,t0);env.gain.exponentialRampToValueAtTime(peak,t0+att);
 if(swell)for(const [u,v] of swell)env.gain.linearRampToValueAtTime(peak*v,t0+u*dur);
 env.gain.setValueAtTime(peak*.5,t0+dur-rel);env.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.start(t0);o.stop(t0+dur+.05);}
// reiner Atem (Schnauben, Fauchen, letzter Atemzug)
function breath(a,t0,dur,{f=700,q=.7,lp=1200,peak=.5,att=.012}){const Bu=bus(a),s=nsrc(a,t0,dur),bp=a.createBiquadFilter(),lpf=a.createBiquadFilter(),e=a.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=q;lpf.type='lowpass';lpf.frequency.value=lp;
 e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(peak,t0+att);e.gain.exponentialRampToValueAtTime(peak*.35,t0+dur*.45);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);s.connect(bp).connect(lpf).connect(e);e.connect(Bu.dry);const w=a.createGain();w.gain.value=.4;e.connect(w).connect(Bu.rev);}
// Brustschlag (Beginn des Brüllens) und Zahnschlag (Kieferklappern: harter Klick, dumpfer Knochenton)
function thump(a,t0,f,dur,g){const Bu=bus(a),o=a.createOscillator();o.type='sine';o.frequency.setValueAtTime(f*1.5,t0);o.frequency.exponentialRampToValueAtTime(f,t0+dur*.6);const e=a.createGain();e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+.012);e.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(e).connect(Bu.dry);o.start(t0);o.stop(t0+dur+.02);}
function click(a,t0,f,g,bone){const Bu=bus(a),s=nsrc(a,t0,.03),bp=a.createBiquadFilter(),e=a.createGain();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=2.2;e.gain.setValueAtTime(.0001,t0);e.gain.exponentialRampToValueAtTime(g,t0+.0015);e.gain.exponentialRampToValueAtTime(.0001,t0+.022);
 s.connect(bp).connect(e);e.connect(Bu.dry);const w=a.createGain();w.gain.value=.5;e.connect(w).connect(Bu.rev);thump(a,t0,bone,.05,g*.5);}

// ---------------------------------------------------------------- Lautpakete
// Echtes Tier als Maßstab: Braunbären stöhnen und brummen tief mit geschlossenem Maul, schnauben stoßweise durch die Nase,
// klappern bei Erregung mit den Kiefern (Zähne schlagen, ohne Stimme), brüllen rau und mit offenem Maul nur in der Not;
// verletzt blöken sie hoch wie ein Kalb, sterbend stöhnen sie lang und fallend. Kleine Arten (Malaien-, Brillenbär) klingen höher,
// der Lippenbär schnaubt und saugt laut, der Panda blökt und hupt, Schwarzbären klappern viel und brüllen selten, der Eisbär faucht.
// Felder: grF Brummen, roarF Brüllen (Anfang, Spitze, Ende in Hz), roarLen s, roarFry Rauheit, painF, deathF, fs Mundraum (1 = Braunbär,
// größer = kleiner Mund = höhere Formanten), huffLp, huffN Stöße, hiss Fauchen, clackN, clackRate, clackF, trill Trillern, bleat Blöken,
// roarVol, vol. Alles Vorschläge (B8), Einmessen mit den Sortenpaketen in Phase C.
const PACK0={grF:72,roarF:[110,175,95],roarLen:1.5,roarFry:.75,painF:260,deathF:95,fs:1,huffLp:900,huffN:2,hiss:0,clackN:5,clackRate:7,clackF:2600,trill:0,bleat:0,roarVol:1,vol:1};
const PACK_BAUART={
 A:{grF:120,roarF:[210,320,170],roarLen:.9,roarFry:.55,painF:520,deathF:170,fs:1.45,huffLp:1400,clackF:3400,clackRate:9,roarVol:.8},
 B:{grF:95,roarF:[150,240,120],roarLen:1.3,roarFry:.9,painF:380,deathF:130,fs:1.2,huffLp:1300,huffN:3,hiss:.35,roarVol:1.1},
 C:{grF:100,trill:.6,roarF:[140,210,110],roarLen:1,roarFry:.5,painF:400,deathF:130,fs:1.15,roarVol:.7},
 D:{grF:140,bleat:.8,roarF:[260,380,230],roarLen:.8,roarFry:.3,painF:600,deathF:200,fs:1.3,clackN:3,roarVol:.7},
 E:{grF:90,roarF:[140,220,110],roarLen:1.2,roarFry:.8,painF:360,deathF:120,fs:1.15},
 F:{grF:85,roarF:[130,200,100],roarLen:1,roarFry:.7,painF:330,deathF:115,fs:1.1,huffN:3,clackN:7,roarVol:.65},
 G:{},
 H:{grF:65,roarF:[95,150,80],roarLen:1.7,roarFry:.85,painF:230,deathF:85,fs:.92,huffLp:800,hiss:.8},
 I:{grF:55,roarF:[80,130,65],roarLen:2,roarFry:.9,painF:200,deathF:70,fs:.82,huffLp:700,roarVol:1.2}};
// Einzelne Sorten mit eigener Note (weitere trägt Phase C ein)
B.SOUND_BY=Object.assign(B.SOUND_BY||{},{
 kodiak:{fs:.86,roarLen:1.9,roarVol:1.1,huffN:4},alaska:{fs:.9,roarLen:1.6,roarVol:1.05},floridacave:{fs:.9,roarLen:1.4,roarFry:.85,roarVol:1},/* B25: Kodiak sehr tief, lang, laut; Alaska tief und lang; Florida-Kurzschnauzenbär tief und rau */grizzly:{roarFry:.85,roarVol:1.1,roarLen:1.6},mexicangrizzly:{fs:1.02,roarFry:.82},californiagrizzly:{fs:.94,roarFry:.85,roarLen:1.7,roarVol:1.1},pizzly:{hiss:.4,fs:.96},kermode:{roarVol:.55},
 sloth:{huffN:4},slothlanka:{huffN:4},shortfaced:{roarF:[90,150,70],roarLen:1.7,fs:.86},arctotherium:{fs:.78},auvergne:{fs:1.12,roarF:[130,200,110],roarVol:.7,huffN:3},etruscan:{fs:1.02,roarLen:1.2},smallcave:{fs:.94,roarFry:.82,roarLen:1.3},/* B26: Auvergne hell, leise, viel Schnaufen; Etrusker mittel; Kleiner Höhlenbär tief und rau */deninger:{fs:.86,roarLen:1.8},agriotherium:{fs:.84,roarFry:1,roarVol:1.3,hiss:.4},/* B27: Deninger tief und lang wie der Höhlenbär, Agriotherium rau, laut, fauchend */
 marsican:{roarVol:.7,huffN:3},cantabrian:{fs:1.04},pyrenean:{roarLen:1.35},
 carpathian:{fs:.96,roarLen:1.6},caucasian:{roarFry:.8},atlas:{roarVol:1.1,roarFry:.82},
 gobi:{fs:1.08,roarVol:.75,huffN:4},isabelline:{roarLen:1.3,fs:1.02},syrian:{roarFry:.76,fs:1.03},
 tianshan:{roarLen:1.2},tibetanblue:{roarFry:.84,huffN:4},siberian:{fs:.95,roarLen:1.5,roarVol:.9},/* B24: Grizzly laut, rau und lang, Mexikanischer heller, Kalifornischer tief und lang */
 ussuribrown:{fs:.94,roarFry:.8,roarLen:1.3},kamchatka:{fs:.9,roarLen:1.6,roarVol:.8,huffN:4},abc:{fs:.97,hiss:.3}});// B23: Ussuri tief und rau, Kamtschatka sehr tief, lang, gemütlicher, ABC mit etwas Eisbärenfauchen// B22: Tien-Shan längeres Brüllen, Blaubär rau mit viel Schnaufen, Sibirischer tief, lang, laut
// B21: Gobibär hell, leiser, viel Schnaufen; Isabellbär langes Brüllen; Syrischer rau
// B20: Karpatenbär tief und lang, Kaukasischer rau, Atlasbär laut und rau// B19: Abruzzenbär gutmütig und leiser, Kantabrischer leichtfüßig, Pyrenäenbär kürzeres Brüllen
const REF={};for(const X of B.BREEDS){(REF[X.bauart]=REF[X.bauart]||[]).push(X.kg0);}
for(const k in REF){const L=REF[k].sort((x,y)=>x-y);REF[k]=L[L.length>>1];}
const PACKS=new Map();
// Lautpaket je Sorte: Paket der Bauart, Tonhöhe der Sorte nach ihrem Gewicht in der Bauart (schwere Sorte = tiefer), eigene Note
B.soundOf=id=>{const X=B.breed(typeof id==='string'?id:id?.breed||id?.bear?.breed);if(PACKS.has(X.id))return PACKS.get(X.id);
 const p={...PACK0,...(PACK_BAUART[X.bauart]||{}),pitch:cl(Math.pow((REF[X.bauart]||X.kg0)/X.kg0,.18),.8,1.25),...(B.SOUND_BY[X.id]||{})};PACKS.set(X.id,p);return p;};
// Tonhöhe des einzelnen Bären: schwerer als seine Sorte = etwas tiefer
const pitchOf=D=>{const X=B.breed(D?.breed);return cl(Math.pow((X?.kg0||250)/(D?.weight||X?.kg0||250),.25),.85,1.15);};

const KINDS={grumble:'Brummen',huff:'Schnauben',clack:'Kieferklappern',roar:'Brüllen',pain:'Schmerzlaut',death:'Todeslaut',yawn:'Gähnen'};
function play(kind,sp,P=1,vol=1){const a=ac();if(!a)return 0;const t0=a.currentTime+.01,v=vol*(sp.vol||1),fs=sp.fs,closed=[{f:250*fs,q:3,g:1.1},{f:600*fs,q:4,g:.45},{f:1900*fs,q:7,g:.08}];
 if(kind==='grumble'){// zwei bis drei kurze, tiefe Stöhner mit geschlossenem Maul
  let t=t0;const n=2+(R()<.5?1:0);for(let i=0;i<n;i++){const d=.38+R()*.2,F=sp.grF*P*(1-i*.05)*(.95+R()*.1);
   voice(a,t,d,{f0:u=>F*(1+.12*Math.sin(u*Math.PI))*(1+sp.bleat*.04*Math.sin(u*TAU*7)),jitter:.05,fry:.65,fryRate:F/2.2,noise:.15,noiseF:500,lp:950,att:.06,rel:.2,peak:.55*v,formants:closed,
    trem:sp.trill?{rate:24,depth:sp.trill}:null,swell:[[.3,1],[.7,.8]]});t+=d+.08+R()*.1;}return t-t0;}
 if(kind==='huff'){// Schnauben: kräftige Atemstöße durch Nase und Maul, kaum Stimme
  let t=t0;for(let i=0;i<sp.huffN;i++){const d=.15+R()*.08;breath(a,t,d,{f:sp.huffLp*.7*P,q:.6,lp:sp.huffLp*1.4,peak:.75*v});
   voice(a,t,d*.8,{f0:()=>sp.grF*.9*P,jitter:.1,fry:.85,fryRate:20,noise:0,lp:700,att:.01,rel:d*.5,peak:.18*v,formants:closed});
   if(sp.hiss)breath(a,t,d*1.3,{f:3600,q:1.2,lp:7000,peak:.35*sp.hiss*v});t+=d+.14+R()*.08;}return t-t0;}
 if(kind==='clack'){// Kieferklappern: Zähne schlagen aufeinander, schnelle Folge, dazu Speichel und ein Schnaufer
  let t=t0;for(let i=0;i<sp.clackN;i++){click(a,t,sp.clackF*(.9+R()*.2),(.9-i*.05)*v,230*P*fs);t+=1/sp.clackRate*(.8+R()*.4);}
  breath(a,t0,t-t0+.1,{f:2400,q:1,lp:5000,peak:.08*v});breath(a,t,.2,{f:sp.huffLp*.7,lp:sp.huffLp*1.3,peak:.35*v});return t-t0+.2;}
 if(kind==='roar'){// Brüllen: Brustschlag, raue Stimme mit weit offenem Maul, schwillt an und klingt rau aus
  const d=sp.roarLen*(.9+R()*.2),[f1,f2,f3]=sp.roarF.map(f=>f*P),vr=v*sp.roarVol;thump(a,t0,48*P/fs,.3,.7*vr);
  voice(a,t0,d,{f0:u=>(u<.25?f1+(f2-f1)*u/.25:f2+(f3-f2)*(u-.25)/.75)*(1+sp.bleat*.05*Math.sin(u*TAU*9)),jitter:.06,fry:sp.roarFry,fryRate:f2/2.6,noise:.5,noiseF:900*fs,lp:3200,att:.07,rel:.35,peak:.9*vr,
   formants:[{f:[480*fs,720*fs,650*fs,430*fs],q:2.5,g:1.2},{f:[1050*fs,1400*fs,1300*fs,950*fs],q:3.5,g:.6},{f:2300*fs,q:6,g:.18},{f:240*fs,q:2,g:.5}],swell:[[.2,1],[.55,.9],[.85,.6]]});
  breath(a,t0+d-.1,.35,{f:700*fs,lp:1400,peak:.3*vr});return d+.3;}
 if(kind==='pain'){// Schmerzlaut: kurzes, hohes Blöken, bricht nach oben und fällt
  const d=.5+R()*.15,F=sp.painF*P;voice(a,t0,d,{f0:u=>F*(u<.22?1+u*1.6:1.35-(u-.22)*.7),jitter:.05,fry:.4,fryRate:F/3,noise:.25,noiseF:1500*fs,lp:4000,att:.015,rel:.18,peak:.7*v,
   formants:[{f:700*fs,q:3,g:1},{f:1500*fs,q:5,g:.5},{f:2600*fs,q:8,g:.15}],trem:sp.bleat?{rate:11,depth:.5*sp.bleat}:null});return d;}
 if(kind==='death'){// Todeslaut: langes, fallendes Stöhnen, wird schwächer und rauer, zuletzt ein Atemzug
  const d=2.4+R()*.5,F=sp.deathF*P;voice(a,t0,d,{f0:u=>F*(1.15-.5*u)*(1+.04*Math.sin(u*TAU*3)),jitter:.06,fry:.6,fryRate:F/2.4,noise:.22,noiseF:600*fs,lp:1600,att:.15,rel:.7,peak:.7*v,
   formants:[{f:[420*fs,380*fs,300*fs],q:3,g:1.1},{f:[950*fs,850*fs,650*fs],q:4,g:.45},{f:2000*fs,q:7,g:.08}],trem:{rate:5,depth:.25},swell:[[.12,1],[.4,.75],[.7,.45],[.9,.25]]});
  breath(a,t0+d+.15,.9,{f:500*fs,q:.6,lp:1000,peak:.25*v,att:.2});return d+1.05;}
 if(kind==='yawn'){// Gähnen: hauchiges Stöhnen, Maul geht auf und zu, am Ende schnappen die Kiefer zu
  const d=1+R()*.2,F=sp.grF*1.25*P;voice(a,t0,d,{f0:u=>F*(1.1-.35*u),jitter:.04,fry:.3,fryRate:F/2.5,noise:.55,noiseF:700*fs,lp:1800,att:.2,rel:.35,peak:.3*v,
   formants:[{f:[300*fs,700*fs,650*fs,300*fs],q:2.5,g:1},{f:[700*fs,1300*fs,1200*fs,700*fs],q:3.5,g:.4}],swell:[[.4,1],[.75,.6]]});click(a,t0+d+.02,sp.clackF*.8,.35*v,200*P*fs);return d+.1;}
 return 0;}
// nicht aufdringlich: höchstens ein Laut alle 0,6 s (Schmerz, Tod, Klappern ausgenommen), gleiche Art eines Bären seltener
const GAP={grumble:2000,huff:600,clack:900,roar:2500,pain:300,death:0,yawn:1500},lastS={};let lastAny=0;
function allow(kind,key,gap=GAP[kind]??800){const now=performance.now();if(!['pain','death','clack'].includes(kind)&&now-lastAny<600)return false;if(now-(lastS[key]||0)<gap)return false;lastS[key]=now;lastAny=now;return true;}
function playFor(kind,D,vol=1){const X=B.breed(D?.breed),sp=B.soundOf(X.id);return play(kind,sp,sp.pitch*pitchOf(D)*(.96+R()*.08),vol);}
const A={ac,play,playFor,allow,on:!AUS,vol:1,aus:AUS,analyser:null,KINDS,PACK0,PACK_BAUART,count:0};
A.useContext=c=>{AC=c;};// für Tests: in einen OfflineAudioContext erzeugen
A.setVol=v=>{A.vol=v;if(AC?._bus)AC._bus.master.gain.value=VOLUME*v;};
B.audio=A;
// Käfig und Editor: D = Bär (Daten aus BAER.create)
B.playSound=(kind,D,force)=>{if(!A.on||!KINDS[kind])return;if(!force&&!allow(kind,'z'+kind+(D?.id||'')))return;A.count++;playFor(kind,D,.8);};
// Kampf: b = Kämpfer (b.bear); still, während der Kampf-Editor Serien rechnet oder der Kampf steht
let quiet=0;const K=B.K;if(K?.series){const S0=K.series;K.series=function(){quiet++;try{return S0.apply(this,arguments);}finally{quiet--;}};}
B.sound=(kind,b)=>{if(!A.on||quiet||!KINDS[kind])return;const bt=window.MG?.s?.battle;if(bt&&(bt.paused||bt.actors&&b&&!bt.actors.includes(b)))return;
 const D=b?.bear||b;if(!allow(kind,kind+(D?.id||'')))return;A.count++;playFor(kind,D,.85);};
})();
