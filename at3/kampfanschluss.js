// WAS DIE DATEI TUT: Kampfanschluss von Arena Theory 3.0 (Schritt G9a; G9b: Laborkämpfer erzeugen, Ladezeit, Fingerabdruck). Baut Kampfaufträge (Kennung, Seed, zwei Teams), schickt sie an den
// Kampfkern (kampfkern.js, eigener Hintergrundkern mit der unveränderten Kampflogik aus 1.0) und schreibt das Ergebnis GENAU EINMAL zurück.
// Herkunft ist Pflicht (Thomas 16.11.2026): Jeder Kämpfer kommt aus einem benannten Ort der Welt (Schule, Dorf, Stadt …) und hat einen
// Geburtsort auf der Karte. Nur Testkämpfer des Kampf-Labors dürfen ohne Ort sein und sind dann ausdrücklich als „labor“ markiert.
// Kerne: Hier wird nichts gerechnet. Der Hauptkern baut nur den Auftrag und nimmt das Ergebnis an; gerechnet wird im Kampfkern.
// Läuft im Browser (Master-Editor, später Spiel) und in Node-Tests (ohne Worker, dann über KA.lokal).
(function(G){
'use strict';
var KA={VERSION:1,kern:null,warte:{},nr:0};
// L3 (LOEWE_FAHRPLAN.md): Notausschalter ?l3=0 der AT3-Seite an Kampfkern und Kampffenster weiterreichen (Löwen dort ohne Abreißen und Gesicht abziehen)
function L3AUS(){try{var q=G.location&&G.location.search||'';return (/[?&]l3=0/.test(q)?'&l3=0':'')+(/[?&]l3b=0/.test(q)?'&l3b=0':'')+(/[?&]l3b2=0/.test(q)?'&l3b2=0':'')+(q.match(/[?&](bg1?|bw[01]|gs2|gs4|gs5|th2|th5b?|koennen|ansturm|ankunft|arm1|ok|ok2|pk0d|ruest|gu|tf2?|tf4a|hu[139]?|ml2?|kp[1-5789]?|kf[0-9]*|rz[0-9]*|td2?|ng[0-9]*|fs[0-9]*)=0(?![0-9])/g)||[]).join('').replace(/\?/g,'&')+(/[?&]kp7=1(?![0-9])/.test(q)?'&kp7=1':'')+(/[?&]kr=1(?![0-9])/.test(q)?'&kr=1':'')/* KR2: runde Köpfe */+(/[?&]pk=1(?![0-9])/.test(q)?'&pk=1':'')/* PK2b: neuer Körper */+(/[?&]pk9f=1(?![0-9])/.test(q)?'&pk9f=1':'')/* PK9f: Hühner */;}catch(e){return '';}}   // BW7: ?bw1=0, ?gs2=0 und ?bw0=0 (kein gang.js) auch an den Kampfkern · L3b1: ?l3b=0 = Löwe aus 1.0 statt der neuen Katze
var WILD={bear:1,bull:1,cat:1};      // TF2a: Tiere, die nur nach fangtier.js kämpfen
var HERKUNFT_ARTEN=['schule','dorf','stadt','burg','hafen','wildnis','labor'];

// ---------- Kämpfer und Herkunft ----------
// Kämpfer: {id, name, art:'human'|'dog'|'lion'|'rooster', in der Wildnis auch 'bear'|'bull'|'cat' (TF2a), herkunft:{art, ortId, name}, geburtsort:{ortId, name, x, y}, g:<Kämpferdaten aus 1.0>}
function pruefeKaempfer(k){
 if(!k||typeof k.id!=='string'||!k.id)return 'Kämpfer ohne Kennung';
 if(!k.g||typeof k.g!=='object')return k.id+': keine Kämpferdaten';
 var h=k.herkunft;
 if(!h||HERKUNFT_ARTEN.indexOf(h.art)<0||!h.name)return k.id+': Herkunft fehlt (Schule, Dorf, Stadt … mit Namen)';
 if(h.art==='labor')return '';
 if(h.ortId==null)return k.id+': Herkunft ohne Ort auf der Karte';
 var b=k.geburtsort;
 if(!b||b.ortId==null||!b.name)return k.id+': Geburtsort fehlt';
 return '';}
KA.pruefeKaempfer=pruefeKaempfer;
KA.laborHerkunft=function(){return {art:'labor',ortId:null,name:'Kampf-Labor (Testkämpfer)'};};

// ---------- Auftrag ----------
// teams: {blau:[{kaempfer, reihe:'front'|'back'}], rot:[…]}. Seed: ganze Zahl. Die Kennung macht das Zurückschreiben einmalig.
// wild (TF2a): Kampf in der Wildnis nach fangtier.js, true oder {hindernisse:[…], g: b.g} vom Fundort b (fangplatz.js; ohne g wäre das Feld klein und die Bäume stünden daneben); mit Bär, Rind oder Katze immer
KA.auftrag=function(id,seed,teams,titel,wild){
 if(!id)throw new Error('Kampfauftrag ohne Kennung');
 var fehler=[];
 ['blau','rot'].forEach(function(s){var t=teams&&teams[s];if(!t||!t.length)fehler.push('Team '+s+' ist leer');
  else t.forEach(function(e){var f=pruefeKaempfer(e&&e.kaempfer);if(f)fehler.push(f);});});
 if(fehler.length)throw new Error('Kampfauftrag ungültig: '+fehler.join('; '));
 // Daten liegen beim AT3-Kämpfer immer in g; 1.0 erwartet sie bei Hund und Löwe unter D bzw. L (G9b)
 var einheit=function(e){var k=e.kaempfer,art=k.art||'human',u={kind:art,key:k.id,row:e.reihe==='back'?'back':'front'};u[art==='dog'||WILD[art]?'D':art==='lion'?'L':art==='rooster'?'R':'g']=k.g;return u;};
 var A={id:String(id),seed:seed>>>0,titel:titel||'',
  spec:JSON.parse(JSON.stringify({title:titel||'',blue:teams.blau.map(einheit),red:teams.rot.map(einheit)})),
  herkunft:[].concat(teams.blau,teams.rot).map(function(e){return {id:e.kaempfer.id,herkunft:e.kaempfer.herkunft,geburtsort:e.kaempfer.geburtsort||null};})};
 if(wild||A.spec.blue.concat(A.spec.red).some(function(u){return WILD[u.kind];})){A.spec.wild=1;if(wild&&wild.hindernisse){A.spec.platz={hindernisse:JSON.parse(JSON.stringify(wild.hindernisse))};if(wild.g>1)A.spec.platz.g=wild.g;}}
 return A;};

// ---------- Rechnen: im Kampfkern (Browser) ----------
// kern.laden (G9b): {ms: vom Start bis bereit auf dem Hauptkern gemessen, kernMs, dateien, bytes, entpackt: vom Kampfkern selbst gemeldet}
KA.starteKern=function(basis,v){
 if(KA.kern)return KA.kern;
 var t0=(G.performance||Date).now(),w=new Worker((basis||'')+(G.AT3FELDFIGUR?G.AT3FELDFIGUR.kern:'kampfkern.js')/* PK7a: feldkern.js malt die Leute auf dem Spielfeld im neuen Körper, Kämpfe rechnet er genauso */+'?v='+(v||'')+L3AUS()),k={w:w,laden:null};
 k.bereit=new Promise(function(ok,nein){w.onerror=function(e){nein(new Error('Kampfkern ausgefallen: '+(e.message||e)));};
  w.onmessage=function(e){var d=e.data;if(d.bereit){k.laden={ms:Math.round((G.performance||Date).now()-t0),kernMs:d.ladeMs,dateien:d.dateien,bytes:d.bytes,entpackt:d.entpackt};ok(k.laden);return;}
   var p=KA.warte[d.nr];if(!p)return;delete KA.warte[d.nr];d.fehler?p.nein(new Error(d.fehler)):p.ok(d.ergebnis);};});
 KA.kern=k;return k;};
// GS4: KA.dringend() = Zahl der offenen Aufträge, die keine Gesichter sind (Kämpfe, Heilung, Karten …). Gesichter warten, bis sie fertig sind.
var DRINGEND=0;KA.dringend=function(){return DRINGEND;};
function frage(art,feld,wert,basis,v){if(art==='kartenblatt'||art==='nahbild'||art==='gesichter'||art==='stuhlbild'||art==='malbild')return frage0(art,feld,wert,basis,v);DRINGEND++;var p=frage0(art,feld,wert,basis,v),ab=function(){DRINGEND=Math.max(0,DRINGEND-1);};p.then(ab,ab);return p;}
function frage0(art,feld,wert,basis,v){
 var k=KA.starteKern(basis,v),nr=++KA.nr;
 return k.bereit.then(function(){return new Promise(function(ok,nein){KA.warte[nr]={ok:ok,nein:nein};var m={art:art,nr:nr};m[feld]=wert;k.w.postMessage(m);});});}
// TH5 (TOTENHALLE_FAHRPLAN.md): Wer Kämpfe aufzeichnen will, setzt KA.merker(art 'kern'|'fenster', auftrag, ergebnis) (kampfarchiv.js). Nur mitlesen, nie warten, Fehler bleiben dort. Seit KF19b auch Überfälle (wl), ihr Auftrag trägt kein Bild mehr.
function gemerkt(art,auftrag,p){return p.then(function(erg){if(KA.merker&&!auftrag.wieder&&!(auftrag.spec&&(auftrag.spec.wild||auftrag.spec.nacht||auftrag.spec.raub))/* TF2a: Kämpfe der Wildnis kann das Kampffenster erst mit TF4b zeigen */)try{KA.merker(art,auftrag,erg);}catch(e){if(G.console)console.warn('TH5',e);}return erg;});}
// Schlag bei der Ankunft (kampfankunft.js): Jeder neue Kampf bekommt hier den Merker ankunft:1, auf einer Kopie des Auftrags. Wiederholungen und das Nachrechnen im Archiv (wieder) behalten nur, was aufgezeichnet wurde. ?ankunft=0 aus
function mitAnkunft(a){return !a||a.wieder||a.ankunft||a.modus==='wahl'||/[?&]ankunft=0(?![0-9])/.test(G.location&&G.location.search||'')?a:Object.assign({},a,{ankunft:1});}
KA.rechne=function(auftrag,basis,v){auftrag=mitAnkunft(auftrag);return gemerkt('kern',auftrag,frage('kampf','auftrag',auftrag,basis,v));};
KA.stand=function(basis,v){return frage('stand','wunsch',{},basis,v);};      // Prüfsumme über die Kampfdateien
// Zweiter Kampfkern, der wie das Kampffenster rechnet (kampfkern.js ?probe=1): nur zum Nachrechnen angesehener Kämpfe, danach gleich wieder weg
KA.probe=function(art,wert,basis,v){return new Promise(function(ok,nein){var w=new Worker((basis||'')+'kampfkern.js?v='+(v||'')+L3AUS()+'&probe=1');
 w.onerror=function(e){w.terminate();nein(new Error('Probekern: '+(e.message||e)));};
 w.onmessage=function(e){var d=e.data;if(d.bereit){var m={art:art,nr:1};m[art==='arena'?'wunsch':'auftrag']=wert;w.postMessage(m);return;}w.terminate();d.fehler?nein(new Error(d.fehler)):ok(d.ergebnis);};});};
// G9b: Laborkämpfer im Kampfkern erzeugen lassen (1.0-Erzeugung, Hauptkern lädt nichts aus 1.0). wunsch siehe kampfkern.js KK.erzeuge
KA.erzeuge=function(wunsch,basis,v){return frage('erzeuge','wunsch',wunsch,basis,v);};
// TF2a: wilde Tiere im Kampfkern erzeugen (fangtier.js). wunsch {klasse, sorte, seed, stufe} oder Liste davon → Kämpfer oder Liste
KA.fangtier=function(wunsch,basis,v){return frage('fangtier','wunsch',wunsch,basis,v);};
// G9c1: Kandidaten des Sklavenmarkts im Kampfkern würfeln (1.0 unverändert, wie trader.js stock). wunsch {seed, n}
KA.wuerfle=function(wunsch,basis,v){return frage('wuerfle','wunsch',wunsch,basis,v);};
// G9c2: Kandidatenkarten (1.0 barracks info/analysis, buy-odds, Porträt). wunsch {lot:[g|null …]} → {karten, bilder}
KA.karten=function(wunsch,basis,v){return frage('karten','wunsch',wunsch,basis,v);};
// G9d3: Arenakampf „nur Ergebnis“ ohne Fenster (kampfkern.js KK.arena, wie der angesehene Kampf) und tägliche Heilung wie 1.0 (KK.heile)
KA.arena=function(wunsch,basis,v){wunsch=mitAnkunft(wunsch);return gemerkt('kern',wunsch,frage('arena','wunsch',wunsch,basis,v));};
KA.heile=function(wunsch,basis,v){return frage('heile','wunsch',wunsch,basis,v);};
// K0: Medicus wie 1.0 (kampfkern.js KK.behandle: Kosten je Stufe oder eine Behandlung)
KA.behandle=function(wunsch,basis,v){return frage('behandle','wunsch',wunsch,basis,v);};
// KH3: Eingriffe des Medicus (eingriff.js im Kampfkern)
KA.eingriff=function(wunsch,basis,v){return frage('eingriff','wunsch',wunsch,basis,v);};
KA.eingriffInfo=function(wunsch,basis,v){return frage('eingriffInfo','wunsch',wunsch,basis,v);};
// TS10: Arztplan und Kette des Talentscouts (scoutmed.js im Kampfkern). ?ts=0 und ?ts4=0 prüft der Aufrufer (ludus/scoutmesser.js), der Kampfkern bekommt sie nicht
KA.arztplan=function(wunsch,basis,v){return frage('arztplan','wunsch',wunsch,basis,v);};
KA.kette=function(wunsch,basis,v){return frage('kette','wunsch',wunsch,basis,v);};
KA.liegebild=function(wunsch,basis,v){return frage('liegebild','wunsch',wunsch,basis,v);};      // KH6a (liegebild.js)
// F1a: Kartenfiguren wie 2.0 (Posenblätter, voll und AT3-64) im Kampfkern zeichnen lassen. wunsch {seed, n, besucher, palette}
KA.figuren=function(wunsch,basis,v){return frage('figuren','wunsch',wunsch,basis,v);};
// F1b: Kartenblätter der Personen fürs Spiel (AT3-64) im Kampfkern zeichnen lassen. wunsch {gs:[{pid,g}], lasten, palette}
KA.kfiguren=function(wunsch,basis,v){return frage('kfiguren','wunsch',wunsch,basis,v);};
// F1c: Nahblätter (volle 1.0-Figur, AT3-64) für die Zoomstufe 2×. wunsch wie kfiguren
KA.knah=function(wunsch,basis,v){return frage('knah','wunsch',wunsch,basis,v);};
KA.kartenblatt=function(wunsch,basis,v){return G.AT3FELDFIGUR&&G.AT3FELDFIGUR.an?frage('kartenblatt','wunsch',wunsch,basis,v):Promise.reject(new Error('kartenblatt braucht feldkern.js'));};      // NK12c1: eine Haltung eines Gladiators für die Karte (kartenleute.js). wunsch {g, m, pose}. Wartet wie Gesichter: vorher KA.dringend() fragen
KA.lanista=function(wunsch,basis,v){return frage('lanista','wunsch',wunsch,basis,v);};      // NF5: Lanista aus 1.0 für das Spielfeld 4.0 (kampfkern.js KK.lanista). wunsch {seed}
KA.haendler=function(wunsch,basis,v){return frage('haendler','wunsch',wunsch,basis,v);};      // NF4: Sklavenhändler aus 1.0 für das Spielfeld 4.0 (kampfkern.js KK.haendler). wunsch {person}
KA.ksitz=function(wunsch,basis,v){return frage('ksitz','wunsch',wunsch,basis,v);};      // N12i1c2: Sitzbilder (sitzbild.js) fürs Spiel
// N9c: Gesicht und Figur der Stadtleute (kampfkern.js KK.leutebild). wunsch {gs:[g …]} → {bilder:[{gesicht, figur}|null …]}
KA.hblatt=function(wunsch,basis,v){return frage('hblatt','wunsch',wunsch,basis,v);};      // N12k2c2: Rennhundblätter (hundblatt.js)
KA.lblatt=function(wunsch,basis,v){return frage('lblatt','wunsch',wunsch,basis,v);};
KA.wblatt=function(wunsch,basis,v){return frage('wblatt','wunsch',wunsch,basis,v);};      // T4: Bilder der Wildtiere aus 1.0 (wildblatt.js)      // L3b3: Bild der Wildlöwen (loewenblatt.js)
KA.leutebild=function(wunsch,basis,v){return frage('leutebild','wunsch',wunsch,basis,v);};
KA.gesichter=function(wunsch,basis,v){return frage('gesichter','wunsch',wunsch,basis,v);};      // GS4: Standbilder (kampfkern.js KK.gesichter)
KA.stuhlbild=function(wunsch,basis,v){return frage('stuhlbild','wunsch',wunsch,basis,v);};      // KH5: ein Bild des Behandlungsstuhls (ludus/unten/kh-stuhl.js)
KA.malbild=function(wunsch,basis,v){return frage('malbild','wunsch',wunsch,basis,v);};      // ML2: Gemälde vom Markt (malbild.js). wunsch {bild, gross, fort}
KA.diebbild=function(wunsch,basis,v){return frage('diebbild','wunsch',wunsch,basis,v);};      // TD2: Taschendieb und Verfolger (ludus/dieb-figur.js)
KA.verfolgerbild=function(wunsch,basis,v){return frage('verfolgerbild','wunsch',wunsch,basis,v);};
// GS3a: ein Bild der sprechenden Nahaufnahme (kampfkern.js KK.nahbild, nahaufnahme.js)
KA.nahbild=function(wunsch,basis,v){return frage('nahbild','wunsch',wunsch,basis,v);};
// G9b: Fingerabdruck eines Ergebnisses für die Gleichheitsprobe (Sieger, Zeit, je Kämpfer Zustand, Verletzungen und Daten nach dem Kampf)
KA.abdruck=function(e){var s=JSON.stringify([e.sieger,e.zeit,e.einheiten.map(function(u){return [u.key,u.tot,u.unten,u.leben,u.kills,u.verletzungen,u.ursache,u.g];})]),h=0x811c9dc5;
 for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193);}return ('0000000'+(h>>>0).toString(16)).slice(-8);};
KA.beende=function(){if(KA.kern){KA.kern.w.terminate();KA.kern=null;}for(var n in KA.warte){KA.warte[n].nein(new Error('Kampfkern beendet'));}KA.warte={};};

// ---------- G9d1: Kampf ansehen im Kampffenster (unverändertes 1.0 im abgeschotteten Rahmen) ----------
// Öffnet kampffenster.html als Vollbild-Rahmen über der Seite, schickt den Auftrag, zeigt den Kampf 1:1 wie 1.0 und liefert das Ergebnis
// im Format von KA.rechne (dazu angesehen:true, dauerMs). Der Rahmen wird danach entladen (Entscheidung Thomas 17.11.2026: Speicher am Handy).
// opt: {basis:'' (Pfad zu dist/at3/), v, pause(), weiter()} – pause/weiter halten die Weltuhr an (Entscheidung Thomas: Uhr steht während des Kampfs).
// G9d2: Auftrag mit modus 'wahl' (Aufstellung, Ergebnis {termin}) oder 'kampf' (Termin ansehen, Ergebnis mit arena:1, praemie, gewonnen, auf).
// Ein Auftrag zur Zeit. Das Versprechen erfüllt sich genau einmal; zurückgeschrieben wird weiter nur über KA.zurueckschreiben (Buch).
KA.fenster=function(auftrag,opt){
 opt=opt||{};var D=G.document;
 if(!D)return Promise.reject(new Error('Kampffenster braucht einen Browser'));
 if(KA.offen)return Promise.reject(new Error('Es läuft schon ein Kampf'));
 if(!auftrag||!auftrag.id||(!auftrag.spec&&!auftrag.modus))return Promise.reject(new Error('Kampffenster ohne gültigen Auftrag'));
 auftrag=mitAnkunft(auftrag);
 if(!auftrag.wieder){var GP=G.AT3SPIEL&&G.AT3SPIEL.glad&&G.AT3SPIEL.glad.per||{},UB=[];for(var pi in GP)if(GP[pi]&&GP[pi].u&&GP[pi].gid)UB.push([GP[pi].gid,GP[pi].name]);if(UB.length)auftrag=Object.assign({},auftrag,{unb:UB});}      // KH2: Ungeprüfte zeigen auch im Kampffenster keine Werte
 return gemerkt('fenster',auftrag,new Promise(function(ok,nein){
  var huelle=D.createElement('div'),rahmen=D.createElement('iframe'),zu=false,laeuft=false;
  huelle.id='at3Kampffenster';huelle.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#120c09';
  rahmen.title='Arena';rahmen.allow='autoplay';rahmen.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block';
  rahmen.src=(opt.basis||'')+'kampffenster.html?v='+encodeURIComponent(opt.v||'')+'&preload=off'+L3AUS();
  var ab=D.createElement('button');ab.type='button';ab.textContent='✕';ab.title='Cancel';ab.setAttribute('aria-label','Cancel');
  ab.style.cssText='position:absolute;top:max(8px,env(safe-area-inset-top));right:8px;z-index:2;font:22px "AT3 Text",monospace;padding:6px 12px;border:2px solid #6b5537;background:#2a1d14;color:#e8d9b5';
  if(D.documentElement.classList.contains('vb3c')){ab.style.right='auto';ab.style.left='max(8px,env(safe-area-inset-left))';ab.style.minWidth=ab.style.minHeight='44px';}      // VB3c: rechts oben stehen im Kampf Gold und Skip
  function ende(f,wert){if(zu)return;zu=true;G.removeEventListener('message',hoer);try{rahmen.src='about:blank';}catch(e){}huelle.remove();KA.offen=null;
   try{opt.weiter&&opt.weiter();}catch(e){}f(wert);}
  ab.onclick=function(){if(!laeuft)ende(nein,new Error('abgebrochen'));};
  function hoer(e){if(e.source!==rahmen.contentWindow)return;var d=e.data||{};if(!d.kf)return;
   if(d.art==='bereit')rahmen.contentWindow.postMessage({kf:1,art:'auftrag',auftrag:auftrag},G.location.origin);
   else if(d.art==='laeuft'){if(!auftrag.wieder){laeuft=true;ab.remove();}}      // TH5: eine Wiederholung darf man jederzeit verlassen, sie bucht nichts
   else if(d.art==='ergebnis'){if(!d.ergebnis||d.ergebnis.auftrag!==auftrag.id)return;ende(ok,d.ergebnis);}
   else if(d.art==='termin'){if(!laeuft&&d.termin)ende(ok,{termin:d.termin});}      // G9d2: Aufstellung gewählt → Termin (kein Kampf)
   else if(d.art==='abbruch')ende(nein,new Error(d.text||'abgebrochen'));
   else if(d.art==='fehler'&&!laeuft){/* Rahmen zeigt die Meldung mit Zurück-Knopf; ✕ bleibt */}}
  G.addEventListener('message',hoer);
  try{opt.pause&&opt.pause();}catch(e){}
  huelle.appendChild(rahmen);if(!auftrag.modus||auftrag.wieder)huelle.appendChild(ab);/* G9d2: die Arena hat den ◀-Knopf der 1.0-Aufstellung, kein ✕ darüber */D.body.appendChild(huelle);KA.offen={auftrag:auftrag.id,rahmen:rahmen,platz:auftrag.platz||null,speicher:opt.speicher||null/* Kampfeditor: Voreinstellungen (Kino, Tempo) für den abgeschotteten Speicher des Rahmens */};}));};

// KP6 (KAMPFPLATZ_FAHRPLAN.md): Feld platz {klasse, stufe, stil, spiele, seed} am Auftrag = welche Arena man sieht (kampfplatz.js wahl). Nur Bild, kein Rechenkern liest es.
// Eigene Arena nach ihrem Ausbau (Meldung der Gladiatoren, arena.anlage aus attraktion.js): Great Amphitheatre oder Sand Pit. seed: Weltseed
KA.eigenPlatz=function(glad,seed){var a=glad&&glad.arena&&glad.arena.anlage;return a&&/^amphi/.test(a.typ||'')?{klasse:4,stufe:5,stil:'stein',spiele:0,seed:seed>>>0}:{klasse:1,stufe:2,stil:'stein',spiele:0,seed:seed>>>0};};

// ---------- WS4 (WAFFEN_FAHRPLAN.md): Feld wk im Kampfergebnis ----------
// wk = {kills:[{id, opfer, art}]}: id = Waffe eines eigenen Kämpfers (Team 0), opfer = Name des toten Gegners, art wie im Kampf (human, dog, lion …). Töter und Waffe kommen
// aus kampftoeter.js (Kennungen, nie Namen). WS3 legt seine Beute als wk.beute dazu. Gebucht wird im Weltkern (waffen.js ausErgebnis), genau einmal mit dem Buch.
KA.MAX_KILLS=64;
KA.kills=function(erg){var E={},L=[];erg.einheiten.forEach(function(u){E[u.key]=u;});
 erg.einheiten.forEach(function(u){var t=u.tot&&u.team===1&&u.toeterKey?E[u.toeterKey]:null;if(t&&t.team===0&&u.toeterWaffe)L.push({id:String(u.toeterWaffe),opfer:String(u.name||'').slice(0,80),art:String(u.art||'human')});});
 return L.slice(0,KA.MAX_KILLS);};
// TH0 (Totenbuch): Mörder und Waffenart (1.0-Kennung) eines Toten. Mit den Kennungen aus kampftoeter.js genau, sonst über den Namen im Angebot der Arena, aber nur, wenn der
// Name dort einmal vorkommt. '' = nicht bekannt, kein Toter oder kein Täter. Fäuste und Bisse haben keine Waffe.
KA.tod=function(erg,u,angebot){var r={toeter:'',waffe:''};if(!u||!u.tot)return r;var E=erg&&erg.einheiten||[],t=u.toeterKey?E.filter(function(x){return String(x.key)===u.toeterKey;})[0]:null,G=angebot&&angebot.enemy||[],a=null,e,i;
 r.toeter=String(t&&t.name||u.toeter||'').slice(0,80);if(r.toeter==='Unbekannt')r.toeter='';if(!r.toeter)return r;
 if(t)a=t.g||(G.filter(function(x){return String(x.key)===String(t.key);})[0]||{}).g;
 if(!t){var L=G.filter(function(x){return x&&x.g&&x.g.name===r.toeter;});if(L.length===1)a=L[0].g;}
 e=a&&a.enemyGear;if(!e)return r;i=u.toeterWaffe?[e.weapon,e.secondary].filter(function(x){return x&&x.id===u.toeterWaffe;})[0]:t?null:a.role==='Fernkämpfer'?e.weapon||e.secondary:e.secondary||e.weapon;
 if(i&&typeof i.def==='string')r.waffe=i.def.slice(0,20);return r;};
KA.killsOk=function(wk){if(wk==null)return true;if(typeof wk!=='object'||Array.isArray(wk))return false;if(wk.kills==null)return true;var t=function(s,n){return typeof s==='string'&&s.length<=n;};
 return Array.isArray(wk.kills)&&wk.kills.length<=KA.MAX_KILLS&&wk.kills.every(function(k){return !!k&&t(k.id,60)&&!!k.id&&t(k.opfer,80)&&t(k.art,20);});};

// ---------- Zurückschreiben: genau einmal ----------
// buch: {erledigt:{auftragId:…}} – liegt später im Spielstand. kaempfer: {id: Kämpfer}. Gibt true zurück, wenn geschrieben wurde.
// Übernommen werden die kompletten Kämpferdaten so, wie 1.0 sie nach dem Kampf hinterlässt (Körper, Blut, Erschöpfung, Narben, Tod,
// Lernfortschritt im Kampf, Siege, Ruhm, Kampfgeschichte). Herkunft, Geburtsort, Name und Kennung des AT3-Kämpfers bleiben unberührt.
// TH2: auftrag.ch = {w: Einheiten aus dem Befehl mit taten, tag, kampf, skulls, sieg (0|1 oder Funktion der Kennung)} schreibt die Kampfchronik an den Gladiator (kampfchronik.js), ebenfalls genau einmal.
function CHR(){if(G.AT3CHRONIK)return G.AT3CHRONIK;if(typeof module!=='undefined'&&module.exports)return require('./kampfchronik.js');
 if(typeof G.importScripts==='function'){try{G.importScripts('kampfchronik.js'+(G.location&&G.location.search||''));}catch(e){}}return G.AT3CHRONIK||null;}
// BD1: steht in auftrag.ch auch z (Weltkern), wird derselbe Kampf eine Meldung für den Barden (barde.js), ebenfalls genau einmal. Ein Fehler dort hält keinen Kampf auf.
var BRD_V=false;function BRD(){if(G.AT3BARDE)return G.AT3BARDE;if(typeof module!=='undefined'&&module.exports)return require('./barde.js');
 if(!BRD_V&&typeof G.importScripts==='function'){BRD_V=true;try{G.importScripts('barde.js'+(G.location&&G.location.search||''));}catch(e){}}return G.AT3BARDE||null;}
KA.zurueckschreiben=function(buch,auftrag,ergebnis,kaempfer){
 if(!buch||!auftrag||!ergebnis)throw new Error('Zurückschreiben braucht Buch, Auftrag und Ergebnis');
 if(ergebnis.auftrag!==auftrag.id)throw new Error('Ergebnis gehört zu einem anderen Auftrag');
 buch.erledigt=buch.erledigt||{};
 if(buch.erledigt[auftrag.id])return false;
 var o=auftrag.ch,C=o?CHR():null,T={};if(o&&o.z&&o.z.bq&&o.z.bq.faden&&o.z.bq.faden.gegengift){var BQ=G.AT3BOSSQUEST||(typeof module!=='undefined'&&module.exports?require('./bossquest.js'):null);if(BQ)try{BQ.gegengift(o.z,ergebnis.einheiten,kaempfer)}catch(e){if(G.console)G.console.warn('BO15',e)}}      // BO15: Nellas Gegengift, genau einmal
 if(C)(o.w||[]).forEach(function(e){T[e.key]=e.taten;});
 ergebnis.einheiten.forEach(function(e){var k=kaempfer[e.key];if(!k||!e.g)return;var alt=k.g;
  k.g=JSON.parse(JSON.stringify(e.g));
  if(C)C.buchen(k.g,alt,T[e.key],{tag:o.tag,kampf:o.kampf,skulls:o.skulls,id:auftrag.id,sieg:typeof o.sieg==='function'?o.sieg(e.key):o.sieg});
  k.zustand={tot:e.tot,unten:e.unten,leben:e.leben,verletzt:e.verletzt,schwer:e.schwer,verletzungen:e.verletzungen,ursache:e.ursache||'',kampf:auftrag.id};});
 buch.erledigt[auftrag.id]={sieger:ergebnis.sieger,zeit:ergebnis.zeit};
 if(o&&o.z&&BRD()){try{BRD().kampf(o.z,auftrag,ergebnis,kaempfer);}catch(e){if(G.console)G.console.warn('BD1',e);}}
 return true;};

G.AT3Kampf=KA;
if(typeof module!=='undefined'&&module.exports)module.exports=KA;
})(typeof self!=='undefined'?self:globalThis);
