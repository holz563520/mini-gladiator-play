'use strict';
// WAS DIE DATEI TUT: Groms Rückblende (prototypes/grom/AUFTRAG.md Teil 2, Thomas 15.12.2026): wie Grom Ironeye sein linkes Auge verlor, rund 59 Sekunden, englischer Erzähler.
// Läuft nur im Rahmen grom-intro.html, den ludus/grom.js öffnet (erstes Antippen von Grom, danach Knopf „How did you lose the eye?“) und danach entlädt.
// · Vorhandenes aus 1.0, unverändert und erst hier geladen: Figuren und Körperteile (arena.js), Arctotherium (baer.js, baer-koepfe.js, baer-nahkopf.js), Stürze (sturz-fx.js), Gesicht abziehen
//   (tier-shots.js „flay“, Fassung mit Krallen; rohes Gesicht an der Figur: skalp.js, nur in diesem Rahmen eingeschaltet), Großaufnahmen (face-shots.js), Geräusche (kampfsound.js, baer-sound.js), Stimme (stimme.js).
// · Grom kommt nur aus dist/grom.js. Der junge Grom (JUNG) ist dessen Aussehen ohne das Merkmal: zwei Augen, heiles Gesicht, voller Bart, normale Zähne.
// · Vor der letzten Szene ist das verletzte Gesicht nie zu sehen: ab dem Hieb ist er nur Schattenriss, in der Schmiede sind nur Arme und Schürze im Bild.
// · Speicher abgeschottet wie kampffenster.js: 1.0 schreibt nur in den Arbeitsspeicher des Rahmens. Keine Wirkung auf Gold, Werte, Zufall oder Kader; die Toten sind Kulisse.
// · Leistung: Ränge und Schlachtfeld einmal vorgezeichnet, je Bild nur Ausschnitte, Bär und höchstens zwei Figuren. Auf langsamen Geräten sinkt die Auflösung von selbst.
// Nachricht an die Seite: {gi:1, art:'bereit'|'ende'|'fehler'}. Nur für Tests: ?gitest=1 (Uhr von Hand, GI.stelle(sek)).
(()=>{
const V=(location.search.match(/[?&]v=([^&]*)/)||[])[1]||'101d90c4',TEST=/[?&]gitest=1/.test(location.search);
const eltern=window.parent!==window?window.parent:null,melde=(art,o)=>{try{eltern&&eltern.postMessage(Object.assign({gi:1,art},o),location.origin);}catch(e){}};
const $=id=>document.getElementById(id);
// ---------- Texte (Spielinhalt, englisch) ----------
const TX={laden:'Waking the bear. Nobody volunteered.',zu:'Skip',tonAn:'Sound on',tonAus:'Sound off',fehler:'The memory would not open. Grom says he was there, that has to do.',zurueck:'Back to the Ludus',titel:'Grom Ironeye'};
const SATZ={feld:'Twelve men went in. It was meant to be a short afternoon.',mama:'This is Mama. Twelve hundred kilos. The arrows only hurt her feelings.',gesicht:'Mama collected faces.',
 grom:'This is Grom. Back then he still had two eyes.',hieb:'Mama took one.',ende:'Grom took Mama.',schmiede:'The Medicus offered him an eyepatch. Grom wanted iron.',gold:'And for the teeth, gold.',name:'And so they called him Grom Ironeye.'};
// ---------- Speicher abschotten; Stimme und Klänge dürfen die Werte aus ihren Editoren lesen ----------
const echt=(()=>{try{return window.localStorage;}catch(e){return null;}})(),mem=new Map(),lesbar=k=>/^mg-(voice-en|kampfsound)/.test(k);
const fake={getItem:k=>{k=String(k);if(mem.has(k))return mem.get(k);try{return lesbar(k)&&echt?echt.getItem(k):null;}catch(e){return null;}},setItem:(k,v)=>{mem.set(String(k),String(v));},removeItem:k=>{mem.delete(String(k));},clear:()=>mem.clear(),key:i=>[...mem.keys()][i]??null,get length(){return mem.size;}};
try{Object.defineProperty(window,'localStorage',{configurable:true,get:()=>fake});}catch(e){}
let aus=false;
function schluss(art){if(aus)return;aus=true;try{window.AT3STIMME?.aus();}catch(e){}try{ORT?.disconnect();if(eigen)AC?.close();}catch(e){}melde(art||'ende',{ganz:T>=ENDE-.1});}
$('giZu').textContent=TX.zu;$('giZu').onclick=()=>schluss();addEventListener('keydown',e=>{if(e.key==='Escape')schluss();});$('giLaden').firstElementChild.textContent=TX.laden;
function fehler(e){console.warn('Grom intro:',e);const L=$('giLaden');L.style.opacity=1;L.hidden=false;L.innerHTML='<span></span>';L.firstChild.textContent=TX.fehler;$('giZu').textContent=TX.zurueck;}
if(window.localStorage!==fake){fehler('storage');return;}
const cache=new Map();window.MGSave={get:k=>cache.has(k)?cache.get(k):null,set(k,v){cache.set(k,v);},setMany(e){for(const [k,v] of e)cache.set(k,v);},removeProfile(){},async flush(){},get error(){return '';}};

// ---------- Rechnen ----------
const TAU=Math.PI*2,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sm=v=>{v=cl(v);return v*v*(3-2*v);},mix=(a,b,k)=>a+(b-a)*k,rampe=(t,a,b)=>cl((t-a)/(b-a)),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
let zs=99173;const R=()=>{zs=zs*16807%2147483647;return zs/2147483647;},rnd=(a,b)=>a+R()*(b-a);
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));c.getContext('2d').imageSmoothingEnabled=false;return c;};
const F=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};

// ---------- Ton ----------
let AC=null,eigen=true,ton=true,ORT=null,menge=null;const LOG=[],merk=(art,...a)=>{if(TEST)LOG.push([+T.toFixed(3),art,...a]);};// Ereignisliste nur für Prüfvideos
addEventListener('pointerdown',()=>{AC?.resume?.().catch?.(()=>{});});
const KLANG=['ooh1','ooh2','crowd','cheer1','hurt02','hurt07','hitBlunt','boneCrack','skullCrack','sever','hitStab','tr_hammer','fall','rise','sand','step','dying','effort','bruell06','bk_holz','bk_schildSchwer','bk_durch','swingHeavy','tr_klinge','bk_klinge','tr_metallStumpf'];
function tonAn(){if(AC||TEST)return;const A=window.AudioContext||window.webkitAudioContext;try{AC=eltern&&eltern.L4GROM&&eltern.L4GROM.filmLaeuft()?.ton||null;}catch(e){AC=null;}eigen=!AC;if(!AC&&!A)return;try{AC=AC||new A();ORT=AC.createGain();ORT.gain.value=.55;const k=AC.createDynamicsCompressor();ORT.connect(k);k.connect(AC.destination);AC.resume?.().catch?.(()=>{});}catch(e){AC=null;}}
const spiel=(k,vol=1,ab=0,pitch=1)=>{merk('klang',k,vol,ab,pitch);if(AC&&ton&&AC.state==='running')try{window.KampfSound.play(AC,ORT,k,{vol,at:AC.currentTime+ab,pitch,sync:true,max:1});}catch(e){}};
const baer=(k,vol=1)=>{merk('baer',k,vol);if(AC&&ton&&AC.state==='running')try{BAER.audio.playFor(k,DB,vol);}catch(e){}};
function rausch(d,A=AC){const b=A.createBuffer(1,A.sampleRate*d,A.sampleRate),x=b.getChannelData(0);let l=0;for(let i=0;i<x.length;i++){l=(l+.03*(Math.random()*2-1))/1.02;x[i]=l*3+(Math.random()*2-1)*.12;}return b;}
// Murmeln der Ränge; verstummt beim Hieb
function mengeAn(){if(!AC||menge)return;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=rausch(3);s.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.6;g.gain.value=0;s.connect(f);f.connect(g);g.connect(ORT);s.start();menge=g;}
const mengeLaut=(v,z=.4)=>{if(menge)menge.gain.setTargetAtTime(ton?v:0,AC.currentTime,z);};
function zischen(d,vol){merk('zischen',d,vol);if(AC&&ton&&AC.state==='running')zischenIn(AC,ORT,AC.currentTime,d,vol);}
function zischenIn(A,ziel,t,d,vol){const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=rausch(d,A);f.type='highpass';f.frequency.value=2600;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(f);f.connect(g);g.connect(ziel);s.start(t);}
function klirr(vol){merk('klirr',vol);if(AC&&ton&&AC.state==='running')klirrIn(AC,ORT,AC.currentTime,vol);}
function klirrIn(A,ziel,t,vol){for(const [f,v,d] of [[1180,.5,.5],[2090,.3,.35],[3310,.18,.22],[590,.3,.12]]){const o=A.createOscillator(),g=A.createGain();o.frequency.value=f*(1+Math.random()*.01);g.gain.setValueAtTime(v*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(ziel);o.start(t);o.stop(t+d);}}
$('giTon').textContent=TX.tonAn;$('giTon').onclick=()=>{ton=!ton;$('giTon').textContent=ton?TX.tonAn:TX.tonAus;$('giTon').setAttribute('aria-pressed',ton);const S=window.AT3STIMME;if(S&&AC)ton?S.ein(AC):S.aus();if(menge)mengeLaut(ton?MENGE:0,.1);AC?.resume?.();};
let MENGE=0;const raenge=(v,z)=>{merk('menge',v,z);MENGE=v;mengeLaut(v,z);};
let textUhr=0;function sag(k,dauer){const s=SATZ[k],e=$('giText');e.firstElementChild.textContent=s;e.classList.add('an');textUhr=T+dauer;GI.gesagt.push(k);merk('satz',s);if(AC&&ton)window.AT3STIMME?.sag(s);}

// ---------- Besetzung ----------
let M,DB,JUNG,ALT,OPFER,BILD=null,FELD=null,RAENGE=null;
const leer=()=>({weapon:null,secondary:null,shield:null,armor:{}});
function mensch(o={}){const g=M.makeGladiator(0);g.enemy=true;g.scars=[];g.equipment=leer();g.enemyGear=leer();g.kills=0;g.fame=0;const ap=o.look;delete o.look;Object.assign(g,o);if(ap)g.appearance={...g.appearance,...ap};return g;}
const akteur=(g,o)=>({g,id:g.id,team:0,x:0,y:0,a:0,phase:0,state:'idle',energy:100,ammo:0,moveSpeed:0,bloodMarks:{},seed:3,wind:0,swing:0,...o});
// Veteranen: volle 1.0-Rüstung (Güte 2–5), ohne = fehlende Teile
const PANZER=['helm','chestplate','leftarm','rightarm','leftleg','rightleg','leftshoulder','rightshoulder'];
function ruesten(g,q,ohne=[],art='metal'){for(const t of PANZER)if(!ohne.includes(t))g.enemyGear.armor[t]=M.makeItem('armor',t,q,art);return g;}
const ohneWaffen=(g,w=null)=>{g.enemyGear={...g.enemyGear,weapon:w,shield:null};return g;};
function figur(g,a,x,y,k=1){const ax=a.x,ay=a.y;a.x=a.y=0;g.save();g.translate(x,y);g.scale(k/.6,k/.6);try{M.renderLudusActors(g,[a]);}finally{g.restore();a.x=ax;a.y=ay;}}
function besetzen(){M=window.MG;DB=BAER.create('arctotherium',4711);DB.weight=1200;DB.name='Mama';
 const L=M.grom.look();JUNG=mensch({look:{...L,mark:'grom-jung'},height:M.grom.height,weight:M.grom.weight,muscle:58,armStrength:100,id:'grom-jung',name:'Grom'});ruesten(JUNG,4,['helm']);JUNG.enemyGear.weapon=M.makeItem('weapon','gladius',4);JUNG.enemyGear.shield=M.makeItem('shield','roundshield',4);
 // Gesichtszüge wie beim heutigen Grom, nur heil: gleiche Augenfarbe, Braue, Kinn, aber gerade Nase und normale Zähne
 const alt=M.faceTraits,Z=Object.freeze({...alt.neutral,iris:'#9fc3cc',brow:2,browLow:true,mouth:'firm',chin:2,cheek:true,ears:1}),neu=g=>g?.appearance?.mark==='grom-jung'?Z:alt(g);Object.assign(neu,alt);neu.neutral=alt.neutral;M.faceTraits=neu;
 ALT=mensch({look:L,height:M.grom.height,weight:M.grom.weight,id:'grom',name:M.grom.NAME});
 OPFER=mensch({look:{skin:'#c19169',shade:'#875e43',hair:'#6b4426',style:1,beard:0,faceSeed:'vorletzter'},height:176,weight:78,id:'vorletzter',name:'Number Eleven'});ruesten(OPFER,3,['helm']);OPFER.scars=[{part:'head'}];
 M.skalp.on=true;}// nur in diesem Rahmen: rohes Gesicht an der kleinen Figur

// ---------- Kulisse: Ränge (1 Punkt je Einheit) und Schlachtfeld (einmal vorgezeichnet) ----------
// Welt: x 0…840, Sand y 0 (Mauerfuß) … 300 (vorn), Mauer und Ränge darüber
const BREIT=840,TIEF=320,HOCH=330;
function raengeMalen(jubel){const c=mk(BREIT,HOCH),g=c.getContext('2d'),W=BREIT,sky=g.createLinearGradient(0,0,0,130);sky.addColorStop(0,'#2a2030');sky.addColorStop(1,'#8a5236');g.fillStyle=sky;g.fillRect(0,0,W,HOCH);
 // Oberkante mit Masten und Sonnensegeln
 for(let x=0;x<W;x+=60){F(g,x+8,62,3,44,'#2a1c15');g.fillStyle=x/60&1?'#6f2a20':'#a8855a';for(let i=0;i<60;i++){const s=Math.round(Math.sin(i/60*Math.PI)*9);g.fillRect(x+8+i,66+s,1,11);}}
 F(g,0,100,W,HOCH-100,'#4b3829');F(g,0,98,W,4,'#7c6146');
 const haut=['#d9ac82','#b9875f','#8e5f45','#e2c39b','#a6744f'],tuch=['#8f2f2a','#d6c7a5','#3f5a68','#b78d3c','#6c3b52','#e6dccb','#5a6b3a'];
 for(let r=0;r<11;r++){const y=104+r*15;F(g,0,y,W,15,r&1?'#3b2b20':'#443325');F(g,0,y+13,W,2,'#6b5642');
  for(let x=2+(r&1)*4;x<W-5;x+=8){const n=hsh(x*1.3+r*97);if(n<.14)continue;const s=haut[Math.floor(n*53)%5],k=tuch[Math.floor(n*97)%7],b=jubel&&n>.4?-2:n>.85?-1:0;F(g,x,y+6+b,6,7-b,k);F(g,x+1,y+2+b,4,4,s);F(g,x+1,y+1+b,4,2,n>.6?'#2b1d14':'#4c3320');if(jubel&&n>.4){F(g,x-1,y+b,1,6,s);F(g,x+6,y+b,1,6,s);}}}
 const sch=g.createLinearGradient(0,100,0,270);sch.addColorStop(0,'#1a100c99');sch.addColorStop(1,'#1a100c11');g.fillStyle=sch;g.fillRect(0,100,W,170);
 // Mauer mit Quadern, Toren, Bannern, Blutspritzern
 const my=HOCH-64;F(g,0,my,W,64,'#6a5138');for(let y=0;y<4;y++)for(let x=-(y&1)*16;x<W;x+=32){const n=hsh(x+y*71);F(g,x+1,my+4+y*15,30,13,n<.3?'#5e4731':n<.7?'#715841':'#7a6048');F(g,x+1,my+4+y*15,30,1,'#8b7054');}F(g,0,my-4,W,6,'#8f7455');F(g,0,my+2,W,2,'#3a291c');
 for(const x of [210,640]){F(g,x-26,my+6,52,58,'#8b7054');F(g,x-22,my+10,44,54,'#120b08');for(let i=-18;i<20;i+=7)F(g,x+i,my+10,2,54,'#3d3630');for(let y=my+20;y<HOCH;y+=14)F(g,x-22,y,44,2,'#3d3630');}
 for(const x of [60,330,480,780]){F(g,x-9,my-2,18,42,'#6e201b');F(g,x-7,my-2,14,40,'#a3352c');for(let i=0;i<9;i++){const b=4-Math.abs(i-4);F(g,x-b-1,my+8+i,b*2+2,1,'#d6b45a');}F(g,x-1,my+11,2,3,'#6e201b');F(g,x-5,my+22,10,2,'#d6b45a');F(g,x-9,my-4,18,3,'#4a3321');}
 for(let i=0;i<60;i++){const x=hsh(i*3.1)*W,y=my+20+hsh(i*7.7)*38;F(g,Math.round(x),Math.round(y),2+(i&1),1+Math.round(hsh(i)*5),'#5a1a14');}
 const fu=g.createLinearGradient(0,HOCH-12,0,HOCH);fu.addColorStop(0,'#20140c00');fu.addColorStop(1,'#20140c99');g.fillStyle=fu;g.fillRect(0,HOCH-12,W,12);return c;}
// Lache aus Pixeln: unregelmäßiger Rand, dunkler Saum, feuchter Glanz
function lache(g,x,y,rx,s,c=['#4a100c','#6e1712','#8a1f18']){const ry=rx*.36;for(let j=-Math.ceil(ry);j<=ry;j++)for(let k=0;k<3;k++){const q=[1,.82,.5][k],w=Math.sqrt(Math.max(0,1-(j/ry/q)**2))*rx*q*(.82+.3*hsh(s+j*3.3+k));if(Math.abs(j)<=ry*q&&w>1){const o=Math.round((hsh(s*3+j)-.5)*4);F(g,Math.round(x-w)+o,Math.round(y+j),Math.round(w*2),1,c[k]);}}
 for(let i=0;i<9;i++){const a=hsh(s+i*5.1)*TAU,d=rx*(1+hsh(s+i)*.7);F(g,Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d*.4),1+(i&1)*2,1,c[1]);}F(g,Math.round(x-rx*.3),Math.round(y-ry*.4),Math.round(rx*.25),1,'#c2534a');}
function schleif(g,x0,y0,x1,y1,s){const n=Math.hypot(x1-x0,y1-y0);for(let i=0;i<n;i+=1){const u=i/n,x=mix(x0,x1,u)+Math.sin(u*7+s)*3,y=mix(y0,y1,u)+Math.sin(u*5+s)*2;for(let k=-5;k<=5;k++)if(hsh(i*1.7+k*9.1+s)<.72-Math.abs(k)*.07)F(g,Math.round(x),Math.round(y+k*.7),2,1,hsh(i+k*3+s)<.45?'#5a1611':'#7a2119');}}
function schildBruch(g,id,x,y,a,s){for(const [sd,d,dr] of [[-1,-7,-.5],[1,8,.35]]){g.save();g.translate(x+d,y+sd*2);g.rotate(a+dr);g.scale(1,.62);g.beginPath();g.moveTo(sd*40,-40);g.lineTo(0,-40);for(let i=0;i<=10;i++)g.lineTo((i&1?3:-3)*(1+hsh(s+i)),-30+i*6);g.lineTo(0,40);g.lineTo(sd*40,40);g.closePath();g.clip();g.scale(1.25,1.25);M.shieldArt.draw(g,M.makeItem('shield',id,3),{team:s&1});g.restore();}
 for(let i=0;i<7;i++)F(g,Math.round(x+(hsh(s+i*2)-.5)*46),Math.round(y+(hsh(s+i*5)-.5)*20),4+i%3,1,i&1?'#8a6440':'#5a3b22');}
function waffe(g,id,x,y,a){g.save();g.translate(x,y);g.rotate(a);g.scale(1.25,1.25);try{M.weaponArt.draw(g,M.makeItem('weapon',id,3),{blood:.6});}catch(e){}g.restore();}
// Pfeil: Spitze bei 0,0 im Sand oder Fell, Schaft läuft nach +x
function pfeil(g,len,ab){F(g,0,-.6,len,1.4,'#8a6440');F(g,0,.3,len,.5,'#5a3b22');if(ab){F(g,len,-.9,1.4,.8,'#c99a62');F(g,len,.2,.8,.7,'#c99a62');}else{F(g,len-6,-2.1,5,1.5,'#d8d2c0');F(g,len-6,.7,5,1.5,'#b9b19a');F(g,len-.5,-.8,1.4,1.7,'#3b2a1b');}}
// Zehn Tote (der Elfte und Grom leben noch). fehlt = abgerissene Teile, los = wo sie liegen
const TOTE=[[52,92,-1,['rt','rsh','rf'],[['rt',96,118,1.9]],3,[]],[118,214,1,[],[],4,['helm'],1],[178,78,1,['head'],[['head',238,96,.5]],4,[]],[214,262,-1,['lua','lfa','lh'],[['lua',150,268,1.2],['lh',262,286,.6]],2,[]],[598,300,-1,[],[],3,['helm'],1],
 [690,36,1,['rfa','rh','lsh','lf'],[['rfa',640,52,2.2],['lf',738,60,.2]],5,[]],[352,276,1,['head','lua','lfa','lh'],[['head',300,262,-.6]],3,[]],[470,284,-1,['lt','lsh','lf'],[['lt',520,292,1.5]],4,[]],[668,214,1,['rua','rfa','rh'],[['rua',720,236,1.1]],2,[]],[742,96,-1,['head'],[['head',700,124,.8]],3,[]]];
function feldMalen(S){const c=mk(BREIT*S,TIEF*S),g=c.getContext('2d');g.scale(S,S);F(g,0,0,BREIT,TIEF,'#b58a55');
 for(let y=0;y<TIEF;y+=10){g.globalAlpha=.5;F(g,0,y,BREIT,10,mixHex('#8d6539','#c39a63',y/TIEF));}g.globalAlpha=1;
 for(let i=0;i<5200;i++){const x=hsh(i*1.31)*BREIT,y=hsh(i*2.77)*TIEF;F(g,Math.round(x),Math.round(y),1+Math.floor(hsh(i)*3),1,['#a67c49','#c9a26c','#94693d','#d3b07c'][i&3]);}
 for(let i=0;i<40;i++){const x=hsh(i*5.3)*BREIT,y=hsh(i*9.7)*TIEF;for(let k=0;k<4;k++)F(g,Math.round(x+k*7),Math.round(y+k*2),5,1,'#8d6539');}// Tatzen- und Fußspuren
 schleif(g,80,130,20,190,1);schleif(g,300,200,190,120,2);schleif(g,560,150,370,262,3);schleif(g,640,190,560,150,4);schleif(g,330,80,420,120,5);
 for(const [x,y,r,s] of [[60,96,34,1],[240,100,20,2],[180,84,36,3],[214,268,30,4],[604,304,33,5],[694,42,34,6],[300,266,17,7],[356,282,36,8],[474,290,30,9],[672,220,32,10],[744,102,38,11],[520,168,60,12],[440,176,26,13],[110,20,12,14]])lache(g,x,y,r,s*17);
 for(let i=0;i<260;i++){const x=hsh(i*11.3)*BREIT,y=hsh(i*4.9)*TIEF;F(g,Math.round(x),Math.round(y),1+(i%3),1,i&1?'#6e1712':'#8a2a20');}
 const dinge=[];
 for(const [x,y,seite,fehlt,los,guete,ohne,roh] of TOTE){const tot=mensch({look:{}});tot.dead=true;for(const p of fehlt){tot.body[p].missing=true;tot.body[p].hp=0;}tot.body.chest.hp=18;tot.body.belly.hp=30;ruesten(tot,guete,ohne);tot.scars=[{part:'head'},{part:'chest'}];if(roh)tot.faceFlayed={s:'fresh',day:0};
  const a=akteur(tot,{down:true,fallSide:seite,a:hsh(x)<.5?0:Math.PI,team:x&1,bloodMarks:{chest:.9,belly:.8,head:.6}});dinge.push([y,()=>figur(g,a,x,y)]);
  for(const [t,lx,ly,w] of los)dinge.push([ly,()=>{lache(g,lx,ly+4,9,lx);g.save();g.translate(lx,ly);g.scale(1/.6,1/.6);M.renderForgeEffects(g,[{part:t,angle:w,x:0,y:0,z:0,skin:tot.appearance.skin,armored:t!=='lh',g:{...tot,body:{...tot.body}},seed:lx}],[]);g.restore();}]);}
 for(const [y,f] of [[150,()=>schildBruch(g,'roundshield',140,150,.3,3)],[40,()=>schildBruch(g,'scutum',262,30,-.5,4)],[226,()=>schildBruch(g,'roundshield',286,232,1.1,7)],[130,()=>schildBruch(g,'scutum',20,150,.7,9)],[250,()=>schildBruch(g,'roundshield',600,262,.2,11)],[60,()=>schildBruch(g,'smallshield',590,50,.2,14)],
  [160,()=>waffe(g,'gladius',92,164,.4)],[120,()=>waffe(g,'spear',214,146,-.2)],[240,()=>waffe(g,'axe',160,236,2.6)],[110,()=>waffe(g,'trident',252,196,.25)],[290,()=>waffe(g,'gladius',410,262,-.6)],[60,()=>waffe(g,'mace',690,60,.9)]])dinge.push([y,f]);
 for(let i=0;i<16;i++){const x=30+hsh(i*8.8)*780,y=20+hsh(i*3.9)*290;dinge.push([y,()=>{F(g,Math.round(x)-3,Math.round(y),7,2,'#7a5733');g.save();g.translate(x,y);g.rotate(-1.57+(hsh(i)-.5)*1.1);pfeil(g,22+hsh(i*2)*8,hsh(i*6)<.3);g.restore();}]);}
 dinge.sort((a,b)=>a[0]-b[0]);for(const [,f] of dinge){try{f();}catch(e){console.warn('Grom intro field:',e);}}
 const s=g.createLinearGradient(0,0,0,46);s.addColorStop(0,'#24160caa');s.addColorStop(1,'#24160c00');g.fillStyle=s;g.fillRect(0,0,BREIT,46);return c;}
function mixHex(a,b,k){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*cl(k)).toString(16).padStart(2,'0')).join('');}

// ---------- Der Bär ----------
const BK=1.3;// Zeichenmaß neben den Figuren: aufgerichtet rund doppelt so hoch wie Grom
// 18 Pfeile und ein abgebrochener Speer. w = Stelle am Skelett, u längs, n quer (Skelett-Einheiten), r Richtung zur Körperachse, l sichtbare Länge (= Tiefe), ab = abgebrochen
const PFEILE=[['r',.08,11,.5,17],['r',.2,15,.15,13],['r',.3,6,.75,18],['r',.36,15.5,-.2,20],['r',.46,11,.35,9,1],['r',.52,16,.05,16],['r',.6,5,.6,15],['r',.66,17,-.35,21],['r',.74,12,-.1,12],['r',.82,17,.3,17],['r',.9,9,-.5,8,1],['r',.96,15,-.15,18],['r',.16,2,1,12],['r',.42,-1,1.1,10,1],['h',.45,6,-.3,15],['h',.7,7,.1,11],['b',.35,3,.5,13],['v',.3,4,.2,9,1]];
function baerNeu(x,y,f,mode='stand'){const a=BAER.actor(DB,mode);a.facing=1;a.mouthBlood=1;a.rate=1;a.over={};a.wounds=[{part:'brust',u:-4,v:-3,size:4,kind:'cut',seed:3},{part:'bauch',u:2,v:-4,size:3,kind:'stab',seed:5}];return {a,x,y,f,t:0,bruch:0,kralle:0,lappen:0};}
function baerSchritt(b,dt){b.t+=dt;const d=b.a.dist||0;BAER.step(b.a,dt,b.t);b.x+=b.f*((b.a.dist||0)-d)*BK*b.a.P.sz;}
function baerMalen(g,b){const a=b.a,k=BK,s=k*a.P.sz;const Rg=BAER.draw(g,a,b.x,b.y,k,b.f,{time:b.t,px:1/k});
 g.save();g.translate(b.x,b.y);g.scale(b.f*s,s);const ruck=Math.sin(b.t*23)*.05*cl((a.v||0)/60+(b.ruck||0)),{hx,hy,sx,sy,Nx,Ny}=Rg,ri=Math.atan2(sy-hy,sx-hx);
 const blut=(x,y,i)=>{F(g,x-1.7,y-1.1,3.6,2.6,'#3d0c08');F(g,x-1,y-.6,2.2,1.8,'#7d150e');F(g,x-.6,y+1,1.1,1.5+hsh(i)*4.5,'#7d150e');F(g,x+.6,y+1,.7,1+hsh(i+4)*2.5,'#5d140f');};
 for(let i=0;i<PFEILE.length;i++){const [w,u,n,r,l,ab]=PFEILE[i];let x,y,q=ri;
  if(w==='r'){x=mix(hx,sx,u)+Nx*n;y=mix(hy,sy,u)+Ny*n;}
  else if(w==='h'){const A=Math.atan2(Rg.hcy-Rg.nby,Rg.hcx-Rg.nbx);x=mix(Rg.nbx,Rg.hcx,u)+Math.sin(A)*n;y=mix(Rg.nby,Rg.hcy,u)-Math.cos(A)*n;q=A;}
  else{const L=Rg.legs[w==='b'?2:3],A=Math.atan2(L.ky-L.jy,L.kx-L.jx);x=mix(L.jx,L.kx,u);y=mix(L.jy,L.ky,u)-n;q=A-1.2;}
  const weg=b.bruch>hsh(i*3.7)*.8+.1,len=ab||weg?Math.min(l,5+hsh(i)*3):l;blut(x,y,i);g.save();g.translate(x,y);g.rotate(q-Math.PI/2-r+ruck*(i&1?1:-1));pfeil(g,len,ab||weg);g.restore();}
 // abgebrochener Speer in der Schulter
 {const x=mix(hx,sx,.86)+Nx*3,y=mix(hy,sy,.86)+Ny*3;blut(x,y,77);F(g,x-2.4,y-1.6,5,3.6,'#3d0c08');g.save();g.translate(x,y);g.rotate(ri-Math.PI/2-.75+ruck);F(g,0,-1.4,24,2.9,'#6b4a2c');F(g,0,-1.4,24,.9,'#9a7145');F(g,24,-1.2,3.5,.9,'#c99a62');F(g,24,.3,1.8,.9,'#c99a62');F(g,1,-1.8,2.6,3.6,'#7d8388');g.restore();}
 // frisches Blut an den Pranken
 for(const i of [1,3]){const L=Rg.legs[i],dx=Math.cos(L.ang),dy=-Math.sin(L.ang);for(let j=0;j<8;j++){const v=1+j*1.1,q=(hsh(j*5+i)-.5)*5;F(g,L.fx+dx*v-dy*q,Math.min(L.fy+2+dy*v+dx*q,-2),1.3,1.2+hsh(j*3+i)*1.6,j&1?'#7d150e':'#9c2018');}}
 // Kralle im Auge
 if(b.kralle>0){const e=auge(Rg,a);g.save();g.translate(e[0],e[1]);g.rotate(-.5);F(g,-2.2,-2,4.4,4,'#3d0c08');F(g,-1,1,1.4,8,'#8a1f18');kralle(g,0,0,.55);g.restore();}
 if(b.lappen>0){const L=Rg.legs[3],dx=Math.cos(L.ang),dy=-Math.sin(L.ang);g.save();g.translate(L.fx+dx*9,Math.min(L.fy,-5)+dy*9);g.rotate(Math.sin(b.t*31)*.5*b.lappen);hautlappen(g,.9);g.restore();}
 g.restore();b.R=Rg;return Rg;}
// Nahe Vorderpranke mit den Krallenspitzen auf einen Weltpunkt führen; w Richtung der Pranke (0 waagerecht nach vorn, negativ nach unten), k 0–1 Anteil
function pranke(b,X,Y,w,k){const a=b.a,O=a.over,SH=BAER.shapeOf(DB),c=a.pose?.cur||BAER.poseSet(a.mode,SH),s=BK*a.P.sz,tx=b.f*(X-b.x)/s-Math.cos(w)*11,ty=(Y-b.y)/s+Math.sin(w)*11;O.nx=mix(O.nx||0,tx-c.wx,k);O.ny=mix(O.ny||0,ty-c.wy,k);O.na=mix(O.na||0,w-c.pa,k);}
function auge(Rg,a){const h=(a.SH||BAER.shapeOf(a.bear)).headS,c=Math.cos(Rg.he),s=Math.sin(Rg.he);return [Rg.hcx+(5*c+-2.6*s)*h,Rg.hcy+(-5*s+-2.6*c)*h];}
// Kralle: Spitze bei 0,0, Wurzel nach rechts oben; k Größe
function kralle(g,x,y,k){for(let i=0;i<22;i++){const u=i/21,px=x+u*20*k,py=y-Math.sin(u*1.5)*9*k,w=(1+u*5)*k;F(g,px,py-w/2,1.4*k+.3,w,u<.25?'#e6d9b8':u>.8?'#4a3a2a':'#c8b896');F(g,px,py+w/2-.9*k,1.4*k+.3,.9*k,'#7a6a4e');}F(g,x+20*k,y-12*k,3*k,7*k,'#8a1f18');}
// Das Gesicht von Nummer elf: hängt an den Krallen, Augen- und Mundloch
function hautlappen(g,k){const s='#c19169';for(let j=0;j<14;j++){const w=[5,6,7,7,7,7,7,6.5,6,6,5,4.5,4,2.5][j]*k,o=Math.sin(j*.5)*k;F(g,o-w,j*k,w*2,k+.2,j%5===3?'#b98d6c':s);F(g,o-w,j*k,k,k,'#8a1f18');F(g,o+w-k,j*k,k,k,'#8a1f18');}
 F(g,-4.5*k,4*k,3*k,2*k,'#4a100c');F(g,1.5*k,4*k,3*k,2*k,'#4a100c');F(g,-5*k,2.6*k,4*k,k,'#6b4426');F(g,1*k,2.6*k,4*k,k,'#6b4426');F(g,-.8*k,7*k,1.8*k,1.4*k,'#5a1611');F(g,-2.6*k,10*k,5.2*k,1.3*k,'#4a100c');F(g,-6*k,0,12*k,1.5*k,'#6b4426');}

// ---------- Teilchen ----------
let TEIL=[],FLECK=[];
function spritz(x,y,n,v,dir,br,c,o={}){for(let i=0;i<n;i++){const a=dir+rnd(-br,br),s=rnd(.35,1)*v;TEIL.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,g:o.g??190,l:rnd(.5,1.1)*(o.l||1),L:1,b:o.b??y+rnd(20,90),s:(o.s||1)*(R()<.35?2:1.2),c:Array.isArray(c)?c[Math.floor(R()*c.length)]:c,art:o.art||0,w:rnd(0,6)});}}
const BLUT=['#8a1f18','#6e1712','#a32a20'],STAUB=['#c9a26c','#a67c49','#d8b987'];
const staub=(x,y,n,v)=>spritz(x,y,n,v,-1.57,1.5,STAUB,{g:26,l:1.5,s:2.4,b:y+14,art:'staub'});
function teilSchritt(dt){for(let i=TEIL.length-1;i>=0;i--){const p=TEIL[i];p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt;p.w+=dt*9;if(p.art==='staub'){p.vx*=1-2*dt;p.vy*=1-2*dt;}if(p.l<=0||p.y>p.b){if(p.y>p.b&&p.art!=='staub'&&FLECK.length<240)FLECK.push(p);TEIL.splice(i,1);}}}
function teilMalen(g){for(const p of TEIL){if(p.art==='staub'){g.globalAlpha=cl(p.l)*.5;F(g,p.x-p.s,p.y-p.s,p.s*2.5,p.s*2.5,p.c);g.globalAlpha=1;}else if(p.art){g.save();g.translate(p.x,p.y);g.rotate(p.w);if(p.art==='zahn'){F(g,-2.2,-1.7,4.4,3.4,'#fff6dc');F(g,-2.2,1,4.4,1.8,'#a32a20');}else if(p.art==='schildL'||p.art==='schildR')halbschild(g,p.art==='schildL'?-1:1);else if(p.art==='schwert'){g.scale(1.25,1.25);M.weaponArt.draw(g,JUNG.enemyGear.weapon,{blood:.3});}else{F(g,-6,-.6,12,1.3,'#8a6440');}g.restore();}else F(g,p.x,p.y,p.s,p.s,p.c);}}
function halbschild(g,sd){g.save();g.beginPath();g.moveTo(sd*40,-40);for(let i=0;i<=10;i++)g.lineTo((i&1?3:-3),-30+i*6);g.lineTo(sd*40,40);g.closePath();g.clip();g.scale(1.25,1.25);M.shieldArt.draw(g,JUNG.enemyGear.shield,{team:0});g.restore();}
function fleckMalen(g){for(const p of FLECK){if(/^sch/.test(p.art||'')){g.save();g.translate(p.x,p.b);g.scale(1,.6);g.rotate(p.w);if(p.art==='schwert'){g.scale(1.25,1.25);M.weaponArt.draw(g,JUNG.enemyGear.weapon,{blood:.3});}else halbschild(g,p.art==='schildL'?-1:1);g.restore();}else if(p.art==='zahn')F(g,p.x,p.b,3,2,'#e6dcc0');else if(p.art)F(g,p.x-5,p.b,10,1.2,'#8a6440');else F(g,p.x,p.b,p.s+1,1,p.c);}}

// ---------- Bühne ----------
const CV=$('giBild'),G=CV.getContext('2d',{alpha:false});let W=0,H=0,GUETE=1,EB=null,EB2=null,T=0,SZ=-1,WACKEL=0,BLITZ=0;const RUHIG=matchMedia('(prefers-reduced-motion: reduce)').matches;
function messen(){const r=Math.min(2,window.devicePixelRatio||1),w=innerWidth,h=innerHeight,k=Math.min(r,Math.sqrt(1.45e6/(w*h)))*GUETE;W=Math.round(w*k);H=Math.round(h*k);if(CV.width!==W||CV.height!==H){CV.width=W;CV.height=H;}EB=null;EB2=null;}
addEventListener('resize',messen);
const ebene=n=>{let c=n?EB2:EB;if(!c){c=mk(W,H);if(n)EB2=c;else EB=c;}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;return g;};
// Kamera: x,y Blickpunkt, b Breite (hoch) bzw. h Höhe (quer), die sicher zu sehen ist; der Blickpunkt liegt auf 54 % der Höhe
const K={x:0,y:0,z:1};
function kamera(x,y,b,h){const z=Math.min(W/b,H/h),hb=W/z/2;K.z=z;K.x=cl(x,hb,BREIT-hb);if(hb*2>BREIT)K.x=BREIT/2;const oben=H*.54/z,unten=H*.46/z;K.y=cl(y,-HOCH+oben,TIEF-unten);if(oben+unten>HOCH+TIEF)K.y=(TIEF-HOCH)/2;}
function welt(g){const s=RUHIG?0:WACKEL,ox=Math.round(rnd(-1,1)*s*K.z),oy=Math.round(rnd(-1,1)*s*K.z*.7);g.setTransform(K.z,0,0,K.z,Math.round(W/2-K.x*K.z)+ox,Math.round(H*.54-K.y*K.z)+oy);g.imageSmoothingEnabled=false;}
function kulisse(jubel){G.setTransform(1,0,0,1,0,0);F(G,0,0,W,H,'#1c120d');welt(G);const x0=K.x-W/K.z/2-8,x1=K.x+W/K.z/2+8,a=cl(x0,0,BREIT),e=cl(x1,0,BREIT),by=RAENGE[jubel&&Math.sin(T*9)>0?1:0];
 G.drawImage(by,a,0,e-a,HOCH,a,-HOCH,e-a,HOCH);const S=FELD.S;G.drawImage(FELD.c,a*S,0,(e-a)*S,TIEF*S,a,0,e-a,TIEF);fleckMalen(G);
 // Fliegen über den Toten
 for(let i=0;i<14;i++){const q=TOTE[i%10],fx=q[0]+Math.sin(T*(3+i%4)+i*2)*16,fy=q[1]-16+Math.cos(T*(4+i%3)+i)*8;F(G,fx,fy,1,1,'#1a120c');}}
function ton2(farbe,a,art='source-over'){if(a<=0)return;G.save();G.setTransform(1,0,0,1,0,0);G.globalCompositeOperation=art;G.globalAlpha=a;F(G,0,0,W,H,farbe);G.restore();}
// Gegenlicht: erst das Bild abdunkeln, dann eine tief stehende Sonne dahinter
function gegenlicht(k){if(k<=0)return;G.save();G.setTransform(1,0,0,1,0,0);G.globalAlpha=k;const y=H*.54-(K.y+20)*K.z,x=W*.5,r=Math.max(W,H)*.8,g=G.createRadialGradient(x,y,10,x,y,r);g.addColorStop(0,'#ffd08a');g.addColorStop(.18,'#e8893f');g.addColorStop(.5,'#8a3a1e');g.addColorStop(1,'#2a1210');G.globalCompositeOperation='multiply';G.fillStyle=g;G.fillRect(0,0,W,H);G.globalCompositeOperation='screen';G.globalAlpha=k*.55;const q=G.createRadialGradient(x,y,4,x,y,r*.55);q.addColorStop(0,'#ffb765');q.addColorStop(1,'#00000000');G.fillStyle=q;G.fillRect(0,0,W,H);G.restore();}
// Figuren als Schattenriss: auf eigener Ebene zeichnen, einfärben, heller Saum auf der Lichtseite
function riss(malen,k,farbe='#160b08',saum='#ffb765'){const g=ebene(0);welt(g);malen(g);if(k>0){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=k;F(g,0,0,W,H,farbe);}
 G.save();G.setTransform(1,0,0,1,0,0);if(k>.5&&saum){const s=ebene(1);s.drawImage(EB,0,0);s.globalCompositeOperation='source-atop';F(s,0,0,W,H,saum);const d=Math.max(1,Math.round(K.z*.8));G.globalAlpha=.85*k;G.drawImage(EB2,-d,-d);G.globalAlpha=1;}G.drawImage(EB,0,0);G.restore();}
function rand(){G.setTransform(1,0,0,1,0,0);const g=G.createRadialGradient(W/2,H*.5,Math.min(W,H)*.45,W/2,H*.5,Math.max(W,H)*.72);g.addColorStop(0,'#0b070600');g.addColorStop(1,'#0b0706b0');G.fillStyle=g;G.fillRect(0,0,W,H);const b=Math.round(H*(H>W?.055:.04));F(G,0,0,W,b,'#0b0706');F(G,0,H-b,W,b,'#0b0706');}
// Großaufnahmen: eigenes Feld, im Hochformat etwas höher als breit, Rest schwarz
let NAH=null;function nahFeld(){const w=H>W?W:Math.round(Math.min(W,H*1.75)),h=H>W?Math.round(Math.min(H,W*1.12)):H;if(!NAH||NAH.width!==w||NAH.height!==h)NAH=mk(w,h);return {c:NAH,w,h,x:Math.round((W-w)/2),y:H>W?Math.round((H-h)*.4):0};}
function nahZeigen(N){G.setTransform(1,0,0,1,0,0);F(G,0,0,W,H,'#0b0706');const s=RUHIG?0:WACKEL;G.drawImage(N.c,N.x+Math.round(rnd(-1,1)*s*3),N.y+Math.round(rnd(-1,1)*s*3));
 if(H>W)for(const [y,r] of [[N.y,0],[N.y+N.h,1]]){const d=N.h*.16,g=G.createLinearGradient(0,r?y-d:y,0,r?y:y+d);g.addColorStop(r?1:0,'#0b0706');g.addColorStop(r?0:1,'#0b070600');G.fillStyle=g;G.fillRect(0,r?y-d:y-6,W,d+12);}
 else for(const [x,r] of [[N.x,0],[N.x+N.w,1]]){const d=N.w*.12,g=G.createLinearGradient(r?x-d:x,0,r?x:x+d,0);g.addColorStop(r?1:0,'#0b0706');g.addColorStop(r?0:1,'#0b070600');G.fillStyle=g;G.fillRect(r?x-d:x-6,0,d+12,H);}}
const gesicht=(N,g,o,t)=>{const x=N.c.getContext('2d');M.faceShot.paint(x,N.w,N.h,{g,team:2,scar:false,zoom:.95,shake:0,_sprech:true,...o},t);x.setTransform(1,0,0,1,0,0);return x;};

// ---------- Drehbuch ----------
// Jede Szene: len Sekunden, an() einmal, schritt(t,dt) Bewegung, malen(t). Ereignisse über einmal(name, zeit, f).
// Nummer elf liegt nach Szene 3 an seiner Stelle weiter im Sand
const elf=()=>{if(A1)figur(G,A1,A1.x,A1.y);};
let EV={};const einmal=(k,t,ab,f)=>{if(t>=ab&&!EV[k]){EV[k]=1;f();}};
let B=null,A1=null,A2=null,E=null,ZL=1;const E2=o=>Object.assign({},o);
const MX=545,MY=150,HX=MX-112;// Platz der Bärin; HX: Mitte des Zweikampfs, links von Nummer elf
const SZENEN=[
{id:'feld',len:6,an(){raenge(.5,1);},schritt(t){einmal('s',t,.35,()=>sag('feld',5.4));einmal('r',t,3.4,()=>spiel('ooh2',.35));einmal('g',t,4.9,()=>baer('grumble',.5));},
 malen(t){const b=235,hb=Math.max(b,W/Math.min(W/b,H/190))/2,x0=Math.max(90,hb),x1=Math.max(x0+20,MX-112-hb);kamera(mix(x0,x1,sm(t/6.6)*.94+.06*t/6.2),150,b,190);kulisse(false);teilMalen(G);ton2('#3a1a10',.12);}},
{id:'baer',len:7.6,an(){B=baerNeu(MX,MY,-1);B.a.over={ne:-.5,he:-.35};},schritt(t,dt){const h=sm(rampe(t,2.6,3.6)),br=sm(rampe(t,6.05,6.3))*(1-sm(rampe(t,7.2,7.6)));B.a.over={ne:mix(-.55,.12,h)+.1*br,he:mix(-.35,0,h)+.25*br,mouth:h<.5?.25+.2*Math.sin(t*7):br*.95,lip:Math.max(.2,br),ear:-h};B.ruck=br;baerSchritt(B,dt);
  einmal('s',t,.1,()=>sag('mama',6.2));einmal('b',t,6.1,()=>{baer('roar',1);WACKEL=2.2;staub(MX-70,MY+6,8,30);});einmal('o',t,6.7,()=>spiel('ooh1',.5));if(t>.2&&t<2.3&&R()<dt*5)spritz(MX-88,MY-18,2,30,-2,1,BLUT,{b:MY+rnd(0,8)});},
 malen(t){/* erst dicht über Rücken und Pfeile zum Kopf, dann die ganze Bärin */const f=sm(t/3.1),w=sm(rampe(t,2.9,4.4));kamera(mix(mix(MX+42,MX-52,f),MX-32,w),mix(mix(84,104,f),106,w),mix(138,mix(218,205,sm(rampe(t,4.4,7))),w),mix(118,178,w));kulisse(false);baerMalen(G,B);teilMalen(G);}},
{id:'gesicht',len:6.6,tempo:1.1,an(){B.x=MX-12;A1=akteur(OPFER,{down:true,fallSide:-1,bloodMarks:{chest:.5,belly:.4},facePain:1});A1.x=MX-22;A1.y=MY+5;E=null;},
 schritt(t,dt){const p=sm(rampe(t,.9,1.12)),ab=sm(rampe(t,4.35,4.6)),wurf=t>5.25;
  if(t<1){const ru=Math.max(0,Math.sin(t*11));A1.x-=dt*38*ru;A1.phase=t*9;if(R()<dt*22)FLECK.push({x:A1.x+rnd(0,26),b:A1.y+rnd(-3,5),s:rnd(1,4),c:BLUT[1],art:0});}
  const sch=ab*(1-sm(rampe(t,5.9,6.3))),tief=sm(rampe(t,.1,1))*(1-ab),kx=A1.x-47,ky=A1.y-18;// Kopf des Liegenden
  B.a.over={p:-.24*tief,ne:-.72*tief,he:-.3*tief+.06*Math.sin(t*13)*p,hx:3*tief,mouth:.45+.3*Math.sin(t*9)*p,lip:1,ear:-1};
  if(ab<1){pranke(B,mix(MX-40,kx+17,sm(rampe(t,.2,.9))),ky-34*Math.sin(Math.PI*cl(t/1.1))*(t<1.1?1:0)+2,-.5,sm(rampe(t,.15,.6))*(1-ab));}
  if(sch>0)pranke(B,MX-84+(t<5.4?Math.sin(t*34)*5:0),MY-62+(t<5.4?Math.cos(t*29)*3:0),.35,sch);
  B.lappen=t>2.2&&!wurf?1:0;baerSchritt(B,dt);
  einmal('k',t,.05,()=>spiel('dying',.6));einmal('p',t,1.05,()=>{WACKEL=3;staub(A1.x-20,A1.y,14,50);spiel('fall',1);spiel('hurt02',.8,.05);baer('huff',.8);});
  einmal('n',t,1.75,()=>{const e=TIER_SHOTS.make({kind:'flay',limb:'claw',victim:{g:OPFER,team:1},beast:TIER_SHOTS.bear(BAER.actor(DB,'stand')),preview:true});e.title=e.line1=e.line3='';for(let i=0;i<19;i++)TIER_SHOTS.stepEntry(e,.02);E=e;});
  if(E&&t>1.75&&t<4.1)TIER_SHOTS.stepEntry(E,dt);
  einmal('r1',t,2.0,()=>{spiel('hurt07',1);spiel('sever',.8,.35);});einmal('r2',t,2.5,()=>{spiel('sever',1);spiel('hitStab',.8);});einmal('o',t,2.75,()=>{spiel('ooh1',1);spiel('ooh2',.7,.25);raenge(.85,.2);});einmal('rr',t,4,()=>{OPFER.faceFlayed={s:'fresh',day:0};A1=akteur(OPFER,{...A1,bloodMarks:{chest:1,belly:.6,head:1}});E=null;});
  einmal('s',t,4.25,()=>sag('gesicht',2.5));einmal('w',t,5.25,()=>{spritz(MX-62,MY-62,1,90,-2.6,.1,'#c19169',{art:'lappen',l:3,b:MY+46});spritz(MX-62,MY-62,16,110,-2.7,.5,BLUT);spiel('sand',.5,.6);});},
 malen(t){if(E&&t>1.75&&t<4){const N=nahFeld();nahFlay(N,E);nahZeigen(N);return;}
  const na=sm(rampe(t,.2,1.6))*(t<4?1:0);kamera(mix(MX-50,MX-72,na),mix(116,128,na),mix(212,150,na),mix(168,128,na));kulisse(t>2.8);const lg=TEIL.filter(p=>p.art==='lappen');figur(G,A1,A1.x,A1.y);baerMalen(G,B);teilMalen2(lg);}},
{id:'grom',len:6.4,tempo:1.1,an(){raenge(.6,.5);A2=akteur(JUNG,{state:'idle',bloodMarks:{chest:.7,belly:.4,rfa:.8,lua:.6}});A2.x=250;A2.y=MY+22;B.a.over={ne:-.45,he:-.3,mouth:.3,lip:.4};B.lappen=0;},
 schritt(t,dt){if(t>3.3){const v=24*sm(rampe(t,3.3,3.8));A2.state='move';A2.moveSpeed=v*1.2;A2.x+=v*dt;A2.phase+=dt*v*.16;if(R()<dt*3)staub(A2.x-6,A2.y,1,14);}B.a.over={ne:mix(-.5,.1,sm(rampe(t,4.4,5.2))),he:mix(-.35,0,sm(rampe(t,4.4,5.2))),mouth:.2,lip:.5,ear:-sm(rampe(t,4.4,5))};baerSchritt(B,dt);
  einmal('s',t,.45,()=>sag('grom',4.3));for(let i=0;i<5;i++)einmal('st'+i,t,3.6+i*.55,()=>spiel('step',.6));einmal('gr',t,5,()=>baer('grumble',.8));},
 malen(t){if(t<3.2){const N=nahFeld();const x=gesicht(N,JUNG,{mood:t>2?'determined':'calm',yaw:mix(-.35,.12,sm(t/2.6)),blood:0,zoom:.83,onHead:blutspritzer},t+.6);nahZeigen(N);return;}
  kamera(mix(305,372,sm((t-3.2)/3.2)),118,mix(230,250,sm((t-3.2)/3)),172);kulisse(false);elf();baerMalen(G,B);figur(G,A2,A2.x,A2.y);teilMalen(G);}},
// Der Kampf: erst fängt der Schild den Hieb ab und zerbricht, er schlägt nach der Pranke, der zweite Hieb geht durch die Parade
{id:'hieb',len:7.6,tempo:1.1,an(){raenge(.75,.4);B.a.over={};B.x=HX+26;B.y=MY+8;A2.x=HX-40;A2.y=MY+20;A2.state='guard';A2.moveSpeed=0;BAER.snap(B.a,'stand');B.a.rate=1.6;BAER.pose(B.a,'rear');ZL=1;},
 schritt(t,dt){const O=B.a.over={p:-.2*sm(rampe(t,1.5,1.9)),hx:0,mouth:t<1.6?.9*sm(rampe(t,.7,1)):.55+.25*Math.sin(t*8),lip:1,ear:-1,he:.12*sm(rampe(t,.6,1))-.34*sm(rampe(t,1.5,1.9)),ne:-.2*sm(rampe(t,1.5,1.9))};B.ruck=t<2?.8:.4;
  // Bahn der Pranke: hoch ausholen, schräg herunter, durchziehen
  const hieb=(a,b,X,Y)=>{const h=sm(rampe(t,a,b-.16)),z=sm(rampe(t,b-.14,b)),d=sm(rampe(t,b+.02,b+.3)),w=sm(rampe(t,b+.3,b+.75));if(h<=0||w>=1)return;pranke(B,mix(mix(B.x-34,X,z),X-13,d),mix(mix(B.y-158,Y,z),Y+36,d),mix(mix(1,-.35,z),-1.2,d),h*(1-w));};
  hieb(1.3,H1,A2.x+26,A2.y-64);hieb(2.75,H2,A2.x+9,A2.y-80);
  if(t>H1+.35&&t<H2-.45)B.x-=dt*38;baerSchritt(B,dt);
  // Grom: Schild hoch, einen Schritt zurück
  if(t>.75&&t<H1){A2.block=true;A2.guardTime=.4;A2.blockTime=.4;}if(t>.9&&t<1.35){A2.state='move';A2.moveSpeed=16;A2.x-=dt*13;A2.phase-=dt*4;}else if(t<H1)A2.state='guard';
  einmal('r',t,.6,()=>{baer('roar',1);WACKEL=1.6;});
  einmal('b1',t,H1,()=>{WACKEL=3.4;spiel('bk_schildSchwer',1);spiel('bk_durch',.9,.03);spiel('effort',.6,.05);const x=A2.x+26,y=A2.y-60;spritz(x,y,16,150,-2.6,1.2,['#fff0b0','#ffd26a','#ffffff'],{g:160,l:.6});
   spritz(x,y,1,95,-2.35,.05,'#fff',{art:'schildL',l:4,b:A2.y+30});spritz(x,y,1,70,-1.3,.05,'#fff',{art:'schildR',l:4,b:A2.y+42});spritz(x,y,9,110,-2,1.1,'#8a6440',{art:'stock',l:2,b:A2.y+24});
   A2=akteur(ohneSchild(JUNG),{x:A2.x,y:A2.y,state:'guard',stagger:.55,staggerMax:.6,staggerDir:Math.PI,phase:1,bloodMarks:A2.bloodMarks});});
  if(t>H1&&t<H1+.45){A2.x-=dt*44*(1-rampe(t,H1,H1+.45));A2.phase+=dt*7;A2.stagger=Math.max(0,.55-(t-H1)*1.1);}
  // Gegenschlag auf die Pranke
  if(t>H1+.5&&t<H1+.82){A2.stagger=0;A2.state='attack';A2.swingKind='overhead';A2.windMax=.3;A2.wind=Math.max(.01,.3-(t-H1-.5)*.9);}
  if(t>=H1+.82&&t<H1+1.12){A2.wind=0;A2.state='attack';A2.swingMax=.3;A2.swing=Math.max(.01,.3-(t-H1-.82));}
  einmal('g',t,H1+.86,()=>{spiel('swingHeavy',.8);spiel('bruell06',.6);});einmal('g2',t,H1+.96,()=>{spiel('tr_klinge',.9);baer('pain',.7);spritz(A2.x+42,A2.y-66,14,90,-.8,1,BLUT);WACKEL=1;});
  // Parade: Klinge quer vor das Gesicht, es reicht nicht
  if(t>=H1+1.12&&t<H2){A2.swing=0;A2.state='guard';if(t>H2-.5){A2.state='attack';A2.swingKind='overhead';A2.wind=0;A2.swingMax=.3;A2.swing=.225;}}
  einmal('h',t,H2,()=>{BLITZ=1;WACKEL=5;ZL=.22;raenge(0,.05);spiel('bk_klinge',.9);spiel('skullCrack',1,.03);spiel('hitBlunt',1);spiel('boneCrack',.8,.06);const hx=A2.x+4,hy=A2.y-84,x=A2.x,y=A2.y;
   spritz(hx+16,hy-6,1,130,-2.2,.05,'#fff',{art:'schwert',l:5,b:y+46});spritz(hx+14,hy,9,140,-2.2,1,['#fff0b0','#ffffff'],{g:160,l:.5});
   A2=akteur(ohneWaffen(E2(JUNG)),{x,y,fallTimer:2.1,fallDuration:2.1,riseDuration:1.1,fallSide:-1,state:'falling'});
   spritz(hx,hy,7,120,-2.7,.5,'#f2ead2',{art:'zahn',l:3,b:y+18});spritz(hx,hy,44,170,-2.8,.6,BLUT,{l:2,b:y+20});});
  einmal('zl',t,H2+.93,()=>{ZL=1;});if(A2.fallTimer>0)A2.fallTimer=Math.max(1.12,A2.fallTimer-dt);einmal('f',t,H2+1.33,()=>{spiel('fall',.9);spiel('tr_metallStumpf',.6,.02);staub(A2.x-14,A2.y,26,46);WACKEL=1.5;});
  einmal('s',t,H2+1.75,()=>sag('hieb',2));},
 malen(t){const n=sm(rampe(t,H2-.35,H2));kamera(HX-16,W>H?76:mix(112,98,sm(t/2)),mix(222,mix(212,188,n),sm(t/2)),238);kulisse(t<H2-.1&&t>.6);
  const sc=sm(rampe(t,.35,1.4))*.6;if(sc>0){G.save();welt(G);G.globalAlpha=sc;G.fillStyle='#140a08';G.beginPath();G.ellipse(HX-28,MY+18,mix(40,104,sc),mix(10,26,sc),0,0,TAU);G.fill();G.restore();}
  const ab=t>=H2;elf();
  // im Augenblick des Treffers liegt die Pranke vor ihm, danach fällt er vor ihr in den Staub
  if(!ab&&t<H2-.11){/* er steht weiter vorn: Schild und Klinge liegen vor ihr */baerMalen(G,B);riss(g=>figur(g,A2,A2.x,A2.y),sc*.55,'#120806',null);}else if(ab){baerMalen(G,B);riss(g=>figur(g,A2,A2.x,A2.y),.94,'#120806',null);}else{riss(g=>figur(g,A2,A2.x,A2.y),sc*.55,'#120806',null);welt(G);baerMalen(G,B);}welt(G);teilMalen(G);ton2('#1a0c0a',.35*sm(rampe(t,H2+1,H2+2.3)));}},
{id:'stille',len:5.6,tempo:1.15,an(){raenge(0,.1);A2.fallTimer=2.1;A2.x=HX-66;A2.y=MY+20;BAER.snap(B.a,'stand');B.a.over={ne:-.3,he:-.2};B.x=HX-70;B.y=34;B.f=1;B.a.rate=1;BAER.go(B.a,'walk');TEIL=[];},
 schritt(t,dt){A2.fallTimer=t<.6?1.6:Math.max(0,1.1-(t-.6)*.75);if(t>.6)A2.state=A2.fallTimer>0?'rising':'idle';baerSchritt(B,dt);einmal('w',t,.6,()=>spiel('rise',.6));einmal('p',t,3.35,()=>spiel('hitStab',.5));einmal('z',t,3.9,()=>{spiel('sever',.8);spiel('effort',.5);});},
 malen(t){if(t>2.7){krallenBild(t-2.7);return;}kamera(HX-42,W>H?74:100,205,236);kulisse(false);elf();gegenlicht(.95);riss(g=>baerMalen(g,B),.86,'#24120c');riss(g=>figur(g,A2,A2.x,A2.y),1);}},
{id:'ende',len:6.2,tempo:1.05,an(){A2=akteur(E2(JUNG),{state:'guard',x:HX-60,y:MY+20});ohneWaffen(A2.g,M.makeItem('weapon','dagger',0));B=baerNeu(HX+215,MY+8,-1);B.a.v=90;BAER.go(B.a,'run');B.a.sprint=1;B.a.pace=1.15;B.a.over={mouth:.9,lip:1,ear:-1};TEIL=[];},
 schritt(t,dt){if(t<1.15){if(B.x>HX+34){baerSchritt(B,dt);if(R()<dt*16)staub(B.x+rnd(-40,40),B.y,2,34);WACKEL=Math.max(WACKEL,.9);}if(t>.8){A2.state='attack';A2.wind=.2;A2.windMax=.3;A2.swingKind='overhead';}}
  einmal('r',t,.05,()=>baer('roar',1));for(let i=0;i<5;i++)einmal('g'+i,t,.1+i*.24,()=>spiel('fall',.45));
  einmal('stich',t,1.62,()=>{BLITZ=1;WACKEL=4;spiel('hitStab',1);spiel('skullCrack',.8);baer('pain',1);});
  einmal('um',t,2.5,()=>{B.kralle=1;B.a.sprint=0;B.a.v=0;BAER.snap(B.a,'lie');B.a.go=null;B.a.want=null;B.a.gs=0;{const SH=BAER.shapeOf(DB);B.a.pose={mode:'lie',from:BAER.poseSet('rear',SH),to:BAER.poseSet('lie',SH),t0:B.t+.1,dur:1.05,cur:BAER.poseSet('rear',SH)};}B.x=HX+44;A2.state='idle';A2.wind=0;ohneWaffen(A2.g);A2.x=HX-72;baer('death',1);});
  if(t>2.5){B.a.over={he:-.3*sm(rampe(t,3.2,3.9)),ne:-.15*sm(rampe(t,3.2,3.9)),mouth:.8*(1-sm(rampe(t,4,4.8))),lip:.6,ear:-1,blink:t>3.9?1:0};B.ruck=t<3.6?1:0;baerSchritt(B,dt);}
  einmal('auf',t,3.5,()=>{WACKEL=6;B.bruch=1;spiel('fall',1.3);spiel('hitBlunt',1,.02);for(let i=0;i<6;i++)spiel('bk_holz',.6,i*.05);staub(B.x-50,B.y,30,70);staub(B.x+40,B.y,30,70);spritz(B.x,B.y-50,11,130,-1.57,1.2,'#8a6440',{art:'stock',l:3,b:B.y+24});});
  einmal('s',t,4.15,()=>sag('ende',2.2));einmal('j',t,4.5,()=>{raenge(.9,.6);spiel('ooh2',.5);spiel('crowd',.7,.5);});},
 malen(t){if(t>1.2&&t<2.45){augeBild(t-1.2);return;}kamera(HX-4,W>H?84:t<2?100:106,t<2?240:222,215);kulisse(t>4.6);elf();gegenlicht(.8);riss(g=>baerMalen(g,B),.42,'#1c0e0a');riss(g=>figur(g,A2,A2.x,A2.y),1);welt(G);teilMalen(G);}},
{id:'schmiede',len:8.2,an(){raenge(0,.4);TEIL=[];FLECK=[];},schritt(t,dt){einmal('s',t,.45,()=>sag('schmiede',4.9));einmal('s2',t,5.5,()=>sag('gold',2.6));for(let i=0;i<4;i++)einmal('h'+i,t,SCHLAG[i],()=>{klirr(.7);spiel('tr_hammer',.35);for(let k=0;k<22;k++){const a=rnd(-2.9,-.25);TEIL.push({x:80,y:77,vx:Math.cos(a)*rnd(30,120),vy:Math.sin(a)*rnd(30,110),g:210,l:rnd(.3,.8),b:140,s:1,c:R()<.5?'#ffe08a':'#ff9a3c',art:0,w:0});}WACKEL=.5;});einmal('z',t,3.75,()=>{zischen(2.2,.5);});},
 malen(t){schmiedeBild(t);}},
{id:'name',len:7,an(){zischen(1.2,.12);},schritt(t){einmal('s',t,2.9,()=>sag('name',3.2));einmal('g',t,2.75,()=>klirr(.35));},malen(t){enthuellung(t);}}
];
const H1=1.95,H2=3.75,ohneSchild=g=>{const n=E2(g);n.enemyGear={...g.enemyGear,shield:null};return n;};// Zeitpunkte der beiden Hiebe
const SCHLAG=[.55,1.3,2.05,2.8],DAUER=q=>q.len/(q.tempo||1),ENDE=SZENEN.reduce((s,q)=>s+DAUER(q),0);
// Blutspritzer im Gesicht des jungen Grom (fremdes Blut, keine Wunde)
function blutspritzer(q,Tt){for(const [x,y,w,h] of [[62,28,3,2],[66,33,2,4],[95,24,2,2],[99,40,3,2],[98,43,1,5],[70,20,2,2],[87,17,3,1],[58,44,2,3],[103,33,2,2],[76,14,1,2],[92,47,2,1],[64,50,2,2]]){Tt.r(x,y,w,h,'#8a1f18');Tt.r(x,y+h-1,w,1,'#5a1611');}}
function teilMalen2(lg){for(const p of TEIL)if(p.art!=='lappen'){/* Blut und Staub */}const alle=TEIL;TEIL=alle.filter(p=>p.art!=='lappen');teilMalen(G);TEIL=alle;for(const p of lg){G.save();G.translate(p.x,p.y);G.rotate(p.w*.5);hautlappen(G,1.6);G.restore();}for(const p of FLECK)if(p.art==='lappen'){G.save();G.translate(p.x,p.b);G.scale(1,.5);hautlappen(G,1.6);G.restore();}}
// Die Nahaufnahme aus 1.0 ohne deren Namensschild und Textleiste: alles zwischen save() und restore() am Ende von finish() überspringen
let stumm=null;function nahFlay(N,e){const b=Math.round(H>W?N.w*1.5:N.w),q=mk2(b,Math.round(b*.65)),g=q.getContext('2d');let still=false;stumm=new Proxy(g,{get(o,k){if(k==='save')return()=>{still=true;};if(k==='restore')return()=>{still=false;};const v=o[k];return typeof v==='function'?(...a)=>still&&k!=='measureText'?undefined:v.apply(o,a):v;},set(o,k,v){o[k]=v;return true;}});
 TIER_SHOTS.paint({width:b,height:q.height,getContext:()=>stumm},e);g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);const x=N.c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;F(x,0,0,N.w,N.h,'#000');const ox=Math.round((N.w-b)/2),oy=Math.round(H>W?N.h*.23:0);x.drawImage(q,ox,oy);schnauze(x,e,b,q.height,ox,oy);}
// Ihr Kopf dicht über seinem Gesicht: von links oben, die Nase fast an der Schläfe, Lefzen hoch, Blut und Geifer tropfen; Maßstab wie das Opfer (Bildpunkte je Zentimeter)
function schnauze(x,e,W1,H1,ox,oy){const TZ=.84*Math.max(.6,(W1/160)/(Math.max(W1/160,H1/104)*1.12)),s=Math.max(W1/160,H1/104)*TZ*1.12*(1+.07*sm(e.t/5)),X=v=>ox+W1/2+(v-80)*s,Y=v=>oy+Math.min(0,(H1-104*s)*.42)+v*s,t=e.t,
  nah=sm(rampe(t,.15,.6)),ruck=t>1.05&&t<1.5?Math.sin(t*60)*1.2:0,S=BAER_NAH.head(AUGE.L,6.2,{mouth:.42+.16*Math.sin(t*9),lip:1,ear:-1,blink:0,nose:Math.sin(t*20)*.4},.4),w=.5+.03*Math.sin(t*7),nx=mix(34,58,nah)+ruck,ny=mix(0,25,nah)+Math.sin(t*6)*.8;
  x.save();x.imageSmoothingEnabled=false;x.translate(X(nx),Y(ny));x.rotate(w);x.scale(s,s);const px=-73,py=8,fell=DB.appearance.colors;
  // Hals und Nacken dahinter, zottiger Rand
  for(let i=0;i<40;i++){const u=i/39;F(x,px-150+(i%3)*2,py-50+i*2.5,100,3,i%5===0?fell.light:i%3?fell.base:fell.shade);}
  x.drawImage(S.cv,px-S.ox,py-S.oy);x.restore();
  for(let i=0;i<5;i++){const u=(t*1.3+hsh(i*3))%1;F(x,Math.round(X(nx-3-i*2.5)),Math.round(Y(ny+5+i%2*3+u*u*46)),Math.ceil(s*(i&1?.8:1.2)),Math.ceil(s*(1.5+u*3)),i%3?'#7d150e':'#c9b9a0');}}
// Szene 6: Schattenriss von rechts, die Faust zieht die abgebrochene Kralle heraus
function krallenBild(t){const N=nahFeld(),x=N.c.getContext('2d'),w=N.w,h=N.h,ab=H>W?Math.round(w*.15):0,wb=w+2*ab,fb=mk3(wb,h),f=mk2(w,h),q=f.getContext('2d');M.faceShot.paint(fb.getContext('2d'),wb,h,{g:JUNG,team:2,scar:false,zoom:.95,clear:true,mood:t<1.25?'pain':'determined',yaw:-.6,tilt:t<1.2?.06*sm(t/.8):.06-.08*sm((t-1.2)/.4),sink:3,_sprech:true},2);
 q.drawImage(fb,-2*ab,0);const s=Math.max(wb/160,h/104)*1.06,X=v=>w/2-ab+(v-80)*s,Y=v=>Math.min(0,(h-104*s)*.42)+v*s,zug=sm(rampe(t,.65,1.25)),weg=sm(rampe(t,1.25,2.1)),kx=94+zug*20+weg*8,ky=37-zug*3+weg*24;
 const kr=g2=>{g2.save();g2.translate(X(kx),Y(ky));g2.scale(s,s);kralle(g2,0,0,1.05);g2.restore();};
 const faust=g2=>{g2.save();g2.translate(X(kx+21),Y(ky-9));g2.scale(s,s);for(let i=0;i<60;i++)F(g2,-5+i*.5,4+i*1.4,15,2,'#a9714f');F(g2,-6,-5,15,14,'#a9714f');for(let i=0;i<4;i++)F(g2,-7.5,-5+i*3.6,5,3,'#a9714f');g2.restore();};
 kr(q);faust(q);q.globalCompositeOperation='source-atop';F(q,0,0,w,h,'#150a08');q.globalCompositeOperation='source-over';
 const l=x.createRadialGradient(w*.4,h*.45,5,w*.4,h*.45,h*.9);l.addColorStop(0,'#ffc67e');l.addColorStop(.3,'#d9762f');l.addColorStop(.7,'#6a2818');l.addColorStop(1,'#240f0c');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.fillStyle=l;x.fillRect(0,0,w,h);
 for(let i=0;i<26;i++){const p=(hsh(i)*2+t*.12*(1+hsh(i*3)))%1;F(x,Math.round(hsh(i*7)*w),Math.round((1-p)*h),Math.ceil(s*.6),Math.ceil(s*.6),'#ffdda066');}
 const c2=mk3(w,h),k=c2.getContext('2d');k.clearRect(0,0,w,h);k.globalCompositeOperation='source-over';k.drawImage(f,0,0);k.globalCompositeOperation='source-atop';F(k,0,0,w,h,'#ffb765');x.drawImage(c2,-Math.round(s*.9),-Math.round(s*.6));x.drawImage(f,0,0);
 // die Kralle bleibt erkennbar, Blut tropft
 x.globalAlpha=.75;kr(x);x.globalAlpha=1;x.save();x.beginPath();x.rect(0,0,w,h);x.clip();faustDunkel(x,X(kx+21),Y(ky-9),s);x.restore();if(zug<1)F(x,X(88),Y(22),s*9.6,s*22,'#150a08');
 if(zug>.15)for(let i=0;i<9;i++){const u=(t*1.5+i/7)%1,a=i<4?[kx+2,ky]:[95,38];F(x,Math.round(X(a[0]+(i%3)-1)),Math.round(Y(a[1]+u*u*52)),Math.ceil(s*.9),Math.ceil(s*(1+u*2)),'#7d150e');}
nahZeigen(N);}
function faustDunkel(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);const d='#150a08';for(let i=0;i<60;i++)F(g,-5+i*.5,4+i*1.4,15,2,d);F(g,-6,-5,15,14,d);for(let i=0;i<4;i++){F(g,-7.5,-5+i*3.6,5,3,d);F(g,-7.5,-5+i*3.6,1,3,'#8a3f22');}g.restore();}
let Z1=null,Z2=null;const mk2=(w,h)=>{if(!Z1||Z1.width!==w||Z1.height!==h)Z1=mk(w,h);const g=Z1.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);return Z1;},mk3=(w,h)=>{if(!Z2||Z2.width!==w||Z2.height!==h)Z2=mk(w,h);return Z2;};
// Szene 7: ihr Kopf kommt von rechts, die Kralle geht ins Auge
function augeBild(t){const N=nahFeld(),x=N.c.getContext('2d'),w=N.w,h=N.h,s=Math.max(w/110,h/112);x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;const l=x.createLinearGradient(0,0,0,h);l.addColorStop(0,'#3a1812');l.addColorStop(.55,'#c8672c');l.addColorStop(1,'#7a3018');x.fillStyle=l;x.fillRect(0,0,w,h);
 const an=sm(rampe(t,0,.4)),tr=t>.42,zu=tr?Math.exp(-(t-.42)*5)*Math.sin((t-.42)*38):0,L=AUGE.L,pc=2.6,S=BAER_NAH.head(L,pc,{mouth:tr?1:.75,lip:1,ear:-1,blink:0,nose:0},.4),k=s*1.02,cx=w/2+s*mix(86,14,an)+zu*s*5,cy=h*.5+s*(tr?-3*sm((t-.42)/.3):4*Math.sin(t*20)*(1-an));
 x.save();x.translate(cx,cy);x.scale(-k,k);x.rotate(tr?-.16*sm((t-.42)/.25):.08);x.fillStyle=DB.appearance.colors.base;for(let i=0;i<24;i++)F(x,-72+(i%3),-24+i*2.6,52,3,i%4?DB.appearance.colors.base:DB.appearance.colors.shade);x.imageSmoothingEnabled=false;x.drawImage(S.cv,-S.ox,-S.oy);
 const [ax,ay]=AUGE.p.map(v=>v*pc);if(tr){for(let i=-6;i<=6;i++){const b=Math.sqrt(1-(i/6.6)**2)*7*(.85+.25*hsh(i+9));F(x,ax-b,ay+i,b*2,1.1,'#2a0705');if(Math.abs(i)<4)F(x,ax-b*.6,ay+i,b*1.2,1.1,i&1?'#7d150e':'#5a1611');}for(let i=0;i<5;i++)F(x,ax-4+i*2,ay+4,1.6,cl((t-.42)*3-(i%3)*.2)*(16+i%2*9),i&1?'#7d150e':'#9c2018');}x.restore();
 // Groms Faust mit der Kralle (Schattenriss) von links unten
 const ex=cx-k*ax,ey=cy+k*ay,v=tr?0:mix(46,6,sm(rampe(t,.12,.42))),hx=ex-s*v,hy=ey+s*v*.5;x.save();x.translate(hx,hy);x.scale(-s,s);kralle(x,tr?3:0,0,1);x.restore();
 x.save();x.translate(hx-s*21,hy-s*10);x.scale(s,s);const d='#150a08';for(let i=0;i<90;i++)F(x,-6-i*.75,4+i*.9,17,2,d);F(x,-8,-5,15,14,d);for(let i=0;i<4;i++){F(x,4,-5+i*3.6,5,3,d);F(x,8,-5+i*3.6,1,3,'#b8622e');}x.restore();
 if(tr)for(let i=0;i<26;i++){const u=(t-.42)*(1.1+hsh(i)),a=-2.4+hsh(i*3)*3.2,r=u*s*60;F(x,Math.round(ex+Math.cos(a)*r),Math.round(ey+Math.sin(a)*r+u*u*s*36),Math.ceil(s*(1+(i&1))),Math.ceil(s*(1+(i&1))),BLUT[i%3]);}
 nahZeigen(N);}
const AUGE={L:null,p:[3.3,-3.6]};
// Szene 8: Amboss, Zange, Eisenkugel, Wassertrog, Goldtiegel. Grom nur bis zur Schulter, der Kopf bleibt im Dunkeln über dem Bildrand
let SB=null,SK=null;
function schmiedeGrund(){const c=mk(160,140),g=c.getContext('2d');F(g,0,0,160,140,'#1a110d');for(let y=0;y<112;y+=9)for(let x=-(y/9&1)*10;x<160;x+=20){const n=hsh(x*.7+y*3.1);F(g,x+1,y+1,18,7,n<.3?'#241813':n<.7?'#2b1d16':'#33231a');}
 // Esse links hinten
 F(g,6,34,46,64,'#3b2a20');F(g,4,30,50,6,'#4d382a');F(g,12,48,34,36,'#120806');F(g,14,66,30,18,'#b8481c');F(g,17,70,24,12,'#ff8c32');F(g,22,74,14,7,'#ffd26a');
 F(g,0,112,160,28,'#3a2a1c');for(let i=0;i<90;i++)F(g,Math.round(hsh(i*3)*160),112+Math.round(hsh(i*7)*27),2,1,i&1?'#4b3826':'#2a1d13');
 // Amboss auf Klotz
 F(g,62,100,36,30,'#4a3321');F(g,62,100,36,2,'#6b4c31');F(g,66,104,1,26,'#33220f');F(g,82,104,1,26,'#33220f');F(g,70,92,20,8,'#2b3136');F(g,58,82,44,10,'#3d454b');F(g,50,83,9,5,'#3d454b');F(g,46,84,5,3,'#343b40');F(g,56,81,46,2,'#8d989b');
 // Wassertrog rechts
 F(g,108,98,42,28,'#4a3321');F(g,108,98,42,3,'#6b4c31');for(const x of [108,121,134,147])F(g,x,98,2,28,'#33220f');F(g,108,108,42,2,'#59636a');F(g,111,100,36,4,'#1d3640');
 // Dreifuß mit Goldtiegel links vorn
 F(g,36,112,2,18,'#20262a');F(g,56,112,2,18,'#20262a');F(g,34,110,26,3,'#343c41');F(g,37,94,20,16,'#5b3a2a');F(g,37,94,3,16,'#7a5038');F(g,35,92,24,4,'#6b4532');return c;}
function schmiedeBild(t){SB??=schmiedeGrund();SK??=mk(160,140);const g=SK.getContext('2d'),fl=.5+.5*Math.sin(t*11)*Math.sin(t*7.3);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(SB,0,0);
 for(let i=0;i<7;i++)F(g,17+i*3.6,66-Math.round(5+6*Math.abs(Math.sin(t*(5+i%3)+i*1.7))),3,9,i&1?'#ff9a3c':'#d95a1e');
 let nx=SCHLAG.find(s=>s>=t);const hd=nx==null?1:(()=>{const d=nx-t;return d<.09?d/.09:d<.45?1-.0*(d):1;})(),nach=SCHLAG.filter(s=>s<t).pop(),rue=nach!=null?sm((t-nach)/.3):1,hoch=nx==null?.55:Math.min(hd,rue);
 const tau=sm(rampe(t,3.15,3.65)),tief=sm(rampe(t,3.65,3.85)),zur=sm(rampe(t,4.35,4.7)),kx=mix(80,128,tau),ky=mix(78,mix(66,74,tau),tau)-Math.sin(tau*Math.PI)*14+tief*27*(1-zur)-zur*6,heiss=cl(1-rampe(t,3.75,4.3));
 const haut='#a9714f',hautD='#6b402f',hautL='#c98a64',sch='#4a3020';
 // Rumpf mit Lederschürze; die Schultern verschwinden oben im Dunkeln
 for(let y=0;y<84;y++){const b=Math.round(27+Math.max(0,34-y)*.45),x0=84-b;F(g,x0,y,b*2,1,y<26?hautD:'#3a4d4e');if(y>=14)F(g,84-Math.round(17+y*.06),y,Math.round(34+y*.12),1,y%17===0?'#5c3f2b':sch);}
 F(g,70,14,3,12,'#2c1c12');F(g,96,14,3,12,'#2c1c12');F(g,60,62,48,4,'#2c1c12');F(g,81,61,6,6,'#b08a4a');
 const arm=(x0,y0,x1,y1,w0,w1)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++){const u=i/n,w=mix(w0,w1,u);F(g,Math.round(mix(x0,x1,u)-w/2),Math.round(mix(y0,y1,u)-w/2),Math.round(w),Math.round(w),haut);}for(let i=0;i<=n;i++){const u=i/n,w=mix(w0,w1,u);F(g,Math.round(mix(x0,x1,u)-w/2),Math.round(mix(y0,y1,u)-w/2),2,2,hautL);F(g,Math.round(mix(x0,x1,u)+w/2)-2,Math.round(mix(y0,y1,u)+w/2)-2,2,2,hautD);}};
 const zange=()=>{const zx=kx+20,zy=ky-15;for(let i=0;i<24;i++){F(g,Math.round(kx+3+i*.8),Math.round(ky-1-i*.62),2,2,'#59636a');F(g,Math.round(kx+1+i*.85),Math.round(ky-4-i*.55),2,1,'#8d989b');}arm(110,30,zx+10,zy-12,17,13);arm(zx+10,zy-12,zx,zy,13,11);F(g,Math.round(zx-6),Math.round(zy-5),11,10,haut);F(g,Math.round(zx-6),Math.round(zy-5),11,2,hautL);for(let i=0;i<4;i++)F(g,Math.round(zx-5+i*2.6),Math.round(zy-3),1,7,hautD);};
 const kugel=()=>{const r=5;for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=Math.hypot(x,y);if(d>r+.2)continue;const l=(-x-y)/r,k=d>r-1?'#20262a':l>.6?'#a3adae':l>0?'#5f6a70':'#333b40',h=d>r-1?'#b8341a':l>.4?'#fff0b0':l>-.4?'#ffb347':'#f07a28';F(g,Math.round(kx)+x,Math.round(ky)+y,1,1,mixHex(k,h,heiss));}if(heiss<.4){F(g,Math.round(kx)-2,Math.round(ky)-3,1,1,'#f1f4ee');for(const [a,b] of [[0,-2],[1,-1],[1,0],[2,1]])F(g,Math.round(kx)+a,Math.round(ky)+b,1,1,'#14181b');}};
 zange();kugel();
 if(tief>.5&&zur<1){F(g,111,100,36,3,'#1d3640');F(g,108,103,42,23,'#4a3321');for(const x of [108,121,134,147])F(g,x,103,2,23,'#33220f');F(g,108,108,42,2,'#59636a');for(let i=0;i<9;i++)F(g,Math.round(116+hsh(i+Math.floor(t*12))*26),99-Math.round(hsh(i*3+Math.floor(t*12))*3),2,2,'#9fc3cc');}
 // Hammerarm
 {const ha=mix(0,-1.25,hoch),px=58,py=44,hx=px+Math.cos(ha+.55)*30,hy=py+Math.sin(ha+.55)*34+4;arm(60,24,px-4,py,18,15);arm(px-4,py,hx-8,hy-6,15,11);g.save();g.translate(Math.round(hx-8),Math.round(hy-6));g.rotate(ha+.5);F(g,-5,-2,26,4,'#6b4a2c');F(g,-5,-2,26,1,'#9a7145');F(g,15,-8,10,19,'#3d454b');F(g,15,-8,10,3,'#8d989b');F(g,15,8,10,3,'#20262a');g.restore();F(g,Math.round(hx-14),Math.round(hy-11),11,11,haut);F(g,Math.round(hx-14),Math.round(hy-11),11,2,hautL);for(let i=0;i<3;i++)F(g,Math.round(hx-13+i*3),Math.round(hy-8),1,7,hautD);}
 // flüssiges Gold im Tiegel
 const go=.35+.65*sm(rampe(t,5.2,6));F(g,38,93,18,3,'#d9a021');F(g,39+Math.round(3*Math.sin(t*2)),93,7,1,'#fff0a0');for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;F(g,41+i*5,93-Math.round(u*2),2,2,u<.8?'#f0c23a':'#fff0a0');}
 for(const p of TEIL)F(g,Math.round(p.x),Math.round(p.y),1,1,p.c);
 // Licht: Esse von links, Gold von unten, oben dunkel (kein Gesicht)
 g.globalCompositeOperation='multiply';const l=g.createRadialGradient(34,74,6,46,78,120);l.addColorStop(0,'#ffe2b8');l.addColorStop(.45,mixHex('#b87a52','#c98a5c',fl));l.addColorStop(1,'#5e4337');g.fillStyle=l;g.fillRect(0,0,160,140);g.globalCompositeOperation='screen';const q=g.createRadialGradient(47,92,1,47,92,44);q.addColorStop(0,`rgba(255,200,70,${.6*go})`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,160,140);if(heiss>0){const k=g.createRadialGradient(kx,ky,1,kx,ky,26);k.addColorStop(0,`rgba(255,150,60,${.6*heiss})`);k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(0,0,160,140);}
 g.globalCompositeOperation='source-over';const o=g.createLinearGradient(0,0,0,46);o.addColorStop(0,'#0b0706');o.addColorStop(.35,'#0b0706f0');o.addColorStop(1,'#0b070600');g.fillStyle=o;g.fillRect(0,0,160,46);
 dampf(g,160,140,128,98,t-3.75,1);if(zur>.25){/* die abgekühlte Eisenkugel kommt aus dem Dampf */g.globalAlpha=1;zange();kugel();F(g,Math.round(kx)-3,Math.round(ky)-4,2,1,'#ffffff');}
 const N=nahFeld(),x=N.c.getContext('2d'),zoom=mix(1,1.22,sm(rampe(t,5.2,6.2))),s=Math.max(N.w/112,N.h/140)*zoom,mx=mix(mix(84,116,sm(rampe(t,3.15,3.8))),60,sm(rampe(t,5.2,6.2))),my=mix(70,84,sm(rampe(t,5.2,6.2)));x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.imageSmoothingEnabled=false;F(x,0,0,N.w,N.h,'#0b0706');
 const hb=N.w/s/2,hh=N.h/s/2,ux=cl(mx,hb,160-hb),uy=cl(my,hh,140-hh);x.drawImage(SK,Math.round(N.w/2-(hb*2>160?80:ux)*s),Math.round(N.h/2-(hh*2>140?70:uy)*s),Math.round(160*s),Math.round(140*s));
 const nebel=sm(rampe(t,7.2,8.2));if(nebel>0){x.globalAlpha=nebel;F(x,0,0,N.w,N.h,'#8d8880');x.globalAlpha=1;}nahZeigen(N);}
// Dampf in großen weichen Pixelballen
function dampf(g,w,h,x,y,t,k){if(t<0)return;for(let i=0;i<34;i++){const b=i*.06,u=(t-b)/(1.5+hsh(i)*1.2);if(u<0||u>1)continue;const r=(4+u*17)*k,px=x+(hsh(i*3)-.5)*30*k+Math.sin(u*4+i)*6*k,py=y-u*70*k;g.globalAlpha=(1-u)*.34;g.fillStyle=i&1?'#d8d4cc':'#a8a49c';for(let j=-3;j<=3;j++){const q=Math.sqrt(1-(j/3.6)**2)*r;g.fillRect(Math.round(px-q),Math.round(py+j*r/3.5),Math.round(q*2),Math.ceil(r/3.5));}}g.globalAlpha=1;}
// Szene 9: aus dem Dampf ins Licht, zuletzt blitzen Eisenauge und Goldzähne im Feuerschein
function enthuellung(t){const N=nahFeld(),yaw=mix(-.95,.15,sm(rampe(t,.9,2.6))),grin=t>2.6,hell=sm(rampe(t,.5,2.5)),fl=.5+.5*Math.sin(t*11)*Math.sin(t*7.3);
 const x=gesicht(N,ALT,{mood:grin?'grin':'determined',yaw,talk:0,black:true,dark:mix(.94,.06,hell)},t),w=N.w,h=N.h,z=.95*1.12*(1+.07*sm(t/5)),s=Math.max(w/160,h/104)*z,Y0=Math.min(0,(h-104*s)*.42);
 // Feuer von seiner rechten Seite
 x.globalCompositeOperation='overlay';const l=x.createRadialGradient(w*.12,h*.75,5,w*.2,h*.7,w*.95);l.addColorStop(0,`rgba(255,140,50,${(.5+.15*fl)*hell})`);l.addColorStop(1,'rgba(40,14,8,.25)');x.fillStyle=l;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
 const ort=(hx,hy)=>[w/2+(Math.round(yaw*4)+yaw*5+hx)*s,Y0+(hy+(+1))*s];
 const stern=(px,py,k)=>{if(k<=0)return;const a=Math.ceil(s*.8);x.globalAlpha=k;for(let i=0;i<=5*k;i++){const c=i<2?'#ffffff':'#ffd98a';for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])F(x,Math.round(px+dx*i*a),Math.round(py+dy*i*a),a,a,c);}x.globalAlpha=1;};
 const puls=(a,d)=>{const u=(t-a)/d;return u>0&&u<1?Math.sin(u*Math.PI):0;};
 if(yaw>.1){const [ax,ay]=ort(11,34);stern(ax,ay,puls(2.75,.7)+puls(5,.5)*.6);const [bx,by]=ort(-1,60);stern(bx,by,puls(3.1,.7)+puls(5.2,.5)*.6);}
 // Dampf zieht weg und gibt das Gesicht frei
 const D=mk3(160,150),q=D.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalCompositeOperation='source-over';q.globalAlpha=1;q.clearRect(0,0,160,150);const f=1-sm(rampe(t,.2,2.3));if(f>0){for(let i=0;i<46;i++){const u=hsh(i*5.1),px=hsh(i*2.3)*160+Math.sin(t*.8+i)*8+(u-.5)*(1-f)*150,py=hsh(i*7.9)*150-(1-f)*60,r=13+u*18;q.globalAlpha=f*.42;q.fillStyle=i&1?'#b4afa6':'#8d8880';for(let j=-4;j<=4;j++){const b=Math.sqrt(1-(j/4.6)**2)*r;q.fillRect(Math.round(px-b),Math.round(py+j*r/4.5),Math.round(b*2),Math.ceil(r/4.5));}}q.globalAlpha=1;x.imageSmoothingEnabled=false;x.drawImage(D,0,0,w,h);}
 nahZeigen(N);const n=sm(rampe(t,2.9,3.5));if(n>0){G.globalAlpha=n;G.textAlign='center';const gr=Math.round(Math.min(W*.17,H*.17));G.font=gr+'px "AT3 Text",monospace';const hoch=H>W,z2=hoch?[TX.titel]:TX.titel.split(' ');z2.forEach((q,i)=>{const px=hoch?W/2:W*.18,py=hoch?N.y+N.h+Math.round(gr*.75):H*.5+i*gr*.9;G.fillStyle='#0b0706';G.fillText(q.toUpperCase(),px+3,py+3);G.fillStyle='#dfb66d';G.fillText(q.toUpperCase(),px,py);});G.globalAlpha=1;}}

// ---------- Uhr ----------
let t0=0;// Beginn der laufenden Szene
function schritt(dt){T+=dt;if(SZ<0||T-t0>=DAUER(SZENEN[SZ])){if(SZ>=0)t0+=DAUER(SZENEN[SZ]);if(SZ+1>=SZENEN.length){T=ENDE;return false;}SZ++;EV={};ZL=1;SZENEN[SZ].an();}
 const s=SZENEN[SZ],d=dt*ZL*(s.tempo||1);s.schritt((T-t0)*(s.tempo||1),d);teilSchritt(d);WACKEL*=Math.exp(-dt*5);BLITZ=Math.max(0,BLITZ-dt*5);if(textUhr&&T>textUhr){textUhr=0;$('giText').classList.remove('an');}return true;}
function malen(){const s=SZENEN[SZ],t=(T-t0)*(s.tempo||1);G.setTransform(1,0,0,1,0,0);G.globalAlpha=1;G.globalCompositeOperation='source-over';s.malen(t);rand();if(BLITZ>0)ton2('#fff2d8',BLITZ*.85);const bl=Math.max(1-rampe(t,0,SZ===0?1:.22),SZ===SZENEN.length-1?rampe(t,s.len-.7,s.len-.05):SZ===7?0:rampe(t,s.len-.18,s.len));if(!(SZ===8&&t<.22))ton2('#0b0706',bl);}
let letzt=0,langsam=0,bilder=0;
function lauf(z){if(aus)return;const roh=(z-letzt)/1000;letzt=z;if(roh>0&&!document.hidden){let dt=Math.min(.1,roh);while(dt>0){const d=Math.min(1/30,dt);if(!schritt(d)){schluss();return;}dt-=d;}const a=performance.now();malen();const ms=performance.now()-a;GI.ms.push(ms);
  if(++bilder>20){langsam+=(Math.max(ms,roh*1000>34?roh*1000:0)-langsam)*.06;if(langsam>30&&GUETE>.66){GUETE*=.82;langsam=14;messen();}}}requestAnimationFrame(lauf);}

// ---------- Laden: 1.0-Teile erst jetzt, in ihrer Reihenfolge ----------
const TEILE=['data','household','management','scout','sim','benchmark','school','world','kampfsound','weapon-art','schild-art','arena','skalp','face-shots','injury-shots','sturz-fx','tier-shots','baer','baer-koepfe','baer-nahkopf','baer-sound','grom'];
const balken=k=>{const b=$('giLaden').querySelector('b');if(b)b.style.width=Math.round(k*100)+'%';},luft=()=>new Promise(o=>setTimeout(o,0));
const skript=(u,danach)=>new Promise((ok,nein)=>{const s=document.createElement('script');s.async=false;s.src=u+'?v='+V;s.onload=()=>{danach?.();ok();};s.onerror=()=>nein(new Error(u));document.head.appendChild(s);});
const GI=window.GI={LOG,klangIn:{zischen:zischenIn,klirr:klirrIn,rausch},SZENEN:SZENEN.map(s=>({id:s.id,len:s.len,dauer:DAUER(s),tempo:s.tempo||1})),ENDE,SATZ,TOTE,PFEILE,ms:[],gesagt:[],ladeMs:0,stand:()=>({T,sz:SZ<0?'':SZENEN[SZ].id,t:SZ<0?0:(T-t0)*(SZENEN[SZ].tempo||1),guete:GUETE,W,H,teile:TEIL.length}),
 // Nur Tests: rechnet mit festen Schritten bis zur Sekunde sek vor und malt das Bild (Zeit läuft nur vorwärts)
 stelle(sek){while(T<sek-1e-6)if(!schritt(Math.min(1/30,sek-T)))break;malen();return GI.stand();}};
(async()=>{const a=performance.now();tonAn();if(AC)mengeAn();
 let n=0;const alle=TEILE.length+6;await Promise.all(TEILE.map(f=>skript('../'+f+'.js',()=>{if(f==='data'&&window.MG&&!window.MG.ui)window.MG.ui={getPage:()=>'arena',render(){},click(){},notify(){},modal(){},close(){},open(){}};balken(++n/alle);})));
 if(aus)return;besetzen();AUGE.L=BAER_NAH.look(DB);messen();await luft();RAENGE=[raengeMalen(false),raengeMalen(true)];balken((n+2)/alle);await luft();
 const S=Math.min(4,Math.max(1.5,Math.min(W/235,H/190)),Math.sqrt(3.2e6/(BREIT*TIEF)));FELD={S,c:feldMalen(S)};balken((n+4)/alle);await luft();if(aus)return;
 try{await document.fonts.load('25px "AT3 Text"');}catch(e){}
 if(AC&&!TEST){try{BAER.audio.useContext(AC);}catch(e){}for(const k of KLANG){try{/* beim Laden fertig rechnen, eine Fassung je Klang: in der Szene wird nichts mehr gerechnet */window.KampfSound.buffer(AC,k,{sync:true,max:1});}catch(e){}await luft();if(aus)return;}
  try{await skript('stimme.js');const S2=window.AT3STIMME;if(ton)S2.ein(AC);const erste=S2.rechne(SATZ.feld).catch(()=>{});(async()=>{await erste;for(const k in SATZ){if(aus)return;try{await S2.rechne(SATZ[k]);}catch(e){return;}}})();await Promise.race([erste,new Promise(o=>setTimeout(o,3500))]);}catch(e){console.warn('Grom intro voice:',e);}}
 if(aus)return;GI.ladeMs=performance.now()-a;GI.bereit=true;balken(1);$('giLaden').style.opacity=0;setTimeout(()=>{if(GI.bereit)$('giLaden').hidden=true;$('giLaden').style.display='none';},420);melde('bereit');
 if(!TEST)requestAnimationFrame(z=>{letzt=z;lauf(z);});})().catch(fehler);
})();
