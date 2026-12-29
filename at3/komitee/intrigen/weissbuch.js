// WAS DIE DATEI TUT: The White Book, die Seite von Cassian Voss (AT3 Schritt PM12, INTRIGENPLANER_FAHRPLAN.md, Vorlage screenshots/intrigenplaner/5-white-book.png): self.L4WEISSBUCH. Hauptkern, geladen von spiel.js, dazu die Zeile „Cassian Has an Idea“ auf der Missionstafel (L4MISSION.art).
// Liste mit sieben Reitern (alle und sechs Schubladen), Karte je Idee mit Ziel, Nutzen und Art der Mission. Antippen: How it goes, You gain, It costs, You give up, dazu Another idea, Put it to the table und Send them.
// Gerechnet wird alles im Weltkern (ideen.js), hier stehen keine Zahlen: komiteeDaten('ideen') so oft, bis das Buch des Tages fertig ist, komiteeDaten('ideenLos', {id, i}) gibt {fenster, vorwahl}, der Befehl pmDa mit idee {id} legt eine Idee auf den Tisch.
// Send them baut kein Fenster nach, es öffnet das vorhandene mit Vorwahl, danach gelten die gewöhnlichen Regeln:
//  raub   → raubwahl.js (o.raub aus spiel.js, dieselbe Tür wie ein Tipp auf den Betrieb): Betrieb, Trupp und Karren stehen schon da
//  weg    → wegkarte.js platzieren(), dann ein Tipp auf die Straße, die er ausgesucht hat (tipp und bildschirm der Karte), auf der Seite der Leute seine Männer angekreuzt, solange noch keiner angekreuzt ist
//  nacht  → nachtbuch.js spiel() mit Person, wie aus dem Profil der Stadt · arena → kampfwahl.js auf() mit vor, wie „Quintus Suggests“ · karren → karrenplatz.js oeffne(), Ziel, Art und Ware in seine Auswahl gelegt
//  Wer dort umkehrt (Raubzug, Nachtarbeit), steht wieder auf derselben Seite des Buchs. Jedes Schild einer Mission unter How it goes öffnet genau diese.
// Bühne: Cassians Ecke am Kork im Punktraster (ein Bild, einmal vorgezeichnet), darauf Kerze, Rauch, Sanduhr, Anhänger, Papierecke, Staub und Cassian mit seinen acht Marotten aus komitee/voss.png. Höchstens zehn Bilder je Sekunde, nur solange das Buch offen ist, bei „Bewegung reduzieren“ ein Standbild.
// Kosten: geschlossen nichts. Offen steht die Weltuhr (uhrHalt). Nichts im Spielstand. Texte sprache/pm-ideen-en.json, Aussehen komitee/komitee.css und unten STIL. Notausschalter ?pm12=0 (auch ?pm=0, ?ko=0, ?sl2=0).
(function(root){
'use strict';
var D=root.document;if(!D||root.L4WEISSBUCH)return;
var Q=root.location&&root.location.search||'';if(/[?&](pm(12)?|ko2?|sl2)=0(?![0-9])/.test(Q))return;
var SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',VV=V?'?v='+V:'',AT3=SRC.replace(/komitee\/[^?#]*([?#].*)?$/,'');
var O=null,TX=null,S=null,FIG=null,GRUND=null,SPRUCH=Math.floor(Math.random()*10),LAUF=0,LADEN=['all','prices','raids','roads','people','rivals','towns'],ZUERST=6,W=390,H=156;
function warn(e){if(root.console)console.warn('PM12:',e)}
function el(n,k,s){var e=D.createElement(n);if(k)e.className=k;if(s!=null)e.textContent=s;if(n==='button')e.type='button';return e}
function t(k,x){var s=TX&&TX.seite[k];return String(s==null?k:s).replace(/\{(\w+)\}/g,function(m,n){return x&&x[n]!=null?x[n]:m})}
function kern(){return O&&O.kern()}
function ruhig(){try{return root.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function warte(f,ms,max){var n=0;return new Promise(function(ja){(function sieh(){var r=null;try{r=f()}catch(e){warn(e)}if(r||(n+=ms)>max)return ja(r||null);root.setTimeout(sieh,ms)})()})}

// ══ Bühne ══ gemalt in Weltpunkten zu 2 Bildpunkten, eine Fläche von 195 × 78
function maleGrund(){if(GRUND)return GRUND;var c=el('canvas'),g,i,x,y,s=11;c.width=W;c.height=H;g=c.getContext('2d');g.scale(2,2);
 function zf(){s=(s*16807)%2147483647;return s/2147483647}
 function R(f,x,y,w,h){g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function kasten(f,x,y,w,h){R('#24140a',x-1,y-1,w+2,h+2);R(f,x,y,w,h)}
 // Kork: fünf Töne, Krümel, alte Nadellöcher
 R('#6d4a2a',0,0,195,78);for(i=0;i<620;i++)R(['#5f3f23','#7a5632','#83603a','#664526','#573818'][zf()*5|0],zf()*195,zf()*78,1+zf()*3,1+(zf()<.3?1:0));for(i=0;i<26;i++)R('#3a2412',zf()*195,zf()*62,1,1);
 // Rahmen oben: Holz mit Maserung, zwei Nägel
 R('#24140a',0,0,195,5);R('#5a3a20',0,0,195,4);R('#7a5432',0,0,195,1);for(i=0;i<40;i++)R('#4a2e18',zf()*195,1+zf()*2,3+zf()*7,1);R('#b49c6c',12,1,2,2);R('#b49c6c',180,1,2,2);
 function zettel(x,y,w,h,f,zeilen){R('#0004',x+2,y+2,w,h);R('#24140a',x-1,y-1,w+2,h+2);R(f,x,y,w,h);R('#fffbe8',x,y,w,1);R('#cdb98c',x+w-1,y+1,1,h-1);R('#cdb98c',x,y+h-1,w,1);for(var j=0;j<zeilen;j++)R(j?'#8a7a5c':'#24140a',x+3,y+4+j*3,w-6-(zf()*9|0),1)}
 function nadel(x,y,f){R('#24140a',x-1,y-1,4,4);R(f,x,y,2,2);R('#ffd9c8',x,y,1,1)}
 function faden(x0,y0,x1,y1){var n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0)),j;for(j=0;j<=n;j++)R('#b0202a',x0+(x1-x0)*j/n,y0+(y1-y0)*j/n+Math.sin(j/n*Math.PI)*3,1,1)}
 // hinter ihm: Lageplan mit rotem Kreuz, Liste mit Haken, Skizze eines Hauses
 zettel(2,9,30,26,'#e8dcb8',0);for(i=0;i<9;i++)R('#6f8a86',5+i*2,28-Math.round(Math.sin(i/2)*3),2,2);R('#7a9a4a',6,13,7,5);R('#5f7a3a',8,14,4,2);R('#8a5c30',19,16,6,5);R('#8e1f2a',18,14,8,2);for(i=0;i<5;i++){R('#b0202a',20+i,22+i,1,1);R('#b0202a',24-i,22+i,1,1)}nadel(16,8,'#d8b04a');
 zettel(4,42,23,28,'#f3ead2',0);for(i=0;i<6;i++){R('#8a7a5c',12,46+i*4,8+(zf()*4|0),1);R(i<4?'#3b5517':'#8e1f2a',7,46+i*4,1,1);R(i<4?'#3b5517':'#8e1f2a',8,45+i*4,1,1);if(i<4)R('#24140a',11,46+i*4,13,1)}nadel(14,41,'#8e1f2a');
 zettel(52,8,18,22,'#d8c499',0);R('#24140a',56,16,10,9);R('#efe0b6',57,17,8,7);R('#24140a',55,14,12,2);R('#24140a',60,20,2,4);R('#d8b04a',58,18,1,2);R('#8e1f2a',54,26,13,1);nadel(60,7,'#d8b04a');
 // rechts: Preiskurve, ein kleiner Steckbrief, Karte; der Text liegt später darüber
 zettel(74,34,34,22,'#efe0b6',0);R('#24140a',77,37,1,15);R('#24140a',77,52,28,1);for(i=0;i<25;i++)R('#8e1f2a',79+i,50-Math.round(i*i/52),1,2);nadel(90,33,'#8e1f2a');
 zettel(150,8,40,30,'#f3ead2',7);R('#3b5517',153,33,16,2);R('#b49c6c',169,33,17,2);nadel(168,7,'#d8b04a');zettel(166,42,26,17,'#7d9c98',0);R('#e8dcb8',169,45,8,6);R('#5f7a3a',172,48,10,7);R('#d8b04a',182,50,2,2);nadel(178,41,'#8e1f2a');
 faden(17,9,61,8);faden(61,8,91,34);faden(91,34,169,8);faden(15,42,17,9);
 // Bord vorn: Holz, vier Töne, Kante, Kerben
 R('#24140a',72,68,123,10);R('#6a4526',72,69,123,9);R('#8a6038',72,69,123,1);R('#54351b',72,74,123,1);for(i=0;i<26;i++)R(i%2?'#54351b':'#7a5230',73+zf()*118,70+zf()*7,3+zf()*8,1);R('#3a2412',104,71,2,1);R('#3a2412',150,75,3,1);
 // Tüchlein, gefaltet und gestapelt: für jeden Anlass eines, eines hat einen Fleck
 for(i=0;i<4;i++){kasten(i===2?'#e6dcc8':'#fbf6ea',77,64-i*2,13,2);R('#cfc3a8',77,65-i*2,13,1)}R('#b8402e',86,60,2,1);
 // Schachtel mit Schleife
 kasten('#f6ecd0',95,57,16,11);R('#d8c499',109,58,2,10);R('#e4d3a4',95,66,16,2);R('#8e1f2a',102,57,2,11);R('#8e1f2a',95,61,16,2);R('#5d0b07',102,61,2,2);kasten('#a3241a',98,53,4,3);kasten('#a3241a',104,53,4,3);R('#c8402e',99,54,1,1);R('#c8402e',105,54,1,1);R('#5d0b07',102,54,2,3);
 // Glas mit Tränen, Schild daran
 kasten('#9fb8b4',118,56,9,12);R('#c8dcd8',119,57,2,10);R('#5f8a94',118,62,9,6);R('#7da6ae',119,62,7,1);R('#24140a',117,54,11,2);R('#b49c6c',118,54,9,1);kasten('#f3ead2',119,60,7,4);R('#24140a',120,61,5,1);R('#24140a',120,63,3,1);
 // Sanduhr (der Sand lebt), Lavendel im Töpfchen, Kerze
 R('#24140a',135,53,11,2);R('#b08c5c',136,53,9,1);R('#24140a',135,66,11,2);R('#b08c5c',136,66,9,1);R('#c8dcd8',137,55,7,4);R('#c8dcd8',139,59,3,2);R('#c8dcd8',137,61,7,5);R('#24140a',136,55,1,3);R('#24140a',144,55,1,3);R('#24140a',136,63,1,3);R('#24140a',144,63,1,3);
 kasten('#8a4a2c',153,61,8,7);R('#a86038',153,61,8,1);R('#6a3218',159,62,2,6);[[154,52],[156,49],[158,51],[160,53]].forEach(function(p){R('#4a6a34',p[0],p[1]+3,1,61-p[1]-4);R('#8a6cc0',p[0],p[1],1,4);R('#6a4ca0',p[0]-1,p[1]+1,1,2);R('#a88cd8',p[0],p[1],1,1)});
 kasten('#fbf6ea',172,57,5,11);R('#d8cdb4',176,58,1,10);R('#fffdf4',173,60,1,3);R('#cfc3a8',171,66,7,2);R('#24140a',174,55,1,2);
 g.setTransform(1,0,0,1,0,0);g.font='15px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle='#f3e2b8';g.fillText('SPARE CLOTHS',148,140);g.fillText('TEARS (HIS)',230,140);return GRUND=c}
function leben(X,ms){var g=X.leb.getContext('2d'),n=Math.floor(ms/100),F=FIG,i,z;g.clearRect(0,0,W,H);
 function R(f,x,y,w,h){g.fillStyle=f;g.fillRect(x*2,y*2,w*2,h*2)}
 // Schein und Flamme, Rauch
 g.globalAlpha=.1+.03*((n*7)%3);R('#ffcf6a',166,42,17,18);R('#ffcf6a',162,46,25,10);g.globalAlpha=1;z=[[0,3],[1,4],[0,4],[-1,3]][n%4];R('#d65a1e',173,56-z[1],3,z[1]);R('#f4c446',174,56-z[1]+1,1,z[1]-1);R('#ffe9a0',174+(z[0]>0?1:0),56-z[1]-1,1,1);for(i=0;i<3;i++){var r=(n*.35+i*5)%15;g.globalAlpha=.35*(1-r/15);R('#cfc3b0',174+Math.round(Math.sin(r/2+i)*2),50-Math.round(r),1,2)}g.globalAlpha=1;
 // Sanduhr: rieselt, dreht nie jemand um
 z=(n%600)/600;R('#d8b04a',138,55+Math.round(z*3),5,Math.max(1,4-Math.round(z*3)));if(n%2)R('#d8b04a',140,59,1,5);else R('#d8b04a',140,60,1,4);R('#d8b04a',138,66-Math.round(1+z*3),5,Math.round(1+z*3));
 // Anhänger am Faden pendelt, Papierecke hebt sich, Staub
 z=Math.round(Math.sin(n/6)*3);for(i=0;i<9;i++)R('#b0202a',112+Math.round(z*i/9),5+i,1,1);R('#24140a',109+z,14,7,6);R('#efe0b6',110+z,15,5,4);R('#8e1f2a',111+z,16,3,1);z=[0,0,1,2,3,2,1,0][Math.floor(n/2)%22]||0;if(z){R('#fffbe8',27-z,64+3-z,z,z+1);R('#6d4a2a',28,69-z,1,z)}
 for(i=0;i<4;i++){r=(n*.6+i*41)%120;g.globalAlpha=.5;R('#ffe9b8',78+(i*29+Math.round(Math.sin(n/9+i)*5))%110,8+Math.round(r/2.2),1,1)}g.globalAlpha=1;
 // Cassian: steht, redet, nach einer Weile eine seiner acht Marotten
 if(!F)return;if(!X.f||ms>=X.fb){var L=F.j.marotten,war=X.f;if(!war||war!=='stehen'&&war!=='reden'){X.f=X.rede?'reden':'stehen';X.rede=0}else X.f=L[X.mal++%L.length];var fo=F.j.folgen[X.f];X.fa=ms;X.fb=ms+(X.f==='stehen'?2600:X.f==='reden'?2400:fo.b.length*1000/fo.fps+500)}
 var f=F.j.folgen[X.f]||F.j.folgen.stehen,k=Math.floor((ms-X.fa)/1000*f.fps),b;b=F.j.b[f.b[X.f==='stehen'||X.f==='reden'?k%f.b.length:Math.min(k,f.b.length-1)]];g.imageSmoothingEnabled=false;g.drawImage(F.img,b[0],b[1],b[2],b[3],72-b[4],H+4-b[5],b[2],b[3])}
function figur(){if(FIG)return Promise.resolve();return Promise.all([O.json('komitee/voss.json'),new Promise(function(ja,nein){var i=new root.Image();i.onload=function(){ja(i)};i.onerror=nein;i.src=AT3+'komitee/voss.png'+VV})]).then(function(a){FIG={j:a[0],img:a[1]}}).catch(warn)}
function uhr(){var X=S,t0=root.performance.now();if(!X)return;if(ruhig()){leben(X,0);return}(function b(){if(S!==X)return;var a=root.performance.now();if(!D.hidden){leben(X,a-t0);X.mess.ms=Math.max(X.mess.ms,root.performance.now()-a);X.mess.n++}X.uhr=root.setTimeout(function(){root.requestAnimationFrame(b)},100)})()}

// ══ Seite ══
var STIL='#pmBuch{position:fixed;inset:0;z-index:8960;background:#0d0a08;display:grid;place-items:center}#pmBuch .innen{position:relative;width:100%;height:100%;overflow:hidden}@media(min-width:900px) and (min-height:600px){#pmBuch .innen{width:430px;height:min(100%,860px)}}'+
 '#pmBuch .ko{padding-top:env(safe-area-inset-top)}#pmBuch .pmb{flex:none;position:relative;height:156px;overflow:hidden;background:#6d4a2a;border-bottom:3px solid #412614;cursor:pointer}#pmBuch .pmb canvas{position:absolute;left:0;top:0;image-rendering:pixelated}#pmBuch .pmb .rest{position:absolute;left:390px;right:0;top:0;bottom:0;background:#6d4a2a}'+
 '#pmBuch .pmq{position:absolute;left:138px;right:10px;top:12px;background:#f6ecd0;border:3px solid #24140a;padding:5px 9px 6px;font-size:19px;line-height:1.04;box-shadow:3px 3px 0 #0005}#pmBuch .pmq.lang{font-size:17px}'+
 '#pmBuch .pmr{flex:none;display:flex;gap:3px;padding:6px 6px 0}#pmBuch .pmr button{flex:1 1 auto;min-width:0;height:44px;padding:0 1px;background:#c09a6c;border:0;font-size:18px}#pmBuch .pmr button[aria-selected=true]{background:#8e1f2a;color:#fff4d8}'+
 '#pmBuch .pml{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 6px 8px;scrollbar-width:thin;scrollbar-color:#8a5c30 #0d0a08}#pmBuch .pmi{display:block;width:100%;margin-top:6px;padding:8px 11px 9px;text-align:left;background:#f6ecd0;border:3px solid #412614;box-shadow:inset 0 0 0 2px #b49c6c;font-size:18px;line-height:1.06}'+
 '#pmBuch .pmi .o{display:flex;gap:8px;align-items:flex-start;justify-content:space-between}#pmBuch .pmi b{font-size:22px;line-height:1;color:#5d0b07}#pmBuch .pmi span{display:block}#pmBuch .pmi .n{color:#3b5517;margin-top:2px}#pmBuch .pmi .z{margin-top:4px}#pmBuch .pmi .o .pms{display:inline-block}#pmBuch .pmi .d{color:#8e1f2a;margin-top:2px}'+
 '#pmBuch .pms{flex:none;font-size:16px;line-height:1;padding:4px 6px 3px;color:#fff4d8;font-weight:700;white-space:nowrap;background:#8e1f2a;border:0}#pmBuch .pms.AMBUSH{background:#5a3a20}#pmBuch .pms.NIGHT{background:#45306f}#pmBuch .pms.ARENA{background:#2c456f}#pmBuch .pms.CART{background:#3b5517}'+
 '#pmBuch .pmw{width:100%;display:flex;gap:9px;align-items:center;padding:6px 0;border:0;border-bottom:2px dotted #8a6a44;background:none;text-align:left;font-size:18px;line-height:1.06}#pmBuch .pmw i{font-style:normal;flex:none;width:14px;color:#8e1f2a;font-weight:700;font-size:20px}#pmBuch .pmw span.t{flex:1;min-width:0}#pmBuch button.pmw{min-height:44px}'+
 '#pmBuch .pmd{background:#efe0b6;border:3px solid #412614;box-shadow:inset 0 0 0 2px #b49c6c;margin-top:6px;padding:8px 12px 9px}#pmBuch .pmd.a{background:#d8c499}#pmBuch .pmd h2{color:#5d0b07;font-size:21px;font-weight:700}#pmBuch .pmd dl{margin:0;display:grid;grid-template-columns:82px 1fr;column-gap:8px;row-gap:5px;font-size:18px;line-height:1.06}#pmBuch .pmd dt{color:#3b5517}#pmBuch .pmd dt.p{color:#5d0b07}#pmBuch .pmd dt.v{color:#5f3d23}#pmBuch .pmd dd{margin:0}'+
 '#pmBuch .pmk{color:#d8c499;font-size:18px;padding:8px 8px 0;line-height:1.08}#pmBuch .pmf{flex:none;display:grid;grid-template-columns:1fr 1.35fr;gap:6px;padding:6px 6px calc(8px + env(safe-area-inset-bottom))}#pmBuch .pmf .ko-k{line-height:1;font-size:19px}#pmBuch .pmf .rot{grid-column:1/3;min-height:48px;font-size:22px}#pmBuch .pmf .allein{grid-column:1/3}'+
 '@media(max-height:700px){#pmBuch .pmb{height:128px}#pmBuch .pmb canvas{top:-28px}#pmBuch .pmq{top:8px;font-size:18px}#pmBuch .pmq.lang{font-size:16px}}@media(orientation:landscape) and (max-height:520px){#pmBuch .ko{display:grid;grid-template-columns:390px 1fr;grid-template-rows:46px 44px 1fr auto}#pmBuch .ko-kopf{grid-column:1/3;height:46px}#pmBuch .pmb{grid-column:1;grid-row:2/5;height:auto}#pmBuch .pmb canvas{top:auto;bottom:0;width:780px;height:312px}#pmBuch .pmq,#pmBuch .pmq.lang{left:206px;right:8px;font-size:17px}#pmBuch .pmr{grid-column:2;grid-row:2;padding-top:0}#pmBuch .pml{grid-column:2;grid-row:3}#pmBuch .pml.weit{grid-row:2/4}#pmBuch .pmf{grid-column:2;grid-row:4;grid-template-columns:1fr 1fr 1fr}#pmBuch .pmf .rot{grid-column:auto}#pmBuch .pmf .allein{grid-column:1/3}}';
function stil(){if(!D.getElementById('koCss')){var l=el('link');l.id='koCss';l.rel='stylesheet';l.href=AT3+'komitee/komitee.css'+VV;D.head.appendChild(l)}if(!D.getElementById('pmBuchCss')){var s=el('style');s.id='pmBuchCss';s.textContent=STIL;D.head.appendChild(s)}}
function texte(){return TX?Promise.resolve(TX):O.json('sprache/pm-ideen-en.json').then(function(j){return TX=j})}
function schild(m,n,men){return el('span','pms '+m,men?t(men===1?'mann1':'mann',{m:t('m.'+m),n:men}):n>1?t('mal',{m:t('m.'+m),n:n}):t('m.'+m))}
function klick(b,f){b.addEventListener('click',function(e){if(!S||Date.now()<S.taub)return;f(e)});return b}
function idee(id){return S&&S.d&&S.d.L.filter(function(e){return e.id===id})[0]||null}
function sag(s){if(!S)return;S.q.textContent='“'+String(s).replace(/^“|”$/g,'')+'”';S.q.classList.toggle('lang',s.length>78);S.rede=1;S.fb=0}
function spruch(){var L=TX.sprueche;return L[SPRUCH++%L.length]}
function auf(o){o=o||{};if(!kern()||!kern().komiteeDaten)return false;if(S)zu(1);stil();LAUF++;var e=el('div'),i=el('div','innen'),k=el('div','ko'),AS=root.AT3SPIEL;e.id='pmBuch';e.setAttribute('role','dialog');e.setAttribute('aria-label','The White Book');e.appendChild(i);i.appendChild(k);D.body.appendChild(e);
 S={e:e,k:k,lade:o.lade||'all',id:o.id||null,alle:!!o.alle,d:null,taub:Date.now()+250,f:'',fb:0,fa:0,mal:Math.floor(Math.random()*8),rede:1,roll:0,mess:{ms:0,n:0},vor:D.activeElement,von:o.von||''};var X=S;if(AS&&AS.uhrHalt)AS.uhrHalt(true);D.addEventListener('keydown',taste,true);
 texte().then(function(){if(S!==X)return;geruest();sag(spruch());figur().then(function(){if(S===X)uhr()});hole()}).catch(function(x){warn(x);if(S===X)zu()});return true}
function zu(still){var X=S,AS=root.AT3SPIEL;if(!X)return;S=null;clearTimeout(X.uhr);D.removeEventListener('keydown',taste,true);[].forEach.call(X.e.querySelectorAll('canvas'),function(c){c.width=c.height=0});X.e.remove();if(FIG&&!still)FIG=null;if(AS&&AS.uhrHalt)AS.uhrHalt(false);if(X.vor&&X.vor.focus)try{X.vor.focus({preventScroll:true})}catch(e){}}
function zurueck(){if(S.id){S.id=null;return seite()}var v=S.von;zu();if(v==='tafel'&&root.L4MISSION)root.L4MISSION.tafel('mission-board')}
function taste(e){if(!S)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(e.key==='Tab'){var B=[].slice.call(S.e.querySelectorAll('button')),i=B.indexOf(D.activeElement);if(!B.length)return;if(!e.shiftKey&&i===B.length-1){e.preventDefault();B[0].focus()}else if(e.shiftKey&&i<=0){e.preventDefault();B[B.length-1].focus()}}}
// Kopf und Bühne bleiben stehen, darunter wechselt die Seite
function geruest(){var X=S,k=el('div','ko-kopf'),b=el('div','pmb'),c=el('canvas'),z=klick(el('button','ko-k',t('zurueck')),zurueck),x=klick(el('button','ko-k schmal','×'),function(){zu()});x.setAttribute('aria-label',t('zu'));X.h1=el('h1');X.rechts=el('span');[z,X.h1,X.rechts,x].forEach(function(e){k.appendChild(e)});X.k.appendChild(k);
 c.width=W;c.height=H;c.getContext('2d').drawImage(maleGrund(),0,0);X.leb=el('canvas');X.leb.width=W;X.leb.height=H;X.q=el('div','pmq');X.q.setAttribute('aria-live','polite');b.appendChild(el('div','rest'));b.appendChild(c);b.appendChild(X.leb);b.appendChild(X.q);klick(b,function(){sag(spruch())});X.k.appendChild(b);X.unten=[];seite()}
// Nach dem Laden eines Spielstands lädt das Komitee seine Phasen erst, wenn es eine braucht, spätestens um Mitternacht. Eine reine Lesefrage nach etwas, das schon da liegt (Ziel, Stapel, Archiv ohne Mitschrift), weckt es sofort.
// Liegt noch gar nichts da (erste Tage), sagt die Seite ehrlich, dass er nach Mitternacht kommt
function weck(){var k=kern(),m=k.zustand&&k.zustand.komitee;if(!m)return Promise.resolve();if(m.ziele&&m.ziele.length)return k.komiteeDaten('stand');if(m.stapel&&m.stapel.length)return k.komiteeDaten('vortrag',m.stapel[0].id);
 return k.komiteeDaten('archiv').then(function(L){var a=(L||[]).filter(function(e){return!e.v})[0];return a?k.komiteeDaten('vortrag',a.id):null})}
function hole(){var X=S;kern().komiteeDaten('ideen').then(function(d){if(S!==X)return;if(!d||!d.L){if(!X.geweckt){X.geweckt=1;return weck().then(function(){if(S===X)hole()})}X.d={L:[],aus:2};sag(t('q.frueh'));return seite()}if(d.laedt){X.uhr2=(X.uhr2|0)+1;if(X.uhr2>600){X.d={L:[],aus:1};return seite()}root.setTimeout(function(){if(S===X)hole()},X.uhr2>20?60:0);return}X.d=d;if(X.id&&!idee(X.id))X.id=null;seite();var a=d.antwort;if(a&&a.grund==='duenn'&&d.tag-a.t<3&&!X.id&&TX.ideen[a.i])sag(t('nein.duenn',{t:TX.ideen[a.i].t}))}).catch(function(e){warn(e);if(S===X){X.d={L:[],aus:1};seite()}})}
function seite(){var X=S;if(!X||!X.h1)return;X.unten.forEach(function(e){e.remove()});X.unten=[];X.taub=Date.now()+200;function dazu(e){X.k.appendChild(e);X.unten.push(e);return e}if(X.id&&idee(X.id))blatt(X,dazu);else liste(X,dazu)}
function liste(X,dazu){var d=X.d,R=el('div','pmr'),l=el('div','pml'),L;X.h1.textContent=t('titel');X.rechts.textContent=d&&d.n?t('zahl',{n:d.L.length}):'';R.setAttribute('role','tablist');
 LADEN.forEach(function(a){var b=klick(el('button',null,t('l.'+a)),function(){X.lade=a;X.alle=false;X.roll=0;seite()});b.dataset.l=a;b.setAttribute('role','tab');b.setAttribute('aria-selected',String(a===X.lade));R.appendChild(b)});dazu(R);dazu(l);
 if(!d){l.appendChild(el('p','pmk',t('denkt')));return}if(d.aus){l.appendChild(el('p','pmk',t(d.aus===2?'frueh':'nichts')));return}L=d.L.filter(function(e){return X.lade==='all'||e.lade===X.lade});if(!L.length)l.appendChild(el('p','pmk',t('leer')));
 var n=X.alle||X.lade!=='all'?L.length:Math.min(ZUERST,L.length);L.slice(0,n).forEach(function(e){var b=klick(el('button','pmi'),function(){X.roll=l.scrollTop;X.id=e.id;seite();sag(e.rede)}),o=el('span','o');b.dataset.idee=e.id;o.appendChild(el('b',null,e.titel));o.appendChild(schild(e.mission[0],e.mission[1]));b.appendChild(o);b.appendChild(el('span','z',e.satz));b.appendChild(el('span','n',e.nutzen));if(d.tisch&&d.tisch.id===e.id)b.appendChild(el('span','d',t('liegt')));l.appendChild(b)});
 if(L.length>n){var m=klick(el('button','ko-k',t('mehr',{n:L.length-n})),function(){X.alle=true;X.roll=l.scrollTop;seite()});m.style.cssText='width:100%;margin-top:6px;min-height:48px';m.dataset.mehr=1;l.appendChild(m)}l.scrollTop=X.roll}
function tageText(n){return n<=1?t('tag1'):t('tage',{n:n})}
function blatt(X,dazu){var e=idee(X.id),l=el('div','pml weit'),a=el('div','pmd a'),p=el('div','pmd'),dl=el('dl'),f=el('div','pmf'),m=e.schritte.filter(function(s){return s.m})[0],b,liegt=X.d.tisch&&X.d.tisch.id===e.id;X.h1.textContent=e.titel;X.rechts.textContent=t('l.'+e.lade);
 l.appendChild(el('p','pmk',e.satz));a.appendChild(el('h2',null,t('wie')));e.schritte.forEach(function(s,i){var r=el(s.m?'button':'div','pmw');r.appendChild(el('i',null,i+1));r.appendChild(el('span','t',s.t));if(s.m){r.appendChild(schild(s.m,1,s.n));r.dataset.schritt=i;klick(r,function(){los(e.id,i)})}a.appendChild(r)});l.appendChild(a);
 function zeile(k,c,s){dl.appendChild(el('dt',c,t(k)));dl.appendChild(el('dd',null,s))}zeile('gewinn','',e.nutzen);zeile('preis','p',t(m.m==='CART'?'kosten.CART':m.n===1?'kosten1':'kosten',{n:m.n,days:tageText(e.tage)})+(e.tisch?' '+t('kosten.tisch'):''));zeile('verzicht','v',e.verzicht);p.appendChild(dl);l.appendChild(p);l.appendChild(el('p','pmk',t('sicher')));dazu(l);
 b=klick(el('button','ko-k'+(e.tisch?'':' allein'),t('noch')),noch);b.dataset.tu='noch';f.appendChild(b);if(e.tisch){b=klick(el('button','ko-k',t(liegt?'liegt':'tisch')),function(){tisch(e.id)});b.dataset.tu='tisch';b.disabled=!!liegt;f.appendChild(b)}b=klick(el('button','ko-k rot',t('los')),function(){los(e.id,null)});b.dataset.tu='los';f.appendChild(b);dazu(f)}
function noch(){var L=S.d.L.filter(function(e){return S.lade==='all'||e.lade===S.lade}),i=L.map(function(e){return e.id}).indexOf(S.id),n=L[(i+1)%L.length];S.id=n.id;seite();sag(n.rede)}
// Erst fragt die Seite den Markt nach dem, was das Auftragsbuch nicht holen darf (ideen.js fragen), dann geht der Befehl hinaus. Keine Antwort nach acht Sekunden: ohne sie, dann fällt das Glied eben weg
function markt(id){var K=O.karte();return kern().komiteeDaten('ideenFragen',id).then(function(L){var A={};if(!L||!L.length||!K||!K.hebel)return A;return Promise.race([Promise.all(L.map(function(f){var h=f.art==='vorschau'||f.art==='nachbarn',x=Object.assign({},f.d);x[h?'h':'op']=f.art;
 return Promise.resolve(f.art==='ladung'?K.ladung?K.ladung(f.d.liste):null:h?K.hebel16c(x):K.hebel(x)).then(function(r){var a=r&&(f.art==='ladung'?r.ladung||r:h?r.hebel:r.heb);if(a)(A[f.i]=A[f.i]||{})[f.n]=a},function(){})})),new Promise(function(ja){root.setTimeout(ja,8000)})]).then(function(){return A})}).catch(function(e){warn(e);return{}})}
function tisch(id){var X=S,q='wb'+Date.now().toString(36),war=X.d.tisch,n=0;if(X.geht)return;X.geht=1;sag(t('fragt'));markt(id).then(function(A){if(S!==X)return;X.geht=0;kern().befehl('pmDa',{q:q,a:[],idee:{id:id,A:A}});sieh()});function sieh(){kern().komiteeDaten('ideen').then(function(d){if(S!==X)return;var a=d&&d.antwort;if(!a||a.q!==q){if(++n>40)return sag(t('nein.off'));root.setTimeout(sieh,100);return}
  if(!d.laedt)X.d=d;if(X.id===id)seite();sag(t(a.ok?war&&war.id!==id?'ja.tausch':'ja.tisch':'nein.'+a.grund))}).catch(warn)}}

// ══ Send them: das vorhandene Fenster mit seiner Vorwahl ══
var FENSTER={
 raub:function(v){return O.raub(v.k,v.schl).then(function(r){return r&&r.warum==='back'?'zurueck':r&&!r.ok&&r.warum==='gone'?'nein':''})},
 nacht:function(v){function unterwegs(){var N=(kern().zustand||{}).nacht;return!!(N&&N.st)}var war=unterwegs();return O.skript('herrscher.js','AT3HERRSCHER').then(function(){return O.skript('stadtfigur.js','AT3STADTFIGUR').catch(function(){})}).then(function(){return O.skript('nachtbuch.js','AT3NACHTBUCH')}).then(function(N){N=root.AT3NACHTBUCH;var h=O.heim();return N.spiel({kern:kern(),v:V,anschluss:O.anschluss,heim:h?[h.x,h.y]:null,punkt:v.punkt||null,glad:O.glad},{k:v.k,nr:v.nr,name:v.name,ort:v.ort})}).then(function(w){if(!w&&!(unterwegs()&&!war))return'zurueck';welt();return''})},      // geschlossen, obwohl sie schon draußen sind (das Vollbild räumt Fenster ab): kein Umkehren
 arena:function(v){return O.datei().then(function(){return root.AT3KAMPFWAHL.auf(Object.assign({},O.kampf(),{vor:{k:v.k,tage:v.tage,ids:v.ids,s:v.s,gk:v.gk,sp:v.sp,seed:v.seed}}))}).then(function(r){return r&&r.ok===false?'nein':''})},
 karren:function(v){var A=root.L4KARREN,VB=root.AT3VB,F,nr=0,i;if(!A||!A.oeffne)return Promise.resolve('nein');if(VB&&VB.an&&VB.ansicht!=='ludus'&&VB.zeige)VB.zeige('ludus');F=(kern().zustand||{}).fuhren;for(i=1;i<=5&&!nr;i++)if(!F||!F.f||!F.f[i-1]||F.f[i-1].stand===0)nr=i;if(!nr)nr=1;
  return warte(function(){return!(VB&&VB.an)||VB.ansicht==='ludus'},80,6000).then(function(){A.oeffne(nr);var w=A.wahl();w.art=v.art;w.ort=v.ort;w.hand=false;
  // Seine Ware, sobald die Preise der Stadt da sind und solange der Spieler nichts geändert hat. Verkauft die Stadt sie nicht, bleibt der Vorschlag des Karrenplatzes
  warte(function(){var x=A.wahl();if(x!==w||x.hand||x.ort!==v.ort||x.art!==v.art)return'anders';return x.preise&&x.ids?x:null},120,8000).then(function(x){if(!x||x==='anders'||v.art!=='holen')return;var p=x.preise.filter(function(e){return e.id===v.w&&e.v>0})[0],g=x.lager&&x.lager.gold||0,m;if(!p)return;m=Math.floor(Math.min(x.ids.length*15,p.v,g/2/Math.max(.1,p.b*p.p)));if(m>0){x.lad=[{id:v.w,m:m}];x.hand=true}});return''})},
 weg:function(v){var K=root.AT3WEGKARTE,karte=O.karte(),lauf=LAUF;if(!K||!K.bereit||!karte)return Promise.resolve('karte');welt();if(!K.platzieren()){return Promise.resolve('fenster')}karte.zeigeAuf(v.x,v.y);O.info(t('sucht.strasse'));
  function an(){return LAUF===lauf&&K.zustand().an}var versuche=0;
  return new Promise(function(ja){(function tippe(){warte(function(){var z=K.zustand();return !an()?'aus':z.rest===0&&z.sicht.some(function(e){return e.e===v.e})?'da':null},150,versuche?4000:14000).then(function(r){if(r==='aus')return ja('');var p=K.bildschirm(v.x,v.y);K.tipp(p[0],p[1]);
    return warte(function(){var z=K.zustand();return !an()?'aus':z.stufe==='vorschau'?'da':z.stufe==='absage'?'nein':null},100,6000).then(function(r){if(r==='da'){O.info(t('wahl.strasse'));maenner(K,v.ids,an);return ja('')}if(r==='aus')return ja('');if(++versuche<4)return root.setTimeout(tippe,400);ja('')})})})()})}
};
// Auf der Seite der Leute seine Männer ankreuzen, über die Knöpfe der Tafel selbst. Einmal, und nur, wenn noch niemand gewählt ist
function maenner(K,ids,an){warte(function(){if(!an())return'aus';return K.zustand().stufe==='wer'?'wer':null},150,600000).then(function(r){if(r!=='wer')return;if(D.querySelector('#wkTafel [data-id][aria-pressed=true]'))return;ids.forEach(function(id){var b=D.querySelector('#wkTafel [data-id="'+(+id)+'"]');if(b&&!b.disabled)b.click()})})}
function welt(){var B=root.AT3VB,e=D.getElementById('welt');if(B&&B.an){if(B.ansicht!=='welt')B.zeige('welt')}else if(e&&e.scrollIntoView)e.scrollIntoView({block:'start'})}
function los(id,i){var X=S,o={id:id,lade:X.lade,alle:X.alle,von:X.von};if(X.geht)return;X.geht=1;kern().komiteeDaten('ideenLos',{id:id,i:i}).then(function(r){if(S!==X)return;X.geht=0;if(!r||r.nein||!FENSTER[r.fenster])return sag(t('nein.'+(r&&r.nein||'fenster')));if(r.fenster==='weg'&&!(root.AT3WEGKARTE&&root.AT3WEGKARTE.bereit&&O.karte()))return sag(t('nein.karte'));
  zu();if(r.fenster!=='karren'&&root.L4&&root.L4.karteZu)root.L4.karteZu();API.letzt={id:id,i:i,r:r};
  return FENSTER[r.fenster](r.vorwahl).then(function(w){API.letzt.ende=w;if(w==='zurueck'&&!S)auf(o);else if(w==='nein'||w==='fenster'||w==='karte'){if(!S)auf(o);warte(function(){return S&&S.d&&S.q},100,8000).then(function(da){if(da)sag(t(w==='karte'?'nein.karte':'nein.fenster'))})}})}).catch(function(e){warn(e);if(S===X){X.geht=0;sag(t('nein.fenster'))}else if(!S)auf(o)})}

// ══ Missionstafel ══
function anmelden(){root.L4MISSION.art({id:'cassian-has-an-idea',gruppe:'raids',still:true,knopf:t('tafel.knopf'),zeigt:function(){var G=O.glad();return!!(G&&G.platz&&kern()&&kern().zustand&&kern().zustand.komitee)},name:function(){return t('tafel.gruppe')},text:function(){return t('tafel.text')},bereit:function(){return{ja:true,warum:t('tafel.ja')}},oeffne:function(){return Promise.resolve({ok:auf({von:'tafel'})})}})}
// o = {kern(), karte(), glad(), heim(), json(datei), skript(datei, glob), anschluss(), raub(k, schl), datei(), kampf(), info(text)}
function an(o){if(O)return;O=o;texte().then(function(){return warte(function(){return root.L4MISSION&&root.L4MISSION.art?1:null},1000,120000)}).then(function(r){if(r)anmelden()}).catch(warn)}
var API={an:an,auf:auf,zu:zu,offen:function(){return!!S},stand:function(){return S?{id:S.id,lade:S.lade,d:S.d,mess:S.mess}:null},los:los,letzt:null};
root.L4WEISSBUCH=API;
})(self);
