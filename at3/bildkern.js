// WAS DIE DATEI TUT: Bildkern von Arena Theory 3.0 (Schritt G4a). Ein eigener Hintergrundkern nur für die Kartenansicht: bekommt vom Hauptkern einmal das
// Erdraster (vom Weltkern), rechnet die Kartenstücke, die er zum Zeichnen braucht, selbst aus Seed und Erde (weltgen.js; reine Ansicht, gehört nicht zum Spielzustand,
// darum geht die Karte auch in der Pause), und macht daraus auf Anfrage Bodenbilder (bodenbild.js), die er als fertiges Bild zurückgibt (ImageBitmap; wo der Browser
// das im Hintergrund nicht kann, als Zahlenfeld). Hält höchstens die 7 × 7 Stücke um den Blick (Puffer werden wiederverwendet), nächste zuerst, eins nach dem anderen.
// Dazu: „welches Feld liegt unter dem Finger“ und der automatische Startplatz (erstes Dorf von der Weltmitte aus; nur noch für ?nosave und Tests).
// G4c: Startplatz-Wahl (startplatz.js): Erdbild, Regionsbild, trockenes Feld mit nächstem Ort, zufälliger Platz an Land; Antwort mit der Fragenummer.
// G4b: backt die Natur aus dem Startset (natur.js) mit ins Bodenbild und findet beim Antippen das vorderste Naturobjekt unter dem Finger.
// W1c Runde Welt: Das Fenster der Stücke läuft in x über die Naht (hole rechnet die Stückspalte um), in y endet es am Pol.
// N7h2: in der scharfen Fassung Flüsse und Straßen aus den Läufen des Kartenstücks (fernbild.js netzFein), Notausschalter ?n7h2=0.
// N7h3: scharfer Globus auf Wunsch der Karte („gscharf“): Kacheln der feinen Erdtextur in Zeitanteilen, gemerkt bis 8 MB, Globus in voller Auflösung.
// N7h1: scharfe Fernbilder auf Wunschliste der Karte („scharf“), ein Auftrag zugleich, je Durchlauf höchstens 6 ms, neue Liste bricht Überholtes ab.
// G4d: Fernbilder der Stufen ⅟16 bis ⅟4096 (fernbild.js, nur aus dem Erdraster, ohne Kartenstücke) und der Globus (Frage „globus“, aus dem Erdbild der Startplatz-Wahl).
// FP1: Frage „fp“: Ausschnitt der echten Welt für die First-Person-Ansicht (fpausschnitt.js). FP2a: mit Wänden, Türen, Toren und Gebäudeböden.
// G5b: Gebäude (baubild.js). Der Hauptkern reicht die geänderten Bau-Kartenstücke vom Weltkern weiter (Nachricht „bau“, dünn: nur wo gebaut ist) und die Bilder
// aus dem Startset („bauBilder“). Bodenbilder bekommen Boden, Wände und Dach mit; auf Gebautem und Gerodetem keine Natur (auch nicht in First Person).
// Anfrage „bild“ mit „offen“ (Räume ohne Dach, nur Stufe 1×). Antippen findet das vorderste Bauteil oder die Natur davor und meldet das Gebäudefeld.
// Kerne: läuft nur als Hintergrundkern (Worker), gestartet von weltkarte.js, nie auf dem Hauptkern (Regel 13). Kein Zufall, kein Tick, keine Wirkung aufs Spiel.
// N4c1: Reiche in Fernbildern und Globus (herrschaften.js; Tafel Reich je Erdzelle einmal je Welt, Nachricht „reiche“ schaltet um), Frage „reich“: Kette
// „Answers to“ an einem Weltfeld mit Ortsnamen der Sitze. N5b: dazu der nächste Ort (orte.js, erst beim ersten Antippen geladen; Notausschalter ?n5b=0).
// N5c: dazu die Umgebung des Orts und sein Ortspunkt für die Außenposten (aussenposten.js, erst beim ersten Antippen geladen; Notausschalter ?n5c=0).
// N5d: dazu die Straße unter dem Finger mit Rang, Bauweise, Haltepunkt und beiden Orten (strassen.js, Netz einmal je Welt beim ersten Antippen; Notausschalter ?n5d=0).
// N7a2a: Ortsflächen (ortsflaeche.js): Pläne der Orte im Fenster kommen vom Ortskern (ortskern.js, eigener Hintergrundkern über einen MessageChannel; ohne ihn
// eingebettet hier in den Pausen), das Gelände darunter wird eingeebnet, Bodenbilder zeigen das Ersatzbild (Planfelder, Klötze), keine Natur auf der Fläche;
// Park gewinnt (Kartenstück mit Gebautem bleibt, wie es ist); Startplatz-Wahl hält Abstand von Orten. Notausschalter ?n7a2=0.
// N7a2b1: echte Böden der Orte in 1× aus der Kartei (stadtbild.js elemente().boden, karteilader.js höchstens 4 MB, nur gebrauchte Bilder); Notausschalter ?n7a2b=0.
// N7a2b2: echte Häuser, Mauern, Dinge in 1× (ortsflaeche.js schritt/fertige, Gebäudebilder ≤ 2 MB, 4 Orte mit Liste, gebündelt alle 0,3 s); Notausschalter ?n7a2b2=0.
// N7a2c: Außenposten und Gehöfte wie kleine Orte (Postenlisten je Ort vom Ortskern, Hang 8 Felder, eigene Grenzen), Startplatz meidet auch Posten; Notausschalter ?n7a2c=0.
// N7a3a: Stufe ½ mit echten verkleinerten Böden, Häusern, Mauern, Dingen (ortsflaeche.js halb, höchstens 1 MB); Notausschalter ?n7a3=0.
// N7a3b: auch ¼ und ⅛ (¼ aus ½, ⅛ aus ¼, zusammen höchstens 0,5 MB); Notausschalter ?n7a3b=0.
// N7a3c1: Mini-Pläne der Orte für die Fernstufen ⅟16–⅟512 (ortsbild.js mini, vom Ortskern mit jeder Planantwort oder auf „mini“), höchstens MINI_GR (4 MB) gemerkt,
// fehlt einer, steht der Punkt und der Ort wird angefragt; Neues gebündelt (etwa alle 0,3 s) als „fernNeu“ mit den Ortsflächen. Notausschalter ?n7a3c1=0.
// N7a3c2: Frage „namen“: Ortsnamen im Ausschnitt nach Staffel, Zusatz in ⅟16–⅟32 (Notausschalter ?n7a3c2=0 in der Weltkarte: keine Frage).
// N7a2b3: Gebäudebilder in Abschnitten (stadtbild.js bauAuftrag, größter Schritt ≤ 8 ms gedrosselt), Messfeld in der Weltkarte mit ?mess=1; Notausschalter ?n7a2b3=0.
'use strict';
importScripts('bodenbild.js'+self.location.search,'weltgen.js'+self.location.search,'natur.js'+self.location.search,'startplatz.js'+self.location.search,'fernbild.js'+self.location.search,'baubild.js'+self.location.search,'bruebild.js'+self.location.search,'wegzeug.js'+self.location.search,'herrschaften.js'+self.location.search);
var HR=self.AT3HERRSCHAFT, REI=true, RE=null, EI=null, EIZ=null;   // N17a: EI = {s, hl, plaetze} Einflusskarte statt Reiche (einfluss.js erst beim ersten Einschalten)
var HR=self.AT3HERRSCHAFT, REI=true, RE=null;   // N4c1: Reiche in den Fernbildern (Knopf „Realms“), Tafeln einmal je Welt
var BAUB=self.AT3BAUBILD, BAU=new Map(), BBILD=null, BRB=self.AT3BRUBILD, BRU=new Map(), BRBILD=null, WZ=self.AT3WEGZEUG||null, WZB=null,   // N12c2b1: Kleinzeug am Weg (wegzeug.js)
      // N11b3a: Brücken (bruebild.js)
    SP=self.AT3STARTPLATZ, FB=self.AT3FERN, ON=null, PBUF=null, TEX=null, TEXD=null, UEB=null;
var OR=null, AP=null, SN=null, BB=self.AT3BB, G=self.AT3WG, NAT=self.AT3NATUR, NBILD=null, F=null, st=new Map(), lager=[], gen=-1, HALB=3, A=null, seed=0, kx=-1, ky=-1, laeuft=false;
var N7A2C=!/[?&]n7a2c=0/.test(self.location.search),PD=null,PDL=null,PPK=new Map();   // N7a2c: Posten an?, Daten und Postenpunkte je Ort für den Startplatz
// N15a: Marktkern (marktkern.js) eingebettet, nur wenn die Karte keinen eigenen Hintergrundkern dafür hat; Antworten gehen an die Karte
var MKE=null;function marktEin(m){if(!MKE){try{self.AT3_MARKTKERN_EINGEBETTET=true;self.AT3_MARKTKERN_ANTWORT=function(a){self.postMessage(a)};importScripts('marktkern.js'+self.location.search);MKE=self.AT3MARKTKERN;
 if(WB&&A)MKE.nachricht({art:'welt',gen:gen,seed:seed,ans:A})}catch(x){MKE=null;if(m&&m.id)self.postMessage({art:'markt',id:m.id,fehler:'markt'});return}}MKE.nachricht(m)}
var N7A2=!/[?&]n7a2=0/.test(self.location.search),OFL=null,OK=null,OKP=null,OKE=false,WB=null;   // N7a2a: Ortsflächen, Ortskern (Port), eingebettet?, Warteliste
var BMP=typeof createImageBitmap==='function'&&typeof ImageData!=='undefined', stUs=0, stN=0;
var ORDNUNG=(function(){var L=[];for(var y=-HALB;y<=HALB;y++)for(var x=-HALB;x<=HALB;x++)L.push([x,y,x*x+y*y]);L.sort(function(a,b){return a[2]-b[2]||a[1]-b[1]||a[0]-b[0]});return L})();
var SX=G.SEITE_X, SY=G.SEITE_Y;
function um(cx){cx%=SX;return cx<0?cx+SX:cx}                                    // W1c: Stückspalte über die Naht
function ab(a,b){var d=Math.abs(a-b);return d>SX-d?SX-d:d}
function hole(cx,cy){return st.get(um(cx)*8192+cy)||null}
function holeBru(cx,cy){return BRU.get(um(cx)*8192+cy)||null}
// N11b5a: dazu die Flussbrücken der Städte im Fenster (ortsflaeche.js bruStuecke), gleiches Format, gleiche Bilder (bruebild.js, Stein); Notausschalter ?n11b5=0
var N11B5=!/[?&]n11b5=0/.test(self.location.search);
function bruStadt(){return N11B5&&OFL&&OFL.bruAlle&&OFL.bruAlle()>0}
function holeBruAlle(cx,cy){var w=BRU.size?holeBru(cx,cy):null,c=N11B5&&OFL&&OFL.bruStuecke?OFL.bruStuecke(um(cx),cy):null;if(!c)return w;if(!w)return c;var r=new Int16Array(w.length+c.length);r.set(w);r.set(c,w.length);return r}
// N11b5b: Flussbrücken einer Stadt für die Figuren der Karte (Hauptkern, brueckefp.js kartei): je berührtes Kartenstück alle Stadtstücke dort, fl mit Bit 1024 (Stadt).
// Klein (nur die Stücke), einmal je neuem Plan mit „ortNeu“ (Feld sbru). Notausschalter ?n11b5=0 (keine Stadtbrücken) bzw. ?n11b5b=0 im Hauptkern.
function sbruVon(o){if(!N11B5||!o||!o.bru||!o.bru.length||!OFL.bruStuecke)return null;var K=new Set(),L=[];for(var t=0;t+4<o.bru.length;t+=5)K.add((o.bru[t]>>6)*8192+(o.bru[t+1]>>6));
 K.forEach(function(k){var a=OFL.bruStuecke((k/8192)|0,k%8192);if(a)for(var i=1;i<a.length;i+=4)a[i]|=1024;L.push([k,a])});return L}
function holeBau(cx,cy){return BAU.size?BAU.get(um(cx)*8192+cy)||null:null}
// N11a1 Geländemodus: geänderte Höhen und Biome je Kartenstück vom Weltkern (über die Karte), dünn; gelaendemodus.js erst mit der ersten Änderung geladen.
// Neu gerechnete Stücke bekommen sie vor dem Einebnen der Orte (Orte gewinnen), schon gerechnete werden an Ort und Stelle geändert.
var GEL=new Map();
function gelAuf(b,k){var a=GEL.size?GEL.get(k):null;if(a&&self.AT3GELM)self.AT3GELM.ausPack(a,b)}
function beiGel(d){if(!self.AT3GELM)importScripts('gelaendemodus.js'+self.location.search);
 if(d.leer){GEL.forEach(function(a,k){var b=st.get(k);if(b){st.delete(k);if(lager.length<8)lager.push(b)}});GEL.clear()}
 (d.stuecke||[]).forEach(function(e){var k=e[0],b=st.get(k);if(!e[1]){GEL.delete(k);return}GEL.set(k,e[1]);
  if(b){self.AT3GELM.ausPack(e[1],b);if(OFL)OFL.flachen(b,(k/8192)|0,k%8192);ludFlach(b,(k/8192)|0,k%8192);b._s=null;var q=BB.kunde(b);self.postMessage({art:'kunde',gen:gen,cx:(k/8192)|0,cy:k%8192,mm:q.mm,hg:q.hg,stUs:stUs/(stN||1)},[q.mm.buffer,q.hg.buffer])}});
 nahAlt((d.stuecke||[]).map(function(e){return e[0]}));weiter()}
function bauFrei(X,Y){return BAUB.frei(holeBau,X,Y)}
// N7a2a: Natur frei = nicht gebaut und nicht in einer Ortsfläche
function natFrei0(){var o=OFL&&OFL.orte.size;if(!o)return BAU.size?bauFrei:null;return BAU.size?function(X,Y){return OFL.frei(X,Y)&&bauFrei(X,Y)}:OFL.frei}
function natFrei(){var f=natFrei1(),a=typeof AR!=='undefined'&&AR;return!a?f:f?function(X,Y){return a.frei(X,Y)&&f(X,Y)}:a.frei}   // AP3a: auf Arena-Parks keine Natur
function natFrei1(){var f=natFrei0(),L=typeof LUD!=='undefined'&&LUD&&LUD.lage()?LUD:null;return!L?f:f?function(X,Y){return L.frei(X,Y)&&f(X,Y)}:L.frei}   // LB6: auf dem Ludus keine Natur (Antippen, First Person)
function bauHat(k){var a=BAU.get(k);if(!a)return false;for(var i=0;i<4096;i++)if(a[i])return true;return false}
function ofl(){if(!N7A2||OFL===false)return null;if(OFL)return OFL;try{if(!self.AT3ORTSSPERRE)importScripts('ortssperre.js'+self.location.search);importScripts('ortsflaeche.js'+self.location.search,'ortsbaustelle.js'+self.location.search,'orte.js'+self.location.search,'aussenposten.js'+self.location.search);
  OFL=self.AT3ORTSFLAECHE.neu(G,BB);OFL.postenAn(N7A2C);if(OFL.zeitGroesse)OFL.zeitGroesse(function(k){return EP&&GRT?GRT[k]:0});   // N7c2
  if(OFL.bauZeit&&TAGB!=null)OFL.bauZeit(TAGB);   // N7c3
  if(!OR&&OR!==false)OR=self.AT3ORTE.AUS?false:self.AT3ORTE;if(AP==null)AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN;if(!OR||!AP)OFL=false}catch(x){OFL=false}return OFL||null}
// Anfrage an den Ortskern (Port) oder eingebettet (ohne zweiten Hintergrundkern: hier planen, je Pause ein Ort)
function zumOrtskern(m){if(OKP){OKP.postMessage(m);return}if(!OK){try{self.AT3_ORTSKERN_EINGEBETTET=true;self.AT3_ORTSKERN_ANTWORT=vomOrtskern;importScripts('ortskern.js'+self.location.search);OK=self.AT3ORTSKERN;OKE=true;if(WB)OK.nachricht({art:'welt',gen:gen,seed:seed,buf:WB})}catch(x){OK=false}}
 if(OK)OK.nachricht(m)}
// SD5b: Städte im Fenster an die Karte (stadt/karte.js holt ihre Bilder), nur wenn sich die Liste oder die Epoche ändert. aus = Kartenstücke, in denen der Spieler gebaut hat
var SD=!/[?&]sd=0/.test(self.location.search),SDSIG='';
function stadtNah(L){if(!SD||!L)return;var sig=gen+':'+EP+':'+L.map(function(e){return e[0]}).sort().join(',');if(sig===SDSIG)return;SDSIG=sig;self.postMessage({art:'stadtNah',gen:gen,ep:EP,liste:L})}
function stadtAus(o){return o&&o.sd&&o.aus.size?Array.from(o.aus):null}
function ortsBedarf(){var O=ofl();if(!O||!A||kx<0)return;var b=O.bedarf(A,seed,OR,AP,kx,ky,HALB,bauHat);
 if(b.vergessen.length)zumOrtskern({art:'vergiss',liste:b.vergessen});b.neu.forEach(function(k){zumOrtskern({art:'plan',gen:gen,k:k,ep:EP})});stadtNah(b.nah);   // N7c2: Epoche der Spielzeit
 (b.neuP||[]).forEach(function(k){zumOrtskern({art:'posten',gen:gen,k:k})});   // N7a2c: Postenlisten der Orte im weiten Umkreis
 if(b.stuecke&&b.stuecke.length){echteBoeden();var S=[];b.stuecke.forEach(function(k){if(S.indexOf(k)<0)S.push(k)});eingeebnet(S);var ps=O.postenStand();
  self.postMessage({art:'ortNeu',gen:gen,stuecke:S,posten:ps.posten,postenListen:ps.orteMitListe,postenMs:ps.maxMs})}
 lebenMelden()}
// N8b (29.11.2026): Arbeiter der Außenposten. Je gehaltenem Posten einmal die Wege (postenleben.js wege), an die Karte nur, wenn sich die Menge ändert. ?n8b=0 aus.
var N8B=!/[?&]n8b=0/.test(self.location.search), LEB=new Map(), LEBSIG='', LEBST={n:0,ms:0,maxMs:0};
function lebenMelden(){if(!N8B||!OFL)return;var K=[];OFL.orte.forEach(function(o){if(o.posten&&!(o.aus&&o.aus.size))K.push(o.k)});K.sort(function(a,b){return a-b});
 var sig=gen+':'+K.join(',');if(sig===LEBSIG)return;LEBSIG=sig;
 if(!self.AT3POSTENLEBEN){try{importScripts('postenleben.js'+self.location.search)}catch(x){N8B=false;return}}var PL=self.AT3POSTENLEBEN;if(PL.AUS){N8B=false;return}
 var L=[],da=new Set(K);LEB.forEach(function(v,k){if(!da.has(k))LEB.delete(k)});
 K.forEach(function(k){if(!LEB.has(k)){var t=performance.now(),r=null;try{r=PL.wege(OFL.orte.get(k))}catch(x){r=null}var d=performance.now()-t;LEBST.n++;LEBST.ms=d;if(d>LEBST.maxMs)LEBST.maxMs=d;LEB.set(k,r)}
  var r2=LEB.get(k);if(r2)L.push(r2)});
 self.postMessage({art:'postenLeben',gen:gen,liste:L,ms:LEBST.maxMs,n:LEBST.n})}
// Betroffene, schon gerechnete Stücke einebnen und dem Hauptkern die neue Kurzauskunft schicken (Orte und Posten)
function eingeebnet(L){nahAlt(L);L.forEach(function(k){var b=st.get(k);if(!b)return;var fO=OFL.flachen(b,(k/8192)|0,k%8192),fA=ludFlach(b,(k/8192)|0,k%8192);if(fO||fA){b._s=null;var q=BB.kunde(b);self.postMessage({art:'kunde',gen:gen,cx:(k/8192)|0,cy:k%8192,mm:q.mm,hg:q.hg,stUs:stUs/(stN||1)},[q.mm.buffer,q.hg.buffer])}})}   // AP3a: Ludus und Arenen nach den Orten
// Plan eines Orts ist da: aufnehmen, betroffene Stücke einebnen, Kurzauskunft neu, Hauptkern markiert die Bilder als alt
var ORTMS=[];
// N7a2b1: echte Böden der Orte in 1× (Thomas 24.11.2026): stadtbild.js samt Teilen erst beim ersten Ort laden (eingebettet sind sie vom Ortskern schon da),
// Kartei-Bilder nur, wenn ein Bodenbild sie braucht (karteilader.js, höchstens 4 MB); fertig geladen → „ortNeu“ für die wartenden Orte. Notausschalter ?n7a2b=0.
var N7A2B=!/[?&]n7a2b=0/.test(self.location.search),N7A2B2=!/[?&]n7a2b2=0/.test(self.location.search),N7A2B3=!/[?&]n7a2b3=0/.test(self.location.search),N7A3=!/[?&]n7a3=0/.test(self.location.search),N7A3B=!/[?&]n7a3b=0/.test(self.location.search),N7A5A3D=!/[?&]n7a5a3d=0/.test(self.location.search),KL=null,KLL=false,KLN=false;
// SB24 (07.12.2026): kleine Liste der vorhandenen Baukastenteile (kartei/bk-liste.json, rund 27 KB, gepackt 1–2 KB) einmal je Bildkern; fehlende bk-Teile ruft der Kartei-Lader nie ab. Notausschalter ?sb24=0.
var SB24=!/[?&]sb24=0/.test(self.location.search),BKL=null;function bkListe(){if(!SB24)return null;if(!BKL)BKL=fetch('kartei/bk-liste.json'+self.location.search).then(function(r){return r.ok?r.json():null}).then(function(j){return self.AT3KARTEILADER.liste(j)},function(){return null});return BKL}
function echteBoeden(){if(!N7A2B||KL===false||!OFL)return;if(KL)return;var Q=self.location.search;
 try{if(!self.AT3_STADTBILD)importScripts('at3-64.js'+Q,'baubild.js'+Q,'baukasten.js'+Q,'stadtliste.js'+Q,'landwirtschaft.js'+Q,'begehbar.js'+Q,'stadtbild.js'+Q);
  if(!self.AT3KARTEILADER)importScripts('karteilader.js'+Q);
  KL=self.AT3KARTEILADER.neu(function(id){return fetch('kartei/obj/'+encodeURIComponent(id)+'.json'+Q).then(function(r){return r.ok?r.json():null})},0,{liste:bkListe()});OFL.bilder(self.AT3_STADTBILD,KL,{haeuser:N7A2B2,abschnitte:N7A2B3,halb:N7A3,viertel:N7A3B,viertelSpeicher:N7A5A3D?0:524288})}   // N7a5a3d: 0 = Standard 6 MB, ?n7a5a3d=0 = 0,5 MB wie vorher
 catch(x){KL=false}}
function nachladen(){if(!KL||!KL.wuensche())return;if(KLL){KLN=true;return}KLL=true;var g=gen;
 KL.laden().then(function(){KLL=false;if(g===gen&&OFL){var L=OFL.wartende(),k=KL.stand();if(L.length)self.postMessage({art:'ortNeu',gen:gen,stuecke:L,kartei:k.anzahl,karteiB:k.bytes,eMs:OFL.elementeMs()})}
  if(KLN){KLN=false;nachladen()}})}
// N7a2b2: Elementlisten und Gebäudebilder in Zeitanteilen (4 ms, dazwischen kommen Bildanfragen dran); Fertiges gebündelt etwa alle 0,3 s als „ortNeu“ (Thomas 24.11.2026)
var HAUSL=false,HAUSF=0,BUENDEL=300;
function haeuser(){HAUSL=false;if(!OFL||!OFL.schritt)return;var mehr=OFL.schritt(4),t=performance.now();nachladen();
 if(OFL.fertigeZahl()&&t-HAUSF>=BUENDEL){HAUSF=t;var L=OFL.fertige(),h=OFL.haeuser(),h2=OFL.halbStand(),h4=OFL.viertelStand();self.postMessage({art:'ortNeu',gen:gen,stuecke:L,haeuser:h.bilder,hausB:h.bytes,hausMs:h.maxMs,listeMs:h.listeMaxMs,hausPausen:h.pausen,listen:h.listen,halbN:h2.bilder,halbB:h2.bytes,halbMs:h2.maxMs,fernN:h4.bilder,fernB:h4.bytes,fernMs:h4.maxMs})}
 if(mehr||OFL.fertigeZahl()){HAUSL=true;setTimeout(haeuser,mehr?0:Math.max(0,BUENDEL-(t-HAUSF)))}}
function haeuserAn(){if(!HAUSL&&OFL&&OFL.arbeitOffen&&(OFL.arbeitOffen()||OFL.fertigeZahl())){HAUSL=true;setTimeout(haeuser,0)}}
// N7a3c1 (Thomas 25.11.2026): Mini-Pläne gemerkt (älteste fallen heraus), Anfrage je Ort nur einmal, Farbtafel je Palette (Böden wie das Ersatzbild in ⅛)
var N7A3C1=!/[?&]n7a3c1=0/.test(self.location.search),MINI_GR=4194304,MINI=new Map(),MINIB=0,MINIF=new Set(),MININ=[],MINIT=0,MINILUT=null,MINIST={n:0,ms:0,maxMs:0,raus:0};
function miniLut(){if(MINILUT&&MINILUT.F===F)return MINILUT;var O=self.AT3ORTSFLAECHE;if(!O||!F)return null;var t=new Uint8Array(256);
 for(var v=0;v<64;v++)t[v]=v;for(var c=0;c<O.CODES.length;c++)t[128+c]=naechste(F.pal,O.FARBE_RGB[c]);t.F=F;return MINILUT=t}
function naechste(p,c){var b=0,bd=1e9;for(var i=0;i<64;i++){var v=p[i],dr=(v&255)-c[0],dg=((v>>8)&255)-c[1],db=((v>>16)&255)-c[2],d=dr*dr*3+dg*dg*6+db*db;if(d<bd){bd=d;b=i}}return b}
function miniHole(k){var e=MINI.get(k);if(e){MINI.delete(k);MINI.set(k,e);return e}if(!MINIF.has(k)){MINIF.add(k);zumOrtskern({art:'mini',gen:gen,k:k,ep:EP})}return null}
function miniDa(k,o){if(!o||!o.m||!o.W)return;MINIF.delete(k);var e=MINI.get(k);if(e){MINIB-=e.m.length;MINI.delete(k)}
 MINI.set(k,{x0:o.x0,y0:o.y0,W:o.W,m:o.m,sig:o.sig||null});zeitVomOrtskern(k,o);MINIB+=o.m.length;while(MINIB>MINI_GR&&MINI.size>1){var k0=MINI.keys().next().value,e0=MINI.get(k0);MINIB-=e0.m.length;MINI.delete(k0);MINIST.raus++}
 if(o.ms!=null){MINIST.n++;MINIST.ms=o.ms;if(o.ms>MINIST.maxMs)MINIST.maxMs=o.ms}
 if(e)return;MININ.push([o.x0,o.y0,o.W]);if(!MINIT)MINIT=setTimeout(miniMelden,BUENDEL)}
function miniMelden(){MINIT=0;if(!MININ.length)return;var L=MININ;MININ=[];self.postMessage({art:'fernNeu',gen:gen,flaechen:L,minis:MINI.size,miniB:MINIB,miniMs:MINIST.maxMs,miniRaus:MINIST.raus})}
// N7b1 (26.11.2026): Ortssymbole nach Größe in den Fernstufen und auf dem Globus. orte.js (Größe G2–G7) wird beim ersten Fernbild geladen; ohne orte.js oder
// mit ?n7b1=0 bleiben die Quadrate wie vorher. Größen einmal je Welt in einer Tafel (4.450 Orte ≈ 4 KB), Globus-Liste einmal je Welt.
var N7B1=!/[?&]n7b1=0/.test(self.location.search), GRT=null, GORTE=null;
FB.n7h2An(!/[?&]n7h2=0/.test(self.location.search));   // N7h2: Flüsse und Straßen der scharfen Fassung wie in der Kartenansicht; ?n7h2=0 = Netz wie im groben Bild
function groeAn(){if(!N7B1||!A){FB.groesseAn(null);return false}
 if(!OR&&OR!==false){try{importScripts('orte.js'+self.location.search);OR=self.AT3ORTE.AUS?false:self.AT3ORTE}catch(x){OR=false}}
 if(!OR){FB.groesseAn(null);return false}
 if(!GRT){var O=A.orte,n=Math.min(O.length,A.kopf?A.kopf[0]:O.length);GRT=new Uint8Array(O.length);for(var k=0;k<n;k++)GRT[k]=OR.groesse(seed,A,k);GR0=GRT.slice();EWT=new Uint16Array(O.length);if(EP)zeitTafel()}
 FB.groesseAn(function(k){return GRT[k]||2});return true}
function globusOrte(){if(GORTE)return GORTE;if(!groeAn())return null;return GORTE=FB.globusOrte(G,A,seed,function(k){return GRT[k]||2})}
// N7b2 (27.11.2026): Stadtkarte beim Antippen. stadtInfo(k) = Rohdaten des Orts (orte.js roh) mit Nummer, Zellart (1 Dorf, 2 Stadt, 3 Hafendorf, 4 Hafenstadt),
// Ortspunkt und der Kette „Answers to“ seiner Herrschaft (herrschaften.js); stadtSuche(d) = Ort unter dem Finger in den Fernstufen und auf dem Globus:
// alle Orte einmal durchgehen (rund 4.450, unter 2 ms), Abstand in Bildpunkten wie gemalt (Raute bzw. Kugel), Treffer bis d.T Bildpunkte, in den Stufen mit
// Mini-Plan (⅟16–⅟512) auch innerhalb der halben Ortsbreite. Nur beim Antippen, nichts je Bild. Notausschalter ?n7b2=0.
var N7B2=!/[?&]n7b2=0/.test(self.location.search);
var N7B3=!/[?&]n7b3=0/.test(self.location.search),FPL=null;   // N7b3: Stadt als Kulisse in First Person; FPL = Lage des letzten Ausschnitts (Pläne, die später kommen, holen ihn neu)
function onLaden(){if(!ON){try{importScripts('ortsnamen.js'+self.location.search);ON=self.AT3ORTSNAMEN}catch(x){ON=null}}return ON}
function orLaden(){if(!OR&&OR!==false){try{importScripts('orte.js'+self.location.search);OR=self.AT3ORTE.AUS?false:self.AT3ORTE}catch(x){OR=false}}return OR||null}
// N9a2: Wohnhäuser im Stadtplan (wohnort.js, erst beim ersten Antippen in einem Ort geladen; Notausschalter ?n9a2=0)
// N7e3: Hafenfeld unter dem Finger (Planfeld Kai/Mole q, Steg y oder ein Hafenbau Harbour, Shipyard, Sea Fishery) → Umschlag des Orts aus dem Plan
// (P.kueste.umschlag, ortsbild.js umschlag). Kosten: ein Feld, die Bauten nur bei einem Treffer auf Land. Notausschalter ?n7e3=0.
var N7E3=!/[?&]n7e3=0/.test(self.location.search),HAFEN_ID={harbour:1,shipyard:1,'sea-fishery':1};
function hafenBei(o,X,Y){var P=o&&o.P,U=P&&P.kueste&&P.kueste.umschlag;if(!U)return null;var W=o.W,i=X-o.x0,j=Y-o.y0;if(i<0)i+=BB.WX;else if(i>=BB.WX)i-=BB.WX;
 if(i<0||j<0||i>=W||j>=W)return null;var c=P.zellen.charAt(j*W+i),was=c==='q'?'kai':c==='y'?'steg':null;
 if(!was)for(var b=0;b<P.bauten.length;b++){var e=P.bauten[b];if(HAFEN_ID[e.id]&&i>=e.i&&i<e.i+e.w&&j>=e.j&&j<e.j+e.h){was=e.id;break}}
 return was?{was:was,see:U.see,werke:U.werke,u:U.u,stufe:U.stufe,molen:P.kueste.molen|0,stege:P.kueste.stege|0,anleger:P.kueste.anleger|0}:null}
var HK;function hkL(){if(HK===undefined){try{importScripts('herkunft.js'+self.location.search);HK=self.AT3HERKUNFT&&!self.AT3HERKUNFT.AUS?self.AT3HERKUNFT:null}catch(x){HK=null}}return HK}   // N9c2
var WO;function woL(){if(WO===undefined){try{importScripts('wohnort.js'+self.location.search);WO=self.AT3WOHNORT&&!self.AT3WOHNORT.AUS?self.AT3WOHNORT:null}catch(x){WO=null}}return WO}
function stadtInfo(k){if(!orLaden()||!A||!A.orte||k==null||k<0||k>=A.orte.length)return null;onLaden();var c=A.orte[k],z=c&0xffffff,r=OR.roh(seed,A,k,ON),pp=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),u=A.hs&&A.hs.ort?A.hs.ort[k]:0;
 r.k=k;r.art=A.ort?A.ort[z]&15:0;r.punkt=[pp[0],pp[1]];r.kette=u&&HR?HR.info(A.hs,A.vk,A.orte,u-1,seed,ON):null;
 if(AP==null){try{importScripts('aussenposten.js'+self.location.search);AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN}catch(x){AP=false}}
 if(AP){r.umg=AP.umgebung(seed,A,k);r.fremd=AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,OR):null}return zeitRoh(k,r)}
function stadtSuche(d){if(!N7B2||!groeAn())return null;var O=A.orte,n=Math.min(O.length,A.kopf?A.kopf[0]:O.length),best=-1,bd=1e18,T2=d.T*d.T,glob=d.glob,k;
 if(!glob&&AP==null){try{importScripts('aussenposten.js'+self.location.search);AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN}catch(x){AP=false}}
 var cl=glob?Math.cos(glob.lat):0,sl=glob?Math.sin(glob.lat):0,WF=G.WF,HF=G.GH*G.ZF;
 for(k=0;k<n;k++){var g=GRT[k]||2;if(glob&&g<6)continue;var z=O[k]&0xffffff,pp=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),q;
  if(glob){var la=(.5-(pp[1]+.5)/HF)*Math.PI,cp=Math.cos(la),dl=(pp[0]+.5)/WF*2*Math.PI-glob.lon,gx=cp*Math.sin(dl),gy=cl*Math.sin(la)-sl*cp*Math.cos(dl),gz=sl*Math.sin(la)+cl*cp*Math.cos(dl);
   if(gz<.3)continue;var ax=(gx-d.x)*glob.R,ay=(gy-d.y)*glob.R;q=ax*ax+ay*ay;if(q>T2)continue}
  else{var ex=pp[0]-d.x,ey=pp[1]-d.y;if(ex>WF/2)ex-=WF;else if(ex<-WF/2)ex+=WF;var sx=(ex-ey)*32/d.Z,sy=(ex+ey)*16/d.Z;q=sx*sx+sy*sy;
   if(q>T2){if(!d.mini||!AP||!AP.halb)continue;var hb=AP.halb(g);if(Math.abs(ex)>hb||Math.abs(ey)>hb)continue;q=T2+(ex*ex+ey*ey)}}
  if(q<bd){bd=q;best=k}}
 return best<0?null:stadtInfo(best)}
function miniAn(){if(!N7A3C1||!A||!ofl()){FB.miniAn(null);return}var lut=miniLut();FB.miniAn(lut?{hole:miniHole,lut:lut}:null)}
// N7a3c2 (Thomas 25.11.2026): Ortsnamen für die Fernstufen. Frage „namen“ mit Ausschnitt (Weltfelder) und Stufe: alle Orte in den Erdzellen des Ausschnitts, die in
// dieser Stufe einen Namen tragen (Staffel NAMEN_G: ⅟16 Weiler, bis ⅟32 Dörfer, bis ⅟128 Städte/Marktflecken, bis ⅟2048 Haupt-/Großstädte, Thomas 25.11.2026), in ⅟16–⅟32 mit Zusatz
// (orte.js bilanz, Text aus sprache/en.json). Kosten nur nach Zellen im Bild; je Ort gemerkt (höchstens NAMEN_MAX), Daten beim ersten Mal geladen.
var NAMEN_G=[0,0,0,0,2,3,4,4,6,6,6,6],NAMEN_MAX=8192,NAMK=new Map(),NTX=null,NTXL=null;
function namenTexte(){if(NTXL)return NTXL;NTXL=fetch('sprache/en.json'+self.location.search).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){NTX=j.texte||j;return NTX},function(){NTX=false;return null});return NTXL}
function namen(d,m,t){var lod=d.lod|0,gmin=NAMEN_G[lod];m.namen=[];if(!gmin||!A.ort){m.us=(performance.now()-t)*1000;self.postMessage(m);return}
 if(!ON){try{importScripts('ortsnamen.js'+self.location.search);ON=self.AT3ORTSNAMEN}catch(x){ON=null}}
 if(!OR&&OR!==false){try{importScripts('orte.js'+self.location.search);OR=self.AT3ORTE.AUS?false:self.AT3ORTE}catch(x){OR=false}}
 if(AP==null){try{importScripts('aussenposten.js'+self.location.search);AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN}catch(x){AP=false}}
 if(!ON||!OR){m.us=(performance.now()-t)*1000;self.postMessage(m);return}
 var zus=!!d.zus;if(zus&&(PD==null||NTX==null)){Promise.all([PD==null?postenDaten():0,NTX==null?namenTexte():0]).then(function(){if(d.gen!==gen||!A){m.fehlt=true;self.postMessage(m);return}namen(d,m,performance.now())});return}
 var ZF=G.ZF,za=Math.floor(d.x0/ZF),ze=Math.floor(d.x1/ZF),ya=Math.max(0,Math.floor(d.y0/ZF)),ye=Math.min(G.GH-1,Math.floor(d.y1/ZF)),x,y;if(ze-za>=G.GW)ze=za+G.GW-1;
 for(y=ya;y<=ye;y++)for(x=za;x<=ze;x++){var X=((x%G.GW)+G.GW)%G.GW,z=y*G.GW+X;if(!(A.ort[z]&15))continue;var k=OR.ortNr(A,z);if(k==null)continue;
  var e=NAMK.get(k);if(!e){var g=gzT(k);if(g<gmin)continue;var r=zeitRoh(k,OR.roh(seed,A,k,ON)),pp=G.ortPunkt(seed,A,X,y);   // N7c2: Größe zur Spielzeit
   e={k:k,x:pp[0],y:pp[1],g:r.g,h:AP&&AP.HALB?(AP.HALB[r.g]||AP.HALB[7]):24,name:r.name,r:r};NAMK.set(k,e);if(NAMK.size>NAMEN_MAX)NAMK.delete(NAMK.keys().next().value)}
  if(e.g<gmin)continue;
  if(zus&&e.zus===undefined){e.zus=null;try{var b=PD?OR.bilanz(seed,e.r,PD,e.r.einwZ):null;if(b&&b.zusatz&&NTX){var tx=NTX['ort.zusatz.'+b.zusatz.gruppe+'.'+b.zusatz.n];if(tx)e.zus=tx}}catch(q){}}
  m.namen.push([e.k,e.x,e.y,e.g,e.h,e.name,zus?e.zus:undefined])}
 m.us=(performance.now()-t)*1000;self.postMessage(m)}
// ── N7c2 (Thomas 28.11.2026): Orte zeigen ihre Größe zur Spielzeit (ortswachstum.js). Der Hauptkern meldet den Spieltag („spieltag“, einmal je Tag), hier zählt
// nur die Epoche EP (alle 10 Spieltage). Größentafel GRT (Symbole, Globus, Suche, Namen) zur Spielzeit, Grundtafel GR0; Platz für die nächste Größe je Ort (GPL,
// Posten ohne Wasser, sobald der Ortskern einen Plan geschickt hat dessen Wert mit Wasser). Beim Epochenwechsel: Tafel in Zeitanteilen (je ZT_MS) neu, danach nur
// die Orte, deren Stand wechselt: Fernbilder dort neu („fernNeu“ alle Stufen), Mini-Plan neu, Namen neu; gehaltene Ortspläne fragen den Ortskern (pruef, gleich →
// nichts). Straßen, Posten und Sitze bleiben bei der Grundgröße. Notausschalter ?n7c2=0 (auch ?n7c=0): alles wie vorher.
var N7C2=!/[?&]n7c2=0/.test(self.location.search), WAG=null, EP=0, GR0=null, EWT=null, GPL=null, ZT=null, ZT_MS=6, ZST={wechsel:0,orte:0,ms:0,maxMs:0,stand:0};
function waLaden(){if(WAG===null){try{if(!self.AT3WACHSTUM)importScripts('ortswachstum.js'+self.location.search);WAG=self.AT3WACHSTUM&&!self.AT3WACHSTUM.AUS?self.AT3WACHSTUM:false}catch(x){WAG=false}}return WAG||null}
function apLaden(){if(AP==null){try{importScripts('aussenposten.js'+self.location.search);AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN}catch(x){AP=false}}return AP||null}
// Platz je Ort (g0 oder g0 + 1); ohne Daten null (dann wächst er hier nicht über die Grundgröße)
function gpl(k){if(!GPL)GPL=new Uint8Array(A.orte.length);var v=GPL[k];if(v)return v-1;if(!PD||!apLaden()||!orLaden())return null;onLaden();
 try{var z=A.orte[k]&0xffffff,r=OR.roh(seed,A,k,ON),b=OR.bilanz(seed,r,PD),P0=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),F2=AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,OR):null;
  v=WAG.platz(AP,r.g,AP.posten(seed,b,AP.umgebung(seed,A,k),PD,P0,F2),P0,F2)}catch(x){v=OR.groesse(seed,A,k)}GPL[k]=v+1;return v}
// Stand zur Spielzeit, null = Grundstand
function zst(k){if(!N7C2||!EP||!A||!waLaden()||!orLaden())return null;var g=gpl(k);if(g==null)return null;var o=WAG.ort(OR,seed,A,k,g),s=WAG.stand(seed,o,EP);
 return s.g===o.g0&&s.einw===o.einw0?null:s}
// Größe zur Spielzeit aus der Tafel (sonst Grundgröße)
function gzT(k){return GRT&&GRT[k]?GRT[k]:OR.groesse(seed,A,k)}
// Rohdaten zur Spielzeit: g zur Spielzeit, g0 Grundgröße, einwZ Einwohner zur Spielzeit (spiel.js Stadtkarte und Ortsinfo)
function zeitRoh(k,r){if(!r||!EP||!N7C2)return r;var s=zst(k);if(!s)return r;var c=waLaden().roh(r,s);c.einwZ=s.einw;c.ep=EP;return c}
// Antwort des Ortskerns trägt Größe und Platz mit Wasser: Tafel angleichen
function zeitVomOrtskern(k,m){if(!N7C2||m.gPlatz==null||!A||(m.ep|0)!==EP)return;if(!GPL)GPL=new Uint8Array(A.orte.length);GPL[k]=m.gPlatz+1;
 if(GRT&&m.g&&GRT[k]!==m.g&&!ZT){var a=GRT[k];GRT[k]=m.g;zeitMelden([[k,a,m.g]])}}
// N7c3 (Thomas 28.11.2026): Spieltag kommt mit Bruchteil (Achtel, weltkarte.js); Orte im ersten Tag nach dem Wechsel zeigen ihre Baustelle (ortsflaeche.js bauZeit,
// ortsbaustelle.js), bei jedem neuen Bauschritt werden nur ihre Kartenstücke neu gezeichnet. ?n7c3=0 aus.
var TAGB=null, N7C3=N7C2&&!/[?&]n7c3=0/.test(self.location.search);
function spieltag(tag){if(N7C3){TAGB=+tag;if(OFL&&OFL.bauZeit){var LB=OFL.bauZeit(TAGB);if(LB.length)self.postMessage({art:'ortNeu',gen:gen,stuecke:LB,baustelle:true})}}
 if(!N7C2||!A||!waLaden())return;var ep=WAG.epoche(tag|0);if(ep===EP)return;EP=ep;ZST.wechsel++;
 if(OFL)OFL.orte.forEach(function(o){if(!o.posten)zumOrtskern({art:'plan',gen:gen,k:o.k,ep:EP,pruef:true,sig:o.sig||null})});   // gehaltene Pläne prüfen
 if(!PD)postenDaten().then(function(){if(A)zeitTafel()});else zeitTafel()}
// Tafel in Zeitanteilen neu (bricht ab und beginnt neu, wenn die Epoche dazwischen wechselt)
function zeitTafel(){if(!GRT){if(!groeAn())return}if(!PD)return;var n=Math.min(A.orte.length,A.kopf?A.kopf[0]:A.orte.length);
 ZT={ep:EP,gen:gen,k:0,n:n,g:new Uint8Array(A.orte.length),e:new Uint16Array(A.orte.length),ms:0};setTimeout(zeitSchritt,0)}
function zeitSchritt(){var T=ZT;if(!T||T.gen!==gen)return;if(T.ep!==EP){zeitTafel();return}var t0=performance.now();
 while(T.k<T.n&&performance.now()-t0<ZT_MS){var k=T.k++,s=zst(k);T.g[k]=s?s.g:GR0[k];T.e[k]=s?s.einw:0}
 T.ms+=performance.now()-t0;if(T.k<T.n){setTimeout(zeitSchritt,0);return}
 var L=[];for(var k=0;k<T.n;k++)if(T.g[k]!==GRT[k]||T.e[k]!==EWT[k])L.push([k,GRT[k],T.g[k]]);
 GRT=T.g;EWT=T.e;ZT=null;ZST.orte=L.length;ZST.ms=T.ms;if(T.ms>ZST.maxMs)ZST.maxMs=T.ms;ZST.stand=EP;zeitMelden(L,true);ortsBedarf()}
// Orte mit neuem Stand: Mini-Plan, Namen und Globus neu, Fernbilder dort neu holen
function zeitMelden(L,tafel){var FL=[],glob=false;
 L.forEach(function(q){var k=q[0],e=MINI.get(k);if(e){MINIB-=e.m.length;MINI.delete(k)}MINIF.delete(k);NAMK.delete(k);if(q[1]>=6||q[2]>=6)glob=true;
  var z=A.orte[k]&0xffffff,pp=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),h=apLaden()?AP.halb(Math.max(q[1],q[2])):200;FL.push([pp[0]-h,pp[1]-h,2*h+1,q[1]!==q[2]?1:0])});
 if(glob)GORTE=null;
 self.postMessage({art:'fernNeu',gen:gen,flaechen:FL,alle:true,glob:glob,minis:MINI.size,miniB:MINIB,miniMs:MINIST.maxMs,miniRaus:MINIST.raus,spieltag:tafel?{ep:EP,orte:L.length,ms:ZST.ms,maxMs:ZST.maxMs}:null})}
function miniLeeren(){MINI.clear();MINIB=0;MINIF.clear();MININ=[];if(MINIT){clearTimeout(MINIT);MINIT=0}}
function vomOrtskern(m,t){if(m.gen!==gen)return;if(m.art==='stadtbild'){self.postMessage(m,t||[]);return}if(m.art==='mini'){if(m.fehler)MINIF.delete(m.k);else if(N7A3C1)miniDa(m.k,m);return}if(N7A3C1&&m.art==='plan'&&m.mini)miniDa(m.k,m.mini);if(!OFL)return;
 if(m.art==='posten'){echteBoeden();OFL.postenListe(m);ortsBedarf();return}   // N7a2c: Postenliste da → berührende Posten aufnehmen
 if(m.art!=='plan')return;if(m.gleich)return;zeitVomOrtskern(m.k,m);if(!m.sd)echteBoeden();if(m.ms!=null)ORTMS.push(m.ms);var L=OFL.aufnehmen(m,bauHat);if(!L.length)return;   // N7c2: gleich = Stand unverändert → nichts zu tun
 eingeebnet(L);
 var ob=OFL.orte.get(m.k),sb=sbruVon(ob),tr=[];if(sb)sb.forEach(function(e){if(e[1])tr.push(e[1].buffer)});
 self.postMessage({art:'ortNeu',gen:gen,stuecke:L,k:m.k,name:m.name,ms:m.ms,ersatz:m.ersatz||null,fpNeu:fpBeruehrt(L),baustelle:!!(ob&&ob.b8<8),sbru:sb,sd:!!m.sd,sig:m.sig||null,aus:stadtAus(ob)},tr)}   // N7c3: neuer Plan als Baustelle   // N7b3: Plan im First-Person-Ausschnitt → neu holen
// N7a2c Startplatz: Postenpunkte rechnet der Bildkern selbst (Ortsbilanz + aussenposten.js, rund 0,3 ms je Ort, kein Plan), damit die Wahl nie auf den
// Ortskern warten muss (der plant gerade vielleicht eine Großstadt). Daten (3 Dateien) einmal laden; je Ort gemerkt (höchstens 64 Orte).
function postenDaten(){if(PDL)return PDL;var Q=self.location.search;
 PDL=Promise.all(['gebaeude','rezepte','kulturen'].map(function(f){return fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f);return r.json()})}))
  .then(function(d){PD=OR.daten(d[0],d[1],d[2]);return PD},function(){PD=false;return null});return PDL}
// N7a5f: Kartenstücke für „Posten ans Wasser“ (gleich dem Ortskern), höchstens 12 gemerkt
var STR=new Map();function stueckR(cx,cy){var key=cx*8192+cy,b=STR.get(key);if(b)return b;b=G.ausschnitt(A,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});STR.set(key,b);if(STR.size>12)STR.delete(STR.keys().next().value);return b}
function postenPunkte(x,y){var L=[];OFL.orteUm(A,seed,OR,x,y).forEach(function(k){var P=PPK.get(k);
  if(!P){P=[];try{var z=A.orte[k]&0xffffff,X=z%G.GW,Y=(z/G.GW)|0,r=OR.roh(seed,A,k,ON),b=OR.bilanz(seed,r,PD);
    AP.posten(seed,b,AP.umgebung(seed,A,k),PD,G.ortPunkt(seed,A,X,Y),AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,OR):null,{WG:G,hole:stueckR}).forEach(function(p){P.push({x:p.x,y:p.y})})}catch(x){}
   PPK.set(k,P);if(PPK.size>64)PPK.delete(PPK.keys().next().value)}
  L=L.concat(P)});return L}
function BA(offen){return BBILD?{M:BAUB,hole:holeBau,BILD:BBILD,offen:offen&&offen.length?new Set(offen):null,bru:(BRU.size||bruStadt())&&BRBILD?holeBruAlle:null,BRB:BRB,BRBILD:BRBILD,WZ:WZ,WZB:WZB}:null}
// Nächstes fehlendes Stück im Fenster rechnen, dann dem Hauptkern die Kurzauskunft schicken. Immer nur eins je Durchlauf (Bildanfragen kommen dazwischen dran).
function arbeit(){laeuft=false;if(!A||kx<0)return;
 for(var i=0;i<ORDNUNG.length;i++){var cx=um(kx+ORDNUNG[i][0]),cy=ky+ORDNUNG[i][1];if(cy<0||cy>=SY)continue;var k=cx*8192+cy;if(st.has(k))continue;
  var t=performance.now(),b=G.ausschnitt(A,cx,cy,lager.pop()||new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});b._s=null;gelAuf(b,k);if(OFL)OFL.flachen(b,cx,cy);ludFlach(b,cx,cy);st.set(k,b);stUs+=(performance.now()-t)*1000;stN++;
  var q=BB.kunde(b);self.postMessage({art:'kunde',gen:gen,cx:cx,cy:cy,mm:q.mm,hg:q.hg,stUs:stUs/stN},[q.mm.buffer,q.hg.buffer]);weiter();return}}
function weiter(){if(!laeuft){laeuft=true;setTimeout(arbeit,0)}}
// N7d1 (28.11.2026): Straßenbeläge je Rang und Biom. Das Straßennetz (strassen.js, N5d) entsteht nach jeder neuen Welt in Zeitanteilen (BEL_MS), daraus einmal die
// Karte je Erdzelle (strassenbelag.js karte, 1 Byte je Zelle) für bodenbild.js; danach „wegNeu“: die Karte holt die nahen Bilder (1× bis ⅛) neu, das alte bleibt stehen,
// bis das neue da ist (Regel 20). Bis dahin Wege in flacher Farbe wie vorher. Netz bleibt an der Erde gemerkt (auch fürs Antippen). Notausschalter ?n7d1=0.
// N7d3a (28.11.2026): danach Rang je Ausgang (kreuzung.js) in denselben Zeitanteilen, dann Kreuzungen ans Bodenbild (BB.kreuzung). Notausschalter ?n7d3a=0.
var BELJ=null, BELL=false, BEL_MS=4, BELM={ms:0,karteMs:0,schritte:0};
// N7d4 (29.11.2026): mit „wegNeu“ bekommen auch Fernstufen und Globus den Rang je Ausgang (fernbild.js rangAn): Ausdünnen nach Rang, Farben der Beläge. Notausschalter ?n7d4=0.
var N7D4=!/[?&]n7d4=0/.test(self.location.search);
// N15d3 (06.12.2026): Straßenränge nach Verkehr (strassenrang.js). Änderungen des Weltkerns warten in SRQ, bis das Netz steht; vor der Belagkarte nur ins Netz, danach auch in
// Belagkarte, Ausgänge und Kreuzungen. Höchstens SR_JE Verbindungen je Schritt, dann „wegTeil“ mit den geänderten Erdzellen: die Karte holt nur Bilder neu, die sie berühren.
var SRQ=new Map(),SRL=false,SR_JE=64,BELZ=null;
function srMeldung(d){for(var i=0;i+1<d.buf.length;i+=2)SRQ.set(d.buf[i],d.buf[i+1]);srDran()}
function srDran(){if(!SRQ.size||!A||!SN||BELJ&&BELJ.Z)return false;var J=A._n5d;if(!J||!J.fertig||J.seed!==seed)return false;if(!self.AT3STRASSENRANG)try{importScripts('strassenrang.js'+self.location.search)}catch(x){SRQ.clear();return false}
 var t=performance.now(),L=[],it=SRQ.entries(),e;while(L.length<SR_JE*2&&!(e=it.next()).done)L.push(e.value[0],e.value[1]);for(var i=0;i<L.length;i+=2)SRQ.delete(L[i]);
 var r=self.AT3STRASSENRANG.anwenden(J,L,SN,BELZ);if(BELZ&&r.zellen.length){if(NAHK)self.postMessage({art:'nahalt',gen:gen,felder:r.zellen.map(function(z){return[(z%G.GW)*G.ZF,((z/G.GW)|0)*G.ZF,G.ZF,G.ZF]})});if(N7D4&&r.reich)FB.rangAn({Z:BELZ.Z,ZA:BELZ.ZA,A:A});self.postMessage({art:'wegTeil',gen:gen,fern:N7D4,reich:r.reich,zellen:r.zellen,n:L.length/2,ms:performance.now()-t})}
 if(SRQ.size&&!SRL){SRL=true;setTimeout(function(){SRL=false;srDran()},0)}return SRQ.size>0}
function belagStart(){BELZ=null;BELJ=null;BB.strassen(null);FB.rangAn(null);if(!BB.belagAn||!BB.belagAn()||!A||!A.kanten)return;var O=orLaden();if(!O)return;
 if(SN==null){try{importScripts('strassen.js'+self.location.search);SN=self.AT3STRASSEN.AUS?false:self.AT3STRASSEN}catch(x){SN=false}}if(!SN)return;
 BELJ={g:gen,A:A,J:A._n5d&&A._n5d.seed===seed?A._n5d:SN.start(seed,A,O,HR)};BELM={ms:0,karteMs:0,schritte:0};if(!BELL){BELL=true;setTimeout(belagSchritt,0)}}
function belagSchritt(){BELL=false;var j=BELJ;if(!j||j.g!==gen||j.A!==A)return;var t=performance.now();BELM.schritte++;
 if(A._n5d&&A._n5d.seed===seed&&A._n5d.fertig)j.J=A._n5d;
 if(!j.J.fertig&&!SN.weiter(j.J,BEL_MS)){BELM.ms+=performance.now()-t;BELL=true;setTimeout(belagSchritt,0);return}
 if(!A._n5d){try{Object.defineProperty(A,'_n5d',{value:j.J,configurable:true,writable:true})}catch(x){A._n5d=j.J}}
 if(!j.Z&&srDran()){BELL=true;setTimeout(belagSchritt,0);return}   // N15d3: gemeldete Ränge zuerst ins Netz
 var t2=performance.now();if(!j.Z){j.Z=new Uint8Array(BB.BL.GW*BB.BL.GH);j.i=0}
 while(j.i<j.Z.length&&performance.now()-t<BEL_MS){BB.BL.karte(j.J,A,SN,j.Z,j.i,j.i+8192);j.i+=8192}   // Karte in Stücken zu 8.192 Zellen
 BELM.karteMs+=performance.now()-t2;BELM.ms+=performance.now()-t;if(j.i<j.Z.length){BELL=true;setTimeout(belagSchritt,0);return}
 var KRx=BB.KR;if(KRx){if(!j.ZA){j.ZA=new Uint16Array(BB.BL.GW*BB.BL.GH);j.k=0}var t3=performance.now();   // N7d3a: Rang je Ausgang (kreuzung.js), in Stücken zu 2.048 Verbindungen
  while(j.k<j.J.nK&&performance.now()-t<BEL_MS){KRx.ausgaenge(j.J,j.ZA,j.k,j.k+2048);j.k+=2048}BELM.kreuzMs=(BELM.kreuzMs||0)+performance.now()-t3;BELM.ms+=performance.now()-t3;
  if(j.k<j.J.nK){BELL=true;setTimeout(belagSchritt,0);return}}
 BELJ=null;
 if(BB.strassen(j.Z)){BELZ={Z:j.Z,ZA:KRx?j.ZA:null,K:null,BL:BB.BL,KR:KRx};if(KRx)BB.kreuzung(BELZ.K=KRx.neu(seed,A,G,j.Z,j.ZA));setTimeout(srDran,0);if(N7D4)FB.rangAn({Z:j.Z,ZA:KRx?j.ZA:null,A:A});self.postMessage({art:'wegNeu',gen:gen,fern:N7D4,ms:BELM.ms,karteMs:BELM.karteMs,kreuzMs:BELM.kreuzMs||0,schritte:BELM.schritte})}}
// N7e1 (28.11.2026): Rast- und Handelsplätze am Weg (rastplatz.js). Sobald das Straßennetz fertig ist (N7d1 rechnet es nach jeder neuen Welt), stehen die
// Haltepunkte als Kartei-Bilder neben der Straße in den Bodenbildern (1× bis ⅛) und sind antippbar. Eigener kleiner Kartei-Lader (höchstens 1 MB); fehlt ein
// Bild, zeigt das Bodenbild den Platz noch nicht und wird nach dem Laden neu geholt („ortNeu“ mit den wartenden Stücken). Lage einmal je Zelle, gemerkt.
// Fehlt das Kartenstück unter einem Platz, rechnet rastStueck es selbst (höchstens 8 gemerkt). Notausschalter ?n7e1=0.
// N7d2b (28.11.2026): Fährhütten und Floß (faehre.js) hängen sich in dieselbe Liste; Notausschalter ?n7d2b=0.
var N7D2B=!/[?&]n7d2b=0/.test(self.location.search);
var N7E1=!/[?&]n7e1=0/.test(self.location.search),RP=null,RPK=null,RPL=false,RPN=false,RPS=new Map();
function rastStueck(cx,cy){var p=hole(cx,cy);if(p)return p;var k=um(cx)*8192+cy;p=RPS.get(k);if(p)return p;if(cy<0||cy>=BB.SY)return null;
 p=G.ausschnitt(A,um(cx),cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:um(cx),cy:cy,daten:p});p._s=null;if(RPS.size>=8)RPS.delete(RPS.keys().next().value);RPS.set(k,p);return p}
function rastAn(){var J=A&&A._n5d;if(!N7E1||!BB.rast||!J||!J.fertig||J.seed!==seed){if(RP){RP=null;BB.rast(null)}return}if(RP&&RP.A===A&&RP.J===J)return;
 var Q=self.location.search;try{if(!self.AT3RAST)importScripts('rastplatz.js'+Q);if(!self.AT3KARTEILADER)importScripts('karteilader.js'+Q);if(!self.AT3_64)importScripts('at3-64.js'+Q);
  if(!self.AT3STRASSEN)importScripts('strassen.js'+Q);if(N7D2B&&!self.AT3FAEHRE)importScripts('faehre.js'+Q)}catch(x){N7E1=false;return}
 if(!RPK)RPK=self.AT3KARTEILADER.neu(function(id){return fetch('kartei/obj/'+encodeURIComponent(id)+'.json'+Q).then(function(r){return r.ok?r.json():null})},1048576,{liste:bkListe()});RPS.clear();
 RP=self.AT3RAST.neu({G:G,A:A,J:J,HALT:self.AT3STRASSEN.HALT,seed:seed,sicht:BB.sicht,stufe:BB.stufe,stueck:rastStueck,kartei:RPK.hole,ZEICHEN:self.AT3_64.ZEICHEN,faehre:N7D2B?self.AT3FAEHRE:null});BB.rast(RP)}
function rastLaden(){if(!RP||!RPK||!RPK.wuensche())return;if(RPL){RPN=true;return}RPL=true;var g=gen;
 RPK.laden().then(function(){RPL=false;if(g===gen&&RP){var L=RP.wartende();if(L.length)self.postMessage({art:'ortNeu',gen:gen,stuecke:L,rast:true})}if(RPN){RPN=false;rastLaden()}})}
// LB6 (15.12.2026): der eigene Ludus als ein großes vorgezeichnetes Bild am Startplatz (ludusplatz.js), eingebunden wie die Rastplätze: hängt sich in dieselbe
// Liste des Bodenbilds (BB.rast bekommt Rastplätze und Ludus zusammen), eigener kleiner Kartei-Lader (1 MB), bis das Bild da ist, steht das Ersatzbild.
// Die Karte schickt Startplatz und feste Objekte („ludus“), der Bildkern sucht die Lage, ebnet für die Ansicht ein (nur ohne alten Park) und meldet sie zurück.
// LB7a: Mit fester Lage aus dem Weltkern (LUDW.fest) sucht der Bildkern nicht und wartet auf kein Kartenstück; später geladene Stücke ebnet ludFlach beim Eintreffen ein.
// Notausschalter ?lb6=0 (und ?lb=0).
var LB6=!/[?&](lb6?=0|lb=0)\b/.test(self.location.search),LUD=null,LUDW=null,LUDK=null,LUDL=false,LRP=null,LBR=BB.rast;
if(LBR)BB.rast=function(R){LRP=R||null;return ludKombi()};
function ludKombi(){var T=[LRP,AR,LUD&&LUD.lage()?LUD:null].filter(Boolean),n=T.length;if(n<2)return LBR(T[0]||null);
 return LBR({frei:function(X,Y){for(var i=0;i<n;i++)if(!T[i].frei(X,Y))return false;return true},sammeln:function(x0,y0,m,lod,E,aus,ok){var z=0;for(var i=0;i<n;i++)z+=T[i].sammeln(x0,y0,m,lod,E,aus,ok);return z}})}
function ludFlach(b,cx,cy){var l=LUD?LUD.flachen(b,cx,cy):false;return AR&&AR.flachen(b,cx,cy)||l}
// AP3a (15.12.2026): Arena-Parks an jeder Stadt ab G4 (arenaplatz.js, Daten aus arenapark.js), dieselbe Liste und dieselben Stellen wie der Ludus. Lage aus dem Seed, sobald ein
// Kartenstück oder Bild ihre Erdzelle berührt; Bilder über einen eigenen Kartei-Lader (3 MB, nur was in Sicht kommt), bis dahin das Ersatzbild. Liegt der Ludus oder Gebautes
// auf der Fläche, weicht die Arena. Antippen („feld“) liefert Name, Klasse und Besitzer. Der Startplatz hält Abstand (arAbstand). Notausschalter ?ap=0, ?ap3=0.
var AR_AN=!/[?&](ap|ap3a?)=0(&|$)/.test(self.location.search),AR=null,ARK=null,ARF=new Set(),ARL=false,ARN=false,ARTX=null;
function arAn(){AR=null;if(!AR_AN||!LBR||!A||!A.kopf)return;var Q=self.location.search;
 try{if(!self.AT3ARENAPARK)importScripts('arenapark.js'+Q);if(!self.AT3ARENAPLATZ)importScripts('arenaplatz.js'+Q);if(!self.AT3RAST)importScripts('rastplatz.js'+Q);if(!self.AT3KARTEILADER)importScripts('karteilader.js'+Q);if(!self.AT3_64)importScripts('at3-64.js'+Q)}catch(x){AR_AN=false;return}
 if(!ARK)ARK=self.AT3KARTEILADER.neu(function(id){return fetch('kartei/obj/'+encodeURIComponent(id)+'.json'+Q).then(function(r){if(r.status===404)ARF.add(id);return r.ok?r.json():null})},3145728);
 AR=self.AT3ARENAPLATZ.neu({G:G,A:A,seed:seed,stufe:BB.stufe,sicht:BB.sicht,kartei:ARK.hole,fehlt:function(id){return ARF.has(id)},ZEICHEN:self.AT3_64.ZEICHEN,malbild:self.AT3RAST.malbild,halb:self.AT3RAST.halb,belegt:arBelegt})}
function arBelegt(l){var P=LUD&&LUD.lage(),i,j;if(P){i=Math.abs(l.x+(l.w>>1)-P.x-(P.w>>1));if(i>BB.WX-i)i=BB.WX-i;if(i<((l.w+P.w)>>1)+12&&l.y<P.y+P.d+12&&l.y+l.h>P.y-12)return true}
 if(BAU.size)for(j=-1;j<=l.h;j++)for(i=-1;i<=l.w;i++)if(!bauFrei((l.x+i+BB.WX)%BB.WX,l.y+j))return true;return false}
// Ludus gesetzt oder Bau geändert: ausgeblendete oder wieder sichtbare Arenen → Kartenstücke frisch rechnen und Bilder neu holen
function arNeu(){if(!AR)return;var L=AR.neuBelegt();if(!L.length)return;nahAlt(L);L.forEach(function(k){var b=st.get(k);if(b){st.delete(k);if(lager.length<8)lager.push(b)}});self.postMessage({art:'ortNeu',gen:gen,stuecke:L,rast:true});weiter()}
function arLaden(){if(!AR||!ARK||!ARK.wuensche())return;if(ARL){ARN=true;return}ARL=true;var g=gen;
 ARK.laden().then(function(){ARL=false;if(g===gen&&AR){var L=AR.wartende();if(L.length)self.postMessage({art:'ortNeu',gen:gen,stuecke:L,rast:true})}if(ARN){ARN=false;arLaden()}})}
// Auskunft fürs Antippen: Texte einmal laden (en.json wie die Ortsnamen, arenapark-en.json), dann Klasse und Besitzer in Worten
function arInfo(l){if(!ARTX)ARTX=Promise.all([namenTexte(),fetch('sprache/arenapark-en.json'+self.location.search).then(function(r){return r.json()}).then(function(j){return j.texte},function(){ARTX=null;return{}})]);
 return ARTX.then(function(T){var a=self.AT3ARENAPARK.von({seed:seed,A:A},l.k),b=a.besitzer,H=self.AT3HERRSCHER,t=function(k,w){var s=T[0]&&T[0][k];if(s==null)return k;for(var x in w||{})s=s.split('{'+x+'}').join(w[x]);return s};
  return{k:l.k,name:a.name,klasse:a.klasse,klassenName:T[1]['ap.klasse.'+a.klasse]||'',besitzer:b&&b.person&&H&&T[0]?H.titelName(b.person,t):'',eigenart:a.eigenart?T[1]['ap.eigen.'+a.eigenart]||'':'',stil:a.stil,x:l.x,y:l.y,w:l.w,h:l.h,tor:l.tor}})}
// AP5: Rechenteil der Arenaliste und Arenakarte (arenakarte.js, erst bei der ersten Frage geladen); hier, weil Erde, Ortsnetz und Lage der Arenen schon da sind
function arenaFrage(d,m,t){new Promise(function(ok){if(!self.AT3ARENAKARTE)importScripts('arenakarte.js'+self.location.search);
  ok(self.AT3ARENAKARTE.antwort({seed:seed,A:A,G:G,lage:AR?AR.lage:null,texte:namenTexte,json:function(u){return fetch(u+self.location.search).then(function(r){if(!r.ok)throw new Error(u+' '+r.status);return r.json()})}},d))})
 .then(function(a){m.arena=a},function(x){m.fehler=String(x&&x.message||x)}).then(function(){m.us=(performance.now()-t)*1000;self.postMessage(m)})}
// Startplatz: zu nah an einer Arena? (Format wie OFL.imOrt; hinaus() schiebt von der Stadt weg)
function arAbstand(x,y){if(!AR)return null;var L=AR.um(x-30,y-30,60,0);if(!L.length)return null;var l=L[0],z=A.orte[l.k]&0xffffff,p=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),cx=l.x+(l.w>>1),cy=l.y+(l.h>>1),hb=(Math.max(l.w,l.h)>>1)+32,ex=cx-p[0],ey=cy-p[1];
 if(ex>BB.WX/2)ex-=BB.WX;else if(ex<-BB.WX/2)ex+=BB.WX;return Math.abs(ex)>=Math.abs(ey)?{k:l.k,x:cx,y:cy,halb:hb,dx:ex<0?-hb:hb,dy:0}:{k:l.k,x:cx,y:cy,halb:hb,dx:0,dy:ey<0?-hb:hb}}
function ludusAn(){if(!LB6||!LBR||!LUDW||LUDW.fertig||!A||!F||LUDW.gen!==gen)return;
 if(!LUDW.fest)for(var cy=(LUDW.my-48)>>6;cy<=(LUDW.my+30)>>6;cy++)for(var cx=Math.floor((LUDW.mx-40)/64);cx<=Math.floor((LUDW.mx+40)/64);cx++)if(cy>=0&&cy<BB.SY&&!hole(cx,cy))return;   // erst, wenn die Kartenstücke um den Startplatz da sind (nichts eigens rechnen)
 LUDW.fertig=true;var Q=self.location.search;
 if(!LUD){try{if(!self.AT3LUDUSPLATZ)importScripts('ludusplatz.js'+Q);if(!self.AT3RAST)importScripts('rastplatz.js'+Q);if(!self.AT3KARTEILADER)importScripts('karteilader.js'+Q);if(!self.AT3_64)importScripts('at3-64.js'+Q)}catch(x){LB6=false;return}
  if(!LUDK)LUDK=self.AT3KARTEILADER.neu(function(id){return fetch('kartei/obj/'+encodeURIComponent(id)+'.json'+Q).then(function(r){return r.ok?r.json():null})},1048576,{liste:bkListe()});
  LUD=self.AT3LUDUSPLATZ.neu({WX:BB.WX,MEER:BB.MEER,LS:BB.LS,sicht:BB.sicht,stufe:BB.stufe,stueck:rastStueck,bauFrei:function(X,Y){return!BAU.size||bauFrei(X,Y)},kartei:LUDK.hole,ZEICHEN:self.AT3_64.ZEICHEN,malbild:self.AT3RAST.malbild,halb:self.AT3RAST.halb})}
 var r=LUD.setze(LUDW);if(!r)return;nahAlt(r.stuecke);RPS.clear();ludKombi();arNeu();
 r.stuecke.forEach(function(k){var b=st.get(k);if(b&&LUD.flachen(b,(k/8192)|0,k%8192)){b._s=null;var q=BB.kunde(b);self.postMessage({art:'kunde',gen:gen,cx:(k/8192)|0,cy:k%8192,mm:q.mm,hg:q.hg,stUs:stUs/(stN||1)},[q.mm.buffer,q.hg.buffer])}});
 self.postMessage({art:'ludus',gen:gen,x:r.x,y:r.y,w:r.w,d:r.d,h:r.h,stand:LUD.stand()});self.postMessage({art:'ortNeu',gen:gen,stuecke:r.stuecke,rast:true});ludusLaden()}
function ludusLaden(){if(!LUD||!LUDK||LUDL)return;if(!LUD.stand().echt)LUDK.hole(self.AT3LUDUSPLATZ.ID);if(!LUDK.wuensche())return;LUDL=true;var g=gen;
 LUDK.laden().then(function(){LUDL=false;if(g===gen&&LUD){var L=LUD.wartende();if(L.length)self.postMessage({art:'ortNeu',gen:gen,stuecke:L,rast:true})}})}
// N7h1 Weltansicht schärfer (27.11.2026): Wunschliste der scharfen Fernbilder vom Hauptkern (nur wenn der Blick ruht, Bildmitte zuerst). Immer nur ein Auftrag
// in Arbeit, je Durchlauf höchstens SCH_MS Rechenzeit, dazwischen kommen grobe Bilder und Kartenstücke dran. Eine neue Liste verwirft alles, was nicht mehr
// darauf steht (auch den laufenden Auftrag). Fertige Bilder gehen als „scharf“ an den Hauptkern, der sie merkt und einblendet. Notausschalter ?n7h=0 (Hauptkern).
var SCH=[], SCHA=null, SCHL=false, SCH_MS=6;
function scharfListe(d){SCH=(d.liste||[]).map(function(e){return{key:e[0],x0:e[1],y0:e[2],lod:e[3],nv:d.nv,gen:d.gen}});
 if(SCHA&&!SCH.some(function(e){return e.key===SCHA.e.key}))SCHA=null;scharfWeiter()}
function scharfWeiter(){if(!SCHL&&(SCHA||SCH.length)){SCHL=true;setTimeout(scharfArbeit,0)}}
function scharfArbeit(){SCHL=false;if(!A||!F){SCHA=null;SCH.length=0;return}
 if(!SCHA){var e=SCH.shift();if(!e)return;if(e.gen!==gen){scharfWeiter();return}
  if(e.lod<=FB.MINI_BIS)miniAn();groeAn();SCHA={e:e,j:FB.scharf(G,A,seed,e.x0,e.y0,e.lod,F,e.lod>=FB.U_AB?ueb():null,reiche())}}
 var a=SCHA;if(a.e.lod<=FB.MINI_BIS)miniAn();groeAn();
 if(a.j.schritt(SCH_MS)){SCHA=null;var r=a.j.bild(),m={art:'scharf',gen:a.e.gen,nv:a.e.nv,key:a.e.key,x0:a.e.x0,y0:a.e.y0,lod:a.e.lod,w:r.w,h:r.h,ox:r.ox,oy:r.oy,ms:a.j.ms,schritte:a.j.schritte};
  if(BMP)createImageBitmap(new ImageData(new Uint8ClampedArray(r.px.buffer),r.w,r.h)).then(function(b){m.bmp=b;self.postMessage(m,[b])},function(){m.buf=r.px;self.postMessage(m,[r.px.buffer])});
  else{m.buf=r.px;self.postMessage(m,[r.px.buffer])}}
 scharfWeiter()}
// N7h3 Globus schärfer (28.11.2026): ruht der Blick auf dem Globus, schickt die Karte „gscharf“ mit der Ansicht. Der Bildkern rechnet die fehlenden Kacheln der
// feinen Erdtextur (fernbild.js globusKachel, Mitte zuerst), dann den Globus in voller Auflösung (globusAuftrag), je Durchlauf höchstens SCH_MS, und schickt ihn
// zurück. Fertige Kacheln bleiben gemerkt (GT_SPEICHER, am längsten Ungenutztes fliegt) und erscheinen auch im groben Globus beim Drehen. Neue Ansicht oder
// „gscharf“ ohne an bricht die laufende Arbeit ab (Fertiges bleibt). Notausschalter ?n7h=0 / ?n7h3=0 auf dem Hauptkern (schickt dann nichts, grober Globus wie vorher).
var GT={}, GTB=0, GTNR=0, GJ=null, GJL=false, GT_SPEICHER=8*1048576;
function gtLeeren(){GT={};GTB=0;GJ=null}
function gtStufe(k){var e=GT[k];if(!e)e=GT[k]={k:k,T:new Array(FB.GTX*FB.GTY),nr:new Int32Array(FB.GTX*FB.GTY),n:0};return e}
function gtFein(kMax){var L=[];[8,4,2].forEach(function(k){if(k<=kMax&&GT[k]&&GT[k].n)L.push(GT[k])});return L.length?{L:L,nr:++GTNR}:null}
function texAn(){if(!TEX){TEX=SP.erdBild(A,F,ueb(),FB.UFARBE);if(reiche())FB.reicheErde(TEX,RE,F);TEXD=FB.dunkler(TEX,F)}}
function gtRaus(schutz){if(GTB<=GT_SPEICHER)return;var L=[];[2,4,8].forEach(function(k){var e=GT[k];if(!e)return;for(var i=0;i<e.T.length;i++)if(e.T[i]&&!(k===schutz.k&&schutz.s.has(i)))L.push([e.nr[i],k,i])});
 L.sort(function(a,b){return a[0]-b[0]});for(var j=0;j<L.length&&GTB>GT_SPEICHER*.8;j++){var e=GT[L[j][1]],d=e.T[L[j][2]];GTB-=d.length;e.T[L[j][2]]=null;e.n--;GTRAUS++}}
var GTRAUS=0;
function gscharf(d){if(!d.an||!A||!F||d.gen!==gen){GJ=null;return}var k=d.k===8||d.k===4||d.k===2?d.k:FB.globusStufe(d.R,d.s),e=gtStufe(k),B=FB.globusBedarf(d.W,d.H,d.R,d.lon,d.lat,d.s,k);
 GJ={d:d,k:k,e:e,L:B.filter(function(n){return!e.T[n]}),s:new Set(B),job:null,bild:null,ms:0,neu:0,schritte:0,kMs:0};gWeiter()}
function gWeiter(){if(!GJL&&GJ){GJL=true;setTimeout(gArbeit,0)}}
function gArbeit(){GJL=false;var J=GJ;if(!J)return;if(!A||!F||J.d.gen!==gen){GJ=null;return}var t=performance.now();J.schritte++;
 while(performance.now()-t<SCH_MS){
  if(!J.bild&&(J.job||J.L.length)){if(!J.job){var n=J.L.shift();J.job=FB.globusKachel(G,A,seed,n%FB.GTX,(n/FB.GTX)|0,J.k,F,ueb(),reiche());J.n=n}
   var rest=SCH_MS-(performance.now()-t);if(rest<=0)break;var tk=performance.now();
   if(J.job.schritt(rest)){var D=J.job.daten();if(!J.e.T[J.n]){J.e.T[J.n]=D;J.e.n++;GTB+=D.length}J.e.nr[J.n]=++GTNR;J.neu++;J.job=null;gtRaus({k:J.k,s:J.s})}J.kMs+=performance.now()-tk;continue}
  if(!J.bild){texAn();var d=J.d;var FE=gtFein(J.k);if(FE)FE.z=Math.max(1,Math.round((d.sg||d.s)/d.s));J.bild=FB.globusAuftrag(TEX,TEXD,d.W,d.H,d.R,d.lon,d.lat,d.s,F.pal[F.dunkel],globusOrte(),F,FE)}   // z: Ortssymbole so groß wie im groben Globus
  if(J.bild.schritt(Math.max(1,SCH_MS-(performance.now()-t)))){var r=J.bild.bild();J.ms+=performance.now()-t;GJ=null;
   self.postMessage({art:'gscharf',gen:J.d.gen,nv:J.d.nv,key:J.d.key,w:r.w,h:r.h,s:J.d.s,R:J.d.R,k:J.k,buf:r.px,ms:J.ms,kMs:J.kMs,gMs:J.bild.ms,neu:J.neu,schritte:J.schritte,
    kacheln:(GT[2]?GT[2].n:0)+(GT[4]?GT[4].n:0)+(GT[8]?GT[8].n:0),bytes:GTB,raus:GTRAUS},[r.px.buffer]);return}
  break}
 J.ms+=performance.now()-t;gWeiter()}
// Übersichtsbiome (Globus, Fernstufen ab ⅟1024): einmal je Welt, beim ersten Bedarf
function ueb(){if(!UEB)UEB=FB.uebersicht(G,A,seed);return UEB}
// N4c1: Reich + 1 je Erdzelle und Farbnummer je Reich (Vasallen eine Stufe heller), nur wenn die Erde Herrschaften trägt und der Knopf an ist
function reiche(){if(!REI||!A||!A.hs||!F)return null;if(RE)return RE;if(EI)return RE=einflussRE();var hs=A.hs,T=HR.tafel(hs),z=new Uint16Array(G.N),f=new Uint8Array(hs.zahl[0]),i,u;
 for(i=0;i<G.N;i++){u=hs.zel[i];z[i]=u?T[u-1]&16383:0}
 for(u=0;u<hs.zahl[0];u++){var c=HR.farbe(hs,u);f[u]=hs.tab[u*4+3]&256?F.he[c]:c}return RE={z:z,f:f}}
// N17a: Gebiete der gewählten Stufe als RE (z = Gebiet + 1 je Zelle, f = Farbnummer je Gebiet, hl = hervorgehoben); Gold für „You“ = Palettenfarbe nahe #d4a017
function einflussRE(){try{if(!self.AT3EINFLUSS)importScripts('einfluss.js'+(self.location&&self.location.search||''))}catch(x){return null}var EF=self.AT3EINFLUSS;
 var gold=null;if(EI.s===5){var b=1e9;for(var i=0;i<F.pal.length;i++){var c=F.pal[i],d=Math.abs((c&255)-212)+Math.abs((c>>8&255)-160)+Math.abs((c>>16&255)-23);if(d<b){b=d;gold=i}}}
 var key=EI.s+'|'+JSON.stringify(EI.plaetze),Z=EIZ&&EIZ.key===key&&EIZ.A===A?EIZ.Z:EF.zellen(A,EI.s,{plaetze:EI.plaetze,gold:gold,HR:HR});if(!Z)return null;EIZ={key:key,A:A,Z:Z};   // Hervorheben rechnet nicht neu
var f=new Uint8Array(Math.max(1,Z.ids));for(var g=1;g<=Z.ids;g++){var c2=Z.f[g];f[g-1]=Z.he&&Z.he[g]?F.he[c2]:c2}
 return{z:Z.z,f:f,hl:EI.hl|0}}
function dunkelste(p){var b=0,bl=1e9;for(var i=0;i<p.length;i++){var c=p[i],l=(c&255)*3+((c>>8)&255)*6+((c>>16)&255);if(l<bl){bl=l;b=i}}return b}
// G4c: Fragen der Startplatz-Wahl. Bilder gehen als Zahlenfeld zurück (klein, einmalig), der Hauptkern malt sie nur.
function wahl(d){var m={art:'antwort',id:d.id},tr=[];if(!A||!F||d.gen!==gen){m.fehlt=true;self.postMessage(m);return}var t=performance.now();
 if(d.frage==='fp'){fp(d,m,t);return}
 if(d.frage==='wegplatz'){wegplatz(d,m);return}   // WL1
 if(d.frage==='namen'){namen(d,m,t);return}
 if(d.frage==='arena'){arenaFrage(d,m,t);return}   // AP5: Arenaliste, Arenakarte, Kader (arenakarte.js)
 if(d.frage==='haus'){var oh=OFL&&woL()?OFL.orte.get(d.k|0):null;m.da=!!(oh&&oh.P);m.haus=oh?WO.hausWo(oh,d.hid,d.q|0,d.n|0,BB.WX):null;self.postMessage(m);return}   // N9a2: wo liegt Haus q (Show home)
 if(d.frage==='bau'){var ob=OFL&&hkL()?OFL.orte.get(d.k|0):null;m.da=!!(ob&&ob.P);m.haus=ob?HK.bauWo(ob,d.hid,d.q|0,d.n|0,BB.WX):null;m.ohne=m.da&&!m.haus;self.postMessage(m);return}   // N9c2: wo liegt der frühere Arbeitsplatz
 if(d.frage==='stadt'){m.ort=d.k!=null?stadtInfo(d.k|0):stadtSuche(d);m.us=(performance.now()-t)*1000;self.postMessage(m);return}      // N7b2: Ort unter dem Finger (Fernstufen, Globus)      // N7a3c2: Ortsnamen im Ausschnitt
 if(d.frage==='globus'){texAn();var gl=FB.globus(TEX,TEXD,d.W,d.H,d.R,d.lon,d.lat,d.s,F.pal[F.dunkel],globusOrte(),F,d.fein?gtFein(8):null);   // N7h3: gemerkte feine Kacheln auch beim Drehen
 m.w=gl.w;m.h=gl.h;m.buf=gl.px;tr.push(gl.px.buffer)}
 else if(d.frage==='erdbild'){var e=SP.erdBild(A,F);m.w=SP.GW;m.h=SP.GH;m.buf=e;tr.push(e.buffer)}
 else if(d.frage==='region'){var rx=SP.eckeX(d.zx),ry=SP.eckeY(d.zy),r=SP.regionBild(G,seed,A,rx,ry,F);m.rx=rx;m.ry=ry;m.w=m.h=SP.RP;m.rs=SP.RS;m.buf=r;tr.push(r.buffer)}
 else if(d.frage==='platz'||d.frage==='zufall'){if(!ON){try{importScripts('ortsnamen.js'+self.location.search);ON=self.AT3ORTSNAMEN}catch(x){ON=null}}
  var x=d.x,y=d.y;if(d.frage==='zufall'){var z=SP.zufall(G,seed,A,d.r1,d.r2);if(!z){m.platz={ok:false};self.postMessage(m);return}x=z.x;y=z.y}
  PBUF=PBUF||new Uint8Array(G.GEL_BYTES);m.platz=SP.platz(G,ON,seed,A,x,y,PBUF);
  var O=ofl();
  // N7a2c (Thomas 24.11.2026): auch nie in einem Außenposten oder Gehöft (Postenpunkte selbst gerechnet, siehe postenPunkte)
  if(O&&N7A2C&&AP&&PD==null){postenDaten().then(function(){wahl(d)});return}   // erstes Mal: Daten laden, dann dieselbe Frage noch einmal
  var imP=function(x,y){return O.imOrt(A,seed,OR,AP,x,y)||(N7A2C&&AP&&PD?O.imPosten(x,y,8,postenPunkte(x,y)):null)||arAbstand(x,y)};
  if(O)for(var v=0;v<3&&m.platz&&m.platz.ok;v++){var io=imP(m.platz.x,m.platz.y);if(!io)break;   // N7a2a: nie in einer Ortsfläche (Park gewinnt nur bei alten Spielständen)
   var h=O.hinaus(io);m.platz=SP.platz(G,ON,seed,A,h.x,h.y,PBUF);if(v===2&&m.platz&&m.platz.ok&&imP(m.platz.x,m.platz.y))m.platz={ok:false,weit:-1,imOrt:true}}}
 else if(d.frage==='reich'){if(!ON){try{importScripts('ortsnamen.js'+self.location.search);ON=self.AT3ORTSNAMEN}catch(x){ON=null}}   // N4c1: Kette „Answers to“ an einem Weltfeld
  var zx=((d.x%G.WF+G.WF)%G.WF)>>10,zy=Math.max(0,Math.min(G.GH-1,d.y>>10)),u=A.hs?A.hs.zel[zy*G.GW+zx]:0;m.hat=!!A.hs;m.reich=u?HR.info(A.hs,A.vk,A.orte,u-1,seed,ON):null;
  if(!OR&&OR!==false){try{importScripts('orte.js'+self.location.search);OR=self.AT3ORTE.AUS?false:self.AT3ORTE}catch(x){OR=false}}   // N5b: nächster Ort im Umkreis von 3 × 3 Zellen (Rohdaten, Name)
  if(OR&&A.ort){var bp=null,bo=-1,be=1.6*G.ZF*G.ZF*1.6,x0=(d.x%G.WF+G.WF)%G.WF,du,dv;for(dv=-1;dv<=1;dv++)for(du=-1;du<=1;du++){var Y=zy+dv,X=(zx+du+G.GW)%G.GW;if(Y<0||Y>=G.GH||!(A.ort[Y*G.GW+X]&15))continue;
   var pp=G.ortPunkt(seed,A,X,Y),ex=pp[0]-x0,ey=pp[1]-d.y;if(ex>G.WF/2)ex-=G.WF;else if(ex<-G.WF/2)ex+=G.WF;var ee=ex*ex+ey*ey;if(ee<be){be=ee;bo=Y*G.GW+X;bp=pp}}
   if(bo>=0){var kk=OR.ortNr(A,bo);if(kk!=null){m.ort=zeitRoh(kk,OR.roh(seed,A,kk,ON));
    if(AP==null){try{importScripts('aussenposten.js'+self.location.search);AP=self.AT3POSTEN.AUS?false:self.AT3POSTEN}catch(x){AP=false}}   // N5c: Umgebung für die Außenposten (Notausschalter ?n5c=0)
    if(AP){m.ort.umg=AP.umgebung(seed,A,kk);m.ort.punkt=[bp[0],bp[1]];m.ort.fremd=AP.fremde?AP.fremde(seed,A,kk,G.ortPunkt,OR):null}}}}
  if(OR&&A.kanten){if(SN==null){try{importScripts('strassen.js'+self.location.search);SN=self.AT3STRASSEN.AUS?false:self.AT3STRASSEN}catch(x){SN=false}}   // N5d: Straße unter dem Finger (Notausschalter ?n5d=0)
   if(SN){var t5=performance.now(),neu5=!A._n5d,J5=SN.netz(seed,A,OR,HR),zi=SN.naechste(J5,(d.x%G.WF+G.WF)%G.WF,d.y),sz=zi>=0?SN.zelle(J5,zi):null;
    if(sz){if(J5.er0)sz.rang0=SN.rangId(J5.er0[sz.k]);sz.an=ON?ON.name(seed,A.orte[sz.a]&0xffffff,A.orte[sz.a]>>>24,A.vk):'';sz.bn=ON?ON.name(seed,A.orte[sz.b]&0xffffff,A.orte[sz.b]>>>24,A.vk):'';sz.zelle=zi;sz.einheit=A.hs?A.hs.zel[zi]:0;m.strasse=sz}
    if(neu5)m.n5dMs=performance.now()-t5}}}
 m.us=(performance.now()-t)*1000;self.postMessage(m,tr)}
// FP1: Ausschnitt 96 × 96 Felder um den Gladiator (fpausschnitt.js, erst beim ersten Mal geladen). Das Fenster der Stücke rückt zum Ausschnitt,
// fehlende Stücke werden sofort gerechnet (höchstens 9), dann geht der Ausschnitt ohne Kopie an den Hauptkern.
var FPA=null,DACHF=null,ANF=null;
// FP2b: Ziegelfarbe fürs Dach in First Person = häufigste Farbe im Kartenbild von dach-ziegel (Startset; nicht übernommen = graues Ersatzbild), Fuge eine Stufe dunkler
function dachF(){if(DACHF&&DACHF.b===BBILD)return DACHF;var b=BBILD&&BBILD[BAUB.ARTEN.indexOf('dach-ziegel')],z=new Uint32Array(256),c=46;
 if(b){var px=b.L[0].px;for(var i=0;i<px.length;i++)z[px[i]]++;z[255]=0;for(var k=0,m=0;k<64;k++)if(z[k]>m){m=z[k];c=k}}
 DACHF=[c,F.du[c]];DACHF.b=BBILD;return DACHF}
function fp(d,m,t){if(!FPA){importScripts('brueckefp.js'+self.location.search,'fpausschnitt.js'+self.location.search);FPA=self.AT3FPA}   // N11b4b: brueckefp.js
 var L=FPA.stuecke(BB,d.ox,d.oy),mx=L[0][0]+((L[L.length-1][0]-L[0][0]+SX)%SX>>1),my=(L[0][1]+L[L.length-1][1])>>1,neu=0;kx=um(mx);ky=my;
 st.forEach(function(b,k){if(ab((k/8192)|0,kx)>HALB||Math.abs(k%8192-ky)>HALB){st.delete(k);if(lager.length<8)lager.push(b)}});
 ortsBedarf();
 L.forEach(function(c){var k=um(c[0])*8192+c[1];if(st.has(k))return;var b=G.ausschnitt(A,c[0],c[1],lager.pop()||new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:c[0],cy:c[1],daten:b});b._s=null;gelAuf(b,k);if(OFL)OFL.flachen(b,um(c[0]),c[1]);ludFlach(b,um(c[0]),c[1]);st.set(k,b);neu++});
 var sp=new Uint8Array(NAT.ARTEN.length);(d.sperr||[]).forEach(function(id){var i=NAT.ARTEN.indexOf(id);if(i>=0)sp[i]=1});
 var RA=rastFp(d.ox,d.oy),nf=natFrei();if(RA){var nf0=nf;nf=function(X,Y){return RP.frei(X,Y)&&(!nf0||nf0(X,Y))}}   // N7e2c: auf dem Platz keine Natur (wie im Bodenbild)
 var w=FPA.bauen(BB,NAT,hole,seed,d.ox,d.oy,sp,F,nf,BAU.size?{hole:holeBau,BODEN:BAUB.BODEN,PUNKT:BAUB.PUNKT,DACHF:dachF()}:null,anl(d.anl),kuli(),RA,BRU.size||bruStadt()?holeBruAlle:null,hbFp(d.bh));thFp(w,d.th);m.welt=w;FPL={ox:w.ox,oy:w.oy};if(w.kulisse)w.orte=fpOrte(w);m.arten=w.artenX?NAT.ARTEN.concat(w.artenX):NAT.ARTEN;m.neu=neu;m.us=(performance.now()-t)*1000;self.postMessage(m,FPA.puffer(w));weiter()}
// N12f2c2b: Bauhütte als Haus im Ausschnitt (fpausschnitt.js huette); nur ganze Zahlen in vernünftigen Grenzen, sonst nichts
function hbFp(b){function g(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}return b&&g(b.x,0,BB.WX-1)&&g(b.y,0,BB.WY-1)&&g(b.w,1,8)&&g(b.h,1,8)&&g(b.tuer,0,b.w-1)&&g(b.dach,-1,63)?b:null}
// N7e2c (29.11.2026): Rastplätze und Fährhütten (rastplatz.js rechtecke, dieselbe Lage wie Bild und Sperre) als Kulisse im Ausschnitt (fpausschnitt.js rast).
// Dachfarbe je Kartei-Bild einmal: häufigste Farbe im oberen Drittel (dort liegt das Dach), bis das Bild geladen ist die Ziegelfarbe aus FP2b. Notausschalter ?n7e2c=0.
var N7E2C=!/[?&]n7e2c=0/.test(self.location.search),RDACH=new Map();
function rastDach(id){if(RDACH.has(id))return RDACH.get(id);var sp=RP&&RP.bild?RP.bild(id,0):null;if(!sp)return -1;var z=new Uint32Array(256),c=-1,m=0,hy=Math.max(1,(sp.h/3)|0);
 for(var i=0;i<sp.w*hy;i++)z[sp.px[i]]++;z[255]=0;for(var k=0;k<64;k++)if(z[k]>m){m=z[k];c=k}RDACH.set(id,c);return c}
function rastFp(ox,oy){if(!N7E2C||!F)return null;rastAn();if(!RP||!RP.rechtecke)return null;var L=RP.rechtecke(ox-2,Math.max(0,oy-2),FPA.N+6);if(!L.length)return null;
 L.forEach(function(r){r.dach=rastDach(r.id)});var df=dachF();
 return{L:L,DACH:df[0]}}
// N7b3: Orte im Ausschnitt als Kulisse (fpausschnitt.js kulisse), Stadtkarte fürs Antippen (Lage in Ausschnitt-Feldern, nur Orte, keine Posten)
function kuli(){return N7B3&&OFL&&OFL.orte.size&&F?{bei:OFL.bei,F:OFL.fpFarben(F)}:null}
function fpOrte(w){var L=[];OFL.orte.forEach(function(o){if(o.posten)return;var i0=o.x0-w.ox;i0=((i0%BB.WX)+BB.WX)%BB.WX;if(i0>BB.WX/2)i0-=BB.WX;var j0=o.y0-w.oy;
  if(i0+o.W<=0||j0+o.W<=0||i0>=FPA.N||j0>=FPA.N)return;L.push({i0:i0,j0:j0,W:o.W,k:o.k,stadt:N7B2?stadtInfo(o.k):null})});return L}
function fpBeruehrt(L){if(!FPL||!N7B3)return false;for(var n=0;n<L.length;n++){var cx=(L[n]/8192)|0,cy=L[n]%8192,dx=cx*64-FPL.ox;dx=((dx%BB.WX)+BB.WX)%BB.WX;if(dx>BB.WX/2)dx-=BB.WX;
  if(dx>-64&&dx<FPA.N&&cy*64>FPL.oy-64&&cy*64<FPL.oy+FPA.N)return true}return false}
// AR1c2: Arena in First Person: Höhenfeld aus daten/arena-fp.json (vom Hauptkern mitgeschickt, hier einmal entpackt) und Lage der Anlage mit Häuschen
// N12i1b2: Theater des Parks wie die Arena als Höhenfeld (daten/theater-fp.json, je Lage vom Hauptkern mitgeschickt, hier je Lage einmal entpackt), höchstens 4
// N12k4c2: dazu Arena Baths und Oil & Massage (daten/bad-fp.json), zusammen höchstens 8
var THF={};
function thFp(w,L){if(!Array.isArray(L)||!L.length)return;var R=[];L.slice(0,8).forEach(function(a){if(!a||!a.fp||typeof a.fp.h!=='string')return;var k=a.id+':'+a.fp.h.length;
  if(!THF[k])THF[k]=FPA.entpacken(a.fp);var r=FPA.anlage({d:THF[k],x:a.x,y:a.y,w:a.w,h:a.h,haus:[]},BB,hole,w.ox,w.oy,BB.WX,w.h,w.farbe);if(r){r.id=a.id;R.push(r)}});
 if(R.length)w.anlT=R}
function anl(a){if(!a||!a.fp)return null;if(!ANF||ANF.h!==a.fp.h){ANF={h:a.fp.h,d:FPA.entpacken(a.fp)}}return{d:ANF.d,x:a.x,y:a.y,w:a.w,h:a.h,haus:a.haus||[]}}
function startplatz(){var MX=G.GW>>1,MY=G.GH>>1,land=-1;
 for(var r=0;r<MY;r++)for(var dy=-r;dy<=r;dy++)for(var dx=-r;dx<=r;dx+=(Math.abs(dy)===r?1:2*r||1)){var x=MX+dx,y=MY+dy,i=y*G.GW+x;
  if(A.ort[i]&15){var p=G.ortPunkt(seed,A,x,y);return{x:p[0],y:p[1],ort:A.ort[i]&15}}
  if(land<0&&A.bio[i]>1&&A.bio[i]<10)land=i}
 return land<0?{x:BB.WX>>1,y:BB.WY>>1,ort:0}:{x:(land%G.GW)*G.ZF+(G.ZF>>1),y:((land/G.GW)|0)*G.ZF+(G.ZF>>1),ort:0}}
// WL1 (21.12.2026): Schlachtfeld der Wegelagerer aus dem echten Kartenstück (wegplatz.js, erst bei der ersten Anfrage geladen). {art:'wegplatz',x,y,id} → gleiche Art zurück, von der
// Karte KARTE.frage('wegplatz',{x,y}). Ein Bodenbild je Durchlauf, Bildanfragen kommen dazwischen dran. Stücke außerhalb des Fensters rechnet wpHole selbst (höchstens 24 gemerkt).
// Gewartet wird (höchstens WP_WARTE ms), bis Naturbilder, Straßenbelag und Rastplatzbilder da sind, damit dieselbe Stelle immer gleich aussieht. Notausschalter ?wl1=0.
var WP_WARTE=20000,WP_BAU=4000,WPS=new Map(),WPG=-1;
function wpBilder(){var a=RPK?RPK.stand():null,b=ARK?ARK.stand():null;return(a?a.geladen+a.fehler:0)+(b?b.geladen+b.fehler:0)}                 // Zähler: hat sich beim Zusammensetzen ein Bild geändert?
function wpOffen(){return !!(RPK&&(RPK.wuensche()||RPK.stand().offen)||ARK&&(ARK.wuensche()||ARK.stand().offen))}
function wpHole(cx,cy){var p=hole(cx,cy);if(p||cy<0||cy>=SY)return p;if(WPG!==gen){WPS.clear();WPG=gen}var ux=um(cx),k=ux*8192+cy;p=WPS.get(k);if(p)return p;
 p=G.ausschnitt(A,ux,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:ux,cy:cy,daten:p});p._s=null;gelAuf(p,k);if(OFL)OFL.flachen(p,ux,cy);ludFlach(p,ux,cy);if(WPS.size>=24)WPS.delete(WPS.keys().next().value);WPS.set(k,p);return p}
function wegplatz(d,m){var t0=performance.now(),g=gen,W=null,j=null,us=0,max=0,zb=0;function weg(f){m.fehlt=true;m.fehler=f;self.postMessage(m)}
 if(!A||!F||d.gen!=null&&d.gen!==gen)return weg('welt');try{if(!self.AT3WEGPLATZ)importScripts('wegplatz.js'+self.location.search);W=self.AT3WEGPLATZ}catch(x){return weg('datei')}if(W.AUS)return weg('aus');WPS.clear();
 (function takt(){if(g!==gen)return weg('welt');var t=performance.now();rastAn();ludusAn();
  if(!j){if(t-t0<WP_WARTE&&(!NBILD||BELJ))return setTimeout(takt,40);zb=wpBilder();j=W.auftrag({BB:BB,NAT:NAT,NBILD:NBILD,F:F,seed:seed,hole:wpHole,BA:function(){return BA(null)},OT:function(x,y){return OFL?OFL.fuerBild(x,y,BB.TEIL,0,F):null}},+d.x,+d.y,d.mass)}
  var f=j.schritt(),u=(performance.now()-t)*1000;us+=u;if(u>max)max=u;if(!f)return setTimeout(takt,0);
  var dt=performance.now()-t0,bau=j.ergebnis&&j.ergebnis.dinge.some(function(q){return q.art==='bau'})&&(KL&&(KL.wuensche()||KL.stand().offen)||OFL&&OFL.arbeitOffen&&OFL.arbeitOffen());
  if(dt<WP_WARTE&&(wpOffen()||wpBilder()!==zb)||dt<WP_BAU&&bau){rastLaden();arLaden();nachladen();haeuserAn();j=null;return setTimeout(takt,60)}   // Bilder von Rastplatz, Arena oder Posten kommen noch oder kamen mittendrin: noch einmal
  if(j.fehlt)return weg('stelle');var r=j.ergebnis,tr=[r.bild.buffer,r.wer.buffer,r.nass.d.buffer];for(var k in r)m[k]=r[k];m.us=us;m.maxUs=max;self.postMessage(m,tr)})()}
// NK2a (28.12.2026): Kacheln der neuen Nahansicht (gk/nah/maler.js mit seinen Teilen), geladen erst mit der ersten Nahnachricht; ohne ?nk=1 schickt niemand eine. Nachrichten nahkachel, nahton, nahweg;
// nahAlt meldet geänderte Kartenstücke [cx * 8192 + cy], der Hauptkern tauscht dann die Kacheln. Kartenstücke außerhalb des Fensters rechnet nahStueck genauso wie arbeit().
var NAHK=null;
function nahStueck(cx,cy){var k=cx*8192+cy,p=G.ausschnitt(A,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:p});gelAuf(p,k);if(OFL)OFL.flachen(p,cx,cy);ludFlach(p,cx,cy);return p}
function nahAlt(L){if(NAHK&&L&&L.length)NAHK.alt(L.map(function(k){return k|0}))}
function nah(d){if(!A||!F||d.gen!==gen){if(d.b)d.b.close();if(d.art==='nahkachel')self.postMessage({art:'nahkachel',id:d.id,gen:d.gen,st:d.st,ku:d.ku,kv:d.kv,fehlt:1});return}
 if(!NAHK){var Q=self.location.search;if(!self.AT3_64)importScripts('at3-64.js'+Q);importScripts('gk/nah/maler.js'+Q);
  NAHK=self.AT3NAH.kern({laden:function(f){importScripts(f)},Q:Q,A64:self.AT3_64,NAT:NAT,melde:function(m,t){self.postMessage(m,t||[])},gen:function(){return gen},seed:function(){return seed},zone:function(X,Y){return A.zon?A.zon[(Y>>10)*G.GW+(X>>10)]:5},
   stueck:hole,rechne:nahStueck,frei:natFrei,ludus:function(){return LUDW&&LUDW.fest||null}})}
 NAHK.nachricht(d)}
self.onmessage=function(e){var d=e.data;
 if(d.art==='nahkachel'||d.art==='nahton'||d.art==='nahweg'||d.art==='nahdaten'){nah(d);return}   // NK2a, NK8 (nahdaten: Spieldaten für einen Teil des Malers)
 if(d.art==='wegplatz'){wegplatz(d,{art:'wegplatz',id:d.id});return}   // WL1
 if(d.art==='init'){F={pal:d.pal,du:d.du,he:d.he,dunkel:dunkelste(d.pal)};self.postMessage({art:'arten',liste:NAT.ARTEN,bau:BAUB.ARTEN.concat(BRB.ARTEN,WZ?WZ.ARTEN:[])})}
 else if(d.art==='welt'){gen=d.gen;if(NAHK)NAHK.welt();seed=d.seed>>>0;LEB.clear();LEBSIG='';LUD=null;LUDW=null;A=G.ansicht(d.buf.buffer);arAn();if(LBR)ludKombi();   // N8b, LB6, AP3a
SRQ.clear();SCHA=null;SCH.length=0;TEX=TEXD=UEB=RE=null;GRT=GORTE=GR0=EWT=null;GPL=null;ZT=null;EP=0;gtLeeren();miniLeeren();NAMK.clear();WB=d.buf;if(MKE)MKE.nachricht({art:'welt',gen:gen,seed:seed,ans:A});if(OFL)OFL.leeren();if(!OKP&&OK)OK.nachricht({art:'welt',gen:gen,seed:seed,buf:d.buf});st.forEach(function(b){if(lager.length<8)lager.push(b)});st.clear();ortsBedarf();weiter();belagStart()}
 else if(d.art==='blick'){kx=d.kx;ky=d.ky;st.forEach(function(b,k){if(ab((k/8192)|0,kx)>HALB||Math.abs(k%8192-ky)>HALB){st.delete(k);if(lager.length<8)lager.push(b)}});ortsBedarf();weiter()}
 else if(d.art==='markt')marktEin(d.m);   // N15a: Marktkern eingebettet (kein eigener Hintergrundkern)
 else if(d.art==='ortskern'){OKP=d.port;OKP.onmessage=function(e){vomOrtskern(e.data)}}
 else if(d.art==='stadtbild'||d.art==='stadtbildLass'){if(OKE||!OKP)zumOrtskern(d)}   // SD5b: nur ohne eigenen Ortskern
 else if(d.art==='ortskernWeg'){OKP=null;if(OFL)OFL.vergessenAlle();ortsBedarf()}   // Ortskern ausgefallen: ab jetzt eingebettet   // N7a2a: eigener Hintergrundkern für die Ortspläne
 else if(d.art==='natur'){NBILD=NAT.vorbereiten(d.liste,d.grau,d.rand);if(d.bau){var nb=BAUB.ARTEN.length;BBILD=BAUB.vorbereiten(d.bau.slice(0,nb),d.grau,d.rand);BRBILD=BRB.vorbereiten(d.bau.slice(nb,nb+BRB.ARTEN.length),d.grau,d.rand,F&&F.he,F&&F.du);if(WZ)WZB=WZ.vorbereiten(d.bau.slice(nb+BRB.ARTEN.length),d.grau,d.rand)}}   // G4b: Bilder der Naturobjekte (nur übernommene, Rest grau); G5b: Bauteile
 else if(d.art==='gel')beiGel(d)   // N11a1
 else if(d.art==='bau'){if(d.leer){BAU.clear();BRU.clear()}(d.stuecke||[]).forEach(function(e){if(e[1])BAU.set(e[0],e[1]);else BAU.delete(e[0])});(d.bru||[]).forEach(function(e){if(e[1])BRU.set(e[0],e[1]);else BRU.delete(e[0])});nahAlt((d.stuecke||[]).concat(d.bru||[]).map(function(e){return e[0]}))
  if(OFL&&OFL.orte.size){var neuS=[];(d.stuecke||[]).forEach(function(e){var k=e[0];if(bauHat(k)&&OFL.bauGeaendert(k)){var b=st.get(k);if(b){st.delete(k);if(lager.length<8)lager.push(b)}   // N7a2a: Park gewinnt
     var cx=(k/8192)|0,cy=k%8192;neuS.push(k,um(cx-1)*8192+cy);if(cy>0)neuS.push(cx*8192+cy-1)}});if(neuS.length){self.postMessage({art:'ortNeu',gen:gen,stuecke:neuS});OFL.orte.forEach(function(o){var a=stadtAus(o);if(a)self.postMessage({art:'stadtAus',gen:gen,k:o.k,aus:a})});weiter()}}arNeu()}           // G5b: Bau-Kartenstücke (dünn)
 else if(d.art==='strRang'){if(d.gen===gen)srMeldung(d)}   // N15d3
 else if(d.art==='bild'){rastAn();ludusAn();var t=performance.now();if(d.lod>=BB.STUFEN&&d.lod<=FB.MINI_BIS&&A&&F)miniAn();if(d.lod>=BB.STUFEN&&A&&F)groeAn();var r=d.gen!==gen||!F?null:d.lod>=BB.STUFEN?(A?FB.kachel(G,A,seed,d.x0,d.y0,d.lod,F,d.lod>=FB.U_AB?ueb():null,reiche()):null):BB.bild(hole,d.x0,d.y0,d.lod,F,NBILD?{N:NAT,seed:seed,BILD:NBILD}:null,BA(d.offen),OFL?OFL.fuerBild(d.x0,d.y0,BB.TEIL<<d.lod,d.lod,F):null),m={art:'bild',gen:d.gen,nv:d.nv,key:d.key,x0:d.x0,y0:d.y0,lod:d.lod};
  if(!r){m.fehlt=true;self.postMessage(m);return}
  m.w=r.w;m.h=r.h;m.ox=r.ox;m.oy=r.oy;m.natur=r.natur;m.bau=r.bau||0;m.ort=r.ort||0;m.ortBoden=r.ortBoden||0;m.rast=r.rast||0;m.us=(performance.now()-t)*1000;nachladen();haeuserAn();rastLaden();ludusLaden();arLaden();if(AR)m.arena=AR.stand();
  if(BMP)createImageBitmap(new ImageData(new Uint8ClampedArray(r.px.buffer),r.w,r.h)).then(function(b){m.bmp=b;self.postMessage(m,[b])},function(){BMP=false;m.buf=r.px;self.postMessage(m,[r.px.buffer])});
  else{m.buf=r.px;self.postMessage(m,[r.px.buffer])}}
 else if(d.art==='feld'){var fd=BB.feld(hole,d.px,d.py),ob=NBILD&&A?NAT.treffer(hole,d.px,d.py,seed,NBILD,BB.sicht,fd&&fd.xu,fd&&fd.y,natFrei()):null;
  if(BAU.size&&BBILD&&A){var bt=BAUB.treffer(holeBau,hole,BB.sicht,d.px,d.py,BBILD,d.offen&&d.offen.length?new Set(d.offen):null,fd&&fd.xu,fd&&fd.y);   // G5b: Bauteil vor oder hinter der Natur?
   if(bt&&(!ob||bt.tief>=(ob.x+ob.y)*4+1))ob=bt;var bf=fd&&fd.x!=null?BAUB.feld(holeBau,fd.x,fd.y):null;if(bf){fd.bau=bf}else if(bt&&bt.raum&&fd)fd.bau=BAUB.feld(holeBau,bt.x,bt.y)||{raum:bt.raum,art:0,zustand:bt.zustand}}
  if(BAU.size&&fd&&fd.x!=null&&!fd.bau){var ga=holeBau(fd.x>>6,fd.y>>6),gv=ga&&ga.length>32768?ga[32768+(((fd.y&63)<<6)|(fd.x&63))]:0;if(gv)fd.bweg=[gv&7,(gv>>4)&3]}   // G6a: gebauter Weg
  if(WZ&&BAU.size&&fd&&fd.x!=null&&!fd.bau&&!(d.lod>1)){var kz=WZ.bei(holeBau,fd.x,fd.y,BB.WX);if(kz&&(!ob||kz.selbst)){var ki=WZ.ARTEN.indexOf(kz.id);ob={id:kz.id,ersatz:!!(WZB&&WZB[ki]&&WZB[ki].ersatz),klein:1,x:kz.x,y:kz.y}}}   // N12c2b2b: Kleinzeug am Weg antippen
  if(N7B2&&fd&&fd.x!=null&&!fd.bau&&OFL&&OFL.ortBei){var sk=OFL.ortBei(fd.x,fd.y);if(sk!=null){fd.stadt=stadtInfo(sk);var oh=fd.stadt&&woL()?OFL.orte.get(sk):null,hb=oh?WO.hausBei(oh,fd.x,fd.y,BB.WX):null;if(hb)fd.haus=hb}}   // N9a2: Wohnhaus unter dem Finger   // N7b2: Feld in einem Ort → Stadtkarte
  if(N7E3&&fd&&fd.stadt&&OFL&&OFL.orte){var hf=hafenBei(OFL.orte.get(fd.stadt.k),fd.x,fd.y);if(hf)fd.hafen=hf}   // N7e3: Hafen (Kai, Mole, Steg, Hafenbau) → Umschlag
  var nu=d.flach&&self.NKUMLAND?self.NKUMLAND.treffer(d.flach[0],d.flach[1]):null;   // NK10: Haltepunkt oder Arena im flachen Bild der neuen Nahansicht
  if(nu&&!(fd&&fd.bau)){if(ob&&(ob.x==null||Math.abs(ob.x-nu.x)>12||Math.abs(ob.y-nu.y)>12||nu.tief>=ob.x+ob.y))ob=null;if(!ob){fd=fd&&fd.x!=null?fd:{};fd.x=((nu.x%BB.WX)+BB.WX)%BB.WX;fd.y=nu.y;delete fd.stadt;if(nu.rast)fd.obj=nu.rast;
    if(nu.arena){arInfo(nu.arena).then(function(i){fd.arena=i;self.postMessage({art:'feld',id:d.id,feld:fd})},function(){self.postMessage({art:'feld',id:d.id,feld:fd})});return}self.postMessage({art:'feld',id:d.id,feld:fd});return}}
  if(N7E1&&fd&&fd.x!=null&&!fd.bau){rastAn();if(RP){var rt=RP.treffer(d.px,d.py,fd.xu,fd.y);if(rt&&(!ob||ob.tief==null&&rt.tief>=ob.x+ob.y))ob=rt}}   // N7e1: Rastplatz vor der Natur?
  if(AR&&fd&&fd.x!=null&&!fd.bau){var at=AR.treffer(d.px,d.py,fd.xu,fd.y);   // AP3a: Arena-Park vor der Natur?
   if(at&&(!ob||at.tief>=(ob.tief!=null?ob.tief:ob.x+ob.y))){arInfo(at.l).then(function(i){fd.arena=i;self.postMessage({art:'feld',id:d.id,feld:fd})},function(){self.postMessage({art:'feld',id:d.id,feld:fd})});return}}
  if(fd&&ob)fd.obj=ob;else if(ob)fd={obj:ob};
  self.postMessage({art:'feld',id:d.id,feld:fd})}
 else if(d.art==='ludus'){if(d.gen===gen){LUDW=d;ludusAn()}}   // LB6: Startplatz und feste Objekte für das Ludusbild
 else if(d.art==='spieltag')spieltag(d.tag);   // N7c2
 else if(d.art==='scharf')scharfListe(d);   // N7h1
 else if(d.art==='gscharf')gscharf(d);   // N7h3
 else if(d.art==='wahl')wahl(d);
 else if(d.art==='messNeu'){if(OFL&&OFL.messNeu)OFL.messNeu()}   // N7a2b3: Messfeld „Reset“
 else if(d.art==='reiche'){REI=!!d.an;EI=d.an&&d.ei&&d.ei.s>=0?{s:d.ei.s|0,hl:d.ei.hl|0,plaetze:d.ei.plaetze||[]}:null;RE=null;SCHA=null;SCH.length=0;TEX=TEXD=null;gtLeeren()}   // N4c1: Knopf „Realms“; die Karte verwirft ihre Fernbilder selbst
 else if(d.art==='start'){self.postMessage({art:'start',gen:gen,platz:A?startplatz():null})}};
