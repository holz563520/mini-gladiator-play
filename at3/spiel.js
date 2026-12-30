// WAS DIE DATEI TUT: Eigener Einstieg von Arena Theory 3.0 (Schritt G1). Englische Sprachdatei, Objektkartei, nur übernommene Objekte
// laden (AT3_64.ladeUebernommene, Regel 3), kleiner Probeboden mit Ersatzbildern für alles noch nicht Übernommene (Regel 20: Ersatzbild statt Lücke),
// Antippen zeigt die Objektkarte. Messstellen und Budgetliste (AT3_PLAN 11.1). Lädt nichts außerhalb von at3/, liest und schreibt keine Spielstände.
// Kerne: G1 hat noch keine Spielwelt; alles hier ist Laden und ein einziges Zeichnen auf dem Hauptkern (Welt-Hintergrundkern kommt mit G2).
// V1: Knopf „Voice“. Erst beim Einschalten wird at3/stimme.js geladen, die den vorhandenen englischen Sprachgenerator im Hintergrundkern startet
// (../sprech-worker-en.js, ../stimme-en.js, ../stimme-en-lex.js: die einzigen Dateien außerhalb von at3/, eine Quelle mit dem Voice Lab). Ein/Aus wird nicht gespeichert (Spielstände ab G3).
// G2: Uhr-Leiste (Pause, 1×, 2×, 3×). Nach dem ersten Bild wird kernstart.js geladen; die Welt rechnet im Weltkern (weltkern.js) und in den Helferkernen (helfer.js),
// der Hauptkern schickt nur Befehle und zeigt die Uhr. Fällt ein Kern aus oder gibt es keine Hintergrundkerne, hält das Spiel mit Meldung an.
// G4a: Kartenansicht (weltkarte.js): startet mit dem Kern, schickt weltdichte/weltseed (neue Welt) bzw. übernimmt die Welt aus dem Spielstand; Kameraort im Spielstand.
// G3: Startbild mit drei Spielständen (spielstand.js). Der Kern startet erst nach der Wahl, mit Seed und Zustand aus dem Spielstand; automatisch gespeichert,
// Knopf „Save & quit“. Ein/Aus der Stimme steht im Spielstand. ?nosave = ohne Spielstand (Seed 1).
// G4c: Neue Welt (oder Spielstand ohne Kameraort): Startplatz-Wahl (startwahl.js, erst dann geladen); die Uhr steht so lange, danach Kamera an den Platz,
// Platz im Spielstand (spiel.start) und sofort gespeichert. Continue startet am gespeicherten Kameraort. ?nosave startet wie bisher am ersten Dorf.
// FP1: Knopf „First person“ in der Karte. Erst beim ersten Antippen werden fp.js, fpwelt.js und fpspiel.js geladen; der Gladiator steht dort, wo die Karte hinschaut,
// Antippen zeigt und spricht die Objektkarte, „Map“ führt zurück, die Karte steht dann beim Gladiator. Den Ausschnitt baut der Bildkern (fpausschnitt.js).
// G5b: Knopf „Build“ (wie 2.0 welt-bau.js): Art wählen (Storage, Workshop, Lodging, Demolish), mit einem Finger ein Rechteck ziehen, die Vorschau fragt den Weltkern
// (bauPruefen, ändert nichts), loslassen schickt bauBoden/bauEntfernen. Bis eine Art gewählt ist, lässt sich die Karte frei verschieben. Gebäude antippen zeigt Teil,
// Art und Bauzustand und schaltet in 1× das Dach auf/zu. Die Werkzeugleiste mit Wänden, Türen und Dach kommt mit G5c.
(function(){
'use strict';
var V='27e4052b', T_SKRIPT=performance.now(), S=window.AT3_64;
if(/[?&]lasttest\b/.test(location.search)&&!/[?&]nosave\b/.test(location.search)){location.replace(location.pathname+location.search+'&nosave'+location.hash);return}   // N12e0a: Lasttest nur ohne Spielstand
if(/[?&]mess=1\b/.test(location.search)){(function(){var s=document.createElement('script');s.src='messfeld.js?v='+V;document.head.appendChild(s)})()}   // N7a2b3: Messfeld der Weltkarte nur mit ?mess=1 (messfeld.js)
var $=function(id){return document.getElementById(id)};
var basis=location.pathname.replace(/[^/]*$/,'');
var SPS=!/[?&]schnell=0(?![0-9])/.test(location.search), KATW={};      // Spielstart schneller, siehe unten; KATW = Objekte, die vor dem Katalog gewünscht wurden
var TXT={}, OBJTXT={}, kartei=null, B=null, BUDGETS=null, geladen={objekte:{},abgelehnt:[]};
var mess={skriptMs:T_SKRIPT, datenMs:null, objekteMs:null, erstesBildMs:null, download:null, dateien:0, fremd:[], bilder:0, p95:null, p99:null,
 langMs:null, langGemeldet:false, speicher:null, kerne:navigator.hardwareConcurrency||null, geschrieben:0, fertig:false, stimmDateien:0};

function t(k,w){var s=TXT[k];if(s==null)s=k;if(w)for(var n in w)s=s.replace('{'+n+'}',w[n]);return s}
// Ladehinweis auf der noch leeren Karte (Rückmeldung Thomas 30.11.2026: vorher bis zu 20 s nur schwarz); höchstens alle 100 ms neu gemalt.
var LH_T=0;function ladeHinweis(n,g){var jetzt=performance.now();if(n<g&&jetzt-LH_T<100)return;LH_T=jetzt;var cv=document.getElementById('weltCv');if(!cv||!cv.offsetWidth)cv=document.getElementById('boden');if(!cv||window.AT3SPIEL_BEREIT)return;
 var c=cv.getContext('2d'),w=cv.width,h=cv.height;c.fillStyle='#0d0b0a';c.fillRect(0,0,w,h);c.fillStyle='#d8c39a';c.textAlign='center';c.font=Math.max(10,Math.round(w/26))+'px "AT3 Text", monospace';
 c.fillText(n<g?'Hauling the empire in, cart by cart …':'Unpacking. Mind the splinters …',w/2,h/2-w/30);c.fillText(n+' / '+g,w/2,h/2+w/22);
 c.fillStyle='#3a2c22';c.fillRect(w*0.2,h/2+w/14,w*0.6,6);c.fillStyle='#b8892f';c.fillRect(w*0.2,h/2+w/14,w*0.6*(g?n/g:0),6)}
function holeJson(u){return fetch(u+(u.indexOf('?')<0?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}

// ── Spielstände aus 1.0/2.0 schützen: Momentaufnahme der Schlüssel, am Ende vergleichen (G1 schreibt nichts) ──
function speicherBild(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o['l:'+k]=localStorage.getItem(k)}}catch(e){}
 try{for(var j=0;j<sessionStorage.length;j++){var q=sessionStorage.key(j);o['s:'+q]=sessionStorage.getItem(q)}}catch(e){}return o}
var SPEICHER_VOR=speicherBild();

// ── Längste Aufgabe auf dem Hauptkern (wo der Browser es meldet) ──
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){mess.langMs=Math.max(mess.langMs||0,e.duration)})}).observe({type:'longtask',buffered:true});mess.langGemeldet=true}catch(e){}

// ── Probeboden: 6 × 6 Felder, Feld 64 × 32 (AT3-64). Fest, nur zum Ansehen. ──
var N=6, FW=64, FH=32, OX=192, OY=40;
var BODEN=function(x,y){return x===3?'boden-weg':'boden-gras'};
var STELLEN=[['wand-stein',0,0],['wand-stein',1,0],['wand-stein',2,0],['wand-tor',3,0],['wand-stein',4,0],['wand-stein',5,0],
 ['lager-platz',1,1],['ware-stamm',2,2],['busch-gruen',4,2],['baum-eiche-skizze',1,3],['figur-arbeiter',3,3],['blume-wiese',0,4],['baum-tanne',5,4],['karren-ochse',3,5]];
var ERSATZ=['#7f7870','#5c5650','#3e3934'];   // Palette A, Graureihe
var gezeichnet=[];   // für Antippen: {id, ersatz, x, y, w, h}

function feldPos(x,y){return{sx:OX+(x-y)*FW/2, sy:OY+(x+y)*FH/2}}
function raute(c,sx,sy,f){c.fillStyle=f;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+FW/2,sy+FH/2);c.lineTo(sx,sy+FH);c.lineTo(sx-FW/2,sy+FH/2);c.closePath();c.fill()}
function bildVon(id){var o=geladen.objekte[id];if(!o)return null;var c=S.zuCanvas(o.bild,S.PALETTE);if(!c._gezaehlt){c._gezaehlt=1;mess.bilder+=c.width*c.height*4}return{o:o,c:c}}

function zeichnen(){
 var cv=$('boden'),c=cv.getContext('2d');c.imageSmoothingEnabled=false;mess.bilder+=cv.width*cv.height*4;
 c.fillStyle='#0e0c0b';c.fillRect(0,0,cv.width,cv.height);gezeichnet=[];
 for(var y=0;y<N;y++)for(var x=0;x<N;x++){var p=feldPos(x,y),id=BODEN(x,y),b=bildVon(id);
  if(b)c.drawImage(b.c,p.sx-b.o.bild.ax,p.sy+FH/2-b.o.bild.ay);else raute(c,p.sx,p.sy,ERSATZ[(x+y)%2]);
  gezeichnet.push({id:id,ersatz:!b,boden:true,x:p.sx-FW/2,y:p.sy,w:FW,h:FH})}
 STELLEN.slice().sort(function(a,b){return(a[1]+a[2])-(b[1]+b[2])}).forEach(function(s){var p=feldPos(s[1],s[2]),ax=p.sx,ay=p.sy+FH/2,b=bildVon(s[0]);
  if(b){var bx=ax-b.o.bild.ax,by=ay-b.o.bild.ay;c.drawImage(b.c,bx,by);gezeichnet.push({id:s[0],x:bx,y:by,w:b.c.width,h:b.c.height});return}
  // Ersatzbild: grauer Block mit Fragezeichen, gleiche Stelle, damit nichts fehlt
  c.fillStyle=ERSATZ[1];c.fillRect(ax-8,ay-22,16,22);c.fillStyle=ERSATZ[0];c.fillRect(ax-8,ay-22,16,4);
  c.fillStyle=ERSATZ[2];c.fillRect(ax-1,ay-17,3,3);c.fillRect(ax+1,ay-14,2,3);c.fillRect(ax-1,ay-8,3,3);
  gezeichnet.push({id:s[0],ersatz:true,x:ax-8,y:ay-22,w:16,h:22})});
}

function karteZeigen(e){var cv=$('boden'),r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height,hit=null;
 for(var i=gezeichnet.length-1;i>=0;i--){var g=gezeichnet[i];if(x>=g.x&&x<g.x+g.w&&y>=g.y&&y<g.y+g.h){
  if(g.boden){var dx=Math.abs(x-(g.x+FW/2))/(FW/2),dy=Math.abs(y-(g.y+FH/2))/(FH/2);if(dx+dy>1)continue}hit=g;break}}
 var k=$('karte');if(!hit){k.textContent=t('spiel.tippen');window.AT3SPIEL.angetippt=null;return}
 objektKarte(hit.id,hit.ersatz)}
// Objektkarte zeigen und vorlesen (G1; seit G4b auch für Naturobjekte auf der Weltkarte)
function objektKarte(id,ersatz){var k=$('karte'),name=OBJTXT[id+'.name']||id,info=OBJTXT[id+'.info']||'';
 k.innerHTML=ersatz?'<b>'+esc(t('spiel.ersatzName'))+': '+esc(name)+'</b><br>'+esc(t('spiel.ersatzInfo')):'<b>'+esc(name)+'</b><br>'+esc(info);
 window.AT3SPIEL.angetippt=id;
 if(ersatz){sprich(t('spiel.ersatzName')+': '+name+'.'+(ersatzGesagt?'':' '+t('spiel.ersatzInfo')));ersatzGesagt=true}else sprich(name+'. '+info);fwKarte(id);showKarte(id);rennKarte(id);tsKarte(id);grubeKarte(id);halleKarte(id);badKarte(id)}      // N12i2a, N12k2c1, N12k1c, N12k5c
// ── N12k2c1 Hunderennen (rennen.js im Weltkern, Frage 'rennen'; rennhunde.js hier: Hunde auf der Karte, Rennhundkarte, Objektkarte des Dog Track). Erst geladen,
// wenn eine Rennbahn im Komplettbau steht. AT3SPIEL.rennFrage nur für Tests. Notausschalter ?n12k2c=0 ──
var N12K2C_AUS=/[?&]n12k2c=0/.test(location.search), RH_START=false;
function rennKarte(id){if(!N12K2C_AUS&&window.AT3RENNHUNDE)window.AT3RENNHUNDE.karte(id,$('karte').innerHTML)}
function rennStart(){if(N12K2C_AUS||RH_START||!KARTE)return;RH_START=true;skript('rennhunde.js','AT3RENNHUNDE').then(function(){window.AT3RENNHUNDE.start({kern:KERN,karte:KARTE,skript:skript,json:holeJson,esc:esc,sprich:sprich,anschluss:anschluss,V:V,
  el:function(){return $('karte')},angetippt:function(x){if(x!==undefined)window.AT3SPIEL.angetippt=x;return window.AT3SPIEL.angetippt}})}).catch(function(e){RH_START=false;console.warn('Rennhunde:',e)})}
window.AT3RENNSTART=rennStart;
// ── N12k3c2 Tierschau (tierschau.js: Gäste und Pfleger im Weltkern über parkgaeste.js, Frage 'tierschau'; hier Tiere auf der Karte, Tierkarte, Objektkarte von
// Menagerie und Beastrium, Rollen Pfleger/Gaffer). Erst geladen, wenn ein Bau im Komplettbau fertig ist. AT3SPIEL.tierschauFrage nur für Tests. Notausschalter ?n12k3c=0 ──
var N12K3C_AUS=/[?&]n12k3c=0/.test(location.search), TS_START=false;
function tsKarte(id){if(!N12K3C_AUS&&window.AT3TIERSCHAU&&window.AT3TIERSCHAU.karte)window.AT3TIERSCHAU.karte(id,$('karte').innerHTML)}
function tsBes(k,I){return !N12K3C_AUS&&k&&(k.sp===-5||k.sp===-15)&&window.AT3TIERSCHAU?window.AT3TIERSCHAU.besucher(k,I,t('person.namen').split('|')):I}
function tsStart(){if(N12K3C_AUS||TS_START||!KARTE)return;TS_START=true;skript('tierschau-plaetze.js','AT3TIERSCHAU_PLAETZE').then(function(){return skript('tierschau.js','AT3TIERSCHAU')}).then(function(){window.AT3TIERSCHAU.start({kern:KERN,karte:KARTE,esc:esc,sprich:sprich,
  el:function(){return $('karte')},angetippt:function(x){if(x!==undefined)window.AT3SPIEL.angetippt=x;return window.AT3SPIEL.angetippt},info:function(){if(fpAn)$('weltInfo').innerHTML=$('karte').innerHTML}})}).catch(function(e){TS_START=false;console.warn('Tierschau:',e)})}
// ── LW2b Nahverkehr rund um die Orte (nahverkehr.js, LEBEN_FAHRPLAN.md): Bauern, Hirten, Holzfäller … auf kurzen Wegen im Umland, nur mit „Traffic“. ?lw2b=0 aus ──
var NV_AUS=/[?&]lw2b=0/.test(location.search), NV_START=false;
function nvStart(){if(NV_AUS||NV_START||!KARTE||!KARTE.nahverkehr||!KERN||!KERN.leute)return;NV_START=true;skript('nahverkehr.js','AT3NAHVERKEHR').then(function(){window.AT3NAHVERKEHR.start({karte:KARTE,V:V,anschluss:anschluss,seed:function(){return WSEED},
  umland:function(d){d.frage=d.frage||'umland';return KERN.leute(d)},
  oeffnen:function(e){window.AT3SPIEL.angetippt='stadt:'+e.k+':'+e.nr;leuteOeffnen({k:e.k,ort:e.name,kette:[],person:{nr:e.nr}})}})}).catch(function(e){NV_START=false;console.warn('Nahverkehr:',e)})}
// ── LW6 Stadtbewohner beim Hineinzoomen (stadtleben.js, LEBEN_FAHRPLAN.md): Figuren im Ausschnitt nach Tagesablauf und Gassen, Antippen öffnet das Profil (stadtansicht.js). ?lw6=0 aus ──
var LW6_AUS=/[?&]lw6=0/.test(location.search), LW6_START=false;
function lwStart(){if(LW6_AUS||LW6_START||!KARTE||!KARTE.stadtleben||!KERN||!KERN.leute)return;LW6_START=true;skript('stadtleben.js','AT3STADTLEBEN').then(function(){window.AT3STADTLEBEN.start({karte:KARTE,V:V,anschluss:anschluss,seed:function(){return WSEED},
  leben:function(k,tag,von,bis){return KERN.leute({frage:'leben',k:k,tag:tag,von:von,bis:bis})},lebenWeg:function(k,tore){return KERN.leute(tore?{frage:'lebenWeg',k:k,tore:tore}:{frage:'lebenWeg',k:k})},
  person:function(k,nr){return KERN.leute({frage:'person',k:k,nr:nr}).then(function(a){return a&&a.person||null})},
  oeffnen:function(e){window.AT3SPIEL.angetippt='stadt:'+e.k+':'+e.nr;leuteOeffnen({k:e.k,ort:e.name,kette:[],person:{nr:e.nr}})}})}).catch(function(e){LW6_START=false;console.warn('Stadtleben:',e)})}
window.AT3TSSTART=tsStart;      // nur für Tests      // nur für Tests (Bahn im Hauptkern fertig gesetzt)
// ── N12i2a Shows im Theater (theatershow.js, Rechnung im Weltkern, Frage 'show'): Objektkarte „Theatre“ zeigt Stück, Ablauf, Ruf und die letzte Reaktion,
// solange sie offen ist (einmal je Sekunde neu). Nur Theater des Parks (Bilder theater-*). AT3SPIEL.showFrage nur für Tests. Notausschalter ?n12i2=0. ──
var N12I2_AUS=/[?&]n12i2=0/.test(location.search), SHOW_T=null;
function showKarte(id){if(N12I2_AUS||!/^theater-(vorn|hinten)(-i)?$/.test(id)||!KERN||!KERN.leute)return;var k=window.AT3SPIEL.komplett;if(!k||!k.bauten||!k.bauten.some(function(b){return b.id==='park-theatre'&&b.fertig}))return;
 var html=$('karte').innerHTML,erst=true;
 (function neu(){if(window.AT3SPIEL.angetippt!==id)return;Promise.all([skript('theatershow.js','AT3THEATERSHOW'),SHOW_T||(SHOW_T=holeJson('sprache/theatershow-en.json'))]).then(function(r){return (window.AT3SPIEL.showFrage||KERN.leute)({frage:'show'}).then(function(d){
   if(window.AT3SPIEL.angetippt!==id)return;var z=d&&window.AT3THEATERSHOW.zeile(d.show,r[1]);if(!z)return;$('karte').innerHTML=html+'<br>'+z.html;window.AT3SPIEL.show=d.show;if(erst){erst=false;sprich(z.text)}setTimeout(neu,1000)})}).catch(function(e){SHOW_T=null;console.warn('Shows:',e)})})()}
// ── N12i2b Figuren auf der Bühne (theaterbuehne.js: Karte und First Person), erst geladen, wenn ein Theater fertig ist. Notausschalter ?n12i2b=0 ──
var TB_START=N12I2_AUS||/[?&]n12i2b=0/.test(location.search);
function buehneStart(){if(TB_START||!KARTE)return;TB_START=true;skript('theaterbuehne.js','AT3THEATERBUEHNE').then(function(){window.AT3THEATERBUEHNE.start({kern:KERN,karte:KARTE,skript:skript,anschluss:anschluss,V:V})}).catch(function(e){TB_START=false;console.warn('Bühne:',e)})}
window.AT3BUEHNESTART=buehneStart;      // nur für Tests
// ── N12k1c Kampfgrube (kampfgrube-betrieb.js: Rechnung im Weltkern, Frage 'grube'; Kämpfe im Kampfkern G9): Sobald eine fertige Kampfgrube im Park steht, lässt das
// Spiel jeden Kampf im Kampfkern rechnen und schickt das Ergebnis genau einmal mit grubeKampf in den Weltkern. Objektkarte „Fighting Pit“: Kampf, Phase, Zuschauer,
// Wetten und der letzte Ausgang (einmal je Sekunde neu, solange sie offen ist). AT3SPIEL.grubeFrage nur für Tests. Notausschalter ?n12k1c=0. ──
var N12K1C_AUS=/[?&]n12k1c=0/.test(location.search), KG_T=null;
function kgDa(){var k=window.AT3SPIEL&&window.AT3SPIEL.komplett;return !!(k&&k.bauten&&k.bauten.some(function(b){return b.id==='fighting-pit'&&b.fertig}))}
function kgLaden(){return Promise.all([skript('kampfgrube-betrieb.js','AT3KAMPFGRUBEBETRIEB'),KG_T||(KG_T=Promise.all([holeJson('sprache/kampfgrube-en.json'),holeJson('sprache/tierkampf-en.json').catch(function(){return{}})]).then(function(r){return Object.assign({},r[0],r[1])}))]      /* T6a: Texte der Tierkämpfe dazu */).catch(function(e){KG_T=null;throw e})}
setInterval(function(){if(N12K1C_AUS||!KERN||!KERN.leute||!kgDa()||window.AT3KAMPFGRUBEBETRIEB&&window.AT3KAMPFGRUBEBETRIEB.HK.an)return;
 kgLaden().then(function(){window.AT3KAMPFGRUBEBETRIEB.hauptkern({frage:function(){return kgDa()?KERN.leute({frage:'grube'}):null},befehl:function(a,w){return KERN.befehl(a,w)},anschluss:anschluss,v:V})},function(e){console.warn('Fighting Pit:',e)})},3000);
function grubeKarte(id){if(N12K1C_AUS||!/^fighting-pit(-ost|-nord|-west)?$/.test(id)||!KERN||!KERN.leute||!kgDa())return;var html=$('karte').innerHTML,erst=true;
 (function neu(){if(window.AT3SPIEL.angetippt!==id)return;kgLaden().then(function(r){return (window.AT3SPIEL.grubeFrage||KERN.leute)({frage:'grube'}).then(function(d){
   if(window.AT3SPIEL.angetippt!==id)return;var z=d&&window.AT3KAMPFGRUBEBETRIEB.zeile(d.grube,r[1]);if(!z)return;$('karte').innerHTML=html+'<br>'+z.html;window.AT3SPIEL.grube=d.grube;if(erst){erst=false;sprich(z.text)}setTimeout(neu,1000)})}).catch(function(e){console.warn('Fighting Pit:',e)})})()}
// ── N12k5c Hall of the Fallen (totenhalle-betrieb.js: Rechnung im Weltkern, Frage 'halle'; totenhalle-gaeste.js: Besucher und Priester): Objektkarte mit Besuchen,
// Kerzen, Ruhm und den Gräbern; Antippen eines Grabs auf der Karte (Punkt unter dem Finger, KARTE.punktBei) oder seines Namens in der Liste (Karte und First Person)
// zeigt Name, Titel, Inschrift und Todesursache aus dem Spielstand. Texte sprache/totenhalle-en.json, erst geladen, wenn eine Halle steht. Notausschalter ?n12k5c=0. ──
var N12K5C_AUS=/[?&]n12k5c=0/.test(location.search), TF_T=null, TF_TX=null, TF_TIPP=null;
function tfDa(){var k=window.AT3SPIEL&&window.AT3SPIEL.komplett;return !!(k&&k.bauten&&k.bauten.some(function(b){return b.id==='hall-of-dead'&&b.fertig}))}
function tfLaden(){return Promise.all([skript('totenhalle-betrieb.js','AT3TOTENHALLEBETRIEB'),TF_T||(TF_T=holeJson('sprache/totenhalle-en.json'))]).then(function(r){TF_TX=r[1];return r}).catch(function(e){TF_T=null;throw e})}
setInterval(function(){if(!N12K5C_AUS&&!TF_TX&&!TF_T&&tfDa())tfLaden().catch(function(e){console.warn('Hall of the Fallen:',e)})},4000);
document.addEventListener('pointerdown',function(e){TF_TIPP={x:e.clientX,y:e.clientY,t:Date.now()}},true);
function tfInfo(){if(fpAn)$('weltInfo').innerHTML=$('karte').innerHTML}
function grabKarte(h,g){var T=TF_TX,z=T&&window.AT3TOTENHALLEBETRIEB.grab(g,T,urs);if(!z)return;$('karte').innerHTML=z.html;window.AT3SPIEL.angetippt='grab:'+h.a+':'+g.i;window.AT3SPIEL.grab=g;tfInfo();sprich(z.text)}
function halleKarte(id){if(N12K5C_AUS||!/^halle-tote-(vorn|hinten)(-i)?$/.test(id)||!KERN||!KERN.leute||!tfDa())return;var html=$('karte').innerHTML,erst=true,
  tp=!fpAn&&TF_TIPP&&Date.now()-TF_TIPP.t<1500&&KARTE&&KARTE.punktBei?KARTE.punktBei(TF_TIPP.x,TF_TIPP.y):null;TF_TIPP=null;
 (function neu(){if(window.AT3SPIEL.angetippt!==id)return;tfLaden().then(function(r){return (window.AT3SPIEL.halleFrage||KERN.leute)({frage:'halle'}).then(function(d){
   if(window.AT3SPIEL.angetippt!==id)return;var TB=window.AT3TOTENHALLEBETRIEB,D=d&&d.halle;window.AT3SPIEL.halle=D;
   if(tp&&erst){var h=TB.hier(D,tp.x,tp.y),g=TB.grabBei(h,tp.x,tp.y,10);tp=null;if(g){grabKarte(h,g);return}}
   var z=TB.zeile(D,r[1]);if(!z)return;$('karte').innerHTML=html+'<br>'+z.html;tfInfo();if(erst){erst=false;sprich(z.text)}setTimeout(neu,1000)})}).catch(function(e){console.warn('Hall of the Fallen:',e)})})()}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('[data-grab]');if(!b||!window.AT3SPIEL.halle)return;var q=b.dataset.grab.split(':'),D=window.AT3SPIEL.halle;
 var h=(D.L||[]).filter(function(x){return x.a===+q[0]})[0],g=h&&h.graeber[+q[1]];if(g)grabKarte(h,g)});
// Rolle in der Halle (Feld 8 der Meldung, totenhalle-gaeste.js): -2 Trauernder, -3 Neugieriger, -4 Priester
function tfRolle(k){return N12K5C_AUS||!k||!(k.sp<=-2&&k.sp>=-4)?null:k.sp===-2?'trauer':k.sp===-3?'neugier':'priester'}
function tfBes(k,I){var r=tfRolle(k);if(!r)return I;var T=TF_TX||{},f=function(x,d){return T[x]||d};
 if(r==='priester'){var N=t('person.namen').split('|');I.name=fuellTx(f('priester.name','Father {n}'),{n:N[besHash('priester',k.id)%N.length]});I.zeile=f('priester.zeile','Priest of the Hall of the Fallen');I.ort='';I.priester=1}
 I.zust=f('zust.'+r+'.'+(k.st===13?1:2),r==='trauer'?'Mourning at a grave.':r==='neugier'?'Reading the inscriptions.':'Tending the candles.');I.halle=r;return I}
// N12k6: Händler des Sklavenmarkts im Park (sklavenmarkt-gaeste.js, Feld 8 = -6): derselbe Händler wie am Marktstand G9c1 (sprache/handel-en.json). ?n12k6=0 aus
var N12K6_AUS=/[?&]n12k6=0/.test(location.search);
function smBes(k,I){if(N12K6_AUS||!k||k.sp!==-6)return I;var H=HANDEL&&HANDEL.haendler;if(!HANDEL)handel().catch(function(){});I.name=H&&H.name||t('sm.name');I.zeile=t('sm.zeile');I.ort='';I.zust=t('sm.zust.'+(k.st===13?1:2));I.haendler=1;return I}
// ── N12k4c1 Arena Baths und Oil & Massage (bad-betrieb.js: Rechnung im Weltkern, Frage 'bad'; bad-gaeste.js: Gäste im Becken, auf den Bänken, Personal):
// Objektkarte mit Gästen, Vorstellungen, Vorrat und Einkauf; Antippen eines Gasts oder des Personals (Feld 8: -11 Becken, -12 Bank, -13 Massagebank, -14 Personal).
// Texte sprache/bad-en.json, erst geladen, wenn ein Bad oder eine Massage steht. Notausschalter ?n12k4c=0. ──
var N12K4C_AUS=/[?&]n12k4c=0/.test(location.search), BD_T=null, BD_TX=null;
function bdDa(){var k=window.AT3SPIEL&&window.AT3SPIEL.komplett;return !!(k&&k.bauten&&k.bauten.some(function(b){return (b.id==='arena-bath'||b.id==='massage')&&b.fertig}))}
function bdLaden(){return Promise.all([skript('bad-betrieb.js','AT3BADBETRIEB'),BD_T||(BD_T=holeJson('sprache/bad-en.json'))]).then(function(r){BD_TX=r[1];return r}).catch(function(e){BD_T=null;throw e})}
setInterval(function(){if(!N12K4C_AUS&&!BD_TX&&!BD_T&&bdDa())bdLaden().catch(function(e){console.warn('Arena Baths:',e)})
 if(!N12K4C_AUS&&BD_TX&&bdDa()&&KERN&&KERN.leute&&!document.hidden)(window.AT3SPIEL.badFrage||KERN.leute)({frage:'bad'}).then(function(d){window.AT3SPIEL.badKf=d&&d.bad&&d.bad.kf||[]},function(){})},4000);      // N12k4c2: Namen der Kämpfer im Bad
function badKarte(id){var m=/^(arena-bath|massage)-(vorn|hinten)(-i)?$/.exec(id);if(N12K4C_AUS||!m||!KERN||!KERN.leute||!bdDa())return;var html=$('karte').innerHTML,erst=true;
 (function neu(){if(window.AT3SPIEL.angetippt!==id)return;bdLaden().then(function(r){return (window.AT3SPIEL.badFrage||KERN.leute)({frage:'bad'}).then(function(d){
   if(window.AT3SPIEL.angetippt!==id)return;var z=d&&window.AT3BADBETRIEB.zeile(d.bad,r[1],m[1]);window.AT3SPIEL.bad=d&&d.bad;if(!z)return;$('karte').innerHTML=html+'<br>'+z.html;if(fpAn)$('weltInfo').innerHTML=$('karte').innerHTML;if(erst){erst=false;sprich(z.text)}setTimeout(neu,1000)})}).catch(function(e){console.warn('Arena Baths:',e)})})()}
function bdBes(k,I){if(N12K4C_AUS||!k||!(k.sp<=-11&&k.sp>=-14||k.sp===-21))return I;var r=k.sp===-21?'kaempfer':['becken','bank','liege','personal'][-11-k.sp],T=BD_TX||{},f=function(x,d){return T[x]||d};
 if(r==='kaempfer'){var KF=(window.AT3SPIEL.badKf||(window.AT3SPIEL.bad&&window.AT3SPIEL.bad.kf)||[]).filter(function(x){return x.id===k.id})[0];      // N12k4c2: Kämpfer der Fighting Pit im Bad
  I.name=KF?KF.name:f('kaempfer.name','A pit fighter');I.zeile=fuellTx(f('kaempfer.zeile.'+(KF?KF.art:'x'),f('kaempfer.zeile','Fresh from the Fighting Pit.')),{});I.ort='';I.personal=1;I.gast=0;
  I.zust=f('zust.kaempfer.'+(k.st===11?2:1),k.st===11?'Limping to or from the pool.':'Soaking the bruises. The pink in the water is partly his.');I.bad=r;return I}
 if(r==='personal'){var N=t('person.namen').split('|');I.name=fuellTx(f('personal.name','{n} the Scrubber'),{n:N[besHash('badp',k.id)%N.length]});I.zeile=f('personal.zeile','Bath attendant. Has seen everything twice.');I.ort='';I.personal=1}
 I.zust=f('zust.'+r+'.'+(k.st===11?2:1),r==='becken'?'Soaking in the cold pool.':r==='bank'?'Resting on a stone bench.':r==='liege'?'Being kneaded on the massage bench.':'Working.');I.bad=r;return I}
function fuellTx(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
// N7e1: Rastplatz am Weg angetippt: Kartei-Bild wie oben, dazu der Spruch des Haltepunkts (strassen.js); bei Ersatzbildern (Herberge, Karawanserei, Fort bis N7e2)
// steht die Art als Überschrift, das Ersatzbild nur als Beschreibung darunter.
function haltZeile(o){var k=$('karte'),z=t('strasse.halt.'+o.halt);window.AT3SPIEL.halt=o.halt;
 if(o.haltErsatz)k.innerHTML='<b>'+esc(z.split(':')[0])+'</b><br>'+esc(z)+'<br><span class="leise">'+esc(OBJTXT[o.id+'.info']||'')+'</span>';
 else k.innerHTML+='<br><span class="leise">'+esc(z)+'</span>';sprich(z)}
// N7e3: Hafen angetippt (Kai, Mole, Steg, Hafenbau): Umschlagstufe, Seewege, Hafenbetriebe, Molen, Stege, Anleger (bildkern.js hafenBei). Zeile unter der Karte.
function hafenZeile(h,ort){var k=$('karte'),z=t('hafen.zeile',{stufe:t('hafen.stufe.'+h.stufe),see:h.see,werke:h.werke,molen:h.molen,stege:h.stege,anleger:h.anleger}),w=t('hafen.witz.'+h.stufe);
 window.AT3SPIEL.hafen={stufe:h.stufe,see:h.see,werke:h.werke,u:h.u,was:h.was,molen:h.molen,stege:h.stege,anleger:h.anleger};
 k.innerHTML+='<br><b>'+esc(t('hafen.stufe.'+h.stufe))+'</b> · '+esc(z)+'<br><span class="leise">'+esc(w)+'</span>';sprich(t('hafen.stufe.'+h.stufe)+'. '+z+' '+w)}
// ── Stimme (V1): erst beim Einschalten laden, Rechnen im Hintergrundkern, hier nur Knopf und Anzeige ──
var STIMME=null, stimmeLaedt=null, tonCtx=null, ersatzGesagt=false, stimmeGewuenscht=false;
function sprich(x){if(STIMME&&STIMME.istAn())STIMME.sag(x)}
function stimmeAn(){return STIMME&&STIMME.istAn()?STIMME:null}      // Grom (ludus/grom.js): Mund folgt der Stimme
function stimmeKnopf(){var z=STIMME&&STIMME.zustand(),an=!!(STIMME&&STIMME.istAn()),k=$('stimmeKnopf');k.textContent=t(an?'stimme.an':'stimme.aus');k.setAttribute('aria-pressed',an?'true':'false');
 if(z&&z.fehler)$('status').innerHTML='<span class="schlecht">'+esc(t('stimme.fehlt',{e:(typeof AT3KLAR==='function'?AT3KLAR(z.fehler):z.fehler)}))+'</span>';
 if(!$('mess').hidden)messZeigen()}
// N12h: Todesursachen aus 1.0 (sim.js, deutsch, z. B. „Halsschnitt“, „Tödlicher Stich: Hals“) bei der Anzeige englisch, mit den Begriffen des Kampffensters
// (kampf-en.js + sprache/kampf-en/begriffe.json, einmal geladen, sobald das Spiel läuft). Vor dem Laden oder mit ?n12h=0 bleibt der Text, wie er ist.
var URS_TR=null,URS_L=false;function ursLaden(){if(URS_L||/[?&]n12h=0/.test(location.search))return;URS_L=true;var s=document.createElement('script');s.src='kampf-en.js?v='+V;
 s.onload=function(){holeJson('sprache/kampf-en/begriffe.json').then(function(b){if(window.AT3KampfEN&&AT3KampfEN.begriffe)URS_TR=AT3KampfEN.begriffe(b)}).catch(function(){})};document.head.appendChild(s)}
function urs(u){return URS_TR&&u?URS_TR(u):u}
function stimmeLaden(){if(stimmeLaedt)return stimmeLaedt;stimmeLaedt=new Promise(function(ja,nein){var s=document.createElement('script');s.src='stimme.js?v='+V;
  s.onload=function(){STIMME=window.AT3STIMME;STIMME.beiAenderung(stimmeKnopf);ja(STIMME)};s.onerror=function(){stimmeLaedt=null;nein(new Error('stimme.js'))};document.head.appendChild(s)});return stimmeLaedt}
function stimmeUmschalten(){
 if(STIMME&&STIMME.istAn()){STIMME.aus();stimmeGewuenscht=false;$('status').textContent=t('spiel.bereit');return}
 // Tonausgang direkt im Antippen erzeugen (Handy erlaubt Ton nur nach einem Tippen)
 if(!tonCtx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC){$('status').innerHTML='<span class="schlecht">'+esc(t('stimme.fehlt',{e:'no audio output'}))+'</span>';return}tonCtx=new AC()}
 if(tonCtx.state==='suspended')tonCtx.resume();stimmeGewuenscht=true;
 var erstes=!STIMME||!STIMME.zustand().geladen;if(erstes)$('status').textContent=t('stimme.laedt');
 stimmeLaden().then(function(S){if(!S.ein(tonCtx))return;return S.sag(t('stimme.gruss')).then(function(ok){if(ok||!S.zustand().fehler)$('status').textContent=t('spiel.bereit');dateienZaehlen();stimmeKnopf()})})
 .catch(function(e){$('status').innerHTML='<span class="schlecht">'+esc(t('stimme.fehlt',{e:(typeof AT3KLAR==='function'?AT3KLAR(e.message):e.message)}))+'</span>'})}

// ── Spielkern (G2): Welt im Hintergrundkern, hier nur Uhr-Leiste und Befehle ──
var KARTE=null, KERN=null, kernAbdruck=null, uhrSek=-1, uhrTempo=-1, uhrLage='';
function zeitText(sek){var h=Math.floor(sek/3600),m=Math.floor(sek/60)%60,s=sek%60;return h+':'+(m<10?'0':'')+m+':'+(s<10?'0':'')+s}
function uhrKnoepfe(){return document.querySelectorAll('#uhr [data-tempo]')}
function uhrZeigen(Z){var sek=Math.floor(Z.tick/20);if(window.AT3SPIEL)window.AT3SPIEL.tick=Z.tick;   // N10c2b1: Weltuhr für die Zeile der Meute
 if(KARTE&&KARTE.spieltag)KARTE.spieltag(Z.tick/12000);   // N7c2: Spieltag an die Karte (Ortsgrößen zur Spielzeit); N7c3: mit Bruchteil, die Karte rundet auf Achtel
 if(sek!==uhrSek){uhrSek=sek;$('uhrZeit').textContent=t('uhr.zeit',{t:zeitText(sek)})}
 if(Z.tempo!==uhrTempo){uhrTempo=Z.tempo;[].forEach.call(uhrKnoepfe(),function(k){k.setAttribute('aria-pressed',+k.dataset.tempo===Z.tempo?'true':'false')})}
 var lage=Z.tempo===0?'uhr.pausiert':Z.ueber?'uhr.ueberlast':'';if(lage!==uhrLage){uhrLage=lage;$('uhrInfo').textContent=lage?t(lage):''}}
function kernAusfall(g){[].forEach.call(uhrKnoepfe(),function(k){k.disabled=true});$('uhrInfo').innerHTML='<span class="schlecht">'+esc(t('uhr.ausfall',{e:(typeof AT3KLAR==='function'?AT3KLAR(g):g)}))+'</span>';uhrLage='aus';window.AT3SPIEL_KERN_AUS=g;if(!$('mess').hidden)messZeigen()}
// ── Spielstände (G3): Wahl im Startbild, danach Kern mit Seed und Zustand, automatisch speichern ──
var WAHL=null, SPIELSTAND=null, platzP=null, START=null;
function speicherAnzeige(x,schlecht){var e=$('speicherInfo');e.textContent=x;e.className=schlecht?'schlecht':'leise'}
function platzWaehlen(){platzP=window.AT3SPIELSTAND.start({t:t,imAntippen:function(k){if(k&&k.stimme&&!(STIMME&&STIMME.istAn()))stimmeUmschalten()}})
 .then(function(w){WAHL=w;var k=$('speicherKnopf');k.hidden=!w.platz;k.textContent=t('speicher.knopf');k.onclick=function(){k.disabled=true;k.textContent=t('speicher.beendet');SPIELSTAND.beenden().then(function(ok){if(!ok){k.disabled=false;k.textContent=t('speicher.knopf')}})};
  if(w.platz)$('unter').textContent=t('spiel.platz',{n:w.name,s:w.seed,d:t('dichte.'+['thin','medium','dense'][w.dichte])})+(w.wieder?' '+t('spiel.wieder'):'');return w});return platzP}
function kernStarten(){$('uhrInfo').textContent=t('uhr.wartet');uhrLage='wartet';platzP.then(kernLos)}
function kernLos(w){if(SPS&&window.AT3VORAB)AT3VORAB.reihe(['welt','unten','karte'],function(){return true});WSEED=w.seed>>>0;PT_STAND=w.daten&&w.daten.spiel&&w.daten.spiel.bm||null;      // N12f2c: Plantisch-Zustand
 if(window.AT3APKUI)window.AT3APKUI.ausStand(w.daten&&w.daten.spiel&&w.daten.spiel.apk||null,WSEED);      // N15f: Apotheker-Zustand

 var s=document.createElement('script'),s2=document.createElement('script'),da=0;s.src='kernstart.js?v='+V;s2.src='weltkarte.js?v='+V;s.onerror=function(){kernAusfall('kernstart.js')};s2.onerror=function(){kernAusfall('weltkarte.js')};
 s.onload=s2.onload=function(){if(++da<2)return;KERN=window.AT3KERNE.starten({seed:w.seed,stand:w.daten&&w.daten.kern,ortsPort:true,beiBild:uhrZeigen,beiAusfall:kernAusfall,beiHebel:beiHebel,beiWs:function(d){if(KARTE)KARTE.beiWs(d)},beiBau:beiBau,beiBru:function(d){if(BRW)BRW.beiBru(d)},beiGel:beiGel,beiWeg:beiWeg,beiKarren:function(d){if(KARTE)KARTE.karren(d)},beiStrassenRang:beiStrassenRang,beiHandelEchte:function(d){if(KARTE&&KARTE.handelEchte)KARTE.handelEchte(d.buf)},beiPersonen:function(d){if(KARTE)KARTE.personen(d)},beiTiere:function(d){if(KARTE)KARTE.tiere(d)},beiTiersperre:function(d){if(KARTE&&KARTE.tiersperre)KARTE.tiersperre(d)},beiWild:function(d){if(KARTE&&KARTE.wild){KARTE.wild(d);lwWild(d);t4Wild(d)}},beiBesucher:function(d){if(KARTE&&KARTE.besucher)KARTE.besucher(d)},beiWaren:beiWaren,beiGladiatoren:beiGladiatoren,beiKomplett:beiKomplett,beiLupanar:beiLupanar,
  beiBereit:function(){uhrNachLaden(w.daten&&w.daten.spiel);[].forEach.call(uhrKnoepfe(),function(k){k.disabled=false;k.onclick=function(){KERN.befehl('tempo',+k.dataset.tempo)}});
   SPIELSTAND=window.AT3SPIELSTAND.anschliessen(w,KERN,function(){return{stimme:stimmeGewuenscht,kam:KARTE?KARTE.kam():null,start:START,mp:mpStand(),bm:window.AT3PLANTISCH&&PT_O?window.AT3PLANTISCH.stand():PT_STAND,apk:window.AT3APKUI?window.AT3APKUI.stand():undefined,uhrT:!VB9_AUS&&arenaHalt>0&&arenaTempo||undefined}},speicherAnzeige);SPIELSTAND.zusatz=function(){return KARTE&&KARTE.marktSichern?KARTE.marktSichern():null};if(w.platz&&!w.daten)SPIELSTAND.speichern();   // N15b2c2: Marktstand mitspeichern
   karteStarten(w);if(w.daten)w.daten.markt=null;   // N15b2c2: an die Karte übergeben, hier nicht weiter festhalten
   window.AT3SPIEL_KERN=true}})};
 document.head.appendChild(s);document.head.appendChild(s2)}
// ── Karte (G4a): Bilder kommen aus dem Bildkern, hier nur Anschluss, Zoomknöpfe und die Auskunft beim Antippen ──
// N4c1: Reiche in den Fernstufen (Knopf „Realms“, Grundstellung an, gemerkt im Browser) und Antippen dort: „Answers to: County › Duchy › Kingdom“.
// Namen baut herrschaften.js (erst beim ersten Antippen geladen) aus den Daten des Bildkerns und der Sprachdatei. N4c2: dazu herrscher.js (Herrscher, Vorgeschichte).
var REICHE=true, HRL=null, ORL=null, ORT_HTML='', REICH_HTML='';   // N5b: Ortskarte (orte.js und Daten erst beim ersten Antippen eines Orts)
// N17a Einflusskarte (einfluss-ui.js, erst mit der Karte geladen): Knopf „Spheres“ neben „Realms“, Rangstufen, Liste nach Größe, Hervorheben; Notausschalter ?n17a=0
function einflussAnschliessen(){var rk=$('reicheKnopf');if(!rk||$('eiKnopf')||!KARTE||!KARTE.einfluss||/[?&]n17a=0/.test(location.search))return;
 Promise.all([skript('herrschaften.js','AT3HERRSCHAFT'),skript('herrscher.js','AT3HERRSCHER'),skript('einfluss-ui.js','AT3EINFLUSSUI')]).then(function(){
  return window.AT3EINFLUSSUI.starten({karte:function(){return KARTE},t:t,json:holeJson,nach:rk,reiche:function(){return REICHE},
   stadt:function(k){if(KARTE&&KARTE.frage)KARTE.frage('stadt',{k:k}).then(function(a){if(a&&a.ort)stadtKarte(a.ort,null,null,true)})}})}).then(function(){
  var alt=rk.onclick;rk.onclick=function(){var U=window.AT3EINFLUSSUI;if(U&&U.an())U.zu();if(alt)alt.apply(this,arguments)}},function(e){console.warn('einfluss-ui.js:',e)})}
function reicheAnschliessen(){try{REICHE=localStorage.getItem('at3.reiche')!=='0'}catch(x){}var k=$('reicheKnopf');k.textContent=t('reich.knopf');k.setAttribute('aria-pressed',REICHE?'true':'false');
 if(!REICHE)KARTE.reiche(false);
 k.onclick=function(){REICHE=!REICHE;k.setAttribute('aria-pressed',REICHE?'true':'false');try{localStorage.setItem('at3.reiche',REICHE?'1':'0')}catch(x){}KARTE.reiche(REICHE)}}
// N13d1: Knopf „Traffic“ (Grundstellung seit LW2a an, Notausschalter ?lw2a=0 = alte Grundstellung aus; gemerkt im Browser, in allen Kartenstufen bis ⅟512, nicht am Globus): Reisende, Karren, Karawanen und Soldaten im Ausschnitt.
// Antippen fragt den Weltkern (verkehr.js info): wer, woher, wohin, warum, wann; Händler dazu mit ihrer Ladung (Marktkern, N15b2a).
var VERKEHR=false;
function verkehrAnschliessen(){var k=$('verkehrKnopf');if(!k)return;$('weltInfo').addEventListener('click',function(e){if(e.target&&e.target.id==='folgeKnopf')folgeUmschalten();else if(e.target&&e.target.id==='ueKnopf')ueOeffnen();else if(e.target&&e.target.closest&&window.AT3UEBERFALL){var b=e.target.closest('[data-ue]');if(b)window.AT3UEBERFALL.klick(b)}});if(!KARTE.verkehr||!KARTE.verkehrGeht||!KERN||!KERN.verkehr){k.hidden=true;k.dataset.aus='1';return}k.textContent=t('verkehr.knopf');
 VERKEHR=!/[?&]lw2a=0/.test(location.search);try{var vkG=localStorage.getItem('at3.verkehr');if(vkG==='1'||vkG==='0')VERKEHR=vkG==='1'}catch(x){}   // LW2a: ab Werk an, gemerkte Wahl gilt weiter
 VERKEHR=KARTE.verkehr(VERKEHR);k.setAttribute('aria-pressed',VERKEHR?'true':'false');if(VERKEHR)figurenHolen();
 k.onclick=function(){VERKEHR=KARTE.verkehr(!VERKEHR);if(VERKEHR)figurenHolen();k.setAttribute('aria-pressed',VERKEHR?'true':'false');try{localStorage.setItem('at3.verkehr',VERKEHR?'1':'0')}catch(x){}}}
// HI4: Knopf „Sky“ und Anlässe für den Himmel hinter dem Globus, alles Weitere in himmelanlass.js (aus mit ?gk=0 oder ?hi=0)
function himmelAnschliessen(){if(!(/[?&]gk=1(?![0-9])/.test(location.search)||!(/[?&]gk=0(?![0-9])/.test(location.search)||navigator.webdriver))||/[?&]hi=0\b/.test(location.search))return;skript('himmelanlass.js','AT3HIMMELANLASS').then(function(){AT3HIMMELANLASS.starten({knopf:$('himmelKnopf'),text:t('himmel.knopf'),karte:function(){return KARTE},kern:function(){return KERN},json:holeJson,spiel:function(){return [WAHL.seed,WAHL.name,START]}})}).catch(function(e){console.warn('Sky:',e)})}
function verkehrKarte(v){if(v.platz<0&&(v.m&(1<<27)))return truppKarte(v);   // N10b2b2: eigener Trupp
 var tip={verkehr:v.platz};ORT_LETZT=tip;REICH_HTML=STR_HTML='';window.AT3SPIEL.angetippt='verkehr:'+v.platz;window.AT3SPIEL.verkehr=null;ORT_HTML='<span class="leise">'+esc(t('verkehr.laedt'))+'</span>';infoZeigen();
 Promise.all([KERN.verkehrInfo(v.platz,v.kenn),redeLaden()]).then(function(r){var a=r[0];if(ORT_LETZT!==tip)return;window.AT3SPIEL.verkehr=a;      // N14a: Sätze mit nachladenif(!a){ORT_HTML='<span class="leise">'+esc(t('verkehr.fort'))+'</span>';infoZeigen();return}
  if(a.markt&&window.AT3MARKTGAST&&AT3MARKTGAST.an()){AT3MARKTGAST.reise(v,a,function(h){if(ORT_LETZT!==tip)return false;ORT_HTML=h;infoZeigen();return true},folgeKnopf(a,a.markt.name)).catch(function(e){console.warn('MV3:',e);ORT_HTML='<b>'+esc(a.markt.name)+'</b>, '+esc(a.heimName);infoZeigen()});return}      // MV3: echter Mensch auf dem Weg zum Markt
  var h=Math.max(0,Math.round((a.an-a.tick)/500)),wann=t(h<1?'verkehr.an0':'verkehr.an',{h:h}),L=[];
  if(a.soldaten){L.push('<b>'+esc(t('verkehr.sold',{n:a.n,truppe:t('sold.truppe.'+a.truppe),art:t('sold.art.'+a.art),heim:a.heimName}))+'</b>');
   L.push(esc(t(a.rueck?'verkehr.heim':'verkehr.hin2',{nach:a.nachName,von:a.vonName}))+' '+esc(wann));L.push('<span class="leise">'+esc(t('sold.witz.'+a.art))+'</span>')}
  else if(a.gladiatoren){L.push('<b>'+esc(t('verkehr.glad',{n:(a.namen||[]).length}))+'</b>');L.push(esc(t('verkehr.gladhin',{von:a.vonName,nach:a.nachName}))+' '+esc(wann));L.push('<span class="leise">'+esc((a.namen||[]).join(', '))+'</span>')}      // N18c2a: eigene Gladiatoren zwischen den Parks
  else if(a.fracht){L.push('<b>'+esc(t('verkehr.fracht',{t:a.t|0,w:a.w|0}))+'</b>');L.push(esc(t('verkehr.frachthin',{von:a.vonName,nach:a.nachName}))+' '+esc(wann))}      // N18c3: eigene Tiere und Waren zwischen den Parks
  else if(a.fuhre){var fz=a.fuhre.zieher.namen;L.push('<b>'+esc(t('verkehr.fuhre',{nr:a.fuhre.nr}))+'</b>');L.push(esc(t(a.rueck?'verkehr.fuhreheim':'verkehr.fuhrehin',{von:a.vonName,nach:a.nachName}))+' '+esc(wann));   // MV2: eigener Karren
   L.push(esc(a.fuhre.ladung.length?t(a.fuhre.ladung[0].wunsch?'verkehr.fuhrewunsch':'verkehr.fuhreladung',{waren:a.fuhre.ladung.slice(0,6).map(function(w){return w.stueck?w.name||w.def:w.m+' '+w.name}).join(', ')+(a.fuhre.ladung.length>6?' …':'')}):t('verkehr.fuhreleer')));L.push('<span class="leise">'+esc(fz.length?t('verkehr.fuhrezieher',{namen:fz.join(', ')}):t('verkehr.fuhretot'))+'</span>')}
  else if(a.probe){L.push('<b>'+esc(t('verkehr.p.'+a.p))+'</b>');L.push(esc(t('verkehr.hin2',{nach:a.nachName,von:a.vonName}))+' '+esc(wann));L.push('<span class="leise">'+esc(t('verkehr.probe'))+'</span>')}
  else{L.push('<b>'+esc(t('verkehr.titel',{wer:a.schiff&&!/[?&]b12=0/.test(location.search)?t('schiff.wer.'+(a.p===3?'h':'p')):t('verkehr.p.'+a.p),heim:a.heimName}))+'</b>');   // B12: auf See Händler bzw. Fahrgast
   L.push(esc(t(a.rueck?'verkehr.heim':'verkehr.hin',{nach:a.nachName,von:a.vonName,grund:t('reise.grund.'+a.grund)}))+' '+esc(wann));L.push('<span class="leise">'+esc(t('reise.witz.'+a.grund))+'</span>')}
  var sNeu=a.schiff&&/[?&]nk13b=1(?!\d)/.test(location.search)&&!/[?&]b12=0/.test(location.search)&&window.AT3SCHIFF&&AT3SCHIFF.hol?AT3SCHIFF.ARTEN[AT3SCHIFF.art(a.kenn,v.m)]:null;   // NK13b: Name und Spruch zur Schiffsart
  if(sNeu){var sW=(a.kenn>>>5)%8;L.splice(2,0,esc(t('schiff.bord.'+sNeu,{name:t('schiff.name.'+sNeu+'.'+((a.kenn>>>2)%6))}))+' <span class="leise">'+esc(t(sW<4?'schiff.witz.'+sNeu+'.'+sW:'schiff.witz.'+(sW&3)))+'</span>')}
  else if(a.schiff&&!/[?&]b12=0/.test(location.search))L.splice(2,0,esc(t(a.soldaten?'schiff.truppe':'schiff.an'))+' <span class="leise">'+esc(t('schiff.witz.'+(a.kenn&3)))+'</span>');   // B12: an Bord eines Schiffs
  var R=redeReise(v,a),rs=redeHtml(R),nk=nahReise(v,a,R);if(rs){L.push(rs);R.L=L;window.AT3SPIEL.rede=R.s;if(!nk)sprich(R.s)}      // GS3b: Nahaufnahme spricht      // N14a: Reisende reden
  var fk=folgeKnopf(a,L[0].replace(/<[^>]+>/g,''));if(fk)L.push(fk);   // N13d2a: „Follow“
  if(!ZIEL_AUS&&a.p===3&&!a.soldaten&&!a.probe&&a.heim!=null){ZIEL_TIP={art:'karawane',x:a};L.push('<button type="button" class="knopf klein" id="zielKnopf">Deal with it</button>')}   // N10b2b1: Karawane als Ziel
  ORT_HTML=L.join('<br>');infoZeigen();
  if(a.schl&&KARTE.ladung)KARTE.ladung(a.schl).then(function(l){if(ORT_LETZT!==tip||!l||!l.ladung)return;var e=l.ladung[0],z;
   if(e&&e.st===0&&e.waren.length)z=t('verkehr.ladung',{waren:e.waren.map(function(w){return w.name+' '+flurZahl(w.m)}).join(', ')})+(e.zoll>0.05?' '+t('verkehr.zoll',{gold:flurZahl(e.zoll)}):'');
   else z=t('zug.st.'+(!e?'unbekannt':e.st===2?'fehde':e.st===3?'kein':e.st===4?'beraubt':e.st===5?'bande':'leer'));window.AT3SPIEL.verkehr.ladung=e||null;
   var uk=ueKnopf(a,e,tip,L[0].replace(/<[^>]+>/g,''));ORT_HTML=L.slice(0,2).concat([esc(z)],L.slice(2),uk?[uk]:[]).join('<br>');UE_BASIS=ORT_HTML;infoZeigen()},function(){})},function(){})}
// N10d2b: „Deal with it“ an einer beladenen Karawane im Verkehr → Überfall (handlungen-n10d2b.js, Ladung weg im Marktkern, Gold im Weltkern). Notausschalter ?n10d2b=0
var UE_AUS=/[?&](n10d2b|n10d2)=0/.test(location.search), UE_BASIS='', UE_K=null;
function ueKnopf(a,e,tip,wer){if(UE_AUS||DWI_AUS||!KARTE.raub||!a.schl||!a.unterwegs||!e||e.st!==0||!e.waren.length)return'';UE_K={a:a,e:e,tip:tip,wer:wer};
 return'<button type="button" class="knopf klein" id="ueKnopf">'+esc(t('verkehr.dwi'))+'</button>'+(N16C2_AUS||!KARTE.hebel16c?'':' <button type="button" class="knopf klein" id="umlKnopf">Bribe the carter</button>')}   // N16c2: Umleiten neben dem Überfall
function ueOeffnen(){var k=UE_K;if(!k||ORT_LETZT!==k.tip)return;
 DWI_O.laden().then(function(){return skript('handlungen-n10d2b.js','AT3UEBERFALL')}).then(function(){return window.AT3UEBERFALL.laden(holeJson)}).then(function(){if(ORT_LETZT!==k.tip)return;
  window.AT3UEBERFALL.oeffnen({a:k.a,e:k.e,wer:k.wer,gold:medGold,esc:esc,raub:KARTE.raub,befehl:function(w){return KERN.befehl('dwi',w)},
   fuehrer:SF_AUS||!KERN.leute||k.a.platz==null?null:function(){return skript('herrscher.js','AT3HERRSCHER').then(function(){return KERN.leute({frage:'ziel',k:k.a.heim|0,platz:k.a.platz|0,dwi:1})}).then(function(r){return r&&!r.fehler?{person:r.person,dwi:r.ort&&r.ort.dwi}:null})},   // N10d2b2: Karawanenführer (Ruf)
   zeige:function(h){if(ORT_LETZT!==k.tip)return;ORT_HTML=UE_BASIS+h;infoZeigen()}})},function(x){console.warn('Überfall:',x)})}
// N13d2a: „Follow“ unter der Auskunft einer Reise, die unterwegs ist: die Karte folgt ihr (weltkarte.js folgen), Ziehen der Karte lässt sie los. Fehlt die Reise in einer
// Antwort des Weltkerns, fragt das Spiel nach: noch unterwegs → weiter folgen, sonst Ankunft melden und Folgen beenden. Notausschalter ?n13d2=0 (kein Knopf).
var FOLGE=null;
function folgeKnopf(a,wer){if(!KARTE.folgen||!KARTE.folgenGeht||!a.unterwegs)return'';var an=FOLGE&&FOLGE.platz===a.platz&&FOLGE.kenn===a.kenn;
 if(an){FOLGE.nach=a.nachName;FOLGE.wer=wer}window.AT3SPIEL._folgeKandidat={platz:a.platz,kenn:a.kenn,x:a.x,y:a.y,wer:wer,nach:a.nachName};
 return'<button type="button" id="folgeKnopf" class="knopf klein" aria-pressed="'+(an?'true':'false')+'">'+esc(t(an?'verkehr.folgenAus':'verkehr.folgen'))+'</button>'}
// N10b2b2: eigener Trupp im Verkehr angetippt (angriffzug.js karte, Texte laden mit Deal with it)
function truppKarte(v){var G=window.AT3SPIEL.glad,tk=window.AT3SPIEL.tick!=null?window.AT3SPIEL.tick:(G&&G.heute|0)*12000,tip={trupp:v.platz};ORT_LETZT=tip;REICH_HTML=STR_HTML='';
 window.AT3SPIEL.angetippt='trupp:'+v.platz;window.AT3SPIEL.trupp=null;ORT_HTML='<span class="leise">'+esc(t('verkehr.laedt'))+'</span>';infoZeigen();
 DWI_O.laden().then(function(){var AZ=window.AT3ANGRIFFZUG;if(!AZ)throw new Error('aus');return AZ.laden(holeJson).then(function(){return AZ})}).then(function(AZ){if(ORT_LETZT!==tip)return;var c=AZ.karte(G,v,tk);window.AT3SPIEL.trupp=c;
  ORT_HTML=c?'<b>'+esc(c.zeilen[0])+'</b><br>'+esc(c.zeilen[1])+'<br><span class="leise">'+esc(c.zeilen[2])+'</span>':'<span class="leise">'+esc(t('verkehr.fort'))+'</span>';infoZeigen()},function(e){console.warn('Trupp:',e)})}
function folgeUmschalten(){var k=window.AT3SPIEL._folgeKandidat,b=$('folgeKnopf');if(!k)return;
 if(FOLGE&&FOLGE.platz===k.platz&&FOLGE.kenn===k.kenn){FOLGE=null;KARTE.folgen(null)}else{FOLGE={platz:k.platz,kenn:k.kenn,wer:k.wer,nach:k.nach};KARTE.folgen(k)}
 window.AT3SPIEL.folge=FOLGE;if(b){b.textContent=t(FOLGE?'verkehr.folgenAus':'verkehr.folgen');b.setAttribute('aria-pressed',FOLGE?'true':'false')}if(FOLGE)$('bauInfo').textContent=t('verkehr.folgt')}
function beiFolge(v){if(v.aus){FOLGE=null;window.AT3SPIEL.folge=null;var b=$('folgeKnopf');if(b){b.textContent=t('verkehr.folgen');b.setAttribute('aria-pressed','false')}return}
 var f=FOLGE;if(!f||f.platz!==v.platz||f.kenn!==v.kenn)return;
 KERN.verkehrInfo(f.platz,f.kenn).then(function(a){if(FOLGE!==f)return;if(a&&a.unterwegs){KARTE.folgen({platz:f.platz,kenn:f.kenn,x:a.x,y:a.y});return}
  FOLGE=null;window.AT3SPIEL.folge=null;KARTE.folgen(null);window.AT3SPIEL.folgeAnkunft={platz:f.platz,kenn:f.kenn,nach:f.nach};ORT_LETZT={ankunft:f.platz};REICH_HTML=STR_HTML='';
  ORT_HTML='<b>'+esc(t('verkehr.angekommen',{wer:f.wer,nach:f.nach}))+'</b><br><span class="leise">'+esc(t('verkehr.angekommenWitz'))+'</span>';infoZeigen()},function(){})}
// N7f3: Knopf „Markets“ (Grundstellung aus, gemerkt im Browser, nur in den Fernstufen mit Ortsnamen): Schilder mit Hauptware und Preis-Ampel; Antippen eines Schilds zeigt die Marktzeile.
var MAERKTE=false, MK_GRUPPEN=['raw','crops','animals','intermediate','food','drink','clothing','household','luxury','vice','arena-supplies','arms'];
function maerkteAnschliessen(){var k=$('maerkteKnopf');if(!KARTE.maerkte||!KARTE.maerkteGeht){k.hidden=true;k.dataset.aus='1';return}k.textContent=t('maerkte.knopf');
 var T={};MK_GRUPPEN.forEach(function(g){T[g]=t('maerkte.kurz.'+g)});try{MAERKTE=localStorage.getItem('at3.maerkte')==='1'}catch(x){}
 MAERKTE=KARTE.maerkte(MAERKTE,T);k.setAttribute('aria-pressed',MAERKTE?'true':'false');
 k.onclick=function(){MAERKTE=KARTE.maerkte(!MAERKTE);k.setAttribute('aria-pressed',MAERKTE?'true':'false');try{localStorage.setItem('at3.maerkte',MAERKTE?'1':'0')}catch(x){}}
 verboteUi().then(function(U){if(U){T.__bann=U.schild();KARTE.maerkte(MAERKTE,T)}})}   // N15e2b: Text des Siegels „BANNED“
// N15e2b: Anzeige der Verbote (verbote-ui.js, erst bei Bedarf geladen): Siegel auf den Marktschildern, Zeile beim Antippen, Block in der Stadtübersicht. Notausschalter ?n15e2b=0
var VBUI_AUS=/[?&]n15e2b=0/.test(location.search),VBUI=null;
function verboteUi(){if(VBUI_AUS)return Promise.resolve(null);return VBUI||(VBUI=skript('verbote-ui.js','AT3VERBOTEUI').then(function(){return window.AT3VERBOTEUI.init({json:holeJson,esc:esc,zahl:function(n){return window.AT3ORTE?window.AT3ORTE.zahl(n):String(n)}})}).then(function(){return window.AT3VERBOTEUI},function(e){console.warn('Verbote:',e);return null}))}
// N15d1: Knopf „Trade routes“ (handelswege.js, Texte sprache/handelswege-en.json); Antippen einer Linie zeigt Strecke, Händler und Ladungen. Notausschalter ?n15d1=0
var HW_T=null;function hwegeAnschliessen(){if(/[?&]n15d1=0/.test(location.search)||!KARTE.handelswege||!KARTE.handelswegeGeht)return;
 Promise.all([skript('handelswege.js','AT3HWEGE'),HW_T||(HW_T=holeJson('sprache/handelswege-en.json'))]).then(function(r){var T=r[1],K={};MK_GRUPPEN.forEach(function(g){K['kurz.'+g]=t('maerkte.kurz.'+g)});
  function tx(k,w){var s=T[k]!=null?T[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
  window.AT3HWEGE.start({karte:KARTE,knopfNach:$('maerkteKnopf'),text:tx,T:K,beiRoute:function(z){var tip={hw:z};ORT_LETZT=tip;REICH_HTML=STR_HTML='';window.AT3SPIEL.angetippt='handelsweg:'+z.von+':'+z.nach;window.AT3SPIEL.handelsweg=z;
   var W=z.waren.map(function(w){return t('maerkte.kurz.'+w.id)+' '+w.m}).join(', ');ORT_HTML='<b>'+esc(tx('hwege.kopf'))+'</b><br>'+esc(tx('hwege.kurz',{n:z.haendler,m:z.m,waren:W}))+'<br><i>'+esc(tx('hwege.laedt'))+'</i>';infoZeigen();
   var api=window.AT3HWEGE.api();(api||{frage:function(){return Promise.resolve(null)}}).frage({art:'route',von:z.von,nach:z.nach}).then(function(a){if(ORT_LETZT!==tip)return;var r=a&&a.routen;if(!r){ORT_HTML=ORT_HTML.replace(/<br><i>.*<\/i>$/,'');infoZeigen();return}
    var h='<b>'+esc(tx('hwege.titel',{von:r.vonName,nach:r.nachName}))+'</b><br>'+esc(tx(r.n===1?'hwege.einer':'hwege.mehr',{n:r.n,m:z.m,zoll:z.zoll}))+'<table class="flur markt"><tr><th>'+esc(tx('hwege.spalte.waren'))+'</th><th>'+esc(tx('hwege.spalte.menge'))+'</th><th>'+esc(tx('hwege.spalte.zoll'))+'</th><th>'+esc(tx('hwege.spalte.an'))+'</th></tr>';
    r.h.forEach(function(e){h+='<tr><td>'+esc(e.waren.map(function(w){return t('maerkte.kurz.'+w[0])+' '+w[1]}).join(', '))+'</td><td>'+e.m+'</td><td>'+e.zoll+'</td><td>'+esc(e.tage?tx(e.tage===1?'hwege.tag':'hwege.tage',{n:e.tage}):tx('hwege.heute'))+'</td></tr>'});
    h+='</table>';if(r.n>r.h.length)h+=esc(tx('hwege.rest',{n:r.n-r.h.length}));window.AT3SPIEL.handelsweg.info=r;ORT_HTML=h;infoZeigen()},function(){})}});}).catch(function(){})}
function marktSchild(k,name,s){if(SUCHT_AN)return suchtSchild(k,name,s);if(window.AT3PREISE&&window.AT3PREISE.an())return preisSchild(k,name,s);var tip={k:k};ORT_LETZT=tip;REICH_HTML=STR_HTML='';window.AT3SPIEL.angetippt='marktSchild:'+k;window.AT3SPIEL.marktSchild={k:k,name:name,id:s&&s.id,ampel:s&&s.ampel};
 ORT_HTML=s&&s.id?'<b>'+esc(t('maerkte.schild',{ort:name,ware:t('maerkte.kurz.'+s.id),ampel:t('markt.ampel.'+s.ampel)}))+'</b>':'<b>'+esc(t('maerkte.leer',{ort:name}))+'</b>';if(s&&s.ban>0&&window.AT3VERBOTEUI){window.AT3SPIEL.marktSchild.ban=s.ban;ORT_HTML+='<br><b class="schlecht">'+window.AT3VERBOTEUI.schildZeile(s.ban)+'</b>'}infoZeigen();   // N15e2b
 KARTE.markt(k).then(function(m){if(ORT_LETZT!==tip||!m)return;window.AT3SPIEL.marktSchild.tag=m.tag;window.AT3SPIEL.marktSchild.gruppen=m.gruppen.length;var h=marktHtml(m);if(h)ORT_HTML+=h.replace('<details class="flur markt">','<details class="flur markt" open>');infoZeigen()},function(){})}
// N15d2: Knopf „Prices“ mit Wahl der Warengruppe (preise.js, Texte sprache/preise-en.json): Marktschilder zeigen Preis, Ampel und Trend der Gruppe; Preiskurve in der Ortsinfo. ?n15d2=0 aus
function preiseAnschliessen(){var mk=$('maerkteKnopf');if(/[?&]n15d2=0/.test(location.search)||!mk||mk.dataset.aus||!KARTE.maerkteArt)return;
 Promise.all([skript('preise.js','AT3PREISE'),holeJson('sprache/preise-en.json')]).then(function(r){var T=r[1];MK_GRUPPEN.forEach(function(g){T['kurz.'+g]=t('maerkte.kurz.'+g)});['cheap','fair','dear'].forEach(function(a){T['ampel.'+a]=t('markt.ampel.'+a)});
  window.AT3PREISE.start({karte:KARTE,knopfNach:mk,T:T,gruppen:MK_GRUPPEN,vorAn:function(){MAERKTE=false;mk.setAttribute('aria-pressed','false');var sk=$('suchtKnopf');if(SUCHT_AN&&sk){SUCHT_AN=false;sk.setAttribute('aria-pressed','false')}}})}).catch(function(e){console.warn('preise.js:',e)})}
// N15d2: Preisschild antippen: Kopfzeile, große Preiskurve der gewählten Gruppe, darunter die Markttabelle (offen)
function preisSchild(k,name,s){var P=window.AT3PREISE,gid=P.gruppe(),tip={k:k,preis:gid};ORT_LETZT=tip;REICH_HTML=STR_HTML='';window.AT3SPIEL.angetippt='preisSchild:'+k;window.AT3SPIEL.preisSchild={k:k,name:name,gruppe:gid,id:s&&s.id,ampel:s&&s.ampel,p:s&&s.p};
 ORT_HTML='<b>'+esc(P.kopf(name,s))+'</b>';infoZeigen();
 KARTE.markt(k).then(function(m){if(ORT_LETZT!==tip||!m)return;var v=m.verlauf;window.AT3SPIEL.preisSchild.tage=v?v.p[0].length:0;
  ORT_HTML+=v?'<div class="preiskurveGross" style="margin:4px 0">'+P.kurve(v,gid,true)+'<br><span class="leise">'+esc(P.tx('p.kurve.titel',{ware:t('maerkte.kurz.'+gid),n:v.p[0].length}))+'</span></div>':'<br><span class="leise">'+esc(P.tx('p.kurve.leer'))+'</span>';
  var h=marktHtml(m);if(h)ORT_HTML+=h.replace('<details class="flur markt">','<details class="flur markt" open>');infoZeigen()},function(){})}
// N15e5: Schalter „Addiction“ neben „Markets“ (sucht.js): die Marktschilder zeigen dann Abhängige in % und das häufigste Vice, die Info die Welt-Statistik;
// Antippen eines Schilds zeigt die Sucht des Orts. Schließt „Markets“ aus und umgekehrt. Grundstellung aus. Notausschalter ?n15e5=0
var SUCHT_AN=false;
function suchtAnschliessen(){var mk=$('maerkteKnopf');if(!mk||mk.dataset.aus||!KARTE.maerkteArt||!KARTE.suchtStat||/[?&]n15e5=0/.test(location.search))return;
 skript('sucht.js','AT3SUCHT').then(function(){return window.AT3SUCHT.init({json:holeJson,markt:KARTE.markt,stat:KARTE.suchtStat,esc:esc,zahl:function(n){return window.AT3ORTE?window.AT3ORTE.zahl(n):String(n)}})}).then(function(ok){
  if(!ok||$('suchtKnopf'))return;var S=window.AT3SUCHT,b=document.createElement('button');b.id='suchtKnopf';b.type='button';b.className='knopf klein';b.textContent=S.t('w.knopf');b.setAttribute('aria-pressed','false');b.hidden=mk.hidden;
  mk.insertAdjacentElement('afterend',b);var alt=mk.onclick;
  mk.onclick=function(){if(SUCHT_AN){SUCHT_AN=false;b.setAttribute('aria-pressed','false');KARTE.maerkteArt('markt');MAERKTE=KARTE.maerkte(false)}if(alt)alt.apply(this,arguments)};
  b.onclick=function(){SUCHT_AN=!SUCHT_AN;b.setAttribute('aria-pressed',SUCHT_AN?'true':'false');window.AT3SPIEL.sucht={an:SUCHT_AN};
   KARTE.maerkteArt(SUCHT_AN?'sucht':'markt');MAERKTE=KARTE.maerkte(SUCHT_AN);mk.setAttribute('aria-pressed','false');if(!SUCHT_AN)return;
   var tip={sucht:'welt'};ORT_LETZT=tip;REICH_HTML=STR_HTML='';ORT_HTML='<p class="leise">'+esc(S.t('s.laedt'))+'</p>';infoZeigen();
   KARTE.suchtStat(null,true).then(function(a){if(ORT_LETZT!==tip)return;var st=a&&a.stat;window.AT3SPIEL.suchtStat={welt:true,orte:st?st.orte:0,einw:st?st.einw:0,hooked:st?st.hooked:0,vices:st?st.vices.length:0,ms:st?st.ms:null};
    ORT_HTML=S.statHtml(st,S.t('s.titelWelt'));infoZeigen()},function(){})}},function(e){console.warn('sucht.js:',e)})}
function suchtSchild(k,name,s){var tip={k:k,sucht:1},S=window.AT3SUCHT;ORT_LETZT=tip;REICH_HTML=STR_HTML='';window.AT3SPIEL.angetippt='suchtSchild:'+k;window.AT3SPIEL.suchtSchild={k:k,name:name,id:s&&s.id,p:s&&s.p};
 ORT_HTML='<b>'+esc(S.t('w.schild',{ort:name,v:s&&s.id||'–'}))+'</b>';infoZeigen();
 KARTE.markt(k).then(function(m){if(ORT_LETZT!==tip||!m)return;var h=stadtHtml(m.stadt);if(h)ORT_HTML+=h.replace('<details class="flur markt">','<details class="flur markt" open>');infoZeigen()},function(){})}
// N5b: Ort neben dem angetippten Punkt: voller Name, Größe, Einwohner, Leitgebäude (Notausschalter ?n5b=0: der Bildkern schickt keinen Ort)
// N5c: dazu seine Außenposten und Gehöfte aus der Umgebung, die der Bildkern mitschickt (aussenposten.js; Notausschalter ?n5c=0)
function infoZeigen(){$('weltInfo').innerHTML=REICH_HTML+STR_HTML+ORT_HTML}
// N5d: Straße unter dem Finger: Rang, beide Orte, Bauweise, Haltepunkt mit Spruch, Zoll an die unterste Herrschaft (Notausschalter ?n5d=0: der Bildkern schickt keine)
var STR_HTML='';
// N15d3: Straßen steigen und fallen mit dem Verkehr (strassenrang.js). Abweichungen vom Weltkern merken und an die Karte geben; Antippen zeigt Verkehr, Wechsel und Aussicht. Notausschalter ?n15d3=0
var SR_AUS=/[?&]n15d3=0/.test(location.search), SR_M=new Map(), SR_T=null;
function srAlle(){var L=[];SR_M.forEach(function(a,k){L.push(k,a)});return Int32Array.from(L)}
function beiStrassenRang(d){if(SR_AUS)return;if(d.voll)SR_M.clear();for(var i=0;i<d.buf.length;i+=2)SR_M.set(d.buf[i],d.buf[i+1]);if(KARTE&&KARTE.strRang)KARTE.strRang(d.buf)}
function srZeile(s){if(SR_AUS||!s||s.k==null||!KERN||!KERN.strasseInfo)return;var tip=window.AT3SPIEL.strasse;Promise.all([KERN.strasseInfo(s.k),SR_T||(SR_T=holeJson('sprache/strassenrang-en.json'))]).then(function(r){var a=r[0],T=r[1];
  if(!a||window.AT3SPIEL.strasse!==tip)return;function x(k,p){return esc(T[k].replace(/\{(\w+)\}/g,function(_,n){return p&&p[n]!=null?p[n]:''}))}var L=[a.misst?x('r.misst'):a.verkehr<.5?x('r.leer'):x('r.verkehr',{n:Math.round(a.verkehr)})];
  if(a.ab)L.push(x(a.ab>0?'r.auf':'r.ab',{rang:t('strasse.rang.'+(s.rang0||s.rang)),tag:a.seit+1}));else if(a.seit>=0)L.push(x('r.wieder',{tag:a.seit+1}));
  if(a.druck>2)L.push(x('r.steigt',{n:a.rest}));else if(a.druck<-2)L.push(x('r.faellt',{n:a.rest}));tip.verkehr=a;STR_HTML+='<br><span class="leise">'+L.join(' ')+'</span>';infoZeigen()},function(e){console.warn('Straßenrang:',e)})}
function strasseHtml(s,L){if(!s)return '';window.AT3SPIEL.strasse={rang:s.rang,a:s.an,b:s.bn,bau:s.bau,halt:s.halt,zelle:s.zelle};
 var h='<br><b>'+esc(t('strasse.zeile',{rang:t('strasse.rang.'+s.rang),a:s.an,b:s.bn,bau:t('strasse.bau.'+s.bau)}))+'</b>';
 if(s.halt)h+='<br><span class="leise">'+esc(t('strasse.halt.'+s.halt))+'</span>';
 var H=window.AT3HERRSCHAFT;if(H&&L&&L.length&&s.einheit)h+='<br><span class="leise">'+esc(t('strasse.besitz',{herr:H.name(L[0],t)}))+'</span>';return h}
// N7b2: Lader für Ortsdaten und Herrscher (vorher in ortTipp und reichTipp, jetzt auch für die Stadtkarte; je einmal je Sitzung)
function ortLaden(){return ORL||(ORL=new Promise(function(ok,no){if(window.AT3ORTE)return ok();var s=document.createElement('script');s.src='orte.js?v='+V;s.onload=ok;s.onerror=function(){ORL=null;no(new Error('orte.js'))};document.head.appendChild(s)})
  .then(function(){return window.AT3POSTEN?null:new Promise(function(ok){var s=document.createElement('script');s.src='aussenposten.js?v='+V;s.onload=s.onerror=ok;document.head.appendChild(s)})})   // N5c: Außenposten (fehlt die Datei, bleibt die Ortskarte wie N5b)
  .then(function(){return Promise.all(['daten/gebaeude.json','daten/rezepte.json','daten/kulturen.json'].map(holeJson))}).then(function(d){return window.AT3ORTE.daten(d[0],d[1],d[2])}).catch(function(e){ORL=null;throw e}))}
function hrLaden(){return HRL||(HRL=Promise.all([['herrschaften.js','AT3HERRSCHAFT'],['herrscher.js','AT3HERRSCHER']].map(function(q){return new Promise(function(ok,no){if(window[q[1]])return ok();var s=document.createElement('script');s.src=q[0]+'?v='+V;s.onload=ok;s.onerror=function(){HRL=null;no(new Error(q[0]))};document.head.appendChild(s)})})))}
// N7b2 (27.11.2026): einfache Stadtkarte beim Antippen eines Orts (Fernstufen, Globus, Ortsfläche in der Kartenansicht): Name, Größe mit Einwohnern, Vorsteher
// und Herr (Herrscher der Herrschaft, zu der der Ort gehört; herrscher.js aus Seed und Nummer). Rechnung beim Antippen im Hauptkern, wenige Mikrosekunden.
var STADT_LETZT=null;
function stadtKarte(r,haus,hafen,auf,zus){if(!r)return;STADT_LETZT=r;var tip=r;Promise.all([ortLaden(),hrLaden().catch(function(){return null})]).then(function(x){if(tip!==STADT_LETZT)return;
 var D=x[0],O=window.AT3ORTE,P=window.AT3HERRSCHER,b=O.bilanz(WSEED,r,D,r.einwZ),name=O.voll(b,t),gr=O.groesseName(r.g,t),e=r.kette&&r.kette[0],vor=null,herr=null;
 if(P&&!P.AUS&&e){vor=P.vorsteher(WSEED,r.k,r.art||1,e);herr=P.herrscher(WSEED,e)}
 var vw=vor?P.titelName(vor,t):'',hw=herr?P.titelName(herr,t):'',witz=t('stadt.witz.'+r.g);
 window.AT3SPIEL.stadtKarte={k:r.k,name:name,g:r.g,groesse:gr,einwohner:b.einwohner,vorsteher:vw,herr:hw};window.AT3SPIEL.angetippt='stadt:'+r.k;
 $('karte').innerHTML='<b>'+esc(name)+'</b><br>'+esc(t('stadt.zeile',{groesse:gr,leute:O.zahl(b.einwohner)}))+'<br>'+esc(vw?t('stadt.vorsteher',{wer:vw}):t('stadt.keinVorsteher'))+
  '<br>'+esc(hw?t('stadt.herr',{wer:hw}):t('stadt.niemand'))+'<br><span class="leise">'+esc(witz)+'</span>'+(LEUTE_AUS||!KERN||!KERN.leute?'':'<br><button class="knopf klein" id="leuteKnopf">'+esc(t('leute.knopf'))+'</button>');
 if($('leuteKnopf'))$('leuteKnopf').onclick=function(){var zu=zus||{};zus=null;leuteOeffnen({k:r.k,ort:name,kette:r.kette||[],herr:hw,punkt:r.punkt,person:zu.person||null,reich:zu.reich})};      // AP5: zus = gleich die Person oder Herrschaft zeigen
 if(haus&&$('leuteKnopf')){KARTE.hausMarke(haus);leuteOeffnen({k:r.k,ort:name,kette:r.kette||[],herr:hw,punkt:r.punkt,haus:haus})}   // N9a2: Wohnhaus angetippt → seine Bewohner
 if(MP_O)MP_O.stadtKarte($('karte'),{k:r.k,name:name,punkt:r.punkt});d1Karte(r.k);if(auf&&$('leuteKnopf'))$('leuteKnopf').click();   // N19: „Remember“ und Öffnen aus My Places   // D1
 sprich(name+'. '+gr+'. '+(hw?t('stadt.herr',{wer:hw})+'. ':'')+witz);if(hafen)hafenZeile(hafen,name)},function(){})}
// D1: Ruf je Stadt mit Gründen auf der Stadtkarte (stadtruf.js, Zahlen aus dem Weltkern, nichts gespeichert). Schließt der Spieler „The Pecking Order“, wird neu gefragt (vielleicht hat er gerade jemanden bestochen). Notausschalter ?d1=0
var D1_AUS=/[?&]d1=0(?![0-9])/.test(location.search);
function d1Karte(k){if(D1_AUS||!KERN||!KERN.leute)return;skript('stadtruf.js','AT3STADTRUF').then(function(){return window.AT3STADTRUF.karte($('karte'),k,{kern:KERN,json:holeJson,esc:esc})}).catch(function(x){console.warn('Town standing:',x)})}
document.addEventListener('click',function(e){var b=e.target&&e.target.id==='leuteZu'&&$('d1Ruf');if(b)d1Karte(+b.dataset.k)});
// N9b: Stadtansicht „The Pecking Order“ (stadtansicht.js, erst beim ersten Antippen des Knopfs geladen; Leute aus dem Weltkern über KERN.leute). Notausschalter ?n9b=0
var LEUTE_AUS=/[?&](n9b|n9a)=0/.test(location.search), LEUTE_L=null;
// N10a2: „Deal with it“ in der Stadtansicht (dealwithit.js + handlungen.js + politik.js, erst beim ersten Öffnen geladen). Gold bucht der Weltkern (Befehl dwi). Notausschalter ?dealWithIt=0 / ?n10a2=0
var SF_AUS=/[?&](n10d2b2|n10d2b|n10d2)=0/.test(location.search);   // N10d2b2
var LB_AUS=/[?&](n10e3b?|n10e2b?)=0/.test(location.search), LUP_BUCH=false;   // N10e3b: Buch und Handlungen des Lupanars
var DWI_AUS=/[?&](dealWithIt|n10a2)=0/.test(location.search), DWI_O={laden:function(){return skript('politik.js','AT3POLITIK').then(function(){return skript('nachfolge.js','AT3NACHFOLGE')}).then(function(){return skript('handlungen.js','AT3HANDLUNG')}).then(function(){return skript('hundehatz.js','AT3HUNDEHATZ')}).then(function(){return HZ_AUS?null:skript('hatzzug.js','AT3HATZZUG').then(function(){return window.AT3HATZZUG.laden(holeJson)})}).then(function(){return skript('handlungen-n10d.js','AT3HANDLUNG_N10D')}).then(function(){return skript('handlungen-n10d2.js','AT3HANDLUNG_N10D2')}).then(function(){return skript('handlungen-n10d3.js','AT3HANDLUNG_N10D3')}).then(function(){return skript('handlungen-n10d4.js','AT3HANDLUNG_N10D4')}).then(function(){return ANG_AUS?null:skript('angriff.js','AT3ANGRIFF').then(function(){return skript('angriffzug.js','AT3ANGRIFFZUG')}).then(function(){return skript('beute.js','AT3BEUTE')})}).then(function(){return skript('dealwithit.js','AT3DWI')}).then(function(){window.AT3DWI.kampfQuelle=function(){return anschluss().then(function(KA){return{KA:KA,v:V}})};if(window.AT3HANDLUNG_N10D3&&window.AT3HANDLUNG_N10D3.spiel)window.AT3HANDLUNG_N10D3.spiel({befehl:function(a,w){return KERN.befehl(a,w)},quelle:window.AT3DWI.kampfQuelle,seed:function(){return WSEED}});      // N10d3b: Rekrut in den eigenen Ludus
return window.AT3DWI.laden(holeJson)}).then(function(){return SF_AUS?null:skript('sabotagefolgen.js','AT3SABFOLGEN').then(function(){window.AT3SABFOLGEN.verbinde({markt:function(k,l){return KARTE&&KARTE.sabotage?KARTE.sabotage(k,l):null}});return window.AT3SABFOLGEN.laden(holeJson)}).catch(function(x){console.warn('Sabotage-Folgen:',x)})}).then(function(){return LB_AUS?null:skript('lupanarbuch.js','AT3LUPBUCH').then(function(){return window.AT3LUPBUCH.spiel({json:holeJson,befehl:function(a,w){return KERN.befehl(a,w)},lupanar:function(){return LUP_M}})}).catch(function(x){console.warn('Lupanar-Buch:',x)})}).then(function(){if(window.AT3HANDLUNG_N10D4)window.AT3HANDLUNG_N10D4.haken(window.AT3DWI)}).then(function(){return I16_AUS?null:i16Laden().then(function(){return window.AT3BUECHER.spiel({json:holeJson,karte:function(m){return KARTE.hebel16c(m)},markt:function(k){return KARTE.markt(k)},meld:function(){return HEB_M},H:function(){return window.AT3DWI._ui.H}})}).catch(function(x){console.warn('Books:',x)})})},   // I16b: Lügenbücher (buecher.js), nur mit Marktkern   // N15e4b: Anfixen (handlungen-n10d4.js), Haken zuletzt   // N10e3b: Einladen und Druck aus dem Buch (lupanarbuch.js)   // N10d2b2: Sabotage-Folgen im Marktkern, Außenposten (sabotagefolgen.js)   // N10c2: Nachfolge (Tote), Hunde hetzen, Kampfanschluss
 gold:function(){return medGold()},befehl:function(w){return KERN.befehl('dwi',w)},angriff:function(w){return KERN.befehl('angriff',w)},hatz:function(w){return KERN.befehl('hatz',w)}};      // N10c2b1: Meute läuft hin      // N10b2: Angriff
// I16b Lügenbücher (buecher.js): Der Spielstand (Meldung at3:buecher aus dem Weltkern) ist die Wahrheit, der Marktkern bekommt die Liste je Spieltag und bei jeder Änderung; ist er noch nicht so weit, gleich noch einmal.
// Notausschalter ?i16=0: kein Menü, keine Zitate, und der Marktkern bekommt eine leere Liste (keine Wirkung), die Bücher bleiben gespeichert.
var I16_AUS=/[?&]i16=0(?![0-9])/.test(location.search)||N16C_AUS(),I16_K='',I16_W=0;
function N16C_AUS(){return /[?&](n16c|n15a)=0/.test(location.search)}
function i16Laden(){return skript('buecher.js','AT3BUECHER').then(function(){return window.AT3BUECHER.laden(holeJson)})}
function i16Abgleich(){var S=window.AT3SPIEL&&window.AT3SPIEL.buecher,L=S&&S.l||[],k=L.length?S.tag+'|'+L.map(function(b){return b.q}).join():'';if(k===I16_K||N16C_AUS())return;clearTimeout(I16_W);
 (L.length?i16Laden():Promise.resolve()).then(function(){if(!KARTE||!KARTE.hebel16c)return null;return KARTE.hebel16c({h:'buecher',l:I16_AUS||!L.length?[]:window.AT3BUECHER.markt(L)})}).then(function(a){if(a&&a.hebel){I16_K=k;window.AT3SPIEL.i16=a.hebel}else I16_W=setTimeout(i16Abgleich,3000)},function(e){console.warn('Books:',e)})}
window.addEventListener('at3:buecher',function(e){window.AT3SPIEL=window.AT3SPIEL||{};window.AT3SPIEL.buecher=e.detail;i16Abgleich()});
// N10b2: Trupp am Ziel → fragen: ansehen (Kampffenster) oder nur Ergebnis (Kampfkern), Folgen mit angriffErgebnis in den Weltkern (angriffzug.js). Notausschalter ?n10b2=0
var ANG_AUS=/[?&](n10b2|n10b)=0/.test(location.search), ANG_O=null;
// N10b2b1: Karawane (Verkehr) und Außenposten (Ortsinfo) als Ziel auf der Weltkarte (angriffziel.js, erst beim ersten Antippen geladen). Notausschalter ?n10b2b=0
var ZIEL_AUS=ANG_AUS||DWI_AUS||/[?&]n10b2b=0/.test(location.search), ZIEL_TIP=null;
function zielO(){return{kern:KERN,esc:esc,json:holeJson,seed:WSEED,laden:function(){return DWI_O.laden().then(function(){return skript('stadtfigur.js','AT3STADTFIGUR')})},gold:medGold,befehl:DWI_O.befehl,angriff:DWI_O.angriff}}
// N16a Wirtschaft manipulieren: Knopf unter der Markttabelle des Orts, Fenster aus wirtschaftshebel.js, Meldung des Weltkerns (hebel.js) weiterreichen. Notausschalter ?n16a=0
var HEB_AUS=/[?&]n16a=0/.test(location.search),HEB_TIP=null,HEB_M=null;
function hebelKnopf(k,name,m){if(HEB_AUS||k==null||!m||!m.gruppen||!m.gruppen.length||!KARTE||!KARTE.hebel)return '';HEB_TIP={k:k,name:name};return '<button type="button" class="knopf klein" id="hebelKnopf">Play the market</button>'}
function beiHebel(d){HEB_M=d.meld||null;window.AT3SPIEL.hebelMeld=HEB_M;if(window.AT3HEBELUI)window.AT3HEBELUI.beiMeld(HEB_M)}
function hebelAnschliessen(){if(HEB_AUS)return;$('weltInfo').addEventListener('click',function(e){if(!e.target||e.target.id!=='hebelKnopf'||!HEB_TIP)return;var x=HEB_TIP;
 skript('wirtschaftshebel.js','AT3HEBELUI').then(function(){window.AT3HEBELUI.beiMeld(HEB_M);return window.AT3HEBELUI.oeffnen({karte:KARTE,befehl:KERN.befehl,json:holeJson,esc:esc,gold:medGold,meld:function(){return HEB_M},sprich:sprich},x)},function(err){console.warn('Play the market:',err)})})}
// N16c2: Hebel aus hebel-n16c.js (Marktkern) im Spiel: „Dirty tricks“ am Ort (Gerücht, Speicher, Brunnen, Mode) und „Bribe the carter“ an der Karawane (hebel-n16c-ui.js). ?n16c2=0 aus
var N16C2_AUS=/[?&](n16c2|n16c)=0/.test(location.search),N16C2_TIP=null;
function tricksKnopf(k,name,m,tip){if(N16C2_AUS||DWI_AUS||k==null||!m||!m.gruppen||!m.gruppen.length||!KARTE||!KARTE.hebel16c)return '';N16C2_TIP={k:k,name:name,tip:tip,gruppen:m.gruppen.map(function(x){return{id:x.id,name:x.name}})};return ' <button type="button" class="knopf klein" id="tricksKnopf">Dirty tricks</button>'}
function n16c2Laden(){return skript('hebel-n16c-ui.js','AT3HEBEL16CUI').then(function(){return window.AT3HEBEL16CUI.laden(holeJson)})}
function n16c2Anschliessen(){if(N16C2_AUS)return;var W=$('weltInfo');W.addEventListener('click',function(e){var x=e.target;if(!x)return;var U=window.AT3HEBEL16CUI;
 if(x.id==='tricksKnopf'&&N16C2_TIP){var c=N16C2_TIP,basis=ORT_HTML;n16c2Laden().then(function(){if(ORT_LETZT!==c.tip)return;window.AT3HEBEL16CUI.ortOeffnen({k:c.k,name:c.name,gruppen:c.gruppen,karte:KARTE.hebel16c,befehl:function(w){return KERN.befehl('dwi',w)},gold:medGold,meld:function(){return HEB_M},esc:esc,
   heim:function(){return KERN.leute?KERN.leute({frage:'ziel',k:c.k|0,dwi:1}).then(function(r){return r&&r.ort&&r.ort.dwi?r.ort.dwi.heim:null}):null},ruhm:sb17Ruhm,zeige:function(h){if(ORT_LETZT!==c.tip)return;ORT_HTML=basis+h;infoZeigen()}})},function(err){console.warn('Dirty tricks:',err)});return}
 if(x.id==='umlKnopf'&&UE_K){var k=UE_K,basis2=UE_BASIS;DWI_O.laden().then(function(){return skript('handlungen-n10d2b.js','AT3UEBERFALL')}).then(function(){return window.AT3UEBERFALL.laden(holeJson)}).then(n16c2Laden).then(function(){if(ORT_LETZT!==k.tip)return;
   window.AT3HEBEL16CUI.karaOeffnen({a:k.a,e:k.e,wachen:window.AT3UEBERFALL.wachen(k.a),karte:KARTE.hebel16c,befehl:function(w){return KERN.befehl('dwi',w)},gold:medGold,meld:function(){return HEB_M},esc:esc,zeige:function(h){if(ORT_LETZT!==k.tip)return;ORT_HTML=basis2+h;infoZeigen()}})},function(err){console.warn('Bribe the carter:',err)});return}
 if(U&&x.closest){var b=x.closest('[data-n16c]');if(b&&b.tagName!=='SELECT'){U.ortKlick(b);return}b=x.closest('[data-n16u]');if(b)U.karaKlick(b)}});
 W.addEventListener('change',function(e){var U=window.AT3HEBEL16CUI;if(U&&e.target&&e.target.dataset&&e.target.dataset.n16c==='g')U.ortWahl(e.target)})}
function zielAnschliessen(){if(ZIEL_AUS)return;$('weltInfo').addEventListener('click',function(e){if(e.target&&e.target.id==='raubKnopf'&&RZ4_TIP&&raubAn())raubOrt(RZ4_TIP).then(function(O){if(O)return raubOeffnen({ort:O})}).catch(function(x){console.warn('Plunder:',x)})});      /* RZ4 */$('weltInfo').addEventListener('click',function(e){if(!e.target||e.target.id!=='zielKnopf'||!ZIEL_TIP)return;var x=ZIEL_TIP;
 skript('angriffziel.js','AT3ANGRIFFZIEL').then(function(){var Z=window.AT3ANGRIFFZIEL;return x.art==='karawane'?Z.oeffneKarawane(zielO(),x.x):Z.oeffnePosten(zielO(),x.x)},function(err){console.warn('Deal with it:',err)})})}
// N10c2b1: Meute am Ziel → im Kampfkern kämpfen (ohne Frage, wie N10c2a), Folgen mit hatzErgebnis in den Weltkern (hatzzug.js); Hunde auf der Karte. Notausschalter ?n10c2b=0
var HZ_AUS=/[?&](n10c2b|n10c2|hundeHetzen)=0/.test(location.search);
function hzMeld(){var Z=GLAD&&GLAD.hz;if(KARTE&&KARTE.meute)KARTE.meute(HZ_AUS||DWI_AUS||!Z?[]:Z.zug.map(function(t){return{q:t.q,x0:t.x0,y0:t.y0,x:t.x,y:t.y,ab:t.ab,an:t.an,t:t.t,heim:t.heim,zu:t.zu,ort:t.ort,ziel:t.ziel.name,hunde:t.hunde.map(function(e){return{id:e[0],name:e[1],stufe:e[2],seed:e[3]}})}}));
 if(HZ_AUS||DWI_AUS||!Z||!Z.zug.some(function(t){return t.zu===1}))return;
 DWI_O.laden().then(function(){if(!window.AT3HATZZUG)return;window.AT3HATZZUG.melden(GLAD,{kern:KERN,json:holeJson,quelle:window.AT3DWI.kampfQuelle,sprich:sprich,info:function(s){$('weltInfo').textContent=s}})},function(e){console.warn('Hatz:',e)})}
// N10c2b1: eigenen Hund auf der Karte antippen → Hundekarte mit Kampfwerten aus der 1.0-Erzeugung (Kampfkern, gleicher Seed wie in der Hatz)
function hundKarte(h){var e=$('karte'),tip='hund:'+h.hund.id;window.AT3SPIEL.angetippt=tip;var zw=h.zw||null;      // N10c2b2a: aus dem Zwinger mit Hatzen und Bissen
 DWI_O.laden().then(function(){var Z=window.AT3HATZZUG;if(!Z||window.AT3SPIEL.angetippt!==tip)return;e.innerHTML=Z.hundKarte(h,null,zw,esc);window.AT3SPIEL.hund={id:h.hund.id,werte:null};
  return anschluss().then(function(KA){return KA.erzeuge(Z.erzeugeWunsch(h.hund),'',V)}).then(function(T){if(window.AT3SPIEL.angetippt!==tip)return;var k=T&&T.blau&&T.blau[0]&&T.blau[0].kaempfer;
   e.innerHTML=Z.hundKarte(h,k,zw,esc);if(zw&&window.L4HUNDERENNEN)window.L4HUNDERENNEN.knopf(e,null,'h:'+h.hund.id);if(zw&&window.L4FORMBUCH)window.L4FORMBUCH.karte(e,'h:'+h.hund.id);window.AT3SPIEL.hund={id:h.hund.id,werte:k&&k.g?k.g.stats:null};sprich(h.zu===3?Z.tx('hz.k.daheim'):Z.tx('hz.k.hin',{name:h.ziel,ort:h.ort}))})})
 .catch(function(x){console.warn('Hund:',x)})}
// N10c2b2a: Zwinger am Ludus (The Kennels, Bild kennels, Platz aus gladiatoren.js zgPlatz). Antippen: Hunde des Zwingers (Spielstand, sonst Startmeute aus dem Seed
// wie dealwithit.js zwinger), wer mit der Meute unterwegs ist, Antippen eines Hunds zeigt die Hundekarte. Bild lädt erst, wenn der Zwinger steht. Notausschalter ?n10c2b2=0
var ZW_AUS=HZ_AUS||DWI_AUS||/[?&]n10c2b2=0/.test(location.search);
function zwFest(){if(ZW_AUS||!GLAD||!GLAD.zwinger)return[];SPAET.kennels=1;spaetObjekt('kennels');return[{art:'kennels',x:GLAD.zwinger.x+2,y:GLAD.zwinger.y+2,anl:1}]}
// NK8 (NAHANSICHT_FAHRPLAN.md): die Hunde, die gerade wirklich im Zwinger sind (ohne die mit der Meute unterwegs), für den Hof der Nahansicht (gk/nah/bauten.js). platz = Stelle in der ganzen Liste
function zwingerDa(){return DWI_O.laden().then(function(){var weg={};(GLAD&&GLAD.hz?GLAD.hz.zug:[]).forEach(function(t){t.hunde.forEach(function(d){weg[d[0]]=1})});
 return zwListe().map(function(d,i){return{id:d.id,name:d.name,seed:d.seed>>>0,stufe:d.stufe|0,platz:i}}).filter(function(d){return!weg[d.id]})})}
function zwingerKarte(){var e=$('karte');window.AT3SPIEL.angetippt='kennels';
 DWI_O.laden().then(function(){var Z=window.AT3HATZZUG,DW=window.AT3DWI,H=DW&&DW._ui.H;if(!Z||window.AT3SPIEL.angetippt!=='kennels')return;
  var L=zwListe(),weg={};
  (GLAD&&GLAD.hz?GLAD.hz.zug:[]).forEach(function(t){t.hunde.forEach(function(d){weg[d[0]]=1})});
  var h='<b>'+esc(Z.tx('zw.titel'))+'</b><br><span class="leise">'+esc(Z.tx('zw.info'))+'</span><br>'+esc(Z.tx('zw.hunde',{n:L.length,max:Z.MAXH}))+'<br>';
  if(!L.length)h+='<span class="leise">'+esc(Z.tx('zw.leer'))+'</span><br>';
  L.forEach(function(d,i){h+='<button class="knopf klein" data-zw="'+i+'">'+esc(Z.tx('zw.hund',{name:d.name,stufe:d.stufe|0,hatz:d.hatz|0,biss:d.biss|0}))+(weg[d.id]?' · '+esc(Z.tx('zw.weg')):'')+'</button><br>'});
  h+='<span class="leise">'+esc(Z.tx('zw.start'))+'</span><br><span class="leise">'+esc(Z.tx('zw.mehr'))+'</span><br><button class="knopf klein" id="zwZu">'+esc(Z.tx('zw.zu'))+'</button>';
  e.innerHTML=h;$('zwZu').onclick=function(){window.AT3SPIEL.angetippt=null;e.textContent=''};
  Array.prototype.forEach.call(e.querySelectorAll('[data-zw]'),function(b){b.onclick=function(){var d=L[+b.getAttribute('data-zw')];if(!d)return;
   var t=(GLAD&&GLAD.hz?GLAD.hz.zug:[]).filter(function(x){return x.hunde.some(function(y){return y[0]===d.id})})[0];
   hundKarte({hund:{id:d.id,name:d.name,stufe:d.stufe|0,seed:d.seed>>>0},zu:t?t.zu:3,ziel:t?t.ziel.name:'',ort:t?t.ort:'',zw:[d.id,d.name,d.seed,d.stufe,d.hatz|0,d.biss|0]})}});
  sprich(Z.tx('zw.titel'));if(window.L4HUNDERENNEN)window.L4HUNDERENNEN.knopf(e,$('zwZu'));fangKnopf();wfKnopf();thKnopf();bmKnopf();futterZeile()},function(err){console.warn('Kennels:',err)})}
// B9: Futter der Tiere (tierfutter.js, Meldung des Einkaufs WAREN.ek.tf) als Zeile in der Zwingerkarte. Notausschalter ?b9=0
function futterZeile(){var tf=WAREN&&WAREN.ek&&WAREN.ek.tf;if(!tf||/[?&]b9=0/.test(location.search))return;skript('tierfutter.js','AT3TIERFUTTER').then(function(){var zu=$('zwZu'),s=window.AT3TIERFUTTER.zeile(tf);if(window.AT3SPIEL.angetippt!=='kennels'||!zu||!s||$('zwFutter'))return;
 var p=document.createElement('span');p.className='leise';p.id='zwFutter';p.textContent=s;zu.parentNode.insertBefore(p,zu);zu.parentNode.insertBefore(document.createElement('br'),zu)},function(x){console.warn('Futter:',x)})}
// N10c2b2c: Hunde fangen (hundfang.js, Septimus Rabies aus 1.0): Knopf an der Zwingerkarte öffnet den Karren. Notausschalter ?n10c2b2c=0
var FANG_AUS=ZW_AUS||/[?&]n10c2b2c=0/.test(location.search);
function zwListe(){var DW=window.AT3DWI,H=DW&&DW._ui.H;return H&&H.hunde&&H.hunde.spiel?DW.zwinger(GLAD&&GLAD.zw,H.hunde.spiel,GLAD&&GLAD.wseed||WSEED):[]}
function fangKnopf(){if(FANG_AUS)return;skript('hundfang.js','AT3HUNDFANG').then(function(){return window.AT3HUNDFANG.laden(holeJson)}).then(function(){var zu=$('zwZu');if(window.AT3SPIEL.angetippt!=='kennels'||!zu||$('zwFang'))return;
 var b=document.createElement('button');b.className='knopf klein';b.id='zwFang';b.textContent=window.AT3HUNDFANG.tx('hf.knopf');zu.parentNode.insertBefore(b,zu);zu.parentNode.insertBefore(document.createElement('br'),zu);b.onclick=fangOeffnen;
 if(!window.AT3HUNDFANG.HV_AUS&&window.AT3HUNDFANG.verkaufen){var v=document.createElement('button');v.className='knopf klein';v.id='zwVerkauf';v.textContent=window.AT3HUNDFANG.tx('hv.knopf');zu.parentNode.insertBefore(v,zu);zu.parentNode.insertBefore(document.createElement('br'),zu);v.onclick=verkaufOeffnen}},function(x){console.warn('Hundefang:',x)})}      // N10c2b2b: Knopf „Sell dogs“
// N10c2b2b: Hunde verkaufen (hundfang.js verkaufen, Regel 24: nur fangen und verkaufen). Septimus Rabies kauft am Zwinger an. Notausschalter ?n10c2b2b=0
function verkaufOeffnen(){window.AT3HUNDFANG.verkaufen({el:$('karte'),kern:KERN,esc:esc,json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s},zwinger:zwListe,zurueck:zwingerKarte,
 gespeichert:function(){return !!(GLAD&&GLAD.zw)},weg:function(){var w={};(GLAD&&GLAD.hz?GLAD.hz.zug:[]).forEach(function(t){t.hunde.forEach(function(d){w[d[0]]=1})});return w},
 weiter:function(f){var z0=GLAD&&GLAD.zw?GLAD.zw.length:-1,n=0;(function warte(){if(++n>20||(GLAD&&GLAD.zw&&GLAD.zw.length!==z0))return f();setTimeout(warte,150)})()},
 angetippt:function(t){if(t!==undefined)window.AT3SPIEL.angetippt=t;return window.AT3SPIEL.angetippt}}).catch(function(x){console.warn('Hunde verkaufen:',x)})}
// T3a: Wildfang (wildfang.js, Fallensteller Mamercus Snare): Knopf an der Zwingerkarte öffnet das Fallenbrett. Notausschalter ?t3a=0
var WF_AUS=ZW_AUS||/[?&]t3a=0/.test(location.search);
function wfKnopf(){if(WF_AUS)return;skript('wildfang.js','AT3WILDFANG').then(function(){return window.AT3WILDFANG.laden(holeJson)}).then(function(){var zu=$('zwZu');if(window.AT3SPIEL.angetippt!=='kennels'||!zu||$('zwWf'))return;
 var b=document.createElement('button');b.className='knopf klein';b.id='zwWf';b.textContent=window.AT3WILDFANG.tx('wf.knopf');zu.parentNode.insertBefore(b,zu);zu.parentNode.insertBefore(document.createElement('br'),zu);
 b.onclick=function(){window.AT3WILDFANG.brett({el:$('karte'),kern:KERN,esc:esc,json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s},zurueck:zwingerKarte,
  angetippt:function(t){if(t!==undefined)window.AT3SPIEL.angetippt=t;return window.AT3SPIEL.angetippt}}).catch(function(x){console.warn('Wildfang:',x)})}},function(x){console.warn('Wildfang:',x)})}
// T3c: Beastmaster-Mission (beastmaster.js, Varro Fang): Knopf an der Zwingerkarte, Jagd auf echte Wölfe, Streuner und Löwen. Notausschalter ?t3c=0
// T6c: Tiere an Orte verkaufen oder schenken (tierhandel.js, Makler Gnaeus Muzzle): Knopf an der Zwingerkarte. Notausschalter ?t6c=0
var TH_AUS=WF_AUS||/[?&]t6c=0/.test(location.search);
function thKnopf(){if(TH_AUS||!KERN.leute)return;skript('tierhandel.js','AT3TIERHANDEL').then(function(){return window.AT3TIERHANDEL.laden(holeJson)}).then(function(){var zu=$('zwZu');if(window.AT3SPIEL.angetippt!=='kennels'||!zu||$('zwTh'))return;
 var b=document.createElement('button');b.className='knopf klein';b.id='zwTh';b.textContent=window.AT3TIERHANDEL.tx('th.knopf');zu.parentNode.insertBefore(b,zu);zu.parentNode.insertBefore(document.createElement('br'),zu);
 b.onclick=function(){window.AT3TIERHANDEL.fenster({el:$('karte'),kern:KERN,esc:esc,json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s},zurueck:zwingerKarte,
  angetippt:function(t){if(t!==undefined)window.AT3SPIEL.angetippt=t;return window.AT3SPIEL.angetippt}}).catch(function(x){console.warn('Tierhandel:',x)})}},function(x){console.warn('Tierhandel:',x)})}
var BM_AUS=WF_AUS||/[?&]t3c=0/.test(location.search);
function bmKnopf(){if(BM_AUS)return;skript('hundfang.js','AT3HUNDFANG').then(function(){return skript('beastmaster.js','AT3BEAST')}).then(function(){return window.AT3BEAST.laden(holeJson)}).then(function(){var zu=$('zwZu');if(window.AT3SPIEL.angetippt!=='kennels'||!zu||$('zwBm'))return;
 var b=document.createElement('button');b.className='knopf klein';b.id='zwBm';b.textContent=window.AT3BEAST.tx('bm.knopf');zu.parentNode.insertBefore(b,zu);zu.parentNode.insertBefore(document.createElement('br'),zu);
 b.onclick=function(){window.AT3BEAST._ui.sel=-1;window.AT3BEAST.brett({el:$('karte'),kern:KERN,anschluss:anschluss,V:V,esc:esc,json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s},zurueck:zwingerKarte,
  angetippt:function(t){if(t!==undefined)window.AT3SPIEL.angetippt=t;return window.AT3SPIEL.angetippt}}).catch(function(x){console.warn('Beastmaster:',x)})}},function(x){console.warn('Beastmaster:',x)})}
function fangOeffnen(){window.AT3HUNDFANG._ui.sel=-1;window.AT3HUNDFANG.karren({el:$('karte'),kern:KERN,anschluss:anschluss,V:V,esc:esc,json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s},pause:arenaPause,weiter:arenaWeiter,      // TF9
 zwinger:zwListe,zurueck:zwingerKarte,angetippt:function(t){if(t!==undefined)window.AT3SPIEL.angetippt=t;return window.AT3SPIEL.angetippt}}).catch(function(x){console.warn('Hundefang:',x)})}
function angMeld(){if(ANG_AUS||DWI_AUS||!GLAD||!GLAD.ang||!GLAD.ang.zug.some(function(t){return t.zu===1}))return;
 DWI_O.laden().then(function(){return skript('stadtfigur.js','AT3STADTFIGUR')}).then(function(){if(!window.AT3ANGRIFFZUG)return;ANG_O=ANG_O||{kern:KERN,anschluss:anschluss,json:holeJson,V:V,pause:arenaPause,weiter:arenaWeiter,esc:esc,sprich:sprich,
  info:function(s){$('weltInfo').textContent=s},CTX:window.AT3DWI.CTX};window.AT3ANGRIFFZUG.melden(GLAD,ANG_O)},function(e){console.warn('Angriff:',e)})}
// TF8 Suchtrupp (suchlauf.js, TIERFANG_FAHRPLAN.md): Fund → Fernrohr → Kampf → Buchung → Heimkehr. Geladen erst mit dem ersten Trupp. Notausschalter ?tf8=0, ?tf=0
var SUL_AUS=/[?&]tf(8|3a?)?=0(?![0-9])/.test(location.search),SUL_O=null,SUL_M=null;
if(!SUL_AUS)window.addEventListener('at3:suche',function(ev){SUL_M=ev.detail;if(!window.AT3SUCHLAUF&&!(SUL_M&&SUL_M.trupp))return;
 skript('suchlauf.js','AT3SUCHLAUF').then(function(){SUL_O=SUL_O||{kern:KERN,anschluss:anschluss,json:holeJson,skript:skript,V:V,esc:esc,sprich:sprich,info:function(s){$('weltInfo').textContent=s}};window.AT3SUCHLAUF.meld(SUL_M,SUL_O)},function(e){console.warn('Search party:',e)})});
// WL10 Wegelagerer (weglauf.js, WEGELAGERER_FAHRPLAN.md): jemand kommt → Fernrohr → Kampf → Beute, Zeugen, Alarm, Umzug. Geladen erst mit der ersten Bande. Notausschalter ?wl10=0, ?wl=0
if(!/[?&]wl(10|2|3)?=0(?![0-9])/.test(location.search))(function(){var M=null,A=null;window.addEventListener('at3:wegelager',function(ev){M=ev.detail;if(!M)return;
 skript('weglauf.js','AT3WEGLAUF').then(function(){A=A||{kern:KERN,anschluss:anschluss,json:holeJson,skript:skript,V:V,esc:esc,sprich:sprich,info:function(s){$('weltInfo').textContent=s}};window.AT3WEGLAUF.meld(M,A)},function(e){console.warn('Ambush:',e)})})})();
// N18c5 Teil B: Antreten in fremden Arenen (fremdarena-ui.js, Weltkern fremdarena.js): Knopf in der Stadtansicht (o.fa), Frage bei der Ankunft, Ruhm +3 nach Sieg. Notausschalter ?n18c5=0
var FA_AUS=/[?&]n18c5=0/.test(location.search), FA_O=null, FA_L=null;
function faLaden(){if(FA_AUS)return Promise.reject(new Error('aus'));return FA_L||(FA_L=skript('fremdarena.js','AT3FREMDARENA').then(function(){return skript('hausregel.js','AT3HAUSREGEL')}).then(function(H){return window.AT3HAUSREGEL.laden(holeJson)}).then(function(){return skript('kampfkauf.js','AT3KAMPFKAUF').then(function(K){return window.AT3KAMPFKAUF.laden(holeJson)}).catch(function(e){console.warn('P3:',e)})}).then(function(){return skript('fremdarena-ui.js','AT3FREMDARENAUI')}).then(function(){return window.AT3FREMDARENAUI.laden(holeJson)}).catch(function(e){FA_L=null;throw e}))}
// AP5: Arenaliste und Arenakarte (arenakarte.js, ARENAPARK_FAHRPLAN.md): ein Fenster für Missionstafel, Arena-Park auf der Weltkarte und Town Arena; gerechnet im Bildkern (Frage „arena“). Notausschalter ?ap=0, ?ap5=0
var AK_AUS=/[?&]ap5?=0(&|$)/.test(location.search), AK_O=null;
function akO(){return AK_O||(AK_O={json:holeJson,esc:esc,nach:$('feld'),glad:function(){return GLAD},heim:function(){return mpParks()[0]||null},fa:faLaden,faAn:!FA_AUS,sprich:sprich,befehl:function(w){return KERN.befehl('fremdKampf',w)},
 frage:function(d){var H=window.AT3HAUSREGEL;if(H)d.regeln=H.zeigt();/* AP8b */return KARTE.frage('arena',d).then(function(a){if(!a||a.fehlt)throw new Error('no map');if(a.fehler)throw new Error(a.fehler);window.AT3SPIEL.arenenUs=a.us;return a.arena})},
 zeige:function(a){var l=a.lage;for(var i=0;i<24;i++){var c=KARTE.kamera();if(!c.globus&&c.lod<=1)break;KARTE.zoom(-1)}KARTE.zeigeAuf(l?l.x+l.w/2:a.punkt[0],l?l.y+l.h/2:a.punkt[1]);$('weltInfo').textContent=a.name;try{$('welt').scrollIntoView({block:'start',behavior:'smooth'})}catch(x){}},
 stadt:function(k,zus){return l4Stadt(k).then(function(r){if(r)stadtKarte(r,null,null,true,zus)})}})}
function arenaOeffnen(k){if(AK_AUS||!KARTE)return Promise.resolve(false);return skript('arenakarte.js','AT3ARENAKARTE').then(function(){return k==null?window.AT3ARENAKARTE.liste(akO()):window.AT3ARENAKARTE.oeffnen(akO(),k)}).catch(function(e){console.warn('Arenas:',e);return false})}
// AW2: Seite „Kampf wählen“ (kampfwahl.js, TURNIER_FAHRPLAN.md): öffnet sich statt der Arenaliste bei der Mission „Away Fixture“; die Liste bleibt über All. Notausschalter ?aw2=0, ?aw=0 (auch wenn ap, ap5, ap6 oder ap11 aus ist)
var AW2_AUS=AK_AUS||FA_AUS||/[?&](aw2?|ap6|ap11)=0(&|$)/.test(location.search);
function kampfDatei(){return skript('stadtfigur.js','AT3STADTFIGUR').then(function(){return skript('herrscher.js','AT3HERRSCHER')}).then(function(){return skript('kampfwahl.js','AT3KAMPFWAHL')})}
function kampfO(){var a=akO();return{json:holeJson,v:V,glad:a.glad,kern:KERN,frage:a.frage,heim:a.heim,fa:a.fa,anschluss:anschluss,befehl:a.befehl,alle:function(){arenaOeffnen(null)},info:function(x){$('weltInfo').textContent=x}}}
function kampfWahl(){return kampfDatei().then(function(){return window.AT3KAMPFWAHL.auf(kampfO())})}
// 24.12.2026: Dateien und Arenen für „Kampf wählen“ schon im ruhigen Ludus holen, einmal, 6 s nach den ersten Gladiatoren. Notausschalter ?awvor=0
var KW_VOR=AW2_AUS||/[?&]awvor=0(&|$)/.test(location.search);
function kampfVor(){if(KW_VOR||!KARTE||!GLAD||!GLAD.fa||GLAD.fa.aus||!mpParks()[0])return;KW_VOR=true;setTimeout(function(){kampfDatei().then(function(){return window.AT3KAMPFWAHL.vorladen(kampfO())}).catch(function(e){console.warn('Pick a fight ahead:',e)})},6000)}
function faMeld(){if(FA_AUS||!GLAD||!GLAD.fa||GLAD.fa.aus)return;kampfVor();if(window.AT3KAMPFWAHL)window.AT3KAMPFWAHL.neu();if(window.AT3FREMDARENAUI)window.AT3FREMDARENAUI.neu();if(window.AT3ARENAKARTE)window.AT3ARENAKARTE.neu();if(!(GLAD.fa.zug||[]).some(function(t){return t.zu===1}))return;
 skript('stadtfigur.js','AT3STADTFIGUR').then(function(){return skript('herrscher.js','AT3HERRSCHER')}).then(faLaden).then(function(){FA_O=FA_O||{kern:KERN,anschluss:anschluss,json:holeJson,V:V,pause:arenaPause,weiter:arenaWeiter,esc:esc,sprich:sprich,
  info:function(s){$('weltInfo').textContent=s},ruhm:function(n){if(!SB17_AUS)RUHM.s+=n}};FA_O.wseed=GLAD&&GLAD.wseed>>>0;window.AT3FREMDARENAUI.melden(GLAD,FA_O)},function(e){console.warn('Away fixture:',e)})}
// N18c4: Turniere zwischen den eigenen Parks (parkturnier-ui.js): Frage bei fälligem Turnierkampf, Folgekämpfe ohne Frage, Satz am Ende. Notausschalter ?n18c4=0
var TU_AUS=/[?&]n18c4=0|[?&]n18a=0/.test(location.search), TU_O=null, TU_L=null;      // N18c4
function tuLaden(){if(TU_AUS)return Promise.reject(new Error('aus'));return TU_L||(TU_L=skript('parkturnier-ui.js','AT3PARKTURNIERUI').then(function(){return window.AT3PARKTURNIERUI.laden(holeJson)}).catch(function(e){TU_L=null;throw e}))}
function tuMeld(){var U=GLAD&&GLAD.tu;if(TU_AUS||!U||U.aus||!(U.t||U.letzt||window.AT3PARKTURNIERUI))return;      // N18c4
 tuLaden().then(function(){TU_O=TU_O||{kern:KERN,anschluss:anschluss,json:holeJson,V:V,pause:arenaPause,weiter:arenaWeiter,esc:esc,sprich:sprich,info:function(s){$('weltInfo').textContent=s}};window.AT3PARKTURNIERUI.melden(GLAD,TU_O)},function(e){console.warn('Park tournament:',e)})}
// B19 Teil C: Freiwillige aus dem Publikum (freiwillige-ui.js, Texte sprache/freiwillige-en.json): Fenster „Liquid Courage“ (Knopf in den Karten von Beer Tent/Wine Stall,
// Fighting Pit, Theater und Arena), Zeile in der Gästekarte. Erst geladen, wenn die Meldung fw liefert (GLAD.fw oder Parkbericht/Parkbetrieb). Notausschalter ?b19=0
var FW_AUS=/[?&]b19=0/.test(location.search), FW_L=null;
function fwDaten(){var pb=GLAD&&GLAD.arena&&GLAD.arena.pb;return FW_AUS||!GLAD?null:GLAD.fw||pb&&(pb.fw||pb.betrieb&&pb.betrieb.fw)||null}
function fwLaden(){if(FW_AUS)return Promise.reject(new Error('aus'));return FW_L||(FW_L=skript('freiwillige-ui.js','AT3FREIWILLIGEUI').then(function(){return window.AT3FREIWILLIGEUI.laden(holeJson)}).catch(function(e){FW_L=null;throw e}))}
function fwMeld(){var d=fwDaten();if(d)fwLaden().then(function(U){U.neu(d)},function(e){console.warn('Liquid Courage:',e)})}
function fwKnopf(){return !fwDaten()?'':'<br><button type="button" class="knopf klein" id="fwKnopf">'+esc(window.AT3FREIWILLIGEUI?window.AT3FREIWILLIGEUI.knopf():'Liquid Courage')+'</button>'}
function fwKarte(id){if(/^(stall-(beer|wine)|fighting-pit(-ost|-nord|-west)?|theater-(vorn|hinten)(-i)?)$/.test(id)&&fwDaten())$('karte').insertAdjacentHTML('beforeend',fwKnopf())}
function fwBesucher(k){if(FW_AUS||!fwDaten()||k.id<0x40000000||!KERN||!KERN.leute)return;var d=fwDaten(),gid=k.id&0x3fffffff,g=d.gs&&d.gs[gid];      // Gast (Nummer im Parkbetrieb): aus der Meldung (gs) oder Frage 'fw' an den Weltkern
 Promise.all([fwLaden(),g?{gast:{ang:g[0],pegel:g[1],wartet:g[2]}}:KERN.leute({frage:'fw',gid:gid})]).then(function(r){var z=r[1]&&r[1].gast&&r[0].gastZeile(r[1].gast),e=$('besZeile');
  if(z&&e&&window.AT3SPIEL.angetippt==='besucher:'+k.id&&!$('fwZeile'))e.insertAdjacentHTML('afterend','<br><span class="leise" id="fwZeile">'+esc(z)+'</span>')},function(){})}
document.addEventListener('click',function(e){if(e.target&&e.target.id==='fwKnopf')fwLaden().then(function(U){return U.oeffnen({befehl:function(a,w){KERN.befehl(a,w)},daten:fwDaten,json:holeJson,nach:$('feld'),sprich:sprich})}).catch(function(x){console.warn('Liquid Courage:',x)})});
function leuteOeffnen(o){if(!FA_AUS&&GLAD&&GLAD.fa&&!GLAD.fa.aus)o.fa={laden:faLaden,befehl:function(w){return KERN.befehl('fremdKampf',w)}};      // N18c5
 if(!AK_AUS&&!/[?&]ap0=0/.test(location.search))o.arena=arenaOeffnen;      // AP5
 (LEUTE_L||(LEUTE_L=new Promise(function(ok,no){if(window.AT3STADTANSICHT)return ok();var s=document.createElement('script');s.src='stadtansicht.js?v='+V;s.onload=ok;s.onerror=function(){LEUTE_L=null;no(new Error('stadtansicht.js'))};document.head.appendChild(s)})))
 .then(function(){return /[?&]n9c=0/.test(location.search)?null:skript('stadtfigur.js','AT3STADTFIGUR').catch(function(e){console.warn('Stadtfiguren:',e)})})      // N9c: Figuren und Profile
 .then(function(){o.kern=KERN;o.t=t;o.esc=esc;o.seed=WSEED;o.zahl=function(n){return window.AT3ORTE?window.AT3ORTE.zahl(n):String(n)};o.json=holeJson;o.P=window.AT3HERRSCHER;o.H=window.AT3HERRSCHAFT;o.nach=$('feld');o.zeigeHeim=heimZeigen;o.schild=function(L){if(KARTE){KARTE.hausText(L);hausFrei();setTimeout(hausFrei,200)}};o.F=window.AT3STADTFIGUR;if(!DWI_AUS)o.dwi=DWI_O;if(!VBUI_AUS&&KARTE&&KARTE.markt)o.verbote=function(k,el,still,herr){return verboteUi().then(function(U){return U?U.stadt(el,KARTE.markt(k),still,herr):false})};   /* N15e2b */o.bild=function(gs){return anschluss().then(function(KA){return KA.leutebild({gs:gs},'',V)})};o.nah=function(){return skript('nahaufnahme.js','AT3NAH').then(function(){return window.AT3NAH})};o.nahBild=function(w){return anschluss().then(function(KA){return KA.nahbild(w,'',V)})};   /* GS3a */return window.AT3STADTANSICHT.oeffnen(o)},function(e){console.warn('Stadtansicht:',e)})}
 // N9a2: „Show home“: Karte zum Ort (nah), dann beim Bildkern nach Haus q fragen, bis der Stadtplan da ist; hinschauen und das Haus mit einer Raute hervorheben
var HEIM_NR=0;
// SD6: Im Stadtbild leuchtet genau dieses Haus (stadt/karte.js marke), auch Werkstatt (bau) und Schlafplatz (strasse, platz); text = Zeilen auf dem Schild. Ohne Ortspunkt (Ort aus einer Herrschaft) zuerst nachfragen.
function hausFrei(n){var L=KARTE&&KARTE.hausLage(),cv=$('weltCv');if(!L){if((n|0)<20)setTimeout(function(){hausFrei((n|0)+1)},100);return}      // liegt das Haus unter einem Kasten: in die Mitte des freien Teils der Karte schieben
 var r=cv.getBoundingClientRect(),f=(r.width||1)/cv.width,x=r.left+(L.x+L.w/2)*f,y=r.top+(L.y+L.h/2)*f,X=0,Y=0,m=0;if(document.elementFromPoint(x,y)===cv)return;
 for(var i=1;i<16;i++)for(var j=1;j<16;j++){var u=innerWidth*i/16,v=innerHeight*j/16;if(document.elementFromPoint(u,v)===cv){X+=u;Y+=v;m++}}if(m>12)KARTE.schieben(X/m-x,Y/m-y)}
function heimZeigen(k,w,punkt,text){if(!KARTE||!w||(w.art!=='haus'&&w.art!=='bau'&&w.art!=='strasse'))return Promise.resolve(false);
 if(!punkt)return KARTE.frage('stadt',{k:k}).then(function(a){return heimHin(k,w,a&&a.ort&&a.ort.punkt||null,text)});return heimHin(k,w,punkt,text)}
function heimHin(k,w,punkt,text){var fr=w.art==='bau'?'bau':'haus',H6={k:k,id:w.id,q:w.q,text:text};if(w.art==='strasse')H6={k:k,platz:w.platz|0,text:text};   // N9c2: auch der frühere Arbeitsplatz (Frage bau)
 var nr=++HEIM_NR;KARTE.hausMarke(null);
 for(var i=0;i<24;i++){var c=KARTE.kamera();if(!c.globus&&c.lod<=1)break;KARTE.zoom(-1)}if(punkt)KARTE.zeigeAuf(punkt[0],punkt[1]);
 try{(window.AT3VB&&AT3VB.an&&AT3VB.vb2?$('welt'):$('weltCv')).scrollIntoView({block:'center'})}catch(x){}window.AT3SPIEL.heim={k:k,id:w.id,q:w.q,sucht:true};KARTE.hausMarke(H6);
 return new Promise(function(ok){var n=0;(function suche(){if(nr!==HEIM_NR)return ok(false);KARTE.frage(fr,{k:k,hid:w.id,q:w.q,n:w.n}).then(function(a){if(nr!==HEIM_NR)return ok(false);
  if(a&&a.haus){var h=a.haus;KARTE.zeigeAuf(h.x+h.w/2,h.y+h.h/2);KARTE.hausMarke(Object.assign({},h,{q:w.q,text:text}));window.AT3SPIEL.heim={k:k,id:w.id,q:w.q,x:h.x,y:h.y,w:h.w,h:h.h,m:h.m,M:h.M};return ok(true)}
  var p6=KARTE.hausWo(H6);if(p6&&p6.x!=null){KARTE.zeigeAuf(p6.x,p6.y);window.AT3SPIEL.heim={k:k,id:w.id,q:w.q,platz:H6.platz,x:p6.x,y:p6.y,w:0,h:0};return ok(true)}      // SD6: Markt, Forum, Schlafplatz stehen nur im Bild
  if(a&&a.da&&p6||++n>60){KARTE.hausMarke(null);window.AT3SPIEL.heim={k:k,id:w.id,q:w.q,fehlt:true,ohne:!!(a&&a.ohne)};return ok(false)}setTimeout(suche,500)})})()})}
// N9c2: Herkunft eines Gladiators (herkunft.js, erst beim ersten Antippen geladen): Geschichte, früheres Wohnhaus und Arbeitsplatz im Herkunftsort. Notausschalter ?n9c2=0
var HER_AUS=/[?&]n9c2=0/.test(location.search);
function herkunftOeffnen(k,gl){skript('herkunft.js','AT3HERKUNFT').then(function(){return window.AT3HERKUNFT.oeffnen({el:$('karte'),kern:KERN,json:holeJson,esc:esc,zelle:gl.her.ortId,pid:k.id,zeige:heimZeigen,
 zurueck:function(){KARTE&&KARTE.hausMarke(null);personKarte.still=true;personKarte(k)}})}).then(function(R){if(R)window.AT3SPIEL.angetippt='herkunft:'+k.id},function(e){console.warn('Herkunft:',e)})}
function ortTipp(r){ORT_HTML='';if(!r)return;var tip=r;
 ortLaden()
 .then(function(D){if(tip!==ORT_LETZT)return;var O=window.AT3ORTE,b=O.bilanz(WSEED,r,D,r.einwZ),AP=window.AT3POSTEN,b0=r.g0!=null&&r.g0!==r.g?O.bilanz(WSEED,Object.assign({},r,{g:r.g0}),D):b,PO=AP&&!AP.AUS&&r.umg?AP.posten(WSEED,b0,r.umg,D,r.punkt,r.fremd):null;   // N7c2: Größe und Einwohner zur Spielzeit, Posten nach der Grundgröße
  b.posten=PO||[];
  window.AT3SPIEL.ort={name:O.voll(b,t),g:r.g,einwohner:b.einwohner,leit:b.leit.map(function(l){return l.id}),posten:PO?PO.map(function(p){return p.id}):null};
  ORT_HTML='<br><b>'+esc(O.zeile(b,t))+'</b>'+(PO?'<br>'+esc(AP.kurzListe(PO,t)):'');
  if(!ZIEL_AUS&&PO&&PO.length&&r.k!=null){var onm=b.roh&&b.roh.name||'';ZIEL_TIP={art:'posten',x:{k:r.k,ort:onm,liste:PO,namen:PO.map(function(p){return AP.name(p,onm,t)})}};RZ4_TIP=r;ORT_HTML+='<br>'+(raubAn()?'<button type="button" class="knopf klein" id="raubKnopf">Plunder a place here</button> ':'')+'<button type="button" class="knopf klein" id="zielKnopf">Deal with an outpost</button>'}   // N10b2b1: Außenposten als Ziel
  infoZeigen();
  // N6b4b2: Ortsbilanz der Landwirtschaft (Bedarf, Ernte, Zukauf, Überschuss je Ware; landwirtschaft.js, 10–30 µs je Ort; Notausschalter ?flur=0)
  if(!/[?&]flur=0/.test(location.search))landwLaden().then(function(LD){if(tip!==ORT_LETZT)return;var o=window.AT3LANDW.ausBilanz(LD,b);
   window.AT3SPIEL.ort.flur={felder:o.felder,stufe:o.stufe.id,fehl:o.fehl,ueber:o.ueber,waren:o.zeilen.length};ORT_HTML+=flurHtml(o,LD);infoZeigen()},function(){});
  // N15a: Markt des Orts vom Marktkern (Preis je Warengruppe, Vorrat, Angebot, Bedarf; Notausschalter ?n15a=0)
  if(KARTE&&KARTE.markt&&r.k!=null)KARTE.markt(r.k).then(function(m){if(tip!==ORT_LETZT||!m)return;window.AT3SPIEL.ort.markt={tag:m.tag,gruppen:m.gruppen.map(function(x){return{id:x.id,p:x.p,ampel:x.ampel,fehl:x.fehl}})};
   if(m.stadt)window.AT3SPIEL.ort.stadt=m.stadt;ORT_HTML+=marktHtml(m)+hebelKnopf(r.k,window.AT3SPIEL.ort.name,m)+tricksKnopf(r.k,window.AT3SPIEL.ort.name,m,tip)+stadtHtml(m.stadt);infoZeigen()},function(){});   // N15c. N16a: Knopf „Play the market“: Stufen, Elendsviertel, Vices
  // N13b: Reisende des Orts vom Weltkern (weg, zu Gast, auf dem Weg hierher; reisegruende.js, Notausschalter ?n13b=0)
  if(KERN.reiseOrt&&r.k!=null)KERN.reiseOrt(r.k).then(function(m){if(tip!==ORT_LETZT||!m||!m.zahlen)return;window.AT3SPIEL.ort.reise=m.zahlen;ORT_HTML+=reiseHtml(m.zahlen)+(m.soldaten?soldHtml(m.soldaten):'');if(m.soldaten)window.AT3SPIEL.ort.soldaten=m.soldaten;infoZeigen();   // N13c: Soldaten
   // N15b2a: Ladung der Händler an den echten Reisen (Weltkern: wer kommt und geht; Marktkern: was sie tragen und an Zoll zahlen)
   var HO=m.handel;if(HO&&KARTE&&KARTE.ladung&&HO.schl&&HO.schl.length)KARTE.ladung(HO.schl).then(function(l){if(tip!==ORT_LETZT||!l||!l.ladung)return;
    window.AT3SPIEL.ort.handel={kommen:HO.nKommen,gehen:HO.nGehen,ladung:l.ladung,tag:l.tag};ORT_HTML+=zugHtml(HO,l.ladung,m.tick);infoZeigen()},function(){})},function(){})},function(){})}
// N15b2a: aufklappbare Liste der Händler, die kommen und gehen: Art, Strecke, Ladung (Ware und Menge), Zoll, Ankunft bzw. Abfahrt (echte Zeit aus dem Weltkern)
function zugHtml(HO,L,tick){var TG=12000,rows=HO.kommen.concat(HO.gehen),h='<details class="flur markt"><summary>'+esc(t('zug.zeile',{k:HO.nKommen,g:HO.nGehen}))+'</summary><table><tr><th>'+esc(t('zug.wer'))+'</th><th>'+esc(t('zug.weg'))+'</th><th>'+esc(t('zug.ladung'))+'</th><th>'+esc(t('zug.zoll'))+'</th><th>'+esc(t('zug.wann'))+'</th></tr>',
  voll=0,zg=0;
 rows.forEach(function(x,i){var e=L[i],kommt=i<HO.kommen.length,last;
  if(!e)last='<span class="leise">'+esc(t('zug.st.unbekannt'))+'</span>';
  else if(e.st===0&&e.waren.length){voll++;zg+=e.zoll;last=esc(e.waren.map(function(w){return w.name+' '+flurZahl(w.m)}).join(', '))}
  else last='<span class="leise">'+esc(t('zug.st.'+(e.st===2?'fehde':e.st===3?'kein':e.st===4?'beraubt':e.st===5?'bande':'leer')))+'</span>';
  var wann=kommt?(x.an>=0?t('zug.an',{tag:Math.floor(x.an/TG)}):'–'):(x.ab>tick?t('zug.ab',{tag:Math.floor(x.ab/TG)}):t('zug.unterwegs'));
  h+='<tr><td>'+esc(t('zug.art.'+x.gi+(x.rueck?'r':'')))+'</td><td>'+esc(e?e.vonName+' → '+e.nachName:'?')+'</td><td>'+last+'</td><td>'+(e&&e.zoll>0.05?flurZahl(e.zoll):'–')+'</td><td>'+esc(wann)+'</td></tr>'});
 var mehr=HO.nKommen+HO.nGehen-rows.length;
 return h+'</table>'+(mehr>0?'<span class="leise">'+esc(t('zug.mehr',{n:mehr}))+'</span><br>':'')+'<span class="leise">'+esc(t(voll?(zg>0.05?'zug.witz.zoll':'zug.witz.voll'):'zug.witz.leer'))+'</span></details>'}
// N13c: eine Zeile Soldaten (Garnison und Truppenart, draußen je Art, zu Gast, im Anmarsch) und ein Spruch
function soldHtml(o){if(!o.garnison&&!o.wegM&&!o.gastM&&!o.kommenM)return '';
 var g=function(M){return Object.keys(M).sort(function(a,b){return M[b]-M[a]||(a<b?-1:1)}).map(function(k){return t('sold.art.'+k)+' '+M[k]}).join(', ')},
  L=[t('sold.garnison',{n:o.garnison,truppe:t('sold.truppe.'+o.truppe)})+(o.sitz?' '+t('sold.sitz'):'')];
 if(o.wegM)L.push(t('sold.weg',{n:o.wegM,g:g(o.weg)}));if(o.gastM)L.push(t('sold.gast',{n:o.gastM,g:g(o.gast)}));if(o.kommenM)L.push(t('sold.kommen',{n:o.kommenM,g:g(o.kommen)}));
 var top=Object.keys(o.weg).sort(function(a,b){return o.weg[b]-o.weg[a]})[0]||Object.keys(o.kommen)[0]||'none';
 return '<br>'+esc(L.join(' · '))+'<br><span class="leise">'+esc(t('sold.witz.'+top))+'</span>'}
// N13b: eine Zeile Reisende (je Gruppe die häufigsten Gründe) und ein Spruch
function reiseHtml(o){if(!o.wegN&&!o.gastN&&!o.kommenN)return '<br><span class="leise">'+esc(t('reise.keiner'))+'</span>';
 var g=function(M){return Object.keys(M).sort(function(a,b){return M[b]-M[a]||(a<b?-1:1)}).slice(0,3).map(function(k){return t('reise.grund.'+k)+' '+M[k]}).join(', ')},
  L=[];if(o.wegN)L.push(t('reise.weg',{n:o.wegN,g:g(o.weg)}));if(o.gastN)L.push(t('reise.gast',{n:o.gastN,g:g(o.gast)}));if(o.kommenN)L.push(t('reise.kommen',{n:o.kommenN,g:g(o.kommen)}));
 var top=Object.keys(o.weg).sort(function(a,b){return o.weg[b]-o.weg[a]})[0]||Object.keys(o.gast)[0]||'village';
 return '<br>'+esc(L.join(' · '))+'<br><span class="leise">'+esc(t('reise.witz.'+top))+'</span>'}
// N15a: aufklappbare Markttabelle. Kopf: teuerste und billigste Gruppe; je Gruppe Preis (Ampel), Vorrat, Angebot, Bedarf, Fehlmenge je Spieltag; darunter Einzelwaren
// N15b1: Händler, Zoll und Sperren unter der Markttabelle (Mittel der letzten Tage aus handel.js)
function handelHtml(H){if(!H)return '';var h='<p class="leise">'+esc(t(H.zoll>=0.5?'handel.zoll':'handel.zoll0',{satz:Math.round(H.satz*100),binnen:Math.round(H.binnen*100),gold:flurZahl(H.zoll),herr:t('handel.sys.'+(H.sys||'none'))}));
 if(H.sperrWaren&&H.sperrWaren.length)h+=' '+esc(t('handel.verbot',{waren:H.sperrWaren.join(', ')}));
 if(H.gesperrt>0.05)h+=' '+esc(t('handel.fehde',{n:flurZahl(H.gesperrt)}));
 if(H.bandeProm>0&&!/[?&]b13=0/.test(location.search))h+=' '+esc(t(H.bande>0.05?'handel.bande':'handel.bande0',{n:flurZahl(H.bande),p:Math.max(1,Math.round(H.bandeProm/10))}));   // B13: Banden auf den Straßen ab hier
 return h+'</p>'}
function marktHtml(m){var G=m.gruppen.slice().sort(function(a,b){return b.p-a.p||(a.id<b.id?-1:1)});if(!G.length)return '';var KV=m.verlauf&&window.AT3PREISE?window.AT3PREISE:null;   // N15d2: Spalte Preiskurve
 var teuer=G.filter(function(x){return x.ampel==='dear'}).length,billig=G.filter(function(x){return x.ampel==='cheap'}).length,
  kopf=t('markt.zeile',{tag:m.tag,teuer:G[0].name,billig:G[G.length-1].name,nt:teuer,nb:billig}),
  h='<details class="flur markt"><summary>'+esc(kopf)+'</summary><table><tr><th>'+esc(t('markt.gruppe'))+'</th><th>'+esc(t('markt.preis'))+(KV?' <span class="leise">'+esc(KV.tx('p.spalte',{n:m.verlauf.p[0].length}))+'</span>':'')+'</th><th>'+esc(t('markt.vorrat'))+'</th><th>'+esc(t('markt.an'))+'</th><th>'+esc(t('markt.be'))+'</th><th>'+esc(t('markt.fehl'))+'</th>'+(m.handel?'<th>'+esc(t('handel.ein'))+'</th><th>'+esc(t('handel.aus'))+'</th>':'')+'</tr>';
 G.forEach(function(x){h+='<tr><td>'+esc(x.name)+'</td><td class="'+(x.ampel==='dear'?'schlecht':x.ampel==='cheap'?'gut':'')+'">'+flurZahl(x.preis)+' <span class="leise">'+esc(t('markt.ampel.'+x.ampel))+'</span>'+(KV?'<br>'+KV.kurve(m.verlauf,x.id,false):'')+'</td><td>'+flurZahl(x.v)+'</td><td>'+(x.an>1e-9?flurZahl(x.an):'–')+'</td><td>'+(x.be>1e-9?flurZahl(x.be):'–')+'</td><td>'+(x.fehl>1e-9?'<b>'+flurZahl(x.fehl)+'</b>':'–')+'</td>'+(m.handel?'<td>'+(x.ein>0.05?flurZahl(x.ein):'–')+'</td><td>'+(x.aus>0.05?flurZahl(x.aus):'–')+'</td>':'')+'</tr>'});
 h+='</table>'+handelHtml(m.handel);
 if(m.waren&&m.waren.length){h+='<table><tr><th>'+esc(t('flur.ware'))+'</th><th>'+esc(t('markt.preis'))+'</th><th>'+esc(t('markt.an'))+'</th><th>'+esc(t('markt.be'))+'</th></tr>';
  m.waren.forEach(function(w){h+='<tr><td>'+esc(w.name)+'</td><td>'+flurZahl(w.preis)+'</td><td>'+(w.an>1e-9?flurZahl(w.an):'–')+'</td><td>'+(w.be>1e-9?flurZahl(w.be):'–')+'</td></tr>'});h+='</table>'}
 return h+'<span class="leise">'+esc(t(teuer>billig?'markt.witz.teuer':'markt.witz.billig'))+'</span></details>'+ereHtml(m)}
// B11d: laufendes Ereignis des Orts (ortsereignisse.js; Text früh geladen). Notausschalter ?b11=0
if(!/[?&]b11=0/.test(location.search))setTimeout(function(){skript('ortsereignisse.js','AT3EREIGNIS').then(function(){window.AT3EREIGNIS.hole(holeJson)}).catch(function(){})},3000);
function ereHtml(m){var s=m.er&&window.AT3EREIGNIS?window.AT3EREIGNIS.satz(m.er,t('ere.hier')):'';return(s?'<p><b>'+esc(s)+'</b></p>':'')+tbHtml(m)}
// T6d: ferne Tierbestände um den Ort (tierbestand.js, Stufen aus dem Marktkern). Notausschalter ?t6d=0
if(!/[?&]t6d=0/.test(location.search))setTimeout(function(){skript('tierbestand.js','AT3TIERBESTAND').then(function(){window.AT3TIERBESTAND.hole(holeJson)}).catch(function(){})},3000);
function tbHtml(m){var s=m.tb&&window.AT3TIERBESTAND?window.AT3TIERBESTAND.zeile(m.tb):'';return s?'<p class="leise">'+esc(s)+'</p>':''}
// N15c: Stände (Versorgung, Laune, Auf- und Abstieg), Elendsviertel und Vices des Orts aus der Stadtrechnung (stadtrechnung.js im Marktkern, Notausschalter ?n15c=0)
function stadtHtml(S){if(!S||!S.staende||!S.staende.length)return '';var P=function(x){return Math.round(x*100)+' %'},el=S.elend||{},ab=0,
  h='<details class="flur markt"><summary>'+esc(t('stadtr.zeile',{l:Math.round(S.laune),a:Math.round(S.arbeit),el:el.n>0.5?t('stadtr.zeile.el',{n:Math.round(el.n)}):''}))+'</summary><table><tr><th>'+esc(t('stadtr.stand'))+'</th><th>'+esc(t('stadtr.leute'))+'</th><th>'+esc(t('stadtr.grund'))+'</th><th>'+esc(t('stadtr.zusatz'))+'</th><th>'+esc(t('stadtr.laune'))+'</th><th>'+esc(t('stadtr.abh'))+'</th><th>'+esc(t('stadtr.zug'))+'</th></tr>';
 S.staende.forEach(function(x){if(x.mob<-0.02)ab++;h+='<tr><td>'+esc(x.name)+'</td><td>'+Math.round(x.eff)+'</td><td class="'+(x.grund<0.5?'schlecht':x.grund>=0.9?'gut':'')+'">'+P(x.grund)+'</td><td>'+P(x.zusatz)+'</td><td>'+Math.round(x.laune)+'</td><td>'+(x.abh>0.05?flurZahl(x.abh)+' %':'–')+'</td><td>'+(x.mob>0.005?esc(t('stadtr.auf'))+' '+P(x.mob):x.mob<-0.005?esc(t('stadtr.ab'))+' '+P(-x.mob):'–')+'</td></tr>'});
 h+='</table>';if(el.art)h+='<p>'+esc(t('stadtr.elend.'+el.art,{n:Math.round(el.n),t:el.tenements}))+(el.abh>0.05?' '+esc(t('stadtr.elend.abh',{a:flurZahl(el.abh)})):'')+'</p>';   // N15e1a: Sucht im Elendsviertel
 if(S.vices&&S.vices.length){h+='<table><tr><th>'+esc(t('stadtr.vice'))+'</th><th>'+esc(t('stadtr.abh'))+'</th><th>'+esc(t('stadtr.vzug'))+'</th><th>'+esc(t('stadtr.entzug'))+'</th><th>'+esc(t('stadtr.problem'))+'</th></tr>';
  S.vices.forEach(function(v){h+='<tr><td>'+esc(v.name)+(v.ban?' <b class="schlecht">'+esc(t('stadtr.bann'))+'</b>':'')+'</td><td>'+flurZahl(v.abh)+' %</td><td>'+P(v.zug)+'</td><td>'+(v.entzug>0.05?'<b>'+flurZahl(v.entzug)+' %</b>':'–')+'</td><td class="'+(v.problem>=50?'schlecht':'')+'">'+(v.problem!=null?Math.round(v.problem):'–')+'</td></tr>'});h+='</table>'
  if(S.verbote&&S.verbote.length)h+='<p>'+esc(t('stadtr.bann.zeile',{l:S.verbote.map(function(x){return x.art==='vorab'?t('stadtr.bann.vorab',{n:x.name}):t('stadtr.bann.tage',{n:x.name,d:x.tage})}).join(', '),f:S.verbote[0].aufschlag,c:Math.round(S.beschlag||0)}))+'</p>'}   // N15e2a: Verbote je Stadt
 else h+='<p class="leise">'+esc(t('stadtr.keine'))+'</p>';
 if(window.AT3SUCHT)h+=window.AT3SUCHT.ortHtml(S);   // N15e5: Abhängige gesamt, Verlauf, Verbote, Lieferanten
 return h+'<span class="leise">'+esc(t(ab*2>=S.staende.length?'stadtr.witz.ab':'stadtr.witz.gut'))+'</span></details>'}
// N6b4b2: Landwirtschaft nur beim Antippen eines Orts laden (Skript und vier Datendateien, einmal je Sitzung)
var LWL=null;
function landwLaden(){return LWL||(LWL=new Promise(function(ok,no){if(window.AT3LANDW)return ok();var s=document.createElement('script');s.src='landwirtschaft.js?v='+V;s.onload=ok;s.onerror=function(){LWL=null;no(new Error('landwirtschaft.js'))};document.head.appendChild(s)})
 .then(function(){return Promise.all(['daten/landwirtschaft.json','daten/gebaeude.json','daten/waren.json','daten/rezepte.json'].map(holeJson))}).then(function(d){return window.AT3LANDW.daten(d[0],d[1],d[2],d[3])}).catch(function(e){LWL=null;throw e}))}
function flurZahl(v){return v>=100?String(Math.round(v)):v>=10?v.toFixed(1).replace(/\.0$/,''):v.toFixed(2).replace(/0$/,'').replace(/\.0$/,'')}
// Aufklappbare Tabelle: Kopfzeile mit Summen, darunter je Ware Bedarf, Ernte, Zukauf, Überschuss pro Spieltag (Zukauf zuerst, dann nach Bedarf)
function flurHtml(o,LD){var st=LD.S[o.stufe.id],kopf=o.felder?t('flur.zeile',{felder:flurZahl(o.felder),stufe:st?st.name:o.stufe.id,fehl:flurZahl(o.fehl),ueber:flurZahl(o.ueber)}):t('flur.keine',{fehl:flurZahl(o.fehl)});
 var Z=o.zeilen.slice().sort(function(a,b){return (b.fehl>0)-(a.fehl>0)||b.bedarf-a.bedarf||(a.ware<b.ware?-1:1)}),
  h='<details class="flur"><summary>'+esc(kopf)+'</summary><table><tr><th>'+esc(t('flur.ware'))+'</th><th>'+esc(t('flur.bedarf'))+'</th><th>'+esc(t('flur.ernte'))+'</th><th>'+esc(t('flur.zukauf'))+'</th><th>'+esc(t('flur.ueber'))+'</th></tr>';
 Z.forEach(function(z){h+='<tr><td>'+esc(z.name)+(z.felder?' <span class="leise">'+esc(t('flur.felder',{n:z.felder}))+'</span>':'')+'</td><td>'+flurZahl(z.bedarf)+'</td><td>'+(z.ernte?flurZahl(z.ernte):'–')+'</td><td>'+(z.fehl?'<b>'+flurZahl(z.fehl)+'</b>':'–')+'</td><td>'+(z.ueber>1e-9?flurZahl(z.ueber):'–')+'</td></tr>'});
 return h+'</table><span class="leise">'+esc(t(o.fehl>0?'flur.witz.zukauf':'flur.witz.satt'))+'</span></details>'}
var ORT_LETZT=null;
function reichTipp(L,hat,ort,str){ORT_LETZT=ort||null;ORT_HTML='';STR_HTML=strasseHtml(str,null);srZeile(str);if(!str)window.AT3SPIEL.strasse=null;ortTipp(ort);
 if(!hat){REICH_HTML=esc(t('welt.leer'));infoZeigen();return}if(!L||!L.length){REICH_HTML=esc(t('reich.niemand'));infoZeigen();return}
 hrLaden()
 .then(function(){var H=window.AT3HERRSCHAFT,P=window.AT3HERRSCHER,el=$('weltInfo');window.AT3SPIEL.reich=L;STR_HTML=strasseHtml(str,L);srZeile(str);REICH_HTML=esc(t('reich.antwortet',{kette:H.ketteText(L,t)}));infoZeigen();
  if(!P||P.AUS)return;var ri=0;while(ri<L.length-1&&L[ri].stufe)ri++;   // N4c2: Herrscher der untersten Stufe und des Reichs, Vorgeschichte des Reichs (Notausschalter ?n4c2=0)
  var wer=(ri?[L[0],L[ri]]:[L[0]]).map(function(e){return P.titelName(P.herrscher(WSEED,e),t)}).join(' › '),ch=P.chronik(WSEED,L.slice(ri),t,H.name);
  window.AT3SPIEL.herrscher={wer:wer,chronik:ch};
  REICH_HTML=esc(t('reich.antwortet',{kette:H.ketteText(L,t)}))+'<br><span class="leise">'+esc(t('person.herrscht',{wer:wer}))+'</span>'+(ch?'<br><span class="leise">'+esc(ch)+'</span>':'');infoZeigen()},function(){})}
// SB5 (Spielbarkeit): im Spiel den Probeboden ausblenden und #karte (Plantisch, Vorschläge, Arena-, Orts- und Objektkarten) direkt unter die Weltkarte
// hinter #weltInfo setzen; sb5Sicht holt Knöpfe einer Karte nur so weit ins Bild wie nötig (Geist auf der Karte bleibt sichtbar). Notausschalter ?sb5=0
var SB5_AUS=/[?&]sb5=0/.test(location.search),SB5_D=null;
function sb5Layout(){if(SB5_AUS)return;var k=$('karte'),w=$('weltInfo');if(k.previousElementSibling!==w)w.parentNode.insertBefore(k,w.nextSibling);$('feld').hidden=true;document.body.classList.add('sb5')}
function sb5Sicht(el){if(SB5_AUS||!el||!el.getBoundingClientRect)return;var r=el.getBoundingClientRect(),h=window.innerHeight||0;if(h&&(r.bottom>h||r.top<0))try{el.scrollIntoView({block:'nearest'})}catch(x){}}
// N19 Leiste „My Places“ (meineorte.js, erst mit der Karte geladen): Arena-Park(s) aus der Gladiatoren-Meldung, Gemerktes im Spielstand (spiel.mp).
// Antippen zentriert, zweites Antippen öffnet (Park: Karte ganz nah; Ort: Stadtkarte und „The Pecking Order“). Nichts je Bild. Notausschalter ?n19=0
var MP_AUS=/[?&]n19=0/.test(location.search), MP_O=null, MP_STAND=null;
function mpStand(){return MP_O?MP_O.stand():MP_STAND}
// LB4 Park-Bau stillgelegt (LUDUSBAU_FAHRPLAN.md, Thomas 15.12.2026): kein Build-Knopf, keine Bauleiste, kein Plantisch, Komplettbau, Masterplan, Ausbau, zweiter Park.
// Ein vorhandener Park läuft und verdient unverändert weiter (Weltkern unberührt, begonnene Baustellen werden fertig). „My Places“ zeigt den Ludus zuerst, einen Park nur,
// wenn einer steht. Wie vorher: ?park=1, ?lb4=0, ?lb=0 oder ohne Spielfeld (?ludus4=0). Nur Schalter im Hauptkern, nichts je Bild.
var LB4=!/[?&](park=1|lb4?=0|ludus4=0)\b/.test(location.search);
function hatPark(){var A=GLAD&&GLAD.arena,P=window.AT3PARKSUI&&AT3PARKSUI.liste&&AT3PARKSUI.liste();return!!(A&&A.platz||KB_M&&KB_M.stufe>=1||LUP_M&&LUP_M.stufe>=1||WAREN&&WAREN.lager&&WAREN.lager.length||P&&P.n&&P.n.length>1)}
// LB6 Ludus auf der Weltkarte (ludusplatz.js im Bildkern, weltkarte.js ludus): großes vorgezeichnetes Bild am Startplatz, Antippen zeigt das Spielfeld. ?lb6=0 aus.
var LB6=LB4&&!/[?&]lb6?=0\b/.test(location.search);
// LB7a: Die Lage sucht und merkt der Weltkern (gladiatoren.js ludPlatz, Meldung GLAD.ludus); die Karte gibt sie fest an den Bildkern weiter. Bis sie da ist, kein Bild. ?lb7=0: wie LB6.
var LB7=LB6&&!/[?&]lb7a?=0\b/.test(location.search);
function lb6Melden(){if(!LB6||!KARTE||!KARTE.ludus)return;var g=GLAD,L=LB7&&g&&g.ludus;if(LB7){KARTE.ludus(L&&g.platz&&g.markt?{x:g.markt[0],y:g.markt[1],flach:!!L.flach,fest:[L.x,L.y,L.h]}:null);return}KARTE.ludus(g&&g.platz&&g.markt?{x:g.markt[0],y:g.markt[1],flach:!hatPark()}:null)}
function mpLudus(){var h=mpPark0()[0];if(!LB4||!h)return null;var lp=LB6&&KARTE&&KARTE.ludusPlatz&&KARTE.ludusPlatz();if(lp)h={x:lp.x+lp.w/2,y:lp.y+lp.d/2};return{x:h.x,y:h.y,oeffne:function(){var e=$('ludus4');if(e)try{e.scrollIntoView({block:'start',behavior:'smooth'})}catch(x){e.scrollIntoView()}}}}
function mpLeiste(){var L=mpParks();if(!LB4)return L;if(!hatPark())return[];return L.length>1?L:L.map(function(p){return{id:p.id,x:p.x,y:p.y,stand:'still'}})}
function mpParks(){if(window.AT3PARKSUI&&!PRK_AUS){var pk=AT3PARKSUI.parks();if(pk)return pk}return mpPark0()}      // N18a: mehrere Parks aus parks-ui.js
function mpPark0(){var g=GLAD,A=g&&g.arena;if(A&&A.platz&&A.x!=null)return[{id:'0',x:A.x+.5,y:A.y+.5,stand:'arena'}];if(g&&g.platz&&g.markt)return[{id:'0',x:g.markt[0]+.5,y:g.markt[1]+.5,stand:'markt'}];
 return START?[{id:'0',x:START[0]+.5,y:START[1]+.5,stand:'start'}]:[]}
// N18a Zweiter Park (parks-ui.js, nach My Places geladen): Freigabe, Bauplatz, Umschalten; der Komplettbau-Auftrag folgt dem aktiven Park. Notausschalter ?n18a=0
var PRK_AUS=/[?&]n18a=0/.test(location.search);
function prkStarten(){if(PRK_AUS||window.AT3PARKSUI&&AT3PARKSUI.bereit)return;skript('parks-ui.js','AT3PARKSUI').then(function(){return AT3PARKSUI.starten({kern:function(){return KERN},karte:function(){return KARTE},json:holeJson,
 bauAus:LB4,komplett:function(){return KB_M},glad:function(){return GLAD},ruhm:sb17Ruhm,gold:medGold,park0:function(){return mpPark0()[0]||null},skript:skript,anschluss:anschluss,v:V})}).catch(function(e){console.warn('Parks:',e)})}
function mpStarten(st){MP_STAND=st||null;if(MP_AUS||MP_O)return;skript('meineorte.js','AT3MEINEORTE').then(function(){var M=window.AT3MEINEORTE;
 return M.starten({kopf:$('zoomRaus')&&$('zoomRaus').parentNode,karte:function(){return KARTE},ludus:mpLudus,parks:mpLeiste,stand:MP_STAND,json:holeJson,
  stadt:function(k,auf){if(KARTE&&KARTE.frage)KARTE.frage('stadt',{k:k}).then(function(a){if(a&&a.ort)stadtKarte(a.ort,null,null,auf)})}}).then(function(){MP_O=M;prkStarten()})}).catch(function(e){console.warn('My Places:',e)})}
function karteStarten(w){sb5Layout();ruhmStand(w.daten&&w.daten.kern);      // SB17
 var sp=w.daten&&w.daten.spiel,kw=w.daten&&w.daten.kern&&w.daten.kern.welt,waehlen=!/[?&]nosave\b/.test(location.search)&&!(sp&&sp.kam);$('weltInfo').textContent=t('welt.wartet');
 if(sp&&sp.start)START=sp.start;
 mpStarten(sp&&sp.mp);   // N19
 KARTE=window.AT3KARTE.starten({cv:$('weltCv'),S:S,kern:KERN,kam:sp&&sp.kam,marktStand:w.daten&&w.daten.markt||null,waehlen:waehlen,beiErde:startWaehlen,
  beiAusfall:function(g){if(g)$('weltInfo').innerHTML='<span class="schlecht">'+esc(t('welt.ausfall',{e:(typeof AT3KLAR==='function'?AT3KLAR(g):g)}))+'</span>'},
  beiNahFehlt:function(){figurenNahPflegen()},
  // NK12c2: was eine Reise wirklich geladen hat, wie beim Antippen (verkehrInfo, dann Marktkern): {waren:[{id,m}]}, leer = fährt leer, null = noch nicht gerechnet
  nahLadung:function(platz,kenn){return KERN.verkehrInfo(platz,kenn).then(function(a){if(!a)return null;if(a.fuhre)return{waren:a.fuhre.ladung.filter(function(w){return!w.wunsch}).map(function(w){return w.stueck?{id:'arms',m:1}:{id:w.id,m:w.m}})};if(!a.schl||!KARTE||!KARTE.ladung)return{waren:[]};
   return KARTE.ladung(a.schl).then(function(l){var e=l&&l.ladung&&l.ladung[0];return e?{st:e.st,waren:e.st===0?e.waren.map(function(w){return{id:w.id,m:w.m,name:w.name}}):[]}:null})})},
  nahMann:function(id){return KERN.glaDaten({person:id})},nahKern:function(){return anschluss()},nahLast:function(st){anschluss().then(function(KA){return KA.knah({gs:[],stufe:st,lasten:true},'',V)}).then(function(R){if(KARTE)KARTE.figurBlaetter(R)}).catch(function(e){console.warn('Lasten:',e)})},      // NK12c1: echte Daten samt Waffe und Rüstung für gk/nah/gladiatoren.js
  beiZoom:function(l,z){if(!(window.AT3VB&&AT3VB.weltkarten&&AT3VB.weltkarten.haelt()))/* VB3b */$('weltInfo').textContent=l<0?t('welt.globus'):t('welt.zoom',{z:z});$('reicheKnopf').hidden=!(l<0||l>=4);$('maerkteKnopf').hidden=!!$('maerkteKnopf').dataset.aus||!(l>=4);var hk=$('hwegeKnopf');if(hk)hk.hidden=!(l>=4);var sk=$('suchtKnopf');if(sk)sk.hidden=$('maerkteKnopf').hidden;if(window.AT3PREISE)window.AT3PREISE.sicht($('maerkteKnopf').hidden);var vk=$('verkehrKnopf');if(vk)vk.hidden=!!vk.dataset.aus||l<0||l>(KARTE&&KARTE.VK_BIS!=null?KARTE.VK_BIS:9)},   // N13d1: „Traffic“ bis ⅟512, nicht am Globus   // N7f3: „Markets“ nur in den Fernstufen (ohne Globus)
    // N4c1: Knopf „Realms“ nur in den Fernstufen und am Globus
  beiReich:function(L,hat,ort,str,x,y,r){reichTipp(L,hat,ort,str);if(raubAn()&&!BAUW)raubTipp(x,y,r)},      // RZ4: Betrieb unter dem Finger
  beiStadt:function(r){if(BAUW&&!fpAn)return;stadtKarte(r)},
  beiMarktSchild:function(k,n,s){if(BAUW&&!fpAn)return;marktSchild(k,n,s)},
  strassenRang:srAlle,      // N15d3
  verkehrFrage:function(r){return KERN&&KERN.verkehr?KERN.verkehr(r):Promise.resolve(null)},beiVerkehr:function(v){if(BAUW&&!fpAn)return false;verkehrKarte(v);return true},beiFolge:beiFolge,      // N13d1      // N7f3      // N7b2: Ortssymbol in den Fernstufen oder auf dem Globus
  beiKarren:function(k){if(BAUW&&!fpAn)return false;karrenKarte(k);return true},
  beiPerson:function(k){if(BAUW&&!fpAn)return false;personKarte(k);return true},
  beiTier:function(k){if(BAUW&&!fpAn)return false;tierKarte(k);return true},      // G8: Reh antippen
  beiMeute:function(h){if(BAUW&&!fpAn)return false;hundKarte(h);return true},
  beiTierschau:function(h){if(BAUW&&!fpAn)return false;return !N12K3C_AUS&&window.AT3TIERSCHAU?window.AT3TIERSCHAU.tierKarte(h):false},      // N12k3c2: Tier in Menagerie oder Beastrium
  beiRennhund:function(h){if(BAUW&&!fpAn)return false;return window.AT3RENNHUNDE?window.AT3RENNHUNDE.hundKarte(h):false},      // N12k2c1: Rennhund antippen      // N10c2b1: eigener Hund unterwegs
  beiWild:function(k){if(BAUW&&!fpAn)return false;wildKarte(k);return true},      // T1b: Wildtier antippen → Tierprofil
  beiBesucher:function(k){if(BAUW&&!fpAn)return false;besucherKarte(k);return true},      // AR2b: Zuschauer antippen
  beiBesFehlt:function(){besucherPflegen()},
  beiPostenLeben:function(){postenLebenLaden()},beiPostenFehlt:function(){postenPflegen()},      // N8b: Arbeiter der Außenposten
  beiFest:function(e){if(BAUW&&!fpAn)return false;return festKarte(e)},beiArena:function(a){if(AK_AUS||BAUW||fpAn)return false;window.AT3SPIEL.angetippt='arena:'+a.k;window.AT3SPIEL.arena=a;$('karte').textContent='';arenaOeffnen(a.k);return true},      // AP5: Arena-Park antippen → Arenakarte
  beiLudus:function(){var L=mpLudus();if(!L||BAUW||fpAn)return false;window.AT3SPIEL.angetippt='ludus';L.oeffne();return true},      // LB6: Ludusbild antippen → Spielfeld      // G9d3: Leiche      // G9c1: Marktstand antippen, G9d2: Arena
  beiFeld:function(f){window.AT3SPIEL.feld=f;if(BAUW&&BAUWZ[BAUW].form==='tipp'&&!fpAn){if(BAUW==='bruecke'){if(BRW)BRW.tipp(f)}else if(BAUW==='pfadFuss'||BAUW==='pfadKarren')pfadTipp(f);else if(BAUW==='versetzen')gesTipp(f);else if(ATT_WZ[BAUW])attTipp(f);else if(BAUW==='lupanar')lupTipp(f);else bauTipp(f);return}if(f&&f.bau){bauFeld(f);return}if(f&&f.x!=null&&!fpAn&&raubAn())raubTipp(f.x,f.y,10);      /* RZ4 */if(f&&f.obj){objektKarte(f.obj.id,f.obj.ersatz);if(f.obj.rast)haltZeile(f.obj);if(f.hafen)hafenZeile(f.hafen);if(f.bio==null)return}else if(f&&f.stadt)stadtKarte(f.stadt,f.haus,f.hafen);else if(f)window.AT3SPIEL.angetippt=null;      // N7b2: Feld in einem Ort → Stadtkarte
   $('weltInfo').textContent=f&&f.bio!=null?t('welt.feld',{b:t('welt.bio.'+f.bio),w:f.bweg?', '+t('welt.bweg.'+f.bweg[0])+(f.bweg[1]<3?' ('+t('bau.zustand.'+f.bweg[1])+')':''):f.weg?', '+t('welt.weg.'+f.weg):'',h:f.hoehe,x:f.x,y:f.y}):t('welt.leer')}});
 if(mess.objekteMs)KARTE.natur(geladen.objekte);      // G4b: Naturbilder an den Bildkern (sonst, sobald die Objekte geladen sind)
 bauAnschliessen();warenAnschliessen();faustAn();      // N14b2
 if(sp&&sp.start&&!(w.daten.kern&&w.daten.kern.war))KERN.befehl('wirtschaft',{x:sp.start[0],y:sp.start[1]});      // G7: Spielstand von vor G7 → Wirtschaft am Startplatz einschalten
 if(sp&&sp.start&&!(w.daten.kern&&w.daten.kern.ket))KERN.befehl('ketten',{an:1});
 if(sp&&sp.start&&!/[?&]n12b=0/.test(location.search)&&!(w.daten.kern&&w.daten.kern.ek))KERN.befehl('einkauf',{an:1});
 if(sp&&sp.start&&GES_AN&&!(w.daten.kern&&w.daten.kern.ges))KERN.befehl('gestAn',{an:1});      // N12ga: eigene Gestaltung schützen (auch rückwirkend ab jetzt)      // N12b1: Verwalter kauft in den nächsten Orten
 if(sp&&sp.start&&!(w.daten.kern&&w.daten.kern.gla))KERN.befehl('gladiatoren',{an:1});      // G9c1: Stand von vor G9c1 → Gladiatoren und Marktstand      // G8: Stand von vor G8 → erste Ketten einschalten (ohne Wirtschaft tut der Befehl nichts)
 $('zoomRein').onclick=function(){KARTE.zoom(-1)};reicheAnschliessen();einflussAnschliessen();maerkteAnschliessen();hwegeAnschliessen();suchtAnschliessen();preiseAnschliessen();verkehrAnschliessen();himmelAnschliessen();zielAnschliessen();hebelAnschliessen();n16c2Anschliessen();$('zoomRaus').onclick=function(){KARTE.zoom(1)};$('fpKnopf').onclick=fpUmschalten;$('fpKnopf').disabled=fpWahl;
 if(!(kw&&kw.an)){if(!w.daten)KERN.befehl('weltnamen',2);/* neue Welt: jeder Ortsname nur einmal */KERN.befehl('weltdichte',w.dichte==null?1:w.dichte);KERN.befehl('weltseed',w.seed>>>0)}      // neue Welt (oder Stand von vor G4a): aus dem Seed anlegen
 if(!/[?&]n13b=0/.test(location.search)&&!(w.daten&&w.daten.kern&&w.daten.kern.rei&&w.daten.kern.rei.gr))KERN.befehl('reiseGruende',{an:1});      // N13b: wer reist warum (echte Reisen zwischen allen Orten)
 if(!/[?&]n13c=0/.test(location.search)&&!(w.daten&&w.daten.kern&&w.daten.kern.rei&&w.daten.kern.rei.so))KERN.befehl('soldaten',{an:1});      // N13c: Streifen, Ablösungen, Begleitschutz, Rekruten
 if(!SR_AUS&&!/[?&]n13b=0/.test(location.search)&&!(w.daten&&w.daten.kern&&w.daten.kern.rei&&w.daten.kern.rei.sr))KERN.befehl('strassenRang',{an:1});      // N15d3: Straßenrang nach Verkehr
 lwStart();      // LW6: Stadtbewohner
 nvStart();      // LW2b: Nahverkehr
 KERN.wsAn(true,true);if(KERN.wildAn)KERN.wildAn(true);var warte=setInterval(function(){if(KARTE.mess.fertig||KARTE.mess.bereit){clearInterval(warte);$('weltInfo').textContent=t('welt.tippen');window.AT3SPIEL_KARTE=true;setTimeout(ursLaden,0);      // SB19: „bereit“ = sichtbares Bild vollständig, laufende Gäste halten nicht mehr auf (weltkarte.js, ?sb19=0); Rest im nächsten Schritt
 
  var bp=/[?&]nosave\b/.test(location.search)&&/[?&]bauprobe(?:=(\d+))?/.exec(location.search);if(bp)bauprobe(Math.min(200,+(bp[1]||50)));
  if(/[?&]nosave\b/.test(location.search)&&/[?&]karrenprobe\b/.test(location.search))karrenprobe();
  if(/[?&]nosave\b/.test(location.search)&&/[?&]warenprobe\b/.test(location.search))warenprobe();
  if(/[?&]nosave\b/.test(location.search)&&/[?&]fpprobe\b/.test(location.search))fpprobe();
  var lt=/[?&]nosave\b/.test(location.search)&&/[?&]lasttest(?:=(\d+))?/.exec(location.search);if(lt)lasttest(Math.max(1,Math.min(8,+(lt[1]||3))))}},250)}
// N12e0a Besucher-Lasttest mit Originalgrafik (nur ?nosave&lasttest=K, K Parks je Seite 1–8, Standard 3): der Weltkern setzt den Riesenpark aus K × K Grand-Circuit-Parks
// in die Spielwelt (lastpark.js: Wegschicht und Anlagefelder in bau.js), hier kommen nur die Bilderliste (feste Objekte der Karte) und die Kamera dorthin. Nichts wird gespeichert.
var LP_FEST=[];
function lasttest(K){if(/[?&]n12e0=0/.test(location.search)){window.AT3SPIEL.lasttest={aus:true};$('weltInfo').textContent=t('probe.lastAus');return}      // Notausschalter ?n12e0=0
 var k=KARTE.kam();if(!k||!KERN.lastpark)return;$('weltInfo').textContent=t('probe.lastSucht',{k:K});
 KERN.lastpark({K:K,x:k[0],y:k[1]}).then(function(d){var e=d&&d.erg;window.AT3SPIEL.lasttest=d||{fehler:'none'};
  if(!e){$('weltInfo').textContent=t(d&&d.aus?'probe.lastAus':'probe.lastFehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(d&&d.fehler||'?'):d&&d.fehler||'?')});return}
  LP_FEST=e.fest;e.fest.forEach(function(f){spaetObjekt(f.art)});festAlle(FEST_BASIS);KARTE.geh(e.mx,e.my);
  $('weltInfo').textContent=t('probe.lastFertig',{k:K,b:e.zahl.bauten,w:e.zahl.wege,x:e.w,y:e.h});
  if(e.lauf&&!/[?&]n12e0b=0/.test(location.search))skript('lastbesucher.js','AT3LASTBES').then(function(){window.AT3LASTBES.start(e,KARTE,{t:t,v:V,el:$('weltInfo'),beiFehlt:lbPflegen})},function(x){console.warn('Lasttest-Besucher:',x)})})}      // N12e0b
// N12e0b: Blätter der Besuchertypen für die Lasttest-Besucher (wie besucherPflegen: Kampfkern KA.kfiguren btypen, höchstens 8 je Auftrag, ein Auftrag unterwegs)
function lbPflegen(){var LB=window.AT3LASTBES;if(BESW||!LB||!KARTE)return;var f=LB.fehlt();if(!f.length)return;BESW=true;var teil=f.slice(0,8),rest=f.slice(8);LB.nochmal(rest);
 anschluss().then(function(KA){return KA.kfiguren({btypen:teil,bseed:WSEED>>>0,ohneArbeit:true},'',V)}).then(function(R){if(KARTE)KARTE.besucherBlaetter(R)})
  .catch(function(x){LB.nochmal(teil);console.warn('Lasttest-Figuren:',x)}).then(function(){BESW=false;if(rest.length)setTimeout(lbPflegen,50)})}
// FP3-Probe (nur mit ?nosave&fpprobe): First person einschalten, dann 0, 20 und 100 gedachte Arbeiter und Karren je 3 s um den Gladiator laufen lassen
// (Kamera dreht sich langsam, jedes Bild neu) und die Bildzeit p95 je Stufe zeigen. Budget wie in der Kartei: Figuren in First Person (budgets.json „figuren“).
function fpprobe(){var P=window.AT3SPIEL.fpprobe={fertig:false,stufen:null};$('weltInfo').textContent=t('probe.fpLaeuft');
 var warte=setInterval(function(){if(fpBusy)return;if(!fpAn){fpUmschalten();return}clearInterval(warte);$('weltInfo').textContent=t('probe.fpLaeuft');
  window.AT3FP.probe([0,20,100]).then(function(e){P.stufen=e;P.fertig=true;var u=function(v){return v==null?'-':v.toFixed(1)+' ms'},b0=e[0].p95||0;
   $('weltInfo').textContent=t('probe.fpFertig',{a:u(e[0].p95),b:u(e[1].p95),c:u(e[2].p95),d:u(Math.max(0,(e[2].p95||0)-b0))})},function(x){P.fertig=true;P.fehler=String(x&&x.message||x)})},300)}
// G6c2: Karren antippen → Karte mit Zustand, Grund und Wartezeit (englisch); die Stimme liest sie vor
function karrenKarte(k){var z=t('karren.zust.'+k.zust),g=k.grund&&TXT['karren.grund.'+k.grund]!=null?t('karren.grund.'+k.grund):'',s=Math.floor((k.warte||0)/20),name=t('karren.name',{n:k.id});
 var fr=null;if(WAREN)WAREN.karren.forEach(function(e){if(e[0]===k.id)fr=e});if(WAREN&&WAREN.an)z=fr?t('karren.fracht',{m:fr[2],w:t('ware.'+fr[1])}):k.zust===2?t('karren.leer'):z;      // G7: Ladung statt „leer, aber stolz“
 $('karte').innerHTML='<b>'+esc(name)+'</b><br>'+esc(z)+(g?'<br>'+esc(g):'')+(s>=3?'<br>'+esc(t('karren.warte',{s:s})):'');window.AT3SPIEL.angetippt='karren:'+k.id;window.AT3SPIEL.karrenKarte=k;
 sprich(name+'. '+(g||z));zugKarte(k)}
// T6b: Rind im Joch (zugtier.js im Weltkern, Frage 'zugtier'); die Datei wird erst geholt, wenn der Park gefangene Rinder hat. Notausschalter ?t6b=0
function zugKarte(k){if(/[?&]t6b=0/.test(location.search)||!KERN||!KERN.leute)return;var mein='karren:'+k.id;
 KERN.leute({frage:'zugtier',kid:k.id}).then(function(d){if(!d||!d.zug||window.AT3SPIEL.angetippt!==mein)return;
  return skript('zugtier.js','AT3ZUGTIER').then(function(){return window.AT3ZUGTIER.karte(k,{el:function(){return $('karte')},kern:KERN,esc:esc,json:holeJson,angetippt:function(){return window.AT3SPIEL.angetippt}})})}).catch(function(e){console.warn('Zugtier:',e)})}
// G6c2 Karrenprobe (nur mit ?nosave&karrenprobe): sucht nahe beim Kartenort ein Feld der Weltstraße oder des Ortsplatzes, baut davon weg eine 1 Feld breite Gasse (Kiesweg), dahinter
// einen Platz 2 Felder tief und 4 Lager mit Tor zum Platz; alle Karren müssen durch die Gasse (Gegenverkehr, Tore, Ausweichen). Tempo 3×.
function karrenprobe(){var k=KARTE.kam();if(!k)return;var LN=6,NL=4,U=[[0,-1],[1,0],[0,1],[-1,0]],SEITE={'0,-1':0,'-1,0':1,'0,1':2,'1,0':3},P=window.AT3SPIEL.karrenprobe={fertig:false,teile:0,gruende:{},strassen:0};
 function rect(L){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(var i=0;i<L.length;i++){x0=Math.min(x0,L[i][0]);y0=Math.min(y0,L[i][1]);x1=Math.max(x1,L[i][0]);y1=Math.max(y1,L[i][1])}return{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
 function plan(R,u){var v=[-u[1],u[0]],at=function(kk,vv){return[R[0]+u[0]*kk+v[0]*vv,R[1]+u[1]*kk+v[1]*vv]},L=[],i,j,gaps=[];
  var gasse=[];for(i=1;i<=LN;i++)gasse.push(at(i,0));var platz=[];for(i=LN+1;i<=LN+2;i++)for(j=-8;j<=6;j++)platz.push(at(i,j));
  var lager=[],tore=[];for(var n=0;n<NL;n++){var v0=-8+n*4,c=[];for(i=LN+3;i<=LN+5;i++)for(j=v0;j<=v0+2;j++)c.push(at(i,j));lager.push(rect(c));var tt=at(LN+3,v0+1);tore.push({x:tt[0],y:tt[1],seite:SEITE[(-u[0])+','+(-u[1])],typ:'tor'})}
  return{gasse:rect(gasse),platz:rect(platz),lager:lager,tore:tore,mitte:at(LN+2,-1)}}
 function pruefe(p){var L=[{art:'kiesweg',x:p.gasse.x,y:p.gasse.y,w:p.gasse.w,h:p.gasse.h},{art:'kiesweg',x:p.platz.x,y:p.platz.y,w:p.platz.w,h:p.platz.h}];
  p.lager.forEach(function(r){L.push({art:'lager',x:r.x,y:r.y,w:r.w,h:r.h})});return Promise.all(L.map(function(w){return KERN.bauPruefen(w)})).then(function(E){var ok=true;E.forEach(function(e){if(!(e&&e.ok)){ok=false;var g=e?e.grund:'?';P.gruende[g]=(P.gruende[g]||0)+1}});return ok})}
 // Weltstraße in der Nähe: Ringe um den Kartenort, je Ring alle Fragen auf einmal
 var R=[],ring=0;$('weltInfo').textContent=t('probe.karrenSucht');
 (function suche(){if(ring>40){$('weltInfo').textContent=t('probe.karrenKeinPlatz');P.fertig=true;P.fehler='kein_platz';return}var F=[];
  for(var dy=-ring;dy<=ring;dy+=2)for(var dx=-ring;dx<=ring;dx+=2)if(Math.max(Math.abs(dx),Math.abs(dy))===ring)F.push([k[0]+dx,k[1]+dy]);
  ring+=2;Promise.all(F.map(function(q){return KARTE.feldAn(q[0]+.5,q[1]+.5)})).then(function(E){for(var i=0;i<E.length;i++){var f=E[i];if(f&&(f.weg===2||f.weg===6)&&!f.bau&&f.x!=null)R.push([f.x,f.y])}
   P.strassen=R.length;if(R.length<6&&ring<=40)return suche();versuch(0,0)})})();
 function versuch(i,d){if(i>=R.length){$('weltInfo').textContent=t('probe.karrenKeinPlatz');P.fertig=true;P.fehler='kein_platz';return}
  var p=plan(R[i],U[d]);pruefe(p).then(function(ok){if(ok)bauen(p);else if(d<3)versuch(i,d+1);else versuch(i+1,0)})}
 function bauen(p){KERN.befehl('tempo',3);P.plan=p;p.lager.forEach(function(r){KERN.befehl('bauBoden',{art:'lager',x:r.x,y:r.y,w:r.w,h:r.h})});P.teile=NL;
  KARTE.geh(p.mitte[0],p.mitte[1],0);$('weltInfo').textContent=t('probe.karren',{n:P.teile,m:NL*2+2});
  var w=setInterval(function(){if(KERN.zustand.baustellen>0)return;clearInterval(w);
   p.tore.forEach(function(q){KERN.befehl('bauTuer',q)});KERN.befehl('bauWeg',{art:'kiesweg',x:p.gasse.x,y:p.gasse.y,w:p.gasse.w,h:p.gasse.h});
   KERN.befehl('bauWeg',{art:'kiesweg',x:p.platz.x,y:p.platz.y,w:p.platz.w,h:p.platz.h});P.teile=NL*2+2;P.fertig=true;$('weltInfo').textContent=t('probe.karrenFertig',{l:NL})},500)}}
// FP2b: Messprobe „viele Häuser“ (Entscheidung Thomas 16.11.2026): nur mit ?nosave&bauprobe[=n] (n Häuser 4 × 3, Standard 50, höchstens 200). Baut rund um den Kartenort
// Lager, Werkstatt und Unterkunft im Wechsel mit 2 Feldern Abstand (wo der Weltkern es erlaubt), Tempo 3×; danach First person und „Load & budgets“ → Copy measurements.
function bauprobe(n){var k=KARTE.kam();if(!k)return;var L=[],r,gx,gy,i=0,gebaut=0,ARTN=['lager','werkstatt','unterkunft'];
 for(r=0;r<16;r++)for(gy=-r;gy<=r;gy++)for(gx=-r;gx<=r;gx++)if(Math.max(Math.abs(gx),Math.abs(gy))===r)L.push([k[0]+gx*6-2,k[1]+gy*5-1]);
 KERN.befehl('tempo',3);window.AT3SPIEL.bauprobe={soll:n,gebaut:0,fertig:false};
 (function weiter(){var bp=window.AT3SPIEL.bauprobe;if(gebaut>=n||i>=L.length){bp.fertig=true;$('weltInfo').textContent=t('probe.fertig',{n:gebaut});return}
  var p=L[i++],w={art:ARTN[gebaut%3],x:p[0],y:p[1],w:4,h:3};
  KERN.bauPruefen(w).then(function(e){if(e&&e.ok){KERN.befehl('bauBoden',w);gebaut++;bp.gebaut=gebaut}$('weltInfo').textContent=t('probe.bau',{n:gebaut,m:n});weiter()})})()}
// ── Bauen (G5b/G5c): Bauleiste wie 2.0 (welt-bau.js, T2: Gruppen mit Bild und Preis), Ergebnis kommt mit der Nachricht „bau“ vom Weltkern ──
// Formen: rechteck = mit einem Finger ziehen, linie = Wand an den Feldkanten ziehen, tipp = antippen (die Karte bleibt dabei verschiebbar).
var BAUWZ={lager:{gr:'haus',bild:'📦',form:'rechteck',preis:1},werkstatt:{gr:'haus',bild:'🪚',form:'rechteck',preis:1},unterkunft:{gr:'haus',bild:'🛏',form:'rechteck',preis:1},
 kueche:{gr:'haus',bild:'🍲',form:'rechteck',preis:1},jagdhuette:{gr:'haus',bild:'🏹',form:'rechteck',preis:1},      // G8: Werkstatt = Sägewerkstatt, neu Küche und Jägerhütte
 trampelpfad:{gr:'weg',bild:'👣',form:'rechteck',preis:1},kiesweg:{gr:'weg',bild:'∴',form:'rechteck',preis:1},pflaster:{gr:'weg',bild:'▦',form:'rechteck',preis:1},
 steinstrasse:{gr:'weg',bild:'▣',form:'rechteck',preis:1},                                    // G6a: vier Wegarten wie 2.0 (Thomas 16.11.2026)
 warteweg:{gr:'weg',bild:'⋯',form:'rechteck',preis:1},      // AR1c1: Queue Path (nur zu Fuß, Schlange vor dem Eingang)
 bruecke:{gr:'weg',bild:'🌉',form:'tipp',preis:1},      // N11b3b: Brücke / Hochweg (bruwz.js), bis Phase B 1 G je Stück (N11b2)
 arena:{gr:'attraktion',bild:'🏟',form:'tipp',preis:0},amphi:{gr:'attraktion',bild:'🏛',form:'tipp',preis:0},eingang:{gr:'attraktion',bild:'🎟',form:'tipp',preis:0},ausgang:{gr:'attraktion',bild:'🚶',form:'tipp',preis:0},      // AR1c1: Attraktionen (Regel 20), kostenlos
 terrain:{gr:'land',bild:'⛰',form:'gelaende',preis:1},      // N11a2: Geländewerkzeug (terrainwz.js), 1 G je Ecke und Stufe (Vorschlag aus N11a1)
 tuer:{gr:'werkzeug',bild:'🚪',form:'tipp',preis:1},pfadFuss:{gr:'werkzeug',bild:'🚶',form:'tipp',preis:0},pfadKarren:{gr:'werkzeug',bild:'🐂',form:'tipp',preis:0},abriss:{gr:'werkzeug',bild:'💥',form:'rechteck',preis:0}};   // G6b: Wegprobe (pfadFuss, pfadKarren)
// Thomas 16.11.2026: wie 2.0 nur Boden ziehen, Wände, Dach und Tür kommen von selbst; von Hand nur Türen. Wandlinie, Dach und „Wände neu“ bleiben im Weltkern
// (bauWaende, bauDach, bauHuelle) und in der Karte (Form „linie“), haben aber keinen Knopf.
if(/[?&]n11a2=0/.test(location.search)||/[?&]n11a=0/.test(location.search))delete BAUWZ.terrain;   // N11a2: Notausschalter ?n11a2=0 (ohne Geländemodus ?n11a=0 auch kein Werkzeug)
var TERR=null, terrLaedt=null;   // N11a2: laufendes Geländewerkzeug (terrainwz.js)
// N12ga Manuelle Gestaltung (gestaltung.js im Weltkern): „Move“ hebt die Arena oder ein Häuschen mit einem Tipp auf und setzt es mit dem nächsten ab (Maus und Finger gleich),
// „Hand over“ gibt ein gezogenes Rechteck an den Verwalter zurück. Notausschalter ?n12g=0 (keine Werkzeuge, kein Befehl gestAn).
var GES_AN=!/[?&]n12g=0/.test(location.search), VZ=null, gesWartet=false;
if(GES_AN){BAUWZ.versetzen={gr:'attraktion',bild:'✋',form:'tipp',preis:0};BAUWZ.rueckgabe={gr:'werkzeug',bild:'🗝',form:'rechteck',preis:0}}
if(/[?&]n11b3b=0/.test(location.search)||/[?&]n11b2=0/.test(location.search))delete BAUWZ.bruecke;   // N11b3b: Notausschalter ?n11b3b=0 (ohne Brücken im Weltkern ?n11b2=0 auch kein Werkzeug)
var BRW=null, bruLaedt=null;   // N11b3b: laufendes Brückenwerkzeug (bruwz.js)
// N10e2b Lupanar „The Velvet Lupanar“ (lupanarpark.js im Weltkern, hier nur Werkzeug, Bild und Karte). Notausschalter ?n10e2b=0 (oder ?n10e2=0): kein Werkzeug.
var LUP_AUS=/[?&]n10e2b?=0/.test(location.search), LUP_M=null, LUP_FEST=[], LUP_WARTE=false;
if(!LUP_AUS)BAUWZ.lupanar={gr:'attraktion',bild:'🏮',form:'tipp',preis:64};
function lupTipp(f){if(!f||f.x==null){$('bauInfo').textContent=t('weg.tippLand');return}KARTE.rahmen({x:f.x-4,y:f.y-4,w:8,h:8},null);LUP_WARTE=true;KERN.befehl('lupSetzen',{x:f.x,y:f.y});$('bauInfo').textContent=t('att.wartet')}
function beiLupanar(d){LUP_M=d.meld||null;window.AT3SPIEL.lupanar=LUP_M;skript('lupanarpark.js','AT3LUPPARK').then(function(){var LP=window.AT3LUPPARK,m=LUP_M&&LUP_M.meld&&LUP_M.meld[LUP_M.meld.length-1];
 if(m&&m.tick!==beiLupanar.letzt){beiLupanar.letzt=m.tick;if(LUP_WARTE){LUP_WARTE=false;var s=m.ok?t(m.art==='ausbau'?'lup.ausgebaut':'lup.gesetzt',{p:m.kosten|0}):LP.grund(m,t);$('bauInfo').textContent=s;$('weltInfo').textContent=s;sprich(s);if(m.ok&&BAUW==='lupanar'){bauWahl(null);KARTE.rahmen(null)}if(m.ok&&m.art==='setzen')lupTuer(null)}}
 var F=LP.fest(LUP_M),k=JSON.stringify(F);if(k!==beiLupanar.fk){beiLupanar.fk=k;LUP_FEST=F;F.forEach(function(f){if(!geladen.objekte[f.art])SPAET[f.art]=1;spaetObjekt(f.art)});festAlle(FEST_BASIS)}
 if(window.AT3SPIEL.angetippt==='lupanar')lupKarte()}).catch(function(e){console.warn('Lupanar:',e)})}
// SB10: Lupanar zu (kein Weg an der Wand) → Anschlussvorschlag wie bei Attraktionen (anschlussvorschlag.js, Weltkern anschlussplan.js planTuer); nach dem Setzen still,
// sonst Knopf „Suggest connection“ auf der Karte. Notausschalter ?sb10=0.
function lupTuer(e){if(LB4||/[?&]sb10=0/.test(location.search))return;asvLaden().then(function(A){if(!A)return;if(!e){A.nachTuer('lup',LUP_M);return}
 if(window.AT3SPIEL.angetippt==='lupanar'&&!e.querySelector('#asvTuer')){e.insertAdjacentHTML('beforeend',A.knopfTuer(LUP_M));A.bindenTuer(e,'lup')}})}
function lupKarte(){var e=$('karte');window.AT3SPIEL.angetippt='lupanar';skript('lupanarpark.js','AT3LUPPARK').then(function(){e.innerHTML=window.AT3LUPPARK.karte(LUP_M,t,esc);lupTuer(e);var b=$('lupAusbau');if(b&&LB4){b.remove();b=null}
 if(b)b.onclick=function(){b.disabled=true;LUP_WARTE=true;KERN.befehl('lupAusbau',{stufe:+b.dataset.stufe})};var lb=$('lupBuch');if(lb){lb.onclick=function(){LUP_BUCH=!LUP_BUCH;lupBuch()};if(LUP_BUCH)lupBuch()}})}
// N10e3b: Buch „The Discreet Ledger“ an der Lupanar-Karte (bleibt offen, wenn die Karte neu gemalt wird)
function lupBuch(){var el=$('lupBuchInhalt');if(!el)return;if(!LUP_BUCH||LB_AUS){el.hidden=true;window.AT3SPIEL.lupBuch=false;return}skript('lupanarbuch.js','AT3LUPBUCH').then(function(){return window.AT3LUPBUCH.buchZeigen(el,LUP_M,holeJson,esc)}).then(function(x){window.AT3SPIEL.lupBuch=!!x}).catch(function(e){console.warn('Lupanar-Buch:',e)})}
var BAUW=null, bauNr={}, bauVor=null, bauVorLaeuft=false, bauStand={gold:null,s:0}, ART_NR={lager:1,werkstatt:2,unterkunft:3,kueche:4,jagdhuette:5}, WEG_NR={trampelpfad:1,kiesweg:2,pflaster:3,steinstrasse:4,warteweg:5}, ATT_WZ={arena:1,amphi:1,eingang:1,ausgang:1}, ANL_WZ={arena:/[?&]arenaRechteck=0/.test(location.search)?['sandgrube',17,17]:['sandviertel',25,17],amphi:/[?&]arenaRechteck=0/.test(location.search)?['amphitheater',47,47]:['amphiviertel',71,47]},      // N12j2: Great Amphitheatre mit Steinviertel 71 × 47      // N12j1: Sandgrube als Rechteck 25 × 17 mit Budenviertel; Notausschalter ?arenaRechteck=0 (alter eckiger Platz)
    MAXA=1024, MAXL=256;
// N12c2b2: Wegklasse für neue Wege (Bits 6–7 in bau.js): '' = aus dem Belag, sonst hauptrundweg / nebenweg / dienstweg; „Path sense“ prüft die gebaute Wegschicht
// im Weltkern (KERN.pfadsinn). Notausschalter ?n12c2b2=0: keine Klassenleiste, kein Prüfknopf.
var WKL='', WKL_AN=!/[?&]n12c2b2=0/.test(location.search);
function wklMit(W,w){if(WKL_AN&&WKL&&WEG_NR[W]&&W!=='warteweg')w.klasse=WKL;return w}
function wklZeigen(){var e=$('wegKl');if(!e)return;var an=!!(WEG_NR[BAUW]&&BAUW!=='warteweg');e.hidden=!an;e.style.display=an?'':'none';[].forEach.call(e.querySelectorAll('[data-wkl]'),function(b){b.setAttribute('aria-pressed',b.dataset.wkl===WKL?'true':'false')})}
function pfadsinnZeigen(){if(!KERN.pfadsinn)return;$('bauInfo').textContent=t('wkl.prueft');KERN.pfadsinn(true).then(function(d){var e=d&&d.erg;window.AT3SPIEL.pfadsinn=e||null;
 if(!e){$('bauInfo').textContent=t('wkl.aus');return}var F=e.fehler||[],H=e.hinweise||[],f=F[0]||H[0];
 if(f&&f.x!=null)KARTE.rahmen({x:f.x,y:f.y,w:1,h:1},!F.length);else KARTE.rahmen(null);
 $('bauInfo').textContent=(F.length?t('wkl.fehler',{n:F.length,m:H.length}):t('wkl.gut',{m:H.length}))+(f?' '+t('pfad.'+f.grund):'')})}
// ── G7 Waren und Arbeiter: Knopf „Goods“ (Bestände, Aufträge, stehende Baustellen mit Grund), Arbeiter antippen (Aufgabe, Last, Fähigkeiten, Rollen von Hand).
// Alles kommt als fertige Zahlen vom Weltkern (Nachricht waren nur bei Änderung), der Hauptkern füllt nur die Liste, und nur wenn sie offen ist. ──
var WAREN=null, PERSON=null;
function personName(id){var G2=GLAD&&GLAD.per&&GLAD.per[id];if(G2&&G2.name)return G2.name;return personName0(id)}
function personName0(id){var N=t('person.namen').split('|');return N[(id-1)%N.length]+(id>N.length?' '+(Math.floor((id-1)/N.length)+1):'')}
// N12b2a: Verwalter ↔ Marktkern. Höchstens eine Preisfrage je Spieltag (Orte ohne frische Preise), Käufe einmal weiterreichen und quittieren. ?n12b2=0 aus.
var EKM={tag:-2,lauf:0,quit:0},N12B2=!/[?&]n12b2=0/.test(location.search);
function einkaufMarkt(E){if(!N12B2||!E||!KARTE)return;
 if(E.kauf&&E.kauf.length&&KARTE.einkaufKauf){var l=[],q=EKM.quit;E.kauf.forEach(function(k){if(k[0]>EKM.quit){l.push(k[1],k[2],k[3]);q=Math.max(q,k[0])}});
  if(l.length&&KARTE.einkaufKauf(l)){EKM.quit=q;KERN.befehl('einkaufMarkt',{quit:q})}else if(!l.length&&q>0)KERN.befehl('einkaufMarkt',{quit:q})}
 if(E.frage&&E.frage.length&&!EKM.lauf&&E.tag!==EKM.tag&&KARTE.einkaufPreise){var tg=Math.max(0,E.tag|0);EKM.tag=E.tag;EKM.lauf=1;
  KARTE.einkaufPreise(E.frage,E.waren).then(function(a){EKM.lauf=0;if(!a||!a.preise||!a.preise.length)return;EKM.er=a.preise;      // B11d: Ereignisse der nächsten Orte
var l=[];
   a.preise.forEach(function(x){l.push(x.zelle);[x.b,x.p,x.v,x.g].forEach(function(F){for(var j=0;j<6;j++)l.push(+F[j]||0)})});KERN.befehl('einkaufMarkt',{tag:tg,l:l.slice(0,25*3)})},function(){EKM.lauf=0})}}
// B8 Buden mit Ware, Wettbude, Zulauf (budenbetrieb.js): Preisfrage, Zeilen in Goods, Karte einer Bude; erst geladen, wenn der Park Buden mit Vorrat meldet. Notausschalter ?b8=0
function budenNeu(bu){skript('budenbetrieb.js','AT3BUDEN').then(function(B){B=window.AT3BUDEN;B.hole(holeJson);if(N12B2)B.frage(bu,KERN,KARTE)}).catch(function(){})}
function budenKarte(e){var bu=WAREN&&WAREN.ek&&WAREN.ek.bu,i=e.info;if(!bu||!window.AT3BUDEN||!i||!i.kb||i.haus||i.baustelle!=null)return false;var kb=window.AT3SPIEL.komplett,A=[];
 if(kb&&kb.bauten)kb.bauten.forEach(function(b,n){if(b.id===i.id)A.push(n)});var r=window.AT3BUDEN.karte(bu,i.id,A);if(!r)return false;window.AT3SPIEL.angetippt='bude:'+i.id;$('karte').innerHTML=r.html;fwKarte(i.id);sprich(r.text);return true}      // B19: Liquid Courage
function beiWaren(d){WAREN=d.meld||null;if(WAREN&&WAREN.ek)einkaufMarkt(WAREN.ek);if(WAREN&&WAREN.ek&&WAREN.ek.bu)budenNeu(WAREN.ek.bu);if(WAREN&&WAREN.ek&&WAREN.ek.hk&&!window.AT3KONTOR)skript('handelskontor.js','AT3KONTOR').then(function(){window.AT3KONTOR.hole(holeJson)}).catch(function(){});      // B10
 if(WAREN&&WAREN.apo&&window.AT3APOUI)window.AT3APOUI.neu(WAREN.apo,KERN,KARTE);      // N15e3a: Apotheke
 window.AT3SPIEL.waren=WAREN;var k=$('warenKnopf');k.disabled=!(WAREN&&WAREN.an);if(k.disabled)$('warenLeiste').hidden=true;if(!$('warenLeiste').hidden)warenZeigen();plZeigen()}
// B0 Parkleiste (parkleiste.js): Gold, Mahlzeiten und Wasser in Tagen, Ruhm, Arbeitsstätten; Antippen öffnet die Warenliste. Notausschalter ?b0=0
var PL=null;function plZeigen(j){if(!PL&&window.AT3PARKLEISTE&&$('parkLeiste'))PL=window.AT3PARKLEISTE.neu({el:$('parkLeiste'),t:t,esc:esc,
 quelle:function(){var r=PT_O&&PT_O.rang?PT_O.rang():null;return{gold:bauStand.gold,waren:WAREN,ruhm:sb17Ruhm(),rang:r&&r.name}},auf:function(){var k=$('warenKnopf');if($('warenLeiste').hidden&&!k.disabled)k.click()}});if(PL)PL.zeigen(j);b5Pruefen()}
// B5 Briefe bei Neuem (briefe.js über plantisch.js): höchstens alle 3 s prüfen, ungelesene als Zeile unter der Parkleiste, Antippen öffnet den Plantisch. Notausschalter ?b5=0
var B5={t:0,el:null};function b5Zeile(s){var p=$('parkLeiste');if(!p)return;if(!B5.el){if(!s)return;B5.el=document.createElement('p');B5.el.id='briefZeile';B5.el.className='leise';B5.el.style.cursor='pointer';
 B5.el.onclick=function(){if(PT_O){PT_O.oeffnen();try{$('karte').scrollIntoView({block:'nearest'})}catch(x){}}};p.parentNode.insertBefore(B5.el,p.nextSibling)}B5.el.hidden=!s;if(B5.el.textContent!==s)B5.el.textContent=s}
function b5Pruefen(){var n=Date.now();if(!PT_O||!PT_O.briefe||n-B5.t<3000)return;B5.t=n;b5Zeile(PT_O.briefe())}
function warenAnschliessen(){var k=$('warenKnopf');k.textContent=t('waren.knopf');k.onclick=function(){var an=!!$('warenLeiste').hidden;$('warenLeiste').hidden=!an;k.setAttribute('aria-pressed',an?'true':'false');if(an){warenZeigen();try{$('warenLeiste').scrollIntoView({block:'nearest'})}catch(x){}}}}
// G8: Warenliste aus den Zahlen ab Stelle o (nw Waren), Nullen von Stamm und Fleisch weggelassen
function warenListe(a,o,nw){var L=[];for(var w=0;w<nw;w++){var v=a[o+w];if(v||w<4)L.push(t('ware.'+w)+' '+v)}return L.join(' · ')}
function warenListeVoll(a,o,nw){var L=[];for(var w=0;w<nw;w++)if(a[o+w])L.push(t('ware.'+w)+' '+a[o+w]);return L.length?L.join(' · '):t('ketten.leer')}
// T1b: Wildtier antippen → Tierprofil auf Nachfrage vom Weltkern (wildsicht.js), Karte aus tierprofil.js (erst beim ersten Antippen geladen).
// Herkunft (Biom) und Fundort sind Verweise: die Karte springt hin.
var TPL=null;function tpLaden(){if(TPL)return TPL;TPL=new Promise(function(ok,no){if(window.AT3TIERPROFIL)return ok(window.AT3TIERPROFIL);var s=document.createElement('script');s.src='tierprofil.js?v='+V;
 s.onload=function(){ok(window.AT3TIERPROFIL)};s.onerror=function(){TPL=null;no(new Error('tierprofil.js'))};document.head.appendChild(s)});return TPL}
function wildKarte(k){var e=$('karte'),tip='tier:'+k.id;window.AT3SPIEL.angetippt=tip;window.AT3SPIEL.tierProfil=null;e.textContent=t('tier.p.laedt');
 Promise.all([tpLaden(),KERN.tierProfil(k.id)]).then(function(r){if(window.AT3SPIEL.angetippt!==tip)return;var P=r[1];if(!P){e.textContent=t('tier.p.fort');return}
  var K=r[0].karte(P,{t:t,esc:esc,txt:OBJTXT,hat:function(x){return TXT[x]!=null}});e.innerHTML=K.html;window.AT3SPIEL.tierProfil=P;
  [].forEach.call(e.querySelectorAll('[data-geh]'),function(a){a.onclick=function(ev){ev.preventDefault();var q=a.dataset.geh.split(',');KARTE.geh(+q[0]+.5,+q[1]+.5)}});sprich(K.sprich)})
 .catch(function(){if(window.AT3SPIEL.angetippt===tip)e.textContent=t('tier.p.fort')})}
// G8: Reh antippen (Name, Zustand, Beschreibung aus der Kartei)
function tierKarte(k){var name=t('tier.reh'),z=t('tier.zust.'+(k.zust|0)),info=OBJTXT['tier-reh.info']||'';$('karte').innerHTML='<b>'+esc(name)+'</b><br>'+esc(z)+(info?'<br><span class="leise">'+esc(info)+'</span>':'');
 window.AT3SPIEL.angetippt='tier:'+k.id;window.AT3SPIEL.tierKarte=k;sprich(name+'. '+z)}
// N12b1: Zeilen des Verwalters (Einkauf in den nächsten Orten): Hinweis, Karawanen unterwegs mit Ware und Ankunft, letzte Ankunft, Summe.
function einkaufHtml(E,NW){var h='<p class="leise"><b>'+esc(t('einkauf.titel'))+'</b> '+esc(t('einkauf.hin.'+(E.hin||'none'),{ort:E.ort||'?'}))+'</p>',i,w,TG=12000;
 if(E.markt)h+='<p class="leise">'+esc(t('einkauf.markt',{n:E.markt.n,ort:E.markt.name||'?',p:E.markt.p}))+'</p>';      // N12b2a: Marktpreise der nächsten Orte
 if(EKM.er&&window.AT3EREIGNIS)window.AT3EREIGNIS.neues(EKM.er).forEach(function(s){h+='<p class="leise">'+esc(s)+'</p>'});      // B11d: Missernte, Seuche, Fest … in den nächsten Orten
 if(E.bau){var BL=[];for(w=0;w<NW;w++)if(E.bau[w]>0)BL.push(t('ware.'+w)+' '+E.bau[w]);if(BL.length)h+='<p class="leise">'+esc(t('einkauf.bau',{liste:BL.join(' · ')}))+'</p>'}      // N12b2c: Bedarf des Bauherrn
 function wann(an){return t('einkauf.wann',{tag:Math.floor(an/TG)+1,h:('0'+Math.floor((an%TG)*24/TG)).slice(-2)})}
 for(i=0;i<E.f.length&&i<4;i++){var f=E.f[i],L=[];for(w=0;w<NW;w++)if(f.m[w])L.push(t('ware.'+w)+' '+f.m[w]);h+='<p class="leise">'+esc(t('einkauf.fahrt',{ort:f.name||'?',liste:L.join(' · '),k:f.k,wann:wann(f.an)}))+(f.pf!=null&&f.pf!==100?' '+esc(t('einkauf.pf',{p:f.pf/100})):'')+'</p>'}
 if(E.log.length){var l=E.log[E.log.length-1];h+='<p class="leise">'+esc(t('einkauf.letzte',{ort:l.name||'?',m:l.m,wann:wann(l.tick)}))+'</p>'}
 var S=[];for(w=0;w<NW;w++)if(E.gek[w])S.push(t('ware.'+w)+' '+E.gek[w]);if(S.length)h+='<p class="leise">'+esc(t('einkauf.summe',{n:E.n,liste:S.join(' · '),g:E.gold}))+'</p>';
 return h}
function warenZeigen(){var W=WAREN,e=$('warenLeiste');if(!W||!W.an){e.textContent='';return}var h='',i,w,NW=W.nw||4;
 if(!W.start)h+='<p class="karte">'+esc(t('waren.leer'))+'</p>';
 else{h+='<table><tr><th></th><th>'+esc(t('waren.da'))+'</th><th>'+esc(t('waren.res'))+'</th><th>'+esc(t('waren.unterwegs'))+'</th></tr>';
  for(w=0;w<NW;w++)h+='<tr><td>'+esc(t('ware.'+w))+'</td><td>'+W.summe[0][w]+'</td><td>'+W.summe[1][w]+'</td><td>'+W.summe[2][w]+'</td></tr>';h+='</table>';
  h+='<p class="leise">'+esc(t('waren.zahl',{l:W.lager.length,s:W.stapel.length,a:W.auf,g:W.gel,v:W.verbr}))+'</p>';
  for(i=0;i<W.lager.length&&i<6;i++){var L=W.lager[i];h+='<p class="leise"><a href="#" data-geh="'+L[1]+','+L[2]+'">'+esc(t('waren.lager',{n:L[0]}))+'</a> '+esc(t('waren.inhalt',{liste:warenListe(L,4,NW),k:L[3]}))+'</p>'}
  for(i=0;i<W.stapel.length&&i<4;i++){var S2=W.stapel[i];h+='<p class="leise"><a href="#" data-geh="'+S2[1]+','+S2[2]+'">'+esc(t('waren.stapel'))+'</a> '+esc(t('waren.inhalt0',{liste:warenListe(S2,3,NW)}))+'</p>'}
  var KT=W.ket;if(KT){var AN=['','','werkstatt','','kueche','jagdhuette'];h+='<p class="leise">'+esc(t('ketten.tag',{n:KT.tag}))+' · '+esc(t('ketten.ziel',{a:KT.soll[0],c:KT.soll[2],d:KT.soll[3],e:KT.soll[4],f:KT.soll[5]}))+'</p>';
   for(i=0;i<KT.werk.length&&i<6;i++){var Wk=KT.werk[i];h+='<p class="leise"><a href="#" data-geh="'+Wk[2]+','+Wk[3]+'">'+esc(t('ketten.werk',{name:t('bau.art.'+AN[Wk[1]]),n:Wk[0],liste:''}))+'</a> '+esc(warenListeVoll(Wk,4,NW))+(KT.ws&&KT.ws[i]!=null&&window.AT3PARKLEISTE&&!/[?&]b0=0/.test(location.search)?' · <b'+((KT.ws[i]&15)===2?' class="schlecht"':'')+'>'+esc(window.AT3PARKLEISTE.status(KT.ws[i],t))+'</b>':'')+'</p>'}
   var ez=[],EG=W.ek&&W.ek.gek||[];for(w=0;w<NW;w++)if(W.erz[w]-(EG[w]||0)>0)ez.push(t('ware.'+w)+' '+(W.erz[w]-(EG[w]||0)));      // N12b1: Gekauftes zählt nicht als erzeugtif(ez.length)h+='<p class="leise">'+esc(t('ketten.erz',{liste:ez.join(' · ')}))+'</p>';
   for(var bit=1;bit<=128;bit*=2)if(KT.hin&bit)h+='<p class="karte">'+esc(t('ketten.hin.'+bit))+'</p>'}}
 if(W.ek)h+=einkaufHtml(W.ek,NW);      // N12b1: Verwalter und Karawanen
 if(W.ek&&W.ek.bu&&window.AT3BUDEN)h+=window.AT3BUDEN.zeile(W.ek.bu);      // B8
 if(W.ek&&W.ek.hk&&window.AT3KONTOR)h+=window.AT3KONTOR.zeile(W.ek.hk,function(w){return t('ware.'+w)},function(an){return t('einkauf.wann',{tag:Math.floor(an/12000)+1,h:('0'+Math.floor((an%12000)*24/12000)).slice(-2)})});      // B10: Überschuss und Handelsvertrag
 if(window.AT3RUESTUI)h+=window.AT3RUESTUI.zeile();      // B6
 if(W.apo&&window.AT3APOUI)h+=window.AT3APOUI.zeile(W.apo);      // N15e3a: Apotheke
 for(i=0;i<W.block.length&&i<6;i++){var b=W.block[i];h+='<p class="karte"><a href="#" data-geh="'+b[2]+','+b[3]+'">'+esc(t('waren.baustelle',{n:b[0]}))+'</a> '+esc(t('waren.block.'+b[1]))+'</p>'}
 e.innerHTML=h;[].forEach.call(e.querySelectorAll('[data-geh]'),function(a){a.onclick=function(ev){ev.preventDefault();var q=a.dataset.geh.split(',');KARTE.geh(+q[0]+.5,+q[1]+.5,0)}});if(window.AT3APOUI)window.AT3APOUI.binden();if(window.AT3RUESTUI)window.AT3RUESTUI.binden();if(window.AT3KONTOR)window.AT3KONTOR.binden(e,KERN)}
// Arbeiter antippen: Name, Aufgabe, Last, Fähigkeiten; zwei Schalter für die Rollen (Eingreifen von Hand, sonst Automatik)
// G8: Fähigkeiten f2–f6 und hungrig/durstig kommen gepackt (fa, fb) aus dem Weltkern
function personKarte(k){PERSON=k;var name=personName(k.id),auf=t('person.auf.'+(k.zust===4?'w':k.zust===0?0:k.auf)),fa=k.fa|0,fb=k.fb|0,hu=fb>>7,last=k.last?t('person.last',{m:k.last>>4,w:t('ware.'+((k.last&15)-1))}):'';
 var gl=GLAD&&GLAD.per&&GLAD.per[k.id],her=gl?herkunftText(gl):'';
 $('karte').innerHTML='<b>'+esc(name)+'</b>'+(gl?' <span class="leise">'+esc(t('glad.kurz',{a:gl.alter,h:gl.groesse}))+'</span>':'')+(her?'<br><span class="leise">'+(HER_AUS||!gl.her||!KERN||!KERN.leute?esc(her):'<a href="#" id="pHer">'+esc(her)+'</a>')+'</span>':'')+'<br>'+esc(auf)+(last?'<br>'+esc(last):'')+(hu?'<br><span class="schlecht">'+esc(t('person.hunger.'+hu))+'</span>':'')+(gl&&gl.ruht?'<br><span class="schlecht">'+esc(t('person.ruht'))+'</span>':gl&&gl.hp<100?'<br><span class="schlecht">'+esc(t('person.gesund',{h:gl.hp,v:Math.max(50,gl.hp)}))+'</span>':'')+(gl&&window.AT3SUCHT?window.AT3SUCHT.gladHtml(gl):'')+(gl&&window.AT3RUESTUI?window.AT3RUESTUI.person(gl):'')+'<br>'+esc(t('person.faehig',{a:k.f0,b:k.f1,c:fa&127,d:(fa>>7)&127,e:(fa>>14)&127,f:(fa>>21)&127,g:fb&127}))+'<br>'+
  [1,2,4,8,16,32,64].map(function(bit,i){return '<button class="knopf klein" id="pRolle'+bit+'" aria-pressed="'+(k.darf&bit?'true':'false')+'">'+esc(t('person.rolle.'+(i+1)))+'</button>'}).join(' ')+
  (gl&&gl.hp<100&&GLAD&&(GLAD.medicus||khAn())?' <button class="knopf klein" id="pMedicus">'+esc(t('med.hin'))+'</button>':'')+faustKnopf('p',k);      // K0: zum Medicus      // N14b2
 [1,2,4,8,16,32,64].forEach(function(bit){$('pRolle'+bit).onclick=function(){k.darf^=bit;KERN.befehl('personRolle',{id:k.id,darf:k.darf});personKarte(k)}});
 if($('pMedicus'))$('pMedicus').onclick=function(){medicusKarte()};
 if($('pHer'))$('pHer').onclick=function(ev){ev.preventDefault();herkunftOeffnen(k,gl)};      // N9c2: Herkunft antippen → früheres Haus, Arbeitsplatz, Geschichte
 window.AT3SPIEL.angetippt='person:'+k.id;window.AT3SPIEL.personKarte=k;if(!nahPers(k,name,gl)&&!personKarte.still)sprich(name+'. '+auf);personKarte.still=false}      // GS3b
// ── G9c1 Gladiatoren und Sklavenmarkt: Übersicht vom Weltkern (gladiatoren.js meld, nur bei Änderung). Braucht der Markt Kandidaten (neuer Spieltag) oder
// haben Personen noch keine Gladiatordaten, würfelt der Kampfkern (kampfkern.js, unverändertes 1.0, wie trader.js stock) und das Ergebnis geht mit glaLot zurück.
// Würfeln läuft im Kampfkern (eigener Hintergrundkern), hier nur Laden des Anschlusses, Befehl und Liste. Gewürfelt wird je Spieltag nur einmal. ──
var GLAD=null, glaWarte='', heilWarte=-1, KAL=null, WSEED=1;
function anschluss(){if(KAL)return KAL;KAL=new Promise(function(ok,no){if(window.AT3Kampf)return ok(window.AT3Kampf);var s=document.createElement('script');s.src='kampfanschluss.js?v='+V;
 s.onload=function(){ok(window.AT3Kampf)};s.onerror=function(){KAL=null;no(new Error('kampfanschluss.js'))};document.head.appendChild(s)});return KAL}
function herkunftText(g){var h=g.her,b=g.geb;if(!h)return '';var a=t('glad.ort.'+h.art);return b&&b.ortId!==h.ortId?t('glad.her2',{o:h.name,a:a,b:b.name}):t('glad.her1',{o:h.name,a:a})}
// N12f2c: Bauhütte, Baumeister und Plantisch (plantisch.js, erst wenn der Weltkern den Platz der Bauhütte meldet). Notausschalter ?n12f2c=0
var PT_AUS=/[?&]n12f2c=0/.test(location.search), PT_ARTEN={'drafting-shed':1,'baumeister-figur':1,'bm-zeichen':1}, PT_O=null, PT_L=null, PT_STAND=null, FEST_BASIS=[];
// ── SB17 Ruhm am Plantisch (05.12.2026, Empfehlung ohne Rückfrage): Ruhm = Schulruhm aus der Arena (1.0 fame in der Aufstellung, unter 0 zählt 0) + Ruhm der
// Hall of the Fallen (Besuche und Kerzen, totenhalle-betrieb.js), höchstens 150 (erfindungen.json ruhm.max). Schulruhm beim Laden aus dem Spielstand und nach jedem
// Arenakampf aus dem Ergebnis (arenaSenden), Hallenruhm beim Laden und höchstens alle 15 s per Frage 'halle', nur wenn eine Halle steht. Bauhütte folgt der Parkstufe
// (Stufe 1 → 1, 2 → 2, ab 3 → 3; eine eigene Ausbaustufe der Hütte gibt es noch nicht, vorher stand sie fest auf 1 und sperrte Theater und Dog Track). Notausschalter ?sb17=0 ──
var SB17_AUS=/[?&]sb17=0/.test(location.search), RUHM={s:0,h:0,t:0,l:false};
function ruhmStand(k){RUHM.s=0;RUHM.h=0;RUHM.t=0;try{var f=k&&k.gla&&k.gla.ar&&k.gla.ar.auf&&k.gla.ar.auf.fame,g=k&&k.pbt&&k.pbt.tf&&k.pbt.tf.ges;if(typeof f==='number'&&isFinite(f))RUHM.s=f;if(Array.isArray(g)&&typeof g[5]==='number')RUHM.h=g[5]}catch(e){}}
function ruhmAuf(a){if(a&&typeof a.fame==='number'&&isFinite(a.fame))RUHM.s=a.fame}
function ruhmHalle(){var n=Date.now();if(RUHM.l||n-RUHM.t<15000||!KERN||!KERN.leute||!KB_M||!KB_M.bauten||!KB_M.bauten.some(function(b){return b.id==='hall-of-dead'&&b.fertig}))return;RUHM.t=n;RUHM.l=true;
 KERN.leute({frage:'halle'}).then(function(d){var g=d&&d.halle&&d.halle.ges;if(g&&typeof g.ruhm==='number')RUHM.h=g.ruhm;RUHM.l=false},function(){RUHM.l=false})}
function sb17Ruhm(){if(SB17_AUS)return 0;ruhmHalle();return Math.min(150,Math.max(0,RUHM.s)+Math.max(0,RUHM.h|0))}
function sb17Huette(){if(SB17_AUS)return 1;var p=KB_M&&KB_M.bauten&&KB_M.bauten.length&&KB_M.bauten.every(function(b){return b.fertig})?KB_M.stufe|0:0;return Math.max(1,Math.min(3,p))}
// NK8: Ohne Park stand auf dem gesperrten Platz der Bauhütte nichts. In der neuen Nahansicht (seit NK21 Standard, ?nk=0 aus) steht sie da, mit einer Auskunft statt dem Plantisch (Texte: sprache/nah-bauten-en.json). Notausschalter ?nk8=0
var NKH_AN=(/[?&]nk=1(?![0-9])/.test(location.search)||!(/[?&]nk=0(?![0-9])/.test(location.search)||navigator.webdriver))&&!/[?&](nk8|gk)=0(?![0-9])/.test(location.search), NKH_T=null, NKH_N=0;
function ptFest(){if(!PT_AUS&&PT_O&&GLAD&&GLAD.bauhuette)return window.AT3PLANTISCH.fest(GLAD.bauhuette);
 if(!NKH_AN||PT_AUS||!GLAD||!GLAD.bauhuette)return[];SPAET['drafting-shed']=1;spaetObjekt('drafting-shed');return[{art:'drafting-shed',x:GLAD.bauhuette[0]+2,y:GLAD.bauhuette[1]+2,anl:1}]}
function huetteKarte(){window.AT3SPIEL.angetippt='bauhuette';(NKH_T?Promise.resolve(NKH_T):holeJson('sprache/nah-bauten-en.json').then(function(d){return NKH_T=d.texte})).then(function(T){if(window.AT3SPIEL.angetippt!=='bauhuette')return;
 var e=$('karte'),S1=T['huette.spruch'],s=S1[NKH_N++%S1.length];e.innerHTML='<b>'+esc(T['huette.titel'])+'</b><br><span class="leise">'+esc(T['huette.info'])+'</span><br>'+esc(s)+'<br><button class="knopf klein" id="nkhZu">'+esc(T['huette.zu'])+'</button>';
 $('nkhZu').onclick=function(){window.AT3SPIEL.angetippt=null;e.textContent=''};sprich(T['huette.titel']+'. '+s)},function(x){console.warn('NK8:',x)})}
function festAlle(L){FEST_BASIS=L||[];if(KARTE)KARTE.fest(FEST_BASIS.concat(ptFest(),LP_FEST,KB_FEST,LUP_FEST,apkFest()))}      // N10e2b: LUP_FEST      // N15f: Apotheker neben der Bude
function apkFest(){return window.AT3APKUI&&KB_M?window.AT3APKUI.fest(KB_M,{S:S,V:V,kampf:anschluss,objekte:function(){return geladen.objekte},karte:function(){return KARTE},sprich:sprich,festNeu:function(){festAlle(FEST_BASIS)}}):[]}      // N15f
function ptLaden(){if(PT_AUS)return Promise.reject(new Error('aus'));return PT_L||(PT_L=skript('plantisch.js','AT3PLANTISCH').then(function(){return window.AT3PLANTISCH.laden({V:V,S:S,seed:WSEED,stand:PT_STAND,
  ruht:LB4,skript:skript,json:holeJson,esc:esc,sprich:sprich,el:$('karte'),karte:KARTE,get objekte(){return geladen.objekte},ladbar:function(o){var e=(kartei&&kartei.objekte||[]).filter(function(x){return x.id===o.id})[0];return e&&e.status==='uebernommen'?S.ladbar(o,B):['in der Kartei nicht übernommen']},kampf:anschluss,glad:function(){return GLAD},
  angetippt:function(a){window.AT3SPIEL.angetippt=a;if(a==='plantisch')sb8Weg()},speichern:function(){},festNeu:function(){festAlle(FEST_BASIS)},briefZeile:b5Zeile,
  parkstufe:function(){return KB_M&&KB_M.bauten.length&&KB_M.bauten.every(function(b){return b.fertig})?KB_M.stufe|0:0},huettenstufe:sb17Huette,ruhm:sb17Ruhm,baustelle:kbBaustelle,befehl:function(a,w){KERN.befehl(a,w)}})})      // N12f2c2a; N12f2c2b: befehl für den Probelauf (bmProbe)
  .then(function(P){PT_O=P;if(!LB4){P.quelle(ptQuelle);evLaden();if(!MPK_AUS)P.masterplan(mpkAnsicht)}festAlle(FEST_BASIS);return P},function(e){PT_L=null;throw e}))}
// N12e1 Automatischer Komplettbau nach Zustimmung, Stufe 1 „First Loop“ (komplettbau.js im Weltkern). Am Plantisch steht der Vorschlag; „Show me“ holt den Plan
// (Masterplan und Standortsuche auf dem echten Gelände um den Marktstand) und zeigt ihn seit N12fa als Geistervorschau (unten) mit fünf Aktionen. Erst die Bestätigung schickt den Befehl kbBauen; der Weltkern prüft alles noch einmal. Fertige Gebäude kommen als
// feste Bilder auf die Karte (Bildtafel daten/lastpark.json). Notausschalter ?n12e=0
var KB_AUS=/[?&]n12e=0/.test(location.search), KB_M=null, KB_T=null, KB_FEST=[], KB_PLAN=null, KB_WARTE=false;
function kbQuelle(){if(KB_AUS||(KB_M&&KB_M.stufe>=1)||!GLAD||!GLAD.bauhuette)return[];return[{id:'kb-first-loop',name:t('kb.name'),grund:t('kb.grund'),kosten:KB_PLAN&&KB_PLAN.pruef&&KB_PLAN.pruef.kosten||0,zeigen:kbZeigen}]}
// N12f2c2a: alle echten Vorschläge für den Plantisch (Komplettbau First Loop, nächste Masterplan-Stufe); Erfindungen hängt plantisch.js selbst an
function ptQuelle(){return kbQuelle().concat(mpkQuelle(),evQuelle())}      // N12fb: Vorschläge aus dem Parkbericht
// N12fb Vorschläge aus dem Parkbericht (einzelvorschlag.js, Weltkern einzelbau.js), geladen mit dem Plantisch. Notausschalter ?n12fb=0
var EV_O=null;function evQuelle(){return EV_O?EV_O.quelle():[]}
function evLaden(){if(EV_O||/[?&]n12fb=0/.test(location.search))return;skript('einzelvorschlag.js','AT3EINZELVOR').then(function(){return window.AT3EINZELVOR.laden({esc:esc,json:holeJson,glad:function(){return GLAD},komplett:function(){return KB_M},
 plantisch:function(){return PT_O},befehl:function(a,w){KERN.befehl(a,w)},kbZeigen:kbZeigen,el:function(){return $('karte')},angetippt:function(a){window.AT3SPIEL.angetippt=a},ist:function(){return window.AT3SPIEL.angetippt},
 karte:function(){return KARTE},kern:function(){return KERN},sag:bmSag,sprich:sprich,um:kbUm,sperr:function(){return kbAuftrag().sperr},info:function(x){$('weltInfo').textContent=x},festNeu:function(){festAlle(FEST_BASIS)},
 bild:function(id,dreh){return Promise.all([skript('komplettbau.js','AT3KOMPLETT'),KB_T?Promise.resolve(KB_T):holeJson('daten/lastpark.json')]).then(function(x){KB_T=x[1];var a=window.AT3KOMPLETT.bild(KB_T,id,dreh).art;if(!geladen.objekte[a])SPAET[a]=1;spaetObjekt(a);return a})}})})
 .then(function(E){EV_O=E;if(E)festAlle(FEST_BASIS)}).catch(function(e){console.warn('Proposals:',e)})}
// N12gb Anschlussvorschlag (anschlussvorschlag.js, Weltkern anschlussplan.js): nach dem Setzen eines Häuschens und über den Knopf auf der Arenakarte. Notausschalter ?n12gb=0
var ASV=null,ASV_L=null;function asvLaden(){if(ASV||ASV_L||/[?&]n12gb=0/.test(location.search))return ASV_L||Promise.resolve(ASV);return ASV_L=skript('anschlussvorschlag.js','AT3ANSCHLUSSVOR').then(function(){return window.AT3ANSCHLUSSVOR.laden({esc:esc,json:holeJson,karte:function(){return KARTE},kern:function(){return KERN},el:function(){return $('karte')},
 angetippt:function(a){window.AT3SPIEL.angetippt=a},ist:function(){return window.AT3SPIEL.angetippt},info:function(x){$('weltInfo').textContent=x},sprich:sprich,sag:bmSag})}).then(function(A){ASV=A;window.AT3SPIEL.asv=A;if(window.AT3SPIEL.angetippt==='arena')arenaKarte(true);return A},function(e){ASV_L=null;console.warn('Connection:',e)})}
function bmSag(a,w,o){return PT_O&&PT_O.sag?PT_O.sag(a,w,o):null}
function bmZeile(sp){return sp?'<p class="karte"><b>'+esc(sp.wer)+':</b> '+esc(sp.text)+'</p>':''}
function kbName(id){var p=KB_PLAN&&KB_PLAN.plan;if(p)for(var i=0;i<p.bauten.length;i++)if(p.bauten[i].id===id)return KB_PLAN.namen[i];return MPS.nam[id]||''}      // N12e3: Namen späterer Stufen
function kbBaustelle(){if(!KB_M||KB_M.stufe<1)return'';var b=KB_M.bauten.filter(function(b){return !b.fertig})[0];return b?kbName(b.id)||t('kb.bs'):KB_M.offen?t('kb.bs'):''}
function kbAuftrag(){var pa=!PRK_AUS&&window.AT3PARKSUI&&AT3PARKSUI.aktiv();if(pa&&pa.id)return{x:pa.x,y:pa.y,start:[pa.x,pa.y],sperr:[],ohne:GLAD&&GLAD.bauhuette?['drafting-shed']:[]};      // N18a: weiterer Park
 var g=GLAD||{},sp=[];if(g.markt)sp.push([g.markt[0]-1,g.markt[1]-1,3,3]);if(g.medicus)sp.push([g.medicus[0]-1,g.medicus[1]-1,3,3]);
 if(g.bauhuette)sp.push([g.bauhuette[0],g.bauhuette[1],5,5]);if(g.zwinger)sp.push([g.zwinger.x,g.zwinger.y,5,5]);
 return{x:g.markt[0],y:g.markt[1],start:[g.markt[0],g.markt[1]],sperr:sp,ohne:g.bauhuette?['drafting-shed']:[]}}
// N12fa Geistervorschau mit Gesamtkosten und fünf Aktionen (ersetzt den einfachen Knopf aus N12e1). „Show me“ holt den Plan, die Karte zeigt ihn als Geist im
// AT3-64-Punktmuster (weltkarte.js geist), die Karte darunter die Kosten aufgeschlüsselt. Confirm & build schickt kbBauen (erst dann Bauauftrag und Kosten);
// Find another location sperrt die gezeigte Fläche für die Suche und rechnet neu; Suggest another building tauscht der Reihe nach eine Bude gegen eine aus
// daten/geistvorschau.json; Place manually: Antippen der Karte setzt den Geist dorthin (Weltkern prüft den versetzten Plan); Cancel verwirft alles.
// Lehnt der Weltkern beim Bestätigen ab, weil sich die Welt geändert hat, kommt der neue Plan sofort wieder als Geist und muss erneut bestätigt werden.
var KBV={nicht:[],tausch:{},slot:0,hand:null,handAn:false,offen:false,d:null}, KB_GV=null, KB_WX=64*9600, KB_GAUS=/[?&]n12f=0/.test(location.search);      // Notausschalter ?n12f=0: kein Geist, nur Confirm & build / Cancel
function kbUm(x){x%=KB_WX;return x<0?x+KB_WX:x}
// SB4 (Spielbarkeit 30.11.2026): kein First Loop im Rahmen um den Start → Knopf „Look further out“ sucht der Reihe nach in 8 verschobenen Rahmen gleicher Größe
// (Startplatz bleibt im Rahmen, Parktor wie bisher), der erste mit Plan wird gezeigt; Stufe 2 folgt dem Rahmen des gebauten Parks (SB2). Notausschalter ?sb4=0.
var KB_WEITER=[[64,0],[-64,0],[0,48],[0,-48],[64,48],[-64,48],[64,-48],[-64,-48]], SB4_AUS=/[?&]sb4=0/.test(location.search);
function kbZeigen(){KBV={nicht:[],tausch:{},slot:0,hand:null,handAn:false,offen:true,d:null};kbHolen('')}
function kbZu(){KBV.offen=false;KBV.handAn=false;window.AT3SPIEL.angetippt=null;if(KARTE&&KARTE.geist)KARTE.geist(null);$('karte').textContent=''}
function kbHolen(notiz){var el=$('karte');if(!KERN||!KERN.komplett||!GLAD||!GLAD.markt)return;window.AT3SPIEL.angetippt='komplettbau';KBV.offen=true;
 el.innerHTML='<b>'+esc(t('kb.titel'))+'</b><br><span class="leise">'+esc(t(KBV.hand?'kb.hand.prueft':'kb.plant'))+'</span>';var a=kbAuftrag();if(KBV.mitte){a.x=kbUm(a.x+KBV.mitte[0]);a.y+=KBV.mitte[1];if(KBV.weiter)el.innerHTML+='<br><span class="leise">'+esc(t('kb.weiter.sucht',{n:KBV.wi+1,m:KB_WEITER.length}))+'</span>'}      // SB4: verschobener Rahmen
 if(KBV.hand)a.schieb=KBV.hand;else{a.sperr=a.sperr.concat(KBV.nicht);a.tausch=KBV.tausch}
 Promise.all([KERN.komplett(a),KB_GV?Promise.resolve(KB_GV):holeJson('daten/geistvorschau.json').catch(function(){return{tausch:{}}})]).then(function(x){KB_GV=x[1];kbVorschau(x[0],notiz)})}
function kbBox(p){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.bauten.forEach(function(b){x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.w);y1=Math.max(y1,b.y+b.h)});
 for(var i=0;i<p.wege.length;i+=3){x0=Math.min(x0,p.wege[i]);y0=Math.min(y0,p.wege[i+1]);x1=Math.max(x1,p.wege[i]+1);y1=Math.max(y1,p.wege[i+1]+1)}return{x:kbUm(p.x0+x0),y:p.y0+y0,w:x1-x0,h:y1-y0}}
function kbVorschau(d,notiz){var el=$('karte');window.AT3SPIEL.kbPlan=d;if(window.AT3SPIEL.angetippt!=='komplettbau'||!KBV.offen)return;KBV.d=d;
 function knopf(id,k,an){return '<button class="knopf'+(id==='kbBauen'?'':' klein')+'" id="'+id+'"'+(an===false?' disabled':'')+'>'+esc(t(k))+'</button> '}
 if(!d||d.aus){el.textContent=t('kb.aus');KARTE&&KARTE.geist&&KARTE.geist(null);return}
 if(d.grund==='already'){el.textContent=t('kb.nein.already');KARTE&&KARTE.geist&&KARTE.geist(null);return}
 if(!d.plan){KARTE&&KARTE.geist&&KARTE.geist(null);var anders=KBV.nicht.length>0,keiner=false;
  if(KBV.weiter){if(KBV.wi<KB_WEITER.length-1){KBV.wi++;KBV.mitte=KB_WEITER[KBV.wi];kbHolen('');return}KBV.weiter=false;KBV.mitte=null;KBV.wd=1;keiner=true}      // SB4: nächster Rahmen
  var weiter=!anders&&!KBV.wd&&!SB4_AUS&&!KB_GAUS&&!KBV.hand;
  el.innerHTML='<b>'+esc(t('kb.titel'))+'</b><br>'+esc(anders?t('kb.anderswo.keiner'):keiner?t('kb.weiter.keiner'):t('kb.keinPlan',{g:(typeof AT3KLAR==='function'?AT3KLAR(d.grund||d.fehler||'?'):d.grund||d.fehler||'?')}))+(weiter?'<br><span class="leise">'+esc(t('kb.weiter.hinweis'))+'</span>':'')+'<br>'+(anders?knopf('kbZurueck','kb.anderswo.zurueck'):'')+(weiter?knopf('kbWeiter','kb.weiter'):'')+knopf('kbZu','kb.abbrechen');
  if(anders)$('kbZurueck').onclick=function(){KBV.nicht=[];kbHolen('')};if(weiter)$('kbWeiter').onclick=function(){KBV.weiter=true;KBV.wi=0;KBV.mitte=KB_WEITER[0];kbHolen('')};$('kbZu').onclick=kbZu;return}
 KBV.weiter=false;
 KB_PLAN=d;var p=d.plan,q=d.pruef||{},b=p.bauten[0],kann=!!(q.ok&&q.kosten<=d.gold),preis=(q.wege+q.felder)>0?q.kosten/(q.wege+q.felder):1;
 if(q.ok&&!kann&&!KBV.sp&&!KBV.pleite){KBV.pleite=1;KBV.sp=bmSag('pleite',{cost:(q.kosten|0)+' gold'})}      // N12f2c2a: Sprüche des Baumeisters an der Geistervorschau
 var spz=bmZeile(KBV.sp);KBV.sp=null;
 if(b&&KARTE&&!KBV.handAn)KARTE.geh(kbUm(p.x0+b.x+(b.w>>1)),p.y0+b.y+(b.h>>1));
 kbGeist(d,!!q.ok);
 var h='<b>'+esc(t('kb.titel'))+'</b>'+spz+(notiz?'<br><span class="schlecht">'+esc(notiz)+'</span>':'')+'<br>'+esc(t('kb.inhalt',{b:d.namen.join(', ')}))+
  '<br><span class="leise">'+esc(t('kb.geist'))+'</span>'+
  '<br>'+esc(t('kb.kosten.bauten',{f:q.felder|0,k:Math.round((q.felder|0)*preis)}))+'<br>'+esc(t('kb.kosten.wege',{w:q.wege|0,k:Math.round((q.wege|0)*preis)}))+
  ((q.vorhanden|0)?'<br>'+esc(t('kb.kosten.alt',{v:q.vorhanden|0})):'')+
  '<br><b>'+esc(t('kb.preis',{k:q.kosten|0,g:d.gold|0}))+'</b>'+kbMaterial(q)+'<br><span class="leise">'+esc(t('kb.folge'))+'</span>'+(d.hand?'<br><span class="leise">'+esc(t('kb.hand.hinweis'))+'</span>':'')+
  (q.ok?'':'<br><span class="schlecht">'+esc(t('kb.nein.sonst',{g:q.grund}))+'</span>')+(kann?'':q.ok?'<br><span class="schlecht">'+esc(t('kb.nein.no_gold'))+'</span>':'')+
  (KBV.handAn?'<br><b>'+esc(t('kb.hand.tippen'))+'</b>':'')+
  '<br>'+knopf('kbBauen','kb.bauen',kann)+(KB_GAUS?'':knopf('kbAnderswo','kb.anderswo')+knopf('kbAnderes','kb.anderes',kbSlots(p).length>0)+knopf('kbHand',KBV.handAn?'kb.hand.fertig':'kb.vonhand'))+knopf('kbZu','kb.abbrechen');
 el.innerHTML=h;if(SB5_D!==d){SB5_D=d;sb5Sicht($('kbBauen'))}      // SB5: nur bei neuem Plan
 $('kbZu').onclick=kbZu;
 $('kbBauen').onclick=function(){$('kbBauen').disabled=true;KB_WARTE=true;KBV.handAn=false;if(KARTE&&KARTE.geist)KARTE.geist(null);KERN.befehl('kbBauen',p);var sp=bmSag('angenommen');el.innerHTML=esc(t('kb.gebaut'))+bmZeile(sp);if(!sp)sprich(t('kb.gebaut'))};
 if(KB_GAUS)return;
 $('kbAnderswo').onclick=function(){if(KBV.nicht.length>=6)KBV.nicht.shift();var r=kbBox(p);KBV.nicht.push([r.x-2,r.y-2,r.w+4,r.h+4]);KBV.hand=null;KBV.handAn=false;KBV.sp=bmSag('anderswo');kbHolen('')};
 $('kbAnderes').onclick=function(){var S=kbSlots(p);if(!S.length)return;var o=S[KBV.slot++%S.length],L=[o].concat(KB_GV.tausch[o]),cur=KBV.tausch[o]||o,nx=L[(L.indexOf(cur)+1)%L.length];
  if(nx===o)delete KBV.tausch[o];else KBV.tausch[o]=nx;KBV.hand=null;KBV.handAn=false;KBV.neu=nx;KBV.sp=bmSag('anderes');kbHolen('')};
 $('kbHand').onclick=function(){KBV.handAn=!KBV.handAn;if(KBV.handAn)KBV.sp=bmSag('vonhand');kbVorschau(d,'')};
 if(KBV.neu){var nb=p.bauten.map(function(x){return x.id}).indexOf(KBV.neu);KBV.neu=null;if(nb>=0)$('weltInfo').textContent=t('kb.anderes.ok',{b:d.namen[nb]})}}
// Tauschbare Buden im Plan: ursprüngliche Kennungen (vor dem Tausch) mit Alternativen in daten/geistvorschau.json
function kbSlots(p){var T=(KB_GV&&KB_GV.tausch)||{},ur={};Object.keys(KBV.tausch).forEach(function(o){ur[KBV.tausch[o]]=o});
 return p.bauten.map(function(b){return ur[b.id]||b.id}).filter(function(id){return Array.isArray(T[id])&&T[id].length})}
// Geist auf die Karte: Wege, Gebäude (Bild aus der Bildtafel wie fertige Gebäude), Häuschen; ok = Prüfung grün
function kbGeist(d,ok){if(KB_GAUS||!KARTE||!KARTE.geist)return;var p=d.plan;
 Promise.all([skript('komplettbau.js','AT3KOMPLETT'),KB_T?Promise.resolve(KB_T):holeJson('daten/lastpark.json')]).then(function(x){KB_T=x[1];if(KBV.d!==d||!KBV.offen)return;
  var W=[],L=[],i;for(i=0;i<p.wege.length;i+=3)W.push(kbUm(p.x0+p.wege[i]),p.y0+p.wege[i+1],p.wege[i+2]);
  p.bauten.forEach(function(b){var bi=window.AT3KOMPLETT.bild(KB_T,b.id,b.dreh);L.push({art:bi.art,x:kbUm(p.x0+b.x+(b.w>>1)),y:p.y0+b.y+(b.h>>1),r:0,X0:kbUm(p.x0+b.x),Y0:p.y0+b.y,w:b.w,h:b.h});
   ['ein','aus'].forEach(function(s){var q=b[s];if(q&&KB_T.haeuschen)L.push({art:KB_T.haeuschen[s],x:kbUm(p.x0+q[0]),y:p.y0+q[1],r:b.dreh&1,X0:kbUm(p.x0+q[0]),Y0:p.y0+q[1],w:1,h:1})})});
  L.forEach(function(e){if(!geladen.objekte[e.art])SPAET[e.art]=1;spaetObjekt(e.art)});
  KARTE.geist({wege:W,bauten:L,ok:ok,hand:KBV.handAn,tipp:kbHandTipp,an:function(){return KBV.offen&&window.AT3SPIEL.angetippt==='komplettbau'}})}).catch(function(e){console.warn('Geistervorschau:',e)})}
// Place manually: Mitte des gezeigten Plans an das angetippte Feld (Versatz gegen den zuletzt gerechneten Vorschlag, der Weltkern prüft neu)
function kbHandTipp(X,Y){var d=KBV.d;if(!KBV.handAn||!d||!d.plan)return;var r=kbBox(d.plan),dx=X-kbUm(r.x+(r.w>>1)),dy=Y-(r.y+(r.h>>1));if(dx>KB_WX/2)dx-=KB_WX;else if(dx<-KB_WX/2)dx+=KB_WX;
 var h=KBV.hand||[0,0];KBV.hand=[h[0]+dx,h[1]+dy];kbHolen('')}
// N12e2a: Materialbedarf (Bretter, Stein) neben dem Preis, mit Vorrat; fehlt etwas, wird trotzdem gebaut, die Baustellen warten
function kbMaterial(q){if(q.stein==null)return '';var v=q.vorrat,s='<br>'+esc(t('kb.material',{s:q.stein|0,b:q.bretter|0}))+(v?' '+esc(t('kb.vorrat',{s:v[1]|0,b:v[0]|0})):'');
 if(v&&(v[1]<q.stein||v[0]<q.bretter))s+='<br><span class="schlecht">'+esc(t('kb.knapp'))+'</span>';return s}
var KB_BSB_AUS=/[?&]n12e2c=0/.test(location.search);      // N12e2c Baustellenbild (baustellenbild.js), Notausschalter ?n12e2c=0
function beiKomplett(d){KB_M=d.meld||null;window.AT3SPIEL.komplett=KB_M;if(KB_M&&KB_M.bauten&&KB_M.bauten.some(function(b){return (b.id==='menagerie'||b.id==='beastrium')&&b.fertig}))tsStart();      // N12k3c2
 if(KB_M&&KB_M.bauten&&KB_M.bauten.some(function(b){return b.id==='racetrack'&&b.fertig}))rennStart();      // N12k2c1
 if(KB_M&&KB_M.bauten&&KB_M.bauten.some(function(b){return b.id==='park-theatre'&&b.fertig}))buehneStart();      // N12i2b
 if(EV_O)EV_O.meld(KB_M);      // N12fb
var m=KB_M&&KB_M.meld&&KB_M.meld[KB_M.meld.length-1];
 if(m&&m.tick!==beiKomplett.letzt){beiKomplett.letzt=m.tick;if(MPS.warte){KB_WARTE=false;mpsMeld(m);m={ok:1};}      /* N12e3 */if(KB_WARTE||window.AT3SPIEL.angetippt==='komplettbau'){KB_WARTE=false;if(!m.ok&&KBV.offen&&!KB_GAUS&&m.grund!=='no_gold'&&m.grund!=='already'&&m.grund!=='off')kbHolen(t('kb.neu',{g:m.grund}));else{if(m.ok)KBV.offen=false;$('weltInfo').textContent=m.ok?t('kb.gebaut'):t(m.grund==='no_gold'||m.grund==='already'||m.grund==='off'?'kb.nein.'+m.grund:'kb.nein.sonst',{g:m.grund})}}}
 if(KB_M&&KB_M.stufe>=1){var offen=KB_M.bauten.filter(function(b){return !b.fertig}).length;var sn=KB_M.stufe>1&&MPK_E&&MPK_E.stufen&&MPK_E.stufen[KB_M.stufe-1]?MPK_E.stufen[KB_M.stufe-1].name:'';      // N12e3: Name der Stufe ab 2
  if(offen||KB_M.offen)$('weltInfo').textContent=sn?t('mps.laeuft',{n:sn,o:KB_M.offen,b:offen}):t('kb.laeuft',{o:KB_M.offen,b:offen});else if(beiKomplett.fertig!==KB_M.stufe){beiKomplett.fertig=KB_M.stufe;$('weltInfo').textContent=sn?t('mps.fertig',{n:sn}):t('kb.fertig')}}
 kbFertigSag(KB_M?KB_M.bauten.filter(function(b){return b.fertig}).length:0);      // N12f2c2a
 var nf=KB_M?KB_M.bauten.filter(function(b){return b.fertig||(!KB_BSB_AUS&&KB_M.stufe>=1)}).length:0;if(!nf){if(KB_FEST.length){KB_FEST=[];festAlle(FEST_BASIS)}if(PT_O&&PT_O.wartet)festAlle(FEST_BASIS);return}
 Promise.all([skript('komplettbau.js','AT3KOMPLETT'),KB_T?Promise.resolve(KB_T):holeJson('daten/lastpark.json'),KB_BSB_AUS?null:skript('baustellenbild.js','AT3BAUSTBILD')]).then(function(x){KB_T=x[1];KB_FEST=window.AT3KOMPLETT.fest(KB_M,KB_T);
  if(!KB_BSB_AUS&&window.AT3BAUSTBILD)KB_FEST=KB_FEST.concat(window.AT3BAUSTBILD.liste(KB_M));      // N12e2c: Baustellenbild statt Lücke
  KB_FEST.forEach(function(f){if(!geladen.objekte[f.art])SPAET[f.art]=1;spaetObjekt(f.art)});festAlle(FEST_BASIS)}).catch(function(e){console.warn('Komplettbau:',e)})}
// N12f2c2a: ein fertiges Gebäude bekommt einen Spruch („fertig“), nicht beim Laden; danach die Masterplan-Prüfung neu holen (nächste Stufe als Vorschlag)
function kbFertigSag(nf){var a=kbFertigSag.n;kbFertigSag.n=nf;if(a==null||nf<=a||!KB_M)return;var b=KB_M.bauten.filter(function(b){return b.fertig})[nf-1];
 var sp=bmSag('fertig',{building:b&&kbName(b.id)||t('kb.bs')});if(sp&&window.AT3SPIEL.angetippt!=='komplettbau')$('weltInfo').textContent=sp.wer+': '+sp.text;if(nf===KB_M.bauten.length)mpkHolen()}
// N12d2c1 Masterplan im echten Park am Plantisch (masterpark.js im Weltkern: Gelände wie der Komplettbau, Erfolgsprüfung aus dem echten Park, neu gerechnet
// nur bei Geländeänderung). Die Ansicht holt bei jedem Öffnen des Tischs den Stand und füllt sich, sobald die Antwort da ist. Notausschalter ?n12d2c=0
var MPK_AUS=/[?&]n12d2c=0/.test(location.search), MPK_E=null, MPK_T=null, MPK_L=false;
function mpkHolen(){if(LB4||MPK_AUS||MPK_L||!KERN||!KERN.masterpark||!GLAD||!GLAD.markt)return;MPK_L=true;
 Promise.all([skript('masterpark.js','AT3MPARK'),MPK_T?Promise.resolve(MPK_T):holeJson('sprache/masterpark-en.json'),KERN.masterpark(kbAuftrag())]).then(function(x){MPK_L=false;MPK_T=x[1];var d=x[2];
  MPK_E=d&&d.aus?{aus:true}:d&&d.erg?d.erg:{fehler:(d&&d.fehler)||'?'};window.AT3SPIEL.masterpark=MPK_E;
  var el=document.getElementById('mpkAnsicht'),h=window.AT3MPARK.ansicht(MPK_E,MPK_T);if(el&&h!=null)el.innerHTML=h;
  var w=mpkQuelle().length;if(PT_O&&w!==mpkHolen.w){mpkHolen.w=w;festAlle(FEST_BASIS)}},function(e){MPK_L=false;console.warn('Masterplan:',e)})}
function mpkAnsicht(){mpkHolen();if(MPK_E&&MPK_E.aus)return null;return'<div id="mpkAnsicht">'+(MPK_E&&window.AT3MPARK?window.AT3MPARK.ansicht(MPK_E,MPK_T):'<p class="leise">The Builder is unrolling the masterplan.</p>')+'</div>'}
// Anschlussstelle für N12f/N12e3: nächste Stufe als Vorschlag {id,stufe,name,grund,neu} oder null (erst bei grüner Erfolgsprüfung); angemeldet wird sie dort (AT3PLANTISCH.quelle)
function mpkVorschlag(){mpkHolen();return MPK_E&&window.AT3MPARK?window.AT3MPARK.vorschlag(MPK_E,MPK_T):null}
// N12f2c2a: nächste Masterplan-Stufe als Vorschlag am Plantisch (erst bei grüner Erfolgsprüfung; nur aus dem letzten Stand, holt nichts nach). „Show me“ zeigt die
// Stufe als Geist (masterpark.js geist); gebaut werden Stufen ab 2 erst mit N12e3, darum ist „Confirm & build“ dort noch gesperrt.
function mpkQuelle(){if(MPK_AUS||!MPK_E||!window.AT3MPARK)return[];var v=window.AT3MPARK.vorschlag(MPK_E,MPK_T);if(!v)return[];
 return[{id:v.id,name:v.name,grund:v.grund+(v.neu.length?' '+t('mps.neu',{b:v.neu.join(', ')}):''),kosten:MPS.k[v.stufe]||0,zeigen:function(){mpsZeigen(v)}}]}
var MPS={k:{},d:null,offen:false,nam:{},warte:null,notiz:''}, MPS_AUS=/[?&]n12e3=0/.test(location.search);      // N12e3: Notausschalter ?n12e3=0 (Knopf gesperrt wie vorher)
// N12e3: Antwort des Weltkerns auf eine bestätigte Stufe; abgelehnt = Grund nennen und die Stufe neu als Geist zeigen (neu rechnen, erneut bestätigen)
function mpsMeld(m){var v=MPS.warte;MPS.warte=null;if(!v)return;var gk='mps.grund.'+m.grund,g=t(gk);if(g===gk)g=t('mps.grund.sonst',{g:m.grund});
 if(m.ok){mpkHolen();return}$('weltInfo').textContent=t('mps.nein',{n:v.name,g:g});if(m.grund==='already'||m.grund==='off')return;MPS.notiz=t('mps.nein',{n:v.name,g:g});mpkHolen();mpsZeigen(v)}
function mpsZu(){MPS.offen=false;window.AT3SPIEL.angetippt=null;if(KARTE&&KARTE.geist)KARTE.geist(null);$('karte').textContent=''}
function mpsZeigen(v){var el=$('karte');if(!KERN||!KERN.masterpark||!GLAD||!GLAD.markt)return;MPS.offen=true;MPS.d=null;window.AT3SPIEL.angetippt='masterstufe';
 el.innerHTML='<b>'+esc(v.name)+'</b><br><span class="leise">'+esc(t('kb.plant'))+'</span>';
 KERN.masterpark(Object.assign(kbAuftrag(),{geist:v.stufe})).then(function(r){if(!MPS.offen||window.AT3SPIEL.angetippt!=='masterstufe')return;var g=r&&r.geist;MPS.d=g;window.AT3SPIEL.mpsGeist=g||null;
  if(!g||!g.plan){el.innerHTML='<b>'+esc(v.name)+'</b><br>'+esc(t('mps.keinPlan',{g:(typeof AT3KLAR==='function'?AT3KLAR((g&&g.grund)||(r&&r.fehler)||'?'):(g&&g.grund)||(r&&r.fehler)||'?')}))+'<br><button class="knopf klein" id="mpsZu">'+esc(t('kb.abbrechen'))+'</button>';$('mpsZu').onclick=mpsZu;return}
  MPS.k[v.stufe]=g.kosten;var p=g.plan,b=p.bauten[0];if(b&&KARTE)KARTE.geh(kbUm(p.x0+b.x+(b.w>>1)),p.y0+b.y+(b.h>>1));
  if(!KB_GAUS&&KARTE&&KARTE.geist)Promise.all([skript('komplettbau.js','AT3KOMPLETT'),KB_T?Promise.resolve(KB_T):holeJson('daten/lastpark.json')]).then(function(x){KB_T=x[1];if(MPS.d!==g||!MPS.offen)return;
   var W=[],L=[],i;for(i=0;i<p.wege.length;i+=3)W.push(kbUm(p.x0+p.wege[i]),p.y0+p.wege[i+1],p.wege[i+2]);
   p.bauten.forEach(function(b){var bi=window.AT3KOMPLETT.bild(KB_T,b.id,b.dreh);L.push({art:bi.art,x:kbUm(p.x0+b.x+(b.w>>1)),y:p.y0+b.y+(b.h>>1),r:0,X0:kbUm(p.x0+b.x),Y0:p.y0+b.y,w:b.w,h:b.h});
    ['ein','aus'].forEach(function(s){var q=b[s];if(q&&KB_T.haeuschen)L.push({art:KB_T.haeuschen[s],x:kbUm(p.x0+q[0]),y:p.y0+q[1],r:b.dreh&1,X0:kbUm(p.x0+q[0]),Y0:p.y0+q[1],w:1,h:1})})});
   L.forEach(function(e){if(!geladen.objekte[e.art])SPAET[e.art]=1;spaetObjekt(e.art)});
   KARTE.geist({wege:W,bauten:L,ok:true,an:function(){return MPS.offen&&window.AT3SPIEL.angetippt==='masterstufe'}})}).catch(function(e){console.warn('Geistervorschau:',e)});
  var sp=bmSag('vorschlag',{building:v.name,cost:g.kosten+' gold'});
  el.innerHTML='<b>'+esc(v.name)+'</b>'+bmZeile(sp)+'<br>'+esc(t('kb.inhalt',{b:g.namen.join(', ')||'—'}))+'<br><span class="leise">'+esc(t('kb.geist'))+'</span>'+
   '<br>'+esc(t('kb.kosten.bauten',{f:g.felder|0,k:g.felder|0}))+'<br>'+esc(t('kb.kosten.wege',{w:g.wege|0,k:g.wege|0}))+'<br><b>'+esc(t('mps.preis',{k:g.kosten|0}))+'</b>'+
   (MPS.notiz?'<br><span class="schlecht">'+esc(MPS.notiz)+'</span>':'')+'<br><span class="'+(MPS_AUS?'schlecht':'leise')+'">'+esc(t(MPS_AUS?'mps.spaeter':'mps.bauen'))+'</span><br><button class="knopf" id="mpsBauen"'+(MPS_AUS?' disabled':'')+'>'+esc(t('kb.bauen'))+'</button> <button class="knopf klein" id="mpsZu">'+esc(t('kb.abbrechen'))+'</button>';
  MPS.notiz='';$('mpsZu').onclick=mpsZu;g.namen.forEach(function(nm,i){MPS.nam[g.plan.bauten[i].id]=nm});
  $('mpsBauen').onclick=function(){if(MPS_AUS)return;$('mpsBauen').disabled=true;KB_WARTE=true;MPS.warte=v;MPS.offen=false;if(KARTE&&KARTE.geist)KARTE.geist(null);KERN.befehl('kbBauen',g.plan);      // N12e3: Stufe bauen (kbstufe.js prüft im Weltkern)
   var sp=bmSag('angenommen');el.innerHTML=esc(t('mps.gebaut',{n:v.name}))+bmZeile(sp);if(!sp)sprich(t('mps.gebaut',{n:v.name}))}},function(e){console.warn('Masterplan:',e)})}
// SB8 (Spielbarkeit): Einstieg über die Bauhütte statt „Build › Attractions › Arena“. Steht die Bauhütte und ist noch kein First Loop gebaut, zeigt #weltInfo
// den Weg zum Plantisch mit Knopf „Take me to the Drafting Shed“ (Kamera hin, Plantisch auf); beim neuen Start fährt die Kamera einmal zur Bauhütte.
// Geladene Stände prüfen erst nach 3 s (dann ist der Stand des Komplettbaus da). Notausschalter ?sb8=0
var SB8_AUS=/[?&]sb8=0/.test(location.search),SB8={neu:false,an:false,wart:false};
function sb8Pruef(){if(LB4||SB8_AUS||SB8.an||SB8.wart)return;if(SB8.neu)sb8Hinweis();else{SB8.wart=true;setTimeout(function(){SB8.wart=false;sb8Hinweis()},3000)}}
function sb8Weg(){if($('sb8Knopf'))$('weltInfo').textContent=''}      // Plantisch offen: Hinweis hat seinen Dienst getan
function sb8Hinweis(){if(SB8.an||PT_AUS||KB_AUS||!GLAD||!GLAD.bauhuette||!GLAD.platz||(KB_M&&KB_M.stufe>=1)||(GLAD.arena&&GLAD.arena.platz))return;SB8.an=true;attHinweis=true;
 var b=GLAD.bauhuette,x=b[0]+2.5,y=b[1]+2.5;if(SB8.neu&&KARTE)KARTE.geh(x,y,0);window.AT3SPIEL.sb8=true;
 $('weltInfo').innerHTML=esc(t('sb8.hinweis'))+'<br><button class="knopf klein" id="sb8Knopf">'+esc(t('sb8.knopf'))+'</button>';
 $('sb8Knopf').onclick=function(){if(KARTE)KARTE.geh(x,y,0);ptOeffnen()}}
function ptOeffnen(){ptLaden().then(function(P){P.oeffnen()},function(e){console.warn('Plan Table:',e);$('karte').textContent='The Plan Table is buried under drawings. Try again in a moment.'})}
var ASS_L=null;      // KH2: Assessment Center (assessment.js), sobald es Gladiatoren gibt; prüft nur bei einer Meldung. Notausschalter ?kh2=0, ?kh=0
function assessNeu(){if(!GLAD||/[?&](kh|kh2)=0\b/.test(location.search))return;if(window.AT3ASSESS){if(window.AT3ASSESS.neu)window.AT3ASSESS.neu(GLAD)}else if(!ASS_L)ASS_L=skript('assessment.js','AT3ASSESS').then(assessNeu,function(e){console.warn('KH2:',e)})}
// BO2 Trophäen anlegen und Bonus anzeigen (ludus/trophaee.js, BOSSE_FAHRPLAN.md): kommt mit den ersten Gladiatoren, fragt nur bei einer Meldung. Notausschalter ?bo2=0, ?bo1=0, ?bo=0
var TRO_L=null;
function troNeu(){if(!GLAD||/[?&](bo|bo1|bo2)=0(?![0-9])/.test(location.search))return;if(window.AT3TROPHAEE)window.AT3TROPHAEE.neu();else if(!TRO_L)TRO_L=skript('ludus/trophaee.js','AT3TROPHAEE').catch(function(e){console.warn('BO2:',e)})}
function beiGladiatoren(d){GLAD=d.meld||null;window.AT3SPIEL.glad=GLAD;assessNeu();troNeu();if(window.AT3RUESTUI){window.AT3RUESTUI.neu(GLAD&&GLAD.rue,KERN,KARTE);if(!$('warenLeiste').hidden)warenZeigen()}      // B6: Waffen und Rüstung
 angMeld();hzMeld();faMeld();tuMeld();fwMeld();      // B19      // N18c4      // N18c5      // N10c2b1      // N10b2
 var AR=GLAD&&GLAD.arena;if(KARTE)festAlle(GLAD&&GLAD.platz?[{art:'markt-stand',x:GLAD.markt[0],y:GLAD.markt[1]}].concat(AR&&AR.platz?(AR.gross?anlageFest(AR.anlage):[{art:'arena-sand',x:AR.x,y:AR.y}]):[]).concat(GLAD.medicus?[{art:'medicus',x:GLAD.medicus[0],y:GLAD.medicus[1]}]:[]).concat(zwFest())
  .concat(AR&&AR.leichen?AR.leichen.map(function(l){return{art:'leiche',x:l.x,y:l.y,info:l}}):[]):[]);lb6Melden();      // G9d2: feste Arena; G9d3: Leichen einen Spieltag
 if(GLAD&&GLAD.bauhuette&&!PT_O&&!PT_L&&!PT_AUS&&(!LB4||hatPark()))ptLaden().catch(function(e){console.warn('Plan Table:',e)});if(GLAD&&GLAD.bauhuette)sb8Pruef();      // N12f2c: Bauhütte steht → Plantisch laden
 // G9d3 Heilung wie 1.0: neuer Spieltag → alle Lebenden im Kampfkern heilen (KA.heile, Tageswechsel aus data.js), Ergebnis mit glaHeil zurück. Einmal je Spieltag.
 var h=GLAD&&GLAD.heil;if(h&&heilWarte!==h.tag){heilWarte=h.tag;
  Promise.all([anschluss(),KERN.glaDaten({heil:1})]).then(function(r){var KA=r[0],D=r[1];if(!D||D.tag!==h.tag||!D.liste.length){if(D&&D.tag===h.tag)KERN.befehl('glaHeil',{tag:h.tag,liste:[]});return null}
   return KA.heile({tag:h.tag,tage:h.tage,spital:h.spital|0,gs:D.liste.map(function(e){return e.g})},'',V).then(function(H){var nach={};H.forEach(function(x){if(x&&x.g)nach[String(x.g.id)]=x});
    KERN.befehl('glaHeil',{tag:h.tag,liste:D.liste.map(function(e){var x=nach[String(e.g.id)];return x?{pid:e.pid,gv:e.gv,g:x.g,hp:x.hp,ruht:x.ruht}:null}).filter(Boolean)})})})
   .catch(function(e){heilWarte=-1;console.warn('Heilung:',e)})}
 var b=GLAD&&GLAD.braucht;if(b){var key=b.tag+':'+b.lot+':'+b.start;if(glaWarte!==key){glaWarte=key;
  anschluss().then(function(KA){return KA.wuerfle({seed:((WSEED>>>0)^Math.imul(b.tag+1,0x9e3779b1))>>>0,n:b.lot+b.start},'',V)}).then(function(L){
   KERN.befehl('glaLot',{tag:b.tag,lot:L.slice(0,b.lot),start:L.slice(b.lot)})},function(e){glaWarte='';console.warn('Sklavenmarkt:',e)})}}
 var M=GLAD&&GLAD.meld,m=M&&M[M.length-1];if(m&&m.tick!==beiGladiatoren.letzt){beiGladiatoren.letzt=m.tick;if(m.bm){if(PT_O&&PT_O.probeMeld)PT_O.probeMeld(m)}else if(m.rk){var X3=window.AT3HANDLUNG_N10D3;if(X3&&X3.meldText)$('weltInfo').textContent=X3.meldText(m)}else if(m.med){MED.warte=0;$('weltInfo').textContent=m.ok?t('med.ok',{n:m.name,s:t('med.tier.'+m.tier),k:m.kosten}):t('med.nein.'+m.grund)}else if(window.AT3SPIEL.angetippt==='markt'){$('weltInfo').textContent=m.ok?t('markt.gekauft',{n:m.name}):t('markt.nein.'+m.grund);
   if(m.ok)aufdecken(m);else if(m.grund==='no_gold'&&HANDEL){MK.quote=zieh('broke');sprich(MK.quote)}}}
 if(window.AT3SPIEL.angetippt==='markt')marktKarte(true);
 if(window.AT3SPIEL.angetippt==='medicus')medicusKarte(true);
 if(PERSON&&window.AT3SPIEL.angetippt==='person:'+PERSON.id){personKarte.still=true;personKarte(PERSON)}
 arenaMeld();figurenPflegen();besArenaPflegen()}
// ── AR2b Zuschauer auf der Karte (Thomas 21.11.2026): Lage kommt je Takt vom Weltkern (beiBesucher → KARTE.besucher). Für die Wege drinnen braucht die Karte
// Arena und Sitzplätze (arena-sitze.js, erst beim ersten Zuschauer geladen); Blätter der 60 Besuchertypen zeichnet der Kampfkern (KA.kfiguren btypen),
// nur für Typen, die gerade im Bild fehlen, höchstens 8 je Auftrag, ein Auftrag unterwegs. Antippen: Name im Klang der Kultur des Herkunftsorts (herrscher.js
// Namenstafel, fest aus Termin und Nummer), Stand, Herkunft, Zustand. Kerne: hier nur Nachfrage und Text. Notausschalter ?ar2b=0 (auch im Weltkern) ──
var BESL=null, BESW=false, AR2B_AUS=/[?&]ar2b=0/.test(location.search);
// AR2c1: die Blätter kommen gleich mit den Bildern von vorn und hinten (für First Person, figurbild.js vornHinten). Notausschalter ?ar2c=0
var AR2C_AUS=/[?&]ar2c=0/.test(location.search);
function skript(src,glob){return new Promise(function(ok,no){if(window[glob])return ok();var s=document.createElement('script');s.src=src+'?v='+V;s.onload=ok;s.onerror=function(){no(new Error(src))};document.head.appendChild(s)})}
// TR2 Turniere (arenaturnier-ui.js, TURNIER_FAHRPLAN.md): Schild am Tor, Anmeldung, Turnierbaum. Nur Laden, erst wenn ein Turnier ansteht. Notausschalter ?tr=0 (auch ?ap=0)
var TR_O=null;
if(!/[?&](tr|ap)=0(&|$)/.test(location.search))window.addEventListener('at3:arenaturnier',function(ev){var m=ev.detail;if(!window.AT3ARENATURNIERUI&&!(m&&(m.plan||m.t)))return;skript('arenaturnier-ui.js','AT3ARENATURNIERUI').then(function(){var a=akO();
 TR_O=TR_O||{json:holeJson,v:V,bereit:function(){return !!KARTE&&!!GLAD&&!!GLAD.platz},glad:a.glad,kern:KERN,frage:a.frage,heim:a.heim,fa:a.fa,skript:skript,anschluss:anschluss,pause:arenaPause,weiter:arenaWeiter,sprich:sprich,info:function(x){$('weltInfo').textContent=x},ruhm:function(n){if(!SB17_AUS)RUHM.s+=n}};
 return window.AT3ARENATURNIERUI.meld(KERN.zustand.arenaturnier,TR_O)}).catch(function(e){console.warn('Tournament:',e)})});
// BS8 Bogenturniere (bogenturnier-ui.js, BOGENTURNIER_FAHRPLAN.md): Schild am Tor, Anmeldung, Festplatz, Apfelbude. Nur Laden, erst wenn ein Treffen ansteht. Notausschalter ?bs8=0 (auch ?bs=0, ?ap=0)
if(!/[?&](bs|bs1|bs8|ap)=0(&|$)/.test(location.search))window.addEventListener('at3:bogenturnier',function(ev){var m=ev.detail;if(!window.AT3BOGENUI&&!(m&&(m.plan||m.t)))return;skript('bogenturnier-ui.js','AT3BOGENUI').then(function(){var a=akO();return window.AT3BOGENUI.meld(KERN.zustand.bogenturnier,{json:holeJson,v:V,bereit:function(){return !!KARTE&&!!GLAD&&!!GLAD.platz},glad:a.glad,kern:KERN,fa:a.fa,skript:skript,anschluss:anschluss,pause:arenaPause,weiter:arenaWeiter,sprich:sprich,info:function(x){$('weltInfo').textContent=x}})}).catch(function(e){console.warn('Archery:',e)})});
// AP12 Fremde Schulen fordern heraus (herausforderung-ui.js, ARENAPARK_FAHRPLAN.md): Bote, Zettel an der Missionstafel, Brief. Nur Laden, erst mit der ersten Herausforderung. Notausschalter ?ap12=0 (auch ?ap=0, ?ap6=0, ?ap11=0)
var HF_O=null;
if(!AK_AUS&&!FA_AUS&&!/[?&]ap(6|11|12)?=0(&|$)/.test(location.search))window.addEventListener('at3:herausforderung',function(ev){if(!window.AT3FORDERUNGUI&&!(ev.detail&&(ev.detail.offen||ev.detail.brief)))return;skript('herausforderung-ui.js','AT3FORDERUNGUI').then(function(){var a=akO();
 HF_O=HF_O||{json:holeJson,v:V,bereit:function(){return !!KARTE&&!!GLAD&&!!GLAD.platz&&!!GLAD.fa},glad:a.glad,kern:KERN,frage:a.frage,heim:a.heim,skript:skript,anschluss:anschluss,pause:arenaPause,weiter:arenaWeiter,oeffne:arenaOeffnen,sprich:sprich,info:function(x){$('weltInfo').textContent=x},
  fa:function(){return skript('stadtfigur.js','AT3STADTFIGUR').then(function(){return skript('herrscher.js','AT3HERRSCHER')}).then(faLaden)}};
 return window.AT3FORDERUNGUI.meld(KERN.zustand.herausforderung,HF_O)}).catch(function(e){console.warn('Challenge:',e)})});
// SF0 Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md), seit SF9 (Freigabe Thomas 14.12.2026) die Startansicht von AT3: ohne Schalter werden ludus/kern.js und ludus/orte.js geladen, danach (SF2) die Teile boden, haeuser-ost, haeuser-west (SF5: plan, leute), soweit vorhanden (fehlt einer, wird er übersprungen); das Feld steht vor der Weltkarte, das Tor zur Welt führt zu ihr. Mit ?ludus4=0 bleibt AT3 wie vorher (ohne Spielfeld).
// GB0 Neue Häuser (ludus/gebaeude.js, GEBAEUDE_FAHRPLAN.md): lädt selbst alle Gebäudedateien geb-*.js, bevor die alten Häuser kommen; was sich anmeldet, ersetzt sein altes Haus. Notausschalter ?gb=0, ?gb1=0 bis ?gb12=0
// WK4 Listen, Waffenbrief und Ausmisten (ludus/waffenliste.js, ludus/waffenbrief.js, WAFFENKAMMER_FAHRPLAN.md): nur Laden, öffnet sich an der Armoury (tippen.js). Notausschalter ?wk4=0, ?wk=0
// MV3 Gesichter am Markt (ludus/marktgast.js, MARKT_FAHRPLAN.md): Karte der Besucher, Auskunft auf der Weltkarte, „Show home“ und zurück. Notausschalter ?mv3=0, ?mv=0
function mv3Laden(){if(/[?&]mv3?=0\b/.test(location.search))return null;return skript('ludus/marktgast.js','AT3MARKTGAST').then(function(){window.AT3MARKTGAST.start({kern:function(){return KERN},json:holeJson,skript:skript,t:t,sprich:sprich,stimme:function(){return STIMME&&STIMME.istAn()?STIMME:null},
 nahBild:function(w){return anschluss().then(function(KA){return KA.nahbild(w,'',V)})},zeigeHeim:heimZeigen,marke:function(){HEIM_NR++;if(KARTE)KARTE.hausMarke(null)},uhr:function(an){window.AT3SPIEL.uhrHalt(an)},
 zumOrt:function(p){if(!KARTE)return;HEIM_NR++;KARTE.hausMarke(null);for(var i=0;i<24;i++){var c=KARTE.kamera();if(!c.globus&&c.lod<=1)break;KARTE.zoom(-1)}if(p)KARTE.zeigeAuf(p[0],p[1]);try{$('weltCv').scrollIntoView({block:'center'})}catch(x){}},
 zurReise:function(p,v){if(!KARTE)return;KARTE.zeigeAuf(p[0],p[1]);KERN.verkehrInfo(v.platz,v.kenn).then(function(a){if(a)KARTE.zeigeAuf(a.x,a.y)});      // Lage frisch: der genaue Straßenlauf kann inzwischen nachgeladen sein
  try{$('weltCv').scrollIntoView({block:'center'})}catch(x){}verkehrKarte(v)},
 nahReise:function(v,text,p,g){if(!nahGeht())return;var key='verkehr:'+v.platz;nahLaden().then(function(GR){if(window.AT3SPIEL.angetippt===key)GR.nahZeige(nahO(key,$('weltInfo'),{text:text,p:p,g:g}))}).catch(function(e){console.warn('Nahaufnahme:',e)})}})}).catch(function(e){console.warn('MV3:',e)})}
// MV8 Nachrichten aus der Welt (marktgerede.js, MARKT_FAHRPLAN.md): Abschnitt „News from …“ auf der Karte jedes Besuchers, Tipps führen zum Ort. Notausschalter ?mv8=0, ?mv=0
function mv8Laden(){if(/[?&]mv8?=0\b/.test(location.search)||!window.AT3MARKTGAST)return null;return skript('marktgerede.js','AT3MARKTGEREDE').then(function(){window.AT3MARKTGEREDE.start({kern:function(){return KERN},json:holeJson,markt:function(k){return KARTE&&KARTE.markt?KARTE.markt(k):null}})}).catch(function(e){console.warn('MV8:',e)})}
// AW3 Start am Tor (ludus/kampfstart.js, TURNIER_FAHRPLAN.md): roter Knopf FIGHT und Schwerter am Tor öffnen die Seite „Kampf wählen“. Notausschalter ?aw3=0, ?aw=0
function aw3Laden(){if(!/[?&]aw3?=0(&|$)/.test(location.search))skript('ludus/kampfstart.js','AT3KAMPFSTART').catch(function(e){console.warn('AW3:',e)})}
// CE4 Die Liste „Cage 'Em All“ (ludus/tieralbum-ui.js, BESTIENTAFEL_FAHRPLAN.md): nur Laden, öffnet sich an der Karte des Beastriums (tippen.js), ab CE3 an der Tafel. Notausschalter ?ce4=0, ?ce=0
function ce4Laden(){if(!/[?&]ce[14]?=0(?![0-9])/.test(location.search))skript('ludus/tieralbum-ui.js','L4ALBUM').catch(function(e){console.warn('CE4:',e)})}
// VB7 Tutorials (ludus/tutorial.js, VOLLBILD_FAHRPLAN.md): nur Laden, sobald das Antippen steht; ein Tutorial holt es sich selbst. Notausschalter ?vb7=0
// GM2 Gladiatormenü (ludus/mann.js, GLADIATORMENUE_FAHRPLAN.md): Rahmen um alles, was es über einen Mann gibt; ersetzt die Karte beim Antippen. Notausschalter ?gm2=0, ?gm=0
function gm2Laden(){return /[?&]gm2?=0(?![0-9])/.test(location.search)?null:skript('ludus/mann.js','AT3MANN').catch(function(e){console.warn('GM2:',e)}).then(function(){return /[?&]gm3=0(?![0-9])/.test(location.search)?null:skript('ludus/mann-gear.js','AT3MANNGEAR').catch(function(e){console.warn('GM3:',e)})}).then(function(){return !window.AT3MANN||/[?&]gm5=0(?![0-9])/.test(location.search)?null:skript('ludus/mann-seiten.js','AT3MANNSEITEN').catch(function(e){console.warn('GM5:',e)})}).then(function(){return /[?&]gm7=0(?![0-9])/.test(location.search)?null:skript('ludus/numerius.js','AT3NUMERIUSSEITE').catch(function(e){console.warn('GM7:',e)})})}      // GM7: Seite Numerius
// GM4 Seite Talent und „1 in …“ (ludus/talent.js). Notausschalter ?gm4=0, dazu ?gm2=0, ?gm=0
function gm4Laden(){return /[?&]gm[24]?=0(?![0-9])/.test(location.search)||!window.AT3MANN?null:skript('ludus/talent.js','AT3TALENT').catch(function(e){console.warn('GM4:',e)})}
// GM6 The Men (ludus/men.js): Siegertreppe, Rangfolge, Needs you und Liste aller Männer; ersetzt die Namensliste an Barracks und Ludus. Notausschalter ?gm6=0, ?gm=0 (mit ?gm2=0 ebenfalls aus)
function gm6Laden(){return !window.AT3MANN||/[?&]gm6?=0(?![0-9])/.test(location.search)?null:skript('ludus/men.js','AT3MEN').catch(function(e){console.warn('GM6:',e)})}
// GM8 Doppeltes abräumen: Das Gladiatormenü ist der einzige Ort für alles über einen Mann, die alten Ansichten gibt es nur noch mit ?gm=0 (oder ?gm8=0: Stand vor GM8). AT3GM8.warte(fn) merkt
// sich ein Antippen, solange das Menü noch lädt (true = fn kommt gleich); danach false. Lädt es gar nicht, bleibt die alte Karte als Notnagel.
if(!/[?&]gm[28]?=0(?![0-9])/.test(location.search))window.AT3GM8={fertig:false,w:null,warte:function(fn){if(this.fertig)return false;this.w=fn;return true}};
function gm8Fertig(){var G=window.AT3GM8;if(!G)return null;return Promise.race([new Promise(function(ok){setTimeout(ok,8000)}),Promise.all(['AT3MANN','AT3MEN','AT3NUMERIUSSEITE'].map(function(n){return window[n]&&window[n].bereit}))]).catch(function(){}).then(function(){G.fertig=true;var f=G.w;G.w=null;if(f)f()})}
// SPR3a Sprechblasen (ludus/ton.js Tonliste, ludus/sprechblase.js Baustein, SPRECHBLASEN_FAHRPLAN.md): vor den Tutorials, damit schon das erste die neue Blase hat. Notausschalter ?spr=0, nur Tutorials ?spr3a=0
// SPR7 (ludus/tonschrift.js): in Nahaufnahme und Bossrede bekommt nur die Schrift den Tonfall. Notausschalter ?spr7=0 (auch Theater und Nachtraub)
function sprLaden(){return /[?&]spr=0(?![0-9])/.test(location.search)?null:skript('ludus/ton.js','L4TON').then(function(){window.L4TON.laden();return skript('ludus/sprechblase.js','L4BLASE')}).then(function(){return /[?&]spr7=0(?![0-9])/.test(location.search)?null:skript('ludus/tonschrift.js','L4TONSCHRIFT')}).catch(function(e){console.warn('SPR:',e)})}
function vb7Laden(){return /[?&]vb7=0(?![0-9])/.test(location.search)||!window.L4TIPPEN?null:skript('ludus/tutorial.js','L4TUT').catch(function(e){console.warn('VB7:',e)})}
// S6 Kleine Ziele nach der Führung (ludus/ziele.js, Rechnung ziele.js im Weltkern): nach den Tutorials, damit bekannt ist, ob die Führung noch läuft. Notausschalter ?s6=0
function s6Laden(){return /[?&](s6|sl2)=0(?![0-9])/.test(location.search)?null:skript('ludus/ziele.js','L4ZIELE').catch(function(e){console.warn('S6:',e)})}
// Spielstart schneller: Was unter Tage liegt, lädt erst, wenn das Spielfeld im Bild fertig gemalt ist (L4.eile, höchstens 20 s nach dem Start) und der Bilderkatalog da ist, nicht alles zugleich
function eileVorbei(){return new Promise(function(ok){var t0=0;(function schau(){var an=SPS&&window.L4&&L4.eile;if(an&&!L4.eile()&&!t0)t0=performance.now();if(an&&(!t0||window.AT3SPIEL_KATALOG===false&&performance.now()-t0<6000))setTimeout(schau,120);else ok()})()})}
// FI4 The Counting Chair und The Books (ludus/finanzstand.js, FINANZEN_FAHRPLAN.md): Stand von Silvius auf der Wiese vor dem Ludus, ein Tipp öffnet die Finanzübersicht. Notausschalter ?fi4=0, ?fi=0
function ludus4Laden(){if(/[?&]ludus4=0\b/.test(location.search))return;skript('ludus/kern.js','L4').then(function(){return /[?&]gb14v?=0(?![0-9])/.test(location.search)?null:skript('ludus/vorzeichner.js','L4VORZEICHNER').catch(function(e){console.warn('GB14:',e)})}).then(function(){return skript('ludus/orte.js','L4ORTE')}).then(function(){return skript('ludus/karrenbau.js','AT3KARRENBAU').catch(function(e){console.warn('MV5:',e)})}).then(function(){return(/[?&]mv0?=0\b/.test(location.search)?['boden']:/[?&]mv[25]?=0\b/.test(location.search)?['boden','markt']:/[?&](mv7b1?|mv7a)=0\b/.test(location.search)?['boden','markt','karrenplatz']:['boden','markt','karrenplatz','ochsen']).concat(['grund'],['gebaeude','haeuser-ost','haeuser-west','medicushaus','gelaende','plan','gespraeche','leute','schmiede','grom','valeria-bild','npc','leben','missionen','tippen','bogner-laden','bericht','nacht']).reduce(function(p,n){return p.then(function(){return skript('ludus/'+n+'.js','L4_'+n).then(function(){return n==='gebaeude'&&window.L4GEB?window.L4GEB.laden(skript):null}).catch(function(){})})},Promise.resolve())}).then(function(){return /[?&](lb|lb3)=0\b/.test(location.search)?null:skript('lagerhaus.js','AT3LAGER').catch(function(){})}).then(gm2Laden).then(gm4Laden).then(gm6Laden).then(gm8Fertig).then(mv3Laden).then(sprLaden).then(vb7Laden).then(s6Laden).then(mv8Laden).then(function(){return /[?&](mv(0|12)?|wk|wk5)=0(?![0-9])/.test(location.search)?null:skript('ludus/feilschszene.js','AT3FEILSCHSZENE').catch(function(e){console.warn('MV12:',e)})}).then(function(){return /[?&](wk|wk5)=0\b/.test(location.search)?null:skript('ludus/kunden.js','AT3KUNDEN').catch(function(e){console.warn('WK5:',e)})}).then(function(){return /[?&]lh3?=0(?![0-9])/.test(location.search)?null:skript('ludus/warenbild.js','L4WARENBILD').catch(function(e){console.warn('LH3:',e)})}).then(function(){return /[?&](mv|mv0|mv4)=0(?![0-9])/.test(location.search)?null:skript('ludus/staende.js','L4STAENDE').catch(function(e){console.warn('MV4:',e)})}).then(function(){return /[?&](mv|mv0|mv4|mv13a|mv13b)=0(?![0-9])/.test(location.search)?null:skript('ludus/koepfe.js','L4KOEPFE').catch(function(e){console.warn('MV13b:',e)})}).then(function(){return !window.L4KARREN||/[?&]tk(11)?=0(?![0-9])/.test(location.search)?null:skript('ludus/kaefigkarren.js','L4KAEFIGKARREN').catch(function(e){console.warn('TK11:',e)})}).then(function(){return /[?&](mv|mv0|mv4|mv11)=0(?![0-9])/.test(location.search)?null:skript('ludus/marktleben.js','L4MARKTLEBEN').catch(function(e){console.warn('MV11:',e)})}).then(function(){return /[?&](bd|bd3)=0(?![0-9])/.test(location.search)?null:skript('ludus/barde.js','L4BARDE').catch(function(e){console.warn('BD3:',e)})}).then(function(){return !window.L4BARDE||/[?&](bd|bd11)=0(?![0-9])/.test(location.search)?null:skript('ludus/barde-trio.js','L4BARDETRIO').catch(function(e){console.warn('BD11:',e)})}).then(function(){return !window.L4BARDETRIO||/[?&](bd|bd20)=0(?![0-9])/.test(location.search)?null:skript('ludus/barde-haende.js','L4BARDEHAENDE').catch(function(e){console.warn('BD20:',e)})}).then(function(){return !window.L4BARDE||/[?&](bg|bg8)=0(?![0-9])/.test(location.search)?null:skript('ludus/boss-pfahl.js','L4BOSSPFAHL').catch(function(e){console.warn('BG8:',e)})}).then(function(){return !window.L4BARDE||/[?&](bd|bd5)=0(?![0-9])/.test(location.search)?null:skript('barde/auftritt.js','AT3AUFTRITT').catch(function(e){console.warn('BD5:',e)})}).then(function(){return !window.AT3AUFTRITT||!window.L4BOSSPFAHL||/[?&](bg|bg9)=0(?![0-9])/.test(location.search)?null:skript('barde/boss-auftritt.js','AT3BOSSAUFTRITT').catch(function(e){console.warn('BG9:',e)})}).then(function(){return !window.AT3AUFTRITT||!window.L4BARDETRIO||/[?&](bd|bd13|bd14)=0(?![0-9])/.test(location.search)?null:skript('barde/gezaenk.js','AT3GEZAENK').catch(function(e){console.warn('BD14:',e)})}).then(function(){return !window.L4BARDE||/[?&](bd|bd8)=0(?![0-9])/.test(location.search)?null:skript('barde/liederbuch.js','AT3LIEDERBUCH').catch(function(e){console.warn('BD8:',e)})}).then(function(){return /[?&](mv|mv0|ml|ml3)=0(?![0-9])/.test(location.search)?null:skript('ludus/maler.js','L4MALER').catch(function(e){console.warn('ML3:',e)})}).then(function(){return !window.L4MALER||/[?&]ml5=0(?![0-9])/.test(location.search)?null:skript('ludus/maler-kunden.js','L4MALERKUNDEN').catch(function(e){console.warn('ML5:',e)})}).then(function(){return !window.L4MALER||/[?&]ml6=0(?![0-9])/.test(location.search)?null:skript('ludus/malerleben.js','L4MALERLEBEN').catch(function(e){console.warn('ML6:',e)})}).then(function(){return /[?&](mv|mv0|td|td3)=0(?![0-9])/.test(location.search)?null:skript('ludus/fundbuero.js','L4FUND').catch(function(e){console.warn('TD3:',e)})}).then(function(){return !window.L4FUND||/[?&]td[24]=0(?![0-9])/.test(location.search)?null:skript('ludus/dieb-figur.js','L4DIEBFIGUR').then(function(){return skript('ludus/diebe.js','L4DIEBE')}).catch(function(e){console.warn('TD4:',e)})}).then(function(){return !window.AT3KUNDEN||/[?&](mv|mv0|td|td9|td10)=0(?![0-9])/.test(location.search)?null:skript('ludus/schaulust.js','L4SCHAU').catch(function(e){console.warn('TD10:',e)})}).then(function(){return !window.L4SCHAU||/[?&]cg2?=0(?![0-9])/.test(location.search)?null:skript('ludus/crapulus.js','L4CRAPULUS').then(function(){return window.L4CRAPULUS.saat(function(){return WSEED})}).then(function(){return /[?&]cg3=0(?![0-9])/.test(location.search)?null:skript('ludus/crapulus-leute.js','L4CRAPULUSLEUTE').catch(function(e){console.warn('CG3:',e)})}).catch(function(e){console.warn('CG2:',e)})}).then(function(){return !window.L4DIEBE||/[?&]td5=0(?![0-9])/.test(location.search)?null:skript('ludus/diebszenen.js','L4DIEBSZENEN').catch(function(e){console.warn('TD5:',e)})}).then(function(){return !window.L4DIEBE||/[?&]td6=0(?![0-9])/.test(location.search)?null:skript('ludus/diebleben.js','L4DIEBLEBEN').catch(function(e){console.warn('TD6:',e)})}).then(function(){return !window.L4BARDE||/[?&](bd|bd7)=0(?![0-9])/.test(location.search)?null:skript('ludus/barde-publikum.js','L4BARDEPUBLIKUM').catch(function(e){console.warn('BD7:',e)})}).then(function(){return /[?&](wk|wk4)=0(?![0-9])/.test(location.search)?null:skript('ludus/waffenliste.js','AT3WAFFENLISTE').then(function(){return skript('ludus/waffenbrief.js','AT3WAFFENBRIEF')}).then(function(){return /[?&]ng8?=0(?![0-9])/.test(location.search)?null:skript('ludus/arsenalbuch.js','AT3ARSENALBUCH').catch(function(e){console.warn('NG8:',e)})}).then(function(){return /[?&]gu3=0(?![0-9])/.test(location.search)?null:skript('ludus/ausruesten.js','AT3AUSRUESTEN')}).catch(function(e){console.warn('WK4:',e)})}).then(function(){return /[?&](ws|ws0|ws2|ws5)=0(?![0-9])/.test(location.search)?null:skript('ludus/schmiede-laden.js','L4SCHMIEDLADEN').catch(function(e){console.warn('WS5:',e)})}).then(function(){return /[?&]fi4?=0(?![0-9])/.test(location.search)?null:skript('ludus/finanzstand.js','L4FINANZEN').catch(function(e){console.warn('FI4:',e)})}).then(function(){return !window.L4FINANZEN||/[?&]fi5?=0(?![0-9])/.test(location.search)?null:skript('ludus/silvius.js','L4SILVIUS').catch(function(e){console.warn('FI5:',e)})}).then(function(){window.L4.start({vor:$('welt'),fokus:'courtyard',oeffneWelt:function(){$('welt').scrollIntoView({block:'start',behavior:'smooth'})}});if(lb5Wahl)lb5Feld(false)}).then(eileVorbei).then(function(){aw3Laden();ce4Laden();if(!/[?&]sl0=0\b/.test(location.search))return skript('ludus/unten/kern.js','L4U').then(function(){return skript('ludus/unten/bausteine.js','L4UBAU')}).then(function(){return /[?&]sl4=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kaserne.js','L4KASERNE').catch(function(e){console.warn('SL4:',e)})}).then(function(){return !window.L4KASERNE||/[?&](bg|bg3)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kerker.js','L4KERKER').catch(function(e){console.warn('BG3:',e)})}).then(function(){return !window.L4KERKER||/[?&](bg|bg6)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kerker-leute.js','L4KERKERLEUTE').catch(function(e){console.warn('BG6:',e)})}).then(function(){return !window.L4KERKERLEUTE||/[?&](bg|bg7)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kerker-rede.js','L4KERKERREDE').catch(function(e){console.warn('BG7:',e)})}).then(function(){return /[?&]sl8=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/beastrium.js','L4BEAST').catch(function(e){console.warn('SL8:',e)})}).then(function(){return !window.L4BEAST||/[?&]bt3?=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/tiergrube.js','L4TIERGRUBE').then(function(){return /[?&]bt4=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/placida.js','L4PLACIDA')}).then(function(){return /[?&]bt6=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/zuschauen.js','L4ZUSCHAUEN')}).catch(function(e){console.warn('BT3:',e)})}).then(function(){return /[?&](ug|ug1)=0\b/.test(location.search)?null:skript('ludus/unten/keller.js','L4KELLER').then(function(){return /[?&]ug3c=0\b/.test(location.search)?null:skript('ludus/unten/keller-attacken.js','L4ATTACKEN').catch(function(){})}).then(function(){return skript('ludus/kellerplan.js','L4KPLAN').catch(function(){})}).then(function(){return /[?&](ug3|ug3a)=0\b/.test(location.search)?null:skript('ludus/unten/keller-grube.js','L4KGRUBE').catch(function(e){console.warn('UG3a:',e)})}).then(function(){return /[?&](ug3|ug3b)=0\b/.test(location.search)?null:skript('ludus/unten/keller-schuss.js','L4KSCHUSS')}).then(function(){return /[?&](ug4|ug4a)=0\b/.test(location.search)?null:skript('ludus/unten/keller-kraft.js','L4KKRAFT').catch(function(e){console.warn('UG4a:',e)})}).then(function(){return /[?&](ug4|ug4b)=0\b/.test(location.search)?null:skript('ludus/unten/keller-bahn.js','L4KBAHN').catch(function(e){console.warn('UG4b:',e)})}).then(function(){return /[?&](ug3|ug3a|ug7)=0\b/.test(location.search)?null:skript('ludus/unten/keller-tafel.js','L4KTAFEL').catch(function(e){console.warn('UG7:',e)})}).then(function(){return /[?&]ug6=0\b/.test(location.search)?null:skript('ludus/unten/keller-szenen.js','L4KSZENEN').catch(function(e){console.warn('UG6:',e)})}).then(function(){return /[?&](ug4a?|fs|fs4[124])=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/keller-boxkampf.js','L4KBOXKAMPF').catch(function(e){console.warn('FS44:',e)})}).then(function(){return /[?&](na|na4)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/nachtschule.js','L4NACHTSCHULE').catch(function(e){console.warn('NA4:',e)})}).then(function(){return /[?&](km|km4)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/keller-band.js','L4KELLERBAND').catch(function(e){console.warn('KM4:',e)})})}).then(function(){return /[?&](th|th1)=0\b/.test(location.search)?null:skript('ludus/unten/totenhalle.js','L4TOTE').then(function(){return /[?&]th3=0\b/.test(location.search)?null:skript('ludus/unten/totenhalle-graeber.js','L4GRAEBER').catch(function(e){console.warn('TH3:',e)})})}).then(function(){return /[?&](th|th1|th4)=0\b/.test(location.search)?null:skript('ludus/unten/geisterrede.js','L4GEISTER').catch(function(e){console.warn('TH4:',e)})}).then(function(){return /[?&](th|th1|th6)=0\b/.test(location.search)?null:skript('ludus/tut/totenhalle.js','L4THINTRO').catch(function(e){console.warn('TH6:',e)})}).then(function(){return /[?&](th|th1|th7)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/totenhalle-leben.js','L4TOTLEBEN').catch(function(e){console.warn('TH7:',e)})}).then(function(){return /[?&](th|th1|th9)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/totenhalle-fans.js','L4TOTFANS').catch(function(e){console.warn('TH9:',e)})}).then(function(){return /[?&](kh1?|khh)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/krankenhaus.js','L4KRANKENHAUS').catch(function(e){console.warn('KH1:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&]kh4=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-betten.js','L4KHBETTEN').catch(function(e){console.warn('KH4:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&]kh[35]=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-stuhl.js','L4KHSTUHL').catch(function(e){console.warn('KH5:',e)})}).then(function(){return /[?&](kh[127]?|khh)=0(?![0-9])/.test(location.search)||!window.L4KRANKENHAUS?null:skript('ludus/unten/kh-stationen.js','L4KHSTATIONEN').catch(function(e){console.warn('KH7:',e)})}).then(function(){return !window.L4KHSTATIONEN||/[?&]kh8=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-stationen-2.js','L4KHSTATIONEN2').catch(function(e){console.warn('KH8:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&](kh3|kh6a)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-tisch.js','L4KHTISCH').catch(function(e){console.warn('KH6a:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&](kh3|kh6b)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-op.js','L4KHOP').catch(function(e){console.warn('KH6b:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&]kh10=0(?![0-9])/.test(location.search)?null:skript('ludus/tut/medicus.js','L4KHINTRO').catch(function(e){console.warn('KH10:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&]kh9a=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-valeria.js','L4KHVALERIA').catch(function(e){console.warn('KH9a:',e)})}).then(function(){return !window.L4KRANKENHAUS||/[?&]kh9b=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/kh-leben.js','L4KHLEBEN').catch(function(e){console.warn('KH9b:',e)})}).then(function(){return /[?&]th5=0(?![0-9])/.test(location.search)?null:skript('kampfchronik.js','AT3CHRONIK').then(function(){return skript('kampfarchiv.js','AT3ARCHIV')}).then(function(){return window.AT3ARCHIV.start({anschluss:anschluss,V:V,json:holeJson,seed:function(){return WSEED}})}).catch(function(e){console.warn('TH5:',e)})}).then(function(){return /[?&](wk|wk2)=0\b/.test(location.search)?null:(/[?&]wk3=0(?![0-9])/.test(location.search)?Promise.resolve():skript('ludus/unten/waffen-regale.js','L4REGALE').catch(function(e){console.warn('WK3:',e)})).then(function(){return /[?&]wk6=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/vitrinen.js','L4VITRINEN').catch(function(e){console.warn('WK6:',e)})}).then(function(){return skript('ludus/unten/waffenkammer.js','L4KAMMER')}).then(function(){return /[?&]wk7=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/waffen-leben.js','L4KLEBEN').catch(function(e){console.warn('WK7:',e)})}).catch(function(e){console.warn('WK2:',e)})}).then(function(){return /[?&](ko|ko3)=0(?![0-9])/.test(location.search)?null:skript('ludus/unten/komitee.js','L4KOMITEE').catch(function(e){console.warn('KO3:',e)})})}).catch(function(e){console.warn('Spielfeld 4.0:',e)})}   // SL0: Karten unter Tage (ludus/unten/), Notausschalter ?sl0=0   // LB3: Lagerhaus und Marktstand (lagerhaus.js)
if(!/[?&](ludus4|ts[25]?|gm2?)=0(?![0-9])/.test(location.search))(function warte(){if(!(window.AT3MANN&&window.L4&&L4.laeuft&&L4.laeuft()))return setTimeout(warte,500);eileVorbei().then(function(){return skript('ludus/scout.js','AT3SCOUTSEITE')}).catch(function(e){console.warn('TS5:',e)})})();      // TS5 Ask Fabian (ludus/scout.js, TALENTSCOUT_FAHRPLAN.md): erst wenn das Spielfeld steht. Notausschalter ?ts5=0, ?ts=0
// LH6 Preise und Verkaufsorte der Lagerhalle (lagerpreis.js, LAGERHALLE_FAHRPLAN.md): reine Rechnung und Boten, nichts zu sehen. Geladen beim ersten Lager- oder Tagesereignis, spätestens kurz nach dem Start; ?lh=0 und ?lh6=0 aus
var LH6_P=null;function lh6Laden(){if(/[?&](lh|lh6)=0(?![0-9])/.test(location.search))return Promise.resolve(null);return LH6_P||(LH6_P=skript('lagerpreis.js','AT3LAGERPREIS').then(function(){window.AT3LAGERPREIS.starten();return window.AT3LAGERPREIS}).catch(function(e){console.warn('LH6:',e);return null}))}
['at3:lager','at3:tagesbericht'].forEach(function(n){window.addEventListener(n,function f(){window.removeEventListener(n,f);lh6Laden()})});setTimeout(lh6Laden,6000);
// LH4 Die Lagerhalle unter dem Warehouse (ludus/unten/lagerhalle.js, LAGERHALLE_FAHRPLAN.md): geladen, sobald die Bausteine der Karten unter Tage da sind; Notausschalter ?lh=0, ?lh4=0
(function lh4Laden(){if(/[?&](lh|lh1|lh4|sl0|ludus4)=0(?![0-9])/.test(location.search))return;if(!window.L4UBAU||!window.L4MARKT||!window.L4STAENDE)return setTimeout(lh4Laden,1500);skript('ludus/unten/lager-regale.js','L4LAGERREGAL').then(function(){return skript('ludus/unten/lager-haufen.js','L4LAGERHAUFEN')}).then(function(){return skript('ludus/unten/lagerhalle.js','L4LAGERHALLE')}).catch(function(e){console.warn('LH4:',e)})})();
(function sc5Laden(){if(/[?&](sc|sc2|sc5|sl0|ludus4)=0(?![0-9])/.test(location.search))return;if(!window.L4UBAU||!window.L4KOMITEE&&!/[?&]ko3?=0(?![0-9])/.test(location.search))return setTimeout(sc5Laden,1500);skript('ludus/unten/schatzkammer.js','L4SCHATZ').catch(function(e){console.warn('SC5:',e)})})();      // SC5 Die Schatzkammer hinter der Tür im Komitee (SCHATZKAMMER_FAHRPLAN.md): ?schatz=1 öffnet sie gleich, Notausschalter ?sc=0, ?sc5=0
// SL2 Missionstafel am Tor (ludus/missionen.js, SPIELFELD2_FAHRPLAN.md): Go öffnet nur vorhandene Abläufe: Weltkarte, nächstes passendes Ziel zur Heimat (Park), dann
// „Deal with it“ an Karawane (Traffic an) oder Außenposten, Stadtansicht (Haus, Besuch, fremde Arena ab Größe 5), Hundefang-Karren, Fallen, Beastmaster. Keine neuen Regeln. ?sl2=0 aus
var SL2_AUS=/[?&]sl2=0\b/.test(location.search);
function l4Lage(){var G=GLAD,per=G&&G.per||{},n=0,weg={},w=0,id;for(id in per)if(per[id])n++;
 [G&&G.ang,G&&G.fa].forEach(function(A){(A&&A.zug||[]).forEach(function(z){(z.ids||[]).forEach(function(i){if(per[i]&&!weg[i]){weg[i]=1;w++}})})});
 (G&&G.su&&G.su.trupp?G.su.trupp.ids:[]).forEach(function(i){if(per[i]&&!weg[i]){weg[i]=1;w++}});      // TF8: mit Rabies' Suchtrupp unterwegs
 for(id in per)if(per[id]&&per[id].fuhre&&!weg[id]){weg[id]=1;w++}      // MV2: zieht gerade einen Karren
 var fa=G&&G.fa&&!G.fa.aus?{zug:(G.fa.zug||[]).length,max:G.fa.maxz|0}:null;
 return{karte:!!(KARTE&&KERN&&!SL2_AUS),glad:n,frei:Math.max(0,n-w),weg:w,hunde:G&&G.zw?G.zw.length:null,fa:fa,
  aus:{'raid-caravan':ZIEL_AUS||!(KARTE&&KARTE.verkehrListe&&KARTE.verkehrGeht),'raid-outpost':ZIEL_AUS,'raid-house':DWI_AUS||LEUTE_AUS,'catch-dogs':FANG_AUS,'set-traps':WF_AUS,'hunt-beasts':BM_AUS,
   'foreign-arena':FA_AUS||LEUTE_AUS||!fa,'visit-town':LEUTE_AUS}}}
function l4Orte(h,lod,gmin){var R=8192;return KARTE.frage('namen',{lod:lod,x0:h.x-R,x1:h.x+R,y0:Math.max(0,h.y-R),y1:h.y+R}).then(function(a){var L=(a&&a.namen||[]).filter(function(e){return e[3]>=gmin});
 L.sort(function(p,q){return Math.hypot(p[1]-h.x,p[2]-h.y)-Math.hypot(q[1]-h.x,q[2]-h.y)});return L})}
function l4Stadt(k){return KARTE.frage('stadt',{k:k}).then(function(a){return a&&a.ort||null})}
// RZ4 Plunder (raubwahl.js, RAUBZUG_FAHRPLAN.md): Ziel, Trupp und Karren wählen, von der Missionstafel, aus der Ortsinfo und beim Antippen eines Betriebs auf der Karte. An, sobald raublauf.js (RZ8)
// geladen ist, zur Probe mit ?rz4=1 (es geht dann niemand los). Vorher bleibt alles wie bisher. Notausschalter ?rz4=0, ?rz=0
var RZ4_AUS=/[?&]rz4?=0(?![0-9])/.test(location.search),RZ4_PROBE=/[?&]rz4=1(?![0-9])/.test(location.search),RZ4_TIP=null;
function raubAn(){return !RZ4_AUS&&!ZIEL_AUS&&!!(KARTE&&KERN)&&(RZ4_PROBE||!!window.AT3RAUBLAUF)}
// RZ8 (raublauf.js): vom Fernrohr bis zur Heimkehr. Gleich geladen, denn mit der Datei ist Plunder an; rechnet erst mit dem ersten Trupp. Notausschalter ?rz8=0, ?rz=0
if(!/[?&]rz[1358]?=0(?![0-9])/.test(location.search)&&!RZ4_AUS&&!ZIEL_AUS)(function(){var meld=function(){if(KERN&&window.AT3RAUBLAUF)window.AT3RAUBLAUF.meld(KERN.zustand&&KERN.zustand.raubzug,{kern:KERN,seed:WSEED,json:holeJson,skript:skript,V:V,esc:esc,sprich:sprich,info:function(s){$('weltInfo').textContent=s}})};
 window.addEventListener('at3:raubzug',meld);skript('raublauf.js','AT3RAUBLAUF').then(meld,function(e){console.warn('Raid:',e)})})();
// NA12 Nachtarbeit (nachtlauf.js, NACHTARBEIT_FAHRPLAN.md): Weg, Haus, Kampf, Heimkehr. Gleich geladen, denn mit der Datei ist „Send someone tonight“ im Stadtprofil an; rechnet erst mit dem ersten Trupp. Notausschalter ?na12=0, ?na=0
if(!/[?&]na(12?|0|2|8|10)?=0(?![0-9])/.test(location.search))(function(){var meld=function(){if(KERN&&window.AT3NACHTLAUF)window.AT3NACHTLAUF.meld(KERN.zustand&&KERN.zustand.nacht,{kern:KERN,karte:function(){return KARTE},json:holeJson,skript:skript,V:V,esc:esc,sprich:sprich,info:function(s){$('weltInfo').textContent=s}})};
 window.addEventListener('at3:nacht',meld);skript('nachtlauf.js','AT3NACHTLAUF').then(meld,function(e){console.warn('Night work:',e)})})();
// TK13 The Beast Fair (tierring/rat.js, TIERTURNIER_FAHRPLAN.md): Quintus rät zum nächsten Tierturnier, Eingang Missionstafel und Tierkarte; schickt nach dem Ja den Käfigkarren los. Notausschalter ?tk13=0, ?tk=0
if(!/[?&]tk(13)?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('tierring/rat.js','L4TIERTURNIER').catch(function(e){console.warn('Beast Fair:',e)})},4000);
// HR8 The Dog Races (rennen/rat.js, HUNDERENNEN_FAHRPLAN.md): Quintus rät zum nächsten Hunderennen, Eingang Missionstafel, Zwinger- und Hundekarte; schickt nach dem Ja den Hund los. Notausschalter ?hr8=0, ?hr=0
if(!/[?&]hr8?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('rennen/rat.js','L4HUNDERENNEN').catch(function(e){console.warn('Dog Races:',e)})},4000);
if(!/[?&]hr(11)?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('rennen/formbuch.js','L4FORMBUCH').catch(function(e){console.warn('Form Book:',e)})},4100);      // HR11 The Form Book (HUNDERENNEN_FAHRPLAN.md): Knopf auf der Hundekarte hier und auf der Tierkarte im Beastrium, goldenes Halsband. Notausschalter ?hr11=0, ?hr=0
if(!AW2_AUS&&!/[?&](ma5?|sl2)=0(?![0-9])/.test(location.search))setTimeout(function(){skript('ludus/kampfzettel.js','L4KAMPFZETTEL').then(function(){return window.L4KAMPFZETTEL&&window.L4KAMPFZETTEL.an({kampf:kampfO,datei:kampfDatei,skript:skript})}).catch(function(e){console.warn('Quintus suggests:',e)})},4000);      // MA5 Quintus Suggests: Zettel an der Missionstafel (MANAGER_FAHRPLAN.md). Notausschalter ?ma5=0, ?ma=0
if(!/[?&]tk(12)?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('tierring/turnier-ui.js','L4TIERSPIEL').catch(function(e){console.warn('Beast tournament:',e)})},4300);      // TK12 Das Tierturnier im Spiel: Zettel, Handtuchwahl, Zusehen, Baum oder drei Gänge (TIERTURNIER_FAHRPLAN.md). Notausschalter ?tk12=0, ?tk=0
if(!/[?&](pm(12)?|sl2|ko2?)=0(?![0-9])/.test(location.search))setTimeout(function(){skript('komitee/intrigen/weissbuch.js','L4WEISSBUCH').then(function(){window.L4WEISSBUCH&&window.L4WEISSBUCH.an({kern:function(){return KERN},karte:function(){return KARTE},glad:function(){return GLAD},heim:function(){return mpParks()[0]||null},json:holeJson,skript:skript,anschluss:anschluss,datei:kampfDatei,kampf:kampfO,info:function(x){$('weltInfo').textContent=x},raub:function(k,schl){return l4Stadt(k).then(raubOrt).then(function(O){return O?raubOeffnen({ort:O,schl:schl}):{ok:false,warum:'gone'}})}})}).catch(function(e){console.warn('White Book:',e)})},4000);      // PM12 The White Book (INTRIGENPLANER_FAHRPLAN.md): Cassians Ideen, Zeile auf der Missionstafel. Notausschalter ?pm12=0, ?pm=0
if(!/[?&]hr7?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('rennen/turnier-ui.js','L4RENNTURNIER').catch(function(e){console.warn('Dog race:',e)})},4200);      // HR7 Das Rennen im Spiel: Zettel, Vorstellung, Zusehen, Tafel (HUNDERENNEN_FAHRPLAN.md). Notausschalter ?hr7=0, ?hr=0
if(!/[?&]ma[24]?=0(?![0-9])/.test(location.search))setTimeout(function(){skript('ludus/kalender.js','L4KALENDER').then(function(){return window.L4KALENDER.starten({kern:function(){return KERN},json:holeJson,skript:skript,v:V,frage:function(d){return KARTE?akO().frage(d):Promise.reject(new Error('no map'))},heim:function(){return akO().heim()}})}).catch(function(e){console.warn('Calendar:',e)})},4000);      // MA4 What's On (ludus/kalender.js, MANAGER_FAHRPLAN.md): Kalender an der Missionstafel, nur zum Lesen. Notausschalter ?ma4=0, ?ma2=0, ?ma=0
// BO3 „The Debt Book“ (ludus/schuldenbuch.js, BOSSE_FAHRPLAN.md): Kontakt, Auftritt, Buchseite, letzte Frage und Folge der zehn Bosse. Geladen erst mit der ersten Meldung des Quest-Kerns (BO0). Notausschalter ?bo3=0, ?bo=0
if(!/[?&]bo3?=0(?![0-9])/.test(location.search))window.addEventListener('at3:bossquest',function(ev){if(!ev.detail&&!window.AT3SCHULDENBUCH)return;skript('ludus/schuldenbuch.js','AT3SCHULDENBUCH').then(function(){window.AT3SCHULDENBUCH.meld(KERN.zustand.bossquest,{v:V,json:holeJson,skript:skript,anschluss:anschluss,sprich:sprich,
 kern:function(){return KERN},glad:function(){return GLAD},gold:function(){return window.AT3SPIEL.gold()},bereit:function(){return !!GLAD&&!!GLAD.platz&&!fpAn},pause:arenaPause,weiter:arenaWeiter,nah:function(){return nahO('',null,{}).nah()}})}).catch(function(e){console.warn('Debt Book:',e)})});
function raubOrt(r){return ortLaden().then(function(OD){var O=window.AT3ORTE,AP=window.AT3POSTEN;if(!r||!O||!AP||AP.AUS||!r.umg)return null;var b0=O.bilanz(WSEED,r.g0!=null&&r.g0!==r.g?Object.assign({},r,{g:r.g0}):r,OD),PO=AP.posten(WSEED,b0,r.umg,OD,r.punkt,r.fremd)||[],onm=b0.roh&&b0.roh.name||'';
 return{k:r.k,name:onm,posten:PO,namen:PO.map(function(q){return AP.name(q,onm,t)})}})}
function raubOeffnen(opt){return skript('raubwahl.js','AT3RAUBWAHL').then(function(){return window.AT3RAUBWAHL.spiel({kern:KERN,seed:WSEED,json:holeJson,v:V,anschluss:anschluss,info:function(s){$('weltInfo').textContent=s},glad:function(){return GLAD},heim:function(){return mpParks()[0]||null},
 lauf:function(){return !!window.AT3RAUBLAUF},orte:function(h){return l4Orte(h,4,2)},ort:function(k){return l4Stadt(k).then(raubOrt)}},opt)})}
// Karte angetippt (x, y Weltfeld, r Umkreis): Liegt dort ein Betrieb, geht gleich Trupp und Karren auf → Versprechen wahr
function raubTipp(x,y,r){if(!raubAn()||x==null||!r)return Promise.resolve(false);var P={x:Math.floor(x),y:Math.floor(y)};return Promise.all([l4Orte(P,4,2),skript('raubwahl.js','AT3RAUBWAHL')]).then(function(a){return Promise.all(a[0].slice(0,3).map(function(e){return l4Stadt(e[0]).then(raubOrt)}))}).then(function(L){
 var g=null;L.forEach(function(O){var b=window.AT3RAUBWAHL.bei(O,P.x,P.y,g?g.b.d:r);if(b)g={O:O,b:b}});if(!g)return false;raubOeffnen({ort:g.O,schl:g.b.schl});return true}).catch(function(e){console.warn('Plunder:',e);return false})}
function l4Mission(art){if(art==='raid-outpost'&&raubAn()&&!l4Lage().aus[art])return raubOeffnen({auf:function(){window.AT3SPIEL.mission={art:art,ok:true,phase:'wahl'}}}).then(function(r){r.art=art;window.AT3SPIEL.mission=r;      // VB3b: gestartet ist die Mission, sobald das Fenster steht; das Ergebnis kommt erst nach Send them oder Back
 if(r.q&&window.AT3VB&&AT3VB.ansicht==='ludus'&&window.L4&&L4.zeige)L4.zeige('mission-board',$('weltInfo').textContent,{ms:5000});return r},function(e){console.warn('Plunder:',e);return{ok:false,warum:String(e&&e.message||e)}});
 var L=l4Lage(),M=window.AT3SPIEL,info=function(s){$('weltInfo').textContent=s},T=function(k){var X=window.L4MISSION&&window.L4MISSION.texte();return X&&X.unterwegs&&X.unterwegs[k]||k},
  ende=function(r){r.art=art;M.mission=r;if(r.ok){if($('weltInfo').textContent===T('sucht'))info(T('los'))}else if(r.warum&&T(r.warum)!==r.warum)info(T(r.warum));return r};
 if(!L.karte||L.aus[art])return Promise.resolve(ende({ok:false,warum:L.karte?'aus':'karte'}));
 var h=mpParks()[0]||null;M.mission={art:art,phase:'sucht'};info(T('sucht'));if(art!=='foreign-arena'||AK_AUS){try{$('welt').scrollIntoView({block:'start',behavior:'smooth'})}catch(x){}if(h)KARTE.zeigeAuf(h.x,h.y)}      // AP5: die Arenaliste braucht die Karte nicht

 var zwArg=function(){return{el:$('karte'),kern:KERN,anschluss:anschluss,V:V,esc:esc,json:holeJson,sprich:sprich,info:info,zwinger:zwListe,zurueck:zwingerKarte,angetippt:function(t){if(t!==undefined)M.angetippt=t;return M.angetippt}}},
  zeigeKarte=function(){try{$('karte').scrollIntoView({block:'nearest'})}catch(x){}};
 var p;
 if(art==='catch-dogs')p=DWI_O.laden().then(function(){return skript('hundfang.js','AT3HUNDFANG')}).then(function(){return window.AT3HUNDFANG.laden(holeJson)}).then(function(){fangOeffnen();zeigeKarte();return{ok:true}});
 else if(art==='set-traps')p=DWI_O.laden().then(function(){return skript('wildfang.js','AT3WILDFANG')}).then(function(){return window.AT3WILDFANG.laden(holeJson)}).then(function(){window.AT3WILDFANG.brett(zwArg());zeigeKarte();return{ok:true}});
 else if(art==='hunt-beasts')p=DWI_O.laden().then(function(){return skript('hundfang.js','AT3HUNDFANG')}).then(function(){return skript('beastmaster.js','AT3BEAST')}).then(function(){return window.AT3BEAST.laden(holeJson)}).then(function(){window.AT3BEAST._ui.sel=-1;window.AT3BEAST.brett(zwArg());zeigeKarte();return{ok:true}});
 else if(!h)p=Promise.resolve({ok:false,warum:'keineStadt'});
 else if(art==='foreign-arena'&&!AK_AUS)p=(AW2_AUS?Promise.resolve(null):kampfWahl().catch(function(e){console.warn('Pick a fight:',e);return null})).then(function(kw){return kw||arenaOeffnen(null).then(function(ja){var L3=ja&&M.arenen&&M.arenen.daten&&M.arenen.daten.L||[],g5=L3.filter(function(x){return x.klasse>1})[0]||L3[0];return g5?{ok:true,ziel:{liste:true,k:g5.k}}:{ok:false,warum:'keineArena'}})});      // AP5: Arenaliste
 else if(art==='raid-caravan'){var k=$('verkehrKnopf');if(!VERKEHR&&k&&!k.hidden&&!k.dataset.aus)k.click();
  p=new Promise(function(ok){var n=0,weit=false,leer=function(){if(weit)return ok({ok:false,warum:'keineKarawane'});weit=true;      // VB2: keine Karawane im Bild → einmal den Weltkern im weiten Umkreis fragen (6.000 Felder), ohne die Karte zu bewegen
    KERN.verkehr({x0:Math.floor(h.x)-6000,w:12000,y0:Math.max(0,Math.floor(h.y)-6000),y1:Math.floor(h.y)+6000}).then(function(a){var b=a&&a.buf||[0],L3=[];for(var i=0;i<b[0];i++){var k=1+i*9;L3.push({platz:b[k],kenn:b[k+1],x:b[k+2],y:b[k+3],m:b[k+7]})}nimm(L3,60)},leer)};
   function nimm(V2,max){V2.sort(function(a,b){return Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y)});V2=V2.slice(0,max);var i=0;
   (function pruef(){if(i>=V2.length)return leer();var v=V2[i++];KERN.verkehrInfo(v.platz,v.kenn).then(function(a){
    if(!a||a.p!==3||a.soldaten||a.probe||a.heim==null)return pruef();if(a.x!=null)KARTE.zeigeAuf(a.x,a.y);verkehrKarte(v);
    skript('angriffziel.js','AT3ANGRIFFZIEL').then(function(){window.AT3ANGRIFFZIEL.oeffneKarawane(zielO(),a)});ok({ok:true,ziel:{platz:v.platz,heim:a.heim}})},pruef)})()}
   (function such(){var V2=KARTE.verkehrListe();if(!V2.length&&++n<6)return setTimeout(such,250);nimm(V2,8)})()})}
 else if(art==='raid-outpost')p=Promise.all([l4Orte(h,4,2),ortLaden()]).then(function(x){var L2=x[0].slice(0,6),OD=x[1],i=0;return new Promise(function(ok){(function pruef(){if(i>=L2.length)return ok({ok:false,warum:'keinPosten'});
   l4Stadt(L2[i++][0]).then(function(r){var O=window.AT3ORTE,AP=window.AT3POSTEN;if(!r||!O||!AP||AP.AUS||!r.umg)return pruef();var b0=O.bilanz(WSEED,r.g0!=null&&r.g0!==r.g?Object.assign({},r,{g:r.g0}):r,OD),
    PO=AP.posten(WSEED,b0,r.umg,OD,r.punkt,r.fremd);if(!PO||!PO.length)return pruef();var onm=b0.roh&&b0.roh.name||'';if(r.punkt)KARTE.zeigeAuf(r.punkt[0],r.punkt[1]);info(O.voll(b0,t));
    skript('angriffziel.js','AT3ANGRIFFZIEL').then(function(){window.AT3ANGRIFFZIEL.oeffnePosten(zielO(),{k:r.k,ort:onm,liste:PO,namen:PO.map(function(q){return AP.name(q,onm,t)})})});ok({ok:true,ziel:{k:r.k,posten:PO.length}})},pruef)})()})});
 else p=l4Orte(h,art==='foreign-arena'?6:4,art==='foreign-arena'?5:2).then(function(L2){if(!L2.length)return{ok:false,warum:art==='foreign-arena'?'keineArena':'keineStadt'};
   return l4Stadt(L2[0][0]).then(function(r){if(!r)return{ok:false,warum:'keineStadt'};if(r.punkt)KARTE.zeigeAuf(r.punkt[0],r.punkt[1]);stadtKarte(r,null,null,true);return{ok:true,ziel:{k:r.k,g:r.g}}})});
 return p.then(ende,function(e){console.warn('Mission:',e);return ende({ok:false,warum:String(e&&e.message||e)})})}
// AR4: Sitzplätze je Art der Anlage (Great Amphitheatre: arena-sitze-amphitheater.js, erst geladen, wenn dort Zuschauer sind)
function besArenaPflegen(){if(AR2B_AUS||!KARTE||!KARTE.besucherArena)return;var A=GLAD&&GLAD.arena,B=A&&A.gross&&A.anlage&&A.bes;if(!B){if(besArenaPflegen.an){besArenaPflegen.an=false;KARTE.besucherArena(null)}return}
 var amphi=A.anlage.typ==='amphitheater'||A.anlage.typ==='amphiviertel',gl=amphi?'AT3SITZE_AMPHI':'AT3SITZE',rechteck=A.anlage.typ==='sandviertel'||A.anlage.typ==='amphiviertel';      // N12j2
 if(!window[gl]||!window.AT3HERRSCHER){if(!BESL)BESL=Promise.all([skript(amphi?'arena-sitze-amphitheater.js':'arena-sitze.js',gl),skript('herrscher.js','AT3HERRSCHER')]).then(function(){BESL=null;besArenaPflegen()},function(e){BESL=null;console.warn('Zuschauer:',e)});return}
 besArenaPflegen.an=true;KARTE.besucherArena(A.anlage,rechteck?window[gl].rechteck:window[gl])}      // N12j1: Plätze des Runds im Rechteck
// Z4b: danach die Nahblätter für 2× und 4× (KA.knah btypen, volle 1.0-Figur ohne Waffen), auf 2× höchstens 4 je Auftrag, auf 4× einer; gezeichnet im Kampfkern
function besucherNahPflegen(){var N=KARTE.besucherNahFehlt&&KARTE.besucherNahFehlt();if(!N)return;BESW=true;var teil=N.typen.slice(0,N.stufe===4?1:4);
 anschluss().then(function(KA){return KA.knah({btypen:teil,bseed:WSEED>>>0,ohneArbeit:true,stufe:N.stufe,lasten:false},'',V)}).then(function(R){if(KARTE)KARTE.besucherNahBlaetter(R)})
  .catch(function(e){console.warn('Zuschauer nah:',e)}).then(function(){BESW=false;if(KARTE)KARTE.plan()})}
// ── N12i1c2 Sitzbilder im Spiel (sitzspiel.js, erst mit den ersten Zuschauern geladen): ganze Sitzpose statt Oberkörper auf Karte und in First Person, für Arena und Theater.
// Blätter zeichnet der Kampfkern (KA.ksitz, sitzbild.js), gleicher Seed wie die Gehbilder; nur Typen, die gerade sitzend im Bild sind. Notausschalter ?n12i1c2=0 ──
var SITZL=null, SITZW=false, N12I1C2_AUS=/[?&]n12i1c2=0/.test(location.search);
function sitzLaden(){if(N12I1C2_AUS||window.AT3SITZSPIEL||SITZL)return;SITZL=skript('sitzspiel.js','AT3SITZSPIEL').then(function(){window.AT3SITZSPIEL.beiFehlt=sitzPflegen;if(KARTE)KARTE.plan()},function(e){SITZL=null;console.warn('Sitzbilder:',e)})}
function sitzPflegen(){var Z=window.AT3SITZSPIEL,a=Z&&!SITZW&&sitzPflegen.fehler<3&&Z.auftrag(),ok=true;if(!a)return;SITZW=true;a.bseed=WSEED>>>0;      // nach 3 Fehlern bleibt das alte Bild
 anschluss().then(function(KA){return KA.ksitz(a,'',V)}).then(function(R){Z.blaetter(R)}).catch(function(e){ok=false;sitzPflegen.fehler++;console.warn('Sitzbilder:',e)}).then(function(){SITZW=false;if(KARTE)KARTE.plan();if(ok&&Z.auftrag())setTimeout(sitzPflegen,50)})}
sitzPflegen.fehler=0;
function besucherPflegen(){sitzLaden();if(AR2B_AUS||BESW||!KARTE||!KARTE.besucherFehlt)return;var fehlt=KARTE.besucherFehlt();if(!fehlt.length)return besucherNahPflegen();BESW=true;var mehr=fehlt.length>8;
 anschluss().then(function(KA){return KA.kfiguren({btypen:fehlt.slice(0,8),bseed:WSEED>>>0,ohneArbeit:true,vh:!AR2C_AUS},'',V)}).then(function(R){if(KARTE)KARTE.besucherBlaetter(R)})
  .catch(function(e){mehr=false;console.warn('Zuschauerfiguren:',e)}).then(function(){BESW=false;if(mehr)setTimeout(besucherPflegen,50)})}
// ── N8b Arbeiter der Außenposten (postenleben.js): Lage rechnet die Karte, die Datei kommt erst mit dem ersten Posten im Fenster. Blätter der einfachen
// Besuchertypen mit Axt-Schlag und Lasten zeichnet der Kampfkern (KA.kfiguren btypen), nur für Typen, die gerade im Bild fehlen, höchstens 8 je Auftrag. ?n8b=0 aus. ──
var PLLD=null, PLW=false;
function postenLebenLaden(){if(window.AT3POSTENLEBEN||PLLD)return;PLLD=skript('postenleben.js','AT3POSTENLEBEN').then(function(){if(KARTE)KARTE.plan()},function(e){console.warn('Postenarbeiter:',e)})}
function postenPflegen(){if(PLW||!KARTE||!KARTE.postenFehlt)return;var fehlt=KARTE.postenFehlt();if(!fehlt.length)return;PLW=true;var mehr=fehlt.length>8;
 anschluss().then(function(KA){return KA.kfiguren({btypen:fehlt.slice(0,8),bseed:WSEED>>>0,lasten:true},'',V)}).then(function(R){if(KARTE)KARTE.postenBlaetter(R)})
  .catch(function(e){mehr=false;console.warn('Postenfiguren:',e)}).then(function(){PLW=false;if(mehr)setTimeout(postenPflegen,50)})}
function besHash(s,n){var h=0x811c9dc5;s=String(s)+'#'+n;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
var BES_STAND=[0,0,0,0,0,1,1,1,2,2,3,3,3,4,4,5,5,6,6,6];      // wie figurbild.js STAND (Typ % 20 → Stand)
function besucherInfo(k){var B=GLAD&&GLAD.arena&&GLAD.arena.bes,her=B&&B.her&&B.her[k.sp]||[0,''],ku=her[0]>=1&&her[0]<=24?her[0]:0,P=window.AT3HERRSCHER,h=besHash(B?B.id:'',k.id),name;
 if(P&&ku)name=P.name({kultur:ku,vor:h%8,fam:(h>>>3)%6});else{var N=t('person.namen').split('|');name=N[h%N.length]}
 var st=t('bes.stand.'+BES_STAND[k.typ%20]);if(k.id>=0x40000000)return tsBes(k,bdBes(k,smBes(k,tfBes(k,{name:name,stand:st,ort:'',zeile:t('bes.gast.zeile',{stand:st}),zust:t('bes.gast.zust.'+(k.st===1?1:2)),gast:1}))));      // N12k3c2: Pfleger und Gaffer der Tierschau      // N12k5c: Rolle in der Halle      // SB1b: Parkgast (parkgaeste.js)      // N12k4c1: Bad und Massage
 return{name:name,stand:st,ort:her[1],zeile:her[1]?t('bes.zeile',{stand:st,ort:her[1]}):t('bes.zeileOhne',{stand:st}),zust:t('bes.zust.'+k.st)}}
function besucherKarte(k){var I=besucherInfo(k),R=redeBes(k,I),rs=redeHtml(R);var zz=I.gast&&!/[?&]bw7=0/.test(location.search)&&window.AT3GEREDE&&!AT3GEREDE.TAUS&&I.zust===t('bes.gast.zust.'+(k.st===1?1:2))?'':I.zust;      // BW7: die feste Parkgast-Zeile („Strolling the park.“) entfällt, wenn „Doing now“ (BW6) darunter steht
 $('karte').innerHTML='<b id="besName">'+esc(I.name)+'</b><br><span id="besZeile">'+esc(I.zeile)+'</span>'+(zz?'<br><span class="leise">'+esc(zz)+'</span>':'')+(rs?'<br>'+rs:'')+lgKnopf()+faustKnopf('b',k);lgBesucher(k);fwBesucher(k);      // B19      // N14b2
 window.AT3SPIEL.angetippt='besucher:'+k.id;window.AT3SPIEL.besucherKarte=Object.assign({},k,I,{rede:R?R.s:''});var nk=nahBes(k,I,R);if((!R||R.s||!redeGeht())&&!(nk&&R&&R.s))sprich(R&&R.s?I.name+'. '+R.s:I.name+'. '+I.zeile+'. '+I.zust);      // GS3b: mit Nahaufnahme spricht die Person ihren Satz selbst
 if(R&&!R.s)redeLaden().then(function(ok){if(ok&&window.AT3SPIEL.angetippt==='besucher:'+k.id)besucherKarte(k)})}      // N14a: beim ersten Antippen Sätze nachladen
// ── N14b1 The Crowd Ledger (crowdledger.js, Texte sprache/ledger-en.json, beides erst beim ersten Öffnen bzw. Antippen geladen): Liste aller Besucher mit Person aus
// der Rangordnung ihres Herkunftsorts, Zusammenfassung je Ort und Herr, „Visit“ öffnet die Stadtkarte mit „The Pecking Order“. Beim Antippen eines Gasts zeigt die Karte
// dieselbe Person (Name, Beruf, Ort, Laune, Geldbeutel, Gekauftes). Rechnung im Weltkern (KERN.leute, frage 'ledger'). Notausschalter ?n14b=0. ──
var LG_AUS=/[?&]n14b=0/.test(location.search)||LEUTE_AUS, LG_L=null;
function lgLaden(){return LG_L||(LG_L=Promise.all([skript('crowdledger.js','AT3LEDGER'),hrLaden().catch(function(){return null})]).catch(function(e){LG_L=null;throw e}))}
function lgO(){return{kern:KERN,t:t,esc:esc,json:holeJson,P:window.AT3HERRSCHER,H:window.AT3HERRSCHAFT,nach:$('feld'),sprich:sprich,zahl:function(n){return window.AT3ORTE?window.AT3ORTE.zahl(n):String(n)},
 stadt:function(k){if(KARTE&&KARTE.frage)KARTE.frage('stadt',{k:k}).then(function(a){if(a&&a.ort)stadtKarte(a.ort,null,null,true)})}}}
function lgKnopf(){return LG_AUS||!KERN||!KERN.leute?'':'<br><button type="button" class="knopf klein" id="lgKnopf">'+esc(window.AT3LEDGER?window.AT3LEDGER.knopf():'The Crowd Ledger')+'</button>'}
function lgOeffnen(r){return lgLaden().then(function(){return window.AT3LEDGER.oeffnen(lgO(),r)}).catch(function(e){console.warn('Crowd Ledger:',e)})}
function lgBesucher(k){if(LG_AUS||!KERN||!KERN.leute)return;lgLaden().then(function(){return window.AT3LEDGER.gast(lgO(),k.id)}).then(function(c){if(!c||window.AT3SPIEL.angetippt!=='besucher:'+k.id)return;
 var n=$('besName'),z=$('besZeile');if(n)n.textContent=c.name;if(z)z.textContent=c.zeile+'. '+c.mehr;var B=window.AT3SPIEL.besucherKarte;if(B){B.name=c.name;B.zeile=c.zeile;B.ledger=c}},function(){})}
document.addEventListener('click',function(e){if(e.target&&e.target.id==='lgKnopf')lgOeffnen()});
// ── N14b2 Die Faust des Lanista (faust.js, Texte sprache/faust-en.json, Bilder faust-offen/-packt/-haelt aus der Kartei): Figur lange drücken oder Knopf
// „Grab by the collar“ → die Faust packt sie am Kragen; Antippen der Karte setzt ab (Gladiatoren über den Befehl faust im Weltkern, Gäste nur im Bild). Notausschalter ?n14b2=0. ──
var FAUST_AUS=/[?&]n14b2=0/.test(location.search), FAUST_K=null;
function faustAn(){if(FAUST_AUS||!KARTE||!KARTE.faust)return;skript('faust.js','AT3FAUST').then(function(){window.AT3FAUST.an({karte:KARTE,kern:KERN,cv:$('weltCv'),S:S,json:holeJson,sprich:sprich,R:3,
  objekte:function(){return geladen&&geladen.objekte},name:personName,besName:function(k){return besucherInfo(k).name},darf:function(){return !BAUW&&!fpAn},
  farbe:function(n){return S.PALETTEN[S.PALETTE].farben[n]},angetippt:function(art,k){FAUST_K={art:art,k:k}}})}).catch(function(e){console.warn('Faust:',e)})}
function faustKnopf(art,k){var F=window.AT3FAUST;if(FAUST_AUS||!F||(art==='b'&&k.sitzt))return '';var z=F.zeile(art,k.id);FAUST_K={art:art,k:k};
 return (z?'<br><span class="leise" id="faustZeile">'+esc(z)+'</span>':'')+'<br><button type="button" class="knopf klein" id="faustKnopf">'+esc(F.knopf())+'</button>'}
document.addEventListener('click',function(e){if(e.target&&e.target.id==='faustKnopf'&&FAUST_K&&window.AT3FAUST)window.AT3FAUST.packen(FAUST_K.art,FAUST_K.k,false)});
// ── N14a Antippen und Reden wie 2.0 (welt-leben.js/welt-saetze.js): Zuschauer, Parkgäste und Reisende sagen beim Antippen einen Satz (gerede.js, Sätze aus 2.0
// englisch in sprache/gerede-en.json, beides erst beim ersten Antippen geladen), gesprochen mit der Stimme; Knopf „Talk more“ = noch ein Satz. Stand und
// Charakterzug aus der Kennung (nur Darstellung, kein Spielstand). Notausschalter ?n14a=0. ──
var REDE=null, REDE_L=null, REDE_AUS=/[?&]n14a=0/.test(location.search);
function redeLaden(){if(REDE_AUS)return Promise.resolve(false);return REDE_L||(REDE_L=skript('gerede.js','AT3GEREDE').then(function(){return window.AT3GEREDE.laden(holeJson)}).then(function(){return true},function(e){console.warn('Gerede:',e);REDE_L=null;return false}))}
function redeGeht(){return!REDE_AUS&&!(window.AT3GEREDE&&window.AT3GEREDE.bereit)&&REDE_L!==false}      // Sätze kommen noch
function redeGlad(){var p=GLAD&&GLAD.per,n=[];for(var id in p||{})if(p[id]&&p[id].name&&n.length<40)n.push(p[id].name);return n}
function redeStunde(){var T=window.AT3SPIEL&&window.AT3SPIEL.tick;return T==null?null:(T%12000)/500}
function redeSatz(R){var G=window.AT3GEREDE,B=window.AT3BUECHER;R.buch=B&&R.art!=='probe'?B.zitate(R.k,R.ort):null;      // I16b: Leute aus einer Stadt mit Lügenbuch
 R.stunde=redeStunde();R.glad=redeGlad();R.s=G&&G.bereit&&!REDE_AUS?G.satz(R):'';return R.s}
function redeSpan(x){return'<span id="redeZeile">“'+esc(x)+'”</span>'}
function redeHtml(R){if(!R)return'';REDE=R;if(!redeSatz(R))return'';return redeSpan(R.s)+' <button type="button" class="knopf klein" id="redeKnopf">'+esc(window.AT3GEREDE.knopf())+'</button>'}
function redeBes(k,I){if(REDE_AUS)return null;var h=besHash('rede',k.id);return{key:'bes:'+k.id,art:I.gast?'gast':'zuschauer',halle:I.halle||null,bad:I.bad||null,st:I.gast?(k.st===1?1:2):k.st,stand:BES_STAND[k.typ%20],ort:I.ort||'',zug:h%3===0?(h>>>8)%16:null}}
function redeReise(v,a){if(REDE_AUS||!a)return null;var h=besHash('rede',v.platz+':'+v.kenn),S={trade:4,supply:2,arena:h%6,faith:h%6,politics:5,village:h%2};
 return{key:'verkehr:'+v.platz,k:a.heim!=null?a.heim|0:null,art:a.soldaten?'soldat':a.probe?'probe':'reise',sart:a.art,grund:a.grund,rueck:!!a.rueck,p:a.p|0,stand:a.soldaten||a.probe?null:S[a.grund],ort:a.heimName||'',nach:a.nachName||'',von:a.vonName||'',zug:h%3===0?(h>>>8)%16:null}}
document.addEventListener('click',function(e){if(!e.target||e.target.id!=='redeKnopf'||!REDE)return;var z=document.getElementById('redeZeile'),alt=redeSpan(REDE.s);if(!z||!redeSatz(REDE))return;z.textContent='“'+REDE.s+'”';
 var neu=redeSpan(REDE.s);ORT_HTML=ORT_HTML.replace(alt,neu);if(UE_BASIS)UE_BASIS=UE_BASIS.replace(alt,neu);if(REDE.L)REDE.L.forEach(function(x,i){REDE.L[i]=x.replace(alt,neu)});      // gleiche Zeile auch nach dem Nachladen der Ladung
 if(window.AT3SPIEL.besucherKarte&&REDE.key.indexOf('bes:')===0)window.AT3SPIEL.besucherKarte.rede=REDE.s;window.AT3SPIEL.rede=REDE.s;if(!nahNeu(REDE))sprich(REDE.s)})      // GS3b
// ── GS3b Sprechende Nahaufnahme auf den Antipp-Karten (gerede.js nahZeige, nahaufnahme.js aus GS3a nur benutzt, Bild im Kampfkern KA.nahbild): Parkgäste und Zuschauer
// (Herkunftsperson aus dem Crowd Ledger, sonst Ersatzperson aus der Kennung), Reisende und Soldaten (Ersatzperson), eigene Arbeiter und Gladiatoren (echte 1.0-Daten mit
// Narben und Ausrüstung, glaDaten person). Alles erst beim Antippen geladen, nicht in First Person. Notausschalter ?gs3=0 (Karten wie vorher). ──
var NAHK_AUS=/[?&]gs3=0/.test(location.search), NAHK_P=null, NAHK_SATZ=new Map(), LAUNE_HAL={furious:-80,grumbling:-45,impatient:-40,delighted:50,thrilled:60};
function nahGeht(){return!NAHK_AUS&&!REDE_AUS&&!fpAn}      // ?n14a=0 (kein Reden auf den Karten): auch keine Nahaufnahme
var NAHK_NL=null;      // nahaufnahme.js nur einmal laden (zwei gleichzeitige Ladestellen würden die Datei zweimal ausführen)
function nahO(key,vor,o){o.key=key;o.vor=vor;o.nah=function(){return window.AT3NAH?Promise.resolve(window.AT3NAH):NAHK_NL||(NAHK_NL=skript('nahaufnahme.js','AT3NAH').then(function(){return window.AT3NAH},function(e){NAHK_NL=null;throw e}))};
 o.bild=function(w){return anschluss().then(function(KA){return KA.nahbild(w,'',V)})};o.stimme=function(){return STIMME&&STIMME.istAn()?STIMME:null};o.sprich=sprich;o.angetippt=function(){return window.AT3SPIEL.angetippt};return o}
function nahLaden(){return redeLaden().then(function(ok){if(!ok||!window.AT3GEREDE)throw new Error('gerede.js');return window.AT3GEREDE})}      // ein Ladeweg mit dem Reden (N14a)
// pb: wer ist wer für die Profilbilder (PB1 portraitbild.js g.pb): Stand, Rolle, Gebäude bzw. Besucherstand
function nahFigur(p,name,pb){return skript('stadtfigur.js','AT3STADTFIGUR').then(function(){var g=window.AT3STADTFIGUR.gladiator(p,name);if(pb)g.pb=pb;return g})}
var NAHK_BSTAND=['Bauer','Bauerntölpel','Tagelöhner','Handwerker','Händler','Bürger','Edelmann'];
function nahOffen(key){var G=window.AT3GEREDE;return NAHK_P===key||!!(G&&G.nahZustand().key===key)}
function nahBes(k,I,R){if(!nahGeht())return false;var key='besucher:'+k.id,h=besHash('nah',k.id),text=R&&R.s||'';if(nahOffen(key)&&!text)return true;
 var lg=LG_AUS||!KERN||!KERN.leute?Promise.resolve(null):lgLaden().then(function(){return window.AT3LEDGER.gast(lgO(),k.id)}).catch(function(){return null});
 Promise.all([nahLaden(),lg]).then(function(r){var GR=window.AT3GEREDE,c=r[1],p=c&&c.p?c.p:GR.nahPerson(h,BES_STAND[k.typ%20]);if(window.AT3SPIEL.angetippt!==key)return;
  GR.nahZeige(nahO(key,$('karte'),{text:text,p:{zug:p.zug|0,dwi:{hal:c?LAUNE_HAL[c.laune]:null}},g:nahFigur(p,c&&c.name||I.name,c&&c.p?{standNr:p.stand|0,rolle:p.rolle||'arbeiter',gebaeude:c.geb||''}:{besucher:NAHK_BSTAND[BES_STAND[k.typ%20]]})}))}).catch(function(e){console.warn('Nahaufnahme:',e)});return true}
function nahReise(v,a,R){if(!nahGeht()||!a)return false;var key='verkehr:'+v.platz,h=besHash('nah',v.platz+':'+v.kenn);
 nahLaden().then(function(){var GR=window.AT3GEREDE,p=GR.nahPerson(h,R&&R.stand!=null?R.stand:a.soldaten?2:3,null,-3);if(window.AT3SPIEL.angetippt!==key)return;
  GR.nahZeige(nahO(key,$('weltInfo'),{text:R&&R.s||'',p:{zug:p.zug},g:nahFigur(p,'',{standNr:p.stand})}))}).catch(function(e){console.warn('Nahaufnahme:',e)});return!!(R&&R.s)}
// Arbeiter und Gladiatoren: die Karte wird jeden Takt neu geschrieben; Satz einmal je Person (gerede.js Art „person“), Figur einmal beim Öffnen
function nahPers(k,name,gl){if(!nahGeht())return false;var key='person:'+k.id;if(nahOffen(key))return!REDE_AUS;NAHK_P=key;
 Promise.all([redeLaden(),nahLaden(),kulisse(gl&&'park',k.id)]).then(function(R){var GR=window.AT3GEREDE,h=besHash('nah','p'+k.id),s=NAHK_SATZ.get(key),ers=function(){return nahFigur(GR.nahPerson(h,2,gl&&gl.alter,-4),name,{rolle:'gladiator'})};
  if(s==null){s=redeSatz({key:key,art:'person',zug:h%3===0?(h>>>8)%16:null,ich:name})||'';NAHK_SATZ.set(key,s);if(NAHK_SATZ.size>60)NAHK_SATZ.delete(NAHK_SATZ.keys().next().value)}
  var g=gl&&KERN.glaDaten?KERN.glaDaten({person:k.id}).then(function(r){var g=r&&r.g;if(!g)return ers();g=JSON.parse(JSON.stringify(g));g.id=g.id||'at3g-'+k.id;g.tuch=g.appearance&&g.appearance.cloth||null;g.pb={rolle:'gladiator'};if(GS4){g.ganz=true;['equipment','enemyGear'].forEach(function(q){if(g[q]&&g[q].armor)delete g[q].armor.helm})}return g},ers):ers();
  if(window.AT3SPIEL.angetippt!==key)return;GR.nahZeige(nahO(key,$('karte'),{text:s,p:{zug:h%16},g:g,ku:R[2]}))}).catch(function(e){console.warn('Nahaufnahme:',e)}).then(function(){if(NAHK_P===key)NAHK_P=null});
 return!REDE_AUS}
// „Talk more“: neuer Satz in der offenen Nahaufnahme (spricht selbst); false, wenn keine offen ist
function nahNeu(R){var G=window.AT3GEREDE;if(NAHK_AUS||!G||!R)return false;var key=String(R.key).replace(/^bes:/,'besucher:');return G.nahZustand().key===key&&G.nahText(R.s)}
// ── F1b Kartenfiguren wie 2.0 (Thomas 18.11.2026): fehlt einer Person ihr Posenblatt (neu oder Datenstand gv geändert), holt das Spiel ihr Aussehen vom Weltkern
// (glaDaten figur) und lässt den Kampfkern das Blatt in AT3-64 zeichnen (KA.kfiguren). Höchstens 8 je Auftrag, immer nur ein Auftrag unterwegs; bis dahin Ersatzbild.
// Kerne: Hauptkern nur Nachfrage und einmal ins Canvas legen, gezeichnet wird im Kampfkern. Notausschalter: ?f1=0 ──
var FIGW=false, F1AUS=/[?&]f1=0/.test(location.search);
function figurenPflegen(){if(F1AUS||FIGW||!KARTE||!KARTE.figurHat||!GLAD||!GLAD.per)return;var da={},fehlt=[];
 for(var id in GLAD.per){da[id]=1;if(!KARTE.figurHat(+id,GLAD.per[id].gv|0))fehlt.push(+id)}KARTE.figurVergessen(da);if(!fehlt.length)return;
 FIGW=true;var teil=fehlt.slice(0,8),mehr=fehlt.length>8;
 Promise.all([anschluss(),KERN.glaDaten({figur:teil})]).then(function(r){var KA=r[0],D=r[1];if(!D||!D.length){mehr=false;return null}
  return KA.kfiguren({gs:D.map(function(e){return{pid:e.pid,g:e.g}}),lasten:true},'',V).then(function(R){R.blaetter.forEach(function(b,i){b.gv=D[i].gv});if(KARTE)KARTE.figurBlaetter(R)})})
  .catch(function(e){mehr=false;console.warn('Kartenfiguren:',e)}).then(function(){FIGW=false;if(mehr)setTimeout(figurenPflegen,50)})}
// ── F1c Nahansicht (Thomas 18.11.2026): meldet die Karte auf 1× oder 2× Personen im Bild ohne Nahblatt, holt das Spiel ihr Aussehen (glaDaten figur) und lässt
// den Kampfkern die volle 1.0-Figur in AT3-64 zeichnen (KA.knah). Stück für Stück: höchstens 2 je Auftrag, ein Auftrag unterwegs. Notausschalter: ?f1c=0 (Karte) ──
var NAHW=false;
function figurenNahPflegen(){if(F1AUS||NAHW||!KARTE||!KARTE.nahSichtbar||!GLAD||!GLAD.per)return;var fehlt=KARTE.nahSichtbar().filter(function(id){var p=GLAD.per[id];return p&&!KARTE.nahHat(id,p.gv|0)});
 if(!fehlt.length)return;NAHW=true;var teil=fehlt.slice(0,KARTE.nahStufe&&KARTE.nahStufe()===4?1:2);   // Z4a: 4×-Blätter einzeln (4-mal so groß)
 Promise.all([anschluss(),KERN.glaDaten({figur:teil})]).then(function(r){var KA=r[0],D=r[1];if(!D||!D.length)return null;
  var st=KARTE.nahStufe?KARTE.nahStufe():2;   // Z4a: Stufe 4 = Detailblatt für 4×
  return KA.knah({gs:D.map(function(e){return{pid:e.pid,g:e.g}}),stufe:st,lasten:KARTE.nahLastFehlt?KARTE.nahLastFehlt(st):!(KARTE.nahTest&&KARTE.mess.nah)},'',V).then(function(R){R.blaetter.forEach(function(b,i){b.gv=D[i].gv});if(KARTE)KARTE.figurBlaetter(R)})})
  .catch(function(e){console.warn('Nahfiguren:',e)}).then(function(){NAHW=false;if(KARTE)KARTE.plan()})}
// ── G9d2 Arena (Thomas 17.11.2026): feste Arena am Startplatz (Weltkern arena.js). Antippen zeigt Termin oder „Plan a fight“. Planen öffnet das Kampffenster mit der
// Aufstellung 1:1 aus 1.0 (kampffenster.js, Modus wahl); „KAMPF!“ dort bucht den Termin am nächsten Spieltag (Befehl arenaTermin). Ist er fällig (alle an der Arena
// oder spät genug), öffnet das Spiel das Kampffenster von selbst (Modus kampf); das Ergebnis geht genau einmal mit arenaErgebnis in den Weltkern. Die Weltuhr steht,
// solange das Kampffenster offen ist. Kerne: hier nur Anzeige und Befehle; gerechnet wird im Weltkern und im Kampffenster (1.0). ──
var ARENA_OFFEN=false, arenaAuto='', arenaTempo=0;
// ── AR1c1 Arena als große Anlage (Thomas 20.11.2026): Bild aus der Kartei (arena-sandgrube, Anker Mitte), Häuschen je ein Feld (Richtung nach der Seite zur Anlage:
// Anlage nördlich/südlich → Bild wie gezeichnet, westlich/östlich → gespiegelt), Schild „closed“ auf dem Feld vor dem Eingangshäuschen (ohne Häuschen am Südrand).
// Werkzeuge in der Gruppe „Attractions“: antippen setzt die Arena (Mitte) oder ein Häuschen; Antwort kommt als Meldung vom Weltkern (arenaMeld). Neue Spiele starten
// ohne Arena, ein Hinweis zeigt den Weg ins Baumenü. Alles nur Liste und Text im Hauptkern, gerechnet wird im Weltkern (attraktion.js). ──
var DXS=[0,-1,0,1], DYS=[-1,0,1,0], attHinweis=false;
// AR4: sehr große Kartei-Objekte (Great Amphitheatre, 3 MB) lädt das Spiel erst, wenn die Anlage steht; bis dahin zeigt die Karte das Ersatzbild (Regel 20)
var SPAET={'arena-amphitheater':1,'arena-amphitheater-viertel':1}, SPAETL={};      // N12j2: Steinviertel (9 MB) ebenso spät
// N13d2b: Figurenblätter der Reisenden erst mit „Traffic“ laden (26 kleine Bilder, nicht beim Start). Notausschalter ?n13d2b=0 (bleiben ungeladen, Arbeiterfigur).
var N13D2B=!/[?&]n13d2b=0/.test(location.search||''), FIGUREN_N13D2B=['trade','supply','tax','arena','faith','politics','village'].map(function(g){return'reise-'+g}).concat(['legion','levy','company','temple-guard','warband','gang'].map(function(g){return'truppe-'+g}));
FIGUREN_N13D2B.forEach(function(b){['a','b'].forEach(function(v){SPAET['figur-'+b+'-'+v]=1})});
// SD7 (22.12.2026): Die alten Einzelbilder der Städte (rund drei Viertel des Katalogs) lädt das Spiel nicht mehr beim Start, seit eine Stadt ein Bild ist. Sicherheitsnetz: Fragt doch jemand
// nach so einem Bild, kommt genau dieses einzeln nach (wie SPAET), bis dahin steht das Ersatzbild da. Notausschalter ?sd=0 oder ?sd7=0 (alles beim Start wie vorher).
var SD7=!/[?&](sd|sd7)=0/.test(location.search||''), SD7_GEFRAGT={};
// Ebenso alles, was nur ein selbst gebauter Park braucht (Theater, Rennbahn, Buden …), solange der Park-Bau stillgelegt ist. Notausschalter ?ab1=0 (und alles, was LB4 ausschaltet, z. B. ?park=1)
var AB1=LB4&&!/[?&]ab1=0/.test(location.search||'');
function ruht(id){return !!(SPS&&S.istSelten&&S.istSelten(id)||SD7&&S.istStadtteil&&S.istStadtteil(id)||AB1&&S.istParkteil&&S.istParkteil(id))}
function stadtNetz(objekte){if(!SD7&&!AB1&&!SPS||typeof Proxy==='undefined')return;Object.setPrototypeOf(objekte,new Proxy({},{get:function(z,id){
 if(typeof id==='string'&&ruht(id)&&!SD7_GEFRAGT[id]){SD7_GEFRAGT[id]=1;if((kartei.objekte||[]).some(function(e){return e.id===id&&e.status==='uebernommen'})){SPAET[id]=1;spaetObjekt(id)}}return z[id]}}))}
function figurenHolen(){if(!N13D2B||!geladen)return;for(var id in SPAET)if(/^figur-(reise|truppe)-/.test(id))spaetObjekt(id)}
function spaetObjekt(id){if(SPS&&!mess.objekteMs){KATW[id]=1;return}if(!SPAET[id]||geladen.objekte[id]||SPAETL[id])return;SPAETL[id]=holeJson('kartei/obj/'+id+'.json').then(function(o){var e=(kartei.objekte||[]).filter(function(x){return x.id===id})[0],f=e&&e.status==='uebernommen'?S.ladbar(o,B):['in der Kartei nicht übernommen'];
  if(f.length){geladen.abgelehnt.push({id:id,gruende:f});return}geladen.objekte[id]=o;if(KARTE&&KARTE.festNeu)KARTE.festNeu(id)}).catch(function(e){SPAETL[id]=null;console.warn('Objekt:',id,e)})}
function anlageFest(A){if(!A||A.x<0)return[];spaetObjekt(A.id);var L=[{art:A.id,x:A.x+(A.w>>1),y:A.y+(A.h>>1),anl:1}];
 if(A.ein)L.push({art:'arena-eingang',x:A.ein[0],y:A.ein[1],r:A.ein[2]&1});if(A.aus)L.push({art:'arena-ausgang',x:A.aus[0],y:A.aus[1],r:A.aus[2]&1});
 if(!A.offen){var e=A.ein,sx=e?e[0]-DXS[e[2]]:A.x+(A.w>>1),sy=e?e[1]-DYS[e[2]]:A.y+A.h;L.push({art:'schild-closed',x:sx,y:sy})}
 return L}
function attTipp(f){if(!f||f.x==null){$('bauInfo').textContent=t('weg.tippLand');return}var AR=GLAD&&GLAD.arena;
 if(!AR){$('bauInfo').textContent=t('att.grund.no_world');return}
 if(ANL_WZ[BAUW]){var w=ANL_WZ[BAUW][1],hh=ANL_WZ[BAUW][2];KARTE.rahmen({x:f.x-(w>>1),y:f.y-(hh>>1),w:w,h:hh},null);KERN.befehl('arenaSetzen',{x:f.x,y:f.y,typ:ANL_WZ[BAUW][0]})}      // AR4: Art der Anlage (Sandgrube, Great Amphitheatre)
 else KERN.befehl('arenaHaus',{art:BAUW==='eingang'?'ein':'aus',x:f.x,y:f.y});
 $('bauInfo').textContent=t('att.wartet');window.AT3SPIEL.attBefehl={art:BAUW,x:f.x,y:f.y}}
// N12ga: Move. Erster Tipp hebt auf (Arena: irgendwo auf der Fläche, Häuschen: sein Feld), zweiter Tipp setzt ab (Arena: neue Mitte), Tipp aufs selbe Feld legt zurück.
// Die Arena zieht erst um, wenn sie leer ist (Weltkern, Meldung umzug); ein Häuschen geht sofort mit arenaHaus (kostenlos, Regeln wie bisher).
function gesAuf(A,f){if(!A||A.x<0)return null;if(A.ein&&A.ein[0]===f.x&&A.ein[1]===f.y)return'ein';if(A.aus&&A.aus[0]===f.x&&A.aus[1]===f.y)return'aus';
 var WX=64*9600,dx=f.x-A.x;if(dx<-WX/2)dx+=WX;else if(dx>WX/2)dx-=WX;return dx>=0&&dx<A.w&&f.y>=A.y&&f.y<A.y+A.h?'anl':null}
function gesTipp(f){if(!f||f.x==null){$('bauInfo').textContent=t('weg.tippLand');return}var A=GLAD&&GLAD.arena&&GLAD.arena.anlage;
 if(!VZ){var art=gesAuf(A,f);if(!art){if(kbvAuf(f))return;$('bauInfo').textContent=t('ges.nichts');return}if(gesWartet&&art==='anl'){gesWartet=false;KERN.befehl('anlageUmzug',{ab:1});$('bauInfo').textContent=t('att.wartet');return}VZ={art:art,x:f.x,y:f.y};
  KARTE.rahmen(art==='anl'?{x:A.x,y:A.y,w:A.w,h:A.h}:{x:f.x,y:f.y,w:1,h:1},null);$('bauInfo').textContent=t('ges.gewaehlt.'+art);window.AT3SPIEL.gesAuf=VZ;vgStart(VZ,A);return}
 var v=VZ;VZ=null;window.AT3SPIEL.gesAuf=null;if(v.x===f.x&&v.y===f.y){KARTE.rahmen(null);$('bauInfo').textContent=t('ges.abgelegt');return}
 if(v.art==='kb'){var nk=KERN.befehl('kbUmzug',{id:v.id,x:f.x,y:f.y});bauNr[nk]='kbUmzug';$('bauInfo').textContent=t('att.wartet');window.AT3SPIEL.gesBefehl={art:'kb',id:v.id,x:f.x,y:f.y};return}      // N12gbbb
 if(v.art==='anl'){KARTE.rahmen({x:f.x-(A.w>>1),y:f.y-(A.h>>1),w:A.w,h:A.h},null);KERN.befehl('anlageUmzug',{x:f.x,y:f.y})}
 else{KARTE.rahmen({x:f.x,y:f.y,w:1,h:1},null);KERN.befehl('arenaHaus',{art:v.art,x:f.x,y:f.y})}
 $('bauInfo').textContent=t('att.wartet');window.AT3SPIEL.gesBefehl={art:v.art,x:f.x,y:f.y}}
// N12gbbb: Bude oder Betriebsgebäude des Komplettbaus mit Move aufheben (fertig, nicht die Attraktion); abgesetzt wird mit kbUmzug (kbversetzen.js, Weltkern).
// Wartet der Umzug (jemand steht auf der neuen Fläche), bricht ein Tipp auf das Gebäude ihn ab. Notausschalter ?n12gbbb=0.
var KBV_AUS=/[?&]n12gbbb=0/.test(location.search),kbvWartet=null;
function kbvAuf(f){if(KBV_AUS||!KB_M||!KB_M.stufe||!KB_T||!window.AT3KOMPLETT)return false;var WX=64*9600,b=null;
 KB_M.bauten.forEach(function(q){if(b||!q.fertig||(q.art!=='bude'&&q.art!=='tuer')||q.ein||q.aus)return;var dx=f.x-(KB_M.x0+q.x);dx=((dx%WX)+WX)%WX;if(dx<q.w&&f.y>=KB_M.y0+q.y&&f.y<KB_M.y0+q.y+q.h)b=q});
 if(!b)return false;if(kbvWartet===b.id){kbvWartet=null;KERN.befehl('kbUmzug',{ab:1});$('bauInfo').textContent=t('ges.kb.ab');return true}
 var X0=(KB_M.x0+b.x)%WX,ar=[0,1,2,3].map(function(d){var a=window.AT3KOMPLETT.bild(KB_T,b.id,d).art;if(!geladen.objekte[a])SPAET[a]=1;spaetObjekt(a);return a});
 VZ={art:'kb',id:b.id,x:f.x,y:f.y};KARTE.rahmen({x:X0,y:KB_M.y0+b.y,w:b.w,h:b.h},null);$('bauInfo').textContent=t('ges.gewaehlt.kb',{n:kbName(b.id)||b.id});window.AT3SPIEL.gesAuf=VZ;
 vgStart(VZ,{kb:1,id:b.id,w:b.w,h:b.h,dreh:b.dreh,arten:ar});return true}
function kbvMeld(m){if(m.ok&&m.warte){kbvWartet=m.id;return t('ges.kb.wartet')}if(m.id===kbvWartet)kbvWartet=null;
 if(m.ok&&m.fertig&&m.hin&&m.id)asvLaden().then(function(A){if(A&&A.nachKb)A.nachKb(m.id)});      // N12gbbbb: Anschluss nach dem Versetzen anbieten
 return !m.ok?attText(m.grund):m.ab?t('ges.kb.abOk'):t('ges.kb.ok')+(m.hin?' '+t('ges.kb.hin.'+m.hin):'')}
// N12gbb: Geist beim Versetzen (versetzgeist.js, erst beim ersten Aufheben geladen). Notausschalter ?n12gbb=0.
var VG_L=null;function vgStart(v,A){if(/[?&]n12gbb=0/.test(location.search))return;(VG_L||(VG_L=skript('versetzgeist.js','AT3VERSETZGEIST').then(function(){return window.AT3VERSETZGEIST.laden({json:holeJson,karte:function(){return KARTE},kern:function(){return KERN},
 info:function(x){$('bauInfo').textContent=x},grund:attText,ablegen:function(f){if(VZ)gesTipp(f)},ist:function(w){return VZ===w&&BAUW==='versetzen'}})}))).then(function(G){if(G&&VZ===v)G.start(v,A)}).catch(function(e){VG_L=null;console.warn('Versetzgeist:',e)})}
// SB6 (Spielbarkeit 30.11.2026): Arena abgelehnt → nächste freie Stelle aus dem Weltkern (arena.js m.vor) als Rahmen auf der Karte und Knopf „Place it there“.
// Notausschalter ?sb6=0 (dann kommt kein m.vor).
function sb6Vor(m){var e=$('bauInfo'),c=window.AT3SPIEL.attBefehl;if(!e)return;
 if(!m.vor){if(m.su)e.textContent+=' '+t('att.sb6.keins',{n:m.su});return}
 var dx=m.vor[0]-(c?c.x:m.vor[0]),dy=m.vor[1]-(c?c.y:m.vor[1]),WX=64*9600;if(dx<-WX/2)dx+=WX;else if(dx>WX/2)dx-=WX;
 var d=Math.abs(dx)>=Math.abs(dy)?(dx<0?'w':'e'):(dy<0?'n':'s'),n=Math.max(Math.abs(dx),Math.abs(dy));
 KARTE.rahmen({x:m.vor[0]-(m.vw>>1),y:m.vor[1]-(m.vh>>1),w:m.vw,h:m.vh},null);
 e.textContent+=' '+t('att.sb6.vor',{n:n,d:t('att.sb6.dir.'+d)})+' ';var b=document.createElement('button');b.id='sb6Hier';b.type='button';b.textContent=t('att.sb6.knopf');
 b.onclick=function(){if(ANL_WZ[BAUW])attTipp({x:m.vor[0],y:m.vor[1]})};e.appendChild(b);window.AT3SPIEL.sb6=m.vor}
function attText(g){var k='att.grund.'+g;return TXT[k]!=null?t(k):grundText(g)}
function attZustand(A){return A.offen?t('att.offen',{n:A.schlange}):t('att.zu.'+A.grund)}
// N18c5-Uhr (09.12.2026): Anhalten gezählt. Fragen und Kampffenster (Heimarena, fremde Arena, Angriff) können sich überlappen;
// ohne Zählung merkte sich das zweite Anhalten Tempo 0, und die Weltuhr blieb danach für immer stehen. Notausschalter ?uhrzaehl=0.
var arenaHalt=0,UHR_ZAEHL=!/[?&]uhrzaehl=0/.test(location.search);
// VB9 (24.12.2026): Wer das Spiel schließt, während eine Frage, ein Kampf oder der Film die Uhr anhält, speichert Tempo 0. Das eigentliche Tempo steht darum als uhrT daneben und läuft nach dem Laden weiter;
// uhrSoll überbrückt die Zeit, bis der Weltkern es übernommen hat (kommt die Frage vorher wieder, merkt sich arenaPause das richtige). Selbst gewählte Pause bleibt Pause. Notausschalter ?vb9=0.
var uhrSoll=0,VB9_AUS=/[?&]vb9=0(?![0-9])/.test(location.search);
function uhrNachLaden(sp){var n=sp&&sp.uhrT|0;if(VB9_AUS||n<1||n>3)return;uhrSoll=n;KERN.befehl('tempo',n);setTimeout(function(){uhrSoll=0},8000)}
function arenaPause(){if(UHR_ZAEHL&&arenaHalt++>0)return;arenaTempo=KERN.zustand.tempo||uhrSoll;uhrSoll=0;if(arenaTempo)KERN.befehl('tempo',0)}
function arenaWeiter(){if(UHR_ZAEHL){if(arenaHalt<=0)return;if(--arenaHalt>0)return}if(arenaTempo)KERN.befehl('tempo',arenaTempo);arenaTempo=0}
function arenaMeld(){var A=GLAD&&GLAD.arena,T=A&&A.termin,M=GLAD&&GLAD.meld,m=M&&M[M.length-1];
 if(m&&m.arena&&m.tick!==arenaMeld.letzt){arenaMeld.letzt=m.tick;
  if(m.art==='umzug'){window.AT3SPIEL.gesMeld=m;gesWartet=!!m.warte;if(!m.warte)KARTE.rahmen(null);$('bauInfo').textContent=m.warte?t('ges.umzug.wartet.'+m.warte):m.ab?t(m.ok?'ges.umzug.ab':'ges.nichtsWartet'):m.ok?t('ges.umzug.ok'):attText(m.grund)}      // N12ga
  else if(m.art){KARTE.rahmen(null);window.AT3SPIEL.attMeld=m;$('bauInfo').textContent=m.ok?(m.haus?t('att.ok.'+m.haus)+' ':t('att.ok.arena')+' ')+(A&&A.anlage?attZustand(A.anlage):''):attText(m.grund);if(!m.ok&&m.art==='arenaSetzen')sb6Vor(m);if(m.ok&&m.haus&&A&&A.anlage)asvLaden().then(function(S){if(S)S.nachHaus(GLAD.arena.anlage)})}      // AR1c1      // N12gb
  else if(!m.ok)$('weltInfo').textContent=t('arena.nein.'+m.grund,m)}      // SB25: {tag} beim Verschieben
 if(A&&A.gross&&!A.platz&&GLAD.platz&&!attHinweis){attHinweis=true;$('weltInfo').textContent=t(LB4?'lb4.hinweis':'att.hinweis')}      // AR1c1: neues Spiel ohne Arena
 if(A&&A.platz&&attHinweis===true){attHinweis=2;if($('weltInfo').textContent===t('att.hinweis'))$('weltInfo').textContent=''}
 if(T&&T.zu===2&&!ARENA_OFFEN&&arenaAuto!==T.id){arenaAuto=T.id;arenaFrage()}      // G9d3: ansehen oder nur Ergebnis
 if(window.AT3SPIEL.angetippt==='arena')arenaKarte(true);if(BERICHT&&window.AT3SPIEL.angetippt==='bericht')arenaBericht()}
function arenaGeld(L){return L.bonus==null?t('arena.tickets',{z:L.zuschauer,t:L.tickets|0}):L.ohne?t('arena.ohne'):t('arena.tickets2',{z:L.zuschauer|0,t:L.tickets|0,b:L.bonus|0})}      // AR2a: echte Zuschauer mit Bonus
// AR2a: Zuschauer während des Termins (Weltkern besucher.js kurz)
function arenaZuschauer(B){if(!B)return'';if(B.ohne)return t('arena.bes.ohne');if(B.ende)return B.kommen?t('arena.bes.geht',{n:B.drin+B.schlange+B.hin+B.gehen}):'';
 return t('arena.bes',{s:B.sitzen,i:B.drin-B.sitzen,q:B.schlange,h:B.hin+Math.max(0,B.soll-B.kommen),t:B.tickets,p:B.plaetze})}
function arenaLetzt(L){var w={s:'☠'.repeat(L.skulls|0),l:L.label,g:L.praemie|0};return t(L.abgesagt?'arena.letzt.ab':L.gewonnen?'arena.letzt.sieg':'arena.letzt.niederlage',w)+
 (L.abgesagt?'':(L.zuschauer!=null?' '+arenaGeld(L):'')+(L.tote&&L.tote.length?' '+t('arena.letzt.tote',{n:L.tote.join(', ')}):''))}      // G9d3: Tickets, Gefallene
// N12g2: Parkbericht „Crowd Complaints“ (Weltkern parkbericht.js kurz). Texte sprache/parkbericht-en.json, erst beim ersten Bericht geladen. Notausschalter ?n12g2=0.
var PBT=null,PBT_L=null,PB_U=['queue','hunger','thirst','latrine','exit','crowd','dirt','boredom'];
function pbFuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?String(w[k]):m})}
function pbText(){if(PBT||PBT_L||/[?&]n12g2=0/.test(location.search))return;PBT_L=holeJson('sprache/parkbericht-en.json').then(function(d){PBT=d;if(window.AT3SPIEL.angetippt==='arena')arenaKarte(true)},function(){PBT_L=null})}
function pbHtml(P){pbText();if(!PBT)return'';var T=PBT,L=[],h,i;
 PB_U.map(function(u,k){return[u,P.heute[k]|0]}).filter(function(x){return x[1]>0}).sort(function(a,b){return b[1]-a[1]}).forEach(function(x){L.push(T.ursache[x[0]]+' '+x[1])});
 h='<br><b>'+esc(T.titel)+'</b><br><span class="leise">'+esc(L.length?pbFuell(T.heute,{liste:L.join(' · ')}):T.keine)+'</span>';
 var g=P.ged[P.ged.length-1],S=g&&T.gedanken[g.u];if(S&&S.length)h+='<br><span class="leise">'+esc(pbFuell(T.gedanke,{satz:S[g.i%S.length]}))+'</span>';
 var ez=EV_O&&EV_O.arenaZeile(P);if(EV_O)return h+(ez?'<br><span>'+esc(ez)+'</span>':'');      // N12fb: Vorschläge stehen am Plantisch
 if(LB4)return h;      // LB4: keine Bauvorschläge
 var V=P.vor.slice(-2).reverse();for(i=0;i<V.length;i++){var v=V[i],X=T.vorschlag[v.idee];if(!X)continue;
  h+='<br><span>'+esc(pbFuell(T.bauhuette,{name:T.name}))+' '+esc(pbFuell(X[v.stimme]||X.builder,{n:v.n,bes:v.bes}))+'</span>'}
 if(V.length)h+='<br><span class="leise">'+esc(T.spaeter)+'</span>';return h}
// L3b2 (LOEWE_FAHRPLAN.md): gebuchte Löwen mit Kopfbild (neue Katze, gleiches Fell wie im Kampf); Bilddateien erst, wenn ein Löwe gebucht ist
// L3b3 (LOEWE_FAHRPLAN.md): Wildlöwen der Savanne mit echtem Bild (Massai-Löwe der neuen Katze, im Kampfkern vorgezeichnet, loewenblatt.js), einmal geholt,
// sobald ein Löwe im Fenster der Wildtiere ist; bis dahin und mit ?l3b3=0 das Ersatzbild der Karte
var LWB=/[?&]l3b3=0/.test(location.search)?2:0;function lwWild(d){if(LWB||!d||!KARTE.wildBlatt)return;var i=(d.arten||KARTE.wildArten()).indexOf('loewe'),a=d.buf;if(i<0||!a)return;
 var n=a[0]|0,da=false;for(var k=0;k<n&&!da;k++)da=a[1+k*6+3]===i;if(!da)return;LWB=1;
 anschluss().then(function(KA){return KA.lblatt({},'',V)}).then(function(R){if(R&&R.bilder&&R.bilder.length)KARTE.wildBlatt('loewe',R.bilder)},function(e){LWB=0;console.warn('L3b3',e)})}
// T4 (Tierkatalog): Wildtiere mit Zeichnung aus 1.0 (Bär, Katze, Hund/Wolf; Liste aus tierkatalog.json über tierkatalog.js blaetter) bekommen ihr Bild aus dem Kampfkern
// (wildblatt.js), einmal je Art, sobald sie im Fenster der Wildtiere ist; bis dahin und mit ?t4=0 das Ersatzbild. Der Löwe bleibt bei L3b3.
var T4B=/[?&]t4=0/.test(location.search)?null:undefined,T4F={},T4L=0;function t4Wild(d){if(T4B===null||!d||!d.buf||!KARTE.wildBlatt)return;
 if(T4B===undefined){T4B=null;Promise.all([skript('tierkatalog.js','AT3TIERKAT'),holeJson('daten/tierkatalog.json')]).then(function(x){var K=window.AT3TIERKAT;K.setzeKatalog(x[1]);var B={};K.blaetter().forEach(function(e){B[e.id]=e});T4B=B;t4Wild(d)},function(e){console.warn('T4',e)});return}
 var A=d.arten||KARTE.wildArten(),a=d.buf,n=a[0]|0,L=[];for(var k=0;k<n&&L.length<8;k++){var id=A[a[1+k*6+3]];if(id&&T4B[id]&&!T4F[id]){T4F[id]=1;L.push(T4B[id])}}if(!L.length)return;
 anschluss().then(function(KA){return KA.wblatt({arten:L},'',V)}).then(function(R){(R&&R.blaetter||[]).forEach(function(b){if(b.bilder&&b.bilder.length)KARTE.wildBlatt(b.id,b.bilder);else{console.warn('T4 Blatt',b.id,b.fehler);T4F[b.id]=0}});T4L++},
  function(e){L.forEach(function(x){T4F[x.id]=0});console.warn('T4',e)})}
var LWA=null,LWDA={'loewe-katze':function(){return window.AT3LK},'../katze':function(){return window.KATZE},'../katze-koepfe':function(){return window.KATZE&&KATZE.COATS&&KATZE.COATS.ocelot},
 '../katze-mini':function(){return window.KATZE&&KATZE.mini},'loewe-arena':function(){return window.AT3LA}};
function lwLaden(){return LWA||(LWA=Object.keys(LWDA).reduce(function(p,n){return p.then(function(){return new Promise(function(ok,no){if(LWDA[n]())return ok();
 var s=document.createElement('script');s.src=n+'.js?v='+V;s.onload=ok;s.onerror=function(){LWA=null;no(new Error(n))};document.head.appendChild(s)})})},Promise.resolve()))}
function lwHtml(T){if(!T.lw)return'';return T.lw.map(function(l){return'<br><span class="lw-zeile"><canvas data-lw="'+esc(l.id)+'" data-lwn="'+esc(l.n)+'" width="40" height="40" style="vertical-align:middle;margin-right:6px;background:#1b1712"></canvas>'+
 esc(t('arena.loewe',{n:l.n,e:l.e,k:l.k}))+'</span>'}).join('')}
function lwMalen(e){var C=e.querySelectorAll('canvas[data-lw]');if(!C.length)return;lwLaden().then(function(){[].forEach.call(C,function(c){var k=window.AT3LA&&AT3LA.kopf({id:c.dataset.lw,name:c.dataset.lwn},40,40);
 if(k)c.getContext('2d').drawImage(k,0,0)})},function(x){console.warn('L3b2',x)})}
function arenaKarte(still){var A=GLAD&&GLAD.arena,e=$('karte'),info=OBJTXT['arena-sand.info']||'',T=A&&A.termin,h;window.AT3SPIEL.angetippt='arena';
 if(!A||!A.platz){e.textContent=t('arena.zu');return}
 if(A.gross&&A.anlage)info=OBJTXT[A.anlage.id+'.info']||info;
 h='<b>'+esc(t('arena.titel'))+'</b>'+(info&&!still?'<br><span class="leise">'+esc(info)+'</span>':'')+(A.gross&&A.anlage?'<br><span class="'+(A.anlage.offen?'leise':'schlecht')+'">'+esc(attZustand(A.anlage))+'</span>':'');      // AR1c1: offen/zu
 if(T)h+='<br>'+esc(t('arena.termin',{tag:T.tag+1,s:'☠'.repeat(T.skulls),l:T.label}))+lwHtml(T)+'<br><span class="leise">'+esc(t('arena.kaempfer',{n:T.ids.map(personName).join(', ')}))+'</span><br><span class="leise">'+
  esc(t('arena.zu'+T.zu+sb12Leer(A,T),{da:A.da|0,n:T.ids.length}))+'</span>'+(A.bes?'<br><span class="'+(A.bes.ohne?'schlecht':'leise')+'">'+esc(arenaZuschauer(A.bes))+'</span>':'')+'<br>'+(T.zu===2?'<button class="knopf klein" data-arena="kampf">'+esc(t('arena.ansehen'))+'</button> <button class="knopf klein" data-arena="ergebnis">'+esc(t('arena.nurerg'))+'</button> ':'')+'<button class="knopf klein" data-arena="absage">'+esc(t('arena.absage'))+'</button>';
 else h+='<br><span class="leise">'+esc(A.letzt?arenaLetzt(A.letzt):t('arena.frei'))+'</span>'+(A.bes&&A.bes.ende&&arenaZuschauer(A.bes)?'<br><span class="leise">'+esc(arenaZuschauer(A.bes))+'</span>':'')+'<br><button class="knopf klein" data-arena="wahl">'+esc(t('arena.planen'))+'</button>';
 if(SB25_AN&&A.gross&&A.anlage&&(T?T.vs:!A.anlage.offen))h+='<br><span class="schlecht">'+esc(sb25Zeile(A,T))+'</span>';      // SB25: Hinweis beim Buchen, Verschiebung beim Termin
 if(A.gefallen)h+='<br><span class="leise">'+esc(t('arena.gefallen.zahl',{n:A.gefallen}))+'</span>';
 if(!LB4&&A.gross&&A.anlage&&!A.anlage.offen){asvLaden();if(ASV)h+=ASV.knopf(A.anlage)}      // N12gb: Anschluss vorschlagen
 if(A.gross)h+=lgKnopf()+fwKnopf();      // N14b1: The Crowd Ledger      // B19: Liquid Courage
 if(A.gross&&A.pb)h+=pbHtml(A.pb);      // N12g2: Parkbericht und Vorschlag des Baumeisters (bis N12f2c hier statt am Plantisch)
 e.innerHTML=h;lwMalen(e);if(ASV)ASV.binden(e);[].forEach.call(e.querySelectorAll('[data-arena]'),function(b){b.disabled=ARENA_OFFEN;b.onclick=function(){var w=b.dataset.arena;if(w==='absage'){KERN.befehl('arenaAbsage',{id:T.id});return}if(w==='ergebnis'){arenaNurErgebnis();return}arenaFenster(w)}});
 if(!still)sprich(t('arena.titel')+'. '+(T?t('arena.termin.kurz',{tag:T.tag+1}):t('arena.frei')))}
// SB25 (Spielbarkeit 3): Arena zu beim Buchen → Hinweis (wartet auf den Anschluss im Bau oder leere Ränge); verschobener Termin zeigt, wie oft. Notausschalter ?sb25=0.
var SB25_AN=!/[?&]sb25=0/.test(location.search);
function sb25Zeile(A,T){return T?t('arena.sb25.verschoben',{n:T.vs}):A.sb25?t('arena.sb25.bau',{n:3}):t('arena.sb25.zu')}
function arenaFenster(modus){if(ARENA_OFFEN)return;var q=$('arenaFrage');if(q){q.remove();arenaWeiter()}ARENA_OFFEN=true;$('weltInfo').textContent=t('arena.laedt');var D=null;
 function fin(){ARENA_OFFEN=false;if(window.AT3SPIEL.angetippt==='arena')arenaKarte(true)}
 Promise.all([anschluss(),KERN.glaDaten({arena:1})]).then(function(r){var KA=r[0];D=r[1];if(!D||(modus==='kampf'&&!D.termin))throw new Error('no data');
  var a={id:modus==='kampf'?'arena-'+D.termin.id:'arena-wahl-'+Date.now(),modus:modus,kader:D.kader.map(function(k){return{g:k.g}}),auf:D.auf,orte:D.orte,heute:D.heute,lern:D.lern,gold:D.gold,
   seed:modus==='kampf'?D.termin.seed:1,termin:D.termin};if(modus==='kampf')a.platz=KA.eigenPlatz(GLAD,WSEED);      // KP6: eigene Arena von innen
  return KA.fenster(a,{basis:'',v:V,pause:arenaPause,weiter:arenaWeiter})}).then(function(erg){
  if(modus==='wahl'&&erg&&erg.termin){var T=erg.termin,P={};D.kader.forEach(function(k){P[String(k.g.id)]=k.pid});
   var ids=(T.gids||[]).map(function(g){return P[g]}).filter(Boolean);if(!ids.length)return;
   KERN.befehl('arenaTermin',{ids:ids,offer:T.offer,auf:T.auf||null,seed:crypto.getRandomValues(new Uint32Array(1))[0]>>>0,label:String(T.label||'').slice(0,200),skulls:Math.min(5,Math.max(1,T.skulls|0)),ort:T.ort||null});
   var A25=GLAD&&GLAD.arena;$('weltInfo').textContent=t('arena.gebucht',{tag:D.heute+2})+(SB25_AN&&A25&&A25.gross&&A25.anlage&&!A25.anlage.offen?' '+sb25Zeile(A25,null):'');sprich(t('arena.termin.kurz',{tag:D.heute+2}))}      // SB25: Hinweis, wenn die Arena beim Buchen zu ist
  else if(modus==='kampf'&&erg&&erg.arena){
   arenaSenden(D,erg);var txt=t(erg.gewonnen?'arena.sieg':'arena.niederlage',{g:erg.praemie|0});$('weltInfo').textContent=txt;sprich(txt)}
  fin()},function(e){fin();var x=e&&e.message||'';if(x!=='abgebrochen'&&x!=='closed'){console.warn('Arena:',e);$('weltInfo').textContent=t('arena.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(x):x)})}})}
// ── G9d3 Ergebnis und Folgen (Thomas 17.11.2026). Ergebnis genau einmal mit arenaErgebnis in den Weltkern, dazu Spektakel (×100) und Ruhmfaktor (×1000) aus 1.0 für die
// Tickets (arena.js). Ist der Kampf fällig, fragt das Spiel: ansehen (Kampffenster wie G9d2) oder nur Ergebnis (KA.arena im Kampfkern, ohne Fenster, die Weltuhr läuft
// weiter, danach kurzer Ergebnisbericht). Solange die Frage offen ist, steht die Weltuhr. ──
function arenaSenden(D,erg){ruhmAuf(erg&&erg.auf);      // SB17
 KERN.befehl('arenaErgebnis',{id:D.termin.id,praemie:Math.max(0,erg.praemie|0),gewonnen:erg.gewonnen?1:0,auf:erg.auf||null,
  spekt:Math.max(0,Math.min(100000,Math.round((+erg.spekt||1)*100))),ruhm:Math.max(0,Math.min(10000,Math.round((+erg.ruhmMul||1)*1000))),angesehen:erg.angesehen===false?0:1,sieger:erg.sieger===0||erg.sieger===1?erg.sieger:-1,
  einheiten:erg.einheiten.map(function(u){var td=window.AT3Kampf.tod(erg,u,D.termin.offer);return{key:u.key,g:u.g||null,tot:u.tot,unten:u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,verletzungen:u.verletzungen,ursache:u.ursache,toeter:td.toeter,waffe:td.waffe,taten:u.taten,kopf:u.kopf?1:0}})})}      // TH0: Mörder und Waffe fürs Totenbuch · MV13a: kopf
// SB12: „The crowd is seated“ nur, wenn wirklich jemand sitzt (große Arena mit echten Zuschauern); Notausschalter ?sb12=0
function sb12Leer(A,T){return T&&T.zu===2&&A&&A.bes&&!(A.bes.sitzen>0)&&!/[?&]sb12=0/.test(location.search)?'.leer':''}
function arenaFrage(){var A=GLAD&&GLAD.arena,T=A&&A.termin;if(!T||ARENA_OFFEN||$('arenaFrage')||$('fremdFrage')||$('turnierFrage'))return;arenaPause();      // N18c5: nie zwei Fragen (fremdFrage)      // N18c4: turnierFrage
 var d=document.createElement('div');d.id='arenaFrage';d.className='arena-frage';
 var fq=t('arena.frage'+sb12Leer(A,T));d.innerHTML='<div class="arena-frage-box"><b>'+esc(fq)+'</b><br><span class="leise">'+esc(t('arena.termin',{tag:T.tag+1,s:'☠'.repeat(T.skulls),l:T.label}))+'</span><br><span class="leise">'+esc(t('arena.frage.leise'))+'</span><br>'+
  '<button class="knopf" data-wahl="kampf">'+esc(t('arena.ansehen'))+'</button> <button class="knopf" data-wahl="ergebnis">'+esc(t('arena.nurerg'))+'</button></div>';
 document.body.appendChild(d);sprich(fq+' '+t('arena.frage.leise'));
 [].forEach.call(d.querySelectorAll('[data-wahl]'),function(b){b.onclick=function(){d.remove();arenaWeiter();if(b.dataset.wahl==='kampf')arenaFenster('kampf');else arenaNurErgebnis()}})}
function arenaNurErgebnis(){if(ARENA_OFFEN)return;var q=$('arenaFrage');if(q){q.remove();arenaWeiter()}ARENA_OFFEN=true;$('weltInfo').textContent=t('arena.rechnet');var D=null;
 function fin(){ARENA_OFFEN=false;if(window.AT3SPIEL.angetippt==='arena')arenaKarte(true)}
 Promise.all([anschluss(),KERN.glaDaten({arena:1})]).then(function(r){var KA=r[0];D=r[1];if(!D||!D.termin)throw new Error('no data');
  return KA.arena({id:'arena-'+D.termin.id,seed:D.termin.seed,kader:D.kader.map(function(k){return k.g}),auf:D.termin.auf||D.auf,offer:D.termin.offer,heute:D.heute,lern:D.lern,platz:KA.eigenPlatz(GLAD,WSEED)},'',V)}).then(function(erg){fin();
  if(!erg)return;if(erg.fehler){$('weltInfo').textContent=erg.fehler==='unfit'?t('arena.unfit',{n:erg.name}):t('arena.nein.nobody2');arenaAuto='';return}
  arenaSenden(D,erg);BERICHT={erg:erg,id:D.termin.id,label:D.termin.label,skulls:D.termin.skulls};arenaBericht();
  var txt=t(erg.gewonnen?'arena.sieg':'arena.niederlage',{g:erg.praemie|0});$('weltInfo').textContent=txt;sprich(txt)},
  function(e){fin();arenaAuto='';console.warn('Arena:',e);$('weltInfo').textContent=t('arena.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(e&&e.message||''):e&&e.message||'')})})}
// Kurzer englischer Ergebnisbericht nach „Result only“: Sieg/Niederlage, Prämie und Tickets (sobald der Weltkern sie gebucht hat), je Kämpfer Zustand und Kills
var BERICHT=null;
function arenaBericht(){var B=BERICHT;if(!B)return;var e=$('karte'),erg=B.erg,A=GLAD&&GLAD.arena,L=A&&A.letzt&&A.letzt.id===B.id?A.letzt:null;window.AT3SPIEL.angetippt='bericht';
 var h='<b>'+esc(t(erg.gewonnen?'arena.bericht.sieg':'arena.bericht.niederlage',{s:'☠'.repeat(B.skulls|0),l:B.label}))+'</b>';
 if(L)h+='<br>'+esc(L.bonus==null?t('arena.bericht.geld',{g:L.praemie|0,z:L.zuschauer|0,t:L.tickets|0}):t('arena.bericht.geld2',{g:L.praemie|0,z:L.zuschauer|0,t:L.tickets|0,b:L.bonus|0})+(L.ohne?' '+t('arena.ohne'):''));
 erg.einheiten.filter(function(u){return u.team===0}).forEach(function(u){var z=u.tot?(u.ursache?t('arena.bericht.tot',{u:urs(u.ursache)}):t('arena.bericht.tot0')):u.schwer?t('arena.bericht.schwer'):u.verletzt?t('arena.bericht.leicht'):t('arena.bericht.heil');
  h+='<br><span class="'+(u.tot||u.schwer?'schlecht':'leise')+'">'+esc(u.name+': '+z+(u.kills?' · '+t('arena.bericht.kills',{k:u.kills}):''))+'</span>'});
 if(L&&L.tote&&L.tote.length)h+='<br><span class="leise">'+esc(t('arena.gefallen',{n:L.tote.join(', ')}))+'</span>';
 h+='<br><button class="knopf klein" id="berichtZu">'+esc(t('arena.bericht.weiter'))+'</button>';e.innerHTML=h;$('berichtZu').onclick=function(){BERICHT=null;e.textContent='';window.AT3SPIEL.angetippt=''}}
// Leiche antippen (liegt einen Spieltag neben der Arena)
// ── K0 Medicus (Thomas 18.11.2026: Gebäude am festen Platz, Stufen und Kosten wie 1.0, keine Automatik). Antippen zeigt alle Verletzten mit Gesundheit und den drei
// Stufen aus 1.0 (Medicus, Premium, Special care) samt Preis. Preis und Behandlung rechnet der Kampfkern (KA.behandle, unverändertes treat()/medicalCost() aus data.js),
// das Gold bucht der Weltkern (glaBehandle, nur wenn Datenstand gv und Kasse passen). Preise einmal je Datenstand gerechnet und gemerkt. ──
var MED={key:'',liste:null,laeuft:false,warte:0};
function medGold(){return bauStand&&bauStand.gold!=null?bauStand.gold|0:GLAD&&GLAD.gold|0}      // Kasse: neuester Stand (Bau meldet öfter als der Markt)
// ── KH0 (MEDICUS_FAHRPLAN.md): statt der bezahlten Stufen die Patienten aus krankenhaus.js (GLAD.per[id].bett, GLAD.kh), auch ohne festen Platz des Medicus (neue Spiele).
// Neu geschrieben nur, wenn sich an der Liste etwas geändert hat. Die alte Karte darunter gilt nur noch mit ?kh=0 oder ?kh0=0. ──
var KH0_AUS=/[?&]kh0?=0\b/.test(location.search);
function khAn(){return !KH0_AUS&&!!(GLAD&&GLAD.kh)}
function khTage(b){return b.tage<0?t('kh.nie.'+(b.grund==='limb'?'limb':'rest')):b.tage===1?t('kh.morgen'):t('kh.tage',{d:b.tage})}
function khKarte(still){var e=$('karte'),per=GLAD.per||{},L=[],n=0;window.AT3SPIEL.angetippt='medicus';
 Object.keys(per).forEach(function(id){var g=per[id];if(!g)return;if(g.bett)L.push({id:+id,g:g,b:g.bett});else if(g.hp<100)n++});
 L.sort(function(a,b){return a.g.hp-b.g.hp||a.id-b.id});
 var key=n+'|'+GLAD.kh.n+'|'+L.map(function(x){return[x.id,x.g.hp,x.b.nr,x.b.guete,x.b.tage,x.b.grund].join(':')}).join(','),da=e.querySelector('#khListe');
 if(da&&da.dataset.key===key)return;      // unverändert: nichts anfassen
 var roll=da?da.scrollTop:0,h='<b>'+esc(t('kh.titel'))+'</b><br><span class="leise">'+esc(L.length?t(L.length===1?'kh.kopf1':'kh.kopf',{n:L.length}):t('kh.leer'))+'</span><div id="khListe" style="max-height:46vh;overflow:auto">';
 L.forEach(function(x){h+='<p style="margin:6px 0"><b>'+esc(personName(x.id))+'</b> <span class="'+(x.g.hp<40?'schlecht':'leise')+'">'+esc(t('med.hp',{h:x.g.hp}))+'</span><br>'+esc(t('kh.grund.'+x.b.grund)+' '+khTage(x.b))+
  '<br><span class="leise">'+esc(t('kh.bett',{b:t('kh.guete.'+x.b.guete),n:x.b.nr%24+1,e:3+Math.floor(x.b.nr/24)}))+'</span></p>'});
 e.innerHTML=h+'</div>'+(n?'<span class="leise">'+esc(t(n===1?'kh.leicht1':'kh.leicht',{n:n}))+'</span>':'');da=e.querySelector('#khListe');da.dataset.key=key;da.scrollTop=roll;
 if(!still)sprich(t('kh.titel')+'. '+(L.length?t(L.length===1?'kh.kopf1':'kh.kopf',{n:L.length}):t('kh.leer')))}
function medicusKarte(still){if(khAn()){khKarte(still);return}var e=$('karte'),info=OBJTXT['medicus.info']||'';window.AT3SPIEL.angetippt='medicus';
 if(!GLAD||!GLAD.medicus){e.textContent=t('med.zu');return}
 var per=GLAD.per||{},ids=Object.keys(per).filter(function(id){var g=per[id];return g&&(g.hp<100||g.ruht)}).sort(function(a,b){return per[a].hp-per[b].hp||a-b}),
  key=ids.map(function(id){return id+':'+per[id].gv}).join(','),h='<b>'+esc(t('med.titel'))+'</b>'+(info&&!still?'<br><span class="leise">'+esc(info)+'</span>':'')+'<br>'+esc(t('med.gold',{g:medGold()}));
 if(!ids.length){e.innerHTML=h+'<br><span class="leise">'+esc(t('med.keiner'))+'</span>';if(!still)sprich(t('med.titel')+'. '+t('med.keiner'));return}
 if(key!==MED.key&&!MED.laeuft){MED.laeuft=true;var k0=key;
  Promise.all([anschluss(),KERN.glaDaten({figur:ids.map(Number)})]).then(function(r){return r[0].behandle({gs:r[1].map(function(x){return x.g})},'',V).then(function(L){
   var nach={};L.forEach(function(x){nach[x.id]=x});MED.liste=r[1].map(function(x){var c=nach[String(x.g.id)];return c?{pid:x.pid,gv:x.gv,kosten:c.kosten,laeuft:c.laeuft,tage:c.tage}:null}).filter(Boolean);MED.key=k0})})
   .catch(function(err){console.warn('Medicus:',err);$('weltInfo').textContent=t('med.fehler')}).then(function(){MED.laeuft=false;if(window.AT3SPIEL.angetippt==='medicus')medicusKarte(true)})}
 if(key!==MED.key){e.innerHTML=h+'<br><span class="leise">'+esc(t('med.laedt'))+'</span>';return}
 var preis={};MED.liste.forEach(function(x){preis[x.pid]=x});
 h+='<br><span class="leise">'+esc(t('med.hilfe'))+'</span>';
 ids.forEach(function(id){var g=per[id],p=preis[id];if(!p)return;
  h+='<br><b>'+esc(personName(+id))+'</b> <span class="schlecht">'+esc(t('med.hp',{h:g.hp}))+(g.ruht?' · '+esc(t('med.ruht')):'')+'</span>'+(p.laeuft?' <span class="leise">'+esc(t('med.laeuft',{s:t('med.tier.'+p.laeuft),d:p.tage}))+'</span>':'')+'<br>'+
   [1,2,3].map(function(s){return '<button class="knopf klein" data-med="'+id+':'+s+'"'+(medGold()<p.kosten[s-1]||MED.warte?' disabled':'')+'>'+esc(t('med.knopf',{s:t('med.tier.'+s),k:p.kosten[s-1]}))+'</button>'}).join(' ')});
 e.innerHTML=h;[].forEach.call(e.querySelectorAll('[data-med]'),function(b){b.onclick=function(){var q=b.dataset.med.split(':');medBehandle(+q[0],+q[1])}});
 if(!still)sprich(t('med.titel')+'. '+t('med.hilfe'))}
function medBehandle(pid,tier){if(MED.warte)return;MED.warte=1;medicusKarte(true);
 Promise.all([anschluss(),KERN.glaDaten({figur:[pid]})]).then(function(r){var x=r[1]&&r[1][0];if(!x)throw new Error('gone');
  return r[0].behandle({gs:[x.g],tier:tier},'',V).then(function(B){setTimeout(function(){if(MED.warte){MED.warte=0;if(window.AT3SPIEL.angetippt==='medicus')medicusKarte(true)}},5000);KERN.befehl('glaBehandle',{pid:pid,gv:x.gv,tier:tier,kosten:B.kosten,g:B.g,hp:B.hp,ruht:B.ruht})})})
  .catch(function(err){console.warn('Medicus:',err);MED.warte=0;$('weltInfo').textContent=t('med.fehler');if(window.AT3SPIEL.angetippt==='medicus')medicusKarte(true)})}
function viceAuf(){skript('vicezelt-ui.js','AT3VICE').then(function(){window.AT3VICE.oeffnen({waren:function(){return WAREN},glad:function(){return GLAD},befehl:function(a,w){KERN.befehl(a,w)}})},function(x){console.warn('vicezelt-ui.js:',x)})}      // N15e4c
function festKarte(e){if(!/[?&](n15e4c|n15e3b?)=0/.test(location.search)&&e.info&&e.info.kb&&e.info.id==='vice-tent'&&!e.info.haus&&e.info.baustelle==null){viceAuf();return true}      // N15e4c: Vice Tent → eigenes Fenster
 if(e.info&&e.info.kb&&!e.info.haus&&e.info.baustelle==null&&window.AT3LUDUSB&&AT3LUDUSB.karte(e.info,{el:$('karte'),esc:esc,glad:GLAD,name:OBJTXT[e.art+'.name']?OBJTXT[e.art+'.name'].replace(/ [ENW]$/,''):e.info.id,medicus:function(){medicusKarte()},markt:function(i){MK.rev=null;MK.i=i;marktKarte()}})){window.AT3SPIEL.angetippt='ludusbau';return true}      // B4: Training Yard, Infirmary, Armoury, Cells
if(e.art==='apotheker-figur'&&window.AT3APOUI){window.AT3APOUI.oeffnen(true);return true}      // N15f: Apotheker antippen → Rezepturfenster
if(!/[?&]n15e3b?=0/.test(location.search)&&e.info&&e.info.kb&&e.info.id==='apothecary-stall'&&!e.info.haus&&e.info.baustelle==null&&window.AT3APOUI){window.AT3APOUI.oeffnen(true);return true}      // N15e3b: Apotheke im Park → Rezepturfenster
if(budenKarte(e))return true;      // B8: Bude des Parks
if(!N12K3C_AUS&&e.info&&e.info.kb&&(e.info.id==='menagerie'||e.info.id==='beastrium')&&!e.info.haus){objektKarte(e.art);return true}      // N12k3c2: Tierschau des Parks (auch First Person)
if(e.info&&e.info.lp){objektKarte(e.art);return true}if(!N12K4C_AUS&&e.info&&e.info.kb&&(e.info.id==='arena-bath'||e.info.id==='massage')&&!e.info.haus){objektKarte(e.art);return true}if(!N12K6_AUS&&e.info&&e.info.kb&&e.info.id==='slave-market'&&!e.info.haus){marktKarte();return true}if(!N12I2_AUS&&e.info&&e.info.kb&&e.info.id==='park-theatre'&&!e.info.haus){objektKarte(e.art);return true}if(!N12K2C_AUS&&e.info&&e.info.kb&&e.info.id==='racetrack'&&!e.info.haus){objektKarte(e.art);return true}if(!N12K1C_AUS&&e.info&&e.info.kb&&e.info.id==='fighting-pit'&&!e.info.haus){objektKarte(e.art);return true}if(!N12K5C_AUS&&e.info&&e.info.kb&&e.info.id==='hall-of-dead'&&!e.info.haus){objektKarte(e.art);return true}      // N12k5c      // N12k2c1, N12k1c      // N12i2a: Theater des Parks → Objektkarte mit Show      // N12k6: Sklavenmarkt des Parks = Marktfenster aus G9c1 · N12k4c1: Bad und Massage mit eigener Objektkarte
if(e.info&&e.info.lup){lupKarte();return true}      // N10e2b      // N12e0a: Bild im Lasttest-Park → Objektkarte
 if(e.art==='drafting-shed'&&!PT_O&&LB4&&!hatPark()){huetteKarte();return true}      // NK8: Bauhütte ohne Park
 if(e.art==='kennels'){zwingerKarte();return true}      // NK8: vor der Frage nach e.anl, der Zwinger ist auch eine große Anlage (sonst ging die Arena-Karte auf)
 if(PT_ARTEN[e.art]){ptOeffnen();return true}if(e.art==='markt-stand'){marktKarte();return true}if(e.art==='arena-sand'||e.anl||e.art==='arena-eingang'||e.art==='arena-ausgang'||e.art==='schild-closed'){arenaKarte();return true}if(e.art==='medicus'){medicusKarte();return true}if(e.art==='leiche'&&e.info){leicheKarte(e.info);return true}return false}      // K0: Karte und First Person
function leicheKarte(l){var e=$('karte');window.AT3SPIEL.angetippt='leiche';
 e.innerHTML='<b>'+esc(t('leiche.titel',{n:l.name}))+'</b>'+(l.her?'<br><span class="leise">'+esc(t('leiche.her',{o:l.her}))+'</span>':'')+(l.ursache?'<br>'+esc(t('leiche.ursache',{u:urs(l.ursache)})):'')+'<br><span class="leise">'+esc(t('leiche.info'))+'</span>';
 sprich(t('leiche.titel',{n:l.name}))}
// ── G9c2 Kandidatenkarte wie in 1.0 (Thomas 17.11.2026): Reiter I–V, Porträt aus 1.0, vor dem Kauf verdeckt (Kampfwert, Talent, Klassen, Eigenschaften „?“),
// nach dem Kauf Aufdeckkarte mit Kampfwert, Talentstufe, Klassen, Eigenschaften, Plus/Minus und Seltenheit (Fortuna); dazu die Händlersprüche aus 1.0, englisch.
// Rechnen im Kampfkern (KA.karten: barracks info/analysis, buy-odds, Porträt auf OffscreenCanvas), volle Daten nur auf Nachfrage vom Weltkern (glaDaten).
// Texte: sprache/handel-en.json, erst beim ersten Öffnen geladen. Einmal je Spieltag gerechnet und gemerkt; Hauptkern zeichnet nur die fertigen Bilder.
var HANDEL=null, HANDEL_L=null, MK={i:-1,tag:-1,karten:null,bilder:null,laedt:'',kauf:null,rev:null,quote:''};
var ROLLE_ICON={Soldat:'🛡',Assassine:'🗡',Fernkämpfer:'🏹'};
function handel(){if(HANDEL)return Promise.resolve(HANDEL);if(!HANDEL_L)HANDEL_L=holeJson('sprache/handel-en.json').then(function(d){HANDEL=d;return d},function(e){HANDEL_L=null;throw e});return HANDEL_L}
function hw(w){return (HANDEL&&HANDEL.woerter[w])||w}
function hm(k,w){var s=HANDEL.muster[k];for(var n in w)s=s.replace('{'+n+'}',w[n]);return s}
function analyseText(x){var s=x.text,r;if(HANDEL.woerter[s])return HANDEL.woerter[s];
 if((r=/^(.+) · (Kraft|Beweglichkeit)$/.exec(s)))return hm('teil',{t:hw(r[1]),w:hw(r[2])});
 if((r=/^(enormes|gutes) (.+)-Potenzial$/.exec(s)))return hm(r[1]==='enormes'?'potenzial2':'potenzial1',{w:hw(r[2])});
 if((r=/^(außergewöhnliche|starke|sehr schlechte|schlechte) (.+)-Eignung$/.exec(s)))return hm({'außergewöhnliche':'eignung2','starke':'eignung1','sehr schlechte':'eignung-2','schlechte':'eignung-1'}[r[1]],{k:hw(r[2])});
 return s}
var hashId=function(id){var n=7,s=String(id);for(var i=0;i<s.length;i++)n=(n*31+s.charCodeAt(i))>>>0;return n};
var ziehT={};function zieh(k){var L=HANDEL.haendler[k],b=ziehT[k];if(!b||!b.length){b=ziehT[k]=L.map(function(_,i){return i}).sort(function(){return Math.random()-.5})}return L[b.pop()]}
// Wie trader.js claims(g)[0]: was der Händler über genau diesen Kandidaten behauptet (fest je Person; „schwächster“ zählt unter den noch Verfügbaren)
function anpreisen(k){var H=HANDEL.haendler,h=hashId(k.id),out=[],sp=[],pu=function(L){if(L)sp.push.apply(sp,L)};
 if(k.stufe>=8)out=H.jewel.slice();else if(k.stufe>=6)out=H.gem.slice();
 k.tief.forEach(function(s){pu(H.low[s])});var bmi=k.gewicht/Math.pow(k.groesse/100,2);if(bmi<21.5)pu(H.thin);if(bmi>26.5)pu(H.fat);if(k.groesse<170)pu(H.small);if(k.groesse>191)pu(H.tall);if(k.alter>=32)pu(H.old);if(k.alter<=19)pu(H.young);
 k.traits.forEach(function(x){pu(H.trait[x])});
 var r=(MK.karten||[]).filter(function(x,i){return x&&GLAD&&GLAD.lot&&GLAD.lot[i]}).map(function(x){return x.kw}).sort(function(a,b){return a-b});if(r.length>1&&k.kw<=r[0])pu(H.weak);
 var spec=H.special[k.wuchs]||[];if(spec.length)out.unshift(spec[h%spec.length]);
 if(sp.length)out.push(sp[h%sp.length]);if(!out.length)out.push(H.pitch[h%H.pitch.length]);return out[0]}
function sterne(n){var v=Math.round(n/2);return '★★★★★'.slice(0,v)+'☆☆☆☆☆'.slice(0,5-v)}
function oddsText(o){var O=HANDEL.odds,n=1/o.atLeast,f=function(v,d){return v.toLocaleString('en-US',{minimumFractionDigits:d||0,maximumFractionDigits:d||0})},r=function(v){var e=Math.pow(10,Math.floor(Math.log10(v))-1);return Math.round(v/e)*e};
 var ein=n<1.05?O.jeder:n<10?O.von.replace('{n}',f(n,1)):n<1000?O.von.replace('{n}',f(Math.round(n))):n<1e6?O.von.replace('{n}',f(r(n))):n<1e9?O.mio.replace('{n}',f(r(n)/1e6,1).replace(/\.0$/,'')):O.mrd.replace('{n}',f(r(n)/1e9,1).replace(/\.0$/,''));
 var p=o.better*100,pc=p>=99.5?O.fast100:p>=10?f(Math.round(p)):p>=1?f(p,1):p>=.01?f(p,2):O.unter;
 var b=n<1.25?0:n<2?1:n<5?2:n<20?3:n<100?4:n<1000?5:n<10000?6:7;return {band:b,name:O.namen[b],ein:ein,besser:pc}}
function kopfHtml(k,c,offen){var K=HANDEL.karte,ber=c?herkunftText(c):'',ba=k.wuchs&&HANDEL.badge[k.wuchs];
 return '<div class="mk-kopf"><canvas '+(GS4?'class="mk-bild mk-nah" width="240" height="208"':'class="mk-bild" width="80" height="100"')+' data-bild="'+MK.zeige+'"></canvas><div><b class="mk-name">'+esc(k.name)+'</b><br><span class="leise">'+esc(K.jahre.replace('{a}',k.alter))+' · '+k.groesse+' cm · '+k.gewicht+' kg</span>'+
  (ba?'<br><span class="mk-badge">'+esc(ba)+'</span>':'')+(ber?'<br><span class="leise">'+esc(ber)+'</span>':'')+
  '<br>'+esc(K.kw)+' <b>'+(offen?k.kw:'?')+'</b><br><span class="mk-sterne">'+(offen?sterne(k.stufe):'?????')+'</span> <b>'+(offen?esc(hw(k.stufeName).toUpperCase()):'???')+'</b> · '+esc(K.talent)+' '+(offen?k.talent:'?')+'</div></div>'+
  '<div class="mk-klassen">'+k.klassen.map(function(x){return '<div class="mk-klasse'+(offen&&k.best===x.rolle?' best':'')+'"><span>'+(ROLLE_ICON[x.rolle]||'')+' '+esc(hw(x.rolle).toUpperCase())+'</span><span>'+(offen?x.ist+' → <b>'+x.pot+'</b>':'? → <b>?</b>')+'</span><small>'+(offen?esc(hw(x.waffe))+' ★'+x.wpot:esc(K.waffe)+' ? ★?')+'</small></div>'}).join('')+'</div>'}
// ── GS4 Echte Gesichter (gesicht.js, nahaufnahme.js): Einzelkarte = lebendes Gesicht. unb = ungeprüft (Gesten verraten dann nichts). Notausschalter ?gs4=0 (Minibild wie vorher). ──
// GS5 (kulisse.js): ku = wo er gerade ist: 'gladiator' (Ludus, Tagesplan; wo() = Ort der offenen Ansicht), 'park' (Karte) oder fester Ort ('markt', 'untersuchung'). ?gs5=0: Arenamauer
var GS4=!/[?&]gs[34]=0(?![0-9])/.test(location.search), GS5=GS4&&!/[?&]gs5=0(?![0-9])/.test(location.search);
function kulisse(ku,id,wo){if(!GS5||!ku)return Promise.resolve(null);return skript('kulisse.js','AT3KULISSE').then(function(){var K=window.AT3KULISSE;return ku==='gladiator'?K.gladiator(id,wo):ku==='park'?K.park(id):K.fest(ku)}).catch(function(x){console.warn('GS5:',x);return null})}
function gesicht(cv,g,unb,ku,id,wo){if(!GS4||!cv||!g)return false;
 nahO('',null,{}).nah().then(function(N){return Promise.all([N.gesten(),kulisse(ku,id,wo)]).then(function(R){var G=R[0];if(!G||!cv.isConnected||N.umzug(cv,g.id,R[1]))return;var k=G.knapp(g);
  N.zeige({cv:cv,g:k,ku:R[1],p:{zug:hashId(g.id)%16},wesen:G.wesen(g,null,unb),frei:true,bild:function(w){return anschluss().then(function(KA){return KA.nahbild(w,'',V)})},fehler:function(x){console.warn('GS4:',x)}})})}).catch(function(x){console.warn('GS4:',x)});return true}
// Gladiatorkarte im Ludus (oben und Kaserne): bekommt ein Gesicht, die Karte selbst schreibt ludus/leute.js bzw. kaserne.js
window.addEventListener('ludus4:gladiator',function(ev){var d=ev.detail||{},e=d.karte,p=GLAD&&GLAD.per&&GLAD.per[d.id];if(!GS4||!e||!p||!KERN||!KERN.glaDaten||e.querySelector('.gs4g'))return;
 var f=document.createElement('div');f.className='gs4g';f.innerHTML='<canvas class="mk-bild mk-nah" width="240" height="208" aria-hidden="true"></canvas>';e.insertBefore(f,e.firstChild);
 KERN.glaDaten({person:d.id}).then(function(r){if(!f.isConnected)return;if(r&&r.g)gesicht(f.firstChild,r.g,!!p.u,'gladiator',d.id,d.wo);else f.remove()})});
function zeichneBild(e){if(GS4){[].forEach.call(e.querySelectorAll('canvas[data-bild]'),function(c){gesicht(c,MK.rev?MK.rev.g:MK.gs&&MK.gs[+c.dataset.bild],MK.rev?!!MK.rev.zu:true,'markt')});return}
 [].forEach.call(e.querySelectorAll('canvas[data-bild]'),function(c){var b=MK.bilder&&MK.bilder[+c.dataset.bild];var x=c.getContext('2d');x.fillStyle='#202d2f';x.fillRect(0,0,80,100);if(b)x.drawImage(b,0,0)})}
// Karten des heutigen Angebots holen (einmal je Spieltag): volle 1.0-Daten vom Weltkern, Karten und Porträts aus dem Kampfkern
function kartenHolen(){var G2=GLAD;if(!G2||!G2.lot||!G2.lot.length)return;var key=G2.tag+':'+G2.heute;if(MK.tag===key&&(MK.karten||MK.laedt))return;MK.tag=key;MK.karten=null;MK.bilder=null;MK.laedt=key;
 Promise.all([handel(),Promise.all(G2.lot.map(function(c,i){return KERN.glaDaten({i:i})}))]).then(function(r){var gs=r[1].map(function(d){return d&&d.g||null});if(MK.laedt===key)MK.gs=gs;
  return anschluss().then(function(KA){return KA.karten({lot:gs,ohneBild:GS4},'',V)})}).then(function(e){if(MK.laedt!==key)return;MK.laedt='';MK.karten=e.karten;MK.bilder=e.bilder;if(window.AT3SPIEL.angetippt==='markt')marktKarte(true,true)},
  function(e){if(MK.laedt===key){MK.laedt='';MK.tag=-1}console.warn('Kandidatenkarte:',e)})}
function aufdecken(m){var k=MK.kauf&&MK.karten&&MK.karten[MK.kauf.i];sprich(HANDEL?zieh('sold'):'');if(!k||!HANDEL){MK.kauf=null;return}
 var L=HANDEL.haendler.reveal[k.stufe]||HANDEL.haendler.reveal[5],z=L[Math.floor(Math.random()*L.length)].split('{N}').join(k.name.split(' ')[0]),o=k.odds?oddsText(k.odds):null;
 var zu=!!(m&&GLAD&&GLAD.per&&GLAD.per[m.id]&&GLAD.per[m.id].u);if(zu){z=zieh('sold');o=null}      // KH2: erst das Assessment Center deckt auf, auch die Seltenheit
 MK.rev={zu:zu,g:MK.gs&&MK.gs[MK.kauf.i],i:MK.kauf.i,k:k,c:MK.kauf.c,quote:z,o:o,fort:o?HANDEL.odds.human[o.band][Math.floor(Math.random()*HANDEL.odds.human[o.band].length)]:''};MK.kauf=null;sprich(z)}
function marktKarte(still,neuBild){var G2=GLAD,e=$('karte'),info=OBJTXT['markt-stand.info']||'';window.AT3SPIEL.angetippt='markt';if(!G2){e.textContent=t('markt.zu');return}
 kartenHolen();if(!HANDEL){if(!still)handel().then(function(){if(window.AT3SPIEL.angetippt==='markt')marktKarte(true)},function(){});}
 var K=HANDEL&&HANDEL.karte,H=HANDEL&&HANDEL.haendler,rv=MK.rev,h,lot=G2.lot||[],n=lot.filter(Boolean).length;
 if(rv&&K){if(still&&!neuBild&&e.querySelector('.mk-rev'))return;MK.zeige=rv.i;var k=rv.k;
  h='<div class="mk-karte mk-rev"><b>'+esc(K.gekauft.replace('{n}',k.name.toUpperCase()))+'</b><p class="mk-quote"><b>'+esc(H.name)+':</b> “'+esc(rv.quote)+'”</p>'+
   (rv.o?'<div class="mk-odds mk-b'+rv.o.band+'"><b>'+esc(HANDEL.odds.kopf.replace('{name}',rv.o.name).replace('{t}',k.talent).replace('{n}',rv.o.ein))+'</b><br><span class="leise">'+esc(HANDEL.odds.besser.replace('{p}',rv.o.besser))+'</span><br><i>'+esc(HANDEL.odds.fortuna)+': “'+esc(rv.fort)+'”</i></div>':'')+
   (rv.zu?kopfHtml(k,rv.c,false)+'<p class="mk-traits"><span>'+esc(K.eigenschaften)+': ?</span></p><p class="leise">'+esc(K.geprueft)+'</p>':kopfHtml(k,rv.c,true)+'<p class="mk-traits">'+([].concat(k.traits.map(function(x){return '<span>'+esc(hw(x))+'</span>'}),k.plus.map(function(x){return '<span class="gut">＋ '+esc(analyseText(x))+'</span>'}),k.minus.map(function(x){return '<span class="schlecht">− '+esc(analyseText(x))+'</span>'})).join('')||'<span>'+esc(K.nichts)+'</span>')+'</p>')+
   '<button class="knopf klein" data-weiter="1">'+esc(K.weiter)+'</button></div>';
  e.innerHTML=h;zeichneBild(e);e.querySelector('[data-weiter]').onclick=function(){MK.rev=null;MK.quote=n?'':zieh('empty');if(MK.quote)sprich(MK.quote);marktKarte(true,true)};return}
 h='<b>'+esc(t('markt.titel'))+'</b> <span class="leise">'+esc(t('markt.kopf',{p:G2.preis,g:G2.gold,tag:G2.heute+1}))+'</span>'+(info&&!still?'<br><span class="leise">'+esc(info)+'</span>':'');
 if(!n){e.innerHTML=h+(MK.quote&&H?'<p class="mk-quote"><b>'+esc(H.name)+':</b> “'+esc(MK.quote)+'”</p>':'')+'<p class="leise">'+esc(t(lot.length?'markt.leer':'markt.unterwegs'))+'</p>';if(!still)sprich(t('markt.titel')+'. '+t('markt.unterwegs'));return}
 if(MK.i<0||!lot[MK.i])MK.i=lot.findIndex(Boolean);var i=MK.i,c=lot[i],k=MK.karten&&MK.karten[i];
 if(!k||!K){e.innerHTML=h+'<p class="leise">'+esc(K?K.laedt:'…')+'</p>';return}
 if(still&&!neuBild&&e.dataset.mk===G2.tag+':'+i+':'+n+':'+G2.gold+':'+MK.quote)return;e.dataset.mk=G2.tag+':'+i+':'+n+':'+G2.gold+':'+MK.quote;MK.zeige=i;
 var spruch=MK.quote||anpreisen(k);
 h+='<div class="mk-karte"><b class="leise">'+esc(K.kopf.replace('{n}',n).replace('{m}',lot.length))+'</b><p class="mk-quote"><b>'+esc(H.name)+':</b> “'+esc(spruch)+'”</p>'+
  '<div class="mk-reiter">'+lot.map(function(x,j){var r=['I','II','III','IV','V','VI','VII','VIII'][j]||String(j+1);return x?'<button class="knopf klein" data-zeig="'+j+'" aria-pressed="'+(j===i)+'">'+r+'</button>':'<span class="mk-weg" title="'+esc(K.verkauft)+'">'+r+'</span>'}).join('')+'</div>'+
  kopfHtml(k,c,false)+'<p class="mk-traits"><span>'+esc(K.eigenschaften)+': ?</span></p><p class="leise">'+esc(K.verdeckt)+'</p>'+
  '<div class="mk-kauf"><span class="leise">'+esc(K.preis.replace('{p}',G2.preis).replace('{g}',G2.gold))+'</span><button class="knopf klein" data-kauf="'+i+'"'+(G2.gold<G2.preis?' disabled':'')+'>'+esc(K.kaufen.replace('{p}',G2.preis))+'</button></div></div>';
 e.innerHTML=h;zeichneBild(e);
 [].forEach.call(e.querySelectorAll('[data-zeig]'),function(b){b.onclick=function(){MK.i=+b.dataset.zeig;MK.quote='';marktKarte(true,true);var k2=MK.karten&&MK.karten[MK.i];if(k2)sprich(anpreisen(k2))}});
 [].forEach.call(e.querySelectorAll('[data-kauf]'),function(b){b.onclick=function(){b.disabled=true;MK.quote='';MK.kauf={i:+b.dataset.kauf,c:lot[+b.dataset.kauf]};KERN.befehl('glaKauf',{i:+b.dataset.kauf,tag:G2.tag})}});
 if(!still)sprich(t('markt.titel')+'. '+spruch)}
// G8: mit &ketten zusätzlich Küche und Jägerhütte und die ersten Ketten (Befehl ketten), damit Holz, Wasser, Rehe und Mahlzeiten zu sehen sind.
// Warenprobe (nur mit ?nosave&warenprobe): schaltet die Wirtschaft ein, sucht nahe beim Kartenort Platz, baut ein Lager (ohne Material), danach eine Werkstatt und
// ein zweites Lager (mit Material aus dem Startvorrat), Tore und einen Kiesweg dazwischen; Arbeiter tragen und bauen, die Karren gleichen aus. Tempo 3×.
function warenprobe(){var k=KARTE.kam();if(!k)return;var P=window.AT3SPIEL.warenprobe={fertig:false,stufe:0},L=[],r,gx,gy,i=0;
 for(r=0;r<14;r++)for(gy=-r;gy<=r;gy++)for(gx=-r;gx<=r;gx++)if(Math.max(Math.abs(gx),Math.abs(gy))===r)L.push([Math.floor(k[0])+gx*3,Math.floor(k[1])+gy*3]);
 $('weltInfo').textContent=t('probe.warenSucht');
 (function suche(){if(i>=L.length){$('weltInfo').textContent=t('probe.warenKeinPlatz');P.fertig=true;P.fehler='kein_platz';return}var q=L[i++],x=q[0],y=q[1];
  var T=[{art:'lager',x:x,y:y,w:3,h:3},{art:'werkstatt',x:x+5,y:y,w:4,h:3},{art:'lager',x:x+11,y:y,w:3,h:3},{art:'kiesweg',x:x+1,y:y+3,w:12,h:2}];
  var KT=/[?&]ketten\b/.test(location.search);if(KT)T.push({art:'kueche',x:x,y:y+6,w:3,h:3},{art:'jagdhuette',x:x+5,y:y+6,w:3,h:3});
  Promise.all(T.map(function(w){return KERN.bauPruefen(w)})).then(function(E){if(!E.every(function(e){return e&&e.ok}))return suche();
   P.plan={x:x,y:y};KERN.befehl('wirtschaft',{x:x-1,y:y+4});if(!/[?&]n12b=0/.test(location.search))KERN.befehl('einkauf',{an:1});if(GES_AN)KERN.befehl('gestAn',{an:1});if(/[?&]markt\b/.test(location.search))KERN.befehl('gladiatoren',{an:1});KERN.befehl('tempo',3);KERN.befehl('bauBoden',T[0]);KARTE.geh(x+7,y+2,0);P.stufe=1;$('weltInfo').textContent=t('probe.waren1');
   var w=setInterval(function(){if(P.stufe===1&&WAREN&&WAREN.start){P.stufe=2;KERN.befehl('bauBoden',T[1]);KERN.befehl('bauBoden',T[2]);$('weltInfo').textContent=t('probe.waren2')}
    else if(P.stufe===2&&WAREN&&WAREN.lager.length>=2&&KERN.zustand.baustellen===0){P.stufe=3;clearInterval(w);KERN.befehl('bauTuer',{x:x+1,y:y+2,seite:2,typ:'tor'});KERN.befehl('bauTuer',{x:x+12,y:y+2,seite:2,typ:'tor'});KERN.befehl('bauWeg',T[3]);
     if(KT){KERN.befehl('ketten',{an:1});KERN.befehl('bauBoden',T[4]);KERN.befehl('bauBoden',T[5])}
     P.fertig=true;$('weltInfo').textContent=t('probe.waren3')}},500)})})()}
function bauAnschliessen(){var k=$('bauKnopf');k.disabled=LB4;k.hidden=LB4;k.style.display=LB4?'none':'';k.textContent=t('bau.knopf');
 var G={},h='<div class="bauGruppen">';Object.keys(BAUWZ).forEach(function(id){var w=BAUWZ[id];(G[w.gr]=G[w.gr]||[]).push(id)});
 ['haus','weg','attraktion','land','werkzeug'].forEach(function(g){if(!G[g])return;h+='<div class="bauGruppe"><b>'+esc(t('bau.gruppe.'+g))+'</b><div>'+G[g].map(function(id){var w=BAUWZ[id];
   return '<button class="knopf klein" data-bau="'+id+'" aria-pressed="false"><i>'+w.bild+'</i> '+esc(t('bau.art.'+id))+(w.preis?' <small>'+w.preis+' G</small>':'')+'</button>'}).join('')+'</div></div>'});
 if(WKL_AN)h+='<div id="wegKl" class="bauGruppe" hidden style="display:none"><b>'+esc(t('wkl.titel'))+'</b><div>'+['','hauptrundweg','nebenweg','dienstweg'].map(function(k){return '<button class="knopf klein" data-wkl="'+k+'" aria-pressed="false">'+esc(t('wkl.'+(k||'auto')))+'</button>'}).join('')+'<button class="knopf klein" id="wklPruef">'+esc(t('wkl.pruefen'))+'</button></div></div>';
 h+='<button class="knopf klein weg bauFertig" id="bauZu">'+esc(t('bau.zu'))+'</button></div><div id="gelWz"></div>';$('bauWerkzeuge').innerHTML=h;
 [].forEach.call(document.querySelectorAll('#bauLeiste [data-bau]'),function(b){b.onclick=function(){bauWahl(BAUW===b.dataset.bau?null:b.dataset.bau)}});
 [].forEach.call(document.querySelectorAll('#bauLeiste [data-wkl]'),function(b){b.onclick=function(){WKL=b.dataset.wkl;wklZeigen();$('bauInfo').textContent=t('wkl.hilfe.'+(WKL||'auto'))}});if($('wklPruef'))$('wklPruef').onclick=pfadsinnZeigen;
 k.onclick=function(){bauOffen(!!$('bauLeiste').hidden)};$('bauZu').onclick=function(){bauOffen(false)};
 addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('bauLeiste').hidden){if(BAUW)bauWahl(null);else bauOffen(false)}});   // wie 2.0
 KARTE.werkzeug({gel:function(e){if(TERR&&BAUW==='terrain')TERR.gel(e)},aktiv:function(){return !!BAUW&&!fpAn},form:function(){return BAUW?BAUWZ[BAUW].form:'rechteck'},zieht:bauZieht,fertig:bauFertig,weg:function(){KARTE.rahmen(null);bauHilfe()}})}
function bauOffen(an){if(an&&LB4)return;$('bauLeiste').hidden=!an;$('bauKnopf').setAttribute('aria-pressed',an?'true':'false');if(!an)bauWahl(null);else{bauWahl(null);bauGoldZeigen();try{$('bauLeiste').scrollIntoView({block:'nearest'})}catch(x){}}}
// SB21: Solange Move gewählt ist, darf die Seite nicht kürzer werden (sonst zieht der Browser die Scrollstelle nach und die Karte springt am Handy zwischen Aufheben und Absetzen,
// der Tipp landet neben dem grünen Geist). Mindesthöhe von body wächst nur mit, beim Verlassen von Move wieder frei. Notausschalter ?sb21=0.
var SB21_AUS=/[?&]sb21=0/.test(location.search),SB21_RO=null;
function sb21Halten(an){if(SB21_AUS)return;var b=document.body;if(!an){if(SB21_RO){SB21_RO.disconnect();SB21_RO=null}b.style.minHeight='';window.AT3SPIEL.sb21=0;return}
 var h=function(){var n=Math.max(b.scrollHeight,parseFloat(b.style.minHeight)||0);b.style.minHeight=n+'px';window.AT3SPIEL.sb21=n};h();
 if(!SB21_RO&&window.ResizeObserver){SB21_RO=new ResizeObserver(h);SB21_RO.observe(document.querySelector('main')||b)}}
function bauWahl(a){VZ=null;sb21Halten(a==='versetzen');if(TERR&&a!=='terrain'){TERR.aus();TERR=null;window.AT3SPIEL.terrain=null}if(BRW&&a!=='bruecke'){BRW.aus();BRW=null;window.AT3SPIEL.bruecke=null}if(KARTE&&KARTE.gelRahmen)KARTE.gelRahmen(null);BAUW=a;pfadA=null;if(KARTE)KARTE.pfad(null);[].forEach.call(document.querySelectorAll('#bauLeiste [data-bau]'),function(b){b.setAttribute('aria-pressed',b.dataset.bau===a?'true':'false')});KARTE.rahmen(null);bauVor=null;bauHilfe();wklZeigen();einflussZeigen()}      // N17b
// N17b: Einflussbereich beim Bauen (einflussbau.js im Weltkern): Rand auf der Karte, solange ein Bauwerkzeug gewählt ist; alle 2 s nachgefragt, Linien kommen nur bei Änderung. Notausschalter ?n17b=0.
var EIN_V=null,EIN_T=0,EIN_AUS=/[?&]n17b=0/.test(location.search);
function einflussZeigen(){clearTimeout(EIN_T);EIN_T=0;if(EIN_AUS||!KARTE||!KARTE.einflussRand)return;if(!BAUW||!KERN||!KERN.einflussRand){KARTE.einflussRand(null);EIN_V=null;return}
 KERN.einflussRand(EIN_V).then(function(m){if(!BAUW){KARTE.einflussRand(null);EIN_V=null;return}if(!m)return;if(!m.gleich){if(m.aus){KARTE.einflussRand(null);EIN_V=null}else{KARTE.einflussRand(m);EIN_V=m.v}}if(!EIN_T)EIN_T=setTimeout(einflussZeigen,2000)})}
function bauHilfe(){var AA=GLAD&&GLAD.arena&&GLAD.arena.anlage,tm=AA&&AA.m&&(BAUW==='eingang'||BAUW==='ausgang')?'.tor':'';$('bauInfo').textContent=t(BAUW?'bau.hilfe.'+BAUW+tm:'bau.wahl');/* N12cb: Häuschen an der Straße */if(BAUW==='terrain'&&!TERR)terrainAn();if(BAUW==='bruecke'&&!BRW)bruAn()}
// N11b3b: Brückenwerkzeug erst beim ersten Wählen laden; Knöpfe (Holz/Stein, Richtung, hoch/eben/runter, ✓, ↶) unter der Bauleiste
function bruAn(){if(bruLaedt)return;bruLaedt=skript('bruwz.js','AT3BRUWZ').then(function(){bruLaedt=null;if(BAUW!=='bruecke'||BRW)return;
  BRW=window.AT3BRUWZ.neu({kern:KERN,karte:KARTE,t:t,info:function(s){$('bauInfo').textContent=s}});BRW.leiste($('gelWz'));window.AT3SPIEL.bruecke=BRW},
 function(e){bruLaedt=null;$('bauInfo').textContent=t('bru.aus')+' ('+e.message+')'})}
// N11a2: Geländewerkzeug erst beim ersten Wählen laden; Knöpfe (− n × n +, ▲, ▼, Smooth) unter der Bauleiste
function terrainAn(){if(terrLaedt)return;terrLaedt=skript('terrainwz.js','AT3TERRAIN').then(function(){terrLaedt=null;if(BAUW!=='terrain'||TERR)return;
  TERR=window.AT3TERRAIN.neu({kern:KERN,karte:KARTE,t:t,info:function(s){$('bauInfo').textContent=s},gold:function(){return bauStand.gold}});TERR.leiste($('gelWz'));window.AT3SPIEL.terrain=TERR},
 function(e){terrLaedt=null;$('bauInfo').textContent=t('gel.aus')+' ('+e.message+')'})}
function bauGoldZeigen(){$('bauGold').textContent=bauStand.gold==null?'':t('bau.gold',{g:bauStand.gold.toLocaleString('en'),s:bauStand.s})}
function grundText(g){var k='bau.grund.'+g;return TXT[k]!=null?t(k):t('bau.grund.sonst',{g:g})}
// Vorschau beim Ziehen: Boden und Wände fragt der Weltkern (ändert nichts), immer nur eine Frage zugleich; Abriss und Dach brauchen keine Frage
function bauZieht(R){bauVor=R;if(R.n!=null){if(R.n>MAXL){KARTE.rahmen(R,false);$('bauInfo').textContent=t('bau.zuLang',{n:MAXL});return}}
 else if(R.w*R.h>MAXA){KARTE.rahmen(R,false);$('bauInfo').textContent=t('bau.zuGross',{n:MAXA});return}
 if(BAUW==='abriss'){KARTE.rahmen(R,null);$('bauInfo').textContent=t('bau.vorschauAb',{n:R.w,m:R.h});return}
 if(BAUW==='rueckgabe'){KARTE.rahmen(R,null);$('bauInfo').textContent=t('ges.vorschauFrei',{n:R.w,m:R.h});return}      // N12ga
 if(BAUW==='dach'){KARTE.rahmen(R,null);$('bauInfo').textContent=t('bau.vorschauDach',{n:R.w,m:R.h});return}
 KARTE.rahmen(R,null);if(!bauVorLaeuft)bauFrage()}
function bauFrage(){var R=bauVor,W=BAUW;if(!R||!W||(W!=='wand'&&!ART_NR[W]&&!WEG_NR[W]))return;var lin=R.n!=null;if(lin!==(W==='wand'))return;bauVorLaeuft=true;
 KERN.bauPruefen(lin?{r:R.r,x:R.x,y:R.y,n:R.n,an:2}:wklMit(W,{art:W,x:R.x,y:R.y,w:R.w,h:R.h})).then(function(p){bauVorLaeuft=false;if(!p||bauVor!==R||BAUW!==W){if(bauVor&&bauVor!==R)bauFrage();return}
  KARTE.rahmen(R,!!p.ok,p.x,p.y);
  $('bauInfo').textContent=!p.ok?grundText(p.grund):lin?(p.an?t('bau.vorschauWand',{n:p.waende,g:p.kosten}):t('bau.vorschauWandAb',{n:p.waende})):(p.eben?t('bau.vorschauEben',{n:p.felder,g:p.kosten,e:p.eben}):p.rampe?t('bau.vorschauRampe',{n:p.felder,g:p.kosten,e:p.rampe}):p.umklassen&&!p.felder?t('wkl.vorschauUm',{n:p.umklassen}):t('bau.vorschau',{n:p.felder,g:p.kosten})+(p.umklassen?' '+t('wkl.vorschauUm',{n:p.umklassen}):''))})}   // N12c2b2: Klasse umstellen   // N11b1: Anteil fürs Einebnen
function bauFertig(R){bauVor=null;var W=BAUW;if(!W)return;
 if(R.n!=null?R.n>MAXL:R.w*R.h>MAXA){KARTE.rahmen(null);$('bauInfo').textContent=R.n!=null?t('bau.zuLang',{n:MAXL}):t('bau.zuGross',{n:MAXA});return}
 var nr=W==='abriss'?KERN.befehl('bauEntfernen',{x:R.x,y:R.y,w:R.w,h:R.h}):W==='rueckgabe'?KERN.befehl('gestFrei',{x:R.x,y:R.y,w:R.w,h:R.h}):W==='dach'?KERN.befehl('bauDach',{x:R.x,y:R.y,w:R.w,h:R.h,zu:2}):
  W==='wand'?KERN.befehl('bauWaende',{r:R.r,x:R.x,y:R.y,n:R.n,an:2}):KERN.befehl(WEG_NR[W]?'bauWeg':'bauBoden',wklMit(W,{art:W,x:R.x,y:R.y,w:R.w,h:R.h}));
 bauNr[nr]=W;KARTE.rahmen(R,null);window.AT3SPIEL.bauBefehl=nr}
// G5c: Antippen mit Tür- oder Hüllen-Werkzeug (die Karte meldet das angetippte Feld mit dem vordersten Bauteil)
function bauTipp(f){var o=f&&f.obj,raum=(o&&o.raum)||(f&&f.bau&&f.bau.raum),nr;
 if(BAUW==='tuer'){if(!o||o.teil!=='wand'){$('bauInfo').textContent=t('bau.tippWand');return}nr=KERN.befehl('bauTuerWechsel',{x:o.x,y:o.y,seite:o.seite})}
 else{if(!raum){$('bauInfo').textContent=t('bau.tippHaus');return}nr=KERN.befehl('bauHuelle',{raum:raum})}
 bauNr[nr]=BAUW;window.AT3SPIEL.bauBefehl=nr}
 // G6b: Wegprobe (Entscheidung Thomas 16.11.2026): Start antippen, Ziel antippen, der Weltkern sucht (Helferkerne), die Karte zeigt die Linie. Ziel weiter als
// 2 Kartenstücke: naher Weg bis zur Netzstraße oder zum Fensterrand (gelb gestrichelt: Route über das Straßennetz von Ort zu Ort). Läuft mit der Uhr.
var pfadA=null, pfadNr={};
function pfadTipp(f){if(!f||f.x==null){$('bauInfo').textContent=t('weg.tippLand');return}
 if(!pfadA){pfadA=[f.x,f.y];KARTE.pfad({a:pfadA});$('bauInfo').textContent=t('weg.ziel');return}
 var p=BAUW==='pfadKarren'?1:0,nr=KERN.befehl('wegProbe',{p:p,x0:pfadA[0],y0:pfadA[1],x1:f.x,y1:f.y});pfadNr[nr]={a:pfadA,t:performance.now()};
 $('bauInfo').textContent=t(KERN.zustand.tempo?'weg.sucht':'weg.pause');pfadA=null;window.AT3SPIEL.wegBefehl=nr}
function beiWeg(d){(d.meld||[]).forEach(function(m){window.AT3SPIEL.wegLetzt=m;var w=pfadNr[m.id];if(!w)return;delete pfadNr[m.id];window.AT3SPIEL.wegMeld=m;
  KARTE.pfad({punkte:m.punkte,orte:m.orte,a:w.a,ok:m.code===0});var ms=(m.us/1000).toFixed(1);
  $('bauInfo').textContent=m.code!==0?(TXT['weg.grund.'+m.grund]!=null?t('weg.grund.'+m.grund):t('weg.grund.sonst',{g:m.grund}))+' '+t('weg.zeit',{ms:ms,k:m.knoten,h:m.helfer}):
   (m.modus?t(m.teil?'weg.okTeil':'weg.okFern',{n:m.felder,o:m.orte?m.orte.length/2:0}):t('weg.ok',{n:m.felder,s:(m.kosten/10000).toFixed(0)}))+' '+t('weg.zeit',{ms:ms,k:m.knoten,h:m.helfer})})}
function beiGel(d){if(KARTE&&KARTE.beiGel)KARTE.beiGel(d);if(TERR)TERR.beiGel(d);if(fpAn&&d.stuecke&&d.stuecke.length&&window.AT3FP)window.AT3FP.bauNeu()}   // N11a1: Gelände geändert → Karte (und First Person) neu
function beiBau(d){if(KARTE)KARTE.beiBau(d);if(ASV)ASV.meld(d.meld);      // N12gb
if(fpAn&&(d.stuecke&&d.stuecke.length||d.bru&&d.bru.length)&&window.AT3FP)window.AT3FP.bauNeu();bauStand.gold=d.gold;bauStand.s=d.baustellen;if(!$('bauLeiste').hidden)bauGoldZeigen();plZeigen();
 (d.meld||[]).forEach(function(m){var a=bauNr[m.nr];if(!a&&!(m.kbv&&kbvWartet))return;delete bauNr[m.nr];KARTE.rahmen(null);window.AT3SPIEL.bauMeld=m;
  $('bauInfo').textContent=a==='kbUmzug'||m.kbv?kbvMeld(m):!m.ok?(m.ges?attText(m.grund):grundText(m.grund)):a==='rueckgabe'?(m.felder?t('ges.okFrei',{n:m.felder})+(m.anl?' '+t('ges.anlFrei'):''):t('ges.okFrei0')):a==='abriss'?t('bau.okAb'):a==='dach'?t('bau.okDach',{n:m.felder||0}):a==='wand'?(m.kosten?t('bau.okWand',{n:m.waende,g:m.kosten}):t('bau.okWandAb',{n:m.waende})):
   a==='tuer'?t('bau.okTuer.'+(m.typ||'tuer')):WEG_NR[a]?(m.umklassen&&!m.felder?t('wkl.okUm',{n:m.umklassen}):m.rampe?t('bau.okWegRampe',{n:m.felder||0,g:m.kosten||0,e:m.rampe}):t('bau.okWeg',{n:m.felder||0,g:m.kosten||0})):a==='huelle'?(m.kosten?t('bau.okHuelle',{g:m.kosten}):t('bau.okHuelleLeer')):(m.eben?t('bau.okEben',{g:m.kosten||0,e:m.eben}):t('bau.ok',{g:(m.kosten||0)}))})}
// Gebäude angetippt: vorderstes Teil (Wand, Tür, Tor, Dach) oder Boden, dazu Art und Bauzustand; Dach auf/zu meldet die Karte
function bauFeld(f){var b=f.bau,o=f.obj,art=b&&b.art?t('bau.art.'+['','lager','werkstatt','unterkunft','kueche','jagdhuette'][b.art]):t('bau.ohneArt'),zu=t('bau.zustand.'+((o&&o.zustand)||b.zustand||3));
 var d=f.dachOffen===true?t('bau.dachOffen'):f.dachOffen===false&&KARTE.kamera().lod===0?t('bau.dachZu'):'';
 if(o&&o.id){objektKarte(o.id,o.ersatz)}else{window.AT3SPIEL.angetippt=null}
 $('weltInfo').textContent=t('bau.feld',{a:(o&&o.id?(OBJTXT[o.id+'.name']||o.id)+' · ':'')+art,z:zu,d:d})}
// ── Startplatz (G4c): Uhr anhalten, Wahl zeigen, dann Kamera hin, Platz merken, sofort speichern ──
var wahlLaeuft=false;
// LB5 Neues Spiel beginnt im fertigen Ludus (LUDUSBAU_FAHRPLAN.md, Thomas 15.12.2026): Während der Startplatz-Wahl ist das Spielfeld 4.0 ausgeblendet (es stand seit SF9 über der
// Weltkarte, die Karte zum Wählen lag darunter außer Sicht; ausgeblendet zeichnet es auch nichts). Nach „Start here“ erscheint es wieder, die Seite rollt hin, Blick auf den Hofplatz.
// Geladene Spielstände mit Kameraort: unverändert. Wie vorher: ?lb5=0, ?lb=0 oder ohne Spielfeld (?ludus4=0). Nur ein Schalter im Hauptkern, nichts je Bild.
var LB5=!/[?&](lb5?=0|ludus4=0)\b/.test(location.search),lb5Wahl=false;
function lb5Feld(an,hin){var e=$('ludus4');if(!LB5||!e)return;e.style.display=an?'':'none';if(!an||!hin)return;
 var f=function(){if(window.L4&&window.L4.fokus)window.L4.fokus('courtyard')};f();requestAnimationFrame(function(){requestAnimationFrame(f)});      // nach dem Einblenden hat die Leinwand erst im nächsten Bild wieder ihre Größe
 try{e.scrollIntoView({block:'start',behavior:'smooth'})}catch(x){e.scrollIntoView()}}
function startWaehlen(){if(wahlLaeuft)return;wahlLaeuft=true;lb5Wahl=true;lb5Feld(false);fpWahl=true;$('fpKnopf').disabled=true;var tempo=KERN.zustand.tempo;if(tempo)KERN.befehl('tempo',0);$('weltInfo').textContent=t('welt.wahl');
 (WAHL&&WAHL.start?Promise.resolve(WAHL.start):      // VB4: feste Karte, keine Wahl (spielstand.js)
 new Promise(function(ok,no){if(window.AT3STARTWAHL)return ok();var s=document.createElement('script');s.src='startwahl.js?v='+V;s.onload=ok;s.onerror=function(){no(new Error('startwahl.js'))};document.head.appendChild(s)})
 .then(function(){return window.AT3STARTWAHL.zeigen({t:t,karte:KARTE,name:WAHL&&WAHL.name})}))
 .then(function(p){fpWahl=false;lb5Wahl=false;$('fpKnopf').disabled=false;START=[p.x,p.y];SB8.neu=true;KERN.befehl('wirtschaft',{x:p.x,y:p.y});KERN.befehl('ketten',{an:1});KERN.befehl('gladiatoren',{an:1});if(!/[?&]n12b=0/.test(location.search))KERN.befehl('einkauf',{an:1});if(GES_AN)KERN.befehl('gestAn',{an:1});KARTE.geh(p.x+.5,p.y+.5,0);$('weltInfo').textContent=t('welt.tippen');if(tempo)KERN.befehl('tempo',tempo);window.AT3SPIEL_START=START;if(SPIELSTAND&&SPIELSTAND.platz)SPIELSTAND.speichern();lb5Feld(true,true)})
 .catch(function(e){lb5Wahl=false;lb5Feld(true);$('weltInfo').innerHTML='<span class="schlecht">'+esc(t('welt.ausfall',{e:(typeof AT3KLAR==='function'?AT3KLAR(e.message):e.message)}))+'</span>'})}
function karteText(){var m0=KARTE&&KARTE.mess;return karteText0()+(m0?' · nature '+m0.naturArten+' kinds, '+m0.naturErsatz+' grey, '+m0.natur+' baked':'')}
function karteText0(){var m=KARTE&&KARTE.mess;if(!m)return t('mess.karteAus');var u=function(v){return(v/1000).toFixed(2)+' ms'};
 return t('mess.karte',{s:m.stuecke,n:m.bilder,b:zahl(m.bytes,'B'),g:m.gerechnet,a:u(m.gerechnet?m.rechenUs/m.gerechnet:0),m:u(m.maxRechenUs),z:(m.zeichnen?m.zeichenMs/m.zeichnen:0).toFixed(2)+' ms',x:m.maxZeichenMs.toFixed(2)+' ms',e:m.ersatz})}
function kernText(){var Z=KERN&&KERN.zustand;if(!Z||!Z.laeuft)return t('mess.kernAus')+(Z&&Z.fehler?' ('+Z.fehler+')':'');
 return t('mess.kern',{h:Z.helfer,m:(Z.mittelUs/1000).toFixed(2)+' ms',p:(Z.p95Us/1000).toFixed(2)+' ms',n:Z.gesamt,v:Z.verloren,f:kernAbdruck||'-'})}
function kernAbdruckHolen(){if(!KERN||!KERN.zustand.laeuft)return;KERN.abdruck().then(function(d){if(!d)return;kernAbdruck=d.wert+' at tick '+d.tick;if(!$('mess').hidden)messZeigen()})}

function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})}

// ── Messung: Dateien, Bildintervall 3 s, Budgetliste ──
var OBEN=basis.replace(/[^/]+\/$/,''), STIMMDATEIEN=['sprech-worker-en.js','stimme-en.js','stimme-en-lex.js'];   // V1: englischer Sprachgenerator, eine Quelle mit dem Voice Lab
function stimmDatei(u){try{var p=new URL(u,location.href);return p.origin===location.origin&&p.pathname.indexOf(OBEN)===0&&STIMMDATEIEN.indexOf(p.pathname.slice(OBEN.length))>=0}catch(e){return false}}
function fremd(u){try{var p=new URL(u,location.href);return !stimmDatei(u)&&(p.origin!==location.origin||p.pathname.indexOf(basis)!==0)}catch(e){return true}}
function dateienZaehlen(){var n=performance.getEntriesByType('navigation')[0],r=performance.getEntriesByType('resource'),b=n?(n.encodedBodySize||0):0,f=[],sd=0;
 r.forEach(function(e){b+=e.encodedBodySize||0;if(fremd(e.name))f.push(e.name);if(stimmDatei(e.name))sd++});mess.download=b;mess.dateien=r.length+1;mess.fremd=f;mess.stimmDateien=sd}
function quantil(L,q){if(!L.length)return null;var s=L.slice().sort(function(a,b){return a-b});return s[Math.min(s.length-1,Math.floor(q*s.length))]}
function bilderMessen(){var L=[],letzt=null,ende=performance.now()+3000;
 return new Promise(function(ok){function f(ts){if(letzt!=null)L.push(ts-letzt);letzt=ts;if(ts<ende)requestAnimationFrame(f);else ok(L)}requestAnimationFrame(f)})
  .then(function(L){mess.p95=quantil(L,.95);mess.p99=quantil(L,.99);mess.bildzahl=L.length})}
function istWert(id){return{download:mess.download,erstesBild:mess.erstesBildMs,bildPc:mess.p95,bildHandy:mess.p95,bild99:mess.p99,lang:mess.langGemeldet?(mess.langMs||0):undefined,weltTick:KERN&&KERN.zustand.laeuft&&KERN.zustand.gesamt>=20?KERN.zustand.p95Us/1000:null,spielstand:SPIELSTAND&&SPIELSTAND.mal?SPIELSTAND.bytes:null,
 speicher:performance.memory?performance.memory.usedJSHeapSize:undefined,bilder:mess.bilder+(KARTE?KARTE.mess.maxBytes:0),backzeit:KARTE&&KARTE.mess.rechenN>=10?quantil(KARTE.mess.rechenL,.95)/1000:null,fpBild:window.AT3FP&&window.AT3FP.mess().bilder>=10?window.AT3FP.mess().p95:null}[id]}
function zahl(v,e){if(e==='B')return v<1048576?(v/1024).toFixed(1)+' KB':(v/1048576).toFixed(1)+' MB';return(v<100?v.toFixed(1):Math.round(v))+' ms'}
function budgetListe(){if(!BUDGETS)return[];return BUDGETS.budgets.map(function(b){var v=istWert(b.id),st;
 if(v===undefined)st='grau';else if(v===null)st='offen';else st=v<=b.ziel?'gut':'schlecht';return{id:b.id,was:t(b.text),ziel:zahl(b.ziel,b.einheit),ist:v==null?null:zahl(v,b.einheit),st:st,v:v,zielWert:b.ziel}})}
function messZeigen(){var L=budgetListe(),h='<table><tr><th>'+t('mess.spalteWas')+'</th><th>'+t('mess.spalteZiel')+'</th><th>'+t('mess.spalteIst')+'</th></tr>';
 L.forEach(function(r){var ist=r.st==='grau'?t('mess.nichtMessbar'):r.st==='offen'?t('mess.offen'):r.ist+' · '+t(r.st==='gut'?'mess.ok':'mess.drueber');
  h+='<tr data-budget="'+r.id+'"><td>'+esc(r.was)+'</td><td>'+r.ziel+'</td><td class="'+(r.st==='gut'?'gut':r.st==='schlecht'?'schlecht':'grau')+'">'+esc(ist)+'</td></tr>'});
 h+='</table><p class="'+(mess.fremd.length?'schlecht':'gut')+'">'+esc(t('mess.fremd',{n:mess.fremd.length}))+'</p>'+
  '<p class="'+(mess.geschrieben?'schlecht':'gut')+'">'+esc(t('mess.schreibt',{n:mess.geschrieben}))+'</p>'+
  '<p class="leise">'+esc(t('mess.kerne',{n:mess.kerne||'?'}))+' · '+mess.dateien+' files</p>'+'<p class="leise" id="messKern">'+esc(kernText())+'</p>'+'<p class="leise" id="messKarte">'+esc(karteText())+'</p>'+'<p class="leise" id="messFp">'+esc(fpText())+'</p>'+'<p class="leise" id="messSpeicher">'+esc(speicherText())+'</p>'+'<p class="leise" id="messStimme">'+esc(stimmeText())+'</p>'+(mess.fertig?'':'<p class="leise">'+esc(t('mess.laeuft'))+'</p>');
 $('messInhalt').innerHTML=h}
function speicherText(){var S=SPIELSTAND;if(!S||!S.platz)return t('mess.speicherAus');return t('mess.speicher',{n:S.platz,m:S.mal,b:(S.bytes/1024).toFixed(1)+' KB',h:S.ms.toFixed(1)+' ms',k:S.kernMs.toFixed(1)+' ms',g:S.ganz?'exact':'partial',f:S.fehler||'none'})}
function ms(v){return v==null?'-':Math.round(v)+' ms'}
function stimmeText(){var z=STIMME&&STIMME.zustand();if(!z||!z.geladen)return t('mess.stimmeAus');
 return t('mess.stimme',{lade:ms(z.ladeMs),rechen:ms(z.rechenMs),dauer:z.dauerS==null?'-':z.dauerS.toFixed(1)+' s',n:z.saetze,c:z.ausCache,a:z.akzent})}
function messText(){var L=budgetListe(),z=['AT3 '+V+' · '+navigator.userAgent,'cores '+(mess.kerne||'?')+' · files '+mess.dateien+' · foreign '+mess.fremd.length+' · saves written '+mess.geschrieben,
 'objects approved '+Object.keys(geladen.objekte).length+' · stand-ins '+zaehlErsatz()+' · frames '+(mess.bildzahl||0)];
 L.forEach(function(r){z.push(r.id+': '+(r.ist||'-')+' / '+r.ziel+' '+r.st)});if(mess.fremd.length)z.push('foreign files: '+mess.fremd.slice(0,8).join(' , '));z.push('core: '+kernText());z.push(karteText());z.push(fpText());z.push('save: '+speicherText());z.push('voice: '+stimmeText());return z.join('\n')}
function zaehlErsatz(){var s={};gezeichnet.forEach(function(g){if(g.ersatz)s[g.id]=1});return Object.keys(s).length}
function kopieren(){var x=messText(),ok=function(){$('messKopie').textContent=t('mess.kopiert')};
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(x).then(ok,alt);else alt();
 function alt(){var a=document.createElement('textarea');a.value=x;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove()}}

// ── Start ──
// ── First Person (FP1): Dateien erst beim ersten Mal laden, dann nur umschalten ──
var fpLaedt=null, fpAn=false, fpBusy=false, fpWahl=false;
function fpLaden(){if(fpLaedt)return fpLaedt;fpLaedt=['fp.js','brueckefp.js','fpwelt.js','fpspiel.js'].reduce(function(p,d){return p.then(function(){return new Promise(function(ok,no){
  var s=document.createElement('script');s.src=d+'?v='+V;s.onload=ok;s.onerror=function(){fpLaedt=null;no(new Error(d))};document.head.appendChild(s)})})},Promise.resolve());return fpLaedt}
function fpUmschalten(){if(fpBusy||!KARTE)return;var k=$('fpKnopf');
 if(fpAn){fjAus();var p=window.AT3FP.aus();fpAn=false;$('fpRahmen').hidden=true;$('weltCv').hidden=false;$('zoomRein').disabled=$('zoomRaus').disabled=false;
  k.textContent=t('fp.knopf');k.setAttribute('aria-pressed','false');if(p)KARTE.geh(p.x,p.y);$('weltInfo').textContent=t('welt.tippen');return}
 fpBusy=true;k.disabled=true;$('weltInfo').textContent=t('fp.laedt');
 fpLaden().then(function(){return window.AT3FP.an({karte:KARTE,objekte:geladen.objekte,cv:$('fpCv'),rahmen:$('fpRahmen'),stick:$('fpStick'),beiObjekt:fpObjekt,beiBewegt:fpBewegt,beiStadt:stadtKarte,json:holeJson,anlage:function(){var AR=GLAD&&GLAD.arena;return AR&&AR.gross&&AR.anlage&&AR.anlage.x>=0?AR.anlage:null}})})
 .then(function(){fpAn=true;$('weltCv').hidden=true;$('fpRahmen').hidden=false;try{$('fpRahmen').scrollIntoView({block:'nearest'})}catch(x){}$('zoomRein').disabled=$('zoomRaus').disabled=true;k.textContent=t('fp.zurueck');k.setAttribute('aria-pressed','true');$('weltInfo').textContent=t('fp.tippen');fjAn()})
 .catch(function(e){var m=e&&e.message;$('weltInfo').textContent=m==='globe'?t('fp.globus'):m==='no ground'?t('fp.keinBoden'):t('fp.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(m):m)})})
 .then(function(){fpBusy=false;k.disabled=fpWahl})}
// T3d: Jagd in First Person (fpjagd.js): Fadenkreuz, Speer, Netz, Schleichen über dem FP-Bild. Notausschalter ?t3d=0
var FJ_AUS=/[?&](t3d|t2)=0/.test(location.search);
function fjAn(){if(FJ_AUS)return;skript('fpjagd.js','AT3FPJAGD').then(function(){if(!fpAn)return;return window.AT3FPJAGD.an({fp:window.AT3FP,kern:KERN,tierwelt:function(){return KARTE&&KARTE.tierwelt?KARTE.tierwelt():null},
  glad:function(){return GLAD},rahmen:$('fpRahmen'),json:holeJson,sprich:sprich,info:function(s){$('weltInfo').textContent=s}})}).catch(function(e){console.warn('FP hunt:',e)})}
function fjAus(){if(window.AT3FPJAGD)window.AT3FPJAGD.aus()}
// FP3: Arbeiter oder Karren in First Person angetippt: dieselbe Karte wie auf der Karte (mit Schaltern unten), oben kurz ohne Schalter mit Entfernung
function fpBewegt(typ,k,m){if(typ==='besucher')besucherKarte(k);else if(typ==='person')personKarte(k);else if(typ==='tier')tierKarte(k);else if(typ==='fest')festKarte(k);else karrenKarte(k);var c=$('karte').cloneNode(true);c.querySelectorAll('button').forEach(function(b){b.remove()});
 $('weltInfo').innerHTML=c.innerHTML.replace(/(<br>\s*)+$/,'')+' <span class="leise">· '+esc(t('fp.entfernt',{m:Math.round(m)}))+'</span>'}
function fpObjekt(id,ersatz,m,halt){if(!id){$('weltInfo').textContent=t('fp.nichts');return}objektKarte(id,ersatz);if(halt)haltZeile({id:id,halt:halt});/* N7e2c: Rastplatz in First Person */$('weltInfo').innerHTML=$('karte').innerHTML+' <span class="leise">· '+esc(t('fp.entfernt',{m:Math.round(m)}))+'</span>'}
function fpText(){var f=window.AT3FP&&window.AT3FP.mess();if(!f||!f.bilder)return t('mess.fpAus');var u=function(v){return v==null?'-':v.toFixed(1)+' ms'};
 return t('mess.fp',{w:f.opt.W,h:f.opt.H,s:f.opt.sicht,n:f.bilder,m:u(f.mittel),p:u(f.p95),o:f.objekte,a:u(f.ausschnittP95),k:f.ausschnitte,c:f.stueckeNeu})}
function texteSetzen(){document.title=t('spiel.titel');$('titel').textContent=t('spiel.titel');$('unter').textContent=t('spiel.unter');
 $('weltTitel').textContent=t('welt.titel');$('bodenTitel').textContent=t('spiel.boden');$('bodenInfo').textContent=t('spiel.bodenInfo');$('karte').textContent=t('spiel.tippen');
 $('messTitel').textContent=t('mess.titel');$('messZu').textContent=t('mess.schliessen');$('messKopie').textContent=t('mess.kopieren');$('messAuf').textContent=t('mess.oeffnen');$('stimmeKnopf').textContent=t('stimme.aus');$('fpKnopf').textContent=t('fp.knopf');
 $('status').textContent=t('spiel.laedt');uhrKnoepfe()[0].textContent=t('uhr.pause');$('uhrZeit').textContent=t('uhr.zeit',{t:'–'})}
window.AT3SPIEL={sprich:sprich,zwingerDa:zwingerDa,hundeblatt:function(w){return anschluss().then(function(KA){return KA.hblatt(w,'',V)})},festKarte:festKarte,      // NK8
 stimme:stimmeAn,ton:function(){return tonCtx},gold:function(){return bauStand&&bauStand.gold!=null?bauStand.gold|0:null},uhrHalt:function(an){if(!KERN||!KERN.zustand)return;if(an)arenaPause();else{arenaWeiter();setTimeout(function(){if(SPIELSTAND&&SPIELSTAND.platz&&KERN.zustand.tempo)SPIELSTAND.speichern()},400)}},      // danach gleich sichern: ein Stand aus der Pause lüde sonst mit stehender Uhr
       // Groms Rückblende (ludus/grom.js): Weltuhr steht wie beim Ansehen eines Kampfs
 lb4:function(){return{an:LB4,park:hatPark()}},lb5:function(){return{an:LB5,wahl:lb5Wahl}},lwWild:function(d){lwWild(d)},t4Wild:function(d){t4Wild(d)},t4:function(){return{blaetter:T4B,fertig:T4L,gefragt:Object.keys(T4F)}},      // L3b3: nur für Tests (eingespielte Wildtiere)
 lf:{anschluss:function(){return anschluss()},V:V},      // L3b4: Kampfkern für die Käfigbilder gefangener Löwen (loewe-kaefig.js)
 zeigeReise:function(platz,kenn){verkehrKarte({platz:platz,kenn:kenn})},zwinger:function(){zwingerKarte()},reiseOrt:function(k){return KERN&&KERN.reiseOrt?KERN.reiseOrt(k):Promise.resolve(null)},medicus:function(){return{key:MED.key,liste:MED.liste,warte:MED.warte}},zeigePerson:function(k){personKarte(k)},besucherInfo:besucherInfo,ladeSitze:function(){return Promise.all([skript('arena-sitze.js','AT3SITZE'),skript('herrscher.js','AT3HERRSCHER')])},      // AR2b: Prüfhaken
 fp:function(){return fpAn},      // K0: Prüfhaken Medicus
 masterVorschlag:function(){return mpkVorschlag()},masterHolen:function(){mpkHolen()},      // N12d2c1: Anschlussstelle nächste Stufe für N12f/N12e3, Prüfhaken
 arena:function(m){arenaFenster(m)},arenaFrage:function(){arenaFrage()},      // G9d3: Prüfhaken
 gesicht:gesicht,GS4:GS4,      // GS4: lebendes Gesicht auf einer Einzelkarte (assessment.js)
 kandidat:{laden:handel,texte:function(){return HANDEL},kopf:kopfHtml,wort:hw,analyse:analyseText,odds:oddsText},      // KH2: Kandidatenkarte aus G9c2 für die Ergebniskarte
 ludus4:{markt:function(){marktKarte()},medicus:function(){medicusKarte()},mission:function(a){return l4Mission(a)},raub:raubAn,missionLage:function(){return l4Lage()}},      // SL2: Missionstafel am Tor (ludus/missionen.js)
      // SF8: Spielfeld 4.0 öffnet Sklavenmarkt und Medicus (ludus/tippen.js)
 tempo:function(){return KERN&&KERN.zustand?KERN.zustand.tempo:null},fpUmschalten:fpUmschalten,karte:function(){return KARTE},spielstand:function(){return SPIELSTAND},wahl:function(){return WAHL},stimme:function(){return STIMME},kern:function(){return KERN},mess:mess,budgetListe:budgetListe,messText:messText,geladen:function(){return geladen},gezeichnet:function(){return gezeichnet},angetippt:null};

// SPS Spielstart schneller (25.12.2026): Für Menü und Spielfeld reicht sprache/en.json. Welt und Spielfeld laden sofort, der Bilderkatalog der Weltkarte erst, wenn das Spielfeld steht (oder jemand die Karte öffnet).
// AT3SPIEL_KATALOG: false = noch unterwegs (vollbild.js zeichnet die Karte erst danach vor). vorab.js holt die vielen kleinen Dateien gleichzeitig statt nacheinander. Notausschalter ?schnell=0 (Reihenfolge wie vorher)
function vorab(teil){if(SPS&&window.AT3VORAB)window.AT3VORAB.hole(teil)}
function schriftDa(){var f=document.fonts&&document.fonts.load?document.fonts.load('18px "AT3 Text"').catch(function(){}):Promise.resolve();return Promise.race([f,new Promise(function(r){setTimeout(r,3000)})])}
function feldSteht(){var t0=performance.now();return new Promise(function(ok){(function schau(){if(/[?&]ludus4=0\b/.test(location.search)||window.L4&&L4.laeuft&&L4.laeuft()&&!(L4.eile&&L4.eile())||window.AT3VB&&AT3VB.ansicht==='welt'||performance.now()-t0>30000)ok();else setTimeout(schau,150)})()})}
var karteiDa=function(){return Promise.all([holeJson('kartei/text-en.json'),holeJson('kartei/objekte.json'),holeJson('kartei/budgets.json'),holeJson('spiel-budgets.json')]).then(function(d){OBJTXT=d[0].texte;kartei=d[1];B=d[2];BUDGETS=d[3];mess.datenMs=performance.now()})};
if(SPS)window.AT3SPIEL_KATALOG=false;
Promise.all([holeJson('sprache/en.json'),SPS?null:karteiDa()])
.then(function(d){TXT=d[0].texte;texteSetzen();platzWaehlen();if(!SPS)return;vorab('feld');return schriftDa().then(function(){kernStarten();ludus4Laden();return feldSteht()}).then(function(){if(window.AT3VORAB)AT3VORAB.reihe(['welt','film','unten','karte'],function(){return !WAHL});return karteiDa()})})
.then(function(){return (S.ladeKatalog||S.ladeUebernommene)({objekte:kartei.objekte.filter(function(e){return !SPAET[e.id]&&!ruht(e.id)})},function(datei){return holeJson('kartei/'+datei)},B,SPS?null:ladeHinweis)})      // AR4: SPAET erst bei Bedarf (spaetObjekt)  SB14: gepackter Katalog (at3-64.js ladeKatalog, ?sb14=0)
.then(function(g){geladen=g;stadtNetz(g.objekte);mess.objekteMs=performance.now();if(KARTE)KARTE.natur(g.objekte);if(SPS){window.AT3SPIEL_KATALOG=true;Object.keys(KATW).forEach(spaetObjekt)}if(VERKEHR)figurenHolen();return schriftDa()})
.then(function(){zeichnen();
 $('zaehler').textContent=t('spiel.objekte',{n:Object.keys(geladen.objekte).length})+' · '+t('spiel.ersatz',{n:zaehlErsatz()})+' · '+t('spiel.abgelehnt',{n:geladen.abgelehnt.filter(function(a){return !/nicht übernommen/.test(a.gruende[0])}).length});
 return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})})})
.then(function(){mess.erstesBildMs=performance.now();dateienZaehlen();$('status').textContent=t('spiel.bereit');window.AT3SPIEL_BEREIT=true;
 $('boden').addEventListener('pointerup',karteZeigen);if(!$('mess').hidden)messZeigen();if(!SPS){kernStarten();ludus4Laden()}
 return bilderMessen()})
.then(function(){var nach=speicherBild(),n=0,k;for(k in nach)if(SPEICHER_VOR[k]!==nach[k])n++;for(k in SPEICHER_VOR)if(!(k in nach))n++;mess.geschrieben=n;
 dateienZaehlen();mess.fertig=true;if(!$('mess').hidden)messZeigen();kernAbdruckHolen();window.AT3SPIEL_GEMESSEN=true})
.catch(function(e){$('status').innerHTML='<span class="schlecht">'+esc('The gods dropped something: '+(typeof AT3KLAR==='function'?AT3KLAR(e.message):e.message))+'</span>';window.AT3SPIEL_FEHLER=e.message});

$('messAuf').onclick=function(){$('mess').hidden=false;kernAbdruckHolen();messZeigen();$('mess').scrollIntoView({block:'start'})};
$('messZu').onclick=function(){$('mess').hidden=true};
$('messKopie').onclick=kopieren;
$('stimmeKnopf').onclick=stimmeUmschalten;
})();
