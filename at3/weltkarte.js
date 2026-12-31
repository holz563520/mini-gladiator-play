// WAS DIE DATEI TUT: Kartenansicht von Arena Theory 3.0 (Schritt G4a): Kamera, Wischen, Zoom in vier festen Stufen (1×, ½, ¼, ⅛) und das Zeichnen der fertigen
// Bodenbilder. Die Bilder rechnet der Bildkern (bildkern.js + bodenbild.js) aus Kartenstücken, die er aus Seed und Erde selbst erzeugt; der Hauptkern reicht nur
// das Erdraster weiter, fragt Bilder an und kopiert sie ins Bild (Regel 13). Gezeichnet wird nur, wenn sich etwas geändert hat.
// Zeichenregeln (Regel 20): höchstens ANFRAGEN Bilder zugleich in Arbeit, Sichtbares zuerst (Mitte vor Rand); was fehlt, zeigt ein Ersatzbild (Bild der Nachbarstufe
// vergrößert oder verkleinert, sonst eine graue Raute), nie eine Lücke; beim Zoomen wird nichts Neues angefangen (erst wenn die Hand ruht); in Ruhe wird die
// Nachbarstufe vorbereitet. Bildspeicher nach echten Bytes begrenzt (SPEICHER), am längsten Ungenutztes fliegt zuerst.
// Riesenwelt (Regel 14): Kosten hängen nur vom Bildausschnitt ab; bekannt sind immer nur die 7 × 7 Kartenstücke um den Blick (Befehl blick an den Weltkern für
// die Spielwelt, an den Bildkern für die Ansicht).
// Höhe: Die Kamera folgt weich der Geländehöhe unter der Bildmitte; „was ist im Bild“ rechnet mit kleinster und größter Stufe je Block (Auskunft des Bildkerns).
// G4b: Natur steckt schon in den Bodenbildern (vom Bildkern gebacken); hier nur die größeren Bildränder beim „was ist im Bild“ und das Weiterreichen der Bilder.
// FP1: Solange First Person läuft (Karte versteckt), wird nichts gezeichnet und nichts angefragt; frage('fp') holt den Ausschnitt beim Bildkern.
// G4c: neue Welt ohne Kameraort → statt automatischem Start ruft die Karte o.beiErde() (Startplatz-Wahl, startwahl.js); frage() reicht deren Fragen an den Bildkern.
// N4c1: reiche(an) schaltet die Reiche in den Fernbildern um (nur Fernbilder und Globus werden neu gemalt); Antippen in der Fernansicht fragt den Bildkern,
// wem das Land gehört, und meldet es an o.beiReich (N5d: mit der Straße unter dem Finger).
// W1c Runde Welt: Die Kamera läuft in x um (cam.x immer 0..WX−1). Gezeichnet wird jedes Kartenstück in der Lage relativ zur Kamera (Stückspalte um ganze
// Weltbreiten verschoben), darum springt beim Wischen über die Naht nichts. Bildschlüssel und Anfragen bleiben auf die Welt bezogen (ein Bild je Ort, nichts
// doppelt im Bildspeicher). In y hält die Kamera POL Felder vor dem Polrand an: man sieht nie über den Weltrand hinaus.
// G4d Zoom bis zum Globus: nach ⅛ weitere Fernstufen ⅟16 … ⅟4096 (lod 4 bis MAXL = 12), gemalt vom Bildkern nur aus dem Erdraster (fernbild.js, nie aus
// Kartenstücken), gleiche Bildschlüssel, gleicher Bildspeicher, gleiches Ersatzbild aus der Nachbarstufe. In den Fernstufen ruht das Fenster der Kartenstücke
// (kein blick an Welt- und Bildkern, die Kamera sinkt weich auf Meereshöhe); zurück in ⅛ zeigt das Fernbild ⅟16 als Untergrund, bis die Stücke da sind.
// Nach ⅟4096 der Globus (Norden oben): Stufen mit halbem Halbmesser bis die ganze Kugel passt; Wischen dreht, Kneifen/Knöpfe zoomen zurück in die Karte (⅟4096 an
// der Mitte der Kugel), Antippen springt in ⅛ an die Stelle. Der Globus wird im Bildkern gerechnet (halbe Auflösung), hier nur das letzte Bild kopiert.
// G4d Startplatz-Wahl (Wunsch Thomas): wahlStart() beginnt beim ganzen Globus, voller Zoom wie im Spiel; Antippen meldet auf jeder Stufe (auch auf dem Globus) das Feld
// der Welt an die Wahl (statt zu springen), marke() malt das Kreuz auf Karte und Globus, zeigeAuf() schaut auf einen Platz. Während der Wahl gibt kam() null (nichts gespeichert).
// G5b Gebäude: beiBau() bekommt die geänderten Bau-Kartenstücke vom Weltkern, reicht sie dem Bildkern weiter (der sie in die Bodenbilder backt) und behält nur die
// Raumnummern (für „welcher Raum ist wo“). Betroffene Bilder bleiben stehen, bis das neue Bild da ist (alt), kein Flackern. Dach wie in 2.0 (welt-gebaeude.js):
// nur in 1× offen, für den Raum in der Bildmitte, unter der Maus und angetippte (Antippen schaltet um); weiter draußen alle zu. Offene Räume stecken im
// Bildschlüssel (…|o3,7), so liegen offenes und geschlossenes Bild im selben Bildspeicher; bis das offene da ist, zeigt die Karte das geschlossene.
// werkzeug(): Bau-Werkzeug (Rechteck ziehen wie 2.0 welt-bau.js): ein Finger zieht das Rechteck, zwei Finger verschieben und zoomen, Vorschau als Raute.
// Wiederverwendet: Vorgehen von welt-raster.js/welt-gross.js aus 2.0 (Bodenkacheln mit Zeitanteil, Nachbarstufe, begrenzter Bildcache), Palette aus at3-64.js.
(function(){
'use strict';
// G6c Karren: karren(d) bekommt nach jedem Takt des Weltkerns die Karren (je 6 Zahlen: Nummer, Lage in 1/256 Feld, Richtung, Zustand, Grund). Gezeichnet wird
// nur, wer im Bild ist, als vorgezeichnetes Bild des Startsets (karren-ochse, 4 Kartenrichtungen, Ersatzbild grau), gleitend zwischen zwei Nachrichten; solange
// ein sichtbarer Karren fährt, zeichnet die Karte jedes Bild neu (sonst nur bei Änderung). Kein Bodenbild wird dafür neu gerechnet, beim Zoomen keine neue Arbeit.
var V='ffe7a587', BASIS=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,'');
var N7B2=!/[?&]n7b2=0/.test(location.search);
var GKW=(/[?&]gk=1(?![0-9])/.test(location.search)||!(/[?&]gk=0(?![0-9])/.test(location.search)||navigator.webdriver));   // GK5: neue Weltkarte (Ordner gk/) vom Globus bis ⅟16. Seit GK53b Standard (Ja von Thomas, 25.12.2026), ?gk=0 holt die alte zurück, Testbrowser (navigator.webdriver) bekommen die alte, außer mit ?gk=1. Dieselbe Regel in startwahl.js, spiel.js, gk/gk.js; der Anschluss liegt in gk/anschluss.js, hier stehen nur Haken (GA)
var NKW=GKW&&(/[?&]nk=1(?![0-9])/.test(location.search)||!(/[?&]nk=0(?![0-9])/.test(location.search)||navigator.webdriver));   // NK2b: eine Kamera bis 4× (NAHANSICHT_FAHRPLAN.md). Seit NK21 Standard (Ja von Thomas, 30.12.2026), ?nk=0 holt die alte Nahansicht zurück, Testbrowser bekommen die alte, außer mit ?nk=1. Dieselbe Regel in spiel.js und gk/gk.js. GK zeigt dann auch ⅛ bis 4×, zeichnen() malt nur noch das Bewegliche und noch nicht Übertragene darüber (nkFlach: Höhe 0). Ohne Schalter läuft kein Zeichen davon
// N7h1 Weltansicht schärfer (Thomas 24.11.2026): In den Fernstufen steht sofort das grobe Bild. Ruht der Blick VERWEILEN_MS, rechnet der Bildkern die scharfen
// Fassungen der sichtbaren Fernbilder (Bildmitte zuerst, fernbild.js scharf) und die Karte blendet jede in EINBLENDEN_MS ein. Fertige scharfe Bilder bleiben
// gemerkt (eigener Speicher SCH_SPEICHER, am längsten Ungenutztes fliegt zuerst), beim Zurückzoomen oder Verschieben wird nichts neu gerechnet. Bewegt sich der
// Blick, bekommt der Bildkern eine leere Liste und bricht ab. Hauptkern: nur Liste schicken und Bilder kopieren. Notausschalter ?n7h=0 (nur grobes Bild).
// N7h3 Globus schärfer (28.11.2026): auf dem Globus nach VERWEILEN_MS „gscharf“ an den Bildkern (Ansicht, Verkleinerung halb so stark wie grob), der schickt den
// Globus aus der feinen Erdtextur zurück, Einblenden in EINBLENDEN_MS. Neue Ansicht bricht ab. Notausschalter ?n7h3=0 (oder ?n7h=0): grober Globus wie vorher.
var N7H3=!/[?&]n7h3?=0/.test(location.search), G_PUNKTE=800000;
var N7H=!/[?&]n7h=0/.test(location.search), VERWEILEN_MS=600, EINBLENDEN_MS=900, SCH_SPEICHER=24*1048576;   // N7b2: Stadtkarte beim Antippen (Notausschalter ?n7b2=0)
var ST=64, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, POL=4*ST, HALB=3, TEIL=8, STUFEN=4, MAXL=12, ANFRAGEN=4, SPEICHER=48*1048576, MAXB=1300, MAXH=900, RUHE_MS=220, FEHLT_MS=800;
var ERSATZ='#3e3934', NACHT='#0e0c0b';
// N7a3c2 Ortsnamen (Thomas 25.11.2026): Staffel nach Ortsgröße g (2 Weiler … 7 Hauptstadt) je Stufe lod 4–9, Zusatz bis lod 5, Schriftgröße je g; Notausschalter ?n7a3c2=0
var N7A3C2=!/[?&]n7a3c2=0/.test(location.search||''), NAMEN_G=[0,0,0,0,2,3,4,4,6,6,6,6], NAMEN_BIS=11, NAMEN_ZUS=5, NAMEN_MAX=8192, NAMEN_PX=[15,15,15,16,17,18,21,24]; var NAMEN_ANTEIL=4;   // ms je Bild fürs Vorzeichnen neuer Namen (Regel 20), der Rest folgt im nächsten Bild
var NF={papier:'#d8c499',papier2:'#b49c6c',rand:'#412614',tinte:'#24140a',tinte2:'#5f3d23',blut:'#5d0b07'};
var NFARB=(function(){var P=typeof window!=='undefined'&&window.AT3_64,L=[];for(var k in NF){var v=parseInt(NF[k].slice(1),16),r=v>>16,gg=(v>>8)&255,bb=v&255;
 if(P){var f=P.farbe(P.PALETTEN[P.PALETTE].farben[P.naechste(r,gg,bb,P.PALETTE)]);r=f[0];gg=f[1];bb=f[2];NF[k]='rgb('+r+','+gg+','+bb+')'}L.push(r,gg,bb)}return L})();   // Farben = nächste der AT3-Palette
var N7A5A0=!/[?&]n7a5a0=0/.test(location.search||'');   // N7a5a0 Wasser waagrecht (ufer.js im Bildkern)
var GW_ZELLEN=600, RO=112, RS=16, RG0=GW_ZELLEN*8/(2*Math.PI), ZP=2*Math.PI;   // G4d: Globus-Halbmesser der ersten Stufe (eine Erdzelle = 8 Bildpunkte am Äquator)   // G4b: größte Überstände der Naturbilder über ihr Feld (Stufe 1×, wie RAND_OBEN/RAND_SEITE in natur.js), damit Baumkronen am Bildrand nicht fehlen

function starten(o){
 var cv=o.cv, g=cv.getContext('2d'), S=o.S, kern=o.kern, bk=null, tot=false;
 function umX(x){x%=WX;return x<0?x+WX:x}
 function halteY(y){return Math.max(POL,Math.min(WY-POL-.01,y))}
 function ab(a,b){var d=Math.abs(a-b);return d>SX-d?SX-d:d}                     // Abstand zweier Stückspalten über die Naht
 function modu(a,m){a%=m;return a<0?a+m:a}
 var gsch=null, gsKey='', gsSeit=0, gsWeg='';   // N7h3: scharfer Globus {c,w,h,s,R,key,t}, Ansicht seit, geschickter Wunsch
 var glob=null, gimg=null, gimgKey='', globOffen=false, wahl=null, marke=null, hmarke=null;   // N9a2: hmarke = hervorgehobenes Wohnhaus {x, y, w, h}   // G4d: Globus {g Stufe, lon, lat} (null = Karte), letztes Bild
 var cam={x:WX/2,y:WY/2,z:0,lod:0,nah:false}, hatKam=false, zFest=false, gen=-1, seed=0, blickK=-1;
 var BRUK=new Set(), BAUM=new Map(), TR=new Map(), altB=new Set(), fest=new Set(), OFFEN=[], offenS='', hoverR=0, WZ=null, wzRahmen=null, BV=0, stV=new Map();   // G5b
 var okern=null, fragen={}, frageNr=0, NV=0, bekannt=new Map(), bilder=new Map(), offen=new Map(), fehlt=new Map(), bytes=0, bildNr=0, geplant=false, zoomZeit=0, feldNr=0, feldOk={};
 var M={festMs:0,maxFestMs:0,festVorMs:{},globus:-1,globusUs:0,globusN:0,bilder:0,bytes:0,maxBytes:0,gerechnet:0,rechenUs:0,maxRechenUs:0,zeichnen:0,zeichenMs:0,maxZeichenMs:0,sichtbar:0,ersatz:0,fertig:false,stuecke:0,anfragen:0,verdraengt:0,bmp:null,natur:0,rechenL:[],rechenN:0,naturArten:0,naturErsatz:0,bau:0,bauStuecke:0,bauArten:0,bauErsatz:0,veraltet:0,offen:[]};
 // SB19 (06.12.2026): „bereit“ = sichtbares Kartenbild erstmals vollständig (kein Ersatz, kein veraltetes Bild, Kamerahöhe angekommen); laufende Figuren
 // (Gäste, Hunde, Karren …) halten es nicht auf, anders als „fertig“. Bleibt gesetzt (spiel.js meldet damit die Karte nach dem Laden). M.sb19 = Protokoll
 // {bereitMs, fertigMs: erstes „fertig“, weiter: Gründe des letzten Weiterzeichnens 1 Höhe, 2 Einblenden, 4 Karren, 8 Arbeiter, 16 Gäste, 32 Last, 64 Faust,
 // 128 Tiere, 256 Rennhunde, 512 Tierschau}. Notausschalter ?sb19=0 (nie „bereit“, spiel.js wartet wie früher auf „fertig“).
 var SB19=!/[?&]sb19=0/.test(location.search);M.bereit=false;M.sb19={bereitMs:null,fertigMs:null,weiter:0};
 if(o.kam&&o.kam.length===3&&o.kam[0]>=0&&o.kam[0]<WX&&o.kam[1]>=0&&o.kam[1]<WY){cam.x=o.kam[0];cam.y=halteY(o.kam[1]);cam.lod=Math.max(0,Math.min(MAXL,o.kam[2]|0));hatKam=true}

 function ende(g2){if(tot)return;tot=true;if(GA)GA.ende();if(window.AT3GKVOR)AT3GKVOR.ende();try{mkern&&mkern.terminate()}catch(e){}mkern=null;try{bk&&bk.terminate()}catch(e){}bk=null;if(okern&&kern&&kern.ortskernWeg)kern.ortskernWeg();try{okern&&okern.terminate()}catch(e){}okern=null;if(o.beiAusfall)o.beiAusfall(g2)}
 try{bk=new Worker(BASIS+'bildkern.js?v='+V+(location.search.match(/[?&](sd|n2[bcd]|n4b|n5d|n7a2[a-z0-9]*|n7a3[a-z0-9]*|n7a5a[0-9][a-z]?|n7a5b[0-9]|n7a5d|n7a5e2?|n7a5f|n7b1|n7b2|n7b3|n7h2|n7d1?|n7d2b?|n7d3a|n7d3b|n7d4|n7e1|n7e2a|n7e2c|n7e3|n11b3|n11b5|n12c2b2b|n12c2b|sb24|ap|ap0|ap2|ap3a?|ap4|ap5|ap11|netz1|nk[0-9]+)=0/g)||[]).join('').replace(/\?/g,'&'))}catch(e){setTimeout(function(){ende('no picture core')},0)}
 if(bk){bk.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();ende('picture core failed')};bk.onmessage=vomBildkern;
  var F=S.PALETTEN[S.PALETTE].farben,pal=new Uint32Array(64),du=new Uint8Array(64),he=new Uint8Array(64);
  for(var i=0;i<64;i++){var c=S.farbe(F[i]);pal[i]=(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0;du[i]=S.dunkler(i);he[i]=i}
  for(var r=0;r<S.REIHEN.length;r++)for(var k=0;k<S.REIHEN[r].n-1;k++)he[S.START[r]+k]=S.START[r]+k+1;
  bk.postMessage({art:'init',pal:pal,du:du,he:he});
  // N7a5a2: Notausschalter der Wasserschritte (?n7a5a0/1/2=0, N7a5a2b: ?n7a5a2b=0) gehen an den Ortskern mit.
  // N7a2a: Ortskern (ortskern.js) = eigener Hintergrundkern für die Ortspläne, spricht über einen MessageChannel direkt mit dem Bildkern.
  // Fehlt er (kein Worker, Fehler), plant der Bildkern eingebettet in seinen Pausen (Regel 13). Notausschalter ?n7a2=0 (dann keine Ortsflächen), ?n7a2k=0 nur ohne eigenen Ortskern (Probe für Regel 13).
  if(!/[?&]n7a2k?=0/.test(location.search)&&typeof MessageChannel!=='undefined'){try{okern=new Worker(BASIS+'ortskern.js?v='+V+['sd','sd9','n7f2','n7a5a0','n7a5a1','n7a5a2','n7a5a2b','n7a5a3a','n7a5a3b','n7a5a3b2','n7a5a3c1','n7a5a3c2','n7a5b1','n7a5e','n7a5e2','n7a5f','n5d','n7d2b','n7e1','n7e2a','n7e2b','n7d3b','n7e3','n11b5','n11b5b','ap','ap0','ap3','ap3a','ap3b'].map(function(x){return new RegExp('[?&]'+x+'=0').test(location.search)?'&'+x+'=0':''}).join(''));var mc=new MessageChannel();
    okern.addEventListener('message',function(e){if(SLEB&&e.data&&e.data.art==='stadtwege')SLEB.vomOrtskern(e.data);else if(e.data&&e.data.art==='stadtbild')sdAn('vomKern',e.data)});      // LW6: Stadtplan für die Stadtbewohner (stadtleben.js)
    okern.postMessage({art:'port',port:mc.port1},[mc.port1]);bk.postMessage({art:'ortskern',port:mc.port2},[mc.port2]);
    // N7a4a2: zweiter Kanal vom Ortskern zum Weltkern (Sperrkarten für die Wegsuche)
    if(kern&&kern.ortskern){var mw=new MessageChannel();okern.postMessage({art:'portWelt',port:mw.port1},[mw.port1]);kern.ortskern(mw.port2)}
    okern.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();try{okern.terminate()}catch(x){}okern=null;if(bk)bk.postMessage({art:'ortskernWeg'});if(kern&&kern.ortskernWeg)kern.ortskernWeg()}}catch(e){okern=null}}}
  if(!okern&&kern&&kern.ortskern)kern.ortskern(null);   // N7a4a2: kein eigener Ortskern → Weltkern rechnet die Sperrkarten eingebettet
  // N15a: Marktkern (marktkern.js) = eigener Hintergrundkern für Markt und Preis je Ort; fehlt er, rechnet der Bildkern ihn eingebettet (Regel 13). ?n15a=0 aus, ?n15ak=0 nur eingebettet.
  if(N15A&&!/[?&]n15ak=0/.test(location.search)){try{mkern=new Worker(BASIS+'marktkern.js?v='+V+(/[?&]lw3a=0/.test(location.search)?'&lw3a=0':'')+(/[?&]n7c2=0/.test(location.search)?'&n7c2=0':'')+(/[?&]n15b=0/.test(location.search)?'&n15b=0':'')+(/[?&]b3=0/.test(location.search)?'&b3=0':'')+(/[?&]b6=0/.test(location.search)?'&b6=0':'')+(/[?&]b7=0/.test(location.search)?'&b7=0':'')+(/[?&]b11=0/.test(location.search)?'&b11=0':'')+(/[?&]b13=0/.test(location.search)?'&b13=0':'')+(/[?&]t6d=0/.test(location.search)?'&t6d=0':'')+(/[?&]t4=0/.test(location.search)?'&t4=0':'')+(/[?&]n15b2c=0/.test(location.search)?'&n15b2c=0':'')+(/[?&]n15b2c2=0/.test(location.search)?'&n15b2c2=0':'')+(/[?&]n15c=0/.test(location.search)?'&n15c=0':'')+(/[?&]n15e1=0/.test(location.search)?'&n15e1=0':'')+(/[?&]pm13=1(?![0-9])/.test(location.search)?'&pm13=1':'')/* PM13 */);mkern.onmessage=function(e){mkAntwort(e.data)};
    mkern.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();try{mkern.terminate()}catch(x){}mkern=null;mkT=-1;mkTag(spTagM)}}catch(e){mkern=null}}
  if(N15A&&o.marktStand)zumMarkt({art:'laden',stand:o.marktStand});o.marktStand=null;   // N15b2c2: Marktstand aus dem Spielstand (eingesetzt, sobald alle Orte vorbereitet sind)

 // ── GK5: Haken der neuen Weltkarte (aus mit ?gk=0). GA = Anschluss (gk/anschluss.js), null solange sie lädt, ausgeschaltet oder ausgefallen ist: dann gilt überall die alte Ansicht ──
 var GA=null, gkEi=false, gkRe=true, gkNr=0;
 // SD5b (22.12.2026): Städte als ein Bild (stadt/karte.js): gemalt über dem Boden der Welt, unter allen Figuren; Zoomgrenze über der Stadt ½. Notausschalter ?sd=0
 var SDK=null, SDQ=[], SD_AUS=/[?&](sd|n7a2)=0/.test(location.search);
 function sdAn(f,d){if(SD_AUS)return;if(NKW&&f==='vomKern'&&typeof d.stufe==='number'){var ns=d.stufe;d.stufe={valueOf:function(){return nkFlach()?0:ns}}}      // NK2b: Städte liegen in der neuen Nahansicht auf Höhe 0
  if(SDK)SDK[f](d);else{SDQ.push([f,d]);if(SDQ.length>200)SDQ.shift()}}
 if(!SD_AUS)(function(){var los=function(){if(tot||SDK||!window.AT3STADTKARTE)return;SDK=window.AT3STADTKARTE.start({g:g,WX:WX,cam:function(){return cam},gen:function(){return gen},hoeheAn:function(x,y){return hoeheAn(x,y)},plan:function(){plan()},
   sende:function(m){var w=okern||bk;if(!w)return false;w.postMessage(m);return true}});SDQ.splice(0).forEach(function(q){if(q[1]==null||q[1].gen==null||q[1].gen===gen)SDK[q[0]](q[1])});plan()};
  if(window.AT3STADTKARTE){setTimeout(los,0);return}var s=document.createElement('script');s.src=BASIS+'stadt/karte.js?v='+V;s.onload=los;document.head.appendChild(s)})();
 function sdGrenze(){if(!SDK||glob||wahl||cam.lod>=SDK.GRENZE||nkHand()||NKW&&GA&&GA.flug()||WZ_AKTIV())return;var l=SDK.grenze(cam.x,cam.y);if(cam.lod<l){cam.nah=false;cam.lod=l;zoomZeit=performance.now();setTimeout(plan,RUHE_MS+20);melden()}}
 function gkAlt(){return NKW&&(WZ_AKTIV()||!!geist)||gkEi||MAERKTE&&!GK40||!!(HWEG&&HWEG.an&&HWEG.an()&&!gkReis())}      // Schichten, die GK noch nicht zeichnet (GK49; GK40 und GK42 nur mit ?gk40=0, ?gk42=0): solange sie an sind, die alte Ansicht
 // NK2b: Haken der neuen Nahansicht (gk/anschluss.js). nkFlach: GK zeigt gerade ⅛ bis 4×, alles Gemalte liegt auf Höhe 0 · nkHand: Finger auf der Karte · nkMass: Nahblätter der Figuren (2×, 4×) wachsen beim Zoomen stufenlos mit, in Ruhe genau 1
 var nkH=[], nkT=-1;
 function nkFlach(){return NKW&&!!GA&&GA.flach()}
 // „Show home“: Liegt das gezeigte Haus unter Blatt oder Knöpfen, rückt die Karte es in die freie Fläche (in der alten Ansicht macht das spiel.js, es sucht dort weltCv unter dem Punkt)
 var nkFrei=0;function nkHausFrei(){nkFrei=0;setTimeout(function(){var L=SDK&&SDK.lage(),el=GA&&GA.k.cv;if(!L||!nkFlach())return;var r=cv.getBoundingClientRect(),f=(r.width||1)/cv.width,x=r.left+(L.x+L.w/2)*f,y=r.top+(L.y+L.h/2)*f,X=0,Y=0,m=0;if(document.elementFromPoint(x,y)===el)return;
  for(var i=1;i<16;i++)for(var j=1;j<16;j++){var u=innerWidth*i/16,v=innerHeight*j/16;if(document.elementFromPoint(u,v)===el){X+=u;Y+=v;m++}}if(m>12)schieben(X/m-x,Y/m-y)},450)}
 function nkHand(){return NKW&&GA&&GA.sicht?GA.hand():zeiger.size}
 function nkMass(Z){return nkFlach()?(cam.nah===2?.25:.5)/Z:1}
 // GK40: Markt-, Preis- und Sucht-Schilder für gk/schilder.js (K.o.markt): gleiche Daten, Sammelfrage und Auskunft wie in der alten Ansicht
 var GK40=!/[?&]gk40=0\b/.test(location.search||''), gkMarkt={an:function(){return MAERKTE&&GK40},stand:function(){return SART+':'+spTagM+':'+(STEXT.__bann||'')},anfang:function(){SFEHLT.length=0},ende:function(){schildFrage()},
  schild:function(k){var e=SCHILD.get(k);if(!e||e.frag<spTagM)SFEHLT.push(k);return e&&e.id?{id:e.id,text:STEXT[e.id]||e.id,ampel:e.amp,ban:e.ban>0?STEXT.__bann||'BANNED':'',sucht:SART==='sucht'}:null},
  tipp:function(k,name){if(wahl||!o.beiMarktSchild)return false;var e=SCHILD.get(k);o.beiMarktSchild(k,name,e?{id:e.id,ampel:e.amp,p:e.p,ban:e.ban|0}:null)}};
 // GK42: Reisende, Schiffe, Handelswege und Suchtrupp auf den Straßen und Seewegen der neuen Karte (gk/reisende.js). null: ?gk42=0 oder GK nicht da
 function gkReis(){var r=GA&&GA.k&&GA.k.reisende;return r&&r.malen?r:null}
 function gkReisende(R){if(vkTimer){clearTimeout(vkTimer);vkTimer=0}
  var ms=R.malen(vkH());M.verkehrSichtbar=R.mess.imBild;M.verkehrSchiffe=R.mess.schiffe;
  vkTimer=setTimeout(function(){vkTimer=0;plan()},ms||VK_NEU)}
 // NK13: dieselben Angaben für gk/reisende.js (bis 1/16) und gk/nah/reise.js (1/8 bis 4×)
 function vkH(){if(FIG_NEU){FIG_NEU=false;figBilder(FOBJ)}return{liste:VKL,zeit:vkT,tempo:vkTempo,frage:o.verkehrFrage,daten:vkDaten,blatt:vkBlatt,banner:function(m,e){return N13D2?gkBanner(m,e)||vkBanner(m,true):null},fahne:function(m,e){return N13D2?gkBanner(m,e)||vkZugFahne(m,true):null},bannerNr:function(m,e){return N13D2?gkFarbe(e)||(m>>16)&255:0},
   karren:function(d){return KBILD&&KBILD[d]},schiff:function(d){var s=schiff();return s&&s.bild(d,schiffFarbe)},schiffe:NK13B?schiffNeu:null,schiffsLicht:function(r){return window.AT3SCHIFF.schein(r)},folge:FOLGE,ring:vkRing,plan:plan,ruht:performance.now()-zoomZeit>RUHE_MS}}
 // NK13: In der neuen Nahansicht zeichnet und folgt gk/nah/reise.js (Läufe aus gk/reisende.js); verkehrMalen, verkehrFrage und folgeKamera ruhen dann. Notausschalter ?nk13=0
 function nkReise(){var r=NKW&&GA&&GA.k&&GA.k.nahReise;return r&&r.an&&r.an()?r:null}
 function nkReiseStart(){var r=NKW&&GA.k.nahReise;if(r&&r.start&&gkReis())r.start({an:function(){return!tot&&!cv.hidden&&VERKEHR&&!glob&&cam.lod<=VK_BIS},nah:nkFlach,h:vkH,folge:function(){return FOLGE},
  tipp:function(v){return!!o.beiVerkehr&&!WZ_AKTIV()&&o.beiVerkehr(v)!==false},gemalt:function(n,s){M.verkehrSichtbar=n;M.verkehrSchiffe=s},gefolgt:function(x,y){M.folgeX=umX(x);M.folgeY=y},masse:function(){return cv.width/(cv.clientWidth||cv.width||1)}})}
 // NK15: Auf 1/256 und 1/512 kippt die neue Karte zur Draufsicht, dort gilt die schräge Rechnung nicht. Lage dafür: p(x, y) → Punkt auf weltCv, a b c d = Feld → Punkt. null: schräge Rechnung gilt oder die Karte fliegt. Notausschalter ?nk15=0
 var NK15=!/[?&]nk15=0(?!\d)/.test(location.search||'');
 function gkLage(){if(!NK15||!GA||!GA.sicht||glob||cam.lod<8||cam.lod>9||GA.flug()||GA.eben())return null;var L=GA.k.lage,n=L.ansicht();if(n.m!==1)return null;var f=(cv.clientWidth||cv.width)/cv.width,z=L.k.z/1024/f,p=L.aufZ(umX(cam.x)/1024,cam.y/1024);if(!p)return null;var cx=cam.x,cy=cam.y,V={a:n.a*z,b:n.b*z,c:n.c*z,d:n.d*z};
  V.p=function(x,y){var dx=x-cx,dy=y-cy;dx-=Math.round(dx/WX)*WX;return[p[0]/f+V.a*dx+V.b*dy,p[1]/f+V.c*dx+V.d*dy]};return V}
 // GK47: Karawanen und Truppen tragen auf der neuen Karte die Farbe, die ihr Reich dort hat (reichdaten.js), statt der zwölf alten Reichsfarben. e.re = Reich der Heimat + 1 (verkehr.js)
 var GKB=new Map();function gkReich(e){var k=GA&&GA.k,D=k&&k.reichdaten;return e&&e.re&&D&&D.da()&&!/[?&]gk47=0\b/.test(location.search||'')?D.einheit(e.re-1):null}
 function gkFarbe(e){var r=gkReich(e);return r?'r'+r.farbe.join():0}
 function gkBanner(m,e){var r=gkReich(e);if(!r)return null;var sold=m&4?1:0,key=r.farbe.join()+sold+(r.vasall?1:0),b=GKB.get(key);if(b)return b;b=document.createElement('canvas');b.width=10;b.height=12;var q=b.getContext('2d'),k;q.fillStyle='#24140a';q.fillRect(0,0,1,12);q.fillRect(1,0,9,sold?7:6);q.fillStyle='rgb('+r.farbe.join()+')';q.fillRect(1,1,8,sold?5:4);q.fillStyle=r.vasall?'#e2d2aa':'#d9a441';q.fillRect(1,1,8,1);if(sold){q.clearRect(8,3,2,1);q.clearRect(9,2,1,3)}else{q.fillStyle='#24140a';for(k=1;k<9;k+=2)q.fillRect(k,6,1,1)}GKB.set(key,b);return b}
 function gkFolge(R){if(!FOLGE)return;var p=R.ort(FOLGE.platz,FOLGE.kenn,vkTempo);if(p){cam.x=umX(p[0]);cam.y=halteY(p[1]);M.folgeX=cam.x;M.folgeY=cam.y}}
 // GK57: Vorarbeit im Ludus (gk/vorlauf.js): Welt und Globus rechnet ein Helferkern vor, solange die Karte zu ist. Notausschalter ?gk57=0
 var GKV=!/[?&]gk57=0\b/.test(location.search||'');
 function gkVor(nr,w,s0){if(window.AT3GKVOR)AT3GKVOR.ende();if(!GKV)return;var los=function(){if(!tot&&nr===gkNr&&!GA)window.AT3GKVOR.starten({basis:BASIS,v:V,seed:s0,welt:w,rang:o.strassenRang,ort:function(){return glob?globNach():cam},steht:function(){return M.bereit}})};
  if(window.AT3GKVOR){los();return}var s=document.createElement('script');s.src=BASIS+'gk/vorlauf.js?v='+V;s.onload=los;document.head.appendChild(s)}
 function gkErde(b){var nr=++gkNr,w=b.slice(),s0=seed;if(GA){GA.ende();GA=null}gkVor(nr,w,s0);      // erst laden, wenn die Welt zu sehen ist und die Karte steht (oder gleich in den Fernstufen)
  (function warte(){if(tot||nr!==gkNr)return;var VB=window.AT3VB;if(document.hidden||cv.hidden||(VB&&VB.an&&VB.ansicht!=='welt')||!(M.bereit||glob||cam.lod>=STUFEN)){setTimeout(warte,GKV?60:300);return}
   var p=window.AT3GKAN?Promise.resolve():new Promise(function(ok,no){var s=document.createElement('script');s.src=BASIS+'gk/anschluss.js?v='+V;s.onload=ok;s.onerror=function(){no(new Error('gk/anschluss.js'))};document.head.appendChild(s)});
   p.then(function(){if(!tot&&nr===gkNr)return window.AT3GKAN.starten({basis:BASIS,v:V,seed:s0,welt:w,ludus:LUDQ,reiche:gkRe,cv:cv,g:g,cam:cam,M:M,umX:umX,halteY:halteY,plan:plan,melden:melden,globNach:globNach,alt:gkAlt,tipp:gkTipp,malen:gkMalen,nk:NKW?{kern:{post:function(m,t){if(bk)bk.postMessage(m,t||[])},hoere:function(f){nkH.push(f)},gen:function(){return gen}},grenze:function(x,y){return SDK&&!wahl&&!WZ_AKTIV()?SDK.grenze(umX(x),y):0},tipp:function(cx,cy,pt){tipp(cx,cy,pt)},
     male:function(){nkT=performance.now();zeichnen(-1)},blick:function(neu){if(neu)blickK=-1;blick()},zoomt:function(){zoomZeit=performance.now();setTimeout(plan,RUHE_MS+20)},leer:function(){nkH.length=0}}:null,markt:gkMarkt,rang:o.strassenRang,
     glob:function(){return glob},setzeGlob:function(q){glob=q},zfNah:function(){return cam.nah===2?.25:cam.nah?.5:1<<cam.lod},nah:function(){zFest=false;blickK=-1;zoomZeit=performance.now();blick();melden()},
     gezogen:function(){if(SUK)SUK.ziehen();if(NWEG)NWEG.ziehen();if(WEGK)WEGK.ziehen();if(FOLGE){folgen(null);if(o.beiFolge)o.beiFolge({aus:true})}},
     fertig:function(){if(!M.bereit&&SB19){M.bereit=true;M.sb19.bereitMs=Math.round(performance.now())}if(wahl&&wahl.bereit){var f=wahl.bereit;wahl.bereit=null;f()}},
     ausfall:function(w){GA=null;console.warn('GK:',w);zFest=false;blickK=-1;blick();melden();plan()}})})
   .then(function(a){if(!a)return;if(tot||nr!==gkNr)a.ende();else{GA=a;GA.ludus(LUDQ);GA.reiche(gkRe);if(NKW)GA.k.spielNah={an:nkFlach,cam:function(){return cam},breite:function(){return cv.width},frei:function(x,y){nkKaesten(performance.now());return nkFrei6(nkUm(x),y)},gv:function(id){return GV[id]},mann:o.nahMann,kern:o.nahKern,ladung:o.nahLadung/* NK12c2 */,neu:function(){plan()}/* NK12c1 */};      /* NK15 */
    if(NKW&&GA.k.dinge&&GA.k.dinge.an)GA.k.dinge.quelle('arbeiter',{rang:100,liste:nkArbeiter,tipp:function(d){var e=PER.get(d.id);return!!e&&!!o.beiPerson&&o.beiPerson(perInfo(d.id,e))!==false}});if(NKW&&GA.k.dinge&&GA.k.dinge.an)GA.k.dinge.quelle('zuschauer',{rang:40,hoechst:80,liste:nkZuschauer,tipp:function(){return false}});if(NKW&&GA.k.nahTiere&&GA.k.nahTiere.start)GA.k.nahTiere.start(NKTIER);if(NKW&&GA.k.nahLeute&&GA.k.nahLeute.start)GA.k.nahLeute.start(nkLeuteH())/* NK12a */;nkReiseStart();plan()}},function(e){console.warn('GK:',e&&e.message||e)})})()}
 // Auf die durchsichtige Karte über GK: was GK noch nicht selbst zeichnet, solange die Lage übereinstimmt (⅟16 bis ⅟128), dazu das Kreuz der Startplatz-Wahl
 function gkMalen(eben,W,H,bei){g.imageSmoothingEnabled=false;var lod=cam.lod;var R=gkReis();if(SUK)SUK.folge();if(NWEG)NWEG.folge();if(WEGK)WEGK.folge();if(nkReise());else if(FOLGE&&R&&!(NKW&&lod<STUFEN))gkFolge(R);else if(FOLGE)folgeKamera();      // NK2b: Geht der Flug in die Nähe, gilt schon unterwegs die Lage von dort
  M.verkehrSichtbar=0;
  if(R){if(!glob&&HWEG&&HWEG.malenGK&&HWEG.an())HWEG.malenGK(HWAPI,GA.k,lod,performance.now()-zoomZeit>RUHE_MS);else R.leer(0);if(!glob&&VERKEHR&&lod<=VK_BIS)gkReisende(R);else R.leer(1)}if(R&&!glob){if(SUK&&lod<=VK_BIS)SUK.malenGK(GA.k,W,H)}
  if(eben){var Z=zf(),CX=(cam.x-cam.y)*32,CY=(cam.x+cam.y)*16,ruht=performance.now()-zoomZeit>RUHE_MS;if(SUK&&!R)SUK.malen(CX,CY,Z,W,H,lod,false);if(WEGK)WEGK.malen(0,CX,CY,Z,W,H,lod,ruht);
   if(VERKEHR&&!R&&lod<=VK_BIS){verkehrMalen(CX,CY,Z,W,H,lod);verkehrFrage(CX,CY,W/2*Z,H/2*Z,ruht)}if(WEGK)WEGK.malen(1,CX,CY,Z,W,H,lod,ruht)}
  var gl=!eben&&(WEGK||NWEG)?gkLage():null;if(gl&&WEGK){WEGK.malen(0,0,0,1<<lod,W,H,lod,true);WEGK.malen(1,0,0,1<<lod,W,H,lod,true)}if(NWEG&&(eben||gl))NWEG.malen((cam.x-cam.y)*32,(cam.x+cam.y)*16,zf(),W,H,lod,false);      // NK15: gl = Draufsicht auf 1/256 und 1/512
  if(marke){var p=bei(marke.x,marke.y);if(p)kreuz(p[0],p[1])}}
 // Antippen auf GK: gleiche Antworten wie bisher in den Fernstufen, auf dem Globus ebenso (kein Sprung mehr). w = Feld der Welt oder null, t = Schild oder Stadt unter dem Finger
 function gkTipp(cx,cy,w,t){var eben=GA.eben()||!!gkLage()&&!(VERKEHR&&!gkReis()),R=gkReis(),q=cv.getBoundingClientRect();if(eben&&WEGK&&!wahl&&WEGK.tipp(cx,cy))return;if(wahl){if(w)wahl.beiTipp(w.x,w.y);return}
  if((eben||R&&!glob&&cam.lod<=VK_BIS)&&SUK&&!WZ_AKTIV()&&SUK.bei(cx,cy))return;if(eben&&NWEG&&!WZ_AKTIV()&&NWEG.bei(cx,cy))return;if((eben||R&&!glob&&cam.lod<=VK_BIS)&&VERKEHR&&o.beiVerkehr&&!WZ_AKTIV()){var v=R?R.bei(cx-q.left,cy-q.top):verkehrBei(cx,cy);if(v&&o.beiVerkehr(v)!==false)return}
  if(t&&t.ludus&&o.beiLudus&&o.beiLudus()!==false)return;if(t&&t.ort>=0&&N7B2&&o.beiStadt){frage('stadt',{k:t.ort}).then(function(a){if(a&&a.ort)o.beiStadt(a.ort)});return}
  if(R&&!glob&&HWEG&&HWEG.tippGK&&HWEG.tippGK(cx-q.left,cy-q.top))return;      // GK42: Handelsweg unter dem Finger
  if(GA.strasse(cx,cy))return;      // GK33
  if(w&&o.beiReich)frage('reich',{x:w.x,y:w.y}).then(function(a){if(a&&!a.fehlt)o.beiReich(a.reich,a.hat,a.ort,a.strasse,w.x,w.y,!glob&&cam.lod<=6?Math.max(10,Math.pow(2,cam.lod)*.9):0)})}

 // ── Vom Weltkern (über kernstart.js beiWs): Erde und Kartenstücke weiterreichen ──
 function beiWs(d){if(tot||!bk)return;
  if(d.art==='wsErde'){gen=d.gen;seed=d.seed;if(GKW){GKE={seed:seed,welt:d.buf.slice()};gkErde(d.buf)}BRS.clear();BRK=null;bekannt.clear();bilderWeg();fehlt.clear();offen.clear();blickK=-1;M.stuecke=0;sdAn('leeren');
   if(okern)okern.postMessage({art:'welt',gen:gen,seed:seed,buf:d.buf.slice()});   // N7a2a: eigene Kopie der Erde für den Ortskern
   if(mkern)mkern.postMessage({art:'welt',gen:gen,seed:seed,buf:d.buf.slice()});   // N15a: eigene Kopie für den Marktkern
   if(!TW_AUS){var twe={gen:gen,seed:seed,buf:d.buf.slice()};if(TWELT)TWELT.welt(twe);else TW_ERDE=twe}   // T2: eigene Kopie der Erde für den Tierkern
   bk.postMessage({art:'welt',gen:gen,seed:seed,buf:d.buf},[d.buf.buffer]);if(o.strassenRang)strRang(o.strassenRang());   // N15d3: bekannte Abweichungen gleich mit
   if(spTag>0)bk.postMessage({art:'spieltag',tag:spTag});   // N7c2: Spieltag nach neuer Welt wieder melden
   LUD=null;LUDS='';ludusSenden();   // LB6
   if(hatKam)blick();else if(o.waehlen){if(o.beiErde)o.beiErde()}else bk.postMessage({art:'start'});plan()}
  else if(d.art==='wsStueck')kern.wsZurueck(d.buf)}
 // N4c1: Knopf „Realms“: Bildkern umschalten, Fernbilder und Globus verwerfen (unterwegs mit alter NV fliegen weg), Nahbilder bleiben
 // N17a: ei = {s, hl, plaetze} schaltet die Einflusskarte (einfluss.js im Bildkern) statt der Reiche ein; gleiche Verwerfung der Fernbilder
 function reiche(an,ei){if(GKW){gkEi=!!(an&&ei);gkRe=!!an;if(GA)GA.reiche(gkRe)}if(!bk)return;bk.postMessage({art:'reiche',an:!!an,ei:an&&ei?ei:null});NV++;schWeg();bilder.forEach(function(b,k){if(b.lod>=STUFEN){if(b.bmp&&b.bmp.close)b.bmp.close();bytes-=b.bytes;bilder.delete(k);altB.delete(k)}});fehlt.clear();gimg=null;gimgKey='';gsch=null;gsKey=gsWeg='';plan()}
 // N15d3: geänderte Straßenränge an den Bildkern; „wegTeil“ kommt mit den geänderten Erdzellen zurück, nur Bilder darüber werden neu geholt (altes bleibt stehen)
 function strRang(b){if(bk&&gen>=0&&b&&b.length)bk.postMessage({art:'strRang',gen:gen,buf:b})}
 function wegTeil(d){var L=d.zellen,R=16,ZF=1024,n=0;bilder.forEach(function(b,key){if(b.lod>=STUFEN&&!d.fern)return;var m=TEIL<<b.lod;for(var i=0;i<L.length;i++){var y=((L[i]/600)|0)*ZF,dx=modu((L[i]%600)*ZF-R-b.x0,WX);
   if((dx<m||dx+ZF+2*R>WX)&&y-R<b.y0+m&&y+ZF+R>b.y0){altB.add(key);n++;if(b.lod>=STUFEN)schWeg(key);break}}});if(d.fern&&d.reich){gimgKey='';gsch=null;gsKey=''}
  M.strRang={n:((M.strRang&&M.strRang.n)|0)+d.n,ms:d.ms,maxMs:Math.max(d.ms,(M.strRang&&M.strRang.maxMs)||0),zellen:L.length,bilder:n,alle:bilder.size};plan()}
 function bilderWeg(){bilder.forEach(function(b){if(b.bmp&&b.bmp.close)b.bmp.close()});bilder.clear();altB.clear();bytes=0;schWeg()}
 // N7h1: scharfe Fernbilder (Schlüssel wie die groben)
 var schB=new Map(), schBytes=0, schSig='', schRuhe=0, schCam='';
 function schWeg(k){if(k!=null){var b=schB.get(k);if(b){if(b.bmp.close)b.bmp.close();schBytes-=b.bytes;schB.delete(k)}return}schB.forEach(function(b){if(b.bmp.close)b.bmp.close()});schB.clear();schBytes=0;schSig=''}
 function schListe(L){var sig=L.map(function(e){return e[0]}).join(';');if(sig===schSig)return;schSig=sig;if(bk)bk.postMessage({art:'scharf',gen:gen,nv:NV,liste:L})}
 function schNeu(d){if(d.nv!==NV||d.gen!==gen){if(d.bmp&&d.bmp.close)d.bmp.close();return}var b={bmp:d.bmp||null,w:d.w,h:d.h,ox:d.ox,oy:d.oy,lod:d.lod,x0:d.x0,y0:d.y0,nr:bildNr,bytes:d.w*d.h*4,t:performance.now()};
  if(!b.bmp){var c=document.createElement('canvas');c.width=d.w;c.height=d.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buf.buffer),d.w,d.h),0,0);b.bmp=c}
  schWeg(d.key);schB.set(d.key,b);schBytes+=b.bytes;M.scharfN=(M.scharfN|0)+1;M.scharfMs=d.ms;if(d.ms>(M.maxScharfMs||0))M.maxScharfMs=d.ms;M.scharfSchritte=d.schritte;
  if(schBytes>SCH_SPEICHER){var L=[];schB.forEach(function(x,k){if(x.nr<bildNr-1)L.push([x.nr,k])});L.sort(function(a,c){return a[0]-c[0]});for(var i=0;i<L.length&&schBytes>SCH_SPEICHER*.8;i++){schWeg(L[i][1]);M.scharfRaus=(M.scharfRaus|0)+1}}
  M.scharfZahl=schB.size;M.scharfB=schBytes;schSig=schSig.split(';').filter(function(k){return k&&k!==d.key}).join(';');plan()}

 function vomBildkern(e){var d=e.data;if(NKW&&d.art==='nahfest'){nkFest(d);return}if(NKW&&d.art.slice(0,3)==='nah'){for(var nh=0;nh<nkH.length;nh++)nkH[nh](d);return}      // NK2b
  if(d.art==='arten'){NARTEN=d.liste;BARTEN=d.bau||[];naturSenden();return}
  if(d.art==='antwort'){var a=fragen[d.id];delete fragen[d.id];if(a)a(d);return}
  if(d.art==='feld'){var f=feldOk[d.id];delete feldOk[d.id];if(f)f(d.feld);return}
  if(d.art==='markt'||d.art==='marktStand'){mkAntwort(d);return}   // N15a: Marktkern eingebettet im Bildkern
  if(d.gen!==gen){if(d.bmp&&d.bmp.close)d.bmp.close();return}
  if(d.art==='kunde'){var mn=32767,mx=0;for(var i=0;i<128;i+=2){if(d.mm[i]<mn)mn=d.mm[i];if(d.mm[i+1]>mx)mx=d.mm[i+1]}
   if(ab(d.cx,cam.x>>6)>HALB||Math.abs(d.cy-(cam.y>>6))>HALB)return;
   bekannt.set(d.cx*8192+d.cy,{cx:d.cx,cy:d.cy,mm:d.mm,hg:d.hg,mn:mn,mx:mx});M.stuecke=bekannt.size;M.stueckUs=d.stUs;fehlt.clear();plan()}
  else if(d.art==='fernNeu'){if(d.gen!==gen)return;var FL=d.flaechen||[];M.minis=d.minis;M.miniB=d.miniB;M.miniMs=d.miniMs;M.miniRaus=d.miniRaus;M.fernNeu=(M.fernNeu|0)+FL.length;   // N7a3c1: Mini-Pläne da → Fernbilder ⅟16–⅟512 dort neu holen (altes bleibt stehen)
   if(d.alle){NAMEN.clear();NBILD.clear();nLetzt=null;if(d.glob){gimgKey='';gsch=null;gsKey=''}if(d.spieltag)M.spieltag=d.spieltag}   // N7c2: Orte mit neuem Stand → alle Fernstufen dort, Namen, Globus
   bilder.forEach(function(b,key){if(b.lod<STUFEN||b.lod>9&&!d.alle)return;var n=TEIL<<b.lod;for(var i=0;i<FL.length;i++){var f=FL[i];if(d.alle&&b.lod>9&&!f[3])continue;var dx=modu(f[0]-b.x0,WX);   // N7c2: nur Einwohner neu → Symbole ab ⅟1024 bleiben
    
    if((dx<n||dx+f[2]>WX)&&f[1]<b.y0+n&&f[1]+f[2]>b.y0){altB.add(key);schWeg(key);break}}});plan()}
  else if(d.art==='wegNeu'){if(d.gen!==gen)return;M.belag={ms:d.ms,karteMs:d.karteMs,kreuzMs:d.kreuzMs,schritte:d.schritte};bilder.forEach(function(b,key){if(b.lod<STUFEN)altB.add(key);else if(d.fern){altB.add(key);schWeg(key)}});if(d.fern){gimgKey='';gsch=null;gsKey=''}plan()}   // N7d1: Straßenbeläge da → nahe Bilder neu holen (altes bleibt stehen); N7d4: Fernstufen und Globus nach Rang auch
  else if(d.art==='wegTeil')wegTeil(d);   // N15d3
  else if(d.art==='stadtNah')sdAn('nah',d);else if(d.art==='stadtbild')sdAn('vomKern',d);else if(d.art==='stadtAus')sdAn('aus',d);   // SD5b
  else if(d.art==='ortNeu'){if(d.k!=null&&d.sd!=null)sdAn('ortNeu',d);if(d.baustelle)M.baustelle=(M.baustelle|0)+1;if(d.k!=null){if(SLEB)SLEB.ortNeu(d);else{SLON.push({k:d.k,name:d.name,stuecke:d.stuecke});if(SLON.length>32)SLON.shift()}}      // LW6: neuer Stadtplan → stadtleben.js   // N7c3: Bauschritt eines Orts (Messfeld, Tests)
   if(d.sbru)sbruDa(d.sbru);if(d.fpNeu&&window.AT3FP&&window.AT3FP.zustand().an)window.AT3FP.bauNeu();var S=new Set(d.stuecke||[]);   // N7b3: Stadtplan im First-Person-Ausschnitt angekommenS.forEach(function(k){stV.set(k,++BV)});   // N7a2a: Ortsfläche eingeebnet (oder Park gewinnt): Bilder dieser Stücke neu holen
   bilder.forEach(function(b,key){if(b.lod<STUFEN&&S.has(stk(b.x0,b.y0)))altB.add(key)});if(d.karteiB!=null){M.kartei=d.kartei;M.karteiB=d.karteiB;M.ortEMs=d.eMs}if(d.posten!=null){M.posten=d.posten;M.postenListen=d.postenListen;M.postenMs=d.postenMs}if(d.hausB!=null){M.haeuser=d.haeuser;M.hausB=d.hausB;M.hausMs=d.hausMs;M.listeMs=d.listeMs;M.hausPausen=d.hausPausen;M.listen=d.listen;M.halbN=d.halbN;M.halbB=d.halbB;M.halbMs=d.halbMs;M.fernN=d.fernN;M.fernB=d.fernB;M.fernMs=d.fernMs}if(d.name){M.orte=(M.orte||0)+1;M.ortMs=d.ms;if(d.ms>(M.ortMaxMs||0))M.ortMaxMs=d.ms;if(d.ersatz)M.ortErsatz=(M.ortErsatz||0)+1}plan()}
  else if(d.art==='ludus'){if(d.gen!==gen)return;LUD={x:d.x,y:d.y,w:d.w,d:d.d,h:d.h};M.ludus=d.stand;if(o.beiLudusPlatz)o.beiLudusPlatz(LUD);plan()}   // LB6: Lage des Ludusbilds
  else if(d.art==='postenLeben'){if(d.gen!==gen)return;postenLeben(d)}   // N8b: Wege der Postenarbeiter im Fenster
  else if(d.art==='start'){if(d.platz&&!hatKam){cam.x=umX(d.platz.x+.5);cam.y=halteY(d.platz.y+.5);hatKam=true;M.startOrt=d.platz.ort;blick();plan()}}
  else if(d.art==='scharf')schNeu(d);   // N7h1
  else if(d.art==='gscharf'){if(d.nv!==NV)return;if(gsWeg===d.key)gsWeg='';if(!glob||d.key!==gsKey)return;var c=document.createElement('canvas');c.width=d.w;c.height=d.h;   // N7h3
   c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buf.buffer),d.w,d.h),0,0);gsch={c:c,w:d.w,h:d.h,s:d.s,R:d.R,key:d.key,t:performance.now()};gsWeg=d.key;
   M.gScharfN=(M.gScharfN|0)+1;M.gScharfMs=d.ms;if(d.ms>(M.maxGScharfMs||0))M.maxGScharfMs=d.ms;M.gKMs=d.kMs;M.gGMs=d.gMs;M.gNeu=d.neu;M.gSchritte=d.schritte;M.gKacheln=d.kacheln;M.gBytes=d.bytes;M.gRaus=d.raus;M.gK=d.k;M.gScharf=d.key;plan()}
  else if(d.art==='bild'){var gv=offen.get(d.key);offen.delete(d.key);if(d.nv!==NV){if(d.bmp&&d.bmp.close)d.bmp.close();plan();return}
   if(d.fehlt){fehlt.set(d.key,performance.now());plan();setTimeout(plan,FEHLT_MS+50);return}   // G4d: „fehlt“ verfällt nach FEHLT_MS (Bildkern hatte das Stück gerade verworfen; sonst hinge das Ersatzbild)
   var b={bmp:d.bmp||null,w:d.w,h:d.h,ox:d.ox,oy:d.oy,lod:d.lod,x0:d.x0,y0:d.y0,nr:bildNr,bytes:d.w*d.h*4};
   if(!b.bmp){var c=document.createElement('canvas');c.width=d.w;c.height=d.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buf.buffer),d.w,d.h),0,0);b.bmp=c}
   M.bmp=!!d.bmp;M.natur+=d.natur||0;if(d.arena)M.arena=d.arena;M.rechenL[M.rechenN++%200]=d.us;var alt=bilder.get(d.key);if(alt){bytes-=alt.bytes;if(alt.bmp.close)alt.bmp.close()}
   bilder.set(d.key,b);bytes+=b.bytes;if(d.lod<STUFEN&&(stV.get(stk(d.x0,d.y0))||0)>gv)altB.add(d.key);else altB.delete(d.key);M.bau+=d.bau||0;M.gerechnet++;M.rechenUs+=d.us;if(d.us>M.maxRechenUs)M.maxRechenUs=d.us;verdraengen();plan()}}
 function verdraengen(){var platz=nkFlach()?12*1048576:SPEICHER;if(bytes<=platz)return;var L=[];bilder.forEach(function(b,k){if(b.nr<bildNr-1)L.push([b.nr,k])});L.sort(function(a,b){return a[0]-b[0]});
  for(var i=0;i<L.length&&bytes>platz*.8;i++){var b=bilder.get(L[i][1]);bytes-=b.bytes;if(b.bmp.close)b.bmp.close();bilder.delete(L[i][1]);altB.delete(L[i][1]);M.verdraengt++}}

 // ── Blick: mittleres Kartenstück an den Weltkern, Stücke außerhalb des Fensters vergessen ──
 function blick(){if(glob||cam.lod>=STUFEN)return;var kx=cam.x>>6,ky=cam.y>>6,k=kx*8192+ky;if(k===blickK||gen<0)return;blickK=k;kern.befehl('blick',k);if(bk)bk.postMessage({art:'blick',kx:kx,ky:ky});
  bekannt.forEach(function(p,q){if(ab(p.cx,kx)>HALB||Math.abs(p.cy-ky)>HALB)bekannt.delete(q)});M.stuecke=bekannt.size;fehlt.clear()}
 // N11a2: Bodenhöhe (Stufen) an einem Weltpunkt aus den Kamerahöhen (8 × 8 je Kartenstück); null, wenn das Stück nicht bekannt ist
 function hoeheAn(x,y,echt){x=umX(x);if(y<0||y>=WY)return null;var p=bekannt.get((x>>6)*8192+(y>>6));if(!p||!p.hg)return null;if(!echt&&nkFlach())return 0;var u=(x%ST)/8,v=(y%ST)/8,i=Math.min(7,u|0),j=Math.min(7,v|0),a=u-i,b=v-j,h=p.hg;
  return(h[j*9+i]*(1-a)+h[j*9+i+1]*a)*(1-b)+(h[j*9+9+i]*(1-a)+h[j*9+10+i]*a)*b}
 function hoeheUnter(){var p=bekannt.get((cam.x>>6)*8192+(cam.y>>6));if(!p)return null;var u=(cam.x%ST)/8,v=(cam.y%ST)/8,i=Math.min(7,u|0),j=Math.min(7,v|0),a=u-i,b=v-j,h=p.hg;
  return(h[j*9+i]*(1-a)+h[j*9+i+1]*a)*(1-b)+(h[j*9+9+i]*(1-a)+h[j*9+10+i]*a)*b}

 // ── Was ist im Bild? Bodenbilder der Stufe lod, deren Rahmen (mit kleinster/größter Stufe) den Ausschnitt schneidet ──
 function sicht(lod,CX,CY,hb,hh,aus){var n=TEIL<<lod,q=1<<lod;aus.length=0;
  var kx=cam.x>>6;
  bekannt.forEach(function(p){var cu=p.cx+Math.round((kx-p.cx)/SX)*SX,X=(cu-p.cy)*ST*32,Y=(cu+p.cy)*ST*16;            // cu: Stückspalte in der Lage der Kamera (über die Naht)
   if(X+ST*32+RS<CX-hb||X-ST*32-RS>CX+hb||Y+ST*32-p.mn*8<CY-hh||Y-p.mx*8-RO>CY+hh)return;
   for(var by=0;by<8;by+=q)for(var bx=0;bx<8;bx+=q){var mn=32767,mx=0,m=p.mm;
    for(var j=by;j<by+q;j++)for(var i=bx;i<bx+q;i++){var e=(j*8+i)*2;if(m[e]<mn)mn=m[e];if(m[e+1]>mx)mx=m[e+1]}
    var x0=p.cx*ST+bx*8,xu=cu*ST+bx*8,y0=p.cy*ST+by*8,x=(xu-y0)*32,y=(xu+y0)*16;
    if(x+n*32+RS<CX-hb||x-n*32-RS>CX+hb||y+n*32-mn*8<CY-hh||y-mx*8-RO>CY+hh)continue;
    var rr=bx+q>=8,ru=by+q>=8,nx=modu(p.cx+1,SX),rand=(rr&&!bekannt.has(nx*8192+p.cy))||(ru&&!bekannt.has(p.cx*8192+p.cy+1))||(rr&&ru&&!bekannt.has(nx*8192+p.cy+1))||(N7A5A0&&(bx===0||by===0)&&randLO(p,bx===0,by===0));   // G4d: braucht ein Nachbarstück jenseits des Fensters
    var bk0=lod+':'+x0+':'+y0,of=lod?null:offenBei(x0,y0);aus.push({x0:x0,xu:xu,y0:y0,X:x,Y:y,key:of?bk0+'|o'+of.join(','):bk0,basis:bk0,offen:of,mn:mn,rand:rand,ab:Math.abs(x-CX)+2*Math.abs(y+n*16-((mn+mx)*4)-CY)})}});return aus}
 // G4d: Fernbilder der Stufe lod (≥ STUFEN), die den Ausschnitt schneiden: Raster aus (8 << lod)² Feldern in der Lage der Kamera, Schlüssel mit der Weltspalte
 function sichtFern(lod,CX,CY,hb,hh,aus){var n=TEIL<<lod;aus.length=0;
  var uA=Math.floor(((CX-hb)/64+(CY-hh)/32)/n)-1,uE=Math.floor(((CX+hb)/64+(CY+hh)/32)/n)+1,vA=Math.floor(((CY-hh)/32-(CX+hb)/64)/n)-1,vE=Math.floor(((CY+hh)/32-(CX-hb)/64)/n)+1;
  for(var tv=vA;tv<=vE;tv++){var y0=tv*n;if(y0<0||y0>=WY)continue;
   for(var tu=uA;tu<=uE;tu++){var xu=tu*n,X=(xu-y0)*32,Y=(xu+y0)*16;if(X+n*32<CX-hb||X-n*32>CX+hb||Y+n*32<CY-hh||Y>CY+hh)continue;var x0=umX(xu);
    aus.push({x0:x0,xu:xu,y0:y0,X:X,Y:Y,key:lod+':'+x0+':'+y0,mn:0,ab:Math.abs(X-CX)+2*Math.abs(Y+n*16-CY)})}}return aus}
 function randLO(p,l,o){var vx=modu(p.cx-1,SX);return(l&&!bekannt.has(vx*8192+p.cy))||(o&&p.cy>0&&!bekannt.has(p.cx*8192+p.cy-1))||(l&&o&&p.cy>0&&!bekannt.has(vx*8192+p.cy-1))}   // N7a5a0: Ecken am Wasser brauchen auch das Stück links und oben
 function sichtX(lod,CX,CY,hb,hh,aus){return lod>=STUFEN?sichtFern(lod,CX,CY,hb,hh,aus):sicht(lod,CX,CY,hb,hh,aus)}
 function anfragen(L,lod,max){L.sort(function(a,b){return a.ab-b.ab});for(var i=0;i<L.length&&offen.size<max;i++){var c=L[i];if(c.rand||(bilder.has(c.key)&&!altB.has(c.key))||offen.has(c.key)||(fehlt.has(c.key)&&performance.now()-fehlt.get(c.key)<FEHLT_MS))continue;
   offen.set(c.key,lod<STUFEN?(stV.get(stk(c.x0,c.y0))||0):0);M.anfragen++;bk.postMessage({art:'bild',gen:gen,nv:NV,key:c.key,x0:c.x0,y0:c.y0,lod:lod,offen:c.offen||null})}}

 var LISTE=[],NEBEN=[],GRUND=[],gemaltB=new Set();
 // NK2b: Was die neue Nahansicht noch nicht malt (Gebautes aus alten Spielständen, NK11; mit ?nk10=0 auch Außenposten, fremde Arenen und Haltepunkte), kommt als Ausschnitt aus den alten Bodenbildern: je Platz ein Umriss mit
 // ausgefranstem Rand, auf Höhe 0 gerückt. Geholt werden nur die Bilder unter diesen Plätzen, nie die ganze Karte. nkG = Plätze um die Kamera [{key, x, y, w, h (Felder), auf (Bildpunkte bei 1× nach oben), maske}], alle halbe Sekunde neu.

 // NK8: Zwinger, Marktstand, Ludus, Bauhütte und Medicus malt gk/nah/bauten.js in die Kacheln der Nähe, mit Bäumen davor. Erst wenn sie dort stehen (k.besitz.gemalt), lässt weltCv sie weg; mit ?nk8=0 nie
 function nkGemalt(art,x,y){return nkFlach()&&!!GA.k.besitz&&!!GA.k.besitz.gemalt&&GA.k.besitz.gemalt(art,x,y)}
 var nkG=[], nkGT=-1e9, nkGK='', nkPf=new Map(), nkR=new Map(), nkRL=false, nkBau=new Map(), nkBauE=new Map();
 function nkUm(x){return x+Math.round((cam.x-x)/WX)*WX}
 // NK11: Räume, Wege, Brücken, eigene Arena und Parkgebäude malt gk/nah/altbau.js in die Kacheln. Von hier bekommt es die festen Bilder um die Kamera (ohne die Gebäude aus bauten.js und ohne Figuren) und die offenen Dächer;
 // nkFD = Bilder, die in den Kacheln stehen. nkAB erst wahr, wenn sich altbau.js gemeldet hat: vorher und mit ?nk11=0 malt der alte Weg
 var nkAB=false, nkFD=new Set(), nkFS='', nkFT=-1e9, NK8ART=/^(kennels|markt-stand|medicus|drafting-shed|bm-|figur-)|-figur$/;
 function nkFK(e){return e.art+'|'+(e.r|0)+'|'+e.x+'|'+e.y}
 function nkFest(d){if(d.hallo){nkAB=true;nkFD.clear();nkFS='';nkGT=-1e9}else if(d.gen===gen){nkFD=new Set(d.da);M.nkAltbau=nkFD.size}else return;nkKT=-1e9;plan();nkNeu()}
 // Steht das Bild vor etwas, das noch als alter Ausschnitt auf weltCv liegt (Ludus bis NK8), bleibt es auch dort, sonst läge der Ausschnitt darüber
 function nkVorn(e,b){var x=nkUm(e.x+.5),U=(x-e.y-.5)*32-b.ax,O=(x+e.y+.5)*16-b.ay;for(var i=0;i<nkG.length;i++){var m=nkG[i],X=nkUm(m.x+m.w/2)-m.w/2;if(x+e.y+1<X+m.y+(m.w+m.h)/2)continue;if(U<(X+m.w-m.y)*32&&U+b.w>(X-m.y-m.h)*32&&O<(X+m.y+m.w+m.h)*16&&O+b.h>(X+m.y)*16-m.auf)return true}return false}
 function nkFestSenden(){if(!nkAB||!FOBJ)return;var t=performance.now();if(t-nkFT<300&&nkFest.o===offenS)return;nkFT=t;nkFest.o=offenS;var L=[];FEST.forEach(function(e){if(NK8ART.test(e.art)||!FOBJ[e.art]||!FOBJ[e.art].bild||Math.abs(nkUm(e.x)-cam.x)>520||Math.abs(e.y-cam.y)>520)return;var f=FOBJ[e.art].karte&&FOBJ[e.art].karte.flaeche;if(nkVorn(e,FOBJ[e.art].bild))return;L.push([e.art,e.x,e.y,e.r|0,e.anl&&f?f.w|0||1:1,e.anl&&f?f.h|0||1:1,e.art==='leiche'?1:0])});
  M.nkAltbauSoll=L.length;var k=gen+JSON.stringify(L)+offenS;if(k===nkFS)return;nkFS=k;bk.postMessage({art:'nahfest',gen:gen,liste:L,offen:OFFEN})}
 var NK10=!/[?&]nk10=0(?!\d)/.test(location.search);      // NK10: Außenposten, fremde Arenen und Haltepunkte malt gk/nah/umland.js, dann braucht es dafür keine Ausschnitte
 function nkGebiete(){var L=[],k=GA.k,N=520,da=function(x,y){return Math.abs(nkUm(x)-cam.x)<N&&Math.abs(y-cam.y)<N},echt=NK10?[]:PLEB.filter(function(r){return da(r.x0,r.y0)});
  if(!NK10&&k.posten&&k.posten.alle)k.posten.alle.forEach(function(e){if(!da(e.x,e.y))return;var r=null;echt.forEach(function(q){if(Math.abs(nkUm(q.x0)+q.W/2-nkUm(e.x))<q.W/2&&Math.abs(q.y0+q.W/2-e.y)<q.W/2)r=q});if(!r)L.push({key:'p'+e.key,x:e.x-8,y:e.y-8,w:16,h:16,auf:24,rand:1.5})});
  echt.forEach(function(r){L.push({key:'q'+r.k,x:r.x0,y:r.y0,w:r.W,h:r.W,auf:24,rand:1.5})});
  if(!NK10&&k.besitz&&k.besitz.alle)k.besitz.alle().forEach(function(a){var l=a.lage;if(l&&da(l[0],l[1]))L.push({key:'a'+a.k,x:l[0],y:l[1],w:l[2],h:l[3],auf:l[2]+l[3]+10,rand:-.25})});
  if(!NK10&&k.wege&&k.wege.zellen)for(var v=-1;v<2;v++)for(var u=-1;u<2;u++){var z=k.wege.zellen.get((Math.floor(cam.y/1024)+v)*600+modu(Math.floor(cam.x/1024)+u,600));if(z)z[3].forEach(function(e,i){if(!/^(rest|toll|well|caravanserai|inn|fort|watchtower|signpost|ferry)$/.test(e[0]))return;var x=e[2]*1024,y=e[3]*1024;if(!da(x,y))return;
    var q='r'+z[0]+'/'+i,r=nkR.get(q);if(!r)nkR.set(q,r={x:x,y:y,n:0,ab:0});if(r.da)L.push({key:q,x:r.da.x,y:r.da.y,w:r.da.w,h:r.da.w,auf:70,rand:-.4});else if(r.n<4&&performance.now()>r.ab)nkSuche(r)})}
  if(LUD&&da(LUD.x,LUD.y)&&!nkGemalt('ludus',LUD.x,LUD.y))L.push({key:'l'+LUD.x+'/'+LUD.y,x:LUD.x,y:LUD.y,w:LUD.w,h:LUD.d,auf:16,rand:0});      // LB6: das Ludusbild, bis die neuen Kacheln es malen
  if(!nkAB)nkBau.forEach(function(m,q){if(da(m.x,m.y))L.push(m)});      // NK11: malt gk/nah/altbau.js
  if(SDK)SDK.zustand().orte.forEach(function(t){if(t.zeigt==='alt'&&da(t.x,t.y)){var r=[8,8,11,15,27,40,55,72][t.g]||30;L.push({key:'o'+t.k,x:t.x-r,y:t.y-r,w:2*r,h:2*r,auf:60,rand:0})}});
  return L}
 // Haltepunkte stehen in 1/16 nur ungefähr; ihr genaues Feld kennt der Bildkern (rastplatz.js). Er antwortet auf dieselbe Frage wie beim Antippen, in Ringen um die ungefähre Stelle, bis der Platz getroffen ist
 function nkSuche(r){if(nkRL||!GA.scharf())return;if(hoeheAn(r.x,r.y,true)==null)return;nkRL=true;r.n++;for(var dx=-20;dx<=20;dx+=40)for(var dy=-20;dy<=20;dy+=40){var bx=umX(Math.floor((r.x+dx)/64)*64),by=Math.floor((r.y+dy)/64)*64;anfragen([{x0:bx,y0:by,key:'3:'+bx+':'+by,ab:0,offen:null}],3,8)}      // das Bodenbild dort bestellt nebenbei das Bild des Platzes, ohne das antwortet der Bildkern nicht
  var P=[],i=0;for(var y=-44;y<=44;y+=2)for(var x=-44;x<=44;x+=2)P.push([x,y]);P.sort(function(a,b){return a[0]*a[0]+a[1]*a[1]-b[0]*b[0]-b[1]*b[1]});
  (function ring(){if(tot||i>=P.length){nkRL=false;r.ab=performance.now()+(r.n<2?900:4000);return}var A=[];for(var n=0;n<40&&i<P.length;n++,i++){var X=r.x+P[i][0],Y=r.y+P[i][1],h=hoeheAn(X,Y,true);if(h!=null)A.push(feldPunkt((X-Y)*32,(X+Y)*16-h*8))}
   Promise.all(A).then(function(L){for(var j=0;j<L.length;j++){var ob=L[j]&&L[j].obj;if(ob&&ob.rast){r.da={x:ob.x,y:ob.y,w:ob.w};nkRL=false;nkGT=-1e9;plan();return}}ring()})})()}
 function feldPunkt(px,py){return new Promise(function(ok){var id=++feldNr;feldOk[id]=ok;bk.postMessage({art:'feld',id:id,offen:[],px:px,py:py})})}
 // Gebautes je Block von 8 × 8 Feldern: maske = Felder mit Raum, Weg oder Brücke
 function nkBauNeu(k,e,br){if(!NKW)return;var cx=(k/8192)|0,cy=k%8192,R=e?new Uint32Array(e.buffer.slice(16384,32768)):null,A=e?new Uint8Array(e.buffer.slice(0,16384)):null,G=e&&e.buffer.byteLength>=36864?new Uint8Array(e.buffer.slice(32768,36864)):null,B=null;
  if(br){B=new Uint8Array(4096);for(var i=0;i+3<br.length;i+=4){var q=br[i]&4095;B[q]=1}}
  for(var t=0;t<64;t++){var key='b'+k+'/'+t,m=null,hoch=0;if(R||B)for(var j=0;j<8;j++)for(i=0;i<8;i++){q=((t>>3)*8+j)*64+(t&7)*8+i;var bau=R&&R[q]&&!((A[q]===6||A[q]===7)&&((A[12288+q]>>4)&3)===3);      // fertige Anlagen (Zwinger, Platz der Bauhütte …) haben im Bodenbild nichts, ihr Bild malt festMalen
   if(bau||G&&G[q]||B&&B[q]){if(!m)m=[];m.push(i,j);if(bau)hoch=Math.max(hoch,36);if(B&&B[q])hoch=48}}
   nkPf.delete(key);if(m)nkBau.set(key,{key:key,x:cx*64+(t&7)*8,y:cy*64+(t>>3)*8,w:8,h:8,auf:hoch,rand:0,maske:m});else nkBau.delete(key)}nkGT=-1e9}
 // Umriss in Bildpunkten bei 1×, Ursprung = Ecke (x, y) des Platzes
 function nkPfad(m){var p=nkPf.get(m.key);if(p)return p;if(nkPf.size>300)nkPf.clear();p=new Path2D();var i,j,P=[];
  if(m.maske){for(i=0;i<m.maske.length;i+=2){var X=(m.maske[i]-m.maske[i+1])*32,Y=(m.maske[i]+m.maske[i+1])*16;p.moveTo(X,Y-1-m.auf);p.lineTo(X+33,Y+16-m.auf);p.lineTo(X+33,Y+16);p.lineTo(X,Y+33);p.lineTo(X-33,Y+16);p.lineTo(X-33,Y+16-m.auf);p.closePath()}}
  else{var r=m.rand,w=m.w,h=m.h,los=function(a,b){var v=Math.sin(a*127.1+b*311.7+m.x*.37+m.y*.73)*43758.5453;return(v-Math.floor(v)-.5)*(r>0?1.5:.5)},ecke=function(x,y,o){P.push(Math.round((x-y)*16)*2,Math.round((x+y)*8)*2-(o?m.auf:0))};
   for(i=r;i<w-r;i+=.5)ecke(i,r+los(i,1),1);for(j=r;j<h-r;j+=.5)ecke(w-r+los(j,2),j,0);for(i=w-r;i>r;i-=.5)ecke(i,h-r+los(i,3),0);for(j=h-r;j>r;j-=.5)ecke(r+los(j,4),j,1);
   p.moveTo(P[0],P[1]);for(i=2;i<P.length;i+=2)p.lineTo(P[i],P[i+1]);p.closePath()}
  nkPf.set(m.key,p);return p}
 function nkAltbau(CX,CY,Z,W,H,ruht){var t=performance.now(),key=(cam.x>>6)+':'+(cam.y>>6),lod=cam.lod,n=TEIL<<lod,L=[],N=0;if(key!==nkGK||t-nkGT>500){nkGK=key;nkGT=t;nkG=nkGebiete()}offenSetzen();nkFestSenden();if(!nkG.length){M.nkPlaetze=M.nkFehlt=0;if(bytes>SPEICHER*.25)verdraengen();return}offenSetzen();
  for(var i=0;i<nkG.length;i++){var m=nkG[i],xu=nkUm(m.x+m.w/2)-m.w/2,sx=((xu-m.y)*32-CX)/Z+W/2,sy=((xu+m.y)*16-CY)/Z+H/2;if(sx+m.w*32/Z<0||sx-m.h*32/Z>W||sy+(m.w+m.h)*16/Z<0||sy-m.auf/Z>H)continue;
   var h0=hoeheBei(umX(Math.floor(m.x+m.w/2)),Math.min(WY-1,Math.floor(m.y+m.h/2)),true);if(h0==null)continue;N++;var auf=false;
   for(var by=Math.floor(m.y/n)*n;by<m.y+m.h;by+=n)for(var bx=Math.floor(xu/n)*n;bx<xu+m.w;bx+=n){if(by<0||by>=WY)continue;var x0=umX(bx),basis=lod+':'+x0+':'+by,of=lod?null:offenBei(x0,by),k=of?basis+'|o'+of.join(','):basis,b=bilder.get(k)||bilder.get(basis);
    if(!bilder.has(k)||altB.has(k))L.push({x0:x0,y0:by,key:k,offen:of,ab:Math.abs(sx-W/2)+Math.abs(sy-H/2)});if(!b)for(var l2=lod+1;l2<STUFEN&&!b;l2++){var g2=TEIL<<l2;b=bilder.get(l2+':'+(x0-x0%g2)+':'+(by-by%g2))}if(!b)continue;
    if(!auf){auf=true;g.save();g.setTransform(1/Z,0,0,1/Z,sx,sy);g.clip(nkPfad(m));g.setTransform(1,0,0,1,0,0)}
    var s=Math.pow(2,b.lod)/Z,xb=bx-modu(x0-b.x0,WX);g.drawImage(b.bmp,Math.round(((xb-b.y0)*32-CX)/Z+W/2-b.ox*s),Math.round(((xb+b.y0)*16-CY+h0*8)/Z+H/2-b.oy*s),Math.ceil(b.w*s),Math.ceil(b.h*s));b.nr=bildNr}
   if(auf)g.restore()}
  M.nkPlaetze=N;M.nkFehlt=L.length;if(L.length&&bk&&gen>=0){if(ruht&&GA.scharf())anfragen(L,lod,2);/* erst die Kacheln der Nähe, dann diese */setTimeout(plan,ruht?250:RUHE_MS)}}
 function mal(b,xu,CX,CY,Z,W,H){var s=b.lod===cam.lod&&!cam.nah?1:Math.pow(2,b.lod)/Z,x=((xu-b.y0)*32-CX)/Z+W/2-b.ox*s,y=((xu+b.y0)*16-CY)/Z+H/2-b.oy*s;   // xu: linke Ecke des Bildes in der Lage der Kamera
  g.drawImage(b.bmp,Math.round(x),Math.round(y),b.w*s,b.h*s);b.nr=bildNr}
 function zeichnen(nt){if(nt!==-1)geplant=false;if(tot||cv.hidden||(window.AT3VB&&AT3VB.an&&(AT3VB.vb2?AT3VB.weltZu():!cv.offsetParent)))return;   /* VB1: verborgene Welt-Ansicht zeichnet nicht (VB2: außer beim Vorzeichnen) */     // FP1: während First Person ist die Karte versteckt und zeichnet nichts
var t0=performance.now(),WG=0;
  var cw=cv.clientWidth||320,ch=cv.clientHeight||240,V2=window.AT3VB&&AT3VB.vb2,f=Math.max(1,Math.ceil(Math.max(cw/(V2?2000:MAXB),ch/(V2?1200:MAXH)))),W=Math.round(cw/f),H=Math.round(ch/f);   // VB2: randlos am PC bis 2000 × 1200 ohne Halbierung, sonst würden die Bildpunkte dort doppelt so grob
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  if(GA&&GA.bild()&&!nkFlach())return;var NF=nkFlach();if(NF&&nt!==-1&&GA.bewegt())return;var gkU=NF||!!(GA&&GA.unter);      // NK2b: NF = nur das Bewegliche über der neuen Nahansicht; bewegt sich die Kamera, malt der Anschluss im selben Takt
       // GK5: GK zeigt die Fernstufen; gkU: GK liegt als Untergrund unter den nahen Stufen
  g.imageSmoothingEnabled=false;if(gkU)g.clearRect(0,0,W,H);else{g.fillStyle=NACHT;g.fillRect(0,0,W,H)}bildNr++;
  if(glob){globusZeichnen(W,H,t0);return}
  if(SUK)SUK.folge();   // TF5: Kamera folgt dem Suchtrupp
  if(NWEG)NWEG.folge();   // NA9: Kamera folgt dem Nachttrupp
  if(WEGK)WEGK.folge();   // NK15: Kamera folgt der Bande
  if(FOLGE&&!nkReise())folgeKamera();   // N13d2a: Kamera folgt der Reise
  if(NF)GA.nachziehen();sdGrenze();   // SD5b
  if(NF){cam.z=0;zFest=true}var ziel=NF||cam.lod>=STUFEN?0:hoeheUnter(),weiter=false;if(ziel!=null){if(!zFest){cam.z=ziel;zFest=true}else{var dz=ziel-cam.z;if(Math.abs(dz)<.05)cam.z=ziel;else{cam.z+=dz*.25;weiter=true;WG|=1}}}
  var lod=cam.lod,Z=zf(),CX=(cam.x-cam.y)*32,CY=(cam.x+cam.y)*16-cam.z*8,hb=W/2*Z,hh=H/2*Z,n=TEIL<<lod,i,c,b,ersatz=0,ruht=performance.now()-zoomZeit>RUHE_MS&&nkHand()<2;if(NF){LISTE.length=0;nkAltbau(CX,CY,Z,W,H,ruht)}else{
  // G4d: in den Kartenstufen das Fernbild ⅟16 als Untergrund, solange Kartenstücke oder Bilder fehlen (nach einem Sprung vom Globus, nach dem Hereinzoomen)
  var grund=gkU;if(!gkU&&lod<STUFEN&&(bekannt.size<49||M.ersatz)){sichtFern(STUFEN,CX,CY,hb,hh,GRUND);for(i=0;i<GRUND.length;i++){c=GRUND[i];b=bilder.get(c.key);if(b){mal(b,c.xu,CX,CY,Z,W,H);grund=true}}}
  offenSetzen();sichtX(lod,CX,CY,hb,hh,LISTE).sort(function(a,b2){return(a.x0+a.y0)-(b2.x0+b2.y0)||a.x0-b2.x0});gemaltB.clear();
  var randN=0,veraltet=0,tS=performance.now();for(i=0;i<LISTE.length;i++){c=LISTE[i];b=bilder.get(c.key);var sb=lod>=STUFEN?schB.get(c.key):null;   // N7h1: scharfes Bild darüber einblenden
   if(sb){var al=(tS-sb.t)/EINBLENDEN_MS;if(al>=1&&!altB.has(c.key)){mal(sb,c.xu,CX,CY,Z,W,H);if(b)b.nr=bildNr;continue}if(b)mal(b,c.xu,CX,CY,Z,W,H);g.globalAlpha=Math.max(0,Math.min(1,al));mal(sb,c.xu,CX,CY,Z,W,H);g.globalAlpha=1;if(al<1){weiter=true;WG|=2}if(b){if(altB.has(c.key))veraltet++;continue}}
   if(b){mal(b,c.xu,CX,CY,Z,W,H);if(altB.has(c.key))veraltet++;continue}
   if(c.basis!==c.key&&(b=bilder.get(c.basis))){mal(b,c.xu,CX,CY,Z,W,H);veraltet++;continue}   // G5b: offenes Dach noch unterwegs → geschlossenes Bild zeigen
   if(c.rand)randN++;else ersatz++;   // Randbild (Nachbarstück jenseits des Fensters): gröbere Stufe zeigen, nicht anfragen, nicht als fehlend zählen
   // Ersatzbild: gröbere Stufe vergrößert, sonst feinere verkleinert, sonst graue Raute
   var da=false,L,m,k;
   for(L=lod+1;L<=MAXL&&!da;L++){m=TEIL<<L;var xs=c.xu-modu(c.xu,m);k=L+':'+umX(xs)+':'+(c.y0-c.y0%m);b=bilder.get(k);if(b){da=true;if(!gemaltB.has(k)){gemaltB.add(k);mal(b,xs,CX,CY,Z,W,H)}}}
   if(!da&&lod>0){m=n>>1;for(k=0;k<4;k++){b=bilder.get((lod-1)+':'+umX(c.xu+(k&1)*m)+':'+(c.y0+(k>>1)*m));if(b){mal(b,c.xu+(k&1)*m,CX,CY,Z,W,H);da=true}}}
   if(!da&&!grund){var x=(c.X-CX)/Z+W/2,y=(c.Y-c.mn*8-CY)/Z+H/2,r=n*32/Z;g.fillStyle=ERSATZ;g.beginPath();g.moveTo(x,y);g.lineTo(x+r,y+r/2);g.lineTo(x,y+r);g.lineTo(x-r,y+r/2);g.closePath();g.fill()}}
  // Anfragen: nur wenn die Hand ruht. Erst Sichtbares, danach die Nachbarstufen (gröber, dann feiner um die Mitte) auf Vorrat.
  if(bk&&gen>=0&&ruht){if(ersatz||veraltet)anfragen(LISTE,lod,ANFRAGEN);
   else if(!offen.size&&bytes<SPEICHER*.6){if(lod<MAXL&&!(GA&&GA.da&&lod+1>=STUFEN&&!gkAlt()))anfragen(sichtX(lod+1,CX,CY,hb,hh,NEBEN),lod+1,2);if(lod>0&&!offen.size)anfragen(sichtX(lod-1,CX,CY,hb/2,hh/2,NEBEN),lod-1,2)}}
  else if((ersatz||veraltet)&&!ruht){setTimeout(plan,RUHE_MS)}
  if(N7H&&bk&&gen>=0){var camS=lod+':'+Math.round(cam.x)+':'+Math.round(cam.y),jetzt=performance.now();if(camS!==schCam){schCam=camS;schRuhe=jetzt}
   if(lod>=STUFEN&&ruht&&!ersatz&&!veraltet&&!offen.size){if(jetzt-schRuhe>=VERWEILEN_MS){var SL=[];for(i=0;i<LISTE.length;i++){c=LISTE[i];if(!schB.has(c.key)&&bilder.has(c.key))SL.push(c)}
     SL.sort(function(a,b2){return a.ab-b2.ab});schListe(SL.map(function(c){return[c.key,c.x0,c.y0,lod]}))}else{schListe([]);setTimeout(plan,VERWEILEN_MS-(jetzt-schRuhe)+20)}}
   else schListe([])}}
  if(SDK){if(SDK.malen(CX,CY,Z,W,H,lod)){weiter=true;WG|=2}g.imageSmoothingEnabled=false}      // SD5b: Stadtbilder über dem Boden, unter allen Figuren
  if(SUK&&lod<STUFEN)SUK.boden(CX,CY,Z,W,H);      // TF5: Spuren am Boden, unter allen Figuren
  karFaehrt=false;if(KAR.size&&lod<STUFEN){var tk=performance.now();karrenMalen(CX,CY,Z,W,H);M.karrenMs=performance.now()-tk;if(karFaehrt){weiter=true;WG|=4}}
  if(FEST.length&&lod<STUFEN){var tf=performance.now();festMalen(CX,CY,Z,W,H);M.festMs=performance.now()-tf;if(M.festMs>M.maxFestMs)M.maxFestMs=M.festMs}      // G9c1: Marktstand (vor den Personen, die davor stehen)
  perGeht=false;if(PER.size&&lod<STUFEN){var tp=performance.now();personenMalen(CX,CY,Z,W,H);M.personenMs=performance.now()-tp;if(perGeht){weiter=true;WG|=8}}      // G7: Arbeiter
  plGeht=false;if(PLEB.length&&lod<STUFEN){postenMalen(CX,CY,Z,W,H);if(plGeht&&!plT)plT=setTimeout(function(){plT=0;plan()},PL_MS)}      // N8b: Arbeiter der Außenposten (eigener Zeitgeber, „fertig“ bleibt unberührt)
  if(BN[4].size&&!(cam.nah===2&&lod===0)){BN[4].clear();M.besNah4=0}      // Z4b: 4×-Zuschauerblätter nur auf 4× im Speicher
  besGeht=false;if(BESU.size&&lod<STUFEN){var tb=performance.now();besucherMalen(CX,CY,Z,W,H);M.besucherMs=performance.now()-tb;if(M.besucherMs>(M.maxBesucherMs||0))M.maxBesucherMs=M.besucherMs;if(besGeht){weiter=true;WG|=16}}      // AR2b: Zuschauer
  if(LASTMAL&&lod<STUFEN){var tl=performance.now();if(LASTMAL(LMAPI,CX,CY,Z,W,H)){weiter=true;WG|=32}M.lastMalMs=performance.now()-tl;if(M.lastMalMs>(M.maxLastMalMs||0))M.maxLastMalMs=M.lastMalMs}      // N12e0b: Lasttest-Besucher (lastbesucher.js)
  if(FAUST&&lod<STUFEN){if(FAUST.malen(FAPI,CX,CY,Z,W,H)){weiter=true;WG|=64}}      // N14b2: Faust des Lanista (faust.js)
  if(NF&&nkTiere())nkKaesten(performance.now());      // NK14
  tierGeht=false;if(TIER.size&&lod<STUFEN){tiereMalen(CX,CY,Z,W,H);if(tierGeht){weiter=true;WG|=128}}      // G8: Rehe
  if(MEUTE.length&&lod<STUFEN){var tm=performance.now();meuteMalen(CX,CY,Z,W,H);M.meuteMs=performance.now()-tm}      // N10c2b1: Meute der Hatz
  if(RENNH&&lod<STUFEN){var tr=performance.now();if(RENNH.malen(RHAPI,CX,CY,Z,W,H)){weiter=true;WG|=256}M.rennhundeMs=performance.now()-tr}      // N12k2c1: Hunderennen (rennhunde.js)
  if(TSCH&&lod<STUFEN){var tt2=performance.now();if(TSCH.malen(RHAPI,CX,CY,Z,W,H)){weiter=true;WG|=512}M.tierschauMs=performance.now()-tt2}      // N12k3c2: Tiere in Menagerie und Beastrium (tierschau.js, nur Bauten im Bild)
  if(BUEHNE&&lod<STUFEN&&BUEHNE.malen(RHAPI,CX,CY,Z,W,H)){weiter=true;WG|=2048}
  var L12=NF&&nkLeute();if(SLEB&&lod<STUFEN&&(!L12||L12.rest('stadt'))){var tsl=performance.now();if(SLEB.malen(L12?NKLAPI:RHAPI,CX,CY,Z,W,H)){weiter=true;WG|=4096}M.stadtlebenMs=performance.now()-tsl;if(M.stadtlebenMs>(M.maxStadtlebenMs||0))M.maxStadtlebenMs=M.stadtlebenMs}      // LW6: Stadtbewohner (stadtleben.js)      // N12i2b: Figuren auf der Theaterbühne (theaterbuehne.js, nur Theater im Bild)
  if(NAHV&&VERKEHR&&lod<STUFEN&&(!L12||L12.rest('umland'))){var tnv=performance.now();if(NAHV.malen(L12?NKLAPI:RHAPI,CX,CY,Z,W,H)){weiter=true;WG|=8192}M.nahverkehrMs=performance.now()-tnv;if(M.nahverkehrMs>(M.maxNahverkehrMs||0))M.maxNahverkehrMs=M.nahverkehrMs}      // LW2b: Nahverkehr rund um die Orte (nahverkehr.js)
  if((WILD.length||TWELT&&TWELT.liste().length)&&lod<STUFEN){var tw=performance.now();if(TWELT){if(TWELT.malen(TWAPI,CX,CY,Z,W,H)){weiter=true;WG|=1024}M.wildSichtbar=TWELT.mess.sicht}else wildMalen(CX,CY,Z,W,H);M.wildMalMs=performance.now()-tw;if(M.wildMalMs>(M.maxWildMalMs||0))M.maxWildMalMs=M.wildMalMs}      // T1b: Wildtiere (stehen still)
  if(SUK)SUK.malen(CX,CY,Z,W,H,lod,lod<STUFEN);      // TF5: Suchtrupp mit Ochsenkarren (suchkarte.js, eigener Zeitgeber)
  if(WEGK)WEGK.malen(0,CX,CY,Z,W,H,lod,ruht);      // WL6: Versteck hinter der Straße
  if(VERKEHR&&NF&&nkReise());else if(VERKEHR&&lod<=VK_BIS){var tv=performance.now();verkehrMalen(CX,CY,Z,W,H,lod);verkehrFrage(CX,CY,hb,hh,ruht&&!(NF&&GA.bewegt()&&t0-vkLetzt<400)/* NK2b: beim Ziehen nicht in jedem Bild */);M.verkehrMalMs=performance.now()-tv;if(M.verkehrMalMs>(M.maxVerkehrMalMs||0))M.maxVerkehrMalMs=M.verkehrMalMs}else if(VERKEHR)M.verkehrSichtbar=0;      // N13d1: Reisende, Karren, Soldaten
  if(WEGK)WEGK.malen(1,CX,CY,Z,W,H,lod,ruht);      // WL6: Bande, Zeuge, Soldaten, Straßen beim Platzieren (wegkarte.js)
  if(NWEG)NWEG.malen(CX,CY,Z,W,H,lod,lod<STUFEN);      // NA9: Nacht und Trupp in Mänteln (nachtweg.js, eigener Zeitgeber), über allen Figuren
  if(geist&&lod<STUFEN){var tg=performance.now();geistMalen(CX,CY,Z,W,H);M.geistMs=performance.now()-tg;if(M.geistMs>(M.maxGeistMs||0))M.maxGeistMs=M.geistMs}      // N12fa: Geistervorschau
  if(ERAND&&lod<STUFEN){var te=performance.now();einflussMalen(CX,CY,Z,W,H);M.einflussMs=performance.now()-te}      // N17b: Rand des Einflussbereichs beim Bauen
  if(wzRahmen&&lod<STUFEN)rahmenMalen(CX,CY,Z,W,H);
  if(wzPfad&&lod<STUFEN)pfadMalen(CX,CY,Z,W,H);
  if(gelPlan&&lod<STUFEN)gelPlanMalen(CX,CY,Z,W,H);      // N11a3
  if(wzGel&&lod<STUFEN)gelMalen(CX,CY,Z,W,H);
  if(HWEG&&lod>=STUFEN&&!glob)HWEG.malen(HWAPI,CX,CY,Z,W,H,lod,ruht,hb,hh);      // N15d1: Handelswege unter den Ortsnamen
  if(N7A3C2&&!(lod>=STUFEN&&lod<=NAMEN_BIS&&!glob))M.namen=0;
  if(N7A3C2&&lod>=STUFEN&&lod<=NAMEN_BIS&&!glob){var tn=performance.now();namenMalen(CX,CY,Z,W,H,lod,ruht);M.namenMs=performance.now()-tn;if(M.namenMs>(M.maxNamenMs||0))M.maxNamenMs=M.namenMs}      // N7a3c2: Ortsnamen
  if(marke){var mx=marke.x+Math.round((cam.x-marke.x)/WX)*WX,mh=lod<STUFEN?hoeheBei(marke.x,marke.y):0;kreuz(((mx-marke.y)*32-CX)/Z+W/2,((mx+marke.y)*16-(mh==null?cam.z:mh)*8-CY)/Z+H/2)}
  if(SDK&&lod<STUFEN&&SDK.schild(W,H))weiter=true;      // SD6: Schild über dem gezeigten Haus
  if(hmarke&&lod<STUFEN&&!(SDK&&SDK.markeDa()))hausRahmen(CX,CY,Z,W,H);   // N9a2: „Show home“
  if(NF&&nkFrei&&SDK&&SDK.markeDa()&&!GA.flug())nkHausFrei();
  if(NF){GA.tonen(g,W,H);M.sichtbar=1;M.ersatz=GA.scharf()?0:1;M.veraltet=M.rand=0;M.fertig=gen>=0&&hatKam&&!M.ersatz&&!weiter;if(SB19&&!M.bereit&&!M.ersatz)GA.fertig();M.nkMs=performance.now()-t0;M.zeichnen++;M.zeichenMs+=M.nkMs;if(M.nkMs>M.maxZeichenMs)M.maxZeichenMs=M.nkMs;if(M.ersatz)setTimeout(plan,60);if(weiter)plan();return}      // NK2b
  if(GA)GA.nach(ersatz,LISTE.length,bekannt.size);
  M.sichtbar=LISTE.length;M.ersatz=ersatz;M.veraltet=veraltet;M.offen=OFFEN.slice();M.rand=randN;M.bilder=bilder.size;M.bytes=bytes;if(bytes>M.maxBytes)M.maxBytes=bytes;M.fertig=gen>=0&&hatKam&&LISTE.length>0&&!ersatz&&!veraltet&&!weiter;
  M.sb19.weiter=WG;if(M.fertig&&M.sb19.fertigMs==null)M.sb19.fertigMs=Math.round(t0);if(SB19&&!M.bereit&&gen>=0&&hatKam&&LISTE.length>0&&!ersatz&&!veraltet&&!(WG&1)){M.bereit=true;M.sb19.bereitMs=Math.round(t0)}   // SB19
  var ms=performance.now()-t0;M.zeichnen++;M.zeichenMs+=ms;if(ms>M.maxZeichenMs)M.maxZeichenMs=ms;
  if(weiter)plan()}
 // ── G4d Globus: Stufen (Halbmesser halbiert bis die Kugel passt), Bild aus dem Bildkern, das letzte Bild bleibt stehen, bis das neue da ist ──
 function globStufen(W,H){if(GA&&GA.sicht)return GA.stufen();var R=RG0,fit=.45*Math.min(W,H),L=[];while(R>fit*1.05){L.push(R);R/=2}L.push(fit);return L}
 function globR(){var L=globStufen(cv.width,cv.height);return L[Math.min(glob.g,L.length-1)]}
 function globusZeichnen(W,H,t0){var L=globStufen(W,H);if(glob.g>=L.length)glob.g=L.length-1;var R=L[glob.g],s=Math.max(2,Math.ceil(Math.sqrt(W*H/200000)));
  if(gimg){var k=R/gimg.R,w=gimg.w*gimg.s*k,h=gimg.h*gimg.s*k;g.drawImage(gimg.c,Math.round(W/2-w/2),Math.round(H/2-h/2),Math.round(w),Math.round(h))}
  var key=W+','+H+','+R.toFixed(2)+','+glob.lon.toFixed(5)+','+glob.lat.toFixed(5);
  if(gsch&&gsch.key===key){var al=(performance.now()-gsch.t)/EINBLENDEN_MS;g.globalAlpha=Math.max(0,Math.min(1,al));g.drawImage(gsch.c,Math.round(W/2-gsch.w*gsch.s/2),Math.round(H/2-gsch.h*gsch.s/2),gsch.w*gsch.s,gsch.h*gsch.s);g.globalAlpha=1;if(al<1)plan()}   // N7h3
  if(N7H3&&bk&&gen>=0){var jt=performance.now();if(key!==gsKey){gsKey=key;gsSeit=jt;if(gsWeg){bk.postMessage({art:'gscharf',an:false});gsWeg=''}}
   if(key===gimgKey&&!(gsch&&gsch.key===key)&&gsWeg!==key&&jt-zoomZeit>RUHE_MS&&zeiger.size<2){if(jt-gsSeit>=VERWEILEN_MS){gsWeg=key;
     bk.postMessage({art:'gscharf',an:true,gen:gen,nv:NV,key:key,W:W,H:H,R:R,lon:glob.lon,lat:glob.lat,sg:s,s:Math.max(1,Math.ceil(Math.sqrt(W*H/G_PUNKTE)))})}else setTimeout(plan,VERWEILEN_MS-(jt-gsSeit)+20)}}
  if(key!==gimgKey&&!globOffen&&bk&&gen>=0){globOffen=true;frage('globus',{W:W,H:H,R:R,lon:glob.lon,lat:glob.lat,s:s,fein:N7H3}).then(function(a){globOffen=false;
    if(!a.fehlt&&glob){var c=document.createElement('canvas');c.width=a.w;c.height=a.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.buf.buffer),a.w,a.h),0,0);
     gimg={c:c,w:a.w,h:a.h,s:s,R:R};gimgKey=key;M.globusUs=a.us;M.globusN++}plan()})}
  if(marke){var lo=marke.x/WX*ZP-glob.lon,la=(.5-marke.y/WY)*Math.PI,cl=Math.cos(glob.lat),sl=Math.sin(glob.lat),cla=Math.cos(la),sla=Math.sin(la);
   if(sl*sla+cl*cla*Math.cos(lo)>0)kreuz(W/2+R*cla*Math.sin(lo),H/2-R*(cl*sla-sl*cla*Math.cos(lo)))}
  if(wahl&&wahl.bereit&&key===gimgKey){var bb=wahl.bereit;wahl.bereit=null;bb()}
  M.globus=glob.g;M.sichtbar=1;M.ersatz=key===gimgKey?0:1;M.fertig=gen>=0&&key===gimgKey;if(SB19&&M.fertig&&!M.bereit){M.bereit=true;M.sb19.bereitMs=Math.round(t0)}   // SB19
  var ms=performance.now()-t0;M.zeichnen++;M.zeichenMs+=ms;if(ms>M.maxZeichenMs)M.maxZeichenMs=ms}
 // N9a2: Raute um ein Wohnhaus (Grundfläche w × h Felder ab x, y), dunkler Rand und helle Linie wie das Kreuz
 function hausRahmen(CX,CY,Z,W,H){var m=hmarke,ox=m.x+Math.round((cam.x-m.x)/WX)*WX,hh=hoeheBei(umX(Math.floor(m.x+m.w/2)),Math.floor(m.y+m.h/2));if(hh==null)hh=cam.z;
  var P=[[ox,m.y],[ox+m.w,m.y],[ox+m.w,m.y+m.h],[ox,m.y+m.h]].map(function(q){return[((q[0]-q[1])*32-CX)/Z+W/2,((q[0]+q[1])*16-hh*8-CY)/Z+H/2]});
  [['#2a0604',5],['#f4c8a0',2]].forEach(function(f){g.strokeStyle=f[0];g.lineWidth=f[1];g.beginPath();g.moveTo(P[0][0],P[0][1]);for(var i=1;i<4;i++)g.lineTo(P[i][0],P[i][1]);g.closePath();g.stroke()})}
 function kreuz(x,y){x=Math.round(x);y=Math.round(y);g.fillStyle='#2a0604';g.fillRect(x-6,y-2,13,5);g.fillRect(x-2,y-6,5,13);g.fillStyle='#f4c8a0';g.fillRect(x-5,y-1,11,3);g.fillRect(x-1,y-5,3,11)}
 function hoeheBei(x,y,echt){var p=bekannt.get((x>>6)*8192+(y>>6));if(!p)return null;if(!echt&&nkFlach())return 0;var i=Math.min(8,Math.round((x&63)/8)),j=Math.min(8,Math.round((y&63)/8));return p.hg[j*9+i]}
 // Bildschirmpunkt → Feld der Welt ohne Bildkern (Globus: Kugel umkehren; Karte: flach auf Kamerahöhe). null außerhalb der Kugel.
 function weltBei(cx,cy){if(GA&&GA.sicht)return GA.weltBei(cx,cy);var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),sx=(cx-r.left)*f-cv.width/2,sy=(cy-r.top)*f-cv.height/2;
  if(glob){var R=globR(),x=sx/R,y=-sy/R,q=x*x+y*y;if(q>=1)return null;var z=Math.sqrt(1-q),cl=Math.cos(glob.lat),sl=Math.sin(glob.lat),la=Math.asin(y*cl+z*sl),lo=glob.lon+Math.atan2(x,z*cl-y*sl);
   return{x:Math.floor(modu(lo/ZP,1)*WX),y:Math.max(0,Math.min(WY-1,Math.floor((.5-la/Math.PI)*WY)))}}
  var Z=zf(),PX=(cam.x-cam.y)*32+sx*Z,PY=(cam.x+cam.y)*16+sy*Z,u=(PX/32+PY/16)/2,v=(PY/16-PX/32)/2;
  return{x:Math.floor(umX(u)),y:Math.max(0,Math.min(WY-1,Math.floor(v)))}}
 // N7a3c2 (Thomas 25.11.2026): Ortsnamen in den Fernstufen. Der Bildkern nennt die Orte im Ausschnitt (frage „namen“, erst wenn die Hand ruht), hier wird jeder Name
 // einmal vorgezeichnet (Pergamentstreifen mit Rand, Tinte, Haupt-/Großstädte blutrot, Zusatz in heller Tinte; Schrift AT3 Text, Kanten hart auf Palettenfarben gerundet) und gemerkt (NBILD, höchstens NBILD_MAX), danach je Bild nur kopiert.
 // Staffel nach Größe (NAMEN_G, wie im Bildkern), Zusatz nur ⅟16–⅟32, größere Orte größere Schrift; größere zuerst, ein Name, der einen gesetzten überdeckt, fällt weg.
 var NAMEN=new Map(), NBILD=new Map(), NBILD_MAX=400, nFrage=null, nLetzt=null, nFont=null, NRECHT=[], NLISTE=[];
 // N7f3 (Schalter „Markets“): neben jedem gezeichneten Ortsnamen ein kleines Schild mit Hauptware (kurzer Name) und Preis-Ampel (Quadrat grün/ocker/blutrot).
 // Die fehlenden oder veralteten Schilder der Orte im Bild holt eine Sammelfrage beim Marktkern (erst wenn die Hand ruht, höchstens eine unterwegs);
 // jedes Schild wird einmal vorgezeichnet und gemerkt (SBILD), danach nur kopiert. Ein Schild, das einen Namen oder ein Schild überdeckt, fällt weg; der Name bleibt.
 var SART='markt';   // N15e5: Art der Schilder (markt | sucht)
 var HWEG=null, HWAPI=null;   // N15d1: Schicht „Trade routes“ (handelswege.js), Haken malen/tipp
 var MAERKTE=false, STEXT={}, SCHILD=new Map(), SBILD=new Map(), SBILD_MAX=400, sFrage=false, SRECHT=[], SFEHLT=[];
 function schildFarben(){var L=NFARB.slice(),A={cheap:'#4f7a2c',fair:'#a8822a',dear:NF.blut},P=typeof window!=='undefined'&&window.AT3_64,R={};
  for(var k in A){var v=parseInt(A[k].slice(1),16),r=v>>16,gg=(v>>8)&255,bb=v&255;if(P){var f=P.farbe(P.PALETTEN[P.PALETTE].farben[P.naechste(r,gg,bb,P.PALETTE)]);r=f[0];gg=f[1];bb=f[2]}R[k]='rgb('+r+','+gg+','+bb+')';L.push(r,gg,bb)}
  return{F:L,A:R}}
 var SF=null;
 function schildBild(e,px){var key=e.id+':'+e.amp+':'+px+':'+(e.ban|0),b=SBILD.get(key);if(b){SBILD.delete(key);SBILD.set(key,b);return b}
  if(!SF)SF=schildFarben();var t0=performance.now(),p=Math.max(13,px-4),fn=p+'px "AT3 Text",ui-monospace,monospace',txt=STEXT[e.id]||e.id,
   c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});x.font=fn;var w1=Math.ceil(x.measureText(txt).width),q=p-5,W=w1+q+9,H=p+4,
   bt=e.ban>0?(STEXT.__bann||'BANNED'):'',fb=Math.max(10,p-5)+'px "AT3 Text",ui-monospace,monospace',bw=0;if(bt){x.font=fb;bw=Math.ceil(x.measureText(bt).width)+8;W+=bw+3}   // N15e2b: rotes Siegel „banned“
  c.width=W;c.height=H;x=c.getContext('2d',{willReadFrequently:true});x.textBaseline='alphabetic';
  x.fillStyle=NF.rand;x.fillRect(0,0,W,H);x.fillStyle=NF.papier;x.fillRect(1,1,W-2,H-2);
  var qy=Math.round((H-q)/2);x.fillStyle=NF.tinte;x.fillRect(3,qy,q,q);x.fillStyle=SF.A[e.amp]||SF.A.fair;x.fillRect(4,qy+1,q-2,q-2);
  x.font=fn;x.fillStyle=NF.tinte;x.fillText(txt,q+6,Math.round(H/2+p*.32));
  if(bt){var bx=W-bw-3;x.fillStyle=NF.blut;x.fillRect(bx,2,bw,H-4);x.fillStyle=NF.papier;x.fillRect(bx+1,3,bw-2,1);x.fillRect(bx+1,H-4,bw-2,1);x.font=fb;x.fillText(bt,bx+4,Math.round(H/2+(p-5)*.34))}
  hart(x,W,H,SF.F);b={c:c,w:W,h:H};SBILD.set(key,b);if(SBILD.size>SBILD_MAX)SBILD.delete(SBILD.keys().next().value);
  var ms=performance.now()-t0;M.schildBilder=(M.schildBilder|0)+1;if(ms>(M.maxSchildBildMs||0))M.maxSchildBildMs=ms;return b}
 function schildFrage(){if(sFrage||!SFEHLT.length||!N15A)return;var L=SFEHLT.slice(0,256),tag=spTagM,g0=gen,sa=SART,id=++mkNr;sFrage=true;M.schildFragen=(M.schildFragen|0)+1;var tq=performance.now();
  L.forEach(function(k){var e=SCHILD.get(k);if(e)e.frag=tag;else SCHILD.set(k,{id:null,frag:tag})});
  mkF[id]=function(a){sFrage=false;if(!a||g0!==gen)return;if(sa!==SART){plan();return}/* N15d2: alte Schildart verwerfen */M.schildAntwortMs=performance.now()-tq;var S=a.schilder||[],da={};
   var BN={},Bq=N15E2B&&a.bann||[];for(var j=0;j+1<Bq.length;j+=2)BN[Bq[j]]=Bq[j+1];   // N15e2b: Zahl der Banne je Ort
   for(var i=0;i+3<S.length;i+=4){da[S[i]]=1;var e=SCHILD.get(S[i])||{};e.id=S[i+1];e.amp=S[i+2];e.p=S[i+3];e.ban=BN[S[i]]|0;e.frag=tag;SCHILD.set(S[i],e)}
   L.forEach(function(k){if(!da[k]){var e=SCHILD.get(k);if(e){e.id=null;e.frag=tag}}});if(SCHILD.size>NAMEN_MAX)SCHILD.delete(SCHILD.keys().next().value);M.schildOrte=SCHILD.size;if(GA)GA.k.neu=true/* GK40 */;plan()};
  mkTag(spTagM);if(!zumMarkt({art:'schilder',id:id,liste:L,sart:SART})){delete mkF[id];sFrage=false}}
 function schildDazu(o,x0,y0,b,R){var e=SCHILD.get(o.k);if(!e||e.frag<spTagM)SFEHLT.push(o.k);if(!e||!e.id)return;
  var s=schildBild(e,NAMEN_PX[o.g]||15),sx=x0+b.w+2,sy=y0+Math.round((b.h-s.h)/2),ok=true,j;
  if(sx+s.w>cv.width-2){sx=x0+Math.round((b.w-s.w)/2);sy=y0+b.h+1}
  for(j=0;j<R.length;j+=4)if(sx<R[j+2]&&sx+s.w>R[j]&&sy<R[j+3]&&sy+s.h>R[j+1]){ok=false;break}
  if(!ok){M.schildWeg=(M.schildWeg|0)+1;return}R.push(sx,sy,sx+s.w,sy+s.h);SRECHT.push(sx,sy,sx+s.w,sy+s.h,o.k);g.drawImage(s.c,sx,sy);M.schilder=(M.schilder|0)+1}
 function schildBei(px,py){for(var j=0;j<SRECHT.length;j+=5)if(px>=SRECHT[j]-4&&px<SRECHT[j+2]+4&&py>=SRECHT[j+1]-4&&py<SRECHT[j+3]+4)return SRECHT[j+4];return -1}
 function namenFrage(lod,CX,CY,hb,hh){var x0=1e18,x1=-1e18,y0=1e18,y1=-1e18,ex=[-1,1,1,-1],ey=[-1,-1,1,1],q=1.25;
  for(var i=0;i<4;i++){var a=(CX+ex[i]*hb*q)/32,b=(CY+ey[i]*hh*q)/16,wx=(a+b)/2,wy=(b-a)/2;if(wx<x0)x0=wx;if(wx>x1)x1=wx;if(wy<y0)y0=wy;if(wy>y1)y1=wy}
  var L=nLetzt;if(L&&L.lod===lod&&L.gen===gen&&x0>=L.x0&&x1<=L.x1&&y0>=L.y0&&y1<=L.y1)return;if(nFrage)return;
  var w=(x1-x0)*.25,h=(y1-y0)*.25,R={lod:lod,gen:gen,x0:x0-w,x1:x1+w,y0:Math.max(0,y0-h),y1:Math.min(WY,y1+h),zus:lod<=NAMEN_ZUS};nFrage=R;M.namenFragen=(M.namenFragen|0)+1;var tq=performance.now();
  frage('namen',R).then(function(a){nFrage=null;if(a.fehlt||R.gen!==gen)return;M.namenAntwortMs=performance.now()-tq;M.namenUs=a.us;var L=a.namen||[];
   for(var i=0;i<L.length;i++){var e=L[i],o=NAMEN.get(e[0]);if(!o){o={k:e[0],x:e[1],y:e[2],g:e[3],h:e[4],name:e[5],zus:undefined};NAMEN.set(e[0],o);if(NAMEN.size>NAMEN_MAX)NAMEN.delete(NAMEN.keys().next().value)}
    if(e[6]!==undefined)o.zus=e[6]}
   M.namenOrte=NAMEN.size;nLetzt=R;plan()})}
 function schriftDa(){if(nFont)return true;var d=typeof document!=='undefined'?document:null;if(!d||!d.fonts||!d.fonts.check){nFont=true;return true}
  if(d.fonts.check('16px "AT3 Text"')){nFont=true;return true}if(nFont!==false){nFont=false;d.fonts.load('16px "AT3 Text"').then(function(){nFont=true;plan()},function(){nFont=true;plan()})}return false}
 function namenBild(o,mitZ){var key=o.k+(mitZ?'z':'n'),b=NBILD.get(key);if(b){NBILD.delete(key);NBILD.set(key,b);return b}
  var t0=performance.now(),px=NAMEN_PX[o.g]||15,pz=Math.max(15,px-3),fn=function(p){return p+'px "AT3 Text",ui-monospace,monospace'},
   c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});x.font=fn(px);var w1=Math.ceil(x.measureText(o.name).width),w2=0,zt=mitZ&&o.zus?o.zus:'';
  if(zt){x.font=fn(pz);w2=Math.ceil(x.measureText(zt).width)}
  var pad=5,W=w1+w2+2*pad,H=px+6;c.width=W;c.height=H;x=c.getContext('2d',{willReadFrequently:true});x.textBaseline='alphabetic';
  var base=Math.round(H/2+px*.32),gross=o.g>=6;
  x.fillStyle=NF.rand;x.fillRect(0,0,W,H);x.fillStyle=NF.papier2;x.fillRect(1,1,W-2,H-2);x.fillStyle=NF.papier;x.fillRect(2,2,W-4,H-4);
   x.font=fn(px);x.fillStyle=gross?NF.blut:NF.tinte;x.fillText(o.name,pad,base);if(zt){x.font=fn(pz);x.fillStyle=NF.tinte2;x.fillText(zt,pad+w1,base)}
  hart(x,W,H);b={c:c,w:W,h:H};NBILD.set(key,b);if(NBILD.size>NBILD_MAX)NBILD.delete(NBILD.keys().next().value);
  var ms=performance.now()-t0;M.namenBilder=(M.namenBilder|0)+1;if(ms>(M.maxNamenBildMs||0))M.maxNamenBildMs=ms;return b}
 // Kantenglättung der Schrift weg: jeder Bildpunkt ganz oder gar nicht, Farbe die nächste der verwendeten Farben (keine Zwischenfarben)
 function hart(x,W,H,F0){var D=x.getImageData(0,0,W,H),p=D.data,F=F0||NFARB;for(var i=0;i<p.length;i+=4){if(p[i+3]<128){p[i+3]=0;continue}p[i+3]=255;
   var bi=0,bd=1e9;for(var q=0;q<F.length;q+=3){var dr=p[i]-F[q],dg=p[i+1]-F[q+1],db=p[i+2]-F[q+2],dd=dr*dr*3+dg*dg*6+db*db;if(dd<bd){bd=dd;bi=q}}p[i]=F[bi];p[i+1]=F[bi+1];p[i+2]=F[bi+2]}x.putImageData(D,0,0)}
 function namenMalen(CX,CY,Z,W,H,lod,ruht){var gmin=NAMEN_G[lod];if(!gmin)return;if(bk&&gen>=0&&ruht)namenFrage(lod,CX,CY,W/2*Z,H/2*Z);else if(!ruht)setTimeout(plan,RUHE_MS);
  SRECHT.length=0;SFEHLT.length=0;M.schilder=0;M.schildWeg=0;if(!NAMEN.size||!schriftDa())return;var L=NLISTE,R=NRECHT,mitZ=lod<=NAMEN_ZUS,i,j,n=0,weg=0,ts=0;L.length=0;R.length=0;
  NAMEN.forEach(function(o){if(o.g<gmin)return;var mx=o.x+Math.round((cam.x-o.x)/WX)*WX,sx=((mx-o.y)*32-CX)/Z+W/2,sy=((mx+o.y)*16-CY)/Z+H/2;
   if(sx<-200||sx>W+200||sy<-60||sy>H+100)return;L.push({o:o,sx:sx,top:sy-o.h*32/Z,bot:sy+o.h*32/Z})});
  L.sort(function(a,b){return b.o.g-a.o.g||a.o.k-b.o.k});
  var tA=performance.now(),spaeter=false;for(i=0;i<L.length;i++){var e=L[i],zk=e.o.k+(mitZ&&e.o.zus?'z':'n');if(!NBILD.has(zk)&&performance.now()-tA>NAMEN_ANTEIL){spaeter=true;continue}var b=namenBild(e.o,mitZ&&e.o.zus),x0=Math.round(e.sx-b.w/2),y0=Math.round(e.top-b.h-2),ok=true;if(y0<3&&e.bot>b.h+3)y0=3;var hw=e.o.h*64/Z;if(e.sx+hw>0&&e.sx-hw<W)x0=Math.max(3,Math.min(W-3-b.w,x0));   // Ort größer als das Bild: Name bleibt am Rand sichtbar
  
   for(j=0;j<R.length;j+=4)if(x0<R[j+2]&&x0+b.w>R[j]&&y0<R[j+3]&&y0+b.h>R[j+1]){ok=false;break}
   if(!ok){weg++;continue}R.push(x0,y0,x0+b.w,y0+b.h);g.drawImage(b.c,x0,y0);n++;if(MAERKTE){var t1=performance.now();schildDazu(e.o,x0,y0,b,R);ts+=performance.now()-t1}}
  if(MAERKTE){M.schildMs=ts;if(ts>(M.maxSchildMs||0))M.maxSchildMs=ts;if(ruht)schildFrage()}
  if(spaeter)setTimeout(plan,0);M.namen=n;M.namenWeg=weg}

 // ── N13d1 Verkehr (Schalter „Traffic“, 29.11.2026): Reisende, Karren, Karawanen und Soldaten im Ausschnitt. Der Weltkern (verkehr.js) nennt auf Nachfrage die Reisen
 // im Rechteck mit Lage, Richtung und Restzeit bis zum nächsten Ort; hier gleitet jede Reise mit ihrer Geschwindigkeit weiter (Uhr × Tempo), bis die nächste
 // Antwort kommt (höchstens eine Frage unterwegs, neu nach VK_NEU ms oder wenn der Ausschnitt wechselt, nur wenn die Hand ruht). Nahstufen (1× … ⅛): Bild der
 // Arbeiterfigur (figur-arbeiter) bzw. des Ochsenkarrens (karren-ochse) je Richtung, Soldaten mit kleinem roten Wimpel; Fernstufen ⅟16 … ⅟512: vorgezeichnete Punkte
 // je Art (einmal gebaut, Palettenfarben). Eigener Zeitgeber (VK_MS), „fertig“ bleibt unberührt. Kosten: nur die Reisen im Bild (höchstens 3.000 je Antwort).
 var VERKEHR=false, VKL=[], vkT=0, vkTempo=0, vkFrage=false, vkLetzt=0, vkKey='', vkTimer=0, VK_BIS=9, VK_NEU=1000, VK_MS=80, VPKT=null, VWIMPEL=null;
 var N13D=!/[?&]n13d=0/.test(location.search||'');
 function vkPunkte(){if(VPKT)return VPKT;var P=S.PALETTEN[S.PALETTE].farben,f=function(r,gg,b){return P[S.naechste(r,gg,b,S.PALETTE)]},rand=f(36,20,10);
  var farb=[f(120,84,52),f(196,150,62),f(70,98,140),f(168,120,40),f(140,20,14)];   // zu Fuß, Karren, Reiter, Karawane, Soldaten (Vorschlag)
  VPKT=[3,2].map(function(r){return farb.map(function(fa){var c=document.createElement('canvas'),d=r*2+2;c.width=c.height=d;var q=c.getContext('2d');q.fillStyle=rand;q.fillRect(0,0,d,d);q.fillStyle=fa;q.fillRect(1,1,d-2,d-2);return c})});
  var w=document.createElement('canvas');w.width=7;w.height=9;var q=w.getContext('2d');q.fillStyle=rand;q.fillRect(0,0,1,9);q.fillStyle=farb[4];q.fillRect(1,0,6,4);q.fillStyle=rand;q.fillRect(1,4,6,1);VWIMPEL=w;return VPKT}
 function vkDaten(a,t){var b=a.buf,n=b[0]|0,L=new Array(n),k,alt=null;if(brAn()&&VKL.length){alt=new Map();VKL.forEach(function(e){if(e.bx!=null)alt.set(e.platz+':'+e.kenn,e)})}   // N11b5b: oben/unten der Reisenden über die neue Antwort mitnehmen
  for(var i=0;i<n;i++){k=1+i*9;L[i]={platz:b[k],kenn:b[k+1],x0:b[k+2]+.5,y0:b[k+3]+.5,vx:b[k+4]/1000,vy:b[k+5]/1000,rest:b[k+6],m:b[k+7],re:a.reich&&a.reich[i]||0,an:b[k+8],sx:-1e9,sy:0,x:0,y:0};if(alt){var q=alt.get(L[i].platz+':'+L[i].kenn);if(q){L[i].ob=q.ob;L[i].bx=q.bx;L[i].by=q.by}}}
  L.sort(function(p,q){return(p.x0+p.y0)-(q.x0+q.y0)});vkZugPaar(L);VKL=L;vkT=t;vkTempo=a.tempo||0;M.verkehr=n;M.verkehrZellen=a.zellen;M.verkehrArbeit=a.arbeit;M.verkehrVoll=!!a.voll;M.verkehrZuGross=!!a.zuGross;M.verkehrFragen=(M.verkehrFragen|0)+1;
  if(FOLGE){var da=false;for(var j=0;j<n;j++)if(L[j].platz===FOLGE.platz&&L[j].kenn===FOLGE.kenn){da=true;break}if(da)FOLGE.fehlt=0;else if(!FOLGE.fehlt++&&o.beiFolge)o.beiFolge({platz:FOLGE.platz,kenn:FOLGE.kenn,fehlt:true})}}
 // ── N13d2a Banner und Verfolgen (29.11.2026): Karawanen und Truppen tragen das Banner ihrer Herrschaft (Reichsfarbe der Heimat aus dem Weltkern, Merkmal Bits 16–23,
 // Farbe wie auf der Reichskarte, Vasall mit hellem Saum). Truppen: Schwalbenschwanz an der Stange, Karawanen: Rechteckfahne mit Fransen. Je Farbe und Größe einmal
 // vorgezeichnet (Palette A). „Follow“: die Kamera folgt der Reise (Lage wie beim Malen aus der letzten Antwort weitergeglitten), Ziehen der Karte beendet das Folgen,
 // fehlt die Reise in einer Antwort, fragt das Spiel nach (beiFolge) und meldet die Ankunft. Notausschalter ?n13d2=0 (keine Banner, kein Folgen).
 var N13D2=N13D&&!/[?&]n13d2=0/.test(location.search||''), VK_BANNER_BIS=7, VBAN=new Map(), VRING=null, FOLGE=null;
 function vkBanner(m,klein){var c=(m>>16)&127;if(!c)return null;var key=c*4+(klein?2:0)+(m&4?1:0)+(m&(1<<23)?8:0),b=VBAN.get(key);if(b)return b;
  var P=S.PALETTEN.A.farben,F=P[c-1],f=function(r,gg,bb){return P[S.naechste(r,gg,bb,'A')]},rand=f(36,20,10),saum=m&(1<<23)?f(226,210,170):f(150,120,60),sold=!!(m&4);
  b=document.createElement('canvas');var q=b.getContext('2d');
  if(klein){b.width=7;b.height=9;q.fillStyle=rand;q.fillRect(0,0,1,9);q.fillStyle=F;q.fillRect(1,0,6,4);if(sold){q.clearRect(5,1,2,2);q.clearRect(6,0,1,4)}q.fillStyle=saum;q.fillRect(1,4,sold?4:6,1)}
  else{b.width=10;b.height=14;q.fillStyle=rand;q.fillRect(0,0,1,14);q.fillRect(0,0,2,1);q.fillStyle=F;
   if(sold){q.fillRect(1,1,9,5);q.clearRect(7,3,3,1);q.clearRect(8,2,2,3);q.clearRect(9,1,1,5);q.fillStyle=saum;q.fillRect(1,1,6,1);q.fillStyle=rand;q.fillRect(1,6,6,1)}   // Schwalbenschwanz
   else{q.fillRect(1,1,7,6);q.fillStyle=saum;q.fillRect(1,1,7,1);q.fillStyle=rand;for(var k=0;k<7;k+=2)q.fillRect(1+k,7,1,1)}}   // Rechteckfahne mit Fransen
  VBAN.set(key,b);return b}
 function vkRing(){if(VRING)return VRING;var P=S.PALETTEN.A.farben,c=document.createElement('canvas');c.width=c.height=14;var q=c.getContext('2d');q.strokeStyle=P[S.naechste(236,206,96,'A')];q.lineWidth=1;q.strokeRect(1.5,1.5,11,11);q.strokeStyle=P[S.naechste(36,20,10,'A')];q.strokeRect(.5,.5,13,13);return VRING=c}
 function folgeKamera(){if(!FOLGE||!VERKEHR||cam.lod>VK_BIS)return;var t=performance.now(),dt=(t-vkT)*.02*vkTempo;
  for(var i=0;i<VKL.length;i++){var e=VKL[i];if(e.platz!==FOLGE.platz||e.kenn!==FOLGE.kenn)continue;var d=Math.min(dt,e.rest),x=e.x0+e.vx*d,y=e.y0+e.vy*d;
   cam.x=umX(x);cam.y=halteY(y);blick();M.folgeX=cam.x;M.folgeY=cam.y;return}}
 function folgen(v){if(!N13D2||!v){var war=!!FOLGE;FOLGE=null;M.folge=null;if(war)plan();return null}FOLGE={platz:v.platz|0,kenn:v.kenn|0,fehlt:0};M.folge=FOLGE;
  if(SUK)SUK.folgen(false);      // TF5
  if(NWEG)NWEG.folgen(false);      // NA9
  if(WEGK)WEGK.folgen(false);      // NK15
  if(v.x!=null&&v.y!=null){cam.x=umX(+v.x);cam.y=halteY(+v.y);blick()}vkLetzt=0;plan();return FOLGE}
 // ── N13d2b Figurenblätter und Gruppen (29.11.2026): statt der Arbeiterfigur trägt jede Reise das Blatt ihres Grunds (figur-reise-<grund>-a/b), Soldaten das ihrer
 // Truppenart (figur-truppe-<art>-a/b, Merkmal Bits 24–26), Rekruten das der Dorfleute; Gladiatorenoptik aus 1.0 (tools/at3-n13d2b-figuren-holen.cjs), je Blatt zwei Leute
 // gegen Wiederholung. Gruppen in den Nahstufen: Truppen zeigen so viele Figuren wie Mann, höchstens VK_GR_MAX, in Zweierreihen hinter dem Anführer; Karawanen den Karren
 // mit zwei Leuten, Karren einen Fuhrmann. Lage der Gruppe je Blickrichtung einmal vorgerechnet und nach Tiefe sortiert (hinten zuerst), Bilder je Blatt einmal gebaut.
 // LW8: VK_GR_BILD aus den Obergrenzen des Master-Editors (localStorage at3.lw8.obergrenzen, verkehrPc/verkehrHandy, Handy = grober Zeiger und kleiner Schirm wie stadtleben.js),
 // sonst 1200; im offenen Spiel sofort (Ereignis 'storage'). Notausschalter ?lw8=0.
 function lw8Verkehr(){var n=1200;if(/[?&]lw8=0\b/.test(location.search||''))return n;try{var g=JSON.parse(localStorage.getItem('at3.lw8.obergrenzen')||'null'),h=!!(matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900),
  v=g?+(h?g.verkehrHandy:g.verkehrPc):NaN;if(isFinite(v))n=Math.max(0,Math.min(4000,Math.round(v)))}catch(e){}M.vkGrenze=n;return n}
 try{addEventListener('storage',function(e){if(e.key==='at3.lw8.obergrenzen'){VK_GR_BILD=lw8Verkehr();plan()}})}catch(e){}
 // Höchstens VK_GR_BILD Zusatzfiguren je Bild (darüber nur die Anführer). Zahlen Vorschläge (Regel 11). Notausschalter ?n13d2b=0 (Arbeiterfigur und Einzelbild wie N13d2a).
 var N13D2B=N13D&&!/[?&]n13d2b=0/.test(location.search||''), VK_GR_MAX=6, VK_GR_BILD=lw8Verkehr(), VK_GR_D=.38, VK_GR_Q=.26, FIGB=null, VGR={}, FIG_NEU=false;
 var VK_GRUND=['trade','supply','tax','arena','faith','politics','village'], VK_TRUPPE=['legion','levy','company','temple-guard','warband','gang'];
 function figBilder(objekte){FIGB=null;if(!N13D2B||!objekte)return;var F={},n=0;
  VK_GRUND.map(function(g){return'reise-'+g}).concat(VK_TRUPPE.map(function(g){return'truppe-'+g})).forEach(function(b){F[b]=['a','b'].map(function(v){var ob=objekte['figur-'+b+'-'+v];if(!ob||!ob.bild)return null;n++;
   var L=[];for(var r=0;r<4;r++){var bb=S.richtungsBild(ob,r)||ob.bild,c=S.zuCanvas(bb,S.PALETTE);L.push({c:c,w:bb.w,h:bb.h,ax:bb.ax,ay:bb.ay})}return L}).filter(Boolean);if(!F[b].length)delete F[b]});
  if(n)FIGB=F;M.figurBlaetter=n}
 function vkBlatt(m){if(!FIGB)return null;var B;if(m&4)B=((m>>3)&7)===3?FIGB['reise-village']:FIGB['truppe-'+VK_TRUPPE[((m>>24)&7)-1]];else{var g=(m>>3)&7;B=FIGB['reise-'+(g<7?VK_GRUND[g]:'village')]}return B||null}
 // Plätze der Gruppe (Feldbruchteile) je Richtung (0 +x, 1 +y, 2 −y, 3 −x wie dir) und Art: t 0 Figur, 1 Karren; k Nummer der Figur; nach Tiefe sortiert
 function vkGruppe(dir,art,n){var key=dir*64+art*16+n,G=VGR[key];if(G)return G;var ux=dir===0?1:dir===3?-1:0,uy=dir===1?1:dir===2?-1:0,qx=-uy,qy=ux,L=[];
  if(art===0){L.push({t:0,k:0,x:0,y:0});for(var k=1;k<n;k++){var r=Math.ceil(k/2),s=n-1===k&&k%2?0:k%2?-1:1;L.push({t:0,k:k,x:-ux*VK_GR_D*r+qx*VK_GR_Q*s,y:-uy*VK_GR_D*r+qy*VK_GR_Q*s})}}
  else{L.push({t:1,k:0,x:0,y:0});L.push({t:0,k:1,x:qx*VK_GR_Q*1.6-ux*.12,y:qy*VK_GR_Q*1.6-uy*.12});if(art===2)L.push({t:0,k:2,x:-ux*VK_GR_D*1.6,y:-uy*VK_GR_D*1.6})}
  L.forEach(function(p){p.sx=(p.x-p.y)*32;p.sy=(p.x+p.y)*16});L.sort(function(a,b){return(a.x+a.y)-(b.x+b.y)});return VGR[key]=L}
 function vkFigur(B,sx,sy,Z){g.drawImage(B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)))}
 // ── LW3b Karawane als Zug (13.12.2026): Nahstufen: Händler vorn (Blatt des Grunds), dahinter so viele Ochsenkarren (karren-ochse, die vorhandenen Ochsen, Regel 22)
 // wie das Merkmal sagt (Bits 8–10 aus verkehr.js, nach Größe der Heimat, 0 = 2), neben jedem Ochsen ein Fuhrmann; der Zug liegt entlang der Fahrtrichtung (seit LW1a
 // der Straße), Höhe je Teil aus dem Boden, nach Tiefe sortiert. Der Begleitschutz (N13c, gleiche Route, Abfahrt und Art, also gleiche Lage) wird je Antwort einmal
 // zugeordnet und hinter dem Zug gezeigt (Steuerzug: knapp dahinter). Banner beim Händler, ohne Reichsfarbe eine Kaufmannsfahne. Fernstufen: eigener Punkt (drei Wagen
 // in einer Reihe) mit Fransenfahne auf allen Stufen mit Verkehr. Alles je Größe einmal vorgezeichnet, je Zug nur Rechnen. Zusatzfiguren zählen bei VK_GR_BILD mit.
 // Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw3b=0 (Karren mit zwei Leuten wie N13d2b, Begleitschutz auf dem Zug).
 var LW3B=N13D&&!/[?&]lw3b=0/.test(location.search||''), ZUG_KOPF=1, ZUG_ABST=.95, ZUG_FUHR=.55, ZUG_SEITE=.42, ZUG_LUECKE=.35, VKAR=null, VZFAHNE=new Map(), VZRICHT=new Map();
 function vkZugN(m){return((m>>8)&7)||2}
 function vkIstZug(m){return LW3B&&(m&3)===3&&!(m&4)}
 function vkZugPaar(L){if(!LW3B)return;var Q=new Map(),i,e,z;
  for(i=0;i<L.length;i++){e=L[i];if(!(e.m&4)){var k=e.x0+':'+e.y0+':'+e.vx+':'+e.vy;if(!Q.has(k))Q.set(k,e)}}
  for(i=0;i<L.length;i++){e=L[i];if(!(e.m&4)||((e.m>>3)&7)!==2)continue;z=Q.get(e.x0+':'+e.y0+':'+e.vx+':'+e.vy);if(z)e.hinter=vkIstZug(z.m)?ZUG_KOPF+vkZugN(z.m)*ZUG_ABST+ZUG_LUECKE:.7}
  M.zugBegleit=0;for(i=0;i<L.length;i++)if(L[i].hinter)M.zugBegleit++}
 function vkZugRicht(e){var v=Math.hypot(e.vx,e.vy),k=e.platz+':'+e.kenn;if(v>0){var r=[e.vx/v,e.vy/v];if(VZRICHT.size>4000)VZRICHT.clear();VZRICHT.set(k,r);return r}return VZRICHT.get(k)||[1,0]}
 // Zug malen: (sx,sy) Händler mit Gang, (wx,wy) ohne Gang für die Karren, (x,y,h) Lage und Höhe des Händlers. Rückgabe: Bild des Händlers (für die Höhe des Banners)
 function vkZug(e,sx,sy,wx,wy,x,y,h,Z,FB){var n=vkZugN(e.m),r=vkZugRicht(e),ux=r[0],uy=r[1],qx=-uy,qy=ux,dir=Math.abs(ux)>=Math.abs(uy)?(ux>0?0:3):(uy>0?1:2),KB=KBILD&&KBILD[dir],T=[{t:0,k:0,ox:0,oy:0}],hl=hoeheBei(umX(Math.floor(x)),Math.floor(y));
  if(qx+qy<0){qx=-qx;qy=-qy}if(hl==null)hl=h;   // Fuhrleute auf der Seite zum Betrachter; Höhe der Teile gegen den Boden unter dem Händler (nicht das Brückendeck)

  for(var k=0;k<n;k++){var b=ZUG_KOPF+k*ZUG_ABST,f=b-ZUG_FUHR;T.push({t:1,k:k,ox:-ux*b,oy:-uy*b});T.push({t:0,k:k+1,ox:-ux*f+qx*ZUG_SEITE,oy:-uy*f+qy*ZUG_SEITE})}
  T.sort(function(a,c){return(a.ox+a.oy)-(c.ox+c.oy)});
  for(var i=0;i<T.length;i++){var p=T[i],dx=(p.ox-p.oy)*32/Z,dy=(p.ox+p.oy)*16/Z;if(p.ox||p.oy){var h2=hoeheBei(umX(Math.floor(x+p.ox)),Math.floor(y+p.oy));if(h2!=null)dy-=(h2-hl)*8/Z}
   if(p.t){if(KB)vkFigur(KB,wx+dx,wy+dy,Z)}else{var V=FB[(e.kenn+p.k)&(FB.length-1)];vkFigur(V[dir],sx+dx,sy+dy,Z)}}
  M.zugSichtbar=(M.zugSichtbar|0)+1;return FB[e.kenn&(FB.length-1)][dir]}
 // Fransenfahne der Karawane: mit Reichsfarbe groß wie N13d2a, klein mit Fransen; ohne Reichsfarbe Ocker (Kaufmannsfahne)
 function vkZugFahne(m,klein){var c=(m>>16)&127,v=m&(1<<23)?1:0,key=c*4+v*2+(klein?1:0),b=VZFAHNE.get(key);if(b)return b;
  if(c&&!klein){b=vkBanner(m,false);if(b)VZFAHNE.set(key,b);return b}
  var P=S.PALETTEN.A.farben,f=function(r,gg,bb){return P[S.naechste(r,gg,bb,'A')]},rand=f(36,20,10),F=c?P[c-1]:f(176,128,52),saum=v?f(226,210,170):f(150,120,60);
  b=document.createElement('canvas');var q=b.getContext('2d'),k;
  if(klein){b.width=8;b.height=10;q.fillStyle=rand;q.fillRect(0,0,1,10);q.fillStyle=F;q.fillRect(1,0,7,4);q.fillStyle=saum;q.fillRect(1,0,7,1);q.fillStyle=rand;for(k=0;k<7;k+=2)q.fillRect(1+k,4,1,2)}
  else{b.width=10;b.height=14;q.fillStyle=rand;q.fillRect(0,0,1,14);q.fillRect(0,0,2,1);q.fillStyle=F;q.fillRect(1,1,7,6);q.fillStyle=saum;q.fillRect(1,1,7,1);q.fillStyle=rand;for(k=0;k<7;k+=2)q.fillRect(1+k,7,1,1)}
  VZFAHNE.set(key,b);return b}
 // Punkt der Karawane in den Fernstufen: drei Wagen in einer Reihe, vorn heller (Händler), je Größe einmal gebaut (Palettenfarben)
 function vkKarPunkt(i){if(!VKAR){var P=S.PALETTEN[S.PALETTE].farben,f=function(r,gg,b){return P[S.naechste(r,gg,b,S.PALETTE)]},rand=f(36,20,10),fa=f(168,120,40),hell=f(214,178,104);
  VKAR=[3,2].map(function(s2){var c=document.createElement('canvas');c.width=3*(s2+1)+1;c.height=s2+2;var q=c.getContext('2d');q.fillStyle=rand;q.fillRect(0,0,c.width,c.height);for(var k=0;k<3;k++){q.fillStyle=k?fa:hell;q.fillRect(1+k*(s2+1),1,s2,s2)}return c})}return VKAR[i]}
 function verkehrFrage(CX,CY,hb,hh,ruht){if(vkFrage||!ruht||!o.verkehrFrage)return;var R=512,PX0=CX-hb-R,PX1=CX+hb+R,PY0=CY-hh-R,PY1=CY+hh+R*4,uu=[],vv=[];   // Rand: eine Figur am Bildrand, Berge heben das Bild
  [[PX0,PY0],[PX1,PY0],[PX0,PY1],[PX1,PY1]].forEach(function(p){uu.push((p[0]/32+p[1]/16)/2);vv.push((p[1]/16-p[0]/32)/2)});
  var u0=Math.floor(Math.min.apply(null,uu)),u1=Math.ceil(Math.max.apply(null,uu)),v0=Math.max(0,Math.floor(Math.min.apply(null,vv))),v1=Math.min(WY-1,Math.ceil(Math.max.apply(null,vv)));
  var r={x0:umX(u0),w:u1-u0,y0:v0,y1:v1},key=r.x0+':'+r.w+':'+r.y0+':'+r.y1,t=performance.now();if(FOLGE&&t-vkLetzt<VK_NEU)key=vkKey;/* N13d2a: beim Folgen höchstens eine Frage je VK_NEU */if(key===vkKey&&t-vkLetzt<VK_NEU){if(!vkTimer&&VKL.length===0)vkTimer=setTimeout(function(){vkTimer=0;plan()},VK_NEU);return}
  vkFrage=true;vkLetzt=t;var tq=t;o.verkehrFrage(r).then(function(a){vkFrage=false;if(!VERKEHR||!a)return;vkKey=key;vkDaten(a,performance.now());M.verkehrAntwortMs=performance.now()-tq;plan()},function(){vkFrage=false})}
 function verkehrMalen(CX,CY,Z,W,H,lod){if(FIG_NEU){FIG_NEU=false;figBilder(FOBJ)}M.verkehrSchiffe=0;M.zugSichtbar=0;var t=performance.now(),dt=(t-vkT)*.02*vkTempo,nah=lod<STUFEN,n=0,nG=0,PK=vkPunkte()[lod<=6?0:1],geht=false,GA=nah?gang():null;
  for(var i=0;i<VKL.length;i++){var e=VKL[i],d=Math.min(dt,e.rest),x=e.x0+e.vx*d,y=e.y0+e.vy*d;if(d<e.rest&&(e.vx||e.vy))geht=true;e.x=x;e.y=y;if(e.hinter){var ur=vkZugRicht(e);x-=ur[0]*e.hinter;y-=ur[1]*e.hinter}x+=Math.round((cam.x-x)/WX)*WX;e.sx=-1e9;   // LW3b: Begleitschutz hinter dem Zug
   
   var h=nah?hoeheBei(umX(Math.floor(x)),Math.floor(y)):0;if(h==null)h=cam.z;if(nah&&(brAn()||e.ob)){ebeneF(e,umX(Math.floor(e.x)),Math.floor(e.y));if(e.ob)h=figH(e,x,y,h)}var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2;if(sx<-64||sy<-64||sx>W+64||sy>H+64)continue;
   var SCH=nah&&(e.m&32768)&&meerBei(umX(Math.floor(e.x)),Math.floor(e.y))?schiff():null;   // B12: Schiff nur über dem Meer (Biom aus dem Bildkern, bodenbild.js kunde); der Seeweg läuft als Gerade von Hafen zu Hafen, über Land geht die Figur wie bisher
   var sx0=sx,sy0=sy;if(GA&&!SCH){e.ga=((e.m>>>27)&15)-1;if(e.ga<0&&e.m&4)e.ga=9;var gl=GA.lage(e,0x60000000+e.platz,t,vkTempo>0&&d<e.rest&&!!(e.vx||e.vy));sx+=((gl.ox-gl.oy)*32+gl.schl)/Z;sy+=((gl.ox+gl.oy)*16-gl.bob)/Z;if(gl.gleitet)geht=true}      // BW0
   e.sx=sx;e.sy=sy;n++;var p=e.m&3,sold=e.m&4;
   if(FOLGE&&e.platz===FOLGE.platz&&e.kenn===FOLGE.kenn){var rk=vkRing();g.drawImage(rk,Math.round(sx-rk.width/2),Math.round(sy-rk.height/2))}   // N13d2a: Rahmen unter der verfolgten Reise
   if(SCH){var sd=e.vx>0?0:e.vx<0?3:e.vy>0?1:2,SB=NK13B?null:SCH.bild(sd,schiffFarbe);M.verkehrSchiffe=(M.verkehrSchiffe|0)+1;if(NK13B)schiffAlt(e,sd,sx,sy,Z,t,vkTempo>0&&d<e.rest&&!!(e.vx||e.vy));if(SB)vkFigur(SB,sx,sy,Z);var bs=N13D2?vkBanner(e.m,false):null;if(bs&&SB)g.drawImage(bs,Math.round(sx),Math.round(sy-(SB.ay-2)/Z-bs.height))}   // B12: Schiff mit Banner am Mast
   else if(nah){var dir=e.vx>0?0:e.vx<0?3:e.vy>0?1:2,B=(p===1||p===3)&&!sold?(KBILD&&KBILD[dir]):(PBILD&&PBILD[dir]),FB=N13D2B?vkBlatt(e.m):null;
    if(FB&&vkIstZug(e.m)&&KBILD&&nG<VK_GR_BILD){B=vkZug(e,sx,sy,sx0,sy0,x,y,h,Z,FB);nG+=2*vkZugN(e.m)}   // LW3b
    else if(FB){var art=sold?0:p===3?2:p===1?1:0,nn=sold?Math.max(1,Math.min(VK_GR_MAX,(e.m>>8)&127)):1;if(nG>=VK_GR_BILD)nn=1;var GL=vkGruppe(dir,art,art?3:nn),KB=KBILD&&KBILD[dir];
     for(var q=0;q<GL.length;q++){var gp=GL[q];if(art===0&&gp.k>=nn)continue;if(art===1&&gp.k>1)continue;if(gp.k)nG++;var gx=sx+gp.sx/Z,gy=sy+gp.sy/Z;
      if(gp.t){if(KB)vkFigur(KB,gx,gy,Z)}else{var V=FB[(e.kenn+gp.k)&(FB.length-1)];vkFigur(V[dir],gx,gy,Z)}}
     if(art&&KB)B=KB;else B=FB[e.kenn&(FB.length-1)][dir]}
    else if(B)g.drawImage(B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));else{var c0=PK[sold?4:p];g.drawImage(c0,Math.round(sx-c0.width/2),Math.round(sy-c0.height/2))}
    var bn=N13D2?(vkIstZug(e.m)?vkZugFahne(e.m,false):vkBanner(e.m,false)):null;if(bn)g.drawImage(bn,Math.round(sx),Math.round(sy-(B?B.ay/Z:6)-bn.height));else if(sold&&VWIMPEL)g.drawImage(VWIMPEL,Math.round(sx),Math.round(sy-(B?B.ay/Z:6)-VWIMPEL.height))}
   else{var zg=vkIstZug(e.m),c=zg?vkKarPunkt(lod<=6?0:1):PK[sold?4:p];g.drawImage(c,Math.round(sx-c.width/2),Math.round(sy-c.height/2));var bf=N13D2&&zg?vkZugFahne(e.m,true):N13D2&&lod<=VK_BANNER_BIS?vkBanner(e.m,true):null;   // LW3b: eigener Punkt mit Fransenfahne
   if(bf)g.drawImage(bf,Math.round(sx),Math.round(sy-c.height/2-bf.height))}}
  M.verkehrSichtbar=n;M.verkehrGruppe=nG;if(geht&&vkTempo>0&&!vkTimer)vkTimer=setTimeout(function(){vkTimer=0;plan()},VK_MS);
  if(!vkTimer&&VERKEHR)vkTimer=setTimeout(function(){vkTimer=0;plan()},VK_NEU)}   // neue Antwort holen, auch wenn nichts fährt
 function verkehrBei(cx,cy){var r=cv.getBoundingClientRect(),nr=nkFlach()&&nkReise();if(nr)return nr.bei(cx-r.left,cy-r.top);var f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=(16*f)*(16*f),nah=cam.lod<STUFEN;
  for(var i=0;i<VKL.length;i++){var e=VKL[i];if(e.sx<-1e8)continue;var dx=e.sx-px,dy=e.sy-(nah?10/zf():0)-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best={platz:e.platz,kenn:e.kenn,m:e.m,x:Math.floor(e.x),y:Math.floor(e.y)}}}return best}
 function zf(){return GA&&GA.sicht?GA.zf():cam.nah===2?.25:cam.nah?.5:1<<cam.lod}
 function zText(l){return cam.nah===2&&l===0?'4×':cam.nah&&l===0?'2×':l===0?'1×':l<STUFEN?['','½','¼','⅛'][l]:'1/'+(1<<l)}
 function melden(){arSicht();M.globus=glob?glob.g:-1;if(o.beiZoom)o.beiZoom(glob?-1:cam.lod,glob?'globe':zText(cam.lod));if(glob&&GA&&GA.sicht&&!wahl)GA.satz()}
 function zurKarte(x,y,lod){glob=null;cam.nah=false;gimg=null;gimgKey='';cam.x=umX(x);cam.y=halteY(y);cam.lod=lod;zFest=false;blickK=-1;blick();zoomZeit=performance.now();plan();setTimeout(plan,RUHE_MS+20);melden()}
 function globNach(){return{x:modu(glob.lon/ZP,1)*WX,y:(.5-glob.lat/Math.PI)*WY}}
 function plan(){if(!geplant&&!tot){geplant=true;requestAnimationFrame(zeichnen)}}

 // ── G5b Gebäude: Bau-Kartenstücke, Räume je Bild, Dach offen ──
 function stk(x,y){return(x>>6)*8192+(y>>6)}
 // ── G6c Karren: Lage gleitet von der vorigen zur neuen Nachricht (Zeit zwischen zwei Nachrichten gemessen), Bild je Richtung einmal vorgezeichnet ──
 var KAR=new Map(), karT=0, karDt=50, KBILD=null, karFaehrt=false, STAU=null;
 function karLage(e,t){var f=karDt>0?(t-karT)/karDt:1;if(f>1)f=1;if(f<0)f=0;var dx=e.px-e.px0;if(dx>WX*128)dx-=WX*256;else if(dx<-WX*128)dx+=WX*256;
  return[(e.px0+dx*f)/256,(e.py0+(e.py-e.py0)*f)/256,f<1&&(dx||e.py!==e.py0)]}
 function karren(d){if(tot)return;var t=performance.now(),a=d.buf,n=a[0]|0,neuM=new Map(),neuB=false;if(karT){var dt=t-karT;if(dt>5&&dt<400)karDt=karDt*.7+dt*.3}
  for(var i=0;i<n;i++){var o2=1+i*7,id=a[o2],e=KAR.get(id),px=a[o2+1],py=a[o2+2];   // G6c2: 7 Zahlen je Karren (dazu Wartezeit)
   if(e){var L=karLage(e,t);e.px0=L[0]*256;e.py0=L[1]*256}else e={px0:px,py0:py};
   if(e.px!==px||e.py!==py||e.zust!==a[o2+4]||e.grund!==a[o2+5]||(e.warte>=60)!==(a[o2+6]>=60))neuB=true;
   e.px=px;e.py=py;if(brAn()||e.ob)ebene(e,px,py);e.dir=a[o2+3];e.zust=a[o2+4];e.grund=a[o2+5];e.warte=a[o2+6];neuM.set(id,e)}
  if(neuM.size!==KAR.size)neuB=true;KAR=neuM;karT=t;M.karren=n;if(neuB&&cam.lod<STUFEN&&!glob)plan()}      // G7: neues Bild nur, wenn sich ein Karren geändert hat (wartende Karren kosten nichts)
 function stauZeichen(){if(STAU)return STAU;var P=S.PALETTEN[S.PALETTE].farben,c=document.createElement('canvas'),q=c.getContext('2d'),
   hell=P[S.naechste(236,226,198,S.PALETTE)],dunkel=P[S.naechste(40,34,30,S.PALETTE)],M=['.#########.','#,,,,,,,,,#','#,#,,#,,#,#','#,,,,,,,,,#','.####,####.','.....##....'];
  c.width=M[0].length*2;c.height=M.length*2;for(var y=0;y<M.length;y++)for(var x=0;x<M[y].length;x++){var ch=M[y][x];if(ch==='.')continue;q.fillStyle=ch==='#'?dunkel:hell;q.fillRect(x*2,y*2,2,2)}
  return STAU=c}   // G6c2: kleines vorgezeichnetes Zeichen „…“ über wartenden Karren (nach 3 s), Palette A, einmal gebaut
 // G6c2: Karren antippen (Lage aus dem letzten Bild, Bildpunkte der Karte)
 function karrenBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=40*f*f*40;
  KAR.forEach(function(e,id){if(e.sx==null||e.sx<-1e8)return;var dx=e.sx-px,dy=e.sy-8*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best={id:id,zust:e.zust,grund:e.grund,warte:e.warte||0}}});return best}
 function karBilder(objekte){var ob=objekte&&objekte['karren-ochse'];KBILD=null;if(!ob||!ob.bild)return;KBILD=[];
  for(var r=0;r<4;r++){var b=S.richtungsBild(ob,r)||ob.bild,c=S.zuCanvas(b,S.PALETTE);KBILD.push({c:c,p:punktBild(c),w:b.w,h:b.h,ax:b.ax,ay:b.ay})}}
 // Nachbesserung G6c2 (Thomas): Punktmuster des Karrens (jeder zweite Bildpunkt im Schachbrett), einmal je Richtung vorgezeichnet; gezeigt, wenn ein Gebäude davor steht
 function punktBild(c){try{var d=document.createElement('canvas');d.width=c.width;d.height=c.height;var q=d.getContext('2d');q.drawImage(c,0,0);var im=q.getImageData(0,0,d.width,d.height),a=im.data;
  for(var y=0;y<d.height;y++)for(var x=0;x<d.width;x++)if((x+y)&1)a[(y*d.width+x)*4+3]=0;q.putImageData(im,0,0);return d}catch(err){return c}}
 // Verdeckt ein Gebäude mit geschlossenem Dach den Karren? Jedes Gebäudefeld ist ein Klotz: Raute 64 × 32 bis Wandhöhe (GESCHOSS, Bildpunkte bei 1×) hoch.
 // Geprüft wird die Mitte des Karrens (halbe Bildhöhe über seinem Standpunkt, Lage auch zwischen zwei Feldern) gegen die Klötze der Felder um ihn und davor.
 // Leistungsarm: höchstens 16 Nachschläge in der Raumkarte je sichtbarem Karren, nur Rechnen, kein Bild neu. Dachfirst und Ränder nicht pixelgenau.
 function verdeckt(x,y,hc){var X0=Math.floor(x),Y0=Math.floor(y),WH=(S.GESCHOSS||32),py=-hc/2;
  for(var dy=-1;dy<=2;dy++)for(var dx=-1;dx<=2;dx++){var X=X0+dx,Y=Y0+dy,r=raumBei(umX(X),Y);if(!r||OFFEN.indexOf(r)>=0)continue;
   var ex=X+.5-x,ey=Y+.5-y,cx=(ex-ey)*32,cy=(ex+ey)*16,a=Math.abs(cx)/32;if(a>=1)continue;var rest=16*(1-a);
   if(py<=cy+rest&&py>=cy-WH-rest&&(cy>=0||py>=cy-rest))return true}
  return false}
 function karrenMalen(CX,CY,Z,W,H){var t=performance.now(),n=0,fahrt=false;M.karrenVerdeckt=0;
  KAR.forEach(function(e){var L=karLage(e,t),x=L[0],y=L[1];x+=Math.round((cam.x-x)/WX)*WX;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;if(e.ob)h=figH(e,x,y,h);   // N11b4b
   var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2;e.sx=-1e9;if(sx<-64||sy<-64||sx>W+64||sy>H+64)return;n++;if(L[2])fahrt=true;e.sx=sx;e.sy=sy;
   var B=KBILD&&KBILD[e.dir&3],vd=verdeckt(x,y,B?B.ay:20);e.verdeckt=vd;M.karrenVerdeckt=(M.karrenVerdeckt||0)+(vd?1:0);
   if(B)g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
   else{var r=Math.max(2,14/Z);g.fillStyle=ERSATZ;g.beginPath();g.moveTo(sx,sy-r);g.lineTo(sx+r*2,sy);g.lineTo(sx,sy+r);g.lineTo(sx-r*2,sy);g.closePath();g.fill()}
   if(e.grund>=10&&e.grund<=12&&e.zust===1){var Mk=stauZeichen(),hb=B?B.ay/Z:Math.max(2,14/Z);g.drawImage(Mk,Math.round(sx-Mk.width/2),Math.round(sy-hb-Mk.height-2))}});   // Ersatzbild: graue Raute; G6c2: Stau-Zeichen
  M.karrenSichtbar=n;karFaehrt=fahrt}
 // ── G7 Arbeiter: wie die Karren. personen(d) bekommt nach jedem Takt des Weltkerns je Person 10 Zahlen (personen.js meld); Lage gleitet zwischen zwei
 // Nachrichten, Bild figur-arbeiter je Richtung einmal vorgezeichnet (Ersatzbild grauer Balken), Punktmuster hinter Gebäuden, gezeichnet wird nur, wer im Bild ist;
 // ein neues Bild gibt es nur, wenn sich jemand bewegt oder ändert. ──
 var PER=new Map(), perT=0, perDt=50, PBILD=null, perGeht=false;
 // N11b4b: Figuren auf dem Deck. Kopie der Brückenstücke (klein, vor der Übergabe an den Bildkern), Ebene je Figur beim Feldwechsel nach brueckefp.js (Regeln wie die Wegsuche),
 // gezeichnet auf Deckhöhe. brueckefp.js lädt erst, wenn es Brücken gibt. Notausschalter ?n11b4b=0 (brueckefp.js an()).
 var BRD=new Map(), BRK=null, brfpL=false;
 // N11b5b: dazu die Flussbrücken der Städte (BRS, vom Bildkern mit „ortNeu“ Feld sbru, fl mit Bit 1024): Arbeiter, Karren und Reisende gehen dort auf Deckhöhe.
 // Notausschalter ?n11b5b=0 (Figuren in der Stadt am Boden wie N11b5a).
 var BRS=new Map(), N11B5B=!/[?&]n11b5b=0/.test(location.search);
 function bruMisch(k){var a=BRD.get(k),b=BRS.get(k);if(!a||!b)return a||b||null;var r=new Int16Array(a.length+b.length);r.set(a);r.set(b,a.length);return r}
 function brAn(){return BRD.size||BRS.size}
 function brk(){var B=window.AT3BRFP;if(!B||!brAn()||!B.an())return null;if(!BRK){BRK=B.kartei();var ks=new Set();BRD.forEach(function(a,k){ks.add(k)});BRS.forEach(function(a,k){ks.add(k)});ks.forEach(function(k){BRK.setze(k,bruMisch(k))})}return BRK}
 function sbruDa(L){if(!N11B5B||!L)return;L.forEach(function(e){if(e[1])BRS.set(e[0],e[1]);else BRS.delete(e[0]);if(BRK)BRK.setze(e[0],bruMisch(e[0]))});M.bruStadt=BRS.size;if(BRS.size)brfpLaden()}
 function brfpLaden(){if(brfpL||window.AT3BRFP)return;brfpL=true;var s=document.createElement('script'),q=document.querySelector('script[src*="weltkarte.js"]'),v=q&&q.src.indexOf('?')>=0?q.src.slice(q.src.indexOf('?')):'';s.src='brueckefp.js'+v;document.head.appendChild(s)}
 // BW0 Gangbaukasten (07.12.2026): gang.js rechnet je gezeichneter Figur Spur, weiche Kurven, Schlingern, Schritttakt und Pausenbild (Anleitung dort). Lädt, sobald die erste Figur gezeichnet
 // wird; bis dahin und mit ?bw0=0 alles wie vorher. Das „Gangwort“ (gang.js wort) kommt vom Weltkern: Personen Feld 12, Gäste Feld 7 ab Bit 4, Reisende Merkmal Bits 27–30 (nur Gangart + 1).
 // B12 Schiffe (Hafen und See): Reisen auf einem Seeweg (Merkmal Bit 15 aus verkehr.js) zeigt die Nahstufe als Schiff (schiff.js, lädt beim ersten Schiff im Bild). ?b12=0: wie vorher.
 var B12=!/[?&]b12=0/.test(location.search), schiffL=false;
 function schiff(){if(!B12)return null;if(window.AT3SCHIFF)return window.AT3SCHIFF;if(!schiffL){schiffL=true;setTimeout(function(){var s=document.createElement('script'),q=document.querySelector('script[src*="weltkarte.js"]'),v=q&&q.src.indexOf('?')>=0?q.src.slice(q.src.indexOf('?')):'';s.src='schiff.js'+v;s.onload=function(){plan()};document.head.appendChild(s)},0)}return null}
 function meerBei(x,y){var p=bekannt.get((x>>6)*8192+(y>>6));if(!p||!p.hg||p.hg.length<162)return false;var i=Math.min(8,Math.round((x&63)/8)),j=Math.min(8,Math.round((y&63)/8));return p.hg[81+j*9+i]===1}
 // WL6 Hinterhalt (wegkarte.js, WEGELAGERER_FAHRPLAN.md): lädt kurz nach dem Start, malt und nimmt den Finger nur beim Platzieren oder solange eine Bande draußen ist. Notausschalter ?wl6=0, ?wl=0
 var WEGK=null;
 if(kern&&kern.glaDaten&&!/[?&]wl6?=0(?![0-9])/.test(location.search||''))setTimeout(function(){if(tot)return;var s=document.createElement('script');s.src=BASIS+'wegkarte.js?v='+V;s.onload=function(){if(tot||!window.AT3WEGKARTE)return;
  WEGK=window.AT3WEGKARTE.start({g:g,cv:cv,S:S,kern:kern,BASIS:BASIS,V:V,cam:function(){return cam},gesetzt:function(){return hatKam},glob:function(){return !!glob},zf:function(){return zf()},hand:function(){return nkHand()},plan:plan,tick:function(){return plTick()},laeuft:function(){return PLZ.v>0},
   hoeheAn:function(x,y){return hoeheAn(x,y)},bodenPos:function(x,y){return bodenPos(x,y)},weltBei:function(x,y){return weltBei(x,y)},werkzeug:function(){return WZ_AKTIV()},schieben:function(dx,dy){schieben(dx,dy)},frage:function(f,w){return frage(f,w)},
   geh:function(x,y,l){folgen(null);if(SUK)SUK.folgen(false);if(NWEG)NWEG.folgen(false);glob=null;cam.nah=false;cam.x=umX(x);cam.y=halteY(y);cam.lod=l;hatKam=true;zFest=false;blickK=-1;blick();zoomZeit=performance.now();plan();setTimeout(plan,RUHE_MS+20);melden()},
   figur:function(id,dir,i){var F=FIGB&&FIGB[id];return F?F[i%F.length][dir]:null},karre:function(dir){return KBILD&&KBILD[dir]||null},objekt:function(id){return festBild(id,0)},FK:FK,mann:function(id){return FIG.get(id)||null},      // NK15
   lage:gkLage,folgeAus:function(){if(SUK)SUK.folgen(false);if(NWEG)NWEG.folgen(false);if(FOLGE){folgen(null);if(o.beiFolge)o.beiFolge({aus:true})}},blick:function(x,y){if(glob||wahl)return;cam.x=umX(x);cam.y=halteY(y);blick()}})};document.head.appendChild(s)},0);
 // NK13b: sechs Schiffsarten (schiff.js hol), eingeschaltet mit ?nk13b=1 (danach Standard, dann ist ?nk13b=0 der Notausschalter). schiffAlt: dieselben Schiffe in der alten Nahansicht ohne ?nk=1, dort ohne Banner
var NK13B=B12&&/[?&]nk13b=1(?!\d)/.test(location.search);
function schiffNeu(e,d,q){var s=schiff();if(!s||!s.hol)return null;s.beiFertig(function(){var k=GA&&GA.k;if(k)k.neu=true;plan()});return s.hol(e.kenn,e.m,d,q,schiffFarbe)}
function schiffAlt(e,d,sx,sy,Z,t,geht){var still=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),B=schiffNeu(e,d,{lz:-Math.log2(Z),x:(e.x-e.y)*32%65536,y:(e.x+e.y)*16%65536,T:t/1000,t:t,id:e.platz+':'+e.kenn,los:e.kenn,still:still,faehrt:geht});if(!B)return;var k=B.g===3?.5/Z:Math.max(1,1/Z);[B.wasser,B.schiff,B.riemen].forEach(function(b){if(b)g.drawImage(b.c,Math.round(sx-b.ax*k),Math.round(sy-b.ay*k),Math.round(b.w*k),Math.round(b.h*k))})}
function schiffFarbe(r,gg,b){var P=S.PALETTEN[S.PALETTE].farben;return P[S.naechste(r,gg,b,S.PALETTE)]}
 var BW0=!/[?&]bw0=0/.test(location.search), gangL=false;
 function gang(){if(!BW0||window.AT3_BW0_AUS)return null;if(window.AT3GANG)return window.AT3GANG;if(!gangL){gangL=true;setTimeout(function(){var s=document.createElement('script'),q=document.querySelector('script[src*="weltkarte.js"]'),v=q&&q.src.indexOf('?')>=0?q.src.slice(q.src.indexOf('?')):'';s.src='gang.js'+v;s.onload=function(){plan()};document.head.appendChild(s)},0)}return null}
 function gangWort(e,w){if(e.gw===w)return false;e.gw=w;e.gm=w&7;e.pz=(w>>3)&7;e.ga=((w>>6)&15)-1;e.tat=(w>>10)&15;return true}
 function gangBild(K,L,c){var a=K[L.spalte];return a==null||(a+L.takt+1)*K.w>c.width?K.stehen:a+L.takt}      // fehlt die Spalte (BW1) im Blatt: stehen
 function ebene(e,px,py){ebeneF(e,Math.floor(px/256),Math.floor(py/256))}
 function ebeneF(e,fx,fy){if(e.bx===fx&&e.by===fy)return;var K=brk();
  e.ob=K?window.AT3BRFP.ebeneFeld(K,function(X,Y){return hoeheBei(umX(X),Y)},e.bx==null?fx:e.bx,e.by==null?fy:e.by,e.ob|0,fx,fy):0;e.bx=fx;e.by=fy}
 function figH(e,x,y,h){if(!e.ob||!BRK||nkFlach())return h;var X=Math.floor(x),s=window.AT3BRFP.stufeBei(BRK,umX(X)+(x-X),y);return s==null?h:s}
 function perLage(e,t,T,D){if(T==null){T=perT;D=perDt}var f=D>0?(t-T)/D:1;      // AR2b: auch für die Zuschauer (eigene Zeit)
if(f>1)f=1;if(f<0)f=0;var dx=e.px-e.px0;if(dx>WX*128)dx-=WX*256;else if(dx<-WX*128)dx+=WX*256;
  return[(e.px0+dx*f)/256,(e.py0+(e.py-e.py0)*f)/256,f<1&&(dx||e.py!==e.py0)]}
 function personen(d){if(tot)return;var t=performance.now(),a=d.buf,n=a[0]|0,neuM=new Map(),neuB=false;if(perT){var dt=t-perT;if(dt>5&&dt<400)perDt=perDt*.7+dt*.3}
  for(var i=0;i<n;i++){var o2=1+i*13,id=a[o2],e=PER.get(id),px=a[o2+1],py=a[o2+2];      // G8: 13 Zahlen je Person
   if(e){var L=perLage(e,t);e.px0=L[0]*256;e.py0=L[1]*256}else{e={px0:px,py0:py};neuB=true}
   if(e.px!==px||e.py!==py||e.dir!==a[o2+3])neuB=true;
   e.px=px;e.py=py;if(brAn()||e.ob)ebene(e,px,py);e.dir=a[o2+3];e.zust=a[o2+4];e.auf=a[o2+5]&15;e.darf=a[o2+5]>>4;e.grund=a[o2+6];e.last=a[o2+7];e.f0=a[o2+8];e.f1=a[o2+9];e.fa=a[o2+10];e.fb=a[o2+11];if(gangWort(e,a[o2+12]))neuB=true;neuM.set(id,e)}
  if(neuM.size!==PER.size)neuB=true;PER=neuM;perT=t;M.personen=n;if(neuB&&cam.lod<STUFEN&&!glob){plan();nkNeu()}}
 function perBilder(objekte){var ob=objekte&&objekte['figur-arbeiter'];PBILD=null;if(!ob||!ob.bild)return;PBILD=[];
  for(var r=0;r<4;r++){var b=S.richtungsBild(ob,r)||ob.bild,c=S.zuCanvas(b,S.PALETTE);PBILD.push({c:c,p:punktBild(c),w:b.w,h:b.h,ax:b.ax,ay:b.ay})}}
 function perInfo(id,e){return{id:id,zust:e.zust,auf:e.auf,darf:e.darf,grund:e.grund,last:e.last,f0:e.f0,f1:e.f1,fa:e.fa,fb:e.fb}}
 function personBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=24*f*f*24;if(nkDinge()){var nd=GA.k.dinge.bei(cx-r.left,cy-r.top,24);if(nd&&nd.quelle==='arbeiter'&&PER.has(nd.id))return perInfo(nd.id,PER.get(nd.id))}      // NK6: der vorderste unter dem Finger
  PER.forEach(function(e,id){if(e.sx==null||e.sx<-1e8)return;var dx=e.sx-px,dy=e.sy-10*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=perInfo(id,e)}});return best}
 // ── F1b Kartenfiguren wie 2.0 (Thomas 18.11.2026): je Person ein Posenblatt AT3-64 (Kampfkern, figurbild.js karte), hier nur einmal in ein Canvas gelegt.
 // Pose nach Zustand: läuft → Gehen 8, arbeitet (Bauen, Ketten) → Axt-Schlag 4, sonst Stehen; Last je Ware (personen.js meld last) obenauf, mit dem Kopf verschoben.
 // Rechts für Richtung 0 und 2, links für 1 und 3 (Bildschirm x = (x-y)·32). Ohne Blatt bleibt das alte Bild figur-arbeiter als Ersatz. Kein Zeichnen beim Zoomen.
 var FIG=new Map(), FLAST=null, FK={n:13,gehen:0,stehen:8,arbeiten:9,w:14,h:24,ax:7,ay:22};
 function f1Canvas(w,h,p64,rgb){var c=document.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
  for(var i=0;i<p64.length;i++){var n=p64[i];if(n===255)continue;var q=rgb[n],o=i*4;d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}x.putImageData(im,0,0);return c}
 function f1Rgb(){var f=S.PALETTEN[S.PALETTE].farben;return f.map(function(h){if(Array.isArray(h))return h;h=String(h).replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]})}
 // ── F1c Nahansicht (Thomas 18.11.2026): auf Stufe 2× die volle 1.0-Figur wie 2.0 (figurbild.js nahKarte, AT3-64, 45 × 58, ein Bildpunkt = ein Bildschirmpunkt).
 // Nur für Personen im Bild, Stück für Stück: auf 1× (in Ruhe) und 2× meldet die Karte fehlende Blätter (o.beiNahFehlt), das Spiel lässt höchstens 2 je Auftrag zeichnen.
 // Bis dahin wird das Kartenblatt doppelt groß gezeigt (Ersatz statt Lücke). Höchstens NAHMAX Blätter, ferne fliegen zuerst raus. Notausschalter: ?f1c=0
 var FN=new Map(), FNLAST=null, FNK={n:13,gehen:0,stehen:8,arbeiten:9,w:45,h:58,ax:22,ay:50}, NAHMAX=40, nahFehlt=0, nahMeldT=0, F1CAUS=/[?&]f1c=0/.test(location.search);
 // Z4a Detailstufe 4× (Thomas 21.11.2026): eine Stufe vor 2×, Karte Stufe 0 viermal groß. Personen im Bild bekommen ein Blatt doppelt so fein (figurbild.js nahKarte stufe 4,
 // 90 × 115, AT3-64), bis dahin das 2×-Blatt doppelt groß (Ersatz statt Lücke). Höchstens NAH4MAX Blätter, ferne fliegen zuerst raus. Notausschalter: ?z4=0
 var FN4=new Map(), FN4LAST=null, FN4K={n:13,gehen:0,stehen:8,arbeiten:9,w:90,h:115,ax:45,ay:99}, NAH4MAX=16, Z4AUS=/[?&]z4=0/.test(location.search);
 function nahStufe(){return cam.nah===2&&!Z4AUS?4:2}
 function nah4Blaetter(r){var rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){FN4K[p.id]=p.ab});FN4K.n=r.n||FN4K.n;FN4K.w=r.fw;FN4K.h=r.fh;FN4K.ax=r.ax;FN4K.ay=r.ay;
  (r.blaetter||[]).forEach(function(b){var c=f1Canvas(b.w,b.h,b.p64,rgb);FN4.set(b.pid,{c:c,p:punktBild(c),dy:b.dy,gv:b.gv,t:t})});
  if(r.lasten){var c=f1Canvas(r.lasten.w,r.lasten.h,r.lasten.p64,rgb);FN4LAST={c:c,p:punktBild(c)}}
  if(FN4.size>NAH4MAX){var L=[];FN4.forEach(function(v,id){var e=PER.get(id);L.push([e&&e.sx>-1e8?1:0,v.t,id])});L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});for(var i=0;FN4.size>NAH4MAX&&i<L.length;i++)FN4.delete(L[i][2])}
  M.nah4Ms=(M.nah4Ms||0)+performance.now()-t;M.nah4=FN4.size;plan();nkNeu()}
 function nahBlaetter(r){if(r.stufe===4)return nah4Blaetter(r);var rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){FNK[p.id]=p.ab});FNK.n=r.n||FNK.n;FNK.w=r.fw;FNK.h=r.fh;FNK.ax=r.ax;FNK.ay=r.ay;
  (r.blaetter||[]).forEach(function(b){var c=f1Canvas(b.w,b.h,b.p64,rgb);FN.set(b.pid,{c:c,p:punktBild(c),dy:b.dy,gv:b.gv,t:t})});
  if(r.lasten){var c=f1Canvas(r.lasten.w,r.lasten.h,r.lasten.p64,rgb);FNLAST={c:c,p:punktBild(c)}}
  if(FN.size>NAHMAX){var L=[];FN.forEach(function(v,id){var e=PER.get(id);L.push([e&&e.sx>-1e8?1:0,v.t,id])});L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});for(var i=0;FN.size>NAHMAX&&i<L.length;i++)FN.delete(L[i][2])}
  M.nahMs=(M.nahMs||0)+performance.now()-t;M.nah=FN.size;plan();nkNeu()}
 function figurBlaetter(r){if(!r)return;if(r.nah)return nahBlaetter(r);var rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){FK[p.id]=p.ab});if(r.n)FK.n=r.n;if(r.fw){FK.w=r.fw;FK.h=r.fh;FK.ax=r.ax;FK.ay=r.ay}
  (r.blaetter||[]).forEach(function(b){var c=f1Canvas(b.w,b.h,b.p64,rgb);FIG.set(b.pid,{c:c,p:punktBild(c),dy:b.dy,gv:b.gv})});
  if(r.lasten){var c=f1Canvas(r.lasten.w,r.lasten.h,r.lasten.p64,rgb);FLAST={c:c,p:punktBild(c)}}M.figurenMs=(M.figurenMs||0)+performance.now()-t;M.figuren=FIG.size;plan();nkNeu()}
 function figurVergessen(da){FIG.forEach(function(v,id){if(!da[id])FIG.delete(id)});FN.forEach(function(v,id){if(!da[id])FN.delete(id)});FN4.forEach(function(v,id){if(!da[id])FN4.delete(id)});M.figuren=FIG.size;var ng=NKW&&GA&&GA.k&&GA.k.nahGlad;if(ng&&ng.vergiss)ng.vergiss(da)}
 // NK6: In der neuen Nahansicht zeigt gk/nah/dinge.js die Arbeiter, damit Bäume und Häuser sie verdecken. Gerechnet wird weiter hier, mit derselben Lage, demselben Gang und demselben Bild; nur statt zu malen legt personenMalen(…, D) die Bilder in die Liste D.
 // Hier auf weltCv bleiben: wen die Faust hält, und wer an etwas steht, das selbst noch auf weltCv liegt (alte Ausschnitte, Stadtbilder, feste Gebäude), sonst läge es über ihm. Notausschalter ?nk6=0
 function nkDinge(){return nkFlach()&&!!GA.k.dinge&&!!GA.k.dinge.an&&GA.k.dinge.an()}
 function nkNeu(){if(nkFlach())GA.k.neu=true}
 // NK12c1: neue Pixelfigur mit rundem Kopf für die eigenen Gladiatoren (gk/nah/gladiatoren.js), solange ihr Blatt fehlt steht die alte da. Notausschalter ?nk12c=0
 function nkGlad(){var n=nkDinge()&&GA.k.nahGlad;return n&&n.an&&n.an()?n:null}
 // Last (letzte Ware) von den vorhandenen Blättern, so weit verschoben, dass sie auf dem neuen Scheitel liegt; hl = Scheitel der alten Figur über dem Fuß in Punkten von 1×. Auf 2× und 4× kommt das feine Lastblatt einmal nach
 var NGL={1:{K:FK,f:1,hl:16.3},2:{K:null,f:2,hl:18.6},4:{K:null,f:4,hl:18.6}}, nglF={};
 function nkGladLast(Z){var s=Z>.667?1:Z>.334?2:4,B=NGL[s];if(s>1){B.b=s===4?FN4LAST:FNLAST;B.K=s===4?FN4K:FNK;if(!B.b){if(!nglF[s]&&o.nahLast){nglF[s]=1;setTimeout(function(){o.nahLast(s)},0)}B=NGL[1]}}if(B===NGL[1])B.b=FLAST;return B.b?B:null}
 function nkGladMalen(r,e,id,D,x,y,x6,y6,s6,b6,sx,sy,Z,arbeitet){var wl=(e.last&15)-1,re=e.dir&1,B=wl<0||arbeitet?null:nkGladLast(Z),K=B&&B.K,ay=B?K.ay-(B.hl-r.kopf)*B.f:0,d,k,vd;
  if(D){d=nkBild(D,id,r.c,r.sx,r.sy,r,r.m,x6,y6,r.ax-s6*r.f,r.ay+b6*r.f);d.rand=r.rand;d.schatten=r.schatten;e.verdeckt=false;if(B)nkBild(D,id,B.b.c,wl*K.w,re*K.h,K,r.gr/B.f,x6,y6,K.ax-s6*B.f,ay+b6*B.f,1);return}
  k=r.m/Z;vd=verdeckt(x,y,Math.round(r.ay*r.m));e.verdeckt=vd;var c=GA.k.nahGlad.flach(r);if(vd)c=r.b.p||(r.b.p=punktBild(c));g.drawImage(c,r.sx,r.sy,r.w,r.h,Math.round(sx-r.ax*k),Math.round(sy-r.ay*k),Math.max(1,Math.round(r.w*k)),Math.max(1,Math.round(r.h*k)));
  if(B){k=r.gr/B.f/Z;g.drawImage(vd?B.b.p:B.b.c,wl*K.w,re*K.h,K.w,K.h,Math.round(sx-K.ax*k),Math.round(sy-ay*k),Math.max(1,Math.round(K.w*k)),Math.max(1,Math.round(K.h*k)))}}
 // Kästen (u0, u1, v0, v1 in Punkten von 1×) um alles in der Nähe, was noch auf weltCv liegt; meist keiner. Neu höchstens alle 300 ms oder wenn die Karte weiterrückt
 var nkKA=[], nkKT=-1e9, nkKK='';
 function nkKaesten(t){var key=(cam.x>>3)+':'+(cam.y>>3)+':'+cam.lod+':'+FSICHT.length+':'+nkG.length;if(key===nkKK&&t-nkKT<300)return;var neu=t-nkKT>=300||!nkSt;nkKK=key;nkKT=t;nkKA.length=0;var R=Math.max(cv.width,cv.height)*zf()+400,CU=(cam.x-cam.y)*32,CV=(cam.x+cam.y)*16,i,m,X,dazu=function(a,b,c,d){if(b>CU-R&&a<CU+R&&d>CV-R&&c<CV+R)nkKA.push(a,b,c,d)};
  for(i=0;i<nkG.length;i++){m=nkG[i];X=nkUm(m.x+m.w/2)-m.w/2;dazu((X-m.y-m.h)*32-20,(X+m.w-m.y)*32+20,(X+m.y)*16-m.auf-6,(X+m.w+m.y+m.h)*16+36)}
  for(i=0;i<FSICHT.length;i++){m=FSICHT[i];if(!m.B||nkFD.has(nkFK(m))||nkGemalt(m.art,m.x,m.y))continue;X=nkUm(m.x+.5);var U=(X-m.y-.5)*32-m.B.ax,O=(X+m.y+.5)*16-m.B.ay;dazu(U-12,U+m.B.w+12,O-4,O+m.B.h+34)}
  if(SDK){if(neu)nkSt=SDK.zustand().orte;for(i=0;i<nkSt.length;i++){m=nkSt[i];if(m.zeigt==='alt'||m.nah&&!NB1_AUS)continue;      // NK14b1: liegt die Stadt schon in den Kacheln (NK9), gehören Tiere und Leute darin in die Schicht: Häuser verdecken sie
   var r=([8,8,11,15,27,40,55,72][m.g]||30)+6;X=nkUm(m.x);dazu((X-m.y-2*r)*32,(X-m.y+2*r)*32,(X+m.y-2*r)*16-60,(X+m.y+2*r)*16+30)}}}
 function nkFrei6(x,y){var u=(x-y)*32,v=(x+y)*16;for(var i=0;i<nkKA.length;i+=4)if(u>nkKA[i]&&u<nkKA[i+1]&&v>nkKA[i+2]&&v<nkKA[i+3])return false;return true}
 var nkSt=null;
 function nkArbeiter(){var D=nkListe;D.length=0;if(tot||cv.hidden||!PER.size||cam.lod>=STUFEN)return D;var t=performance.now();personenMalen((cam.x-cam.y)*32,(cam.x+cam.y)*16,zf(),cv.width,cv.height,D);if(M.nkArbeiterGeht&&!GA.k.verdeckt)GA.k.neu=true;/* NK11: nicht vor dem ersten Zeigen, sonst wird die Karte mit einem gehenden Arbeiter nie fertig */M.nkArbeiterMs=performance.now()-t;return D}
 function nkBild(D,id,c,sx,sy,K,m,x,y,ax,ay,zu){var n=D.length,d=nkTopf[n]||(nkTopf[n]={id:0,bild:null,sx:0,sy:0,sw:0,sh:0,x:0,y:0,ax:0,ay:0,m:1,umriss:1,zu:0,fu:0,fv:0,k:0,bx:0,by:0,bw:0,bh:0,quelle:'',nr:0,ord:0});      // dieselben Objekte in jedem Bild
  d.id=id;d.bild=c;d.sx=sx;d.sy=sy;d.sw=K.w;d.sh=K.h;d.x=x;d.y=y;d.ax=ax;d.ay=ay;d.m=m;d.umriss=zu?0:1;d.zu=zu?1:0;d.rand=d.schatten=undefined;D.push(d);return d}
 var nkTopf=[], nkListe=[];
 // NK14: Wildtiere, Rehe und Meute zeigt gk/nah/tiere.js in derselben Schicht. nkTier(e,x,y): gehört das Tier dorthin (true) oder noch auf weltCv, weil daneben ein Bild auf weltCv liegt (wie nkFrei6)? Beim Wechsel malen beide neu. Notausschalter ?nk14=0
 // NK12a: Stadtbewohner und Leute im Umland zeigt gk/nah/leute.js in derselben Schicht, gerechnet wird weiter in stadtleben.js und nahverkehr.js. Auf weltCv bleibt nur, wer neben einem Bild steht, das selbst noch dort liegt. Notausschalter ?nk12a=0
 var NKLAPI=null;
 function nkLeute(){var n=nkDinge()&&GA.k.nahLeute;return n&&n.an&&n.an()?n:null}
 function nkLeuteH(){NKLAPI=Object.create(RHAPI);NKLAPI.frei=nkFrei6;NKLAPI.hoeheBei=function(){return 0};NKLAPI.plan=function(){plan();nkNeu()};
  return{an:function(){return!tot&&!cv.hidden&&!glob&&cam.lod<STUFEN},api:NKLAPI,stadt:function(){return SLEB},umland:function(){return VERKEHR?NAHV:null},lage:function(){return[(cam.x-cam.y)*32,(cam.x+cam.y)*16,zf(),cv.width,cv.height]},kaesten:nkKaesten,
   mess:function(n,ms){n=n==='stadt'?'tadtlebenMs':'ahverkehrMs';var a=(n[0]==='t'?'s':'n')+n,b='max'+a[0].toUpperCase()+n;M[a]=ms;if(!(M[b]>=ms))M[b]=ms}}}
 function nkTiere(){return nkDinge()&&!!GA.k.nahTiere&&!!GA.k.nahTiere.an&&GA.k.nahTiere.an()}
 function nkTier(e,x,y){if(!NKW)return false;var f=nkTiere()&&nkFrei6(x,y);if(f!==e.f14){e.f14=f;plan();nkNeu()}return f}
 function nkTierTipp(cx,cy,finger){if(!nkTiere()||WZ_AKTIV())return false;var r=cv.getBoundingClientRect(),d=GA.k.dinge.bei(cx-r.left,cy-r.top,finger);return !!d&&GA.k.nahTiere.tipp(d)}
 var NKTIER={frei:nkTier,kaesten:function(t){nkKaesten(t)},sicht:function(){return !tot&&!cv.hidden&&cam.lod<STUFEN&&!glob},um:nkUm,tick:function(){return plTick()},rehe:function(){return TIER},rehLage:function(e,t){return tierLage(e,t)},rehBild:function(e){return TBILD&&TBILD[(e.dirN==null?e.dir:e.dirN)&3]},
  meute:function(){return MEUTE},meuteLage:function(t,tk){return meLage(t,tk)},meuteOrt:meOrt,meuteBild:function(){return meuteBild()},wild:function(){return twWartet()?[]:WILD},wildBild:function(e){return wildBild(e)},welt:function(){return TWELT&&TWELT.nah?TWELT:null},
  bei:{tier:function(id,e){return !!o.beiTier&&o.beiTier({id:id,zust:e.zust})},hund:function(d,t){return !!o.beiMeute&&o.beiMeute({hund:d,q:t.q,zu:t.zu,ort:t.ort,ziel:t.ziel})},wild:function(e){return !!o.beiWild&&o.beiWild(wildInfo(e))}}};
 function personenMalen(CX,CY,Z,W,H,D){var ND=nkDinge(),GA=gang(),gl=null,t=performance.now(),n=0,geht=false,nah=cam.nah&&!F1CAUS,fehlt=0,ruht=t-zoomZeit>RUHE_MS,NG=nkGlad();
  if(ND)nkKaesten(t);
  PER.forEach(function(e,id){var L=perLage(e,t),x=L[0],y=L[1];x+=Math.round((cam.x-x)/WX)*WX;var h=ND?0:hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;if(e.ob)h=figH(e,x,y,h);   // N11b4b
   var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2,vx=e.sx,vy=e.sy;e.sx=-1e9;gl=null;var fz=null;if(FAUST){fz=FAUST.ort('p',id,sx,sy);if(fz===0)return;if(fz){sx=fz[0];sy=fz[1]}}var rm=Z<.5?2:1;if(sx<-32*rm||sy<-32*rm||sx>W+32*rm||sy>H+50*rm)return;
   var f6=ND&&!fz&&(!!PBILD||FIG.has(id))&&nkFrei6(x,y);if(f6!==e.f6){e.f6=f6;plan();nkNeu()}if(ND&&f6!==!!D){var da6=vx>-1e8;e.sx=da6?vx:sx;e.sy=da6?vy:sy;return}n++;      // NK6: entweder hier oder in der Schicht; wechselt er, malen beide neu
   if(GA&&!fz){e.x=L[0];e.y=L[1];gl=GA.lage(e,0x20000000+id,t,L[2]);sx+=((gl.ox-gl.oy)*32+gl.schl)/Z;sy+=((gl.ox+gl.oy)*16-gl.bob)/Z;if(gl.gleitet)geht=true}      // BW0
   if(L[2])geht=true;e.sx=sx;e.sy=sy;      // N14b2: in der Faust / gerade abgesetzt
   var x6=x+(gl?gl.ox:0),y6=y+(gl?gl.oy:0),s6=gl?gl.schl:0,b6=gl?gl.bob:0;
   if(NG){var aN=e.zust===3&&(e.auf===3||(e.auf>=5&&e.auf!==11&&e.auf!==12)),rN=NG.mann(id,e,gl,L[2],aN&&!L[2],Z,t);if(rN){if(rN.bewegt)geht=true;nkGladMalen(rN,e,id,D,x,y,x6,y6,s6,b6,sx,sy,Z,aN);return}}      // NK12c1
   var Q=null,QK=FNK,QL=FNLAST,qs=1,vier=nah&&cam.nah===2&&!Z4AUS;if(nah){if(vier){Q=FN4.get(id);if(Q){QK=FN4K;QL=FN4LAST}else{Q=FN.get(id);qs=2}}else Q=FN.get(id);qs*=nkMass(Z)}   // Z4a: 4× eigenes Blatt, sonst 2×-Blatt doppelt
   var QW=!F1CAUS&&cam.lod===0&&ruht?(vier?FN4.get(id):nah?Q:FN.get(id)):null;if(!NG&&!F1CAUS&&cam.lod===0&&ruht&&(!QW||(GV[id]!=null&&QW.gv!==GV[id])))fehlt++;
   if(Q){var vq=verdeckt(x,y,Math.round(QK.ay*qs*Z));e.verdeckt=vq;var rq=(e.dir&3)===0||(e.dir&3)===2?0:1,aq=e.zust===3&&(e.auf===3||(e.auf>=5&&e.auf!==11&&e.auf!==12)),
     fq=gl&&(L[2]||!aq)?gangBild(QK,gl,Q.c):L[2]?QK.gehen+(Math.floor(t/110)%8):aq?QK.arbeiten+(Math.floor(t/170)%4):QK.stehen;if(aq)geht=true;var qx=Math.round(sx-QK.ax*qs),qy=Math.round(sy-QK.ay*qs);
     if(D){var mq=qs*Z,wd=(e.last&15)-1;e.verdeckt=false;nkBild(D,id,Q.c,fq*QK.w,rq*QK.h,QK,mq,x6,y6,QK.ax-s6/mq,QK.ay+b6/mq);if(wd>=0&&!aq&&QL)nkBild(D,id,QL.c,wd*QK.w,rq*QK.h,QK,mq,x6,y6,QK.ax-s6/mq,QK.ay+b6/mq-(Q.dy?Q.dy[rq*QK.n+fq]|0:0),1);return}
     g.drawImage(vq?Q.p:Q.c,fq*QK.w,rq*QK.h,QK.w,QK.h,qx,qy,QK.w*qs,QK.h*qs);
     var wq=(e.last&15)-1;if(wq>=0&&!aq&&QL){var kq=Q.dy?Q.dy[rq*QK.n+fq]|0:0;g.drawImage(vq?QL.p:QL.c,wq*QK.w,rq*QK.h,QK.w,QK.h,qx,qy+kq*qs,QK.w*qs,QK.h*qs)}return}
   var F=FIG.get(id);if(F){var vd=verdeckt(x,y,FK.ay);e.verdeckt=vd;var re=(e.dir&3)===0||(e.dir&3)===2?0:1,ar=e.zust===3&&(e.auf===3||(e.auf>=5&&e.auf!==11&&e.auf!==12)),
     fr=gl&&(L[2]||!ar)?gangBild(FK,gl,F.c):L[2]?FK.gehen+(Math.floor(t/110)%8):ar?FK.arbeiten+(Math.floor(t/170)%4):FK.stehen;if(ar)geht=true;
     var dw=Math.max(1,Math.round(FK.w/Z)),dh=Math.max(1,Math.round(FK.h/Z)),ox=Math.round(sx-FK.ax/Z),oy=Math.round(sy-FK.ay/Z);
     if(D){var wl=(e.last&15)-1;e.verdeckt=false;nkBild(D,id,F.c,fr*FK.w,re*FK.h,FK,1,x6,y6,FK.ax-s6,FK.ay+b6);if(wl>=0&&!ar&&FLAST)nkBild(D,id,FLAST.c,wl*FK.w,re*FK.h,FK,1,x6,y6,FK.ax-s6,FK.ay+b6-(F.dy?F.dy[re*FK.n+fr]|0:0),1);return}
     g.drawImage(vd?F.p:F.c,fr*FK.w,re*FK.h,FK.w,FK.h,ox,oy,dw,dh);
     var wa=(e.last&15)-1;if(wa>=0&&!ar&&FLAST){var kd=F.dy?F.dy[re*FK.n+fr]|0:0;g.drawImage(vd?FLAST.p:FLAST.c,wa*FK.w,re*FK.h,FK.w,FK.h,ox,Math.round(oy+kd/Z),dw,dh)}return}
   var B=PBILD&&PBILD[e.dir&3],vd=verdeckt(x,y,B?B.ay:20);e.verdeckt=vd;if(D){if(B)nkBild(D,id,B.c,0,0,B,1,x6,y6,B.ax-s6,B.ay+b6);return}
   if(B)g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
   else{g.fillStyle=ERSATZ;g.fillRect(Math.round(sx-3/Z),Math.round(sy-20/Z),Math.max(2,Math.round(6/Z)),Math.max(3,Math.round(20/Z)))}});
  if(D){M.nkArbeiter=n;M.nkArbeiterGeht=geht}else{if(!ND)M.nkArbeiter=0;M.nkAlt=n;perGeht=geht}M.personenSichtbar=(M.nkAlt|0)+(M.nkArbeiter|0);nahFehlt=fehlt;M.nahFehlt=fehlt;if(fehlt&&o.beiNahFehlt&&t-nahMeldT>250){nahMeldT=t;setTimeout(o.beiNahFehlt,0)}}
 var GV={};
 // ── G8 Rehe: wie die Arbeiter. tiere(d) bekommt nach jedem Takt je Reh 5 Zahlen (ketten.js tiere); Bild tier-reh je Richtung einmal vorgezeichnet
 // (Ersatzbild grauer Fleck), gezeichnet wird nur, was im Bild ist; ein neues Bild gibt es nur, wenn sich ein Reh bewegt. ──
 var TIER=new Map(), tierT=0, tierDt=50, TBILD=null, tierGeht=false;
 function tierLage(e,t){if(TWELT&&TWELT.reh){var rn=TWELT.reh(e.id,t);if(rn){e.dirN=rn[3];return rn}}e.dirN=e.dir;var f=tierDt>0?(t-tierT)/tierDt:1;if(f>1)f=1;if(f<0)f=0;var dx=e.px-e.px0;if(dx>WX*128)dx-=WX*256;else if(dx<-WX*128)dx+=WX*256;
  return[(e.px0+dx*f)/256,(e.py0+(e.py-e.py0)*f)/256,f<1&&(dx||e.py!==e.py0)]}
 function tiere(d){if(tot)return;var t=performance.now(),a=d.buf,n=a[0]|0,neuM=new Map(),neuB=false;if(tierT){var dt=t-tierT;if(dt>5&&dt<400)tierDt=tierDt*.7+dt*.3}
  for(var i=0;i<n;i++){var o2=1+i*5,id=a[o2],e=TIER.get(id),px=a[o2+1],py=a[o2+2];
   if(e){var L=tierLage(e,t);e.px0=L[0]*256;e.py0=L[1]*256}else{e={px0:px,py0:py};neuB=true}
   if(e.px!==px||e.py!==py||e.dir!==a[o2+3])neuB=true;e.px=px;e.py=py;e.dir=a[o2+3];e.zust=a[o2+4];e.id=id;neuM.set(id,e)}if(n&&!TWELT)twLaden();else if(n&&TWELT.wecken)TWELT.wecken();
  if(neuM.size!==TIER.size)neuB=true;TIER=neuM;tierT=t;M.tiere=n;if(neuB&&cam.lod<STUFEN&&!glob){plan();nkNeu()}}
 function tierBilder(objekte){var ob=objekte&&objekte['tier-reh'];TBILD=null;if(!ob||!ob.bild)return;TBILD=[];
  for(var r=0;r<4;r++){var b=S.richtungsBild(ob,r)||ob.bild,c=S.zuCanvas(b,S.PALETTE);TBILD.push({c:c,p:punktBild(c),w:b.w,h:b.h,ax:b.ax,ay:b.ay})}}
 function tierBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=22*f*f*22;
  TIER.forEach(function(e,id){if(e.sx==null||e.sx<-1e8)return;var dx=e.sx-px,dy=e.sy-8*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best={id:id,zust:e.zust}}});return best}
 function tiereMalen(CX,CY,Z,W,H){var t=performance.now(),n=0,geht=false;
  TIER.forEach(function(e){var L=tierLage(e,t),x=L[0],y=L[1];x+=Math.round((cam.x-x)/WX)*WX;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;
   var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2;e.sx=-1e9;if(sx<-32||sy<-32||sx>W+32||sy>H+48)return;n++;e.sx=sx;e.sy=sy;if(TBILD&&nkTier(e,x,y))return;if(L[2])geht=true;
   var B=TBILD&&TBILD[(e.dirN==null?e.dir:e.dirN)&3],vd=verdeckt(x,y,B?B.ay:14);
   if(B)g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
   else{g.fillStyle=ERSATZ;g.fillRect(Math.round(sx-6/Z),Math.round(sy-10/Z),Math.max(2,Math.round(12/Z)),Math.max(2,Math.round(10/Z)))}});
  M.tiereSichtbar=n;tierGeht=geht}
 // ── T1b Wildtiere (wildsicht.js im Weltkern, 28.11.2026): wild(d) bekommt nur bei einer Änderung alle lebenden Tiere der Kartenstücke im Fenster um den Blick
 // (je Tier 6 Zahlen). Sie stehen still an ihrem Platz (Verhalten kommt mit T2), mehrere auf einem Feld leicht versetzt (aus der Kennung). Reh mit dem Kartei-Bild
 // tier-reh (Richtung aus der Kennung, wie G8), alle anderen mit einem Ersatzbild je Art (einmal vorgezeichnete Fläche in Artgröße aus Palettenfarben), bis T4
 // die Bilder bringt. Gezeichnet wird nur, was im Bild ist; Antippen meldet Kennung und Art (o.beiWild). Notausschalter ?t1b=0. ──
 var WILD=[], WART=[], WERS={}, WILD_AUS=/[?&]t1[ab]=0/.test(location.search||'');
 // T2 Tiere in der Welt (tierwelt-karte.js mit eigenem Tierkern, 07.12.2026): beim ersten Wildtier geladen, bewegt und zeichnet die Tiere im Sichtbereich
 // (grasen, wandern, fliehen, jagen, Rudel folgt Leittier), auch in First Person. Bis zum Laden und ohne Tierkern stehen sie still wie in T1b. Notausschalter ?t2=0. ──
 // NK14b1: gesperrte Felder für die Tiere (Weltkern, tiersperre.js) und feste Dinge der Karte gehen an den Tierkern; er führt auch die Meute und die Rehe der Jagdkette um Gebäude (meOrt, tierLage)
 var TW_SPERRE=null, NB1_AUS=/[?&]nk14b1?=0/.test(location.search||'');function tiersperre(d){if(tot||NB1_AUS)return;if(!TWELT&&d.buf.length)twLaden();if(TWELT&&TWELT.sperre)TWELT.sperre(d);else TW_SPERRE=d}
 function meuteSenden(){if(TWELT&&TWELT.meute)TWELT.meute(MEUTE.map(function(m){return{q:m.t.q,x0:m.t.x0,y0:m.t.y0,x:m.t.x,y:m.t.y}}))}
 function rehListe(){if(!TIER.size)return null;var L=[0];TIER.forEach(function(e,id){L.push(id,e.px/256,e.py/256,e.dir);L[0]++});return L}
 var TWELT=null, TW_FEHLT=false, TW_LADE=false, TW_ERDE=null, TW_AUS=WILD_AUS||/[?&]t2=0/.test(location.search||''), TWAPI=null;
 function twLaden(){if(TW_AUS||TW_LADE||tot)return;TW_LADE=true;
  TWAPI={nk:function(e,x,y){return nkTier(e,x,y)},neu:function(){nkNeu()},um:nkUm,g:g,cv:cv,WX:WX,umX:umX,S:S,BASIS:BASIS,V:V,hoeheBei:function(x,y){return hoeheBei(x,y)},cam:function(){return cam},tick:function(){return plTick()},verdeckt:function(x,y,a){return verdeckt(x,y,a)},
   punkt:function(c){return punktBild(c)},plan:function(){plan()},objekte:function(){return FOBJ||NOBJ||{}},blatt:function(art){return WBL[art]||null},
   rehe:rehListe,
   stoerer:function(){var t=performance.now(),tk=plTick(),L=[];PER.forEach(function(e){var p=perLage(e,t);L.push({x:p[0],y:p[1],a:-1})});MEUTE.forEach(function(m){var q=meLage(m.t,tk),o=meOrt(m.t,q,0,0,0);L.push({x:o[0],y:o[1],a:-1})});return L}};
  var s2=document.createElement('script');s2.src=BASIS+'tierwelt-karte.js?v='+V;s2.onerror=function(){TW_FEHLT=true};
  s2.onload=function(){if(tot||!window.AT3TIERWELT)return;window.AT3TIERWELT.start(TWAPI).then(function(T){if(tot)return;TWELT=T;if(T.fest){T.fest(festFelder());meuteSenden();if(TW_SPERRE){T.sperre(TW_SPERRE);TW_SPERRE=null}}if(TW_ERDE){T.welt(TW_ERDE);TW_ERDE=null}T.wild(WILD,WART);plan()},function(e){console.warn('Tierwelt:',e)})};
  document.head.appendChild(s2)}
 var WGR={reh:[13,10,'#9a6a3c'],wildschwein:[14,10,'#4a3a2c'],hase:[9,7,'#b8a282'],wolf:[14,10,'#8d8a84'],baer:[19,15,'#5a3c24'],hund:[12,9,'#9a7a54'],meute:[12,9,'#6a4a2c'],loewe:[22,13,'#b08a50']};   // Breite, Höhe, Grundfarbe (Vorschlag)
 function wild(d){if(tot||WILD_AUS)return;var a=d.buf,n=a[0]|0,L=new Array(n);if(d.arten)WART=d.arten;
  for(var i=0;i<n;i++){var o2=1+i*6,id=a[o2],h=(id%65521)*2654435761>>>0;L[i]={id:id,x:a[o2+1]+.5+((h&7)-3.5)*.09,y:a[o2+2]+.5+(((h>>3)&7)-3.5)*.09,art:a[o2+3]|0,hp:a[o2+4],leit:a[o2+5]===1,dir:(h>>6)&3,sx:-1e9,sy:0}}
  L.sort(function(p,q){return(p.x+p.y)-(q.x+q.y)});WILD=L;M.wild=n;M.wildMs=d.ms||0;if(TWELT)TWELT.wild(WILD,WART);else if(n)twLaden();if(cam.lod<STUFEN&&!glob){plan();nkNeu()}}
 function wildErsatz(id){if(WERS[id])return WERS[id];var g0=WGR[id]||[10,8,'#6e6258'],P=S.PALETTEN[S.PALETTE].farben,want=[parseInt(g0[2].slice(1,3),16),parseInt(g0[2].slice(3,5),16),parseInt(g0[2].slice(5,7),16)],bi=0,bd=1e9;
  for(var i=0;i<P.length;i++){var c=S.farbe(P[i]),dd=(c[0]-want[0])*(c[0]-want[0])+(c[1]-want[1])*(c[1]-want[1])+(c[2]-want[2])*(c[2]-want[2]);if(dd<bd){bd=dd;bi=i}}
  var hell=S.farbe(P[bi]),dunk=S.farbe(P[S.dunkler(bi)]),w=g0[0],h=g0[1],cv2=document.createElement('canvas');cv2.width=w;cv2.height=h;var q=cv2.getContext('2d');
  var rand=S.farbe(P[S.dunkler(S.dunkler(bi))]);q.imageSmoothingEnabled=false;   // Rand dunkel, Körper in Grundfarbe, oben ein heller Streifen: hebt sich vom Boden ab
  q.fillStyle='rgb('+rand.join(',')+')';q.beginPath();q.ellipse(w/2,h/2,w/2,h/2,0,0,7);q.fill();
  q.fillStyle='rgb('+dunk.join(',')+')';q.beginPath();q.ellipse(w/2,h/2,w/2-1,h/2-1,0,0,7);q.fill();
  q.fillStyle='rgb('+hell.join(',')+')';q.beginPath();q.ellipse(w/2,h/2-1,w/2-2,h/2-2,0,0,7);q.fill();
  var im=q.getImageData(0,0,w,h),D2=im.data;for(var k=3;k<D2.length;k+=4)D2[k]=D2[k]<128?0:255;q.putImageData(im,0,0);   // harte Kanten (keine Zwischenfarben)
  WERS[id]={c:cv2,p:punktBild(cv2),w:w,h:h,ax:w/2,ay:h-1,ersatz:true};return WERS[id]}
 // L3b3: vorgezeichnete Blätter je Art von außen (wildBlatt, Farbnummern AT3-64; Löwe: 0/1 Leittier rechts/links, 2/3 übrige rechts/links), bis dahin das Ersatzbild
 var WBL={};function wildBlatt(art,L){if(!L||!L.length){delete WBL[art];return}var pal=S.PALETTEN[S.PALETTE].farben.map(function(f){return S.farbe(f)});
  WBL[art]=L.map(function(B){var c=document.createElement('canvas');c.width=B.w;c.height=B.h;var q=c.getContext('2d'),im=q.createImageData(B.w,B.h),d=im.data;
   for(var i=0;i<B.p64.length;i++){var n=B.p64[i];if(n===255||!pal[n])continue;d[i*4]=pal[n][0];d[i*4+1]=pal[n][1];d[i*4+2]=pal[n][2];d[i*4+3]=255}q.putImageData(im,0,0);
   return{c:c,p:punktBild(c),w:B.w,h:B.h,ax:B.ax,ay:B.ay,p64:B.p64}});if(cam.lod<STUFEN&&!glob){plan();nkNeu()}}      // L3b: p64 bleibt für das First-Person-Bild (tierwelt-karte.js fpBlatt)
 function wildBild(e){var id=WART[e.art],V=WBL[id];if(V)return V[(e.leit||V.length<3?0:2)+(e.dir&1)]||V[0];return id==='reh'&&TBILD?TBILD[e.dir]:wildErsatz(id)}
 function twWartet(){return !TWELT&&!TW_AUS&&!NB1_AUS&&!TW_FEHLT}      // NK14b1: Bis der Tierkern da ist und weiß, was gesperrt ist, erscheint kein Tier
 function wildMalen(CX,CY,Z,W,H){var n=0;if(!twWartet())for(var i=0;i<WILD.length;i++){var e=WILD[i],x=e.x,y=e.y;x+=Math.round((cam.x-x)/WX)*WX;e.sx=-1e9;
   var sx0=((x-y)*32-CX)/Z+W/2;if(sx0<-40||sx0>W+40)continue;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)continue;
   var sx=sx0,sy=((x+y)*16-h*8-CY)/Z+H/2;if(sy<-40||sy>H+48)continue;n++;e.sx=sx;e.sy=sy;if(nkTier(e,x,y))continue;
   var B=wildBild(e),vd=verdeckt(x,y,B.ay);g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)))}
  M.wildSichtbar=n}
 function wildBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=22*f*f*22;
  var WL=TWELT?TWELT.liste():WILD;for(var i=0;i<WL.length;i++){var e=WL[i];if(e.sx<-1e8)continue;var dx=e.sx-px,dy=e.sy-6*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=wildInfo(e)}}return best}
 function wildInfo(e){return{id:e.id,art:WART[e.art],x:Math.floor(e.wx!=null?e.wx:e.x),y:Math.floor(e.wy!=null?e.wy:e.y)}}
 // ── N10c2b1 Meute der Hatz (hatzzug.js, 29.11.2026): meute(L) bekommt die laufenden Hatzen (Start = Ludus, Ziel = Ort, Zeiten). Die Lage jedes Hunds rechnet die Karte
 // aus der Weltuhr (plTick, wie die Arbeiter der Außenposten), querfeldein in gerader Linie, die Meute leicht gefächert; am Ziel stehen sie, bis der Kampf gebucht ist.
 // Bild: Ersatzbild der Art „hund“ (wie die Wildhunde, T1b) dunkler und mit rotem Halsband (eigene Hunde), bis T4 die Tierbilder bringt. Nur Hunde im Bild werden
 // gezeichnet; laufen welche im Bild, zeichnet ein eigener Zeitgeber nach. Antippen meldet den Hund (o.beiMeute). Notausschalter ?n10c2b=0 (spiel.js schickt nichts). ──
 var MEUTE=[], meT=0, ME_MS=50, MBILD=null;
 // N12k2c1 Hunderennen: rennhunde.js hängt sich mit rennhunde(f) ein und malt die Renner selbst (Bild der eigenen Meute, nur Hunde im Bild). Notausschalter ?n12k2c=0
 var BUEHNE=null;      // N12i2b: theaterbuehne.js hängt sich mit buehne(f) ein (malen, fp), nutzt RHAPI. Notausschalter ?n12i2b=0
 var NAHV=null;      // LW2b: nahverkehr.js hängt sich mit nahverkehr(f) ein (malen, bei), nutzt RHAPI; nur mit „Traffic“ an. Notausschalter ?lw2b=0
 var SLEB=null, SLON=[];      // LW6: stadtleben.js hängt sich mit stadtleben(f) ein (malen, bei, ortNeu, vomOrtskern), nutzt RHAPI (dazu ortskern, gen); SLON: Stadtpläne vor dem Einhängen. Notausschalter ?lw6=0
 var TSCH=null;      // N12k3c2: tierschau.js hängt sich mit tierschau(f) ein (malen, bei), nutzt RHAPI. Notausschalter ?n12k3c=0
 var RENNH=null, RHAPI={stadtVerdeckt:function(x,y,h){return SDK?SDK.verdeckt(x,y,h):0},stadtStufe:function(k){return SDK?SDK.stufe(k):null},ortskern:function(m){if(!okern)return false;okern.postMessage(m);return true},gen:function(){return gen},g:g,WX:WX,umX:umX,cv:cv,hoeheBei:function(x,y){return hoeheBei(x,y)},cam:function(){return cam},tick:function(){return plTick()},bild:function(){return meuteBild()},pal:function(){return S.PALETTEN[S.PALETTE].farben.map(function(f){return S.farbe(f)})},verdeckt:function(x,y,a){return verdeckt(x,y,a)},zf:function(){return zf()},plan:function(){plan()}};
 // TF5 Suchtrupp (TIERFANG_FAHRPLAN.md): suchkarte.js malt den Karren und seine Karte selbst; geladen erst, wenn ein Trupp unterwegs ist. Notausschalter ?tf5=0, ?tf=0
 var SUK=null, SUM=null, SUL=false;
 function suche(m){if(tot||/[?&]tf5?=0(?![0-9])/.test(location.search))return;SUM=m;if(SUK){SUK.meld(m);return}if(!m||!m.trupp||SUL||!kern||!kern.suche)return;SUL=true;var s=document.createElement('script');s.src=BASIS+'suchkarte.js?v='+V;
  s.onload=function(){if(tot||!window.AT3SUCHKARTE)return;SUK=window.AT3SUCHKARTE.start({g:g,cv:cv,S:S,V:V,BASIS:BASIS,WX:WX,umX:umX,kern:kern,FK:FK,hoeheBei:RHAPI.hoeheBei,cam:RHAPI.cam,tick:RHAPI.tick,pal:RHAPI.pal,verdeckt:RHAPI.verdeckt,zf:RHAPI.zf,plan:RHAPI.plan,punkt:punktBild,wildBlatt:wildBlatt,
    laeuft:function(){return PLZ.fest!=null||PLZ.v>0&&performance.now()-PLZ.at<1000},strassen:gkReis,gkSicht:function(){return !!(GA&&GA.sicht&&gkReis())},meerBei:function(x,y){return meerBei(x,y)},globus:function(){return !!glob},objekte:function(){return FOBJ||NOBJ||{}},arten:function(){return WART},blatt:function(id){return WBL[id]||null},fig:function(id){return FIG.get(id)||null},pbild:function(){return PBILD},
    folgeAus:function(){if(NWEG)NWEG.folgen(false);if(WEGK)WEGK.folgen(false);if(FOLGE){folgen(null);if(o.beiFolge)o.beiFolge({aus:true})}},blick:function(x,y){if(glob||wahl)return;cam.x=umX(x);cam.y=halteY(y);blick()}});SUK.meld(SUM)};
  s.onerror=function(){setTimeout(function(){SUL=false;suche(SUM)},5000)};document.head.appendChild(s)}
 addEventListener('at3:suche',function(e){suche(e.detail)});setTimeout(function(){if(!SUM&&kern&&kern.zustand&&kern.zustand.suche)suche(kern.zustand.suche)},0);
 // NA9 Der Weg durch die Nacht (NACHTARBEIT_FAHRPLAN.md): nachtweg.js malt Trupp und Nacht selbst (NA9b: auf den echten Straßen, über dem Meer im Boot); geladen erst, wenn ein Trupp der Nachtarbeit unterwegs ist. Notausschalter ?na9=0, ?na=0
 var NWEG=null, NWM=null, NWL=false;
 function nachtweg(m){if(tot||/[?&]na9?=0(?![0-9])/.test(location.search))return;NWM=m;if(NWEG){NWEG.meld(m);return}if(!m||!m.st||NWL||!kern)return;NWL=true;var s=document.createElement('script');s.src=BASIS+'nachtweg.js?v='+V;
  s.onload=function(){if(tot||!window.AT3NACHTWEG)return;NWEG=window.AT3NACHTWEG.start({schiff:schiff,schiffFarbe:schiffFarbe,meerBei:function(x,y){return meerBei(x,y)},g:g,cv:cv,S:S,V:V,BASIS:BASIS,WX:WX,umX:umX,kern:kern,FK:FK,hoeheBei:RHAPI.hoeheBei,cam:RHAPI.cam,tick:RHAPI.tick,pal:RHAPI.pal,verdeckt:RHAPI.verdeckt,zf:RHAPI.zf,plan:RHAPI.plan,punkt:punktBild,frage:function(f,w){return frage(f,w)},
    laeuft:function(){return PLZ.fest!=null||PLZ.v>0&&performance.now()-PLZ.at<1000},globus:function(){return !!glob},unter:function(){return !!(GA&&GA.unter)},lage:gkLage,fig:function(id){return FIG.get(id)||null},
    folgeAus:function(){if(SUK)SUK.folgen(false);if(WEGK)WEGK.folgen(false);if(FOLGE){folgen(null);if(o.beiFolge)o.beiFolge({aus:true})}},blick:function(x,y){if(glob||wahl)return;cam.x=umX(x);cam.y=halteY(y);blick()}});NWEG.meld(NWM)};
  s.onerror=function(){setTimeout(function(){NWL=false;nachtweg(NWM)},5000)};document.head.appendChild(s)}
 addEventListener('at3:nacht',function(e){nachtweg(e.detail)});setTimeout(function(){if(!NWM&&kern&&kern.zustand&&kern.zustand.nacht)nachtweg(kern.zustand.nacht)},0);
 function meute(L){if(tot)return;MEUTE=(L||[]).map(function(t){return{t:t,h:t.hunde.map(function(d,i){return{d:d,i:i,sx:-1e9,sy:0}})}});meuteSenden();if(MEUTE.length&&!TWELT)twLaden();M.meute=MEUTE.reduce(function(n,m){return n+m.h.length},0);if(cam.lod<STUFEN&&!glob){plan();nkNeu()}}
 function meLage(t,tk){var HL=window.AT3HATZZUG;if(HL&&HL.lage){var q=HL.lage(t,tk);return[q[0],q[1],!!q[2]]}var x0=t.x0+.5,y0=t.y0+.5,x1=t.x+.5,y1=t.y+.5,f,d=x1-x0;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;
  if(t.zu===0)f=(tk-t.ab)/Math.max(1,t.an-t.ab);else if(t.zu===1)f=1;else f=1-(tk-(t.heim-t.t))/Math.max(1,t.t);f=Math.max(0,Math.min(1,f));
  return[x0+d*f,y0+(y1-y0)*f,t.zu!==1&&f>0&&f<1]}
 // NK14b1: Platz eines Hunds. Ist die Luftlinie frei, wie immer im Rudel (ox, oy); führt sie durch ein Haus, hintereinander auf der Bahn des Tierkerns, bei gleichem Fortschritt und gleicher Dauer
 var meA=[0,0,0], meB=[0,0,0], meR=[0,0];
 function meOrt(t,q,j,ox,oy){meR[0]=q[0]+ox;meR[1]=q[1]+oy;if(!TWELT||!TWELT.bahn)return meR;var dx=q[0]-t.x0-.5,dy=q[1]-t.y0-.5;if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;var s=Math.sqrt(dx*dx+dy*dy),D=TWELT.bahnLang(t.q);if(!D)return meR;
  // e: wie eng es beim Vordersten oder bei diesem Hund ist. 1 = nur auf der Bahn, j Plätze dahinter; 0 = Rudel
  var sj=Math.max(0,Math.min(D,t.zu===2?s+j*.9:s-j*.9)),b=TWELT.bahn(t.q,s,meA),c=TWELT.bahn(t.q,sj,meB),e=Math.max(b?b[2]:0,c?c[2]:0);if(!e)return meR;var cx=b?b[0]:q[0],cy=b?b[1]:q[1];
  if(b){if(cx-q[0]>WX/2)cx-=WX;else if(cx-q[0]<-WX/2)cx+=WX}if(!c){c=meB;c[0]=t.x0+.5+(s>.01?dx*sj/s:0);c[1]=t.y0+.5+(s>.01?dy*sj/s:0)}if(c[0]-cx>WX/2)c[0]-=WX;else if(c[0]-cx<-WX/2)c[0]+=WX;
  meR[0]=umX((cx+ox)*(1-e)+c[0]*e);meR[1]=(cy+oy)*(1-e)+c[1]*e;return meR}
 function meuteBild(){if(MBILD)return MBILD;var B=wildErsatz('meute'),q=B.c.getContext('2d'),P=S.PALETTEN[S.PALETTE].farben,bi=0,bd=1e9;
  for(var i=0;i<P.length;i++){var c=S.farbe(P[i]),dd=(c[0]-178)*(c[0]-178)+(c[1]-34)*(c[1]-34)+(c[2]-28)*(c[2]-28);if(dd<bd){bd=dd;bi=i}}
  var r=S.farbe(P[bi]);q.fillStyle='rgb('+r.join(',')+')';q.fillRect(2,2,3,2);   // Halsband vorn am Kopf
  MBILD={c:B.c,p:punktBild(B.c),w:B.w,h:B.h,ax:B.ax,ay:B.ay};return MBILD}
 function meuteMalen(CX,CY,Z,W,H){var tk=plTick(),t=performance.now(),n=0,geht=false,nah=false,B=meuteBild();
  for(var a=0;a<MEUTE.length;a++){var m=MEUTE[a],L=meLage(m.t,tk);
   for(var i=0;i<m.h.length;i++){var e=m.h[i],j=e.i,mo=meOrt(m.t,L,j,((j%3)-1)*.7+(L[2]?Math.sin(t/90+j*1.7)*.12:0),(Math.floor(j/3)-.5)*.7),x=mo[0],y=mo[1];e.sx=-1e9;
    x+=Math.round((cam.x-x)/WX)*WX;var sx=((x-y)*32-CX)/Z+W/2,sy0=((x+y)*16-cam.z*8-CY)/Z+H/2;if(L[2]&&sx>-W&&sx<2*W&&sy0>-H&&sy0<2*H)nah=true;if(sx<-40||sx>W+40)continue;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)continue;
    var sy=((x+y)*16-h*8-CY)/Z+H/2-(L[2]&&((Math.floor(t/120)+j)&1)?1:0);if(sy<-40||sy>H+48)continue;n++;e.sx=sx;e.sy=sy;if(nkTier(e,x,y))continue;if(L[2])geht=true;
    var vd=verdeckt(x,y,B.ay);g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)))}}
  M.meuteSichtbar=n;if((geht||nah)&&!meT)meT=setTimeout(function(){meT=0;plan();nkNeu()},geht?ME_MS:ME_MS*6)}   // laufen Hunde aufs Bild zu: seltener nachzeichnen, damit sie nicht plötzlich auftauchen
 function meuteBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=22*f*f*22;
  for(var a=0;a<MEUTE.length;a++){var m=MEUTE[a];for(var i=0;i<m.h.length;i++){var e=m.h[i];if(e.sx<-1e8)continue;var dx=e.sx-px,dy=e.sy-6*f/(zf())-py,d=dx*dx+dy*dy;
   if(d<bd){bd=d;best={hund:e.d,q:m.t.q,zu:m.t.zu,ort:m.t.ort,ziel:m.t.ziel}}}}return best}
 // ── AR2b Zuschauer der großen Arena (Thomas 21.11.2026): besucher(d) bekommt nach jedem Takt je Zuschauer 9 Zahlen (besucher.js meld). Draußen wie die Arbeiter
 // (Lage gleitet, Gehen 8, Stehen 1), drinnen rechnet die Karte den Weg aus dem Fortschritt nach: vom Häuschen die Treppe hinauf auf den Umgang, den Umgang
 // entlang, den Rang hinunter zum Platz (wie 2.0 welt-arena.js innen); Sitzende zeigen nur den Oberkörper (wie 2.0 drawSit), Blick zur Mitte. Draußen hinter
 // dem Arena-Bild (weiter hinten als ihre Mitte und im Bild) wird niemand gezeichnet. Blatt je Besuchertyp (60, Kampfkern, figurbild.js karte btypen);
 // fehlt eins für einen Sichtbaren, meldet die Karte es (o.beiBesFehlt), bis dahin Ersatzbild. Auf 2× das Kartenblatt doppelt (Thomas). Nur Rechnen, kein Bild neu.
 var BESU=new Map(), besT=0, besDt=50, BFIG=new Map(), besGeht=false, BINFO=null, besFehltL=[], besMeldT=0, B_SITZT=4, B_HINEIN=3, B_HINAUS=5;
 var AR2B_AUS=/[?&]ar2b=0/.test(location.search);
 // Z4b (Thomas 21.11.2026): auf 2× und 4× eigene Nahblätter je Besuchertyp (volle 1.0-Figur ohne Waffen, figurbild.js nahKarte btypen, nur Gehen und Stehen).
 // Nur für Typen im Bild, in Ruhe gemeldet (o.beiBesFehlt), bis dahin auf 4× das 2×-Blatt doppelt, sonst das Kartenblatt. Lager je Stufe: bis 20 (2×) bzw. 8 (4×),
 // Typen aus dem Bild zuerst raus; sind mehr Typen im Bild, wächst es bis 30 bzw. 12, darüber bleibt das Ersatzblatt. Speicher (Thomas 21.11.2026): außerhalb von 4×
 // wird das 4×-Lager geleert (bis ~9 MB), beim nächsten Heranzoomen neu gezeichnet. Notausschalter ?z4b=0 (wie AR2b).
 var BN={2:new Map(),4:new Map()}, BNK={2:{gehen:0,stehen:8,w:45,h:58,ax:22,ay:50},4:{gehen:0,stehen:8,w:90,h:115,ax:45,ay:99}}, BNMAX={2:20,4:8}, BNHART={2:30,4:12},
  BSEEN=new Map(), besNahFehltL=[], besNahStufe=0, Z4B_AUS=/[?&]z4b=0/.test(location.search);
 var FPFEHLT=[], AR2C2_AUS=/[?&]ar2c2=0/.test(location.search);      // AR2c2: Typen, die First Person sieht, aber noch kein Blatt hat (Notausschalter ?ar2c2=0)
 function besucherNahBlaetter(r){if(!r||!r.nah)return;var s=r.stufe===4?4:2,K=BNK[s],Mp=BN[s],rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){K[p.id]=p.ab});K.w=r.fw;K.h=r.fh;K.ax=r.ax;K.ay=r.ay;
  (r.blaetter||[]).forEach(function(b){Mp.set(b.pid,{c:f1Canvas(b.w,b.h,b.p64,rgb),t:t})});
  if(Mp.size>BNMAX[s]){var L=[];Mp.forEach(function(v,typ){L.push([BSEEN.get(typ)||0,v.t,typ])});L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
   for(var i=0;Mp.size>BNMAX[s]&&i<L.length;i++){if(t-L[i][0]<1000)break;Mp.delete(L[i][2])}}      // nur Typen, die seit 1 s nicht mehr im Bild waren
  M['besNah'+s]=Mp.size;M.besNahMs=(M.besNahMs||0)+performance.now()-t;plan()}
 function besucher(d){if(tot||AR2B_AUS)return;var t=performance.now(),a=d.buf,n=a[0]|0,neuM=new Map(),neuB=false;if(besT){var dt=t-besT;if(dt>5&&dt<400)besDt=besDt*.7+dt*.3}
  for(var i=0;i<n;i++){var o2=1+i*9,id=a[o2],e=BESU.get(id),px=a[o2+1],py=a[o2+2],st=a[o2+3],pr=a[o2+6];
   if(e&&e.st===st){var L=perLage(e,t,besT,besDt);e.px0=L[0]*256;e.py0=L[1]*256;e.pr0=e.pr0+(e.pr-e.pr0)*Math.min(1,Math.max(0,(t-besT)/besDt))}else{e={px0:px,py0:py,pr0:pr};neuB=true}
   if(e.px!==px||e.py!==py||e.pr!==pr)neuB=true;e.px=px;e.py=py;e.st=st;e.typ=a[o2+4];e.sitz=a[o2+5];e.pr=pr;e.dir=a[o2+7]&15;if(gangWort(e,a[o2+7]>>4))neuB=true;e.sp=a[o2+8];neuM.set(id,e)}
  if(neuM.size!==BESU.size)neuB=true;BESU=neuM;besT=t;M.besucher=n;if(neuB&&cam.lod<STUFEN&&!glob)plan()}
 // Arena für die Innenwege: {x,y (linke obere Ecke), w,h, ein,aus ([x,y,seite] oder null)} und die Sitzdaten (arena-sitze.js)
 function besucherArena(A,SZ){BINFO=A&&SZ&&A.x>=0?{x:A.x,y:A.y,cx:A.x+A.w/2,cy:A.y+A.h/2,ein:A.tor&&A.ein?A.tor[0]:A.ein,aus:A.tor&&A.aus?A.tor[1]:A.aus,S:SZ}:null}      // N12cb: im Tormodus beginnt der Innenweg am Tor
 function besucherBlaetter(r){if(!r)return;var rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){FK[p.id]=p.ab});if(r.n)FK.n=r.n;if(r.fw){FK.w=r.fw;FK.h=r.fh;FK.ax=r.ax;FK.ay=r.ay}
  (r.blaetter||[]).forEach(function(b){var c=f1Canvas(b.w,b.h,b.p64,rgb);BFIG.set(b.pid,{c:c,p64:b.p64,w:b.w,h:b.h,vh:b.vh||null})});if(r.vhN)FK.vhN=r.vhN;      /* AR2c1: Nummern und vorn/hinten bleiben für First Person */M.besFigurenMs=(M.besFigurenMs||0)+performance.now()-t;M.besFiguren=BFIG.size;plan()}
 // Weg drinnen bei Anteil f (0 = am Häuschen, 1 = auf dem Platz): [x, y, Höhe in Bildpunkten über dem Boden der Arena-Mitte, oder null = Boden des Häuschens]
 var TREPPE=40;
 function innenLage(h,s,tt,T){var B=BINFO,S=B.S,P=S.plaetze[s],hx=h[0]+.5,hy=h[1]+.5,dx=hx-B.cx,dy=hy-B.cy;dx-=Math.round(dx/WX)*WX;var ah=Math.atan2(dy,dx),
   Ru=S.umgang/16,Rr=S.rang[P[3]]/16,as=P[2]*Math.PI/1800,da=as-ah;da-=Math.round(da/(2*Math.PI))*2*Math.PI;var Hu=S.hoehe.umgang,Hs=P[4]-4;
  if(tt<TREPPE){var f=tt/TREPPE,ux=B.cx+Math.cos(ah)*Ru,uy=B.cy+Math.sin(ah)*Ru;return[hx+(ux-hx)*f,hy+(uy-hy)*f,f,Hu]}      // Treppe: Höhe vom Häuschen zum Umgang (f)
  var L1=Math.abs(da)*Ru,L2=Math.max(0,Ru-Rr),q=(tt-TREPPE)/Math.max(1,T-TREPPE)*(L1+L2);
  if(q<L1){var a=ah+da*(L1?q/L1:1);return[B.cx+Math.cos(a)*Ru,B.cy+Math.sin(a)*Ru,1,Hu]}
  var g=L2?Math.min(1,(q-L1)/L2):1,r=Ru+(Rr-Ru)*g;return[B.cx+Math.cos(as)*r,B.cy+Math.sin(as)*r,1,Hu+(Hs-Hu)*g]}
 function innenDauer(h,s){var B=BINFO,P=B.S.plaetze[s],x0=h[0]-B.x;x0-=Math.round(x0/WX)*WX;var hx=x0*16+8,hy=(h[1]-B.y)*16+8,dx=Math.abs(P[0]-hx),dy=Math.abs(P[1]-hy),d=Math.max(dx,dy)+(Math.min(dx,dy)>>1);return TREPPE+Math.floor(d*25/16)}
 // AR2c2: Lage eines Zuschauers jetzt (Karte und First Person gemeinsam): {x,y (Welt), zp (Höhe in Kartenpunkten), sitzt, innen, re (Kartenreihe), geht}, null = nicht zeigen
 function besLage(e,id,t,B,hc){var gh=false,x,y,zp,sitzt=false,innen=false,re,f=Math.min(1,Math.max(0,besDt>0?(t-besT)/besDt:1)),pr=e.pr0+(e.pr-e.pr0)*f;
   if(e.st===11||e.st===12||e.st===13){var LT=perLage(e,t,besT,besDt),hT=RENNH&&RENNH.hoehe?RENNH.hoehe(RHAPI,LT[0],LT[1]):null;if(hT==null)hT=hoeheBei(umX(Math.floor(LT[0])),Math.floor(LT[1]));      // N12k2c1: auf der Rennbahn Höhe des Bilds
   if(hT==null)hT=cam.z;var dT=e.dir&3;      // N12i1b: Parkgast im Theater (theatergaeste.js), Höhe in pr
    return{x:LT[0],y:LT[1],zp:hT*8+pr,sitzt:e.st===12,innen:true,re:dT===0||dT===2?0:1,geht:e.st===11,steht:e.st===13,th:1,dz:pr/32,hx:dT===0?1:dT===3?-1:0,hy:dT===1?1:dT===2?-1:0}}
   if((e.st===B_HINEIN||e.st===B_HINAUS||e.st===B_SITZT)&&B&&e.sitz>=0&&e.sitz<B.S.plaetze.length){innen=true;
    if(e.st===B_SITZT){var P=B.S.plaetze[e.sitz];x=B.x+P[0]/16;y=B.y+P[1]/16;zp=hc*8+P[4]-4;sitzt=true;var cdx=(B.cx-x)-(B.cy-y);re=cdx>=0?0:1}
    else{var h=e.st===B_HINEIN?B.ein:B.aus;if(!h)return null;var T=innenDauer(h,e.sitz),tt=pr/256*T;if(e.st===B_HINAUS)tt=T-tt;
     var p=innenLage(h,e.sitz,tt,T),p2=innenLage(h,e.sitz,Math.min(T,Math.max(0,tt+(e.st===B_HINAUS?-4:4))),T),hh=hoeheBei(umX(h[0]),h[1]);if(hh==null)hh=hc;
     x=p[0];y=p[1];zp=hh*8+(hc*8+p[3]-hh*8)*p[2];var sd=((p2[0]-p2[1])-(p[0]-p[1]));re=sd>=0?0:1;gh=true}}
   else{var L=perLage(e,t,besT,besDt);x=L[0];y=L[1];gh=!!L[2];e.geht=L[2];var hb=hoeheBei(umX(Math.floor(x)),Math.floor(y));zp=(hb==null?cam.z:hb)*8;re=(e.dir&3)===0||(e.dir&3)===2?0:1}
   return{x:x,y:y,zp:zp,sitzt:sitzt,innen:innen,re:re,geht:gh}}
 // NK11: Zuschauer draußen in die Schicht der bewegten Dinge (dinge.js), dann verdecken sie Arena, Häuser und Bäume. Gerechnet wird hier, gemalt dort mit demselben Bild. Sitzende und wer drinnen geht bleiben auf weltCv über dem Ring; sind mehr als 80 draußen im Bild, alle (Obergrenze der Schicht)
 var nkZL=[], nkZT=[], nkZN=0, nkZA=false, nkZVor=0;
 function nkZuschauer(){return nkZA?nkZL:nkLeer}
 var nkLeer=[];
 function nkZBild(id,c,sx,sy,K,m,x,y,ax,ay){var n=nkZL.length,d=nkZT[n]||(nkZT[n]={id:0,bild:null,sx:0,sy:0,sw:0,sh:0,x:0,y:0,ax:0,ay:0,m:1,umriss:1,zu:0,fu:0,fv:0,k:0,bx:0,by:0,bw:0,bh:0,quelle:'',nr:0,ord:0});d.id=id;d.bild=c;d.sx=sx;d.sy=sy;d.sw=K.w;d.sh=K.h;d.m=m;d.x=x;d.y=y;d.ax=ax;d.ay=ay;nkZL.push(d)}
 function besucherMalen(CX,CY,Z,W,H){nkZL.length=0;nkZA=nkAB&&nkDinge()&&nkZN<=(nkZA?80:60);nkZN=0;var GA=gang(),t=performance.now(),n=0,hinten=0,geht=false,fehlt={},fl=[],B=BINFO,AN=null,ruht=t-zoomZeit>RUHE_MS,
   nS=cam.nah&&cam.lod===0&&!Z4B_AUS?(cam.nah===2&&!Z4AUS?4:2):0,nf={},nfl=[];      // Z4b: Nahstufe der Zuschauer
  for(var fi=0;fi<FSICHT.length;fi++){var fe=FSICHT[fi];if(fe.anl&&fe.B)AN=fe}      // N12e0c: nur die gezeichneten festen Bilder (gleiche Reihenfolge)
  var hc=B?hoeheBei(umX(Math.floor(B.cx)),Math.floor(B.cy)):null;if(hc==null)hc=cam.z;
  // SB22 (05.12.2026): Gäste auf den Wegen (der häufigste Fall) ohne Zwischenobjekte rechnen, wer seitlich aus dem Bild ist, fällt vor der Höhe heraus; die Faust wird nur gefragt,
  // wenn sie etwas hält oder abgesetzt hat (AT3FAUST.hand/platz). Gleiche Rechnung wie besLage/perLage, gleiche Bilder. Notausschalter ?sb22=0
  if(besucherMalen.aus===undefined)besucherMalen.aus=/[?&]sb22=0/.test(location.search);var sb=!besucherMalen.aus&&!window.AT3_SB22_AUS,warm=sb?3:1e9,kalt=false,FA=FAUST&&window.AT3FAUST,fau=!!FAUST&&(!FA||!!FA.hand||FA.platz()>0),pf=besDt>0?(t-besT)/besDt:1,SP=B?B.S.plaetze.length:0,W2=W/2,H2=H/2;if(pf>1)pf=1;if(pf<0)pf=0;
  // SB22 Regel 20: ein frisches Figurenblatt kostet beim ersten Zeichnen viel (Bild entsteht); höchstens 3 neue je Bild, der Rest steht so lange mit dem Ersatz da (Kartenblatt statt Nahblatt, sonst Platzhalter)
  function frisch(o){if(o.w1)return false;if(warm>0){warm--;o.w1=1;return false}kalt=true;return true}
  // N12i1c2 Rückmeldung (07.12.2026): Theatergäste (Zustand 11–13) von hinten nach vorn (Regel 4) und nur der Teil über Mauer, Rang und Bühnenhaus (theatersicht.js). Notausschalter ?thsicht=0
  var THV=thSicht(),thL=[],thLauf=false,thClip=false;if(THV)THV.bild();
  function ein(e,id){var x,y,zp,sitzt=false,innen=false,re,st=e.st,lg=null;if(THV&&!thLauf&&(st===11||st===12||st===13)){thL.push(e,id);return}
   if(sb&&st!==11&&st!==12&&st!==13&&!((st===B_HINEIN||st===B_HINAUS||st===B_SITZT)&&B&&e.sitz>=0&&e.sitz<SP)){      // wie besLage, letzter Zweig
    var dx=e.px-e.px0;if(dx>WX*128)dx-=WX*256;else if(dx<-WX*128)dx+=WX*256;x=(e.px0+dx*pf)/256;y=(e.py0+(e.py-e.py0)*pf)/256;var gw=pf<1&&(dx!==0||e.py!==e.py0);e.geht=gw;if(gw)geht=true;
    var fx=Math.floor(x),fy=Math.floor(y);re=(e.dir&3)===0||(e.dir&3)===2?0:1;x+=Math.round((cam.x-x)/WX)*WX;
    if(!fau){var qx=((x-y)*32-CX)/Z+W2;if(qx<-32||qx>W+32){e.sx=-1e9;return}}
    var hb=hoeheBei(umX(fx),fy);zp=(hb==null?cam.z:hb)*8}
   else{lg=besLage(e,id,t,B,hc);if(!lg){BESU_Q(e);return}x=lg.x;y=lg.y;zp=lg.zp;sitzt=lg.sitzt;innen=lg.innen;re=lg.re;if(lg.geht)geht=true;x+=Math.round((cam.x-x)/WX)*WX}
   var sx=((x-y)*32-CX)/Z+W2,sy=((x+y)*16-zp-CY)/Z+H2;e.sx=-1e9;var fb=null,gl=null;if(fau&&!sitzt){fb=FAUST.ort('b',id,sx,sy);if(fb===0)return;if(fb){sx=fb[0];sy=fb[1]}}if(sx<-32||sy<-32||sx>W+32||sy>H+48)return;      // N14b2
   if(!innen)nkZN++;if(!innen&&AN&&!(nkZA&&nkFD.has(nkFK(AN)))){var cxw=AN.x+.5,cyw=AN.y+.5;cxw+=Math.round((x-cxw)/WX)*WX;if(x+y<cxw+cyw){var Bb=AN.B,u=(sx-AN.sx)*AN.Z/(Bb.w/2),v=(sy-(AN.sy-(Bb.ay-Bb.h/2)/AN.Z))*AN.Z/(Bb.h/2);if(u*u+v*v<=1){hinten++;return}}}      // hinter dem Ring
   if(lg&&lg.th){if(!THV)thSicht(true);else{var thc=THV.verdeckt(x,y,lg.dz*32,sitzt);if(thc>0){if(thc>=THV.kopf(sitzt)){hinten++;return}g.save();g.beginPath();g.rect(0,0,W,Math.round(sy-thc/Z));g.clip();thClip=true}}}      // N12i1c2 Rückmeldung: verdeckt wie „hinter dem Ring“
   var lauf=!sitzt&&!(lg&&lg.steht)&&(innen||e.geht),zD=nkZA&&!innen&&!sitzt&&!fb;
   if(GA&&!sitzt&&!fb){e.x=x;e.y=y;e.eng=innen;gl=GA.lage(e,id,t,lauf);sx+=((gl.ox-gl.oy)*32+gl.schl)/Z;sy+=((gl.ox+gl.oy)*16-gl.bob)/Z;if(gl.gleitet)geht=true}      // BW0
   n++;e.sx=sx;e.sy=sy;e.sitzt=sitzt;var F=BFIG.get(e.typ);if(!F&&!fehlt[e.typ]){fehlt[e.typ]=1;fl.push(e.typ)}if(F&&frisch(F))F=null;
   var fr=gl&&F?gangBild(FK,gl,F.c):lauf?FK.gehen+((Math.floor(t/110)+id)%8):FK.stehen;
   var SZ=e.sp===-11||e.sp===-21?null:window.AT3SITZSPIEL;if(SZ){var zs=SZ.zustand(id,sitzt,t,sx,sy,re);if(zs&&SZ.karte(g,e.typ,zs,nS,Z))return}      // N12i1c2: ganze Sitzbilder (sitzspiel.js), sonst wie bisher      // N12k4c1: im Becken (Rolle -11) Oberkörper über dem Wasser statt Sitzbild; N12k4c2: Kämpfer im Becken (-21) ebenso
   if(nS){BSEEN.set(e.typ,t);var Mp=BN[nS],Q=Mp.get(e.typ),QK=BNK[nS],qs=1;if(!Q&&nS===4){Q=BN[2].get(e.typ);QK=BNK[2];qs=2}qs*=nkMass(Z);if(Q&&frisch(Q))Q=null;
    if(!Mp.has(e.typ)&&F&&ruht&&!nf[e.typ]&&Mp.size+nfl.length<BNHART[nS]){nf[e.typ]=1;nfl.push(e.typ)}      // erst Kartenblatt, dann Nahblatt
    if(Q){var qf=gl?gangBild(QK,gl,Q.c):lauf?QK.gehen+((Math.floor(t/110)+id)%8):QK.stehen,qx=Math.round(sx-QK.ax*qs);
     if(sitzt){var qk=QK.ay-Math.round(7/Z/qs);g.drawImage(Q.c,qf*QK.w,re*QK.h,QK.w,qk,qx,Math.round(sy-qk*qs),QK.w*qs,qk*qs)}      // Oberkörper über der Bank (wie unten)
     else if(zD)nkZBild(id,Q.c,qf*QK.w,re*QK.h,QK,qs*Z,x+(gl?gl.ox:0),y+(gl?gl.oy:0),QK.ax-(gl?gl.schl:0)/(qs*Z),QK.ay+(gl?gl.bob:0)/(qs*Z));else g.drawImage(Q.c,qf*QK.w,re*QK.h,QK.w,QK.h,qx,Math.round(sy-QK.ay*qs),QK.w*qs,QK.h*qs);return}}
   if(F){var dw=Math.max(1,Math.round(FK.w/Z)),ox=Math.round(sx-FK.ax/Z);
    if(sitzt){var keep=FK.ay-7,dk=Math.max(1,Math.round(keep/Z));g.drawImage(F.c,fr*FK.w,re*FK.h,FK.w,keep,ox,Math.round(sy-dk),dw,dk)}      // Oberkörper über der Bank
    else if(zD)nkZBild(id,F.c,fr*FK.w,re*FK.h,FK,1,x+(gl?gl.ox:0),y+(gl?gl.oy:0),FK.ax-(gl?gl.schl:0),FK.ay+(gl?gl.bob:0));else{var dh=Math.max(1,Math.round(FK.h/Z));g.drawImage(F.c,fr*FK.w,re*FK.h,FK.w,FK.h,ox,Math.round(sy-FK.ay/Z),dw,dh)}return}
   var PB=PBILD&&PBILD[e.dir&3];
   if(PB&&!sitzt)g.drawImage(PB.c,Math.round(sx-PB.ax/Z),Math.round(sy-PB.ay/Z),Math.max(1,Math.round(PB.w/Z)),Math.max(1,Math.round(PB.h/Z)));
   else{g.fillStyle=ERSATZ;var eh=sitzt?12:20;g.fillRect(Math.round(sx-3/Z),Math.round(sy-eh/Z),Math.max(2,Math.round(6/Z)),Math.max(2,Math.round(eh/Z)))}}
  BESU.forEach(ein);
  if(thL.length){var thO=[];for(var ti=0;ti<thL.length;ti+=2)thO.push(ti);thO.sort(function(p,q){var A=thL[p],B=thL[q];return(A.px+A.py)-(B.px+B.py)||(A.pr-B.pr)});thLauf=true;
   for(var tj=0;tj<thO.length;tj++){ein(thL[thO[tj]],thL[thO[tj]+1]);if(thClip){g.restore();thClip=false}}}
  if((nkZL.length||nkZVor)&&(geht||nkZL.length!==nkZVor))nkNeu();nkZVor=nkZL.length;M.besucherSichtbar=n;M.besucherHinten=hinten;besGeht=geht||kalt;M.besKalt=kalt;besFehltL=fl;M.besFehlt=fl.length;besNahFehltL=nfl;besNahStufe=nS;M.besNahFehlt=nfl.length;
  if((fl.length||nfl.length)&&ruht&&o.beiBesFehlt&&t-besMeldT>250){besMeldT=t;setTimeout(o.beiBesFehlt,0)}}
 function BESU_Q(e){e.sx=-1e9}
 // N12i1c2 Rückmeldung: theatersicht.js erst mit dem ersten Theatergast laden (laden=true), sonst nur nachsehen. Notausschalter ?thsicht=0
 function thSicht(laden){var V=window.AT3THEATERSICHT;if(V||!laden||thSicht.l||/[?&]thsicht=0/.test(location.search))return V||null;thSicht.l=1;
  var e=document.createElement('script');e.src='theatersicht.js'+location.search;document.head.appendChild(e);return null}
 // N12e0b Lasttest-Besucher (lastbesucher.js, nur ?nosave&lasttest): die Datei malt selbst über diesen Haken, mit den Blättern der 60 Besuchertypen (BFIG, FK) der Zuschauer.
 // N14b2 Faust des Lanista (faust.js hängt sich mit faust(f) ein): zeichnet über den Figuren, versteckt die gepackte Figur, nimmt Antippen zuerst. Notausschalter ?n14b2=0
 var FAUST=null, FAPI={g:g,blatt:function(art,id){if(art==='p'){var F=FIG.get(id);if(F)return{c:F.c,K:FK};var B=PBILD&&PBILD[0];return B?{c:B.c,w:B.w,h:B.h,ax:B.ax,ay:B.ay}:null}var e=BESU.get(id),G=e&&BFIG.get(e.typ);return G?{c:G.c,K:FK}:null},
  schirm:function(x,y){var Z=zf(),h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;x+=Math.round((cam.x-x)/WX)*WX;return[((x-y)*32-(cam.x-cam.y)*32)/Z+cv.width/2,((x+y)*16-h*8-((cam.x+cam.y)*16-cam.z*8))/Z+cv.height/2]},
  boden:function(cx,cy){return bodenPos(cx,cy)},cv:cv,zf:function(){return zf()},plan:function(){plan()},ziehen:function(){return nkHand()>0}};
 var LASTMAL=null, LMAPI={g:g,WX:WX,umX:umX,hoeheBei:function(x,y){return hoeheBei(x,y)},cam:function(){return cam},fig:function(typ){return BFIG.get(typ)},FK:FK,ersatz:ERSATZ,pbild:function(){return PBILD}};
 // ── N8b Arbeiter der Außenposten (29.11.2026): Wege je Posten kommen vom Bildkern (postenleben.js wege, nur bei Änderung der gehaltenen Posten), die Lage
 // rechnet die Karte aus der Spielzeit (postenleben.js lage; Uhr aus spieltag, zwischen zwei Meldungen fortgeschrieben, steht in der Pause). Blatt je Besuchertyp
 // mit Axt-Schlag und Lasten (Kampfkern, figurbild.js karte btypen), fehlt eins, meldet die Karte es (o.beiPostenFehlt), bis dahin Ersatzbild. Auf 2× und 4×
 // das Kartenblatt groß (Ersatz statt Lücke). Gezeichnet wird nur, wer im Bild ist; Posten außerhalb fallen mit einem Rechteck heraus. Notausschalter ?n8b=0. ──
 var PLEB=[], PLFIG=new Map(), PLK={n:13,gehen:0,stehen:8,arbeiten:9,w:14,h:24,ax:7,ay:22}, PLLAST=null, plGeht=false, plFehltL=[], plMeldT=0, PLZ={t:0,at:0,v:0,fest:null}, plT=0, PL_MS=40, N8B_AUS=/[?&]n8b=0/.test(location.search);
 function postenLeben(d){if(tot||N8B_AUS)return;PLEB=d.liste||[];var n=0;PLEB.forEach(function(r){n+=r.leute.length});M.postenLeute=n;M.postenOrte=PLEB.length;M.postenWegeMs=d.ms;M.postenWege=d.n;
  if(!window.AT3POSTENLEBEN&&o.beiPostenLeben)o.beiPostenLeben();if(cam.lod<STUFEN&&!glob)plan()}
 function plUhr(t){var j=performance.now();if(t!==PLZ.t){if(PLZ.at){var dt=j-PLZ.at,v=(t-PLZ.t)/dt;if(dt>5&&dt<2000)PLZ.v=v>0&&v<1?(PLZ.v?PLZ.v*.6+v*.4:v):0}PLZ.t=t;PLZ.at=j}else if(j-PLZ.at>400)PLZ.v=0}
 function plTick(){return PLZ.fest!=null?PLZ.fest:PLZ.t+PLZ.v*Math.min(performance.now()-PLZ.at,400)}
 function postenBlaetter(r){if(!r)return;var rgb=f1Rgb(),t=performance.now();if(r.posen)r.posen.forEach(function(p){PLK[p.id]=p.ab});if(r.n)PLK.n=r.n;if(r.fw){PLK.w=r.fw;PLK.h=r.fh;PLK.ax=r.ax;PLK.ay=r.ay}
  (r.blaetter||[]).forEach(function(b){var c=f1Canvas(b.w,b.h,b.p64,rgb);PLFIG.set(b.pid,{c:c,p:punktBild(c),dy:b.dy})});
  if(r.lasten){var c=f1Canvas(r.lasten.w,r.lasten.h,r.lasten.p64,rgb);PLLAST={c:c,p:punktBild(c)}}M.postenFigurenMs=(M.postenFigurenMs||0)+performance.now()-t;M.postenFiguren=PLFIG.size;plan()}
 function postenMalen(CX,CY,Z,W,H){var PL=window.AT3POSTENLEBEN;if(!PL||N8B_AUS)return;var t=performance.now(),tk=plTick(),n=0,im=0,fehlt={},fl=[],ruht=t-zoomZeit>RUHE_MS;
  for(var a=0;a<PLEB.length;a++){var r=PLEB[a],mx=r.x0+r.W/2,my=r.y0+r.W/2;mx+=Math.round((cam.x-mx)/WX)*WX;
   var bsx=((mx-my)*32-CX)/Z+W/2,bsy=((mx+my)*16-cam.z*8-CY)/Z+H/2,rr=(r.W*32+64)/Z;if(bsx<-rr||bsx>W+rr||bsy<-rr-400/Z||bsy>H+rr+400/Z){for(var q=0;q<r.leute.length;q++)r.leute[q].sx=-1e9;continue}
   im++;
   for(var i=0;i<r.leute.length;i++){var e=r.leute[i],L=PL.lage(r,e,tk);e.sx=-1e9;if(!L)continue;var x=L.x,y=L.y;x+=Math.round((cam.x-x)/WX)*WX;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;
    var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2;if(sx<-32||sy<-32||sx>W+32||sy>H+50)continue;n++;e.sx=sx;e.sy=sy;e.L=L;
    var F=PLFIG.get(e.typ);if(!F&&!fehlt[e.typ]){fehlt[e.typ]=1;fl.push(e.typ)}
    var vd=verdeckt(x,y,PLK.ay),re=L.re,ph=(i*3+r.k)&7,ox=Math.round(sx-PLK.ax/Z),oy=Math.round(sy-PLK.ay/Z),dw=Math.max(1,Math.round(PLK.w/Z)),dh=Math.max(1,Math.round(PLK.h/Z));
    if(F){var fr=L.geht?PLK.gehen+((Math.floor(t/110)+ph)%8):L.arbeit?PLK.arbeiten+((Math.floor(t/170)+ph)%4):PLK.stehen;
     g.drawImage(vd?F.p:F.c,fr*PLK.w,re*PLK.h,PLK.w,PLK.h,ox,oy,dw,dh);
     var wa=L.last-1;if(wa>=0&&PLLAST){var kd=F.dy?F.dy[re*PLK.n+fr]|0:0;g.drawImage(vd?PLLAST.p:PLLAST.c,wa*PLK.w,re*PLK.h,PLK.w,PLK.h,ox,Math.round(oy+kd/Z),dw,dh)}continue}
    var B=PBILD&&PBILD[re?1:0];if(B)g.drawImage(vd?B.p:B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
    else{g.fillStyle=ERSATZ;g.fillRect(Math.round(sx-3/Z),Math.round(sy-20/Z),Math.max(2,Math.round(6/Z)),Math.max(3,Math.round(20/Z)))}}}
  M.postenSichtbar=n;M.postenImBild=im;var d=performance.now()-t;M.postenMalMs=d;if(d>(M.maxPostenMalMs||0))M.maxPostenMalMs=d;plGeht=im>0&&PLZ.v>0;plFehltL=fl;
  if(fl.length&&ruht&&o.beiPostenFehlt&&t-plMeldT>250){plMeldT=t;setTimeout(o.beiPostenFehlt,0)}}
 function besucherBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=20*f*f*20;
  BESU.forEach(function(e,id){if(e.sx==null||e.sx<-1e8)return;var dx=e.sx-px,dy=e.sy-(e.sitzt?6:10)*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best={id:id,typ:e.typ,st:e.st,sp:e.sp,sitz:e.sitz}}});return best}
 // ── G9c1 feste Einzelobjekte (heute nur der Marktstand am Startplatz): Liste vom Spiel, Bild aus der Kartei einmal vorgezeichnet (Ersatzbild grauer Block),
 // gezeichnet nur, wenn im Bild; Antippen wie bei den Personen. Keine eigene Rechenarbeit je Bild außer Lage und Kopieren. ──
 var FEST=[], FBILD={}, FOBJ=null;
 function festSetzen(L){FEST=(L||[]).map(function(e){return{art:e.art,x:e.x,y:e.y,info:e.info||null,r:e.r|0,anl:!!e.anl}}).sort(function(a,b){return(a.x+a.y)-(b.x+b.y)});FRAS=null;ludusSenden();if(cam&&cam.lod<STUFEN&&!glob)plan()}      // AR1c1: hinten zuerst; große Anlage nach ihrer Mitte (Häuschen hinter dem Ring liegen darunter)
 // AR4: sehr große Bilder (Great Amphitheatre, 2109 × 1237) in Streifen zu 64 Zeilen vorzeichnen, ein Streifen je Zeitscheibe (Regel 20: große Bilder in kleinen Schritten);
 // bis das Bild fertig ist, zeigt die Karte das Ersatzbild. festNeu(art): ein Objekt kam nachträglich (spiel.js spaetObjekt), sein Bild neu holen.
 // ── LB6 Ludus auf der Weltkarte (ludusplatz.js im Bildkern): Das Spiel nennt den Startplatz (ludus({x, y, flach}) oder null), die Karte schickt ihn mit den
 // Flächen der festen Objekte an den Bildkern; der sucht die Lage, backt das Bild ins Bodenbild und meldet die Lage zurück (LUD). Antippen der Grundfläche
 // oder der Gebäude darüber ruft o.beiLudus. Nichts je Bild außer dem Vergleich beim Antippen. ──
 var TWFK='', LUDQ=null, LUD=null, LUDS='';
 var GKE=null;      // KO12: Welt für den Globus des Komitees (komitee/globus.js), nur gelesen. erde = fertige Rechnung der Globuskarte, wenn sie schon offen war
 function festFelder(){var sp=[];FEST.forEach(function(e){var ob=FOBJ&&FOBJ[e.art],fl=ob&&ob.karte&&ob.karte.flaeche,w=fl?fl.w|0:1,h=fl?fl.h|0:1;if(e.art==='leiche'||/^figur-/.test(e.art||''))return;sp.push(e.anl?[e.x-(w>>1),e.y-(h>>1),w,h]:[e.x,e.y,w,h])});return sp}      // NK14b1
 function ludusSenden(){if(TWELT&&TWELT.fest){var ff=festFelder(),fk=JSON.stringify(ff);if(fk!==TWFK){TWFK=fk;TWELT.fest(ff)}}if(!bk||gen<0||!LUDQ)return;var sp=[];FEST.forEach(function(e){var ob=FOBJ&&FOBJ[e.art],fl=ob&&ob.karte&&ob.karte.flaeche,w=fl?fl.w|0:1,h=fl?fl.h|0:1;if(e.art==='leiche')return;sp.push(e.anl?[e.x-(w>>1),e.y-(h>>1),w,h]:[e.x,e.y,w,h])});
  var m={art:'ludus',gen:gen,mx:LUDQ.x|0,my:LUDQ.y|0,flach:!!LUDQ.flach,sperr:LUDQ.fest?[]:sp};if(LUDQ.fest)m.fest=LUDQ.fest;var k=JSON.stringify(m);if(k===LUDS)return;LUDS=k;bk.postMessage(m)}
 function ludusBei(cx,cy){if(!LUD||glob||cam.lod>=STUFEN)return false;var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Z=zf(),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY=(cam.x+cam.y)*16-cam.z*8+((cy-r.top)*f-cv.height/2)*Z;
  for(var hh=0;hh<=40;hh+=20){var py=PY+(nkFlach()?0:LUD.h*8)+hh,u=(PX/32+py/16)/2,v=(py/16-PX/32)/2,i=u-LUD.x;i-=Math.round(i/WX)*WX;if(i>=0&&i<LUD.w&&v>=LUD.y&&v<LUD.y+LUD.d)return true}return false}
 var FGROSS=600000, FBAU={};
 function festGross(k,b){if(FBAU[k])return;FBAU[k]=1;var c=document.createElement('canvas');c.width=b.w;c.height=b.h;var x2=c.getContext('2d'),y=0;M.festVorMs[k]=0;
  (function teil(){var t0=performance.now(),h=Math.min(Math.max(16,Math.floor(131072/b.w)),64,b.h-y);/* N12j2: Streifenhöhe nach Bildbreite, höchstens 128 K Bildpunkte je Schritt */x2.drawImage(S.zuCanvas({w:b.w,h:h,z:b.z.slice(y,y+h)},S.PALETTE),0,y);y+=h;var ms=performance.now()-t0;if(ms>M.festVorMs[k])M.festVorMs[k]=ms;
   if(y<b.h)setTimeout(teil,0);else{delete FBAU[k];FBILD[k]={c:c,w:b.w,h:b.h,ax:b.ax,ay:b.ay};plan()}})()}
 function festNeu(art){if(/^figur-(reise|truppe)-/.test(art||'')){FIG_NEU=true;plan();return}FRAS=null;Object.keys(FBILD).forEach(function(k){if(k.indexOf(art+':')===0)delete FBILD[k]});plan()}
 function festBild(art,ri){var k=art+':'+(ri|0);if(k in FBILD)return FBILD[k];var ob=FOBJ&&FOBJ[art],r=null;if(ob&&ob.bild){var b=S.richtungsBild(ob,ri|0)||ob.bild;if(b.w*b.h>FGROSS){FBILD[k]=null;festGross(k,b);return null}
  var t0=performance.now(),c=S.zuCanvas(b,S.PALETTE);r={c:c,w:b.w,h:b.h,ax:b.ax,ay:b.ay};M.festVorMs[k]=performance.now()-t0}
  if(FOBJ)FBILD[k]=r;return r}      // AR1c1: Richtung je Eintrag (Häuschen); große Anlage einmal vorgezeichnet, danach nur Kopieren
 // N12e0c: Raster für viele feste Bilder (Lasttest 8 × 8: rund 2.500 Einträge). Ab FR_AB Einträgen Fächer zu FR_C × FR_C Feldern; je Bild nur die Fächer im
 // Bildausschnitt (Rand für Bildgröße und Höhe), dann Einträge in Zeichenreihenfolge (Liste ist nach x+y sortiert, Nummern aufsteigend = hinten zuerst).
 // Bilder größer als FR_GROSS (Arenen) stehen in einer kleinen Immer-Liste. Darunter (normales Spiel) alles wie vorher. Notausschalter ?n12e0c=0 (ganze Liste je Bild).
 var FR_C=32, FR_AB=200, FR_GROSS=384, FR_AUS=/[?&]n12e0c=0/.test(location.search), FRAS=null, FSICHT=[];
 function festRaster(){if(FR_AUS||FEST.length<FR_AB)return null;if(FRAS&&FRAS.ob===FOBJ)return FRAS;var R=new Map(),immer=[],nbx=WX/FR_C;
  for(var i=0;i<FEST.length;i++){var e=FEST[i],ob=FOBJ&&FOBJ[e.art],b=ob&&ob.bild;
   if(b&&(Math.max(b.ax,b.w-b.ax)>FR_GROSS||Math.max(b.ay,b.h-b.ay)>FR_GROSS)){immer.push(i);continue}
   var k=(Math.floor(umX(e.x)/FR_C)%nbx)*65536+Math.floor(e.y/FR_C),f=R.get(k);if(!f)R.set(k,f=[]);f.push(i)}
  return FRAS={ob:FOBJ,R:R,immer:immer,nbx:nbx,buf:new Int32Array(FEST.length)}}
 function festMalen(CX,CY,Z,W,H){for(var i=0;i<FSICHT.length;i++)FSICHT[i].sx=-1e9;FSICHT.length=0;var R=festRaster();
  if(!R){for(i=0;i<FEST.length;i++)festEins(FEST[i],CX,CY,Z,W,H);M.festGeprueft=FEST.length;M.festImBild=FSICHT.length;M.festFaecher=0;return}
  // Bildecken zurück in Felder: u=x−y aus sx, v=x+y aus sy (Kamerahöhe), Rand: FR_GROSS px in u (÷32) und v (÷16) plus Höhenspiel
  var u0=(-W/2*Z+CX)/32-FR_GROSS/32-2,u1=(W/2*Z+CX)/32+FR_GROSS/32+2,v0=(-H/2*Z+CY)/16-FR_GROSS/16-2,v1=(H/2*Z+CY+cam.z*8)/16+FR_GROSS/16+48,
   bx0=Math.floor((u0+v0)/2/FR_C),bx1=Math.floor((u1+v1)/2/FR_C),by0=Math.max(0,Math.floor((v0-u1)/2/FR_C)),by1=Math.floor((v1-u0)/2/FR_C),B=R.buf,k=0,ff=0;
  for(i=0;i<R.immer.length;i++)B[k++]=R.immer[i];
  for(var bx=bx0;bx<=bx1;bx++){var kx=(((bx%R.nbx)+R.nbx)%R.nbx)*65536;for(var by=by0;by<=by1;by++){var f=R.R.get(kx+by);ff++;if(!f)continue;for(var j=0;j<f.length;j++)B[k++]=f[j]}}
  var S=B.subarray(0,k);S.sort();for(i=0;i<k;i++)festEins(FEST[S[i]],CX,CY,Z,W,H);M.festGeprueft=k;M.festImBild=FSICHT.length;M.festFaecher=ff}
 function festEins(e,CX,CY,Z,W,H){var x=e.x+.5,y=e.y+.5;x+=Math.round((cam.x-x)/WX)*WX;var h=hoeheBei(umX(Math.floor(x)),Math.floor(y));if(h==null)h=cam.z;
  var sx=((x-y)*32-CX)/Z+W/2,sy=((x+y)*16-h*8-CY)/Z+H/2,B=festBild(e.art,e.r),rx=B?Math.max(B.ax,B.w-B.ax)/Z:64,ry=B?Math.max(B.ay,B.h-B.ay)/Z:80;e.sx=-1e9;e.B=B;e.Z=Z;
  if(sx<-rx||sy<-ry||sx>W+rx||sy>H+ry)return;e.sx=sx;e.sy=sy;FSICHT.push(e);      // AR1c1: Ränder nach Bildgröße (Arena 751 × 416)
  if(nkGemalt(e.art,e.x,e.y))return;if(nkFD.size&&nkFlach()&&nkFD.has(nkFK(e)))return;      // NK11: steht in den Kacheln
  if(B)g.drawImage(B.c,Math.round(sx-B.ax/Z),Math.round(sy-B.ay/Z),Math.max(1,Math.round(B.w/Z)),Math.max(1,Math.round(B.h/Z)));
  else{g.fillStyle=ERSATZ;g.fillRect(Math.round(sx-16/Z),Math.round(sy-24/Z),Math.max(3,Math.round(32/Z)),Math.max(3,Math.round(24/Z)))}}
 function festBei(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),px=(cx-r.left)*f,py=(cy-r.top)*f,best=null,bd=28*f*f*28;
  FEST.forEach(function(e){if(e.sx==null||e.sx<-1e8)return;var dx=e.sx-px,dy=e.sy-14*f/(zf())-py,d=dx*dx+dy*dy;if(d<bd){bd=d;best=e}});
  if(!best)FEST.forEach(function(e){if(!e.anl||!e.B||e.sx==null||e.sx<-1e8)return;var B=e.B,u=(px-e.sx)*e.Z/(B.w/2),v=(py-(e.sy-(B.ay-B.h/2)/e.Z))*e.Z/(B.h/2);if(u*u+v*v<=1)best=e});      // AR1c1: große Anlage überall im Bild antippbar (Ellipse), Kleines davor zuerst
  return best}
 // FP3: Lage aller Arbeiter und Karren jetzt (gleitend wie auf der Karte) für die First-Person-Ansicht; Karte = Infos wie beim Antippen. Nur Rechnen, kein Bild.
 function bewegte(opt){var t=performance.now(),L=[];
  PER.forEach(function(e,id){var p=perLage(e,t);L.push({art:'figur-arbeiter',id:id,x:p[0],y:p[1],dir:e.dir,geht:p[2],ob:e.ob|0,karte:{id:id,zust:e.zust,auf:e.auf,darf:e.darf,grund:e.grund,last:e.last,f0:e.f0,f1:e.f1,fa:e.fa,fb:e.fb},typ:'person'})});
  TIER.forEach(function(e,id){var p=tierLage(e,t);L.push({art:'tier-reh',id:id,x:p[0],y:p[1],dir:e.dir,geht:p[2],karte:{id:id,zust:e.zust},typ:'tier'})});      // G8
  KAR.forEach(function(e,id){var p=karLage(e,t);L.push({art:'karren-ochse',id:id,x:p[0],y:p[1],dir:e.dir,geht:p[2],ob:e.ob|0,karte:{id:id,zust:e.zust,grund:e.grund,warte:e.warte||0},typ:'karren'})});
  if(!AR2B_AUS&&!AR2C2_AUS&&BESU.size){var B=BINFO,hc=B?hoeheBei(umX(Math.floor(B.cx)),Math.floor(B.cy)):null;if(hc==null)hc=cam.z;      // AR2c2: Zuschauer (Lage wie auf der Karte), Sitzende schauen zur Mitte
   BESU.forEach(function(e,id){var lg=besLage(e,id,t,B,hc);if(!lg)return;var hx=lg.th?lg.hx:0,hy=lg.th?lg.hy:0;if(lg.sitzt&&B&&!lg.th){hx=B.cx-lg.x;hy=B.cy-lg.y;var l=Math.hypot(hx,hy)||1;hx/=l;hy/=l}
    L.push({art:'besucher',id:id,x:lg.x,y:lg.y,dir:e.dir|0,geht:lg.geht,typ:'besucher',btyp:e.typ,sitzt:lg.sitzt,hx:hx,hy:hy,dz:lg.dz||0,pz:e.pz|0,karte:{id:id,typ:e.typ,st:e.st,sp:e.sp,sitz:e.sitz}})})}
  if(RENNH&&RENNH.fp)RENNH.fp(RHAPI).forEach(function(h){L.push({art:'rennhund',id:h.id,x:h.x,y:h.y,dir:0,geht:h.lauf,lauf:h.lauf,r:h.r,k:h.k,dz:2,typ:'rennhund',karte:{rennhund:h.id,spur:h.k+1}})});      // N12k2c2: Rennhunde in First Person
  if(TWELT)TWELT.fp(L,opt);      // T2: Wildtiere in First Person (Lage wie auf der Karte)
  if(BUEHNE)L=L.concat(BUEHNE.fp(RHAPI));      // N12i2b: Bühnenfiguren und Obst in First Person
  FEST.forEach(function(e,i){if(e.anl)return;L.push({art:e.art,id:'f'+i+e.art,x:e.x+.5,y:e.y+.5,dir:0,geht:false,karte:e,typ:'fest'})});      // K0: feste Objekte (Markt, Arena, Medicus, Leiche) auch in First Person; AR1c1: große Anlage noch nicht (AR1c2)
  return L}
 function raumBei(X,Y){if(Y<0||Y>=WY)return 0;X=umX(X);var r=BAUM.get(stk(X,Y));return r?r[((Y&63)<<6)|(X&63)]:0}
 // Räume, die ein Bild der Stufe 1× berühren (Felder darin und die Nachbarn nördlich/westlich, deren Vorderwände in diesem Bild stehen); je Kartenstück 64 Listen.
 function raeume(k){var R=BAUM.get(k);if(!R){TR.delete(k);return}var cx=(k/8192)|0,cy=k%8192,RN=cy>0?BAUM.get(cx*8192+cy-1):null,RW=BAUM.get(modu(cx-1,SX)*8192+cy),L=[];
  for(var t=0;t<64;t++){var bx=(t&7)*8,by=(t>>3)*8,S=null;
   for(var j=-1;j<8;j++)for(var i=-1;i<8;i++){if(i<0&&j<0)continue;var x=bx+i,y=by+j,A=R;if(y<0){if(i<0)continue;A=RN;y=63}else if(x<0){A=RW;x=63}if(!A)continue;var r=A[(y<<6)|x];if(r){if(!S)S=[];if(S.indexOf(r)<0)S.push(r)}}
   L.push(S?S.sort(function(a,b){return a-b}):null)}
  TR.set(k,L)}
 function offenBei(x0,y0){if(!OFFEN.length)return null;var L=TR.get(stk(x0,y0));if(!L)return null;var S=L[((y0&63)>>3)*8+((x0&63)>>3)];if(!S)return null;var o=null;
  for(var i=0;i<S.length;i++)if(OFFEN.indexOf(S[i])>=0)(o||(o=[])).push(S[i]);return o}
 // Dach offen (wie 2.0): nur in 1×, Raum in der Bildmitte, unter der Maus und angetippte
 function offenSetzen(){var L=[];if(!glob&&cam.lod===0&&BAUM.size&&!wahl){fest.forEach(function(r){L.push(r)});var m=raumBei(Math.floor(cam.x),Math.floor(cam.y));if(m&&L.indexOf(m)<0)L.push(m);if(hoverR&&L.indexOf(hoverR)<0)L.push(hoverR)}
  L.sort(function(a,b){return a-b});var t=L.join(',');if(t!==offenS){offenS=t;OFFEN=L}}
 // N11a1: geänderte Geländestücke vom Weltkern (kernstart.js beiGel) an den Bildkern; nur Bilder dieser Stücke und der Nachbarn links/oben (teilen Ecken) neu
 function beiGel(d){if(tot)return;if(d.leer)gelPlan=null;if(d.plan){gelPlan=d.plan.length?d.plan:null;M.gelPlan=d.plan.length/5;plan()}      // N11a3: geplante Erdarbeit (Punktmuster)
  var L=d.stuecke||[],tr=[],neuK=[];for(var i=0;i<L.length;i++){if(L[i][1])tr.push(L[i][1].buffer);neuK.push(L[i][0])}
  if(!neuK.length&&!d.leer)return;if(bk)bk.postMessage({art:'gel',leer:!!d.leer,stuecke:L},tr);
  var nach=new Set();neuK.forEach(function(k){var cx=(k/8192)|0,cy=k%8192;nach.add(k);nach.add(modu(cx-1,SX)*8192+cy);if(cy>0){nach.add(cx*8192+cy-1);nach.add(modu(cx-1,SX)*8192+cy-1)}});
  nach.forEach(function(k){stV.set(k,++BV)});bilder.forEach(function(b,key){if(b.lod<STUFEN&&nach.has(stk(b.x0,b.y0)))altB.add(key)});M.gelStuecke=(M.gelStuecke||0)+neuK.length;plan()}
 // Vom Weltkern (über kernstart.js beiBau): geänderte Stücke an den Bildkern, Raumnummern behalten, betroffene Bilder als alt markieren
 function beiBau(d){if(tot)return;var L=d.stuecke||[],tr=[],neuK=[],BR=d.bru||[];
  if(d.leer){BAUM.forEach(function(v,k){neuK.push(k)});BAUM.clear();TR.clear();fest.clear();BRUK.forEach(function(k){neuK.push(k)});BRUK.clear();BRD.clear();BRK=null}
  if(NKW){if(d.leer){nkBau.clear();nkGT=-1e9}var nkS=new Map();L.forEach(function(e){nkS.set(e[0],1)});BR.forEach(function(e){nkS.set(e[0],1)});nkS.forEach(function(_,k){var e=null,b=BRD.get(k)||null;L.forEach(function(q){if(q[0]===k)e=q[1]||null});BR.forEach(function(q){if(q[0]===k)b=q[1]?q[1].slice():null});if(!L.some(function(q){return q[0]===k}))e=nkBauE.get(k)||null;else if(e)nkBauE.set(k,e.slice());else nkBauE.delete(k);nkBauNeu(k,e,b)})}
  for(var i=0;i<L.length;i++){var e=L[i];if(e[1]){BAUM.set(e[0],new Uint32Array(e[1].buffer.slice(16384,32768)));tr.push(e[1].buffer)}else BAUM.delete(e[0]);neuK.push(e[0])}
  for(i=0;i<BR.length;i++){var bk0=BR[i][0],bc=BR[i][1]?BR[i][1].slice():null;if(bc)BRD.set(bk0,bc);else BRD.delete(bk0);if(BRK)BRK.setze(bk0,bruMisch(bk0));   // N11b4b: Kopie für Figuren auf dem Deck
   if(BR[i][1]){BRUK.add(BR[i][0]);tr.push(BR[i][1].buffer)}else BRUK.delete(BR[i][0]);if(neuK.indexOf(BR[i][0])<0)neuK.push(BR[i][0])}   // N11b3a: Brücken (bruebild.js im Bildkern)
  if(!neuK.length&&!d.leer)return;
  if(BRD.size)brfpLaden();
  if(bk)bk.postMessage({art:'bau',leer:!!d.leer,stuecke:L,bru:BR},tr);M.bruStuecke=BRUK.size;
  var nach=new Set();neuK.forEach(function(k){var cx=(k/8192)|0,cy=k%8192;nach.add(k);nach.add(modu(cx+1,SX)*8192+cy);if(cy+1<SY)nach.add(cx*8192+cy+1);stV.set(k,++BV)});
  nach.forEach(raeume);
  bilder.forEach(function(b,key){if(b.lod>=STUFEN)return;if(neuK.indexOf(stk(b.x0,b.y0))>=0)altB.add(key)});
  fest.forEach(function(r){var da=false;BAUM.forEach(function(R){if(!da)for(var q=0;q<4096;q++)if(R[q]===r){da=true;break}});if(!da)fest.delete(r)});
  M.bauStuecke=BAUM.size;plan()}
 // Bau-Werkzeug: Bildschirmpunkt → Feld auf Höhe der Kamera (wie feldBei, ohne Bildkern; die Vorschau des Weltkerns prüft genau)
 function feldFlach(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Z=zf(),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY=(cam.x+cam.y)*16+((cy-r.top)*f-cv.height/2)*Z;   // Boden auf Kamerahöhe
  return{x:Math.floor(umX((PX/32+PY/16)/2)),y:Math.max(0,Math.min(WY-1,Math.floor((PY/16-PX/32)/2)))}}
 // G5c: Eckpunkt des Feldrasters unter dem Finger (für Wandlinien)
 function eckeFlach(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Z=zf(),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY=(cam.x+cam.y)*16+((cy-r.top)*f-cv.height/2)*Z;
  return{x:Math.round((PX/32+PY/16)/2),y:Math.max(0,Math.min(WY-1,Math.round((PY/16-PX/32)/2)))}}
 // Linie von Eckpunkt a nach b, gerade nach der längeren Richtung: r 0 = waagerecht (Nordkanten), r 1 = senkrecht (Westkanten); null, solange sie keine Kante lang ist
 function wzLinie(a,b){var dx=b.x-a.x;if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;var dy=b.y-a.y;
  if(Math.abs(dx)>=Math.abs(dy)){if(!dx)return null;return{r:0,x:umX(dx<0?a.x+dx:a.x),y:a.y,n:Math.abs(dx)}}
  return{r:1,x:umX(a.x),y:dy<0?b.y:a.y,n:Math.abs(dy)}}
 // G6b: Wegprobe. wzPfad = {punkte: Int32Array X,Y …, orte: Int32Array X,Y … (Straßennetz, gestrichelt), a: [X,Y] Startpunkt, ok}. Nur eine Linie, kein Bodenbild.
 var wzPfad=null;
 function pfadMalen(CX,CY,Z,W,H){var a=wzPfad,hz=cam.z*8,P=function(x,y){x+=Math.round((cam.x-x)/WX)*WX;return[((x-y)*32-CX)/Z+W/2,((x+y)*16-hz-CY)/Z+H/2]},i,q;
  g.lineCap='round';g.lineJoin='round';
  if(a.orte&&a.orte.length>=2){g.setLineDash([8,6]);g.lineWidth=Math.max(2,3/Z);g.strokeStyle='#f0c868';g.beginPath();q=P(a.orte[0]+.5,a.orte[1]+.5);g.moveTo(q[0],q[1]);
   for(i=2;i<a.orte.length;i+=2){q=P(a.orte[i]+.5,a.orte[i+1]+.5);g.lineTo(q[0],q[1])}g.stroke();g.setLineDash([])}
  var L=a.punkte;if(L&&L.length>=2){g.lineWidth=Math.max(2,5/Z);g.strokeStyle=a.ok?'#b4cc6c':'#e05a34';g.beginPath();q=P(L[0]+.5,L[1]+.5);g.moveTo(q[0],q[1]);
   for(i=2;i<L.length;i+=2){q=P(L[i]+.5,L[i+1]+.5);g.lineTo(q[0],q[1])}g.stroke()}
  if(a.a){q=P(a.a[0]+.5,a.a[1]+.5);kreuz(q[0],q[1])}if(L&&L.length>=2){q=P(L[L.length-2]+.5,L[L.length-1]+.5);kreuz(q[0],q[1])}
  g.lineCap='butt';g.lineJoin='miter'}
 // N17b: Rand des Einflussbereichs (einflussbau.js über spiel.js): Linien in Feldern [x0,y0,x1,y1,…], eigen hell, fremde Orte rot. Flach auf Kamerahöhe wie rahmenMalen;
 // je Bild nur die Linien im Ausschnitt (eine Prüfung je Linie), kein Bild, keine neue Arbeit beim Zoomen.
 var ERAND=null;
 function einflussMalen(CX,CY,Z,W,H){var hz=cam.z*8,n=0;function linien(L,farbe,breite,strich){if(!L||!L.length)return;var sh=Math.round((cam.x-L[0])/WX)*WX;g.strokeStyle=farbe;g.lineWidth=breite;if(g.setLineDash)g.setLineDash(strich);g.beginPath();
   for(var i=0;i<L.length;i+=4){var x0=L[i]+sh,y0=L[i+1],x1=L[i+2]+sh,y1=L[i+3],ax=((x0-y0)*32-CX)/Z+W/2,ay=((x0+y0)*16-hz-CY)/Z+H/2,bx=((x1-y1)*32-CX)/Z+W/2,by=((x1+y1)*16-hz-CY)/Z+H/2;
    if((ax<0&&bx<0)||(ax>W&&bx>W)||(ay<0&&by<0)||(ay>H&&by>H))continue;g.moveTo(ax,ay);g.lineTo(bx,by);n++}g.stroke()}
  var b=Math.max(1.5,3/Z);linien(ERAND.fremd,'rgba(42,6,4,.8)',b+2,[]);linien(ERAND.fremd,'#e05a34',b,[6,4]);linien(ERAND.eigen,'rgba(42,6,4,.8)',b+2,[]);linien(ERAND.eigen,'#f0c868',b,[]);if(g.setLineDash)g.setLineDash([]);M.einflussLinien=n}
 function rahmenMalen(CX,CY,Z,W,H){var a=wzRahmen,xu=a.x+Math.round((cam.x-a.x)/WX)*WX,hz=cam.z*8,P=function(x,y){return[((x-y)*32-CX)/Z+W/2,((x+y)*16-hz-CY)/Z+H/2]};
  var p=[P(xu,a.y),P(xu+a.w,a.y),P(xu+a.w,a.y+a.h),P(xu,a.y+a.h)];g.lineWidth=Math.max(1,2/Z*2);
  g.fillStyle=a.ok?'rgba(70,98,30,.35)':a.ok===false?'rgba(140,26,16,.35)':'rgba(240,200,104,.25)';g.strokeStyle=a.ok?'#b4cc6c':a.ok===false?'#e05a34':'#f0c868';
  if(a.n!=null){var e=a.r===0?P(xu+a.n,a.y):P(xu,a.y+a.n);g.lineWidth=Math.max(3,6/Z);g.lineCap='round';g.beginPath();g.moveTo(p[0][0],p[0][1]);g.lineTo(e[0],e[1]);g.stroke();g.lineCap='butt'}   // G5c: Wandlinie
  else{g.beginPath();g.moveTo(p[0][0],p[0][1]);for(var i=1;i<4;i++)g.lineTo(p[i][0],p[i][1]);g.closePath();g.fill();g.stroke()}
  if(a.fx!=null){var q=P(a.fx+Math.round((cam.x-a.fx)/WX)*WX+.5,a.fy+.5);kreuz(q[0],q[1])}}

 // N12fa: Geistervorschau eines Bauvorhabens im AT3-64-Punktmuster (spiel.js kbGeist). geist = {wege: [X,Y,Wegbyte …], bauten: [{art,x,y,r,X0,Y0,w,h}], ok, hand,
 // tipp(X,Y), an()}. Wege: je Feld ein paar Punkte in der Farbe ihrer Klasse (Hauptrundweg, Nebenweg, Dienstweg, Warteschleife), Gebäude: das echte Bild jedes
 // zweite Bildpunkt (Schachbrett, sonst ganz durchsichtig, keine Zwischenfarben), dazu Punkte auf dem Umriss der Fläche (grün = passt, rot = passt nicht).
 // Das Punktbild entsteht einmal je Bild und Zoomstufe (nur solange eine Vorschau offen ist, höchstens eins je Bild), danach nur Kopieren; nur Sichtbares, nichts wird gebacken (Regel 20).
 // an(): ist die Vorschau im Spiel nicht mehr offen, verschwindet der Geist von selbst. hand: Antippen der Karte setzt den Geist dorthin (tipp).
 // N12gbb: folge(X,Y): der Geist folgt der Maus (ohne gedrückte Taste); innen(X,Y): ein Finger, der im Geist aufsetzt, zieht ihn mit (statt die Karte zu schieben);
 // tipp(X,Y,maus) sagt dazu, ob mit der Maus getippt wurde. Je neuem Feld ein Aufruf, sonst nichts.
 var geist=null, GBILD=new Map(), GFARBE=null, GNEU=0;
 function geistSetzen(d){if(!d)gHover=-1;geist=d&&(d.wege||d.bauten)?{wege:d.wege||[],bauten:(d.bauten||[]).slice().sort(function(a,b){return(a.x+a.y)-(b.x+b.y)}),ok:d.ok!==false,hand:!!d.hand,tipp:d.tipp||null,an:d.an||null,folge:d.folge||null,innen:d.innen||null}:null;M.geistWege=geist?geist.wege.length/3:0;M.geistBauten=geist?geist.bauten.length:0;plan()}
 function geistFarben(){if(GFARBE)return GFARBE;var P=S.PALETTEN[S.PALETTE].farben,f=function(r,gg,b){return P[S.naechste(r,gg,b,S.PALETTE)]};
  return GFARBE={rand:f(36,20,10),haupt:f(240,200,104),neben:f(214,190,140),dienst:f(150,120,80),schlange:f(200,80,60),ok:f(180,204,108),nein:f(224,90,52)}}
 function geistBild(art,r,Z,darf){var k=art+':'+(r|0)+':'+Z;if(GBILD.has(k))return GBILD.get(k);if(!darf)return null;GNEU=1;if(!((art+':'+(r|0)) in FBILD)){festBild(art,r);return null}var B=FBILD[art+':'+(r|0)];if(!B)return null;      // erst das Bild vorzeichnen, das Punktbild im nächsten Bild
 if(GBILD.size>48)GBILD.clear();
  var w=Math.max(1,Math.round(B.w/Z)),h=Math.max(1,Math.round(B.h/Z)),c=document.createElement('canvas');c.width=w;c.height=h;var x2=c.getContext('2d');x2.imageSmoothingEnabled=false;x2.drawImage(B.c,0,0,w,h);
  var id=x2.getImageData(0,0,w,h),d=id.data;for(var y=0;y<h;y++)for(var x=(y&1)^1;x<w;x+=2)d[(y*w+x)*4+3]=0;for(var i=3;i<d.length;i+=4)if(d[i]&&d[i]<255)d[i]=255;x2.putImageData(id,0,0);      // Schachbrett, ganz oder gar nicht
  var e={c:c,ax:Math.round(B.ax/Z),ay:Math.round(B.ay/Z)};GBILD.set(k,e);return e}
 function geistMalen(CX,CY,Z,W,H){var A=geist;if(A.an&&!A.an()){geist=null;M.geistWege=M.geistBauten=0;return}var F=geistFarben(),r=Math.max(2,Math.round(3/Z)),d=Math.max(4,Math.round(9/Z)),viel=Z<=2,n=0,i,k,P=[];
  function bei(x,y){var X=Math.floor(x),Y=Math.floor(y);x+=Math.round((cam.x-x)/WX)*WX;var h=hoeheBei(umX(X),Y);if(h==null)h=cam.z;return[((x-y)*32-CX)/Z+W/2,((x+y)*16-h*8-CY)/Z+H/2]}
  var L=A.wege;for(i=0;i<L.length;i+=3){var q=bei(L[i]+.5,L[i+1]+.5);if(q[0]<-20||q[1]<-20||q[0]>W+20||q[1]>H+20)continue;n++;var b=L[i+2],kl=(b&7)===5?'schlange':['neben','haupt','neben','dienst'][(b>>6)&3],sx=Math.round(q[0]),sy=Math.round(q[1]);
   P.push(sx,sy,kl);if(viel)P.push(sx-d,sy,kl,sx+d,sy,kl,sx,sy-(d>>1),kl,sx,sy+(d>>1),kl)}
  A.bauten.forEach(function(e){var fa=A.ok?'ok':'nein',j;for(j=0;j<=e.w;j++){P.push.apply(P,ecke(e.X0+j,e.Y0,fa));P.push.apply(P,ecke(e.X0+j,e.Y0+e.h,fa))}for(j=1;j<e.h;j++){P.push.apply(P,ecke(e.X0,e.Y0+j,fa));P.push.apply(P,ecke(e.X0+e.w,e.Y0+j,fa))}});
  function ecke(x,y,fa){var q=bei(x,y);return q[0]<-20||q[1]<-20||q[0]>W+20||q[1]>H+20?[]:[Math.round(q[0]),Math.round(q[1]),fa]}
  var nb=0,neu=0,t0=performance.now(),fehlt=0;A.bauten.forEach(function(e){var q=bei(e.x+.5,e.y+.5),dr=!neu&&performance.now()-t0<4;GNEU=0;var B=geistBild(e.art,e.r,Z,dr);if(GNEU)neu++;if(!B){fehlt++;return}if(q[0]+B.c.width<-20||q[0]-B.c.width>W+20||q[1]+B.c.height<-20||q[1]-B.c.height>H+20)return;nb++;g.drawImage(B.c,Math.round(q[0]-B.ax),Math.round(q[1]-B.ay))});
  g.fillStyle=F.rand;for(k=0;k<P.length;k+=3)g.fillRect(P[k]-1,P[k+1]-1,r+2,r+2);      // Punkte über die Bilder: Umriss der Flächen bleibt sichtbar
  for(k=0;k<P.length;k+=3){g.fillStyle=F[P[k+2]];g.fillRect(P[k],P[k+1],r,r)}
  M.geistSicht=n;M.geistBilder=nb;if(fehlt&&geist)setTimeout(plan,16)}      // höchstens ein neues Punktbild je Bild (Regel 20), die Umrisspunkte stehen schon

 // N11a2: Auswahl des Geländewerkzeugs. wzGel = {x,y,w,h: Ecken-Rechteck, hs: Stufe je Ecke (Zeilen, null = Kamerahöhe), ok: true/false/null}.
 // N11b3b: auch Geisterstück der Brücke (1 Feld = 2 × 2 Ecken auf Deckhöhe), pf = Pfeilerlänge je Ecke in Stufen (Linie nach unten).
 // Umriss auf der echten Höhe jeder Ecke, Punkt an jeder Ecke; eine einzelne Ecke als Raute. Kein Bodenbild, nur ein paar Linien.
 var wzGel=null;
 function gelMalen(CX,CY,Z,W,H){var a=wzGel,xu=a.x+Math.round((cam.x-a.x)/WX)*WX,w=a.w,h=a.h,hs=a.hs,s0=cam.z,
   P=function(i,j){var s=hs&&hs[j*w+i]!=null?hs[j*w+i]:s0;return[((xu+i-a.y-j)*32-CX)/Z+W/2,((xu+i+a.y+j)*16-s*8-CY)/Z+H/2]},i,j,q;
  var farbe=a.ok?'#b4cc6c':a.ok===false?'#e05a34':'#f0c868';g.lineWidth=Math.max(2,3/Z);g.strokeStyle=farbe;g.lineJoin='round';
  if(w>1||h>1){g.beginPath();q=P(0,0);g.moveTo(q[0],q[1]);for(i=1;i<w;i++){q=P(i,0);g.lineTo(q[0],q[1])}for(j=1;j<h;j++){q=P(w-1,j);g.lineTo(q[0],q[1])}
   for(i=w-2;i>=0;i--){q=P(i,h-1);g.lineTo(q[0],q[1])}for(j=h-2;j>0;j--){q=P(0,j);g.lineTo(q[0],q[1])}if(w>1&&h>1)g.closePath();g.stroke()}
  if(a.pf){g.beginPath();for(j=0;j<h;j++)for(i=0;i<w;i++){var pl=a.pf[j*w+i];if(!(pl>0))continue;q=P(i,j);g.moveTo(q[0],q[1]);g.lineTo(q[0],q[1]+pl*8/Z)}g.stroke()}   // N11b3b: Pfeiler des Geisterstücks bis zum Boden
  var r=Math.max(2,Math.min(5,4/Z));g.fillStyle=farbe;for(j=0;j<h;j++)for(i=0;i<w;i++){q=P(i,j);g.fillRect(Math.round(q[0]-r/2),Math.round(q[1]-r/2),Math.ceil(r),Math.ceil(r))}
  if(w===1&&h===1){q=P(0,0);var d=Math.max(6,12/Z);g.beginPath();g.moveTo(q[0],q[1]-d/2);g.lineTo(q[0]+d,q[1]);g.lineTo(q[0],q[1]+d/2);g.lineTo(q[0]-d,q[1]);g.closePath();g.stroke()}
  g.lineJoin='miter'}
 // N11a2: Weltpunkt (Bruchteile) unter dem Finger, auf der Bodenhöhe dort (zweimal nachgerechnet, sonst Kamerahöhe)
 function bodenPos(cx,cy){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Z=zf(),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY0=(cam.x+cam.y)*16+((cy-r.top)*f-cv.height/2)*Z,PY=PY0,x,y;
  for(var k=0;k<3;k++){x=umX((PX/32+PY/16)/2);y=Math.max(0,Math.min(WY-1e-6,(PY/16-PX/32)/2));if(k===2)break;var hz=hoeheAn(x,y);if(hz==null)break;PY=PY0+(hz-cam.z)*8}
  return{x:x,y:y}}
 // N11a3: geplante Erdarbeit als Punktmuster (wie geplante Gebäude in baubild.js, Farbe 61): je Ecke eine Raute aus vier Punkten auf der geplanten Höhe und eine
 // Punktreihe von der heutigen Höhe dorthin; die Ecke in Arbeit hell (Farbe 6). gelPlan = Int32Array [X, Y, Stufe vorher, Stufe danach, in Arbeit] je Ecke.
 // Nur Ecken im Bild, nur ein paar Rechtecke je Ecke; nichts wird gebacken (Regel 20).
 var gelPlan=null;
 function gelPlanMalen(CX,CY,Z,W,H){var A=gelPlan,r=Math.max(2,Math.round(3/Z)),d=Math.max(5,Math.round(10/Z)),st=Math.max(4,Math.round(6/Z)),n=0,o,k;
  var P=[];      // erst alle Punkte sammeln, dann zweifarbig malen (dunkel mit hellem Rand: auf Sand, Gras und Schnee sichtbar)
  for(o=0;o<A.length;o+=5){var X=A[o],Y=A[o+1],xu=X+Math.round((cam.x-X)/WX)*WX,sx=((xu-Y)*32-CX)/Z+W/2,by=((xu+Y)*16-CY)/Z+H/2;if(sx<-20||sx>W+20)continue;
   var y1=by-A[o+3]*8/Z,y0=by-A[o+2]*8/Z;if(Math.max(y0,y1)<-20||Math.min(y0,y1)>H+20)continue;n++;sx=Math.round(sx);y1=Math.round(y1);
   P.push(sx-d,y1,A[o+4],sx+d,y1,A[o+4],sx,y1-(d>>1),A[o+4],sx,y1+(d>>1),A[o+4]);
   var a=Math.min(y0,y1),b=Math.max(y0,y1);for(var y=a+st;y<b-1;y+=st)P.push(sx,Math.round(y),A[o+4])}
  g.fillStyle='#d2cbbe';for(k=0;k<P.length;k+=3)g.fillRect(P[k]-1,P[k+1]-1,r+2,r+2);
  for(k=0;k<P.length;k+=3){g.fillStyle=P[k+2]?'#9a7a28':'#24201d';g.fillRect(P[k],P[k+1],r,r)}
  M.gelPlanSicht=n}
 var gelZ=null;                                                                   // N11a2: laufender Griff des Geländewerkzeugs {y0, n}
 function gelSchritt(){var f=cv.width/(cv.getBoundingClientRect().width||1);return Math.max(14,8/zf()/f)}   // Bildschirmpunkte (CSS) je Stufe beim Ziehen: eine Stufe im Bild, mindestens 14
 // ── Eingabe: Wischen, Zwei-Finger-Zoom, Mausrad, Antippen ──
 var zeiger=new Map(), zieht=false, kneifAb=0;
 function schieben(dx,dy){if(glob){var fg=cv.width/(cv.clientWidth||1),R=globR();glob.lon=modu(glob.lon-dx*fg/R,ZP);glob.lat=Math.max(-1.35,Math.min(1.35,glob.lat+dy*fg/R));plan();return}
  var f=cv.width/(cv.clientWidth||1)*(zf()),X=-dx*f/32,Y=-dy*f/16;cam.x=umX(cam.x+(X+Y)/2);cam.y=halteY(cam.y+(Y-X)/2);blick();plan()}
 function zoom(d){
  if(glob){var n=globStufen(cv.width,cv.height).length;if(glob.g>=n)glob.g=n-1;var g2=glob.g+d;if(g2<0){var p=globNach();zurKarte(p.x,p.y,MAXL);return}if(g2>=n)return;glob.g=g2;plan();melden();return}
  if(d<0&&cam.lod<=1&&SDK&&!wahl&&!WZ_AKTIV()&&cam.lod+d<(SDK.grenze(cam.x,cam.y)||(NKW?-1:0))){melden();return}   // SD5b: über einer Stadt höchstens ½
  // F1c: Stufe 2× (cam.nah) vor 1×: Karte bleibt Stufe 0, nur doppelt groß; Figuren im Bild bekommen die volle Figur
  if(d<0&&cam.lod===0){if((cam.nah|0)<(Z4AUS?1:2)){cam.nah=(cam.nah|0)+1;zoomZeit=performance.now();plan();setTimeout(plan,RUHE_MS+20);melden()}return}
  if(d>0&&cam.nah){cam.nah=cam.nah===2?1:false;zoomZeit=performance.now();plan();melden();return}
  var l=cam.lod+d;if(l>MAXL){if(!hatKam||gen<0)return;glob={g:0,lon:cam.x/WX*ZP,lat:(.5-cam.y/WY)*Math.PI};plan();melden();return}
  l=Math.max(0,l);if(l===cam.lod)return;var war=cam.lod;cam.lod=l;zoomZeit=performance.now();if(war>=STUFEN&&l<STUFEN){blickK=-1;zFest=false;blick()}plan();setTimeout(plan,RUHE_MS+20);melden()}
 function abstand(){var p=Array.from(zeiger.values());return Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
 var gZug=null, gHover=-1;      // N12gbb: Finger zieht den Geist / letztes Feld unter der Maus
 var wzA=null;                                                                   // G5b: Startfeld des Rechtecks (Bau-Werkzeug)
 function wzAn(){return WZ&&WZ.aktiv()&&!glob&&!wahl&&cam.lod<STUFEN&&wzForm()!=='tipp'}    // G5c: Tipp-Werkzeuge (Tür, Hülle) lassen die Karte verschieben
 function wzForm(){return WZ&&WZ.form?WZ.form():'rechteck'}
 function wzRechteck(a,b){return{x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x)+1,h:Math.abs(a.y-b.y)+1}}
 cv.addEventListener('pointerdown',function(e){if(nkFlach())return;zeiger.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});try{cv.setPointerCapture(e.pointerId)}catch(x){}
  if(zeiger.size===1){zieht=false;wzA=null;gelZ=null;gZug=null;if(e.pointerType!=='mouse'&&geist&&geist.innen&&geist.folge&&cam.lod<STUFEN&&!glob&&!wahl){var gq=bodenPos(e.clientX,e.clientY),gx=Math.floor(gq.x),gy=Math.floor(gq.y);if(geist.innen(gx,gy))gZug={x:gx,y:gy}}      // N12gbb
   if(wzAn()&&wzForm()==='gelaende'&&WZ.gel){gelZ={y0:e.clientY,n:0};WZ.gel({typ:'griff',p:bodenPos(e.clientX,e.clientY)})}}
  else if(zeiger.size===2){kneifAb=abstand();zieht=true;gZug=null;if(gelZ){gelZ=null;WZ.gel({typ:'weg'})}if(wzA){wzA=null;wzRahmen=null;if(WZ)WZ.weg();plan()}}});
 cv.addEventListener('pointermove',function(e){var p=zeiger.get(e.pointerId);if(nkFlach()&&(p||e.pointerType!=='mouse'||nkHand()))return;      // NK2b: Schieben und Zoomen macht gk/bedienung.js, hier bleibt nur das Dach unter der Maus
  if(!p&&e.pointerType==='mouse'&&!zeiger.size&&wzAn()&&wzForm()==='gelaende'&&WZ.gel){WZ.gel({typ:'zeig',p:bodenPos(e.clientX,e.clientY)});return}   // N11a2: Auswahl folgt der Maus
  if(!p&&e.pointerType==='mouse'&&!zeiger.size&&geist&&geist.folge&&cam.lod<STUFEN&&!glob&&!wahl){var hq=bodenPos(e.clientX,e.clientY),hx=Math.floor(hq.x),hy=Math.floor(hq.y);if(hx*8192+hy!==gHover){gHover=hx*8192+hy;geist.folge(hx,hy)}return}      // N12gbb: Geist folgt der Maus
  if(!p){if(e.pointerType==='mouse'&&!zeiger.size&&cam.lod===0&&BAUM.size&&!glob){var w=feldFlach(e.clientX,e.clientY),r=raumBei(w.x,w.y);if(r!==hoverR){hoverR=r;plan()}}return}   // Dach unter der Maus (wie 2.0)
  var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(zeiger.size===1){if(!zieht&&Math.abs(p.x-p.x0)+Math.abs(p.y-p.y0)<8){p.x-=dx;p.y-=dy;return}zieht=true;if(gZug){if(geist&&geist.folge){var zq=bodenPos(e.clientX,e.clientY),zx=Math.floor(zq.x),zy=Math.floor(zq.y);if(zx!==gZug.x||zy!==gZug.y){gZug.x=zx;gZug.y=zy;geist.folge(zx,zy,1)}}return}      // N12gbb: Finger zieht den Geist
   if(SUK&&!wzAn())SUK.ziehen();      // TF5
   if(NWEG&&!wzAn())NWEG.ziehen();      // NA9
   if(WEGK&&!wzAn())WEGK.ziehen();      // NK15
   if(FOLGE&&!wzAn()){folgen(null);if(o.beiFolge)o.beiFolge({aus:true})}
   if(gelZ){var sn=Math.round((gelZ.y0-e.clientY)/gelSchritt());if(sn!==gelZ.n){gelZ.n=sn;WZ.gel({typ:'zug',n:sn,p:bodenPos(e.clientX,e.clientY)})}return}   // N11a2: nach oben ziehen hebt, nach unten senkt
   if(wzAn()){var lin=wzForm()==='linie';if(!wzA)wzA=lin?eckeFlach(p.x0,p.y0):feldFlach(p.x0,p.y0);
    if(lin){var L=wzLinie(wzA,eckeFlach(e.clientX,e.clientY));if(!L){if(wzRahmen){wzRahmen=null;WZ.weg()}plan();return}
     if(!wzRahmen||wzRahmen.r!==L.r||wzRahmen.x!==L.x||wzRahmen.y!==L.y||wzRahmen.n!==L.n){wzRahmen=L;WZ.zieht(L)}plan();return}
    var b=feldFlach(e.clientX,e.clientY),R=wzRechteck(wzA,b);if(!wzRahmen||wzRahmen.x!==R.x||wzRahmen.y!==R.y||wzRahmen.w!==R.w||wzRahmen.h!==R.h){wzRahmen=R;WZ.zieht(R)}plan();return}
   schieben(dx,dy)}
  else if(zeiger.size===2&&kneifAb>0){if(wzAn())schieben(dx/2,dy/2);var a=abstand();if(a>kneifAb*1.45){zoom(-1);kneifAb=a}else if(a<kneifAb/1.45){zoom(1);kneifAb=a}zoomZeit=performance.now()}});
 cv.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&hoverR){hoverR=0;plan()}});
 function los(e){var p=zeiger.get(e.pointerId);if(!p)return;zeiger.delete(e.pointerId);if(nkFlach())return;
  if(gelZ&&!zeiger.size){var gz=gelZ;gelZ=null;WZ.gel({typ:'los',zog:zieht,ab:e.type!=='pointerup',p:bodenPos(e.clientX,e.clientY)});plan();return}   // N11a2: Tippen ohne Ziehen wählt nur aus
  if(wzA&&e.type==='pointerup'&&!zeiger.size&&wzRahmen){var R=wzRahmen;wzA=null;WZ.fertig(R);if(!zeiger.size)plan();return}
  if(wzA&&!zeiger.size){wzA=null;wzRahmen=null;if(WZ)WZ.weg()}
  if(gZug&&!zeiger.size){gZug=null;if(zieht){plan();return}}
  if(e.type==='pointerup'&&!zieht&&!zeiger.size)tipp(e.clientX,e.clientY,e.pointerType);if(!zeiger.size)plan()}
 cv.addEventListener('pointerup',los);cv.addEventListener('pointercancel',los);
 var radZeit=0;cv.addEventListener('wheel',function(e){e.preventDefault();var t=performance.now();if(t-radZeit<160)return;radZeit=t;zoom(e.deltaY>0?1:-1)},{passive:false});
 function feldBei(cx,cy){if(nkFlach())return nkFeld(cx,cy);return new Promise(function(ok){if(!bk)return ok(null);var r=cv.getBoundingClientRect(),Z=zf(),f=cv.width/(r.width||1),id=++feldNr;feldOk[id]=ok;
  bk.postMessage({art:'feld',id:id,offen:OFFEN,lod:cam.lod,px:(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,py:(cam.x+cam.y)*16-cam.z*8+((cy-r.top)*f-cv.height/2)*Z})})}
 // NK2b: Die neue Nahansicht ist flach, der Bildkern sucht das Feld im gehobenen Gelände. Darum fragt die Karte nach der Stelle, an der das Feld unter dem Finger dort läge, und rückt nach, bis genau dieses Feld antwortet
 function nkFeld(cx,cy){if(!bk)return Promise.resolve(null);var r=cv.getBoundingClientRect(),Z=zf(),f=cv.width/(r.width||1),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY=(cam.x+cam.y)*16+((cy-r.top)*f-cv.height/2)*Z,x=(PX/32+PY/16)/2,y=(PY/16-PX/32)/2,h=hoeheAn(x,y,true),X=Math.floor(umX(x)),Y=Math.floor(y),n=0;if(h==null)h=0;
  function hin(h){return new Promise(function(ok){var id=++feldNr;feldOk[id]=ok;bk.postMessage({art:'feld',id:id,offen:OFFEN,lod:cam.lod,px:PX,py:PY-h*8,flach:NK10?[PX,PY]:null})}).then(function(a){if(!a||a.x==null)return a;var dx=a.x-X;dx-=Math.round(dx/WX)*WX;var d=dx+a.y-Y;if(!d&&!dx||++n>7)return a;return hin(h+(d>0?1:-1)*(n>3?.5:1)*Math.min(3,Math.max(1,Math.abs(d))))})}return hin(h)}
 function tipp(cx,cy,pt,ohneAr){if(FAUST&&FAUST.tipp(cx,cy,pt))return;      // N14b2: Faust setzt ab
 if(WEGK&&!wahl&&WEGK.tipp(cx,cy))return;      // WL6
 if(geist&&geist.hand&&geist.tipp&&cam.lod<STUFEN&&!glob&&!wahl){var gp=bodenPos(cx,cy);geist.tipp(Math.floor(gp.x),Math.floor(gp.y),pt==='mouse');return}      // N12fa: Geist von Hand setzen
 if(wahl){if(cam.lod<STUFEN&&!glob)feldBei(cx,cy).then(function(fd){var w=fd&&fd.x!=null?fd:weltBei(cx,cy);if(w&&wahl)wahl.beiTipp(w.x,w.y)});else{var w=weltBei(cx,cy);if(w)wahl.beiTipp(w.x,w.y)}return}
  if(glob){var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),R=globR(),x=((cx-r.left)*f-cv.width/2)/R,y=-((cy-r.top)*f-cv.height/2)/R,q=x*x+y*y;if(q>=1)return;
   var z=Math.sqrt(1-q),cl=Math.cos(glob.lat),sl=Math.sin(glob.lat),la=Math.asin(y*cl+z*sl),lo=glob.lon+Math.atan2(x,z*cl-y*sl),gx=modu(lo/ZP,1)*WX,gy=(.5-la/Math.PI)*WY;
   if(!N7B2||!o.beiStadt){zurKarte(gx,gy,3);return}var gl={lon:glob.lon,lat:glob.lat,R:R};   // N7b2: Großstadt oder Hauptstadt unter dem Finger → Stadtkarte, sonst Sprung in die Karte
   frage('stadt',{x:x,y:y,T:tippT(f),glob:gl}).then(function(a){if(a&&a.ort){o.beiStadt(a.ort);return}if(glob&&glob.lon===gl.lon&&glob.lat===gl.lat)zurKarte(gx,gy,3)});return}
  if(SUK&&!WZ_AKTIV()&&SUK.bei(cx,cy))return;      // TF5: Suchtrupp antippen
  if(NWEG&&!WZ_AKTIV()&&NWEG.bei(cx,cy))return;      // NA9: Nachttrupp antippen
  if(VERKEHR&&o.beiVerkehr&&!WZ_AKTIV()&&cam.lod<=VK_BIS){var vv=verkehrBei(cx,cy);if(vv&&o.beiVerkehr(vv)!==false)return}      // N13d1: Reise antippen
  if(cam.lod>=STUFEN&&HWEG&&!glob){var rh=cv.getBoundingClientRect(),fh=cv.width/(rh.width||1);if(HWEG.tipp((cx-rh.left)*fh,(cy-rh.top)*fh))return}   // N15d1: Handelsweg unter dem Finger
  if(cam.lod>=STUFEN&&MAERKTE&&o.beiMarktSchild&&SRECHT.length){var rs=cv.getBoundingClientRect(),fq=cv.width/(rs.width||1),sk=schildBei((cx-rs.left)*fq,(cy-rs.top)*fq);if(sk>=0){var so=NAMEN.get(sk),se=SCHILD.get(sk);o.beiMarktSchild(sk,so?so.name:'',se?{id:se.id,ampel:se.amp,p:se.p,ban:se.ban|0}:null);return}}   // N7f3: Marktschild unter dem Finger
  if(cam.lod>=STUFEN&&ARZ&&o.beiArena&&!ohneAr){var wa=weltBei(cx,cy);frage('',{art:'arenaBei',x:wa.x,y:wa.y,lod:cam.lod,T:tippT(cv.width/(cv.getBoundingClientRect().width||1))}).then(function(a){if(!(a&&a.arena&&arenaAuf(a.arena.k)))tipp(cx,cy,pt,true)});return}   // AP9: Arenazeichen unter dem Finger → Arenakarte, sonst weiter wie bisher
  if(cam.lod>=STUFEN&&N7B2&&o.beiStadt){var ws=weltBei(cx,cy),fs=cv.width/(cv.getBoundingClientRect().width||1);if(ws)frage('stadt',{x:ws.x,y:ws.y,Z:zf(),T:tippT(fs),mini:cam.lod<=9}).then(function(a){if(a&&a.ort)o.beiStadt(a.ort)})}   // N7b2: Ortssymbol unter dem Finger → Stadtkarte
  if(cam.lod>=STUFEN){var wr=o.beiReich?weltBei(cx,cy):null;if(wr){frage('reich',{x:wr.x,y:wr.y}).then(function(a){if(a&&!a.fehlt)o.beiReich(a.reich,a.hat,a.ort,a.strasse,wr.x,wr.y,cam.lod<=6?Math.max(10,Math.pow(2,cam.lod)*.9):0)});return}if(o.beiFeld)o.beiFeld(null);return}   // N4c1: Fernansicht: wem gehört das Land
  if(nkTierTipp(cx,cy,0))return;      // NK14: Tier genau unter dem Finger, das vorderste
  if(o.beiPerson&&!WZ_AKTIV()){var pp=personBei(cx,cy);if(pp&&o.beiPerson(pp)!==false)return}      // G7: Arbeiter zuerst (stehen vor dem Karren)
  if(o.beiBesucher&&!WZ_AKTIV()){var bb=besucherBei(cx,cy);if(bb&&o.beiBesucher(bb)!==false)return}      // AR2b: Zuschauer
  if(SLEB&&!WZ_AKTIV()&&SLEB.bei(nkLeute()?NKLAPI:RHAPI,cx,cy))return;      // LW6: Stadtbewohner → Profil
  if(NAHV&&VERKEHR&&!WZ_AKTIV()&&NAHV.bei(RHAPI,cx,cy))return;      // LW2b: Leute im Umland → Profil
  if(o.beiKarren&&!WZ_AKTIV()){var kk=karrenBei(cx,cy);if(kk&&o.beiKarren(kk)!==false)return}
  if(nkTierTipp(cx,cy,22))return;      // NK14: Tier in der Nähe des Fingers
  if(o.beiTier&&!WZ_AKTIV()){var tt=tierBei(cx,cy);if(tt&&o.beiTier(tt)!==false)return}      // G8
  if(o.beiMeute&&!WZ_AKTIV()){var mh=meuteBei(cx,cy);if(mh&&o.beiMeute(mh)!==false)return}
  if(TSCH&&o.beiTierschau&&!WZ_AKTIV()){var ts2=TSCH.bei(RHAPI,cx,cy);if(ts2&&o.beiTierschau(ts2)!==false)return}      // N12k3c2: Tier im Käfig
  if(RENNH&&o.beiRennhund&&!WZ_AKTIV()){var rh=RENNH.bei(RHAPI,cx,cy);if(rh&&o.beiRennhund(rh)!==false)return}      // N12k2c1      // N10c2b1: eigener Hund → Hundekarte
  if(o.beiWild&&!WZ_AKTIV()){var wt=wildBei(cx,cy);if(wt&&o.beiWild(wt)!==false)return}      // T1b: Wildtier → Tierprofil
  if(o.beiFest&&!WZ_AKTIV()){var fe=festBei(cx,cy);if(fe&&o.beiFest(fe)!==false)return}      // G9c1: Marktstand
  if(o.beiLudus&&!WZ_AKTIV()&&ludusBei(cx,cy)&&o.beiLudus(LUD)!==false)return;      // LB6: Ludusbild → Spielfeld
  var hb6=null;if(SDK&&!WZ_AKTIV()){var r6=cv.getBoundingClientRect(),f6=cv.width/(r6.width||1);hb6=SDK.tippe((cx-r6.left)*f6,(cy-r6.top)*f6,7*f6)}      // SD6: Haus im Stadtbild, punktgenau
  feldBei(cx,cy).then(function(fd){if(hb6===null||!fd||fd.bau||fd.arena)return fd;if(hb6||fd.stadt)fd.obj=null;fd.haus=hb6||null;if(!hb6||fd.stadt&&fd.stadt.k===hb6.k)return fd;return frage('stadt',{k:hb6.k}).then(function(a){if(a&&a.ort)fd.stadt=a.ort;else fd.haus=null;return fd})})
  .then(function(fd){if(SDK&&!WZ_AKTIV()&&!(fd&&fd.haus)){hmarke=null;SDK.marke(null)}var r=fd&&fd.bau&&fd.bau.raum;                              // G5b: Gebäude antippen schaltet in 1× sein Dach auf/zu (wie 2.0)
   if(r&&cam.lod===0&&!WZ_AKTIV()){if(fest.has(r))fest.delete(r);else fest.add(r);if(fd)fd.dachOffen=fest.has(r);plan()}
   if(o.beiFeld)o.beiFeld(fd);if(fd&&fd.arena&&!WZ_AKTIV()&&!(o.beiArena&&o.beiArena(fd.arena)!==false))arenaKarte(fd.arena)})}
 // AP3a: Arena-Park angetippt (arenaplatz.js im Bildkern, feld.arena): Name, Klasse, Besitzer, Eigenart in die Karte unter der Welt. AP5 setzt o.beiArena und zeigt die Arenakarte.
 function arenaKarte(a){var k=document.getElementById('karte');if(!k)return;k.textContent='';function z(e,x){if(!x)return;if(k.firstChild)k.appendChild(document.createElement('br'));var n=document.createElement(e);n.textContent=x;k.appendChild(n)}
  z('b',a.name);z('span',a.klassenName);z('span',a.besitzer?'Owner: '+a.besitzer:'');if(a.eigenart){z('span',a.eigenart);k.lastChild.className='leise'}if(window.AT3SPIEL){window.AT3SPIEL.angetippt='arena:'+a.k;window.AT3SPIEL.arena=a}}
 // AP9 Arenen von weitem finden: Die Zeichen je Klasse malt der Bildkern in die Fernbilder (fernbild.js arMalen). Hier nur der Schalter: Fernbilder veralten (das alte Bild bleibt stehen, bis das
 // neue da ist), der Globus bleibt. Knopf „Arenas“ nur in den Fernstufen, neben „Realms“, im Vollbild (VB2 blendet die alte Knopfreihe aus) unten links; gemerkt im Browser. Notausschalter ?ap9=0
 var ARZ_GEHT=!/[?&](ap|ap0|ap3a?|ap9)=0(&|$)/.test(location.search||''),ARZ=false,arKnopf=null;
 function arenen(an){an=!!an&&ARZ_GEHT;if(!bk||an===ARZ)return ARZ;ARZ=an;bk.postMessage({art:'arenen',an:an});if(gen>=0)bk.postMessage({art:'scharf',gen:gen,nv:NV,liste:[]});NV++;schWeg();
  bilder.forEach(function(b,k){if(b.lod>=STUFEN)altB.add(k)});if(arKnopf)arKnopf.setAttribute('aria-pressed',an?'true':'false');plan();return ARZ}
 function arenaAuf(k){return !!(o.beiArena&&o.beiArena({k:k})!==false)}
 function arSicht(){if(arKnopf)arKnopf.hidden=!!glob||cam.lod<STUFEN||!!(GA&&GA.sicht&&!GA.k.besitz.arenen)}
 (function(){if(!ARZ_GEHT||!bk)return;var an=true;try{an=localStorage.getItem('at3.arenen')!=='0'}catch(x){}var rk=document.getElementById('reicheKnopf'),V2=window.AT3VB&&AT3VB.an&&AT3VB.vb2;
  if(rk&&!document.getElementById('arenenKnopf')){arKnopf=document.createElement('button');arKnopf.id='arenenKnopf';arKnopf.type='button';arKnopf.className='knopf klein';arKnopf.textContent='Arenas';arKnopf.setAttribute('aria-pressed','false');
   if(V2){var st=document.createElement('style');st.textContent='#arenenKnopf{position:fixed;z-index:4;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));min-height:48px}#arenenKnopf[aria-pressed=true]{background:var(--knopf-an)}#arenenKnopf[hidden],html:not([data-vbsicht=welt]) #arenenKnopf,html.vbWahl #arenenKnopf,html.vbBlatt #arenenKnopf{display:none!important}';document.head.appendChild(st);document.body.appendChild(arKnopf)}
   else rk.parentNode.insertBefore(arKnopf,rk.nextSibling);
   arKnopf.onclick=function(){arenen(!ARZ);try{localStorage.setItem('at3.arenen',ARZ?'1':'0')}catch(x){}}}
  arenen(an);arSicht()})();
 function tippT(f){return Math.max(10,14*f)}   // N7b2: Trefferweite fürs Antippen eines Ortssymbols in Bildpunkten (etwa ein Fingerabdruck)
 function WZ_AKTIV(){return !!(WZ&&WZ.aktiv())}
 if(window.ResizeObserver)new ResizeObserver(plan).observe(cv);else addEventListener('resize',plan);
 plan();
 // ── Natur (G4b): Bilder der übernommenen Naturobjekte einmal an den Bildkern; danach alle Bodenbilder neu (mit Natur). Rest = graues Ersatzbild. ──
 var NOBJ=null, NARTEN=null, BARTEN=[];
 function natur(objekte){NOBJ=objekte||{};FOBJ=NOBJ;FBILD={};karBilder(NOBJ);perBilder(NOBJ);figBilder(NOBJ);tierBilder(NOBJ);naturSenden()}
 function naturSenden(){if(!bk||!NOBJ||!NARTEN)return;var objekte=NOBJ,arten=NARTEN,liste=[],tr=[],ers=0;NOBJ=null;
  function bild(id){var ob=objekte&&objekte[id];if(!ob||!ob.bild)return null;var b=ob.bild,px=new Uint8Array(b.w*b.h).fill(255);
   for(var y=0;y<b.h;y++){var r=b.z[y];for(var x=0;x<b.w;x++){var c=S.ZEICHEN.indexOf(r[x]);if(c>=0)px[y*b.w+x]=c}}
   tr.push(px.buffer);return{w:b.w,h:b.h,ax:b.ax,ay:b.ay,px:px}}
  arten.forEach(function(id){var b=bild(id);if(!b)ers++;liste.push(b)});
  M.bauErsatz=0;var bau=BARTEN.map(function(id){var b=bild(id);if(!b)M.bauErsatz++;return b});M.bauArten=bau.length;   // G5b: Wand, Tür, Tor, Dach (nicht übernommen → grau)
  var grau=S.naechste(132,128,122,S.PALETTE);bk.postMessage({art:'natur',liste:liste,bau:bau,grau:grau,rand:S.dunkler(grau)},tr);
  M.naturArten=arten.length-ers;M.naturErsatz=ers;NV++;bilderWeg();fehlt.clear();M.natur=0;plan()}   // Bilder, die noch ohne Natur unterwegs sind, kommen mit alter NV und fliegen weg
 function frage(f,w){return new Promise(function(ok){if(!bk||gen<0)return ok({fehlt:true});var id=++frageNr,m={art:'wahl',frage:f,id:id,gen:gen};for(var k in w)m[k]=w[k];fragen[id]=ok;bk.postMessage(m)})}
 function spSetzen(t){t=N7C3?Math.floor(+t*8)/8:t|0;if(!N7C2||t===spTag)return;   // N7c3: Achtel-Tage (Baustelle wird nach und nach fertig)
 spTag=t;if(bk&&gen>=0)bk.postMessage({art:'spieltag',tag:t})}
 // N15a: Markt je Ort. Spieltag an den Marktkern (auch mit ?n7c2=0), Frage nach dem Markt eines Orts (Promise, null ohne Marktkern)
 var mkern, mkF={}, mkNr=0, mkT=-1, spTagM=0;   // mkern ohne Wert: wird oben beim Start gesetzt
 function zumMarkt(m){if(mkern){mkern.postMessage(m);return true}if(bk&&N15A){bk.postMessage({art:'markt',m:m});return true}return false}
 function mkTag(t){t=t|0;spTagM=t;if(!N15A||t===mkT)return;if(zumMarkt({art:'spieltag',tag:t}))mkT=t}
 function mkAntwort(d){var f=mkF[d.id];delete mkF[d.id];if(f)f(d.fehler?null:d)}
 function markt(k,art){return new Promise(function(ok){if(!N15A||tot)return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);if(!zumMarkt({art:art||'frage',id:id,k:k}))delete mkF[id],ok(null)})}
 return{arenen:arenen,arenenAn:function(){return ARZ},arenaAuf:arenaAuf,arenaInfo:function(ks){return frage('',{art:'arenaInfo',ks:ks}).then(function(a){return a&&a.arena||null})},   // AP9
  reiche:reiche,beiWs:beiWs,mess:M,spieltag:function(t){plUhr(Math.round(t*12000));if(spProbe!=null)return;spSetzen(t);mkTag(t)},postenBlaetter:postenBlaetter,postenFehlt:function(){return plFehltL.slice()},postenUhr:function(t){PLZ.fest=t==null?null:+t;plan()},postenListe:function(){var L=[];PLEB.forEach(function(r){r.leute.forEach(function(e,i){if(e.sx>-1e8)L.push({k:r.k,an:r.an,i:i,typ:e.typ,sx:e.sx,sy:e.sy,geht:e.L.geht,arbeit:e.L.arbeit,last:e.L.last,bild:PLFIG.has(e.typ)})})});return L},postenWege:function(){return PLEB},spieltagProbe:function(t){spProbe=t==null?null:N7C3?+t:t|0;if(spProbe!=null){spSetzen(spProbe);mkTag(spProbe)}},   // N7c2; Probe (Tests, Messung): fester Spieltag statt der Uhr, null = wieder die Uhr
  markt:function(k){return markt(k)},marktStand:function(){return markt(-1,'stand')},marktSichern:function(){return markt(-1,'sichern').then(function(d){return d&&d.sicher||null})},   // N15b2c2
     // N15a
  maerkteArt:function(a){a=a==='sucht'||/^preis:[a-z-]+$/.test(a)?a:'markt';if(a!==SART){SART=a;SCHILD.clear();SRECHT.length=0;plan()}return SART},   // N15e5: Schalter „Addiction“ nutzt die Marktschilder; N15d2: „preis:<Gruppe>“ (Schicht „Prices“)
  einfluss:function(q){return new Promise(function(ok){if(tot)return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);var m={art:'einfluss',id:id};for(var k in q)if(k!=='art'&&k!=='id')m[k]=q[k];if(!zumMarkt(m))delete mkF[id],ok(null)})},   // N17a: Liste der Einflusskarte aus dem Marktkern
  suchtStat:function(ks,welt){return new Promise(function(ok){if(!N15A||tot)return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);if(!zumMarkt({art:'suchtstat',id:id,ks:ks||[],welt:!!welt}))delete mkF[id],ok(null)})},   // N15e5
  handelswege:function(m){HWEG=m||null;HWAPI=HWEG?{g:g,cam:cam,WX:WX,M:M,plan:plan,tag:function(){return spTagM},frage:function(q){return new Promise(function(ok){if(!N15A||tot)return ok(null);var id=++mkNr;q.id=id;mkF[id]=ok;mkTag(spTagM);if(!zumMarkt(q))delete mkF[id],ok(null)})}}:null;plan();return HWAPI},handelswegeGeht:N15A,   // N15d1
  maerkte:function(an,texte){if(!N7F3||!N15A)an=false;MAERKTE=!!an;if(texte)STEXT=texte;if(!MAERKTE)SRECHT.length=0;plan();return MAERKTE},maerkteAn:function(){return MAERKTE},maerkteGeht:N7F3&&N15A,schildListe:function(){var L=[];for(var j=0;j<SRECHT.length;j+=5){var e=SCHILD.get(SRECHT[j+4]);L.push({k:SRECHT[j+4],x:(SRECHT[j]+SRECHT[j+2])/2,y:(SRECHT[j+1]+SRECHT[j+3])/2,id:e&&e.id,ampel:e&&e.amp,ban:e?e.ban|0:0})}return L},   // N7f3
  verkehr:function(an){if(!N13D||!o.verkehrFrage)an=false;VERKEHR=!!an;if(!VERKEHR){VKL=[];vkKey='';FOLGE=null;M.folge=null}plan();return VERKEHR},verkehrAn:function(){return VERKEHR},folgen:folgen,folgeAn:function(){return FOLGE?{platz:FOLGE.platz,kenn:FOLGE.kenn}:null},folgenGeht:N13D2,verkehrGeht:N13D,VK_BIS:VK_BIS,   // N13d1
  meerBei:function(x,y){return meerBei(umX(Math.floor(x)),Math.floor(y))},   // B12: liegt das Feld im Meer (nur bekannte Stücke)
  verkehrListe:function(){return VKL.map(function(e){return{platz:e.platz,kenn:e.kenn,x:e.x,y:e.y,m:e.m,sx:e.sx,sy:e.sy}})},
  strRang:strRang,   // N15d3
  handelEchte:function(b){if(N15A&&!tot&&b&&b.length&&!/[?&]n15b2c=0/.test(location.search))zumMarkt({art:'echt',buf:b})},   // N15b2c: echte Ankunft und Rast der Händler an den Marktkern
  raub:function(S){return new Promise(function(ok){if(!N15A||tot||!S||S.length<7)return ok(null);var id=++mkNr;mkF[id]=ok;if(!zumMarkt({art:'raub',id:id,schl:Array.prototype.slice.call(S,0,7)}))delete mkF[id],ok(null)})},   // N10d2b: Überfall auf eine Karawane (Marktkern)
  sabotage:function(k,l){return new Promise(function(ok){if(!N15A||tot||!(k>=0)||!Array.isArray(l)||!l.length)return ok(null);var id=++mkNr;mkF[id]=ok;if(!zumMarkt({art:'sabotage',id:id,k:k|0,l:l.slice(0,8)}))delete mkF[id],ok(null)})},   // N10d2b2: Sabotage-Folgen im Marktkern (Angebot weniger auf Zeit, Vorrat weg)
  anfix:function(L,W,P){if(!N15A||tot||!((L&&L.length)||(P&&P.length)))return false;return !!zumMarkt({art:'anfix',l:(L||[]).slice(0,4*64),waren:W,kip:P&&P.length?P.slice(0,4*64):undefined})},   // N16d: P gekippte Banne   // N15e4a: Stammkunden der Apotheke an den Marktkern
  einkaufPreise:function(Z,W){return new Promise(function(ok){if(!N15A||tot||!Z||!Z.length)return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);if(!zumMarkt({art:'einkauf',id:id,zellen:Z.slice(0,16),waren:W}))delete mkF[id],ok(null)})},   // N12b2a: Preise und Vorrat der nächsten Orte für den Verwalter
  hebel:function(m){return new Promise(function(ok){if(!N15A||tot||!m||typeof m.op!=='string')return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);var x=Object.assign({},m,{art:'hebel',id:id});if(!zumMarkt(x))delete mkF[id],ok(null)})},   // N16a: Wirtschaft manipulieren (Marktkern)
  hebel16c:function(m){return new Promise(function(ok){if(!N15A||tot||!m||typeof m.h!=='string')return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);var x=Object.assign({},m,{art:'hebel',id:id});delete x.op;if(!zumMarkt(x))delete mkF[id],ok(null)})},   // N16c2: Hebel aus hebel-n16c.js (Feld h, Antwort hebel)
  einkaufKauf:function(l){return !!(N15A&&!tot&&l&&l.length&&zumMarkt({art:'ekKauf',l:l}))},   // N12b2a: Kauf senkt den Vorrat des Orts
  ladung:function(L){return new Promise(function(ok){if(!N15A||tot||!L||!L.length)return ok(null);var id=++mkNr;mkF[id]=ok;mkTag(spTagM);if(!zumMarkt({art:'ladung',id:id,liste:L.slice(0,7*64)}))delete mkF[id],ok(null)})},   // N15b2a: Ladung echter Reisen
  messNeu:function(){M.maxRechenUs=0;M.maxScharfMs=0;M.maxGScharfMs=0;M.maxZeichenMs=0;M.maxFestMs=0;M.ortMaxMs=0;M.hausMs=0;M.listeMs=0;if(bk)bk.postMessage({art:'messNeu'})},frage:frage,zoom:zoom,plan:plan,feldBei:feldBei,natur:natur,beiBau:beiBau,beiGel:beiGel,karren:karren,personen:personen,besucher:besucher,besucherArena:besucherArena,festNeu:festNeu,besucherBlaetter:besucherBlaetter,besucherFehlt:function(){var L=besFehltL.slice();FPFEHLT.forEach(function(i){if(L.indexOf(i)<0)L.push(i)});return L.filter(function(i){return !BFIG.has(i)})},
  besucherWunsch:function(L){FPFEHLT=(L||[]).filter(function(i){return !BFIG.has(i)});if(FPFEHLT.length)M.besFpWunsch=(M.besFpWunsch||0)+1;var t=performance.now();if(FPFEHLT.length&&o.beiBesFehlt&&t-besMeldT>250){besMeldT=t;setTimeout(o.beiBesFehlt,0)}},      // AR2c2: First Person bestellt nach,besucherHat:function(i){return BFIG.has(i)},
  besucherNahFehlt:function(){return besNahFehltL.length?{stufe:besNahStufe,typen:besNahFehltL.slice()}:null},besucherNahBlaetter:besucherNahBlaetter,      // Z4b
  lastMaler:function(fn){LASTMAL=fn||null;plan()},      // N12e0b
  buehne:function(f){BUEHNE=f||null;plan();return !!BUEHNE},      // N12i2b
  nahverkehr:function(f){if(/[?&]lw2b=0/.test(location.search))f=null;NAHV=f||null;plan();return !!NAHV},      // LW2b
  stadtleben:function(f){SLEB=f||null;if(SLEB)SLON.splice(0).forEach(function(d){SLEB.ortNeu(d)});plan();return !!SLEB},      // LW6
  suchtrupp:function(){return SUK},      // TF5
  nachtweg:function(){return NWEG},      // NA9
  tierschau:function(f){if(/[?&]n12k3c=0/.test(location.search))f=null;TSCH=f||null;plan();return !!TSCH},      // N12k3c2
  rennhundBild:function(id){return RENNH&&RENNH.blatt?RENNH.blatt(id):null},      // N12k2c2: Blatt eines Rennhunds (Farbnummern) für First Person
  tiersperre:tiersperre,meuteOrte:function(tk){var L=[];MEUTE.forEach(function(m){var q=meLage(m.t,tk);m.h.forEach(function(e){var o=meOrt(m.t,q,e.i,((e.i%3)-1)*.7,(Math.floor(e.i/3)-.5)*.7);L.push([o[0],o[1]])})});return L},      // NK14b1
  wildBlatt:function(art,L){wildBlatt(art,L);return !!WBL[art]},wildArten:function(){return WART.slice()},      // L3b3
  wildBlattBild:function(art){return WBL[art]||null},      // T4: abgelegtes Blatt lesen (Tests, Abnahmebild)
  rennhunde:function(f){if(/[?&]n12k2c=0/.test(location.search))f=null;RENNH=f||null;plan();return !!RENNH},      // N12k2c1
  faust:function(f){if(/[?&]n14b2=0/.test(location.search))f=null;FAUST=f||null;plan();return !!FAUST},      // N14b2
  tun:(window.AT3KARTE.tun=function(art,id){var e=null,i;if(art==='person')e=PER.get(id);else if(art==='besucher')e=BESU.get(id);else{for(i=0;i<VKL.length;i++)if(VKL[i].platz===id){e=VKL[i];break}
   if(!e)return null;var g=((e.m>>>27)&15)-1;if(e.platz<0)g=-1;return{gm:0,pz:0,tat:0,ga:g<0&&e.m&4?9:g,sold:!!(e.m&4),geht:vkTempo>0&&!!(e.vx||e.vy)&&(performance.now()-vkT)*.02*vkTempo<e.rest}}
   return e?{gm:e.gm|0,pz:e.pz|0,ga:e.ga==null?-1:e.ga,tat:e.tat|0,st:e.st,geht:e.px!==e.px0||e.py!==e.py0}:null}),      // BW6: was die angetippte Figur gerade tut (gerede.js „Doing now“), nur lesen
  punktBei:function(cx,cy){if(glob||cam.lod>=STUFEN)return null;var r=cv.getBoundingClientRect(),f=cv.width/(r.width||1),Z=zf(),PX=(cam.x-cam.y)*32+((cx-r.left)*f-cv.width/2)*Z,PY0=(cam.x+cam.y)*16+((cy-r.top)*f-cv.height/2)*Z,h=cam.z,p,i;      // N12k5c: Punkt der Welt (Felder, Kommazahl) unter dem Finger, mit Höhe (Grab antippen)
   for(i=0;i<2;i++){var PY=PY0+(h-cam.z)*8;p=[(PX/32+PY/16)/2,(PY/16-PX/32)/2];var hb=hoeheBei(umX(Math.floor(p[0])),Math.floor(p[1]));if(hb==null)break;h=hb}return{x:umX(p[0]),y:p[1]}},
  wer:function(cx,cy){if(WZ_AKTIV()||glob||cam.lod>=STUFEN)return null;var p=personBei(cx,cy);if(p)return{art:'p',k:p};var b=besucherBei(cx,cy);if(b){var e=BESU.get(b.id);b.sitzt=!!(e&&e.sitzt);return{art:'b',k:b}}return null},      // N14b2: wer liegt unter dem Finger
  festRaster:function(an){FR_AUS=!an;FRAS=null;plan();return!FR_AUS},      // N12e0c: Raster der festen Bilder an/aus (Messung)
  besucherNahTest:function(s){var L=[];BN[s===4?4:2].forEach(function(v,typ){L.push({typ:typ,c:v.c})});return L},
  besucherBild:function(t){var F=BFIG.get(t);return F?{w:F.w,h:F.h,p64:F.p64,vh:F.vh,fw:FK.w,fh:FK.h,ax:FK.ax,ay:FK.ay,vhN:FK.vhN||0,gehen:FK.gehen|0,stehen:FK.stehen|0,umschauen:FK.umschauen,ausruhen:FK.ausruhen}:null},      // BW7: Pausenspalten (BW1) auch für First Person
       // AR2c1: für First Person (AR2c2)
  besucherListe:function(){var L=[];BESU.forEach(function(e,id){L.push({id:id,st:e.st,typ:e.typ,sitz:e.sitz,pr:e.pr,sp:e.sp,sx:e.sx,sy:e.sy,sitzt:!!e.sitzt,bild:BFIG.has(e.typ)})});return L},figurBlaetter:figurBlaetter,figurVergessen:figurVergessen,figurTest:function(){var L=[];FIG.forEach(function(f){L.push(f.c)});if(FLAST)L.push(FLAST.c);return L},figurHat:function(id,gv){var f=FIG.get(id);GV[id]=gv;return !!f&&(gv==null||f.gv===gv)},nahStufe:nahStufe,nahLastFehlt:function(st){return st===4?!FN4LAST:!FNLAST},nah4Test:function(){var L=[];FN4.forEach(function(f){L.push(f.c)});if(FN4LAST)L.push(FN4LAST.c);return L},nahHat:function(id,gv){var f=(nahStufe()===4?FN4:FN).get(id);return !!f&&(gv==null||f.gv===gv)},nahSichtbar:function(){var L=[];PER.forEach(function(e,id){if(e.sx!=null&&e.sx>-1e8)L.push(id)});return L},nahTest:function(){var L=[];FN.forEach(function(f){L.push(f.c)});if(FNLAST)L.push(FNLAST.c);return L},tiere:tiere,wild:wild,wildListe:function(){return WILD.map(function(e){var B=e.sx>-1e8?wildBild(e):null;return{id:e.id,art:WART[e.art],x:e.x,y:e.y,hp:e.hp,leit:e.leit,sx:e.sx,sy:e.sy,ersatz:B?!!B.ersatz:null}})},bewegte:bewegte,tierwelt:function(){return TWELT},fest:festSetzen,
  geist:function(d){geistSetzen(d)},geistInfo:function(){return geist?{wege:geist.wege.length/3,bauten:geist.bauten.map(function(e){return e.art}),ok:geist.ok,hand:geist.hand,sicht:M.geistSicht|0,bilder:M.geistBilder|0}:null},      // N12fa
  nkStand:function(){return NKW?{plaetze:nkG.map(function(m){return[m.key,m.x,m.y,m.w,m.h]}),halte:Array.from(nkR),bau:nkBau.size,bytes:bytes}:null},      // NK2b: Prüfung
  gk:function(){return GA},gkWelt:function(){return GKE&&{seed:GKE.seed,welt:GKE.welt,ludus:LUDQ,erde:GA&&GA.k&&GA.k.erde||null}},ludus:function(d){LUDQ=d&&d.x!=null?d:null;if(GA)GA.ludus(LUDQ);if(!LUDQ){LUD=null;LUDS=''}ludusSenden()},ludusPlatz:function(){return LUD},ludusBei:ludusBei,   // LB6
  festListe:function(){return FEST.map(function(e){return{art:e.art,x:e.x,y:e.y,r:e.r,anl:e.anl,sx:e.sx,sy:e.sy,bild:!!FBILD[e.art+':'+(e.r|0)]}})},
  meute:meute,meuteListe:function(){var tk=plTick(),L=[];MEUTE.forEach(function(m){var p=meLage(m.t,tk);m.h.forEach(function(e){L.push({id:e.d.id,name:e.d.name,q:m.t.q,zu:m.t.zu,x:p[0],y:p[1],geht:p[2],sx:e.sx,sy:e.sy})})});return L},      // N10c2b1
  tiereListe:function(){var t=performance.now(),L=[];TIER.forEach(function(e,id){var p=tierLage(e,t);L.push({id:id,x:p[0],y:p[1],dir:e.dir,zust:e.zust,bild:!!TBILD,sx:e.sx,sy:e.sy})});return L},
  personenListe:function(){var t=performance.now(),L=[];PER.forEach(function(e,id){var p=perLage(e,t);L.push({id:id,x:p[0],y:p[1],dir:e.dir,zust:e.zust,auf:e.auf,darf:e.darf,grund:e.grund,last:e.last,f0:e.f0,f1:e.f1,fa:e.fa,fb:e.fb,bild:!!PBILD,sx:e.sx,sy:e.sy,verdeckt:!!e.verdeckt})});return L},
  karrenListe:function(){var t=performance.now(),L=[];KAR.forEach(function(e,id){var p=karLage(e,t);L.push({id:id,x:p[0],y:p[1],dir:e.dir,zust:e.zust,grund:e.grund,warte:e.warte||0,bild:!!KBILD,sx:e.sx,sy:e.sy,verdeckt:!!e.verdeckt})});return L},
  stauZeichen:function(){return !!STAU},
  // G6c2: Feld an einer Weltlage abfragen (wie Antippen, ohne Bildschirm)
  feldAn:function(x,y){return new Promise(function(ok){if(!bk)return ok(null);var h=hoeheBei(umX(Math.floor(x)),Math.floor(y),true);if(h==null)h=cam.z;var id=++feldNr;feldOk[id]=ok;
   bk.postMessage({art:'feld',id:id,offen:OFFEN,px:(x-y)*32,py:(x+y)*16-h*8})})},
  // G5b: Bau-Werkzeug anschließen: {aktiv() → bool, zieht(R), fertig(R), weg(), form() → 'rechteck'|'linie'|'tipp' (G5c)}; Linie R = {r, x, y, n}; rahmen(R|null, ok, fx, fy) zeigt die Vorschau
  werkzeug:function(w){WZ=w},gelRahmen:function(R){wzGel=R||null;plan()},   // N11a2: Auswahl des Geländewerkzeugs (Form „gelaende“: WZ.gel({typ: griff|zeig|zug|los|weg, p, n}))
pfad:function(P){wzPfad=P||null;plan()},rahmen:function(R,ok,fx,fy){wzRahmen=R?{x:R.x,y:R.y,w:R.w,h:R.h,r:R.r,n:R.n,ok:ok,fx:fx,fy:fy}:null;plan()},
  dach:function(){return{offen:OFFEN.slice(),fest:Array.from(fest)}},dachUm:function(r){if(fest.has(r))fest.delete(r);else fest.add(r);plan()},raumBei:raumBei,
  kam:function(){return hatKam&&!wahl?[Math.floor(cam.x),Math.floor(cam.y),cam.lod]:null},
  kamera:function(){return{x:cam.x,y:cam.y,z:cam.z,lod:cam.lod,gesetzt:hatKam,globus:glob?{g:glob.g,lon:glob.lon,lat:glob.lat,n:globStufen(cv.width,cv.height).length}:null}},
  geh:function(x,y,lod){glob=null;cam.x=umX(x);cam.y=halteY(y);if(lod!=null){cam.lod=lod;if(NKW)cam.nah=false}hatKam=true;zFest=false;blickK=-1;blick();arSicht();plan()},
  schieben:schieben,ende:function(){ende(null)},stadtbild:function(){return SDK?SDK.zustand():null},stadtHaus:function(x,y){return SDK?SDK.haus(x,y):null},      // SD5b: Prüfung und Messung
  // G4d: Startplatz-Wahl in der Karte
  wahlStart:function(beiTipp,beiBereit){wahl={beiTipp:beiTipp,bereit:beiBereit||null};marke=null;hatKam=true;glob={g:99,lon:Math.PI,lat:.3};plan();melden()},
  wahlEnde:function(){wahl=null;marke=null;plan()},
  marke:function(x,y){marke=x==null?null:{x:x+.5,y:y+.5};plan()},
  einflussRand:function(d){ERAND=d&&(d.eigen||d.fremd)?{eigen:d.eigen||null,fremd:d.fremd||null}:null;plan()},einflussRandIst:function(){return ERAND},      // N17b
  hausMarke:function(h){nkFrei=h?1:0;hmarke=h&&h.w>0?{x:h.x,y:h.y,w:h.w,h:h.h}:null;if(SDK)SDK.marke(h&&h.k!=null?{k:h.k,id:h.id,q:h.q!=null?h.q:h.m,platz:h.platz,text:h.text}:null);plan()},
  hausText:function(L){if(SDK)SDK.text(L)},hausWo:function(h){return SDK?SDK.wo(h):{fehlt:true}},hausLage:function(){return SDK?SDK.lage():null},stadtTippe:function(X,Y,r){return SDK?SDK.tippe(X,Y,r):null},   // SD6
hausMarkeIst:function(){return hmarke},   // N9a2
  zeigeAuf:function(x,y){if(glob){glob.lon=modu(x/WX*ZP,ZP);glob.lat=Math.max(-1.35,Math.min(1.35,(.5-y/WY)*Math.PI))}else{cam.x=umX(x);cam.y=halteY(y);zFest=false;blick()}plan()}}}

// N7c2 (Thomas 28.11.2026): Spieltag an den Bildkern (nur beim Wechsel; der zählt die Epochen). Notausschalter ?n7c2=0: nichts gemeldet.
var spTag=0, spProbe=null, N7C2=!/[?&]n7c2=0/.test(location.search||'');
var N7C3=N7C2&&!/[?&]n7c3=0/.test(location.search||'');   // N7c3: Spieltag mit Bruchteil (Achtel) an den Bildkern
var N15A=!/[?&]n15a=0/.test(location.search||'');   // N15a: Notausschalter Markt je Ort
var N7F3=!/[?&]n7f3=0/.test(location.search||'');
var N15E2B=!/[?&]n15e2b=0/.test(location.search||'');   // N15e2b: Notausschalter Bann-Siegel auf den Marktschildern   // N7f3: Notausschalter Knopf „Markets“ und Marktschilder
window.AT3KARTE={starten:starten,STUFEN:STUFEN,MAXL:MAXL,SPEICHER:SPEICHER,WX:WX,WY:WY,POL:POL};
})();
