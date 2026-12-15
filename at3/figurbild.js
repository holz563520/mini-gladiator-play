// WAS DIE DATEI TUT: F1a Kartenfiguren wie in Arena Theory 2.0 (Thomas 17./18.11.2026, E10). Zeichnet je Gladiator ein Posenblatt aus der „einfachen Figur“ von 1.0
// (arena.js renderSimpleFigure, unverändert), genau wie 2.0 (welt-raster.js simpleOf): groß gemalt 48 × 84, weich auf 14 × 24 verkleinert, jeder Bildpunkt ganz deckend oder leer.
// Posen (Thomas 18.11.2026 „wie 2.0 plus Arbeiten“): 8 Gehbilder, 1 Standbild, 8 Gehbilder mit Last (Holzbündel auf der Schulter), 4 Arbeitsbilder (Schlag von oben, mit Axt);
// je nach rechts und nach links. Zwei Fassungen: „voll“ (Farben wie 2.0, mit Schatten wie 2.0) und „p64“ (AT3-64, Palette A, Schatten weg, weil der Standard keine Halbtransparenz kennt).
// Besucher: die 60 Typen aus 2.0 (welt-besucher.js STAND, dort unverändert), hier mit eigenem Zufall aus dem Seed, damit das Musterblatt wiederholbar ist.
// Kern: läuft im Kampfkern (Hintergrundkern, 1.0 ist dort schon geladen); der Hauptkern bekommt nur fertige Bildpunkte. Braucht OffscreenCanvas.
'use strict';
(function(G){
var NW=48,NH=84,NAX=24,NAY=78,PW=14,PH=24,PAX=7,PAY=22,WALK=8,TAU=Math.PI*2;
var POSEN=[{id:'gehen',n:8},{id:'stehen',n:1},{id:'tragen',n:8},{id:'arbeiten',n:4}];
var N=0;POSEN.forEach(function(p){p.ab=N;N+=p.n});
// Stände der Besucher aus 2.0 (welt-besucher.js, Thomas 12.11.2026): Kleiderfarben und Statur
var STAND=[
 {name:'Bauer',en:'Peasant',n:5,tuch:['#8a6f4a','#7a7446','#6f5a3c','#93805a','#5f6a44'],h:[160,182],w:[62,92]},
 {name:'Bauerntölpel',en:'Village Oaf',n:3,tuch:['#9a7d4f','#6d6a3a','#84603e'],h:[156,176],w:[95,128]},
 {name:'Tagelöhner',en:'Day Labourer',n:2,tuch:['#77705f','#665a4a','#8a8370'],h:[162,186],w:[58,78]},
 {name:'Handwerker',en:'Craftsman',n:3,tuch:['#7d8a8c','#a08a52','#6a7f5e','#8c6f5a'],h:[164,188],w:[70,100]},
 {name:'Händler',en:'Merchant',n:2,tuch:['#3f6f8f','#c27a2e','#4f8a6a','#b0553a'],h:[162,186],w:[78,118]},
 {name:'Bürger',en:'Citizen',n:2,tuch:['#c9b99a','#b8a27c','#d8cdb4','#a9b0a0'],h:[164,190],w:[66,96]},
 {name:'Edelmann',en:'Noble',n:3,tuch:['#f1ead8','#7a3f8c','#a32f2a','#e8dcc0','#5a3a8a'],h:[172,196],w:[66,94]}
],TYPEN=60;
function zufall(seed){var s=seed>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}}
// Besuchertypen wie 2.0 typenBauen: Gladiator aus 1.0 erzeugen, dann Stand, Größe, Gewicht, Alter und Kleiderfarbe setzen
function besucher(M,seed,gs2){var r=zufall(seed),rnd=function(a,b){return a+r()*(b-a)},bag=[],aus=[];STAND.forEach(function(st){for(var i=0;i<st.n;i++)bag.push(st)});
 for(var i=0;i<TYPEN;i++){var st=bag[i%bag.length],g=M.makeGladiator(0);g.zuschauer=true;g.stand=st.en;g.height=Math.round(rnd(st.h[0],st.h[1]));g.weight=Math.round(rnd(st.w[0],st.w[1]));g.age=Math.round(rnd(16,70));
  kennung(M,g,'f1b-'+seed+'-'+i)
  g.appearance=Object.assign({},g.appearance||{skin:'#d9ac82',shade:'#9c7353',hair:'#443025',style:1,beard:0},{cloth:st.tuch[(r()*st.tuch.length)|0]});aus.push(g)}
 if(gs2)gs2Typen(aus,seed);      // GS2: Talent und Haltung je Typ (danach, damit Größe, Gewicht, Alter und Kleid wie bisher aus demselben Zufall kommen)
 return aus}
// ── GS2 Trottelig und edel auf der Karte (BEWEGUNG_FAHRPLAN.md, Thomas 07.12.2026). Jeder der 60 Besuchertypen bekommt ein Talent (1.0-Skala) nach seinem Stand und daraus die Haltung
// nach der gemeinsamen Regel von gang.js (AT3GANG.haltung, hier nur benutzt). Mittel je Stand (Vorschlag Regel 11, wie GS1: Tagelöhner 48 … Edelmann 76, Tölpel darunter), Streuung rund ±10.
// Danach kommt jede Haltung in jedem Stand mindestens einmal vor: fehlt eine, wird ein Typ aus der häufigsten Haltung seines Standes umgewidmet (Talent bzw. Alter passend verschoben,
// z. B. der kluge Bauer mit Talent 85+). Einzige Ausnahme von der Regel: der „normale“ Edelmann, den gang.js nicht kennt (Titel noch da, Haltung schon verpfändet), Haltung fest 0.
// Das Talent geht als g.potential ins Gesicht (1.0 faceTraits wie die Kandidatenkarte G9c2), sichtbar in den Nahblättern 2× und 4×. Keine neuen Typen, keine neuen Spalten:
// Speicher der Blätter unverändert. Gleich auf jedem Gerät (nur ganze Zahlen aus der Kennung). Notausschalter: ?gs2=0 in der Adresse des Kampfkerns oder gs2:0 im Auftrag → wie BW1.
var GS2_AUS=/[?&]gs2=0/.test(G.location&&G.location.search||''),GS2_MITTEL=[52,40,48,58,64,70,76],GS2_REIHE=[3,1,2,0];
function gs2An(w){return !GS2_AUS&&(!w||w.gs2!==0&&w.gs2!==false)}
// gang.js ist im Hauptkern geladen; im Kampfkern holt figurbild.js es beim ersten Bedarf nach (Node-Tests: require)
function GANG(){if(G.AT3GANG)return G.AT3GANG;if(/[?&]bw0=0/.test(G.location&&G.location.search||''))return null;      // BW7: ?bw0=0 lädt gang.js nirgends
try{if(typeof importScripts==='function'){var v=((G.location&&G.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||'';importScripts('gang.js?v='+v)}
 else if(typeof require==='function')G.AT3GANG=require('./gang.js')}catch(e){if(!GANG.warn){GANG.warn=1;console.warn('gang.js fehlt, Haltung wie BW1',e)}}return G.AT3GANG||null}
function hash32(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function standNr(g){for(var i=0;i<STAND.length;i++)if(STAND[i].en===g.stand)return i;return 3}
function gs2Typen(aus,seed){var GA=GANG();if(!GA)return;var J=[];STAND.forEach(function(){J.push([])});
 aus.forEach(function(g,i){var s=standNr(g),h=hash32('gs2-'+seed+'-'+i),u=(h&255)+(h>>>8&255)+(h>>>16&255)+(h>>>24);      // Summe von vier Bytes: fast eine Glocke, Mitte 510
  var e={g:g,s:s,h:h,t:Math.max(1,Math.min(100,Math.round(GS2_MITTEL[s]+(u-510)*.068))),a:g.age|0,fest:-1};e.hal=gs2Regel(GA,e);J[s].push(e)});
 J.forEach(function(L,s){GS2_REIHE.forEach(function(H){if(L.some(function(e){return e.hal===H}))return;
  var n=[0,0,0,0];L.forEach(function(e){n[e.hal]++});var c=null;L.forEach(function(e){if(n[e.hal]>1&&(!c||n[e.hal]>n[c.hal]||n[e.hal]===n[c.hal]&&e.h<c.h))c=e});if(!c)return;
  gs2Umwidmen(c,H,s);c.hal=c.fest>=0?c.fest:gs2Regel(GA,c)})});
 J.forEach(function(L){L.forEach(function(e){e.g.age=e.a;e.g.talent=e.t;e.g.potential=e.t;e.g.gsH=e.hal})})}
function gs2Regel(GA,e){return GA.haltung({stand:e.s,talent:e.t,alter:e.a,wuchs:e.g.height})|0}
// Typ so verschieben, dass die Regel H ergibt: Alter unter die Krümmgrenze (bzw. darüber für gebeugt), Talent unter oder über die Schwelle des Standes
function gs2Umwidmen(e,H,s){var x=e.h>>>12,jung=function(){if(e.a>=56)e.a=24+(e.h>>>8)%30};
 if(H===2){e.a=(s===6?70:62)+(e.h>>>8)%7;return}jung();
 if(H===3){var thr=s===6?58:s===1?70:s===0||s===2?56:45;e.t=Math.max(8,Math.min(e.t,thr-1-x%12));return}
 if(H===1){e.t=s===6?Math.max(e.t,60+x%16):85+x%8;return}
 if(s===6){e.t=60+x%12;e.fest=0}else e.t=s===1?70+x%12:s===0||s===2?56+x%24:45+x%35}
// Musterblatt wiederholbar: 1.0 leitet das Aussehen aus der Kennung ab (data.js ensureIdentity); die laufende Nummer des Kerns würde es sonst je Auftrag ändern
function kennung(M,g,id){g.id=id;delete g.appearance;try{M.ensureIdentity&&M.ensureIdentity(g)}catch(e){}}
// Arbeitspose: Schlag von oben mit Axt (1.0 swingKind 'overhead'); die Axt kommt nur in die Zeichenkopie, nie in den Gladiator selbst
function mitAxt(M,g){var k=JSON.parse(JSON.stringify(g)),rng=M.s.rng;try{k.enemyGear=Object.assign({},k.enemyGear||{},{weapon:M.makeItem('weapon','axe',1)})}finally{M.s.rng=rng}return k}
function akteur(g,dir,pose,f){var a={g:g,team:0,ownCloth:true,x:NAX,y:NAY,z:0,a:dir?Math.PI:0,energy:100,ammo:0,index:0,baseX:0,baseY:0,state:'idle',moveSpeed:0,phase:0};
 if(pose==='gehen'||pose==='tragen'){a.state='move';a.moveSpeed=60;a.phase=f/WALK*TAU}
 else if(pose==='arbeiten'){a.state='attack';a.swingKind='overhead';a.swingMax=.44;a.swing=.44*(1-f/4)+.01}
 return a}
// Holzbündel auf der Schulter: drei Stämme über dem obersten Bildpunkt der Figur, etwas zum Rücken hin
function last(c,x,dir){var d=c.getImageData(0,0,NW,NH).data,top=NH;for(var y=0;y<NH&&top===NH;y++)for(var i=0;i<NW;i++)if(d[(y*NW+i)*4+3]>96){top=y;break}
 if(top>=NH)return;var y0=top+9,x0=x+(dir?3:-3)-12;
 [['#5a3d22',0],['#7a5530',3],['#93683b',6]].forEach(function(s){c.fillStyle=s[0];c.fillRect(x0,y0-s[1]-3,24,3)});c.fillStyle='#c79a5e';c.fillRect(dir?x0+21:x0,y0-9,3,9)}
// Ein Blatt: Spalten = Posenbilder (N), Zeilen = Richtung (0 rechts, 1 links). Ergebnis: RGBA mit Schatten (voll) und Paletten-Nummern (p64, 255 = leer).
function blatt(M,g,c,k,pal,nah){var W=PW*N,H=PH*2,voll=new Uint8ClampedArray(W*H*4),p64=new Uint8Array(W*H).fill(255),axt=null;
 for(var dir=0;dir<2;dir++)POSEN.forEach(function(p){for(var f=0;f<p.n;f++){
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,NW,NH);var ga=g;if(p.id==='arbeiten'){if(!axt)axt=mitAxt(M,g);ga=axt}
  try{M.renderSimpleFigure(c,akteur(ga,dir,p.id,f))}catch(e){if(!blatt.warn){blatt.warn=1;console.warn('einfache Figur',e)}}
  if(p.id==='tragen')last(c,NAX,dir);
  k.clearRect(0,0,PW,PH);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';k.drawImage(c.canvas,0,0,NW,NH,0,0,PW,PH);
  var d=k.getImageData(0,0,PW,PH).data,ox=(p.ab+f)*PW,oy=dir*PH;
  for(var y=0;y<PH;y++)for(var x=0;x<PW;x++){var i=(y*PW+x)*4,o=((oy+y)*W+ox+x)*4,o1=(oy+y)*W+ox+x;if(d[i+3]<=96)continue;
   voll[o]=d[i];voll[o+1]=d[i+1];voll[o+2]=d[i+2];voll[o+3]=255;var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[i],d[i+1],d[i+2]);p64[o1]=n}
  for(var px=PAX-4;px<PAX+4;px++){var o2=((oy+PAY)*W+ox+px)*4;if(!voll[o2+3]){voll[o2]=15;voll[o2+1]=20;voll[o2+2]=10;voll[o2+3]=77}}}});
 return {w:W,h:H,voll:voll,p64:p64}}
// Auftrag {seed, n: Gladiatoren (Sklavenmarkt wie 1.0), besucher: true|false, palette:'A'} → {fw,fh,ax,ay,posen,figuren:[{name,art,stand,w,h,voll,p64,ms}],ms}
function figuren(M,S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');if(!M.renderSimpleFigure)throw new Error('renderSimpleFigure fehlt (arena.js)');
 var t0=G.performance.now(),rng=M.s.rng,seed=(w.seed>>>0)||1,liste=[],nah={},palName=w.palette||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)};
 try{M.s.rng=seed;var n=Math.max(0,Math.min(64,w.n|0));for(var i=0;i<n;i++){var gl=M.makeGladiator(0);kennung(M,gl,'f1g-'+seed+'-'+i);liste.push({g:gl,art:'gladiator'})}
  if(w.besucher)besucher(M,seed^0x5bd1e995).forEach(function(g){liste.push({g:g,art:'besucher'})})}finally{M.s.rng=rng}
 var c=new G.OffscreenCanvas(NW,NH).getContext('2d',{willReadFrequently:true}),k=new G.OffscreenCanvas(PW,PH).getContext('2d',{willReadFrequently:true}),aus=[];
 liste.forEach(function(e){var t=G.performance.now(),b=blatt(M,e.g,c,k,pal,nah),a=e.g.appearance||{};
  aus.push({name:e.g.name,art:e.art,stand:e.g.stand||'',groesse:e.g.height|0,haut:a.skin||'',tuch:a.cloth||'',w:b.w,h:b.h,voll:b.voll,p64:b.p64,ms:G.performance.now()-t})});
 return {fw:PW,fh:PH,ax:PAX,ay:PAY,posen:POSEN.map(function(p){return {id:p.id,ab:p.ab,n:p.n}}),n:N,palette:palName,figuren:aus,farben:Object.keys(nah).length,ms:G.performance.now()-t0}}
// ── F1b (Thomas 18.11.2026): Kartenblätter für das Spiel. Fassung AT3-64 (Entscheidung am Musterblatt), je Person nur Gehen 8, Stehen 1, Arbeiten 4 (Axt-Schlag bei
// jeder Arbeit, passende Posen je Tätigkeit später). Lasten je Ware einmal für alle (Thomas: „je Ware eigene Last“), werden beim Zeichnen über die Figur gelegt;
// dy je Bild schiebt die Last mit dem Kopf auf und ab. Spart je Person 8 Tragebilder je Ware (Speicher und Zeichenzeit im Kern).
var KPOSEN=[{id:'gehen',n:8},{id:'stehen',n:1},{id:'arbeiten',n:4}],KN=0;KPOSEN.forEach(function(p){p.ab=KN;KN+=p.n});
var WAREN=['boards','stone','water','meal','log','meat'],REF=20;
// Last je Ware, groß gemalt (Maß der großen Figur), y0 = Schulterhöhe. Holzbündel (log) wie im Musterblatt.
function lastWare(c,ware,x,y0,dir){var x0=x+(dir?3:-3)-12,r=function(f,a,b,w,h){c.fillStyle=f;c.fillRect(a,b,w,h)};
 if(ware==='log'){[['#5a3d22',0],['#7a5530',3],['#93683b',6]].forEach(function(s){r(s[0],x0,y0-s[1]-3,24,3)});r('#c79a5e',dir?x0+21:x0,y0-9,3,9);return}
 if(ware==='boards'){[['#b5874d',0],['#d0a466',3],['#e2bd84',6]].forEach(function(s,i){r(s[0],x0-2+i,y0-s[1]-3,28,2)});r('#8a6233',dir?x0+20:x0+4,y0-9,2,9);return}
 if(ware==='stone'){r('#6f6c66',x0+5,y0-11,14,11);r('#9a968e',x0+7,y0-10,9,5);r('#4f4c48',x0+5,y0-2,14,2);return}
 if(ware==='water'){r('#8a5a34',x0+7,y0-14,10,14);r('#b07a48',x0+8,y0-13,4,11);r('#5a3a22',x0+6,y0-15,12,2);r('#4f86b8',x0+8,y0-17,8,2);return}
 if(ware==='meal'){r('#7a5a30',x0+3,y0-7,18,7);r('#a07a44',x0+4,y0-6,16,2);r('#d9a55a',x0+5,y0-11,6,4);r('#c48a44',x0+12,y0-12,7,5);return}
 if(ware==='meat'){r('#8e2a22',x0+4,y0-10,14,10);r('#b8463a',x0+6,y0-9,8,5);r('#e8dcc0',dir?x0+17:x0+1,y0-8,5,3);return}}
function kleinP64(k,c,pal,nah,W,ox,oy,ziel){k.clearRect(0,0,PW,PH);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';k.drawImage(c.canvas,0,0,NW,NH,0,0,PW,PH);
 var d=k.getImageData(0,0,PW,PH).data;for(var y=0;y<PH;y++)for(var x=0;x<PW;x++){var i=(y*PW+x)*4;if(d[i+3]<=96)continue;
  var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[i],d[i+1],d[i+2]);ziel[(oy+y)*W+ox+x]=n}}
// ── AR2c1 (Thomas 21.11.2026): Zuschauer von vorn und von hinten für First Person. Die Kartenblätter haben nur Seitenansichten (wie 2.0); hier kommen je Typ
// 8 kleine Bilder dazu, gezeichnet wie die Zuschauer auf den Rängen von 1.0 (arena.js personSprite, dort unverändert, hier als Kopie): 
// von hinten Haare statt Gesicht; Maße schlank wie die Seitenansicht (Thomas sah sonst beim Umdrehen eine breitere Figur). Farben aus dem Aussehen des Besuchertyps (Haut, Haar, Kleid wie auf der Karte), Kopfbedeckung
// nach Stand. Bilder: 0 vorn stehen, 1–2 vorn gehen (Bein abwechselnd angehoben), 3 vorn sitzen, 4–7 dasselbe von hinten. Je Bild PW × PH, Fuß bzw. Sitz bei PAX, PAY.
var VH=8,VH_DUNKEL=['#4a3f33','#3b4447','#5a4a3a','#2f3330'];
function vhStil(g,i){var a=g.appearance||{},st=g.stand||'';if(st==='Noble')return i%2?3:5;if((a.beard|0)>=6)return 4;return[0,1,2,5][(a.style|0)%4]}
// Maße schlank wie die Seitenansicht (Rumpf 7, Kopf 5 breit, Fuß bis Scheitel 22), sonst wie 1.0: Schatten rechts und am Gürtel, Kopfbedeckung nach Stil
function vhBild(c,T,hinten,art,fuss){var Q=function(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)},steh=art!=='sitz',dark='rgba(0,0,0,.25)',o=steh?-3:0;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,PW,PH);c.translate(PAX,PAY);
 if(steh){Q(-3,-5+(fuss===1?-1:0),2,5+(fuss===1?0:0),T.cloth2);Q(1,-5+(fuss===2?-1:0),2,5,T.cloth2)}else Q(-3,-2,7,2,T.cloth2);      // Beine bzw. Oberschenkel auf der Bank
 Q(-3,-11+o,7,9,T.cloth);Q(3,-11+o,1,9,dark);Q(-3,-4+o,7,1,dark);
 var arme=function(){if(steh){Q(-4,-10+o,1,6,T.cloth);Q(4,-10+o,1,6,T.cloth);Q(-4,-4+o,1,2,T.skin);Q(4,-4+o,1,2,T.skin)}
  else{Q(-4,-10,1,5,T.cloth);Q(4,-10,1,5,T.cloth);Q(-3,-4,2,1,T.skin);Q(2,-4,2,1,T.skin)}};
 var hy=-17+o;arme();
 if(hinten){Q(-2,hy,5,6,T.style===4?T.skin:T.hair);Q(-1,hy+5,3,1,T.skin);if(T.style===2)Q(-3,hy-1,7,4,T.cloth2);if(T.style===3)Q(-3,hy,7,1,'#6f8a44');if(T.style===5)Q(-3,hy-1,7,2,'#7a6a52')}
 else{Q(-2,hy,5,6,T.skin);if(T.style!==4)Q(-2,hy-1,5,2,T.hair);if(T.style===1){Q(-3,hy,1,5,T.hair);Q(3,hy,1,5,T.hair)}if(T.style===2){Q(-3,hy-1,7,2,T.cloth2);Q(-3,hy,1,5,T.cloth2);Q(3,hy,1,5,T.cloth2)}
  if(T.style===3)Q(-3,hy,7,1,'#6f8a44');if(T.style===4)Q(-1,hy+4,3,2,T.hair);if(T.style===5)Q(-3,hy-1,7,2,'#7a6a52');
  Q(-1,hy+2,1,1,'#2a211b');Q(1,hy+2,1,1,'#2a211b');if(T.style!==4)Q(0,hy+4,1,1,'#6e3b30')}
 c.setTransform(1,0,0,1,0,0)}
// Ein Typ → {w: PW × VH, h: PH, p64}; jeder Bildpunkt ganz deckend oder leer (Halbdeckendes über Leerem fällt weg, wie kleinP64)
function vornHinten(g,i,c,pal,nah){var a=g.appearance||{},T={skin:a.skin||'#d9ac82',hair:a.hair||'#443025',cloth:a.cloth||'#8a6f4a',cloth2:VH_DUNKEL[i%4],style:vhStil(g,i)},
  W=PW*VH,p64=new Uint8Array(W*PH).fill(255),ARTEN=[['steh',0],['steh',1],['steh',2],['sitz',0]];
 for(var b=0;b<VH;b++){var A=ARTEN[b&3];vhBild(c,T,b>=4,A[0],A[1]);var d=c.getImageData(0,0,PW,PH).data;
  for(var y=0;y<PH;y++)for(var x=0;x<PW;x++){var q=(y*PW+x)*4;if(d[q+3]<=96)continue;var key=(d[q]<<16)|(d[q+1]<<8)|d[q+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[q],d[q+1],d[q+2]);p64[y*W+b*PW+x]=n}}
 return{w:W,h:PH,p64:p64}}
function oben(c){var d=c.getImageData(0,0,NW,NH).data;for(var y=0;y<NH;y++)for(var i=0;i<NW;i++)if(d[(y*NW+i)*4+3]>96)return y;return NH}
// ── BW1 Haltungen und neue Posen (BEWEGUNG_FAHRPLAN.md, Thomas 07.12.2026). Haltung 0–3 steckt im Blatt der Person bzw. des Besuchertyps: 0 normal · 1 aufrecht (Kopf hoch, Brust raus) ·
// 2 gebeugt (alt, schwach) · 3 trottelig (Schultern hängen, Kopf vor, Mund offen, Füße auseinander). Haltung 0 ist beim Gehen, Stehen und Arbeiten Punkt für Punkt das alte Bild.
// Neue Spalten hinter den alten: umschauen 2 (Kopf links, Kopf rechts, aus Sicht der Figur: der eine Blick geht ins Bild hinein = Hinterkopf, der andere zum Betrachter = Gesicht zur anderen
// Seite), ausruhen 1 (Karte: hockt, nah: sitzt am Boden, Knie hoch). 1.0 bleibt unverändert: volle Figur über deren Anschlüsse M.fallFx (Rumpf, Kopf, Beine), M.gait.arms (Armschwung, gleiche
// Formel wie gaitArms) und M.figureDecor (Mund), nur während des einen Zeichenaufrufs gesetzt. Einfache Figur: Arme genauso, Neigung und Kopf durch Verschieben der fertigen Bildzeilen.
// Maße in 1.0-Einheiten: lean Vorlage, hx/hy Kopf vor/runter, lift tiefer, sch Schultern tiefer, sw Armschwung, vor Arm vorgestreckt, knick Ellenbogen, gleich 0–1 Arme pendeln im Gleichtakt, fuss Füße auseinander
var HALTUNG=[null,
 {id:'aufrecht',lean:-3.5,hx:0,hy:-4,lift:-.5,sch:-1.5,sw:1.1,vor:-.1,knick:.7,gleich:0,fuss:0},
 {id:'gebeugt',lean:9,hx:4,hy:5,lift:2,sch:2,sw:.5,vor:.1,knick:.9,gleich:0,fuss:0},
 {id:'trottelig',lean:3,hx:6,hy:4,lift:1,sch:3.5,sw:.7,vor:.22,knick:.12,gleich:.35,fuss:4}],NULLH={id:'normal',lean:0,hx:0,hy:0,lift:0,sch:0,sw:1,vor:0,knick:1,gleich:0,fuss:0};
var NPOSEN=[{id:'umschauen',n:2},{id:'ausruhen',n:1}],NN=3,EINFACH={Peasant:45,'Village Oaf':85,'Day Labourer':55};      // Anteil trotteliger Leute je einfachem Stand in % (Vorschlag)
// Notausschalter: ?bw1=0 in der Adresse des Kampfkerns oder bw1:0 im Auftrag → alte Blätter (13 Spalten, keine Haltung)
var BW1_AUS=/[?&]bw1=0/.test(G.location&&G.location.search||'');
function bw1An(w){return !BW1_AUS&&w.bw1!==0&&w.bw1!==false}
function posenliste(an,ohneArbeit){var L=[],ab=0;KPOSEN.forEach(function(p){if(ohneArbeit&&p.id==='arbeiten'&&an)return;L.push({id:p.id,ab:ab,n:p.n});ab+=p.n});if(an)NPOSEN.forEach(function(p){L.push({id:p.id,ab:ab,n:p.n});ab+=p.n});L.spalten=ab;return L}
function wurf(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;return(h>>>0)%100}
// Haltung einer Figur. Besucher: Edelmann aufrecht (einer von zwölf ist trotzdem ein Trottel im Purpur), ab 60 gebeugt, einfache Stände meist trottelig, Händler und Bürger manchmal aufrecht.
// Der Wurf kommt aus der Kennung (gleich bei jedem Start), bis GS1/GS2 echte Talente liefern. Gladiatoren und Arbeiter: ab 55 gebeugt, Talent unter 40 trottelig, Diszipliniert/Mutig mit Talent ab 70 aufrecht.
// GS2: Besuchertypen tragen ihre Haltung (g.gsH, aus dem Talent), Personen können sie vorgeben (g.figHaltung 0–3, nicht g.haltung: das ist bei Stadtleuten die politische Haltung; z. B. aus stadtfigur.js haltung); Stadtleute haben g.potential 0
// (Kämpfe rechnen unverändert), dort zählt ihr Talent statt potential, sonst stünde jeder Bürger als Trottel auf der Karte.
function haltung(g,ohneGs2){if(!g)return 0;var z=wurf(g.id||g.name||''),alt=g.age|0,st=g.zuschauer?g.stand:'';
 if(!ohneGs2&&!GS2_AUS){if(g.gsH>=0&&g.gsH<=3)return g.gsH|0;if(g.figHaltung>=0&&g.figHaltung<=3)return g.figHaltung|0}
 if(g.zuschauer){if(st==='Noble')return z<8?3:1;if(alt>=60)return 2;if(EINFACH[st])return z<EINFACH[st]?3:0;if(st==='Merchant'||st==='Citizen')return z<35?1:0;return 0}
 var T=g.traits||[],p=!ohneGs2&&!GS2_AUS&&g.stadtperson&&Number.isFinite(g.talent)?g.talent:Number.isFinite(g.potential)?g.potential:62;if(alt>=55)return 2;if(p<40)return 3;return p>=70&&(T.indexOf('Diszipliniert')>=0||T.indexOf('Mutig')>=0)?1:0}
// PV0 (BEWEGUNG_FAHRPLAN.md): Varianten der Profilbilder auch auf der Karte. Nur Stadtleute und Besucher; Kleid-, Hut- und Akzentfarbe aus portraitbild.js karteVon (dieselbe Wahl
// wie Nahaufnahme und Minibild, je Person gemerkt). Ohne Variante, mit ?pv=0 bzw. w.pv=0 oder ohne portraitbild.js bleibt alles Byte für Byte wie vorher.
var PV_AUS=!!(G.location&&/[?&]pv=0/.test(G.location.search||''));
function pvKarte(g,w){if(PV_AUS||w&&w.pv===0||!g||!(g.zuschauer||g.stadtperson))return null;var P=G.AT3PORTRAIT;
 if(!P&&typeof importScripts==='function'){try{importScripts('portraitbild.js?v='+((G.location&&(G.location.search||'').match(/[?&]v=([^&]*)/)||[])[1]||''))}catch(x){}P=G.AT3PORTRAIT}
 var kv=null;try{kv=P&&P.karteVon&&P.karteVon(g,g.zuschauer?{besucher:STAND[standNr(g)].name}:g.pb)}catch(x){}return kv?{g:P.karteG(g,kv),kv:kv,P:P}:null}
function haltungVon(w,e){var h=e.haltung!=null?e.haltung:w.haltung!=null?w.haltung:haltung(e.g,!gs2An(w));return h>=0&&h<=3?h|0:0}
// Anschlüsse von 1.0 nur für einen Aufruf setzen, danach genau wie vorher
function mitHaltung(M,H,pose,f){var alt=[M.gait,M.fallFx,M.figureDecor],sitz=pose==='ausruhen',K={};
 M.gait={arms:function(R,a,w,roots,schild){var y=H.sch;roots.l.y+=y;roots.r.y+=y;
   if(sitz){R.main.x=roots.r.x+(K.voll?8:5);R.main.y=K.voll?-39:-27;R.off.x=roots.l.x+(K.voll?13:9);R.off.y=K.voll?-38:-26;R.angle=-1.35;return}
   R.main.y+=y;R.off.y+=y;if(H===NULLH||pose==='arbeiten')return;
   var v=Math.max(0,a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/Math.max(.3,a.renderScale||1),m=Math.min(1,v/32),run=Math.max(0,Math.min(1,(v-35)/65)),vw=a.gaitForward!=null?a.gaitForward:1,links=w.hand==='l',
    hand=function(r,o){var s=Math.sin((a.phase||0)+o)*m*vw*H.sw,ob=-.12+H.vor-s*(.32+run*.28),un=ob+(.38+run*.92)*H.knick;return{x:r.x+14*Math.sin(ob)+14*Math.sin(un),y:r.y+14*Math.cos(ob)+14*Math.cos(un)}};
   if(w.id==='fist')Object.assign(R.main,hand(links?roots.l:roots.r,0));if(!schild&&!w.twoHand)Object.assign(R.off,hand(links?roots.r:roots.l,Math.PI*(1-H.gleich)))}};
 M.fallFx={on:true,pose:function(){K.voll=true;var hoch=0;return{T:null,S:true,hold:true,sh:0,hands:function(){return null},hx:H.hx+(sitz?2:0),hy:H.hy+(sitz?2:0),
   lift:function(v){return hoch=sitz?24.5:v+H.lift},tilt:function(v){return sitz?0:v},lean:function(v){return v+H.lean*(sitz?.5:1)+(sitz?1:0)},
   leg:function(s,hip,foot,knee,ft){var r=s==='r';if(sitz){foot.x=hip.x+(r?16:20);foot.y=-hoch;ft=0}else if(H.fuss&&pose!=='arbeiten'){foot.x+=r?H.fuss:-H.fuss*.8;ft-=.1}else return ft;
    var dx=foot.x-hip.x,dy=foot.y-hip.y,d=Math.max(.01,Math.min(31.9,Math.hypot(dx,dy))),a=Math.atan2(dy,dx)-Math.acos(d/32);knee.x=hip.x+Math.cos(a)*16;knee.y=hip.y+Math.sin(a)*16;return ft}}}};
 M.figureDecor=function(a,o){if(alt[2])alt[2].apply(this,arguments);if(o.layer==='back'){var t=o.ctx.getTransform(),h=o.head;K.kopf={x:t.a*(h.x+.5)+t.c*h.y+t.e,y:t.b*h.x+t.d*h.y+t.f,u:Math.abs(t.d),b:Math.abs(t.a)};return}
  if(o.layer==='front'&&H.id==='trottelig'&&!o.back&&!o.armored&&!a.g.body.head.missing){var x=o.head.x,y=o.head.y;o.rect(x-2,y+7,6,4,'#352b27');o.rect(x-1,y+7,3,1,'#f8e8c7');o.rect(x,y+10,3,1,'#b5655a')}};      // Mund steht offen, zwei Zähne halten die Stellung
 K.ende=function(){M.gait=alt[0];M.fallFx=alt[1];M.figureDecor=alt[2];if(alt[0]===undefined)delete M.gait;if(alt[1]===undefined)delete M.fallFx;if(alt[2]===undefined)delete M.figureDecor};return K}
function zwischen(W,H){var z=zwischen.z||(zwischen.z={}),k=W+'x'+H;return z[k]||(z[k]=new G.OffscreenCanvas(W,H).getContext('2d',{willReadFrequently:true}))}
function leeren(c,W,H){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H)}
// Kopf aus einem zweiten Bild (Hinterkopf) oder gespiegelt einsetzen; K Kopfmitte und Maß in Bildpunkten, v Blickrichtung auf dem Bildschirm (−1/1)
function kopfDrehen(c,q,K,spiegel,v,W,H){var x0=Math.round(K.x-9*K.b),y0=Math.max(0,Math.round(K.y-KOPFH*K.u)),w=Math.round(18*K.b),h=Math.round(K.y+10.5*K.u)-y0,z=zwischen(W,H+1),dx=Math.round(v*1.5*K.b);
 if(w<1||h<1)return;leeren(z,W,H+1);if(spiegel){z.setTransform(-1,0,0,1,2*x0+w,0);z.drawImage(q,x0,y0,w,h,x0,y0,w,h);z.setTransform(1,0,0,1,0,0)}else z.drawImage(q,x0,y0,w,h,x0,y0,w,h);
 c.setTransform(1,0,0,1,0,0);c.clearRect(x0,y0,w,h);c.imageSmoothingEnabled=false;c.drawImage(z.canvas,x0,y0,w,h,x0+dx,y0,w,h)}
// Blick: Bild 0 = Kopf links, 1 = Kopf rechts (Sicht der Figur). Nach rechts unterwegs liegt links im Bild hinten; nach links unterwegs umgekehrt.
function blickHinten(dir,f){return dir?f===1:f===0}
// Einfache Figur (Karte): Zeilen über der Hüfte nach Vorlage verschieben, Kopf extra vor und hoch/tief
function einfachNeigen(c,H,g,dir,pose,kopf,hinten){var u=(g.height||180)/180,s=dir?-1:1,tief=pose==='ausruhen'?15*u:0,hy=Math.round(NAY-28*u+tief),ky=Math.round(NAY-50*u+tief),top=Math.max(0,Math.round(NAY-69*u+tief)),kx=Math.round(NAX-(dir?8:7)*u),kw=Math.round(15*u),
  z=zwischen(NW,NH),lean=H.lean*(pose==='ausruhen'?.5:1)*u*s,extra=pose==='arbeiten'?0:1;leeren(z,NW,NH);z.drawImage(c.canvas,0,0);leeren(c,NW,NH);c.imageSmoothingEnabled=false;
 if(extra)z.clearRect(kx,top,kw,ky-top);for(var y=0;y<NH;y++){var q=y>=hy?0:Math.min(1.2,(hy-y)/(22*u));c.drawImage(z.canvas,0,y,NW,1,Math.round(lean*q),y,NW,1)}
 if(!extra)return;var hx=Math.round(lean+(H.hx+(pose==='ausruhen'?2:0))*u*s),dy=Math.round((H.hy+(pose==='ausruhen'?2:0))*u);
 if(dy<0){c.fillStyle=g.appearance.shade||g.appearance.skin;c.fillRect(Math.round(NAX+hx-3*u),ky+dy-1,Math.round(6*u),2-dy)}      // Hals
 if(pose==='umschauen'){hx+=Math.round((hinten?s:-s)*2*u);if(!hinten){c.setTransform(-1,0,0,1,2*(kx+hx)+kw,0);c.drawImage(kopf,kx,top,kw,ky-top,kx+hx,top+dy,kw,ky-top);c.setTransform(1,0,0,1,0,0);return}}      // Kopf gedreht
 c.drawImage(kopf,kx,top,kw,ky-top,kx+hx,top+dy,kw,ky-top)}
// Ein Kartenbild (groß, 48 × 84) mit Haltung; umschauen und ausruhen gibt es nur hier
function maleEinfach(M,c,g,dir,pose,f,H){H=H||NULLH;var grund=pose==='umschauen'?'stehen':pose,K=mitHaltung(M,H,pose,f),kopf=null,hinten=pose==='umschauen'&&blickHinten(dir,f),a=akteur(g,dir,grund,f);if(pose==='ausruhen')a.state='bandage';
 try{M.renderSimpleFigure(c,a);c.setTransform(1,0,0,1,0,0);var q=zwischen(NW,NH+2);leeren(q,NW,NH+2);
  if(hinten){a=akteur(g,dir,grund,f);a.a=dir?Math.PI+.6:-.6;M.renderSimpleFigure(q,a);q.setTransform(1,0,0,1,0,0)}else q.drawImage(c.canvas,0,0);kopf=q.canvas;
 }finally{K.ende()}
 if(H!==NULLH||pose==='umschauen'||pose==='ausruhen')einfachNeigen(c,H,g,dir,pose,kopf,hinten)}
// Ein Nahbild (volle 1.0-Figur) mit Haltung; m Maß der Stufe
function maleVoll(M,c,g,dir,pose,f,H,m){H=H||NULLH;var grund=pose==='umschauen'||pose==='ausruhen'?'stehen':pose,K=mitHaltung(M,H,pose,f),SC=m.sc;
 try{c.save();if(pose==='ausruhen'){c.setTransform(1,0,0,1,0,0);c.beginPath();c.rect(0,0,m.rw,Math.round((FY+2.5)*SC));c.clip()}c.setTransform(SC,0,0,SC,0,0);M.renderLudusActors(c,[nahAkteur(g,dir,grund,f)]);c.restore();
  if(pose==='umschauen'&&K.kopf){var q=zwischen(m.rw,m.rh),k=K.kopf,hi=blickHinten(dir,f);leeren(q,m.rw,m.rh);
   if(hi){var a=nahAkteur(g,dir,grund,f);a.a=dir?Math.PI+.6:-.6;q.setTransform(SC,0,0,SC,0,0);M.renderLudusActors(q,[a]);q.setTransform(1,0,0,1,0,0)}else q.drawImage(c.canvas,0,0);
   kopfDrehen(c,q.canvas,k,!hi,(dir?-1:1)*(hi?1:-1),m.rw,m.rh)}
 }finally{K.ende()}}
// Auftrag {gs:[{pid, g}] oder btypen:[Typ 0–59], bseed (AR2b Zuschauer, pid = Typ), ohneArbeit, vh (AR2c1: dazu vorn/hinten, blaetter[i].vh {w,h,p64}), lasten:true|false, palette:'A'} → {fw,fh,ax,ay,posen,n,blaetter:[{pid,w,h,p64,dy(Int8, je Bild und Richtung),ms}],lasten:{w,h,p64}|null,ms}
// AR2b/Z4b: Auftrag btypen → gs (pid = Typ); die 60 Typen werden einmal je Seed gebaut (für Karte und Nahblätter gemeinsam)
function btypenGs(M,w){var an=gs2An(w),T=karte.bt&&karte.bt.seed===(w.bseed>>>0)&&karte.bt.gs2===an?karte.bt.g:null;if(!T){T=besucher(M,w.bseed>>>0,an);karte.bt={seed:w.bseed>>>0,gs2:an,g:T}}      // GS2: eigene Typen je Schalter
 return w.btypen.filter(function(i){return i>=0&&i<TYPEN}).map(function(i){return{pid:i,g:w.nah?(T[i].nahG||(T[i].nahG=Object.assign({},T[i],{enemyGear:{},nahG:null}))):T[i]}})}
function karte(M,S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');if(!M.renderSimpleFigure)throw new Error('renderSimpleFigure fehlt (arena.js)');
 var t0=G.performance.now(),rng=M.s.rng,nah={},palName=w.palette||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},aus=[],L=null,an=bw1An(w),PL=posenliste(an,false),KN=PL.spalten,      // BW1: 16 statt 13 Spalten
  c=new G.OffscreenCanvas(NW,NH).getContext('2d',{willReadFrequently:true}),k=new G.OffscreenCanvas(PW,PH).getContext('2d',{willReadFrequently:true});
 try{if(w.btypen)w.gs=btypenGs(M,w);      // AR2b: Zuschauer = die 60 Besuchertypen (einmal je Seed gebaut)
  (w.gs||[]).forEach(function(e){var t=G.performance.now(),g=e.g,W=PW*KN,H=PH*2,p64=new Uint8Array(W*H).fill(255),dy=new Int8Array(KN*2),axt=null,hal=an?haltungVon(w,e):0;
   if(!g.appearance)try{M.ensureIdentity&&M.ensureIdentity(g)}catch(x){}
   if(w.tuch&&g.stadtperson&&g.tuch&&g.appearance)g.appearance=Object.assign({},g.appearance,{cloth:g.tuch});      // LW6: Stadtbewohner in der Kleidfarbe ihres Stands (wie das Profil, kampfkern.js leuteFigur), nur mit w.tuch
   var pv=pvKarte(g,w);if(pv)g=pv.g;      // PV0
   for(var dir=0;dir<2;dir++)PL.forEach(function(p){if(w.ohneArbeit&&p.id==='arbeiten')return;for(var f=0;f<p.n;f++){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,NW,NH);var ga=g;if(p.id==='arbeiten'){if(!axt)axt=mitAxt(M,g);ga=axt}      // AR2b: ohneArbeit (Zuschauer arbeiten nicht, Bilder bleiben leer)
    try{if(hal||p.id==='umschauen'||p.id==='ausruhen')maleEinfach(M,c,ga,dir,p.id,f,HALTUNG[hal]);else M.renderSimpleFigure(c,akteur(ga,dir,p.id,f))}catch(x){if(!karte.warn){karte.warn=1;console.warn('einfache Figur',x)}}
    if(pv&&pv.kv.akzent)try{pv.P.akzent(c,NW,NH,g.appearance.cloth,pv.kv.akzent,(g.height||180)/180)}catch(x){}      // PV0: Gürtel in der Akzentfarbe
    var tp=oben(c);dy[dir*KN+p.ab+f]=tp>=NH?0:Math.round((tp-REF)*PH/NH);kleinP64(k,c,pal,nah,W,(p.ab+f)*PW,dir*PH,p64)}});
   var vh=w.vh?vornHinten(g,e.pid|0,k,pal,nah):null;      // AR2c1: von vorn und hinten (First Person)
   aus.push({pid:e.pid,w:W,h:H,p64:p64,dy:dy,haltung:hal,vh:vh,ms:G.performance.now()-t})})
  if(w.lasten){var LW=PW*WAREN.length,LH=PH*2,lp=new Uint8Array(LW*LH).fill(255);
   for(var dir=0;dir<2;dir++)WAREN.forEach(function(wa,i){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,NW,NH);lastWare(c,wa,NAX,REF+9,dir);kleinP64(k,c,pal,nah,LW,i*PW,dir*PH,lp)});
   L={w:LW,h:LH,p64:lp,waren:WAREN}}}finally{M.s.rng=rng}
 return {fw:PW,fh:PH,ax:PAX,ay:PAY,vhN:VH,posen:PL.map(function(p){return {id:p.id,ab:p.ab,n:p.n}}),n:KN,palette:palName,blaetter:aus,lasten:L,ms:G.performance.now()-t0}}
// ── F1c Nahansicht (Thomas 18.11.2026): beim Heranzoomen auf 2× die volle Figur von 1.0 wie in 2.0 (welt-raster.js spriteOf: M.renderLudusActors, 56 × 72 je Pose,
// gezeigt mit 0,8 = KW .40 × Zoom 2). Hier einmal auf 45 × 58 verkleinert und auf AT3-64 umgerechnet (Thomas: AT3-64), Posen wie auf der Karte (Gehen 8, Stehen 1,
// Arbeiten 4 mit Axt, Lasten je Ware darüber). Ein Blatt-Bildpunkt = ein Bildschirmpunkt bei 2×. Kern: Kampfkern; Auftrag klein halten (nur Figuren im Bild).
// Z4a Detailstufe 4× (Thomas 21.11.2026): Auftrag stufe:4 zeichnet dieselbe Figur doppelt so fein (1.0 zeichnet mit Pfaden, also echte Details statt größerer Punkte):
// gerendert auf 112 × 144 (Maßstab 2), verkleinert auf 90 × 115 = 1,6 (ein Blatt-Bildpunkt = ein Bildschirmpunkt bei 4×). Stufe 2 bleibt Byte für Byte wie F1c.
var FW=56,FH=72,FX=28,FY=62,NK=.8,QW=Math.round(FW*NK),QH=Math.round(FH*NK),QAX=Math.round(FX*NK),QAY=Math.round(FY*NK),LK=(PH/NH*2)/NK,REFN=16;
function nahMass(stufe){var sc=stufe===4?2:1,k=NK*sc;return {sc:sc,k:k,rw:FW*sc,rh:FH*sc,qw:Math.round(FW*k),qh:Math.round(FH*k),ax:Math.round(FX*k),ay:Math.round(FY*k)}}
var NDX=0,NDY=0,KOPFH=15;      // NF2 (w.direkt): Fußpunkt auf ganze Bildpunkte, sonst 0; KOPFH: Höhe des gedrehten Kopfs (22 mit Haarkamm), sonst 15
function nahAkteur(g,dir,pose,f){var a={g:g,team:0,ammo:0,energy:100,index:0,baseX:0,baseY:0,x:FX+NDX,y:FY+NDY,a:dir?Math.PI:0,state:'idle',moveSpeed:0,phase:0};
 if(pose==='gehen'){a.state='move';a.moveSpeed=40;a.phase=f/WALK*TAU}
 else if(pose==='arbeiten'){a.state='attack';a.swingKind='overhead';a.swingMax=.44;a.swing=.44*(1-f/4)+.01}
 return a}
function kleinQ(k,c,pal,nah,W,ox,oy,ziel,m){k.clearRect(0,0,m.qw,m.qh);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='high';k.drawImage(c.canvas,0,0,m.rw,m.rh,0,0,m.qw,m.qh);
 var d=k.getImageData(0,0,m.qw,m.qh).data;for(var y=0;y<m.qh;y++)for(var x=0;x<m.qw;x++){var i=(y*m.qw+x)*4;if(d[i+3]<=96)continue;
  var key=(d[i]<<16)|(d[i+1]<<8)|d[i+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[i],d[i+1],d[i+2]);ziel[(oy+y)*W+ox+x]=n}}
function obenF(c,m){var d=c.getImageData(0,0,m.rw,m.rh).data;for(var y=0;y<m.rh;y++)for(var i=0;i<m.rw;i++)if(d[(y*m.rw+i)*4+3]>96)return y;return m.rh}
// Auftrag {gs:[{pid, g}] oder btypen:[Typ 0–59], bseed, ohneArbeit (Z4b Zuschauer), lasten:true|false, palette:'A', stufe:2|4} → {nah:true,stufe,fw,fh,ax,ay,posen,n,blaetter:[{pid,w,h,p64,dy}],lasten:{w,h,p64}|null,ms}
function nahKarte(M,S64,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');if(!M.renderLudusActors)throw new Error('renderLudusActors fehlt (1.0)');
 var t0=G.performance.now(),rng=M.s.rng,nah={},palName=w.palette||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},aus=[],L=null,stufe=w.stufe===4?4:2,m=nahMass(stufe),SC=m.sc,an=bw1An(w),PL=posenliste(an,!!w.ohneArbeit),KN=PL.spalten,
  direkt=w.direkt?(m.sc=SC=m.k,m.rw=m.qw,m.rh=m.qh,NDX=m.ax/m.k-FX,NDY=m.ay/m.k-FY,KOPFH=22,1):0,      // NF2 (Orontes): gleich in Endgröße zeichnen wie 1.0 drawActor, ohne Verkleinern; ohne w.direkt alles wie vorher
  c=new G.OffscreenCanvas(m.rw,m.rh).getContext('2d',{willReadFrequently:true}),k=new G.OffscreenCanvas(m.qw,m.qh).getContext('2d',{willReadFrequently:true});
 try{if(w.btypen){w.nah=true;w.gs=btypenGs(M,w)}      // Z4b: Zuschauer (Besuchertypen) ohne Waffen und Rüstung, ohne Arbeit (ohneArbeit), ohne Lasten
  var SP=w.ohneArbeit&&!an?KPOSEN[2].ab:KN;      // Z4b: ohne Arbeit nur Gehen und Stehen im Blatt (9 statt 13 Spalten, spart Speicher); BW1: dazu Umschauen und Ausruhen gleich dahinter (12 statt 16), Lage steht in posen
  (w.gs||[]).forEach(function(e){var t=G.performance.now(),g=e.g,W=m.qw*SP,H=m.qh*2,p64=new Uint8Array(W*H).fill(255),dy=new Int8Array(KN*2),axt=null,hal=an?haltungVon(w,e):0;
   if(!g.appearance)try{M.ensureIdentity&&M.ensureIdentity(g)}catch(x){}
   if(w.tuch&&g.stadtperson&&g.tuch&&g.appearance)g.appearance=Object.assign({},g.appearance,{cloth:g.tuch});      // LW6: Stadtbewohner in der Kleidfarbe ihres Stands (wie das Profil, kampfkern.js leuteFigur), nur mit w.tuch
   var pv=pvKarte(g,w);if(pv)g=pv.g;      // PV0: Kleid und Hut (Akzent nur auf der kleinen Karte)
   for(var dir=0;dir<2;dir++)PL.forEach(function(p){if(w.ohneArbeit&&p.id==='arbeiten')return;for(var f=0;f<p.n;f++){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,m.rw,m.rh);c.setTransform(SC,0,0,SC,0,0);var ga=g;if(p.id==='arbeiten'){if(!axt)axt=mitAxt(M,g);ga=axt}
    try{if(hal||p.id==='umschauen'||p.id==='ausruhen')maleVoll(M,c,ga,dir,p.id,f,HALTUNG[hal],m);else M.renderLudusActors(c,[nahAkteur(ga,dir,p.id,f)])}catch(x){if(!nahKarte.warn){nahKarte.warn=1;console.warn('volle Figur',x)}}
    c.setTransform(1,0,0,1,0,0);var tp=obenF(c,m);dy[dir*KN+p.ab+f]=tp>=m.rh?0:Math.round((tp/SC-REFN)*m.k);kleinQ(k,c,pal,nah,W,(p.ab+f)*m.qw,dir*m.qh,p64,m)}});
   aus.push({pid:e.pid,w:W,h:H,p64:p64,dy:dy,haltung:hal,ms:G.performance.now()-t})});
  // Lasten in der Größe der Karte (×2 bzw. ×4), Schulter auf der Bezugslinie REFN der großen Figur; dy schiebt sie je Bild mit dem Kopf
  if(w.lasten){var LW=m.qw*WAREN.length,LH=m.qh*2,lp=new Uint8Array(LW*LH).fill(255);
   for(var dir=0;dir<2;dir++)WAREN.forEach(function(wa,i){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,m.rw,m.rh);c.setTransform(LK*SC,0,0,LK*SC,(FX-NAX*LK)*SC,(REFN-REF*LK)*SC);lastWare(c,wa,NAX,REF+9,dir);
    c.setTransform(1,0,0,1,0,0);kleinQ(k,c,pal,nah,LW,i*m.qw,dir*m.qh,lp,m)});
   L={w:LW,h:LH,p64:lp,waren:WAREN}}}finally{M.s.rng=rng;NDX=NDY=0;KOPFH=15}
 return {nah:true,stufe:stufe,fw:m.qw,fh:m.qh,ax:m.ax,ay:m.ay,posen:PL.map(function(p){return {id:p.id,ab:p.ab,n:p.n}}),n:KN,spalten:SP,palette:palName,blaetter:aus,lasten:L,ms:G.performance.now()-t0}}
var FB={NW:NW,NH:NH,PW:PW,PH:PH,PAX:PAX,PAY:PAY,POSEN:POSEN,N:N,STAND:STAND,TYPEN:TYPEN,figuren:figuren,besucher:besucher,karte:karte,nahKarte:nahKarte,KPOSEN:KPOSEN,KN:KN,WAREN:WAREN,QW:QW,QH:QH,VH:VH,vornHinten:vornHinten,
 // BW1
 HALTUNG:HALTUNG.map(function(h){return h||NULLH}),haltung:haltung,posenliste:posenliste,EINFACH:EINFACH,
 // GS2
 GS2_MITTEL:GS2_MITTEL,gs2Typen:gs2Typen,gs2An:gs2An,standNr:standNr};
// N12i1c1 (Thomas 01.12.2026): Sitzbilder (sitzbild.js) bauen auf derselben Figur auf: Innenteile nur lesend freigeben, hier nichts geändert
FB.intern={NAX:NAX,NAY:NAY,REF:REF,FX:FX,FY:FY,akteur:akteur,nahAkteur:nahAkteur,nahMass:nahMass,kleinP64:kleinP64,kleinQ:kleinQ,btypenGs:btypenGs,vhBild:vhBild,vhStil:vhStil,VH_DUNKEL:VH_DUNKEL};
if(typeof module!=='undefined'&&module.exports)module.exports=FB;else G.AT3Figurbild=FB;
})(typeof self!=='undefined'?self:globalThis);
