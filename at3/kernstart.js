// WAS DIE DATEI TUT: Anschluss des Hauptkerns an den Spielkern von Arena Theory 3.0 (Schritt G2). Startet den Weltkern (weltkern.js) und die
// Helferkerne (helfer.js), verbindet beide über direkte Leitungen und reicht danach nur noch Befehle hin und Zahlenfelder zurück.
// G5a: Bau-Befehle gehen wie alle Befehle über H.befehl; opt.beiBau meldet Bau-Zähler, Gold und Ergebnisse (nur bei Änderung).
// G3: opt.stand startet die Welt aus einem Spielstand, H.stand() holt den Zustand zum Speichern.
// Kerne: Der Hauptkern rechnet hier nichts. Ohne Hintergrundkerne oder bei Ausfall eines Kerns hält das Spiel kontrolliert an (beiAusfall),
// es wird nichts auf den Hauptkern verlagert. Benutzt vom Spiel (spiel.js, erst nach dem ersten Bild geladen) und von der Kernprobe im Master-Editor.
(function(){
'use strict';
var V='dd67d9dd', BASIS=(document.currentScript&&document.currentScript.src||'').replace(/[^/]*$/,''), KOPF=16;
// Zahl der Helferkerne: gemeldete Kerne minus Hauptkern und Weltkern, höchstens 4 (Startwert, MK1 misst nach), bei 2 oder weniger Kernen keiner.
function helferZahl(kerne){kerne=kerne|0;return kerne<=2?0:Math.min(4,kerne-2)}

function starten(opt){opt=opt||{};
 var Z={laeuft:false,fehler:null,helfer:0,tick:0,tempo:1,einheiten:0,verloren:0,wartet:false,version:0,offen:0,gesamt:0,ueber:false,selbst:0,fremd:0,
  tickUs:0,p95Us:0,mittelUs:0,bilder:0,abgelehnt:0,bauZaehler:0,gold:0,baustellen:0}, welt=null, hs=[], nr=0, frage=0, wartend={}, tot=false;
 function ausfall(g){if(tot)return;tot=true;Z.laeuft=false;Z.fehler=g;aufraeumen();if(opt.beiAusfall)opt.beiAusfall(g)}
 function aufraeumen(){document.removeEventListener('visibilitychange',sicht);try{welt&&welt.terminate()}catch(e){}hs.forEach(function(h){try{h.terminate()}catch(e){}});welt=null;hs=[]}
 function sicht(){if(welt)welt.postMessage({art:'sichtbar',an:document.visibilityState!=='hidden'})}
 var H={zustand:Z,
  befehl:function(art,wert){if(!welt)return -1;welt.postMessage({art:'befehl',nr:nr,befehl:art,wert:wert});return nr++},
  // G3: Zustand für den Spielstand an einer Tickgrenze holen ({stand, tick, abdruck, ms})
  stand:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'stand',id:id,pack:!!(o&&o.pack)})})},   // SB9: o.pack = im Weltkern packen (standpack.js)
  abdruck:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'abdruck',id:id})})},
  lauf:function(seed,befehle,bis){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'lauf',id:id,seed:seed,befehle:befehle,bis:bis})})},
  // Riesenwelt-Probe (MK1): Spielstandgröße und Speicher beim Weltkern erfragen
  rwStand:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'rwStand',id:id})})},
  // Weltgenerator (W1a): Bilddaten für die Weltansicht im Master-Editor an- und abschalten, Stückpuffer nach dem Zeichnen zurückgeben
  wsAn:function(an,nurErde){if(welt)welt.postMessage({art:'wsAn',an:!!an,nurErde:!!nurErde})},   // G4a: nurErde für die Spielkarte
  wsZurueck:function(buf){if(welt&&buf&&buf.buffer.byteLength)welt.postMessage({art:'wsPuffer',buf:buf},[buf.buffer])},
  // G5b: Bauvorschau (bau.js pruefen im Weltkern, ändert nichts): {ok, grund, kosten, felder, …}
  glaDaten:function(wo){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'glaDaten',id:id,wo:wo})})},      // G9c1
  wegelager:function(o){return H.glaDaten(Object.assign({wegelager:1},o||{}))},      // WL3 (WL10: {stueck:1} = dazu das Kartenstück): Bande an der Straße mit Fund, Gruppe, Kämpfern, Versteck (null = noch nie eine)
  raubzug:function(o){return H.glaDaten(Object.assign({raubzug:1},o||{}))},      // RZ1 (RZ8: {stueck:1} = dazu das Kartenstück): Raubzug mit Ziel, Trupp, Karren, Platz, Berichten, im Kampf mit Kämpfern (null = noch nie einer)
  nacht:function(){return H.glaDaten({nacht:1})},      // NA2: Einsatz der Nachtarbeit mit Haus, Nacht N, Kampf und Kämpfern (null = noch nie einer)
  album:function(){return H.glaDaten({album:1})},      // CE1: Tieralbum mit allen Arten und Haken; nur die Prozentzahl: glaDaten({album:2})
  haehne:function(){return H.glaDaten({haehne:1})},      // HU2: Hahnenhof: Tagesangebot, eigene Hähne (schlank), Gefallene, letzte Quittung (null = abgeschaltet)
  tiertraining:function(){return H.glaDaten({tiertraining:1})},      // BT2: Tiere mit Freigabe, Gesundheit und Gelerntem, Paare des Tages, letzter Trainingstag (null = abgeschaltet)
  suche:function(o){return H.glaDaten(Object.assign({suche:1},o||{}))},      // TF3a: Suchtrupp mit Fund, Tieren und Kämpfern ({stueck:1} = dazu das Kartenstück des Fundorts)
  suchGebiete:function(klasse,von,bis){return H.glaDaten({gebiete:{klasse:klasse,von:von,bis:bis}})},      // TF3a: bis sechs Vorschläge, der beste zuerst
  lagerhalle:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'lagerhalleDaten',id:id,o:o||{}})})},      // LH1: Frage an die Lagerhalle {was:'uebersicht'|'liste'|'ware'|'tage'|'preise', …}; null mit ?lh=0
  lagerDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'lagerDaten',id:id})})},      // LB3
  marktBesucher:function(){return new Promise(function(ok){if(!welt)return ok([]);var id=++frage;wartend[id]=function(d){ok(d.besucher)};welt.postMessage({art:'marktBesucher',id:id})})},      // MV1
  schaulustige:function(){return new Promise(function(ok){if(!welt)return ok([]);var id=++frage;wartend[id]=function(d){ok(d.besucher)};welt.postMessage({art:'schaulustige',id:id})})},      // TD9: Form wie marktBesucher, dazu sw:1
  fuhren:function(){return new Promise(function(ok){if(!welt)return ok([]);var id=++frage;wartend[id]=function(d){ok(d.fuhren||[1,2,3,4,5].map(function(n){return{nr:n,stand:0,art:'',ort:-1,ortName:'',ladung:[],zieher:null,ab:0,an:0,zurueck:0,gold:0,grund:'',tot:0,voll:0,platz:-1,kenn:0}}))};welt.postMessage({art:'fuhren',id:id})})},      // MV2: die fünf Karren
  ochsen:function(){return new Promise(function(ok){if(!welt)return ok({tiere:[],stall:{boxen:[],pferch:[],max:[5,2]}});var id=++frage;wartend[id]=function(d){ok(d.ochsen||{tiere:[],stall:{boxen:[],pferch:[],max:[5,2]}})};welt.postMessage({art:'ochsen',id:id})})},      // MV7a: alle gefangenen Rinder mit Wohnort und ST19-Werten
  fuhrZiele:function(){return new Promise(function(ok){if(!welt)return ok({ziele:[],grenzen:null});var id=++frage;wartend[id]=function(d){ok({ziele:d.ziele,grenzen:d.grenzen})};welt.postMessage({art:'fuhrZiele',id:id})})},      // MV2: Orte, zu denen ein Karren fahren kann
  koepfe:function(){return new Promise(function(ok){if(!welt)return ok([]);var id=++frage;wartend[id]=function(d){ok(d.koepfe)};welt.postMessage({art:'koepfeFrage',id:id})})},      // MV13a: Köpfe aus der Arena, die wertvollsten zuerst
  kopf:function(nr){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.kopf)};welt.postMessage({art:'koepfeFrage',id:id,kopf:nr|0})})},      // MV13a: Karte des Kriegers
  waffenstandDaten:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'waffenstandDaten',id:id,o:o||{}})})},      // WK1
  hunderennen:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'hunderennenDaten',id:id})})},      // HR2: Hunderennen: nächstes Rennen, laufendes Turnier mit Tafel, offener Lauf, letztes Ergebnis (null = abgeschaltet)
  tierturnier:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'tierturnierDaten',id:id})})},      // TK10: Tierturnier: nächster Termin, laufendes Turnier mit Ringen, offener Kampf, letztes Ergebnis (null = abgeschaltet)
  rennstall:function(hund){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'rennstallDaten',id:id,hund:hund||''})})},      // HR3: Hunderennen: alle Hunde mit Frische und Rennwerten, Pläne und letzte Quittung, mit Kennung Plan, Buch und Sperre eines Hunds (null = abgeschaltet)
  tierstall:function(tier){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'tierstallDaten',id:id,tier:tier||''})})},      // TK8: Tierturniere: alle Tiere, Pläne und letzte Quittung, mit Kennung Plan, Buch und Sperre eines Tiers (null = abgeschaltet)
  turnierDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'turnierDaten',id:id})})},      // TR1: offener Turnierkampf (arenaturnier.js daten), null = keiner
  scoutDaten:function(pid){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'scoutDaten',id:id,pid:pid|0})})},      // TS2: Kaderblick des Talentscouts (talentscout.js blick), mit pid die Seite eines Manns (mann); null = abgeschaltet
  scoutTun:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage(Object.assign({},o,{art:'scoutTun',id:id}))})},      // TS9, TS10: Umsetzer des Talentscouts fragen: {was:'liste', wahl} | {was:'stand'} | {was:'fabian'} | {was:'faellig'} (scouttun.js auskunft)
  bogenDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'bogenDaten',id:id})})},      // BS5: Bogenturnier mit allem, was das Bild braucht (bogenturnier.js daten), null = noch keins
  diebeDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'diebeDaten',id:id})})},      // TD1: Plätze, Griffe, Regal, Sammelbuch, Männer nach Können
  schatz:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'schatzDaten',id:id})})},      // SC2: Bild der Schatzkammer (AT3SCHATZ.bild); null mit ?sc=0. Neu fragen nur beim Ereignis at3:kassenbuch
  kassenbuch:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'kassenbuchDaten',id:id,o:o||{}})})},      // FI1: Frage ans Kassenbuch {was:'bild'|'quelle'|'waren', tage, id}; null mit ?fi=0
  termine:function(von,tage){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'termineDaten',id:id,von:von,tage:tage})})},      // MA2: {tag, liste:[Termin], briefe:[Termin], zuege} aus termine.js (von = erster Spieltag, tage höchstens 30); null mit ?ma=0
  komiteeDaten:function(was,wen){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'komiteeDaten',id:id,was:was,wen:wen})})},      // KO2: ('vortrag', id) · ('stand'[, zielId]) · ('archiv') · ('tage', 'gold'); null mit ?ko=0
  malerDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'malerDaten',id:id})})},      // ML1: Staffeleien, Zaun, Album, Männer nach Potenzial
  schmiedDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'schmiedDaten',id:id})})},      // WS2
  berichtDaten:function(){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.daten)};welt.postMessage({art:'berichtDaten',id:id})})},      // LB2
  wildAn:function(an){if(welt)welt.postMessage({art:'wildAn',an:!!an})},      // T1b: Wildtiere im Sichtbereich an die Karte (nur bei Änderung)
  tierProfil:function(id){return new Promise(function(ok){if(!welt)return ok(null);var q=++frage;wartend[q]=function(d){ok(d.profil)};welt.postMessage({art:'tierProfil',id:q,tier:id})})},      // T1b: Tierprofil
  bruPruefen:function(w,an){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'bruPruefen',id:id,wert:w||null,anfang:an||null})})},   // N11b3b: Geisterstück und Anfang (bruecke.js pruefen/anfang/info)
  gelPruefen:function(w){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.erg)};welt.postMessage({art:'gelPruefen',id:id,wert:w})})},   // N11a1: Geländevorschau
  leute:function(d){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage,m={};for(var x in d)m[x]=d[x];m.art='leute';m.id=id;wartend[id]=ok;welt.postMessage(m)})},      // N9b: Leute eines Orts (stadtleute.js im Weltkern; Fragen ort, geb, seite, person)
  strasseInfo:function(k){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.info)};welt.postMessage({art:'strasseInfo',id:id,k:k|0})})},      // N15d3: Verkehr und Rang einer Straße
  reiseOrt:function(k){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'reiseOrt',id:id,k:k|0})})},      // N13b: Reisende eines Orts
  verkehr:function(r){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'verkehr',id:id,x0:r.x0,w:r.w,y0:r.y0,y1:r.y1})})},      // N13d1: Reisen im Kartenausschnitt
  verkehrInfo:function(platz,kenn){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.info)};welt.postMessage({art:'verkehrInfo',id:id,platz:platz|0,kenn:kenn|0})})},      // N13d1: Auskunft beim Antippen
  reiseInfo:function(plaetze){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'reiseInfo',id:id,plaetze:plaetze||[]})})},      // N13a: Zähler und Lage einzelner Reisen
  komplett:function(d){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'komplett',id:id,x:d.x|0,y:d.y|0,sperr:d.sperr||[],start:d.start||null,ohne:d.ohne||[],tausch:d.tausch||null,schieb:d.schieb||null})})},      // N12e1: Plan der ersten Stufe für den Komplettbau
  einflussRand:function(v){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'einflussRand',id:id,v:v==null?null:v})})},      // N17b: Rand des Einflussbereichs
  versetzPruefen:function(w){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'versetzPruefen',id:id,was:w.was,x:w.x,y:w.y,b:w.b})})},      // N12gbb: Geist beim Versetzen
  anschluss:function(o){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;var m={art:'anschluss',id:id};if(o&&typeof o.ziel==='string')m.ziel=o.ziel;welt.postMessage(m)})},      // N12gb: Anschlussvorschlag der Anlage; SB10: {ziel:'lup'} = Gebäude mit Tür
  einzel:function(d){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'einzel',id:id,bid:String(d.bid||''),x:d.x|0,y:d.y|0,sperr:d.sperr||[],nicht:d.nicht||[],hand:d.hand||null,pb:d.pb|0})})},      // N12fb: Standort für ein einzelnes Gebäude
  masterpark:function(d){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'masterpark',id:id,x:d.x|0,y:d.y|0,sperr:d.sperr||[],start:d.start||null,ohne:d.ohne||[],geist:d.geist|0})})},      // N12d2c1: Masterplan im echten Park (Weltkern, ändert nichts)
  lastpark:function(d){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'lastpark',id:id,K:d.K|0,x:d.x|0,y:d.y|0})})},      // N12e0a: Riesenpark als Probewelt (nur ?nosave&lasttest)
  pfadsinn:function(r){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=ok;welt.postMessage({art:'pfadsinn',id:id,welt:r||true})})},      // N12c2b2: Path sense über die gebaute Wegschicht (nichts ändert sich)
  bauPruefen:function(w){return new Promise(function(ok){if(!welt)return ok(null);var id=++frage;wartend[id]=function(d){ok(d.erg)};welt.postMessage({art:'bauPruefen',id:id,wert:w})})},
  // N7a4a2: Kanal vom Ortskern der Karte zum Weltkern (Sperrkarten für die Wegsuche); null = Weltkern rechnet eingebettet
  ortskern:function(port){if(!welt)return;if(port)welt.postMessage({art:'ortskern',port:port},[port]);else welt.postMessage({art:'ortskern',port:null})},
  ortskernWeg:function(){if(welt)welt.postMessage({art:'ortskernWeg'})},
  testAusfall:function(wo){var w=wo==='helfer'?hs[0]:welt;if(w)w.postMessage({art:'testAusfall'})},
  ende:function(){tot=true;Z.laeuft=false;aufraeumen()}};
 // MV2: Steht ein Karren am Ziel, handelt der Marktkern für ihn (fuhren.js bedienen, erst dann geladen)
 var fuLad=0,fuM=null;function fuhrBedienen(m){fuM=m;var F=window.AT3FUHREN;if(F){F.bedienen(m,H);return}if(!m||!m.frage.length||fuLad)return;fuLad=1;var s=document.createElement('script');s.src=BASIS+'fuhren.js?v='+V;
  s.onload=function(){if(window.AT3FUHREN)window.AT3FUHREN.bedienen(fuM,H)};s.onerror=function(){setTimeout(function(){fuLad=0;fuhrBedienen(fuM)},5000)};document.head.appendChild(s)}
 // RZ7: Steht der Raubzug am Markt oder weiß der beraubte Markt noch nichts, handelt der Marktkern (raubmarkt.js, erst dann geladen)
 var rzLad=0,rzM=null;function raubBedienen(m){rzM=m;var F=window.AT3RAUBMARKT;if(F){F.bedienen(m,H);return}if(!m||!m.frage&&!(m.fehlt&&m.fehlt.length)||rzLad)return;rzLad=1;var s=document.createElement('script');s.src=BASIS+'raubmarkt.js?v='+V;
  s.onload=function(){if(window.AT3RAUBMARKT)window.AT3RAUBMARKT.bedienen(rzM,H)};s.onerror=function(){setTimeout(function(){rzLad=0;raubBedienen(rzM)},5000)};document.head.appendChild(s)}
 // PM2: Hat der Intrigenplaner Aufträge für den Markt, trägt sie der Bote hin (komitee/intrigen/bote.js, erst dann geladen)
 var pmLad=0,pmM=null;function pmBedienen(m){pmM=m;var F=window.AT3PMBOTE;if(F){F.bedienen(m,H);return}if(!m||pmLad)return;pmLad=1;var s=document.createElement('script');s.src=BASIS+'komitee/intrigen/bote.js?v='+V;
  s.onload=function(){if(window.AT3PMBOTE)window.AT3PMBOTE.bedienen(pmM,H)};s.onerror=function(){setTimeout(function(){pmLad=0;pmBedienen(pmM)},5000)};document.head.appendChild(s)}
 // TF3a: at3:suche bei jeder Änderung, dazu at3:mission (aus, heim) wie missionen.js für den Auszug durchs Tor (SL9)
 var suZug;function suchMeldung(m){var t=m&&m.trupp,s=function(n,d){try{window.dispatchEvent(new CustomEvent(n,{detail:d}))}catch(x){}};s('at3:suche',m);
  if(suZug&&(!t||t.q!==suZug.q)){var l=m&&m.letzt;s('at3:mission',{art:'search-wilds',phase:'heim',ids:suZug.ids,fang:0,beute:l&&l.q===suZug.q?l:null,q:suZug.q,ziel:suZug.klasse})}
  if(t&&(!suZug||suZug.q!==t.q))s('at3:mission',{art:'search-wilds',phase:'aus',ids:t.ids.slice(),fang:0,beute:null,q:t.q,ziel:t.klasse,schon:suZug===undefined&&t.ab>0&&t.st>1});suZug=t||null}
 if(typeof Worker==='undefined'||typeof MessageChannel==='undefined'){setTimeout(function(){ausfall('no background cores')},0);return H}
 try{
  var n=opt.helfer==null?helferZahl(navigator.hardwareConcurrency||1):opt.helfer, ports=[];
  welt=new Worker(BASIS+'weltkern.js?v='+V+(/[?&]s6=0(?![0-9])/.test(location.search)?'&s6=0':'')/* S6 */+(/[?&]nosave/.test(location.search)&&/[?&]n18gold=1/.test(location.search)?'&nosave&n18gold=1':'')+(/[?&]nosave/.test(location.search)&&/[?&]n18klon=1/.test(location.search)?'&n18klon=1':'')+(location.search.match(/[?&]((sd|tr|ce1?|kh0?|n17b|n15d3|n18a|n18c1|n18b2|n18b|n10c2b2c|n10c2b2|n10c2b|n10c2|hundeHetzen|n10b2|n10b|n15b2c|n2[bcd]|n4b|ar1b|n7a4a2|n7a4b1|n7a5a0|n7a5a2b|n7a5a3a|n7a5a3b|n7a5a3b2|n7a5a3b0|n7a5a3c1|n7a5a3c2|n7a5b1|n7a5d|n7a5e2?|n7a5f|t1a|t1b|n12cb|n12e|n12e2|n12e2b|n5d|n7d2b|n7e1|n7e2a|n7e2b|n11a3|n7d3b|n7e3|sb25|sb26|sb27|ug5b|ug2b|ug4b|ug4a|ug4|ug2a|ug5a|ug|lb1a|lb2|ap|ap0|ap4|ap6|ap7|ap11|ap12|ap3|ap3a|ap3b|lb4|lb6|lb7a|lb7|ludus4|lb)=0)/g)||[]).join('').replace(/\?/g,'&')+(location.search.match(/[?&](n15e3b?=0|n15e4c=0|b4=0|b8=0|b10=0|b19=0|apoFrei=1)/g)||[]).join('').replace(/\?/g,'&')+(/[?&]park=1\b/.test(location.search)?'&park=1':'')+(location.search.match(/[?&]kh[1-9]\d?[ab]?=0\b/g)||[]).join('').replace(/\?/g,'&')/* KH2: ?kh1=0 bis ?kh11=0 */+TFAUS()+HUAUS()+BOAUS()+BTAUS()+TKAUS()+HRAUS()+WLAUS()+NAAUS()+MLAUS()+TDAUS()+RZAUS()+BWAUS()+(/[?&]lw3a=0/.test(location.search)?'&lw3a=0':'')+(/[?&]namen=0/.test(location.search)?'&namen=0':'')+LWAUS()+WSAUS()+((location.search||'').match(/[?&]fi[0-9]*=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')/* FI1: ?fi=0, ?fi<n>=0 */+((location.search||'').match(/[?&]sc[0-9]*=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')/* SC2: ?sc=0, ?sc<n>=0 */+((location.search||'').match(/[?&]((ko[0-9]*|ma|pm[0-9]*)=0|pm7=1)(?![0-9])/g)||[]).join('').replace(/\?/g,'&')/* KO2: ?ko=0, ?ko<n>=0, ?ma=0 (Phase MA), PM2: ?pm=0, ?pm<n>=0 */+((location.search||'').match(/[?&]ts[0-9]*=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')/* TS2: ?ts=0, ?ts<n>=0 */+(/[?&]pm13=1(?![0-9])/.test(location.search)?'&pm13=1':'')/* PM13: erst mit ?pm13=1 */);      // N15e3b: Apotheke-Schalter auch im Weltkern · LB1a: ?lb1a=0, ?lb=0 · B8, B10   // N10c2b1: auch ?n10c2b/n10c2/hundeHetzen=0 (Meute) · N11a3: auch ?n11a3=0 · N7e2b: auch ?n5d/n7d2b/n7e1/n7e2a/n7e2b=0 (Rastplätze in der Sperrkarte des eingebetteten Ortskerns) · Notausschalter ?n2b=0, ?n2c=0, ?n2d=0, ?n4b=0 an die Kerne (N2d: vorher nur n2b; T1a: ?t1a=0)
  welt.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();ausfall('world core failed')};
  for(var i=0;i<n;i++){var h=new Worker(BASIS+'helfer.js?v='+V+(location.search.match(/[?&](n2[bcd]|n4b|n7a5a0|n7a5a3b0|n7d3b)=0/g)||[]).join('').replace(/\?/g,'&')),k=new MessageChannel();
   h.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();ausfall('helper core failed')};
   h.postMessage({art:'port',port:k.port2},[k.port2]);ports.push(k.port1);hs.push(h)}
  welt.onmessage=function(e){var d=e.data;
   if(d.art==='bild'){var b=d.buf;Z.tick=b[0];Z.tempo=b[1];Z.tickUs=b[2];Z.einheiten=b[3];Z.helfer=b[4];Z.verloren=b[5];Z.wartet=!!b[6];Z.version=b[7];Z.offen=b[9];
    Z.gesamt=b[10];Z.ueber=!!b[11];Z.selbst=b[12];Z.fremd=b[13];Z.p95Us=b[14];Z.mittelUs=b[15];Z.bilder++;
    if(opt.beiBild)try{opt.beiBild(Z,b,KOPF,b[8])}catch(x){}
    if(welt)welt.postMessage({art:'puffer',buf:b},[b.buffer])}
   else if(d.art==='bereit'){Z.laeuft=true;Z.helfer=d.helfer;if(opt.beiBereit)opt.beiBereit(Z)}
   else if(d.art==='abgelehnt'){Z.abgelehnt++;if(opt.beiAbgelehnt)try{opt.beiAbgelehnt(d)}catch(x){}}
   else if(d.art==='karren'){if(opt.beiKarren)try{opt.beiKarren(d)}catch(x){}}   // G6c: Karren nach jedem Takt (solange es welche gibt)
   else if(d.art==='personen'){if(opt.beiPersonen)try{opt.beiPersonen(d)}catch(x){}}   // G7: Arbeiter nach jedem Takt
   else if(d.art==='besucher'){if(opt.beiBesucher)try{opt.beiBesucher(d)}catch(x){}}   // AR2b: Zuschauer der großen Arena nach jedem Takt (solange es welche gibt)
   else if(d.art==='wild'){if(opt.beiWild)try{opt.beiWild(d)}catch(x){}}   // T1b: Wildtiere der sichtbaren Kartenstücke (nur bei Änderung)
   else if(d.art==='tiersperre'){if(opt.beiTiersperre)try{opt.beiTiersperre(d)}catch(x){}}   // NK14b1: gesperrte Felder für den Tierkern (nur bei Änderung)
   else if(d.art==='tiere'){if(opt.beiTiere)try{opt.beiTiere(d)}catch(x){}}   // G8: Rehe nach jedem Takt (solange es welche gibt)
   else if(d.art==='waren'){if(opt.beiWaren)try{opt.beiWaren(d)}catch(x){}}   // G7: Bestände und Aufträge, nur bei Änderung
   else if(d.art==='hebel'){if(opt.beiHebel)try{opt.beiHebel(d)}catch(x){}}   // N16a: Wirtschaftshebel, nur bei Änderung
   else if(d.art==='lupanar'){if(opt.beiLupanar)try{opt.beiLupanar(d)}catch(x){}}   // N10e2b: Lupanar, nur bei Änderung
   else if(d.art==='komplettbau'){if(opt.beiKomplett)try{opt.beiKomplett(d)}catch(x){}}   // N12e1: Komplettbau, nur bei Änderung
   else if(d.art==='scout'){Z.scout=d.meld;try{window.dispatchEvent(new CustomEvent('at3:scout',{detail:d.meld}))}catch(x){}}   // TS2: Talentscout, nur bei Änderung
   else if(d.art==='gladiatoren'){if(opt.beiGladiatoren)try{opt.beiGladiatoren(d)}catch(x){}}   // G9c1: Gladiatoren und Sklavenmarkt, nur bei Änderung
   else if(d.art==='waffenstand'){Z.waffenstand=d.meld;try{window.dispatchEvent(new CustomEvent('at3:waffenstand',{detail:d.meld}))}catch(x){}}   // WK1: Waffenstand, nur bei Änderung
   else if(d.art==='koepfe'){Z.koepfe=d.meld;try{window.dispatchEvent(new CustomEvent('at3:koepfe',{detail:d.meld}))}catch(x){}}   // MV13a: Köpfe, nur bei Änderung
   else if(d.art==='herausforderung'){Z.herausforderung=d.meld;try{window.dispatchEvent(new CustomEvent('at3:herausforderung',{detail:d.meld}))}catch(x){}}   // AP12
   else if(d.art==='arenaturnier'){Z.arenaturnier=d.meld;try{window.dispatchEvent(new CustomEvent('at3:arenaturnier',{detail:d.meld}))}catch(x){}}   // TR1: Turniere in fremden Arenen, nur bei Änderung
   else if(d.art==='bogenturnier'){Z.bogenturnier=d.meld;try{window.dispatchEvent(new CustomEvent('at3:bogenturnier',{detail:d.meld}))}catch(x){}}   // BS5: Bogenturniere, nur bei Änderung
   else if(d.art==='maler'){Z.maler=d.meld;try{window.dispatchEvent(new CustomEvent('at3:maler',{detail:d.meld}))}catch(x){}}   // ML1: Maler am Markt, nur bei Änderung (zustand.maler)
   else if(d.art==='diebe'){Z.diebe=d.meld;try{window.dispatchEvent(new CustomEvent('at3:diebe',{detail:d.meld}))}catch(x){}}   // TD1: Taschendiebe, nur bei Änderung (zustand.diebe)
   else if(d.art==='lager'){Z.lager=d.meld;try{window.dispatchEvent(new CustomEvent('at3:lager',{detail:d.meld}))}catch(x){}}   // LH1: Lager {n, sorten, wert}, nur bei Änderung
   else if(d.art==='fuhren'){Z.fuhren=d.meld;fuhrBedienen(d.meld);try{window.dispatchEvent(new CustomEvent('at3:fuhren',{detail:d.meld}))}catch(x){}}   // MV2: Karren, nur bei Änderung
   else if(d.art==='wegelager'){Z.wegelager=d.meld;try{window.dispatchEvent(new CustomEvent('at3:wegelager',{detail:d.meld}))}catch(x){}}   // WL3: Bande, nur bei Änderung
   else if(d.art==='raubzug'){Z.raubzug=d.meld;raubBedienen(d.meld);try{window.dispatchEvent(new CustomEvent('at3:raubzug',{detail:d.meld}))}catch(x){}}   // RZ1: Raubzug, nur bei Änderung
   else if(d.art==='kerker'){Z.kerker=d.meld;try{window.dispatchEvent(new CustomEvent('at3:kerker',{detail:d.meld}))}catch(x){}}   // BG2: Kerkerbuch, nur bei Änderung (zustand.kerker)
   else if(d.art==='bossquest'){Z.bossquest=d.meld;try{window.dispatchEvent(new CustomEvent('at3:bossquest',{detail:d.meld}))}catch(x){}}   // BO0: Geschichte der zehn Bosse, nur bei Änderung (zustand.bossquest)
   else if(d.art==='buecher'){try{window.dispatchEvent(new CustomEvent('at3:buecher',{detail:{tag:d.tag,l:d.l}}))}catch(x){}}   // I16b: Lügenbücher, nur bei Änderung
   else if(d.art==='komitee'){Z.komitee=d.meld;try{window.dispatchEvent(new CustomEvent('at3:komitee',{detail:d.meld}))}catch(x){}}   // KO2: Komitee, nur bei Änderung (zustand.komitee)
   else if(d.art==='manager'){Z.manager=d.meld;try{window.dispatchEvent(new CustomEvent('at3:manager',{detail:d.meld}))}catch(x){}}   // MA7: Pläne von Quintus, nur bei Änderung (zustand.manager)
   else if(d.art==='pm'){pmBedienen(d.meld);try{window.dispatchEvent(new CustomEvent('at3:pm',{detail:d.meld}))}catch(x){}}   // PM2: Botengänge, nur mit offenen Aufträgen
   else if(d.art==='ziele'){Z.ziele=d.meld;try{window.dispatchEvent(new CustomEvent('at3:ziele',{detail:d.meld}))}catch(x){}}   // S6: kleine Ziele, nur bei Änderung (zustand.ziele)
   else if(d.art==='nacht'){Z.nacht=d.meld;try{window.dispatchEvent(new CustomEvent('at3:nacht',{detail:d.meld}))}catch(x){}}   // NA2: Nachtarbeit, nur bei Änderung
   else if(d.art==='kassenbuch'){Z.kassenbuch=d.meld;try{window.dispatchEvent(new CustomEvent('at3:kassenbuch',{detail:d.meld}))}catch(x){}}   // FI1: Kassenbuch, höchstens einmal je Spielstunde und bei jedem Befehl (zustand.kassenbuch)
   else if(d.art==='haehne'){Z.haehne=d.meld;try{window.dispatchEvent(new CustomEvent('at3:haehne',{detail:d.meld}))}catch(x){}}   // HU2: Hahnenhof, nur bei Änderung
   else if(d.art==='tiertraining'){Z.tiertraining=d.meld;try{window.dispatchEvent(new CustomEvent('at3:tiertraining',{detail:d.meld}))}catch(x){}}   // BT2: Tiertraining, nur bei Änderung (zustand.tiertraining)
   else if(d.art==='hunderennen'){Z.hunderennen=d.meld;try{window.dispatchEvent(new CustomEvent('at3:hunderennen',{detail:d.meld}))}catch(x){}}   // HR2: Hunderennen, nur bei Änderung (zustand.hunderennen)
   else if(d.art==='tierturnier'){Z.tierturnier=d.meld;try{window.dispatchEvent(new CustomEvent('at3:tierturnier',{detail:d.meld}))}catch(x){}}   // TK10: Tierturnier, nur bei Änderung (zustand.tierturnier)
   else if(d.art==='rennstall'){Z.rennstall=d.meld;try{window.dispatchEvent(new CustomEvent('at3:rennstall',{detail:d.meld}))}catch(x){}}   // HR3: Rennstall, nur bei Änderung (zustand.rennstall)
   else if(d.art==='tierstall'){Z.tierstall=d.meld;try{window.dispatchEvent(new CustomEvent('at3:tierstall',{detail:d.meld}))}catch(x){}}   // TK8: Tierstall, nur bei Änderung (zustand.tierstall)
   else if(d.art==='tieralbum'){try{window.dispatchEvent(new CustomEvent('at3:tieralbum',{detail:d.meld}))}catch(x){}}   // CE1: neuer Haken im Tieralbum
   else if(d.art==='suche'){Z.suche=d.meld;suchMeldung(d.meld)}   // TF3a: Suchtrupp, nur bei Änderung (zustand.suche)
   else if(d.art==='schmied'){Z.schmied=d.meld;try{window.dispatchEvent(new CustomEvent('at3:schmied',{detail:d.meld}))}catch(x){}}   // WS2: Schmied, nur bei Änderung (zustand.schmied)
   else if(d.art==='tagesbericht'){try{window.dispatchEvent(new CustomEvent('at3:tagesbericht',{detail:d.bericht}))}catch(x){}}   // LB2: Tagesbericht (ludus/bericht.js), einmal je Spieltag
   else if(d.art==='strassenRang'){if(opt.beiStrassenRang)try{opt.beiStrassenRang(d)}catch(x){}}   // N15d3: geänderte Straßenränge (an die Karte)
   else if(d.art==='handelEchte'){if(opt.beiHandelEchte)try{opt.beiHandelEchte(d)}catch(x){}}   // N15b2c: echte Ankünfte der Händler (an den Marktkern)
   else if(d.art==='reisen'){Z.reisen=d.st}   // N13a: Zähler der Reisen (höchstens 1× je Sekunde)
   else if(d.art==='ortsweg'){Z.ow=d.st}   // N7a4a2: Messwerte der Sperrkarten (höchstens 1× je Sekunde)
   else if(d.art==='weg'){if(opt.beiWeg)try{opt.beiWeg(d)}catch(x){}}   // G6b: Ergebnisse der Wegsuche (Feldliste, Orte, Rechenzeit)
   else if(d.art==='bruMeld'){if(opt.beiBru)try{opt.beiBru(d)}catch(x){}}   // N11b3b: Ergebnisse der Brückenbefehle
   else if(d.art==='gel'){if(opt.beiGel)try{opt.beiGel(d)}catch(x){}}   // N11a1: geänderte Geländestücke und Ergebnisse (nur bei Änderung)
   else if(d.art==='bau'){Z.bauZaehler=d.zaehler;Z.gold=d.gold;Z.baustellen=d.baustellen;if(opt.beiBau)try{opt.beiBau(d)}catch(x){}}   // G5a: nur bei Änderung, mit den Ergebnissen der Bau-Befehle (meld)
   else if(d.art==='rw'){if(opt.beiRw)try{opt.beiRw(d)}catch(x){}if(d.bild&&welt)welt.postMessage({art:'rwBild',buf:d.bild},[d.bild.buffer])}
   else if(d.art==='ws'||d.art==='wsErde'||d.art==='wsStueck'){if(opt.beiWs)try{opt.beiWs(d)}catch(x){}}
   else if(d.art==='standFehler'){ausfall('save not readable: '+d.grund)}
   else if(d.art==='abdruck'||d.art==='scoutDaten'||d.art==='laufFertig'||d.art==='rwStand'||d.art==='stand'||d.art==='bauPruefen'||d.art==='gelPruefen'||d.art==='bruPruefen'||d.art==='glaDaten'||d.art==='lagerDaten'||d.art==='lagerhalleDaten'||d.art==='berichtDaten'||d.art==='schmiedDaten'||d.art==='malerDaten'||d.art==='kassenbuchDaten'||d.art==='schatzDaten'||d.art==='komiteeDaten'||d.art==='termineDaten'||d.art==='diebeDaten'||d.art==='tierstallDaten'||d.art==='rennstallDaten'||d.art==='tierturnierDaten'||d.art==='hunderennenDaten'||d.art==='turnierDaten'||d.art==='bogenDaten'||d.art==='waffenstandDaten'||d.art==='koepfeAntwort'||d.art==='marktBesucher'||d.art==='schaulustige'||d.art==='fuhrenAntwort'||d.art==='ochsenAntwort'||d.art==='fuhrZiele'||d.art==='reiseInfo'||d.art==='strasseInfo'||d.art==='leute'||d.art==='tierProfil'||d.art==='reiseOrt'||d.art==='verkehr'||d.art==='verkehrInfo'||d.art==='pfadsinn'||d.art==='lastpark'||d.art==='komplett'||d.art==='masterpark'||d.art==='einzel'||d.art==='anschluss'||d.art==='versetzPruefen'||d.art==='einflussRand'){var ok=wartend[d.id];delete wartend[d.id];if(ok)ok(d)}};
  welt.postMessage({art:'start',seed:(opt.seed==null?1:opt.seed)>>>0,stand:opt.stand||null,ports:ports,ortsPort:!!opt.ortsPort},ports);   // N7a4a2: ortsPort = Kanal zum Ortskern kommt von der Karte
  document.addEventListener('visibilitychange',sicht);sicht();
 }catch(e){setTimeout(function(){ausfall('no background cores')},0)}
 return H}

window.AT3KERNE={starten:starten,helferZahl:helferZahl,TICKS:20};
})();
// BW7: Notausschalter der lebendigen Figuren an den Weltkern (vorher kamen ?bw2…bw5=0 dort nicht an); ?bw0=0 schaltet alle Gang-Teile im Weltkern ab, dann lädt er gang.js nicht
function BWAUS(){var q=location.search||'';if(/[?&]bw0=0/.test(q))return '&bw0=0&bw2=0&bw3=0&bw4=0&bw5=0';return (q.match(/[?&]bw[2-5]=0/g)||[]).join('').replace(/\?/g,'&')}
// WL3: Notausschalter der Phase WL (?wl=0, ?wl0=0, ?wl3=0 …) an den Weltkern
function WLAUS(){return ((location.search||'').match(/[?&]wl([0-9]+)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// NA2: Notausschalter der Phase NA (?na=0, ?na0=0, ?na2=0, ?na7a=0 …) an den Weltkern
function RZAUS(){return ((location.search||'').match(/[?&]rz([0-9]+)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}      // RZ1: ?rz=0, ?rz0=0 bis ?rz38=0 an den Weltkern
function NAAUS(){return ((location.search||'').match(/[?&]na([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// ML1: Notausschalter der Phase ML (?ml=0, ?ml1=0 …) an den Weltkern
function MLAUS(){return ((location.search||'').match(/[?&]ml([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// TD1: Notausschalter der Phase TD (?td=0, ?td0=0, ?td1=0, ?td9=0 …) an den Weltkern
function TDAUS(){return ((location.search||'').match(/[?&]td([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// HU2: Notausschalter der Phase HU (?hu=0, ?hu2=0, ?hu8a=0 …) an den Weltkern
function HUAUS(){return ((location.search||'').match(/[?&]hu([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// BO0: Notausschalter der Phase BO (?bo=0, ?bo0=0 …) an den Weltkern
function BOAUS(){return ((location.search||'').match(/[?&]bo([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// BT2: Notausschalter der Phase BT (?bt=0, ?bt1=0, ?bt2=0 …) an den Weltkern
function BTAUS(){return ((location.search||'').match(/[?&]bt([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// HR3: Notausschalter der Phase HR (?hr=0, ?hr0=0, ?hr3=0 …) an den Weltkern (kamen vorher nicht an)
function HRAUS(){return ((location.search||'').match(/[?&]hr([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// TK8: Notausschalter der Phase TK (?tk=0, ?tk8=0 …) an den Weltkern
function TKAUS(){return ((location.search||'').match(/[?&]tk([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// TF3a: Notausschalter der Phase TF (?tf=0, ?tf0=0, ?tf3a=0 …) an den Weltkern
function TFAUS(){return ((location.search||'').match(/[?&]tf([0-9]+[a-z]?)?=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}
// WS0: Notausschalter der Phase WS (?ws=0, ?ws0=0, ?ws3=0 …) an den Weltkern (waffen.js und die folgenden Schritte lesen dort self.location)
function WSAUS(){return ((location.search||'').match(/[?&]((ws|wk|mv|bd|ng|gu|gm|bg|bs|mo)[0-9]*[ab]?|th8?)=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')}      // MO8: ?mo=0, ?mo8=0 (ordenkasse.js)      // WK0, WK1: ?wk=0, ?wk0=0, ?wk1=0 …, TH8: ?th=0, ?th8=0 gleich mit · BG10: ?bg=0, ?bg2=0 (kerker.js, kam vorher nie an) · BD1: ?bd=0, ?bd1=0 · BS5: ?bs=0, ?bs3=0, ?bs5=0 · NG1: ?ng=0, ?ng1=0 · GU4: ?gu=0, ?gu3=0 · GM1: ?gm=0, ?gm1=0
// LW3b: Notausschalter der Phase LW (?lw1a=0, ?lw3b=0 …) auch an den Weltkern (verkehr.js, strassenlinie.js lesen dort self.location; vorher kamen sie nicht an)
function LWAUS(){return ((location.search||'').match(/[?&]lw[0-9][a-z0-9]*=0/g)||[]).filter(function(x){return !/lw3a=/.test(x)}).join('').replace(/\?/g,'&')}
