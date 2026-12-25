'use strict';
// WAS DIE DATEI TUT: Filmrahmen der Vorgeschichte „Forty Silver“ (INTRO_FAHRPLAN.md, VB5-1): Uhr, Kamerabahnen, Licht, Lied, Stimme, Untertitel, Skip, Laden der Sequenzen. Läuft in vorgeschichte.html.
// Eine Sequenz meldet sich mit VG.sequenz({id:'02',lied:0,laden:['…'],bauen(){…},szenen:[{id,len,tempo?,an(),schritt(t,dt),malen(t)}]}) an; ihre Datei heißt vorgeschichte-<id>.js und steht unten in DA.
// · Uhr: eine Filmuhr T treibt alles. Läuft das Lied, folgt sie ihm. Auch die Figurenuhr von 1.0 (Atmen, Mäntel, Wunden) hängt daran: die Schleife aus arena.js wird hier abgefangen und je Filmschritt einmal
//   mit der Filmzeit weitergestellt. Zeitlupe (VG.zeitlupe) gilt damit auch für den Stoff, und das Prüfvideo sieht genauso aus wie der Film.
// · Lied und Erzähler: spricht er, tritt nur die Mitte des Lieds zurück (dort liegt der Gesang), die Seiten bleiben stehen. Siehe LIED.
// · Speicher abgeschottet wie grom-intro.js: 1.0 schreibt nur in den Arbeitsspeicher des Rahmens. Keine Wirkung auf Gold, Werte oder Kader.
// Nachricht an die Seite: {vg:1, art:'bereit'|'lanista'|'ende'|'fehler', wahl?}. Nur für Tests: ?vgtest=1 (Uhr von Hand, VG.stelle(sek)). ?seq=probe, ?seq=bewegung und ?seq=2…10 springen direkt hinein.
(()=>{
// ---------- Reihenfolge ----------
const DA=['heim','02','03','04','05','06','07','08','09','10'];// fertige Sequenzen, z. B. ['02','03']; jeder Schritt trägt seine hier ein. Ohne eine einzige läuft nach der Verjüngung die Kameraprobe
const Q=new URLSearchParams(location.search),V=(document.currentScript?.src.match(/[?&]v=([^&]*)/)||[])[1]||'f9393d5c',TEST=Q.has('vgtest'),SEQ=(Q.get('seq')||'').replace(/[^a-z0-9]/g,'');
const eltern=window.parent!==window?window.parent:null,melde=(art,o)=>{try{eltern&&eltern.postMessage(Object.assign({vg:1,art},o),location.origin);}catch(e){}};
const $=id=>document.getElementById(id);
const TX={laden:'Finding a chair for you. You will not need it for long.',zu:'Skip',tonAn:'Sound on',tonAus:'Sound off',fehler:'The memory would not open. Probably for the best.',zurueck:'Back',nochmal:'Watch again',neu:'Choose again'};
// ---------- Speicher abschotten (wie grom-intro.js) ----------
const echt=(()=>{try{return window.localStorage;}catch(e){return null;}})(),mem=new Map(),lesbar=k=>/^mg-(voice-en|kampfsound)/.test(k);
const fake={getItem:k=>{k=String(k);if(mem.has(k))return mem.get(k);try{return lesbar(k)&&echt?echt.getItem(k):null;}catch(e){return null;}},setItem:(k,v)=>{mem.set(String(k),String(v));},removeItem:k=>{mem.delete(String(k));},clear:()=>mem.clear(),key:i=>[...mem.keys()][i]??null,get length(){return mem.size;}};
try{Object.defineProperty(window,'localStorage',{configurable:true,get:()=>fake});}catch(e){}
let aus=false;
function fehler(e){console.warn('Forty Silver:',e&&e.stack||e);const L=$('vgLaden');L.hidden=false;L.style.display='';L.style.opacity=1;L.innerHTML='<span></span>';L.firstChild.textContent=TX.fehler;$('vgZu').hidden=false;$('vgZu').textContent=TX.zurueck;melde('fehler');}
$('vgLaden').firstElementChild.textContent=TX.laden;$('vgZu').textContent=TX.zu;$('vgTon').textContent=TX.tonAn;
if(window.localStorage!==fake){fehler('storage');return;}
const cache=new Map();window.MGSave={get:k=>cache.has(k)?cache.get(k):null,set(k,v){cache.set(k,v);},setMany(e){for(const [k,v] of e)cache.set(k,v);},removeProfile(){},async flush(){},get error(){return '';}};
// ---------- Bildschleife: 1.0 bekommt die Filmuhr, nur der Film selbst hängt am Bildschirm ----------
const rAF=window.requestAnimationFrame.bind(window);let fremd=[],figUhr=1000;
window.requestAnimationFrame=f=>{fremd.push(f);return fremd.length;};
function figurenUhr(dt){figUhr+=dt*1000;const q=fremd;fremd=[];for(const f of q)try{f(figUhr);}catch(e){console.warn('Forty Silver clock:',e);}}

// kampfsound.js sucht seinen Hintergrundkern neben der Seite; hier liegt er eine Ebene höher
if(window.Worker){const W0=window.Worker;window.Worker=function(u,o){return new W0(/^kampfsound-worker\.js/.test(u)?'../'+u:u,o);};window.Worker.prototype=W0.prototype;}

// ---------- Rechnen ----------
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=v=>{v=cl(v);return v*v*(3-2*v);},mix=(a,b,k)=>a+(b-a)*k,rampe=(t,a,b)=>cl((t-a)/(b-a)),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
let zs=99173;const R=()=>{zs=zs*16807%2147483647;return zs/2147483647;},rnd=(a,b)=>a+R()*(b-a);
const mk=(w,h,o)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));c.getContext('2d',o).imageSmoothingEnabled=false;return c;};
const F=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),mixHex=(a,b,k)=>{const x=rgb(a),y=rgb(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*cl(k)).toString(16).padStart(2,'0')).join('');};
// Bahn: weiche Kurve durch Stützpunkte [Zeit, {x:…,y:…}]; schwingt nie über, steht still, wo zwei Punkte gleich sind. Für Kamera, Licht und alles, was gleiten soll
function bahn(P){const K=Object.keys(P[0][1]),n=P.length,M=P.map(()=>({}));for(const k of K)for(let i=1;i<n-1;i++){const h0=P[i][0]-P[i-1][0],h1=P[i+1][0]-P[i][0],a=(P[i][1][k]-P[i-1][1][k])/h0,b=(P[i+1][1][k]-P[i][1][k])/h1;M[i][k]=a*b<=0?0:3*(h0+h1)/((2*h1+h0)/a+(h1+2*h0)/b);}
 return t=>{let i=0;while(i<n-2&&t>P[i+1][0])i++;const [t0,a]=P[i],[t1,b]=P[i+1],h=t1-t0,u=cl((t-t0)/h),u2=u*u,u3=u2*u,o={};for(const k of K)o[k]=(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*h*(M[i][k]||0)+(3*u2-2*u3)*b[k]+(u3-u2)*h*(M[i+1][k]||0);return o;};}

// ---------- Ton ----------
// AUS: gemeinsamer Ausgang (nie übersteuert), ORT: Geräusche mit Kompressor. Stimme bekommt ACF, denselben AudioContext mit STIMMZIEL als Ziel (am BETT vorbei) (stimme.js bleibt unverändert). Alles wie in grom-intro.js
let AUS=null,ACF=null,AC=null,ORT=null,ton=true;
// BETT (Thomas, 22.12.2026): alles außer dem Erzähler läuft über BETT und geht auf UNTER_REDE zurück, solange er spricht, damit man ihn immer versteht. Ziel: Stimme mindestens 10 dB über dem Rest (500–4000 Hz), Prüfung mit tools/at3-stimme-abstand.cjs
const BETT={UNTER_REDE:.17,ab:.06,auf:.35};let STIMMZIEL=null,bettSpr=false;function bettBauen(A,ziel){const g=A.createGain();g.connect(ziel);return g;}
function bettSchritt(){if(!AUS||!AC)return;const s=spricht();if(s!==bettSpr){bettSpr=s;AUS.gain.setTargetAtTime(s?BETT.UNTER_REDE:1,AC.currentTime,s?BETT.ab:BETT.auf);}}
function ausgang(A){const n=2049,c=new Float32Array(n),ein=A.createGain(),w=A.createWaveShaper();for(let i=0;i<n;i++){const v=(i/(n-1)*2-1)*4,a=Math.abs(v);c[i]=a<=.85?v:Math.sign(v)*(.85+.13*Math.tanh((a-.85)/.13));}ein.gain.value=.25;w.curve=c;ein.connect(w);w.connect(A.destination);return ein;}
const mitZiel=(A,ziel)=>new Proxy(A,{get(o,k){if(k==='destination')return ziel;const v=o[k];return typeof v==='function'?v.bind(o):v;},set(o,k,v){o[k]=v;return true;}});
const LOG=[],merk=(art,...a)=>{if(TEST)LOG.push([+T.toFixed(3),art,...a]);};// Ereignisliste nur für das Prüfvideo
function tonAn(){if(TEST||AC)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{AC=new A();STIMMZIEL=ausgang(AC);AUS=bettBauen(AC,STIMMZIEL);ACF=mitZiel(AC,STIMMZIEL);ORT=AC.createGain();ORT.gain.value=.55;const k=AC.createDynamicsCompressor();ORT.connect(k);k.connect(AUS);}catch(e){AC=null;}}
const wecken=()=>{tonAn();const p=AC?.resume?.();p?.then?.(()=>{raumAn();liedAn();},()=>{});};addEventListener('pointerdown',wecken);addEventListener('keydown',wecken);
const laut=()=>AC&&ton&&AC.state==='running';
const spiel=(k,vol=1,ab=0,pitch=1)=>{merk('klang',k,vol,ab,pitch);if(laut())try{window.KampfSound.play(AC,ORT,k,{vol,at:AC.currentTime+ab,pitch,sync:true,max:1});}catch(e){}};
function rauschen(A,d){const b=A.createBuffer(1,Math.ceil(A.sampleRate*d),A.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){l=(l+.03*(R()*2-1))/1.02;x[i]=l*3+(R()*2-1)*.12;}return b;}
// Eigene kleine Klänge (auch das Prüfvideo ruft sie so auf): herz Herzschlag, hauch jemand bläst, grollen dunkler Schwall, rueck rückwärts laufender Zug, muenze klingender Rand
const EIGEN={
 herz(A,z,t,v){for(const [d,f,g] of [[0,62,1],[.17,50,.7]]){const o=A.createOscillator(),h=A.createGain();o.frequency.setValueAtTime(f*1.7,t+d);o.frequency.exponentialRampToValueAtTime(f,t+d+.06);h.gain.setValueAtTime(0,t+d);h.gain.linearRampToValueAtTime(v*g,t+d+.012);h.gain.exponentialRampToValueAtTime(.001,t+d+.26);o.connect(h);h.connect(z);o.start(t+d);o.stop(t+d+.3);const o2=A.createOscillator(),h2=A.createGain();o2.frequency.value=f*3.1;h2.gain.setValueAtTime(v*g*.28,t+d);h2.gain.exponentialRampToValueAtTime(.001,t+d+.09);o2.connect(h2);h2.connect(z);o2.start(t+d);o2.stop(t+d+.1);}},
 hauch(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=rauschen(A,.8);f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(900,t);f.frequency.linearRampToValueAtTime(2400,t+.35);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.1);g.gain.setValueAtTime(v,t+.26);g.gain.exponentialRampToValueAtTime(.001,t+.7);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 grollen(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=rauschen(A,3);f.type='lowpass';f.frequency.setValueAtTime(90,t);f.frequency.linearRampToValueAtTime(420,t+1.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+1.7);g.gain.linearRampToValueAtTime(0,t+2.6);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 rueck(A,z,t,v){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=rauschen(A,1);f.type='highpass';f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(3800,t+.75);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(v,t+.72);g.gain.linearRampToValueAtTime(0,t+.78);s.connect(f);f.connect(g);g.connect(z);s.start(t);},
 muenze(A,z,t,v){for(const [f,a,d] of [[2093,.4,1.4],[3322,.3,1.1],[5274,.16,.7],[1396,.2,.9]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=f;g.gain.setValueAtTime(a*v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(z);o.start(t);o.stop(t+d);}},
 tick(A,z,t,v){const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.value=520;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(z);o.start(t);o.stop(t+.06);}};
const eigen=(k,vol=1,ab=0)=>{merk('eigen',k,vol,ab);if(laut())try{EIGEN[k](AC,ORT,AC.currentTime+ab,vol);}catch(e){}};
// Raumton: Dauergeräusch, dessen Lautstärke gleitet (knistern = Kerze, menge = Ränge, wind, regen)
const RAUM={menge:[520,.6,'bandpass'],wind:[260,.8,'bandpass'],knistern:[1500,.5,'highpass'],regen:[1500,.3,'highpass']};let raum={},raumSoll={};
function raumBauen(A,z,k){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();if(k==='knistern'){const b=A.createBuffer(1,A.sampleRate*4,A.sampleRate),x=b.getChannelData(0);for(let i=0;i<60;i++){let j=Math.floor(R()*x.length*.98),v=R()**3;for(let q=0;q<90;q++)x[j+q]+=(R()*2-1)*v*Math.exp(-q/18);}s.buffer=b;}else s.buffer=rauschen(A,4);s.loop=true;[f.frequency.value,f.Q.value]=RAUM[k];f.type=RAUM[k][2];g.gain.value=0;s.connect(f);f.connect(g);g.connect(z);s.start();return g;}
function raumLaut(k,v,z=.4){merk('raum',k,v,z);raumSoll[k]=v;if(AC&&ORT){raum[k]??=raumBauen(AC,ORT,k);raum[k].gain.setTargetAtTime(ton?v:0,AC.currentTime,z);}}
const raumAn=()=>{if(AC)for(const k in raumSoll){raum[k]??=raumBauen(AC,ORT,k);raum[k].gain.setTargetAtTime(ton?raumSoll[k]:0,AC.currentTime,.3);}};
// ---------- Lied „You Bleed, I Get Paid“ ----------
// LAUT Grundlautstärke. Solange der Erzähler spricht: MITTE = Anteil der Bildmitte (Gesang, Bass, Trommel), SEITE = Anteil der Seiten (Gitarren, Raum). Gemessen (Sprachband 500–4000 Hz): Stimme 20 bis 26 dB über dem Lied, ohne Absenken nur 7 bis 12
// TAKT: 93,75 Schläge je Minute, ein Schlag 0,64 s; ab = erster Schlag nach jeder Stille (Sekunde im Lied). VG.schlagNach(liedzeit) = nächster Schlag, darauf sitzen die Treffer
// Auf einem Handy mit einem Lautsprecher fallen die Seiten weg, dort wird das Lied unter der Stimme einfach leiser.
const LIED={datei:'../music/you-bleed-i-get-paid.mp3',SR:32000,LAUT:.62,MITTE:.2,SEITE:.6,ab:.07,auf:.4,TAKT:{schlag:.64,ab:[32.11,93.58,143.5]},STILLE:[[30.9,32],[92.1,93.4],[174,175.4]]};
let liedBuf=null,lied=null,liedLage=null,liedSpr=false,liedSagt=0,liedLadung=null;
const liedLaden=()=>liedLadung??=(async()=>{if(TEST)return;try{const q=await fetch(LIED.datei+'?v='+V);if(!q.ok)throw new Error(q.status);const roh=await q.arrayBuffer();if(!AC)await new Promise(o=>addEventListener('pointerdown',()=>setTimeout(o,50),{once:true}));if(aus||!AC)return;const O=window.OfflineAudioContext||window.webkitOfflineAudioContext;liedBuf=await new Promise((ok,nein)=>{const p=new O(2,1,LIED.SR).decodeAudioData(roh,ok,nein);p?.then?.(ok,nein);});liedAn();}catch(e){console.warn('Forty Silver song:',String(e&&e.message||e));}})();
// Kette: Quelle → g (Lautstärke) → Mitte und Seite getrennt (m, s) → Ausgang; auch das Prüfvideo baut sie so
function liedKette(A,ziel,buf,t,pos,ein,v){const q=A.createBufferSource(),g=A.createGain(),sp=A.createChannelSplitter(2),me=A.createChannelMerger(2),M=A.createGain(),S=A.createGain(),mL=A.createGain(),mR=A.createGain(),sL=A.createGain(),sR=A.createGain(),neg=A.createGain();q.buffer=buf;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.max(.01,ein));q.connect(g);g.connect(sp);
 for(const [k,n,w] of [[0,mL,.5],[1,mR,.5],[0,sL,.5],[1,sR,-.5]]){n.gain.value=w;sp.connect(n,k);}mL.connect(M);mR.connect(M);sL.connect(S);sR.connect(S);neg.gain.value=-1;S.connect(neg);M.connect(me,0,0);M.connect(me,0,1);S.connect(me,0,0);neg.connect(me,0,1);me.connect(ziel);q.start(t,pos);return {q,g,m:M,s:S};}
const liedOrt=()=>T-liedLage.T0+liedLage.pos;
function liedAn(){if(aus||lied||!liedLage||!liedBuf||!laut()||document.hidden)return;const pos=liedOrt();if(pos<0||pos>=liedBuf.duration-.2)return;const t=AC.currentTime+.02;lied=liedKette(AC,AUS,liedBuf,t,pos+.02,liedLage.ein<.05?.02:.25,liedLage.laut);lied.t0=t-pos-.02;liedSpr=false;}
function liedHalt(d=0){const L=lied;lied=null;if(!L)return;const t=AC.currentTime;try{const v=L.g.gain.value;L.g.gain.cancelScheduledValues(t);L.g.gain.setValueAtTime(v,t);L.g.gain.linearRampToValueAtTime(0,t+Math.max(.02,d));L.q.stop(t+Math.max(.02,d)+.03);}catch(e){}}
const liedStart=(pos,ein=.02,v=LIED.LAUT)=>{merk('lied',pos,ein,v);liedHalt();liedLage={pos,ein,laut:v,T0:T};liedAn();},liedLaut=(v,d=.5)=>{merk('liedLaut',v,d);if(liedLage)liedLage.laut=v;if(lied){const g=lied.g.gain,t=AC.currentTime,a=g.value;g.cancelScheduledValues(t);g.setValueAtTime(a,t);g.linearRampToValueAtTime(v,t+d);}},liedSchluss=(d=1)=>{merk('liedAus',d);liedLage=null;liedHalt(d);};
const spricht=()=>{const S=window.AT3STIMME;return !!(S&&S.istAn&&S.istAn()&&(T<liedSagt||S.lage()));};
function liedSchritt(){if(!lied)return;const spr=spricht();if(spr!==liedSpr){liedSpr=spr;const t=AC.currentTime,z=spr?LIED.ab:LIED.auf;lied.m.gain.setTargetAtTime(spr?LIED.MITTE:1,t,z);lied.s.gain.setTargetAtTime(spr?LIED.SEITE:1,t,z);}}
// Filmuhr folgt dem Lied: kleine Abweichungen gleicht sie unmerklich aus, große (Gerät hing) holt das Lied nach
function gleichlauf(dt){if(!lied||AC.state!=='running')return dt;const d=AC.currentTime-lied.t0-liedOrt();if(Math.abs(d)>.35){liedHalt();liedAn();return dt;}return dt*(1+cl(d*1.5,-.12,.12));}
$('vgTon').onclick=()=>{ton=!ton;$('vgTon').textContent=ton?TX.tonAn:TX.tonAus;$('vgTon').setAttribute('aria-pressed',ton);const S=window.AT3STIMME;if(S&&AC)ton?S.ein(ACF):S.aus();raumAn();ton?wecken():liedHalt();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){liedHalt();for(const k in raum)raum[k].gain.setTargetAtTime(0,AC.currentTime,.05);}else{raumAn();liedAn();}});
// ---------- Erzähler und Untertitel ----------
let textUhr=0;const gesagt=[];
function sag(s,dauer){liedSagt=T+.4;const e=$('vgText');e.firstElementChild.textContent=s;e.classList.add('an');textUhr=T+(dauer||Math.max(2.4,s.length*.075));gesagt.push(s);merk('satz',s);if(AC&&ton)window.AT3STIMME?.sag(s);}
const textWeg=()=>{textUhr=0;$('vgText').classList.remove('an');};
async function saetzeVor(L){const S=window.AT3STIMME;if(!S||TEST)return;for(const s of L||[]){if(aus)return;try{await S.rechne(s);}catch(e){}}}

// ---------- Bühne ----------
const CV=$('vgBild'),G=CV.getContext('2d',{alpha:false});const RUHIG=matchMedia('(prefers-reduced-motion: reduce)').matches;
const B={W:0,H:0,GUETE:1,wackel:0,blitz:0};// Bildgröße in Punkten, Auflösungsstufe, Erschütterung (klingt ab), Aufblitzen
/* Die räumlichen Bilder sind 180 Punkte schmal: die Bühne ist genau das Dreifache (auf langsamen Geräten das Doppelte), den Rest vergrößert der Bildschirm selbst (image-rendering: pixelated). Vorher rund 820 breit, das Auftragen kostete zwei Fünftel der Zeit (VB5-11) */
function messen(){const w=innerWidth,h=innerHeight,k=180*(B.GUETE<.9?2:3)/Math.min(w,h);B.W=Math.round(w*k);B.H=Math.round(h*k);B.k=k;if(CV.width!==B.W||CV.height!==B.H){CV.width=B.W;CV.height=B.H;}G.imageSmoothingEnabled=false;}
addEventListener('resize',messen);
const hoch=()=>B.H>B.W;
// Kamera für flache Bilder: x,y Blickpunkt (auf 54 % der Höhe), b sichere Breite (hoch) bzw. h sichere Höhe (quer), dreh Kippen in Bogenmaß
const K={x:0,y:0,z:1,dreh:0};
function kamera(o){K.z=Math.min(B.W/o.b,B.H/(o.h||o.b*.8));K.x=o.x;K.y=o.y;K.dreh=RUHIG?0:o.dreh||0;}
function welt(g=G){const s=RUHIG?0:B.wackel,c=Math.cos(K.dreh)*K.z,d=Math.sin(K.dreh)*K.z,X=B.W/2+rnd(-1,1)*s*K.z,Y=B.H*.54+rnd(-1,1)*s*.7*K.z;g.setTransform(c,d,-d,c,Math.round(X-c*K.x+d*K.y),Math.round(Y-d*K.x-c*K.y));g.imageSmoothingEnabled=false;}
const flach=(g=G)=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;};
function ton2(farbe,a,art='source-over'){if(a<=0)return;flach();G.globalCompositeOperation=art;G.globalAlpha=a;F(G,0,0,B.W,B.H,farbe);flach();}
// Licht je Sequenz: mal = Grundfarbe über allem, schein = [x,y,Reichweite,Farbe,Stärke] in Anteilen des Bilds, rand = dunkle Ecken. Werte sind Vorschläge für die späteren Schritte
const LICHT={mittag:{mal:'#fff0cf',schein:[.5,-.1,1,'#ffe6a8',.35],rand:.45},grau:{mal:'#a9b4c4',schein:[.5,0,1,'#cfd8e6',.12],rand:.75},gold:{mal:'#ffd7a0',schein:[.8,.2,1,'#ffb45a',.4],rand:.6},fackel:{mal:'#6d5a78',schein:[.5,.6,.55,'#ff9a45',.5],rand:.95},grell:{mal:'#fff6e2',schein:[.5,-.2,1.2,'#fff2cc',.45],rand:.35},regen:{mal:'#7f8ea4',schein:[.85,.15,.6,'#ffae6a',.22],rand:.85},kerze:{mal:'#c08a5c',schein:[.3,.6,.6,'#ffac50',.35],rand:1},brennend:{mal:'#ffc489',schein:[.5,.1,1,'#ff8f3c',.45],rand:.6},abend:{mal:'#e08a5a',schein:[.5,.4,.9,'#ff7a3a',.45],rand:.8},kalt:{mal:'#b8c6da',schein:[.2,0,1,'#dce8f6',.2],rand:.5}};
let randPixel=null;const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],SCHEIN=new Map();
// Schein in sechs gerasterten Stufen statt als weicher Verlauf (VB5-11)
function scheinBild(x,y,r,c){const w=180,h=Math.round(180*B.H/B.W),k=[w,h,x,y,r,c].join();let b=SCHEIN.get(k);if(!b){b=mk(w,h);const g=b.getContext('2d'),im=g.createImageData(w,h),d=new Uint32Array(im.data.buffer),[R0,G0,B0]=rgb(c);for(let v=0;v<h;v++)for(let u=0;u<w;u++){const n=Math.floor(cl(1-Math.hypot(u-x*w,v-y*h)/(r*Math.max(w,h)))*6+BAY[(v&3)*4+(u&3)]/16)/6;d[v*w+u]=(0xff000000|(B0*n)<<16|(G0*n)<<8|(R0*n))>>>0;}g.putImageData(im,0,0);if(SCHEIN.size>12)SCHEIN.clear();SCHEIN.set(k,b);}return b;}
function licht(l){l=typeof l==='string'?LICHT[l]:l;flach();const {W,H}=B;if(l.mal){G.globalCompositeOperation='multiply';F(G,0,0,W,H,l.mal);}if(l.schein){const [x,y,r,c,a]=l.schein;G.globalCompositeOperation='screen';G.globalAlpha=a;G.drawImage(scheinBild(x,y,r,c),0,0,W,H);}flach();rand(l.rand??.7);}
// Dunkle Ecken in gerasterten Stufen, nie als weicher Verlauf (Wunsch Thomas: alles Pixelgrafik). pixel = Punkte des kleinen Bilds in der Breite, balken = schwarze Streifen oben und unten
function rand(a=.7,balken=true,pixel=0){flach();const {W,H}=B;if(a>0){const w=pixel||180,h=Math.round(w*H/W);if(!randPixel||randPixel.fuer!==w+'x'+h){randPixel=mk(w,h);randPixel.fuer=w+'x'+h;const g=randPixel.getContext('2d'),im=g.createImageData(w,h),d=new Uint32Array(im.data.buffer),r0=Math.min(w,h)*.45,r1=Math.max(w,h)*.72;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=cl((Math.hypot(x-w/2,y-h/2)-r0)/(r1-r0)),n=Math.floor(u*6+BAY[(y&3)*4+(x&3)]/16)/6;d[y*w+x]=(Math.round(Math.min(1,n)*255)<<24|0x06070b)>>>0;}g.putImageData(im,0,0);}G.globalAlpha=a;G.drawImage(randPixel,0,0,W,H);flach();}if(balken){const b=Math.round(H*(H>W?.055:.04));F(G,0,0,W,b,'#0b0706');F(G,0,H-b,W,b,'#0b0706');}}

// ---------- Figuren ----------
// Maßstab k = 1: ein Mann ist rund 90 Einheiten hoch (wie in grom-intro.js)
function figur(g,a,x=a.x,y=a.y,k=1){const ax=a.x,ay=a.y;a.x=a.y=0;g.save();g.translate(x,y);g.scale(k/.6,k/.6);try{window.MG.renderLudusActors(g,[a]);}finally{g.restore();a.x=ax;a.y=ay;}}
const leer=()=>({weapon:null,secondary:null,shield:null,armor:{}});
const PANZER=['helm','chestplate','leftarm','rightarm','leftleg','rightleg','leftshoulder','rightshoulder'];
function mensch(o={}){const M=window.MG,g=M.makeGladiator(0);g.enemy=true;g.scars=[];g.equipment=leer();g.enemyGear=leer();g.kills=0;g.fame=0;const ap=o.look;o={...o};delete o.look;Object.assign(g,o);if(ap)g.appearance={...g.appearance,...ap};return g;}
function ruesten(g,q,{ohne=[],art='metal',waffe,schild,mantel}={}){const M=window.MG;g.enemyGear=leer();for(const t of PANZER)if(!ohne.includes(t))g.enemyGear.armor[t]=M.makeItem('armor',t,q,art);if(waffe)g.enemyGear.weapon=M.makeItem('weapon',waffe,q);if(schild)g.enemyGear.shield=M.makeItem('shield',schild,q);g.fame=mantel?M.mantles[mantel-1].fame:0;return g;}
const akteur=(g,o)=>({g,id:g.id,team:0,x:0,y:0,a:0,phase:0,state:'idle',energy:100,ammo:0,moveSpeed:0,bloodMarks:{},seed:3,wind:0,swing:0,...o});

// ---------- Uhr und Ablauf ----------
let T=0,zl=1,EV={},lage=null;// lage = {s: Sequenz, i: Szene, t0}
const SEQS={},PLAN=[];const DAUER=s=>s.len/(s.tempo||1);
const einmal=(k,t,ab,f)=>{if(t>=ab&&!EV[k]){EV[k]=1;f();}};
const VG=window.VG={T:()=>T,TEST,RUHIG,SEQ,TAU,cl,sm,mix,rampe,hsh,R,rnd,mk,F,rgb,mixHex,bahn,$,G,B,K,hoch,kamera,welt,flach,ton2,licht,LICHT,rand,figur,mensch,ruesten,akteur,PANZER,leer,einmal,
 schlagNach(z){const T0=LIED.TAKT,a=T0.ab.filter(x=>x<=z).pop()??T0.ab[0];return a+Math.ceil((z-a)/T0.schlag-1e-6)*T0.schlag;},spiel,eigen,EIGEN,raumLaut,raumBauen,liedStart,liedLaut,liedSchluss,LIED,liedKette,ausgang,BETT,bettBauen,rauschen,sag,textWeg,LOG,gesagt,ms:[],zeitlupe:v=>{zl=v;},figurenUhr,melde,held:null,eingabe:null,
 sequenz(s){SEQS[s.id]=s;s.szenen.forEach(z=>z.dauer=DAUER(z));s.dauer=s.szenen.reduce((a,z)=>a+z.dauer,0);return s;},
 schleife:null,// Auswahl: eigenes Malen ohne Filmuhr
 lauf:()=>({T,seq:lage?.s.id||'',szene:lage?lage.s.szenen[lage.i].id:'',t:lage?(T-lage.t0)*(lage.s.szenen[lage.i].tempo||1):0,lied:!!lied,guete:B.GUETE,W:B.W,H:B.H}),
 lied:()=>({an:!!lied,da:!!liedBuf,g:lied?.g.gain.value||0,m:lied?.m.gain.value??1,s:lied?.s.gain.value??1,versatz:lied?AC.currentTime-lied.t0-liedOrt():0}),plan:()=>PLAN.map(id=>({id,ab:SEQS[id]?.dauer})),seqs:SEQS};
function schritt(dt){// true = Film läuft weiter
 T+=dt;while(!lage||T-lage.t0>=lage.s.szenen[lage.i].dauer-1e-9){let s,i,t0;if(!lage){s=SEQS[PLAN[0]];i=0;t0=T-dt;}else{t0=lage.t0+lage.s.szenen[lage.i].dauer;if(lage.i+1<lage.s.szenen.length){s=lage.s;i=lage.i+1;}else{s=SEQS[PLAN[lage.p+1]];i=0;if(!s)return false;}}
  const p=lage?(i?lage.p:lage.p+1):0,neu=!lage||lage.s!==s;if(neu&&!s.fertig){if(TEST)throw new Error('sequence not built '+s.id);T-=dt;return true;}/* Sequenz noch nicht fertig geladen: das Bild wartet */
  lage={s,i,t0,p};EV={};zl=1;if(neu){vorladen(p+1).then(()=>vorholen(PLAN[p+2]));if(s.lied!=null&&!(liedLage&&Math.abs(liedOrt()-s.lied)<.25))liedStart(s.lied);/* läuft das Lied an dieser Stelle schon, spielt es einfach weiter */}s.szenen[i].an?.();}
 const z=lage.s.szenen[lage.i],d=dt*zl*(z.tempo||1);figurenUhr(d);z.schritt?.((T-lage.t0)*(z.tempo||1),d);bettSchritt();liedSchritt();B.wackel*=Math.exp(-dt*5);if(B.wackel<.02)B.wackel=0;B.blitz=Math.max(0,B.blitz-dt*5);if(textUhr&&T>textUhr)textWeg();return true;}
function malen(){if(!lage)return;const z=lage.s.szenen[lage.i],t=(T-lage.t0)*(z.tempo||1);flach();z.malen(t);if(B.blitz>0)ton2('#fff2d8',B.blitz*.85);const ein=z.ein??0,ab=z.ab??0;if(ein)ton2('#0b0706',1-sm(t/ein));if(ab)ton2('#0b0706',sm((t-z.len+ab)/ab));}
let letzt=0,langsam=0,bilder=0,schwer=0,gerade=false;
function schleife(z){if(aus)return;const roh=(z-letzt)/1000;letzt=z;if(roh>0&&!document.hidden){const a=performance.now();
  if(VG.schleife){const d=Math.min(.05,roh);figurenUhr(d);VG.schleife(d);}
  else if(lage||PLAN.length){let dt=gleichlauf(Math.min(.25,roh));while(dt>1e-6){const d=Math.min(1/30,dt);if(!schritt(d)){ende();break;}dt-=d;}/* schafft das Gerät keine 60 Bilder, lieber gleichmäßig jedes zweite als mal so, mal so */if(roh>.024||schwer<11||(gerade=!gerade)){const m=performance.now();malen();schwer+=(performance.now()-m-schwer)*.08;}}
  const ms=performance.now()-a;VG.ms.push(ms);if(VG.ms.length>4000)VG.ms.splice(0,2000);if(++bilder>30){langsam+=(Math.max(ms,roh*1000>34?Math.min(60,roh*1000):0)-langsam)*.06;if(langsam>30&&B.GUETE>.66){B.GUETE*=.82;langsam=14;messen();}}}
 rAF(schleife);}
function still(){liedHalt(.05);for(const k in raumSoll)raumLaut(k,0,.05);textWeg();try{const S=window.AT3STIMME;if(S?.istAn?.()){S.aus();if(ton&&AC)S.ein(ACF);}}catch(e){}liedLage=null;}
function schluss(ganz){if(aus)return;aus=true;still();setTimeout(()=>{try{AC?.close();}catch(e){}},80);melde('ende',{ganz:!!ganz,wahl:VG.held?.wahl});}
function ende(){still();if(eltern){schluss(true);return;}/* direkt geöffnet: noch einmal ansehen oder neu wählen */lage=null;PLAN.length=0;const e=$('vgEnde');e.hidden=false;$('vgZu').hidden=true;e.innerHTML='<button class="vgLos" type="button"></button><button type="button"></button>';const [a,b]=e.children;a.textContent=TX.nochmal;b.textContent=TX.neu;a.onclick=()=>{e.hidden=true;VG.start(letzterPlan);};b.onclick=()=>{location.search='';};}
$('vgZu').onclick=()=>eltern?schluss(false):ende2();addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('vgZu').hidden)$('vgZu').click();});
const ende2=()=>{if(PLAN.length){PLAN.length=0;lage=null;ende();}else location.reload();};
let letzterPlan=[];
// Film starten: Reihenfolge der Sequenzen
VG.start=ids=>{letzterPlan=ids.slice();PLAN.length=0;PLAN.push(...ids);lage=null;T=0;textUhr=0;VG.schleife=null;$('vgZu').hidden=false;liedLaden();return vorladen(0);};
VG.reihe=()=>['jung',...(DA.length?DA:['probe'])];
// ---------- Laden ----------
const KERN=['data','household','management','scout','sim','benchmark','school','world','kampfsound','weapon-art','schild-art','arena','face-shots'];// für Auswahl und alle Figuren; der Rest kommt mit seiner Sequenz
// Spielstart schneller: Ohne Schulen erzeugt world.js beim Laden 30 Schulen mit 540 Gladiatoren, die der Film nie zeigt (Handy: Sekunden Stillstand vor der Auswahl). Dieselbe leere Welt wie in kampfkern.js. Aus mit ?schnell=0
function leereWelt(){const S=window.MG?.s;if(!S||/[?&]schnell=0(?![0-9])/.test(eltern?eltern.location.search:location.search))return;S.world={version:1,schools:[{id:'at3-leer',name:'',roster:[],teams:[],history:[],strength:1,rankPoints:0,fame:0,wins:0,losses:0}],people:{},teams:{},weapons:{},names:{},lastDay:S.day,log:[],spyReports:[]};}
const geladen=new Map(),skript=(u,danach)=>{if(!geladen.has(u))geladen.set(u,new Promise((ok,nein)=>{const s=document.createElement('script');s.async=false;s.src=u+'?v='+V;s.onload=()=>{danach?.();ok();};s.onerror=()=>nein(new Error(u));document.head.appendChild(s);}));return geladen.get(u);};
VG.skript=skript;const luft=VG.luft=()=>new Promise(o=>setTimeout(o,0));
const DATEI={jung:'lanistawahl.js',bewegung:'vorgeschichte-probe.js'};
// Sequenz i samt 1.0-Teilen laden und ihre Bilder vorbereiten (während die vorige läuft)
async function vorladen(i){const id=PLAN[i];if(!id)return;await skript(DATEI[id]||'vorgeschichte-'+id+'.js');const s=SEQS[id];if(!s)throw new Error('sequence '+id);if(s.fertig)return;return s.baut??=(async()=>{for(const f of s.laden||[])await skript(f.includes('/')||f.endsWith('.js')?f:'../'+f+'.js');await luft();await s.bauen?.();if(AC)for(const k of s.klang||[])try{/* im Hintergrundkern rechnen: Publikum und Jubel hielten sonst die Verjüngung auf dem Handy bis zu zwei Sekunden an */const w=window.KampfSound.prefill(AC,k,{max:1});if(!w||!await w)window.KampfSound.buffer(AC,k,{sync:true,max:1});await luft();}catch(e){}saetzeVor(s.saetze);s.fertig=true;})().catch(fehler);}
// Teile einer Sequenz holen und alles vorbereiten, was nicht vom gewählten Mann abhängt (vorab). Während der Auswahl die ersten zwei, später immer die übernächste: vor dem Markt läuft nur eine Szene von zehn Sekunden
const geholt=new Map();function vorholen(id){if(!id||TEST)return null;if(!geholt.has(id))geholt.set(id,(async()=>{try{await skript(DATEI[id]||'vorgeschichte-'+id+'.js');const s=SEQS[id];for(const f of s.laden||[])await skript(f.includes('/')||f.endsWith('.js')?f:'../'+f+'.js');await luft();await s.vorab?.();}catch(e){console.warn('Forty Silver preload:',e);}})());return geholt.get(id);}
async function vorab(){if(PLAN.length)return;for(const id of DA.slice(0,2))await vorholen(id);}
// Nur Tests: mit festen Schritten bis zur Sekunde sek vorrechnen und das Bild malen (Zeit läuft nur vorwärts)
VG.stelle=(sek,bild=true)=>{let ok=true;while(ok&&T<sek-1e-6)ok=schritt(Math.min(1/60,sek-T));if(bild&&ok)malen();return VG.lauf();};VG.malen=malen;
VG.ganz=async ids=>{await VG.start(ids);for(let i=1;i<ids.length;i++)await vorladen(i);return PLAN.reduce((a,id)=>a+SEQS[id].dauer,0);};
(async()=>{const a=performance.now(),balken=k=>{const b=$('vgLaden').querySelector('b');if(b)b.style.width=Math.round(k*100)+'%';};let n=0;const alle=KERN.length+2;
 await Promise.all(KERN.map(f=>skript('../'+f+'.js',()=>{if(f==='data'&&window.MG&&!window.MG.ui)window.MG.ui={getPage:()=>'arena',render(){},click(){},notify(){},modal(){},close(){},open(){}};if(f==='school')leereWelt();balken(++n/alle);})));
 await skript('vorgeschichte-kern.js');await window.VGKERN.bereit;await skript('lanistawahl.js');messen();try{await document.fonts.load('25px "AT3 Text"');}catch(e){}
 (async()=>{try{if(TEST)return;await skript('stimme.js');while(!AC&&!aus)await new Promise(o=>setTimeout(o,400));if(ton&&!aus)AT3STIMME.ein(ACF);}catch(e){console.warn('Forty Silver voice:',e);}})();
 VG.ladeMs=performance.now()-a;balken(1);const weg=()=>{$('vgLaden').style.opacity=0;setTimeout(()=>{$('vgLaden').style.display='none';},420);};
 if(SEQ){VG.wahl.vorgabe();const id=/^\d$/.test(SEQ)?'0'+SEQ:SEQ,ab=DA.indexOf(id);if(!TEST)await VG.start(ab>=0?DA.slice(ab):[id]);}else if(!TEST){let w=null;try{w=eltern?.AT3ANKUNFT?.mann();}catch(e){}/* VB6: im Spiel schon gewählt → gleich der Film mit ihm */if(w){VG.wahl.vorgabe(w);wecken();await VG.start(VG.reihe());}else{VG.wahl.zeigen();setTimeout(vorab,900);}}
 weg();VG.bereit=true;melde('bereit');if(!TEST)rAF(z=>{letzt=z;schleife(z);});})().catch(fehler);
})();
