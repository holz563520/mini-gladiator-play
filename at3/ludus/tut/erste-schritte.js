// WAS DIE DATEI TUT: „Die ersten Schritte“, Schritt VB8 (VOLLBILD_FAHRPLAN.md): Gaius führt einen Neuling vom Sklavenmarkt bis zum ersten Kampf in einer fremden Arena. Nur Daten für L4TUT.neu (../tutorial.js).
// · Station 1 (Mann kaufen) ist tut/sklavenmarkt.js aus VB7; diese Führung schließt sich von selbst an: 2 Assessment Center (warten, Mann antippen, Talent) · 3 Trainingskeller (hinab, Halle antippen,
//   Mann zuteilen) · 4 Tafel am Tor (Kampf wählen, losschicken, Uhr auf 3×, bei der Ankunft zusehen). Alles sind die vorhandenen Ansichten und Befehle, keine neue Regel, kein Gold, kein eigener Kampf.
// · „Er“ ist der zuletzt gekaufte Mann (höchste Kennung). Kämpfen darf, wen das Spiel vorauswählt (der Stärkste gegen die sicherste Arena).
// · Skip in jeder Blase beendet die ganze Führung, auch der Skip am Sklavenmarkt. Gemerkt wird je Station (sicher), dabei wird gleich gespeichert; nach dem Laden geht es dort weiter.
// · Jede Stelle hat einen Ausweg: Karte zugemacht, Seite verlassen, Zug abgelehnt, niemand frei, Prüfung dauert zu lange. Texte sprache/tut-erste-schritte-en.json. Notausschalter ?vb8=0 (auch ?vb7=0).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='erste-schritte',HALLE='ug-strength',KAMMER='strength',GEDULD=50000,t0=0;
function S(){return root.AT3SPIEL||null}
function G(){return S()&&S().glad||null}
function per(){var g=G();return g&&g.per||{}}
function neuer(){return Object.keys(per()).reduce(function(a,b){return Math.max(a,+b)},0)}
function mann(){return per()[neuer()]||null}
function el(q){var e=D.querySelector(q);return e&&!e.hidden&&e.getClientRects().length?e:null}
function da(q){return function(){return !!el(q)}}
// Stelle in einer rollenden Karte: rollt sie herein, sobald sie außerhalb liegt (Karten bauen sich nach und neu auf)
function sichtbar(q){return function(){var e=el(q),b,k,c;if(!e)return null;b=e.getBoundingClientRect();k=e.parentElement;while(k&&k!==D.body&&!(k.scrollHeight>k.clientHeight+1&&/auto|scroll/.test(root.getComputedStyle(k).overflowY)))k=k.parentElement;
 if(k&&k!==D.body){c=k.getBoundingClientRect();if(b.bottom>c.bottom+1||b.top<c.top-1)k.scrollTop+=b.bottom>c.bottom?b.bottom-c.bottom+4:b.top-c.top-4}return 'dom:'+q}}
// Station 2
function offen(){var m=mann();return !!m&&!!m.u}      // noch in der Prüfung
function gewartet(){if(!t0)t0=Date.now();return !offen()||Date.now()-t0>GEDULD}      // liegt er krank, wartet niemand ewig
function witz(ms){var a=0;return{tu:function(){a=Date.now()},warte:function(){return gewartet()||Date.now()-a>ms}}}
var W=[witz(9000),witz(9000),witz(1e9)];
function gm(){return !!el('#gm')}
function seite(n){return function(){var e=el('#gm');return !!e&&e.dataset.seite===n}}
var ALLE='#ludus4 .l4karte [data-sf8="m"]';      // GM6: Knopf „The Men“ statt der Namensliste (?gm6=0: Liste wie vorher)
function liste(){return !!el('#gmm')}
function menue(){return !!root.AT3MANN&&!!mann()}
function fertig(){return menue()&&!offen()}
function talentDa(){return fertig()&&!!root.AT3TALENT}
// Station 3
function unten(){return !!(root.L4U&&root.L4U.offen&&root.L4U.offen())}
function keller(){return !!(root.L4U&&root.L4U.karteVon&&root.L4U.karteVon('training-cellar'))&&!!root.L4KPLAN&&!!mann()}
function dran(){var E=root.L4EINTEILUNG,m=mann(),L=E&&m&&E.befehl(m);return !!L&&L.indexOf(KAMMER)>=0}
function zeile(){return '#ludus4 .l4u .l4karte [data-pid="'+neuer()+'"]'}
// Station 4
function art(){var M=root.L4MISSION;return M?M.arten().filter(function(a){return a.id==='foreign-arena'})[0]:null}
function zug(){var g=G();return !!(g&&g.fa&&g.fa.zug&&g.fa.zug.length)}
function kannKampf(){if(!root.AT3KAMPFSTART)return false;try{var a=art(),b=a&&a.bereit();return !!b&&!!b.ja}catch(e){return false}}
function wahl(){var K=root.AT3KAMPFWAHL;return K&&K.zustand()||null}
function bereit(){var w=wahl();return !!w&&w.bereit}
function phase(p){return function(){var w=wahl();return !!w&&w.phase===p}}
function frage(){return !!el('#fremdFrage')}
function wohin(){return zug()?'uhr':'tafel'}
function uhrNoetig(){return !!(root.AT3VB&&root.AT3VB.an)&&S().tempo()!==3&&zug()&&!frage()}
function menueZu(){if(root.AT3VB&&root.AT3VB.an)root.AT3VB.menue(false)}

// VB9: Nach Continue auf einem langsamen Gerät fehlten Keller, Menüs oder Kampfwahl noch; die Führung hielt sie für „gibt es nicht“ und übersprang eine ganze Station. Darum erst beginnen, wenn alles da ist,
// spätestens nach GEDULD_LADEN (dann gilt wieder: was fehlt, wird ausgelassen).
var GEDULD_LADEN=60000,gefragt=0;
function geladen(){if(keller()&&menue()&&!!root.AT3TALENT&&(kannKampf()||zug()))return true;if(!gefragt)gefragt=Date.now();return Date.now()-gefragt>GEDULD_LADEN}

// Skip am Sklavenmarkt gilt für die ganze Führung; jede Station wird sofort gespeichert
if(root.addEventListener)root.addEventListener('at3:tutorial',function(e){var d=e.detail||{},P;
 if(d.id==='sklavenmarkt'&&d.art==='skip'&&!T.gesehen(ID))T.stand(T.stand().filter(function(x){return x.indexOf(ID+'@')!==0}).concat([ID]));
 if((d.id===ID||d.id==='sklavenmarkt')&&(d.art!=='schritt'||SICHER.indexOf(d.schritt)>=0)){P=S()&&S().spielstand&&S().spielstand();if(P&&P.platz&&P.speichern)P.speichern()}});
var SICHER=['waehle','bett','center','keller','tor','uhr','marsch'];

T.neu({id:ID,ort:'gate',titel:'Gaius shows you around',kopf:'sf6-haendler',
 bedingung:function(){var g=G();return !!g&&(g.heute|0)<3&&T.gesehen('sklavenmarkt')&&!!mann()&&geladen()},      // nur am Anfang eines Spiels, nach Station 1
 anfang:function(){t0=0},
 werte:function(){var m=mann(),w=wahl();return{name:m?String(m.name).split(' ')[0]:'him',held:w&&w.los?w.los.name:'your man'}},
 schritte:[
  // ── 2 Assessment Center ──
  {name:'center',sicher:true,hell:'medicus',zoom:1,zeige:'center'},
  {name:'warten1',wenn:offen,hell:'medicus',zoom:1.1,zeige:'warten1',tu:W[0].tu,warte:W[0].warte},
  {name:'warten2',wenn:offen,hell:'medicus',zoom:1.1,zeige:'warten2',tu:W[1].tu,warte:W[1].warte},
  {name:'warten3',wenn:offen,hell:'medicus',zoom:1.1,zeige:'warten3',tu:W[2].tu,warte:W[2].warte},
  {name:'liste',wenn:function(){return fertig()&&!gm()},braucht:function(){return !gm()&&!liste()},zurueck:function(){return gm()?'talent':'mann'},hell:'ludus',zoom:1,zeige:'liste',hinweis:'listeH',warte:'tap:ludus'},
  {name:'alle',wenn:function(){return !gm()&&!!el(ALLE)},karte:true,offen:true,braucht:function(){return T.karteAuf('ludus')||liste()||gm()},zurueck:'liste',fokus:'ludus',zoom:1,hell:sichtbar(ALLE),zeige:'alle',hinweis:'alleH',warte:function(){return liste()||gm()}},
  {name:'mann',wenn:function(){return fertig()&&!gm()},seite:true,offen:true,braucht:function(){return liste()||T.karteAuf('ludus')&&!el(ALLE)||gm()},zurueck:'liste',
   hell:function(){return sichtbar('#gmm .gmmm[data-pid="'+neuer()+'"]')()||sichtbar('.sf8gl[data-sf8gl="'+neuer()+'"]')()},zeige:'mann',hinweis:'mannH',warte:gm},
  {name:'talent',wenn:fertig,seite:true,offen:true,braucht:gm,zurueck:'liste',hell:'dom:#gm .gmseiten [data-w="talent"]',zeige:'talent',hinweis:'talentH',warte:seite('talent')},
  // Seite Talent aus GM4 (ludus/talent.js); fehlt sie (?gm4=0), geht es gleich weiter
  {name:'kurve',wenn:talentDa,seite:true,braucht:gm,zurueck:'liste',hell:sichtbar('#gm .gm4selten'),zeige:'kurve'},
  {name:'waffe',wenn:talentDa,seite:true,braucht:gm,zurueck:'liste',hell:sichtbar('#gm .gm4waffen .gm4w'),zeige:'waffe'},
  {name:'zu',wenn:gm,seite:true,offen:true,hell:'dom:#gm [data-gm="zu"]',zeige:'zu',hinweis:'zuH',warte:function(){return !gm()}},
  // ── 3 Trainingskeller ──
  {name:'keller',sicher:true,wenn:keller,hell:'training-cellar',zoom:1,zeige:'keller',hinweis:'kellerH',warte:'tap:training-cellar'},
  {name:'runter',wenn:keller,karte:true,offen:true,braucht:function(){return T.karteAuf('training-cellar')||unten()},zurueck:'keller',fokus:'training-cellar',zoom:1,hell:'dom:.l4karte .l4unten',zeige:'runter',hinweis:'runterH',warte:unten},
  {name:'halle',wenn:unten,braucht:unten,zurueck:'keller',hell:HALLE,zoom:1,zeige:'halle',hinweis:'halleH',warte:'karte:'+HALLE,sperre:[HALLE]},
  {name:'zuteilen',wenn:unten,karte:true,offen:true,braucht:function(){return unten()&&T.karteAuf(HALLE)},zurueck:function(){return unten()?'halle':'keller'},fokus:HALLE,zoom:.9,hell:'dom:#ludus4 .l4u .l4karte [data-trn="auf"]',zeige:'zuteilen',hinweis:'zuteilenH',warte:da('#ludus4 .l4u .l4karte .trnl')},
  {name:'wen',wenn:function(){return unten()&&!dran()},karte:true,offen:true,braucht:function(){return unten()&&T.karteAuf(HALLE)},zurueck:function(){return unten()?'halle':'keller'},hell:function(){return sichtbar(zeile())()},zeige:'wen',hinweis:'wenH',warte:dran},
  {name:'schwitzt',wenn:unten,karte:true,hell:'dom:#ludus4 .l4u .l4karte',fokus:HALLE,zoom:.9,zeige:'schwitzt'},
  {name:'hoch',wenn:unten,seite:true,offen:true,hell:'dom:.l4u-hoch',zeige:'hoch',hinweis:'hochH',warte:function(){return !unten()}},
  // ── 4 Tafel am Tor, erster Kampf ──
  {name:'niemand',wenn:function(){return !kannKampf()&&!zug()},hell:'mission-board',zoom:1.2,zeige:'niemand'},
  {name:'tor',sicher:true,wenn:function(){return kannKampf()&&!zug()},hell:'gate',zoom:1,zeige:'tor'},
  {name:'tafel',wenn:function(){return kannKampf()&&!zug()&&!wahl()},braucht:function(){return !wahl()},zurueck:'suche',hell:'mission-board',zoom:1.6,zeige:'tafel',hinweis:'tafelH',warte:'tap:mission-board'},
  {name:'auftrag',wenn:function(){return T.karteAuf('mission-board')},karte:true,offen:true,fokus:'mission-board',zoom:1,hell:sichtbar('#ludus4 .l4karte [data-l4m-art="foreign-arena"]'),marke:'dom:#ludus4 .l4karte [data-l4m="foreign-arena"]',
   zeige:'auftrag',hinweis:'auftragH',warte:function(){return !T.karteAuf('mission-board')||!!wahl()}},
  {name:'suche',seite:true,wenn:function(){return kannKampf()&&!zug()&&!bereit()},tu:function(){t0=Date.now()},braucht:function(){return !!wahl()||Date.now()-t0<15000},zurueck:'tafel',zeige:'suche',warte:bereit},
  {name:'duell',seite:true,wenn:bereit,braucht:bereit,zurueck:'tafel',hell:'dom:#awF .duell',zeige:'duell'},
  {name:'gefahr',seite:true,wenn:bereit,braucht:bereit,zurueck:'tafel',hell:'dom:#awF .streif',zeige:'gefahr'},
  {name:'los',seite:true,offen:true,wenn:bereit,braucht:bereit,zurueck:'tafel',hell:'dom:#awF .haupt',zeige:'los',hinweis:'losH',warte:phase('weg')},
  {name:'heim',seite:true,offen:true,wenn:phase('weg'),braucht:function(){return !wahl()||phase('weg')()},zurueck:'los',hell:'dom:#awF .fort .haupt',zeige:'heim',hinweis:'heimH',tu:function(){t0=0},
   warte:function(){if(wahl())return false;if(!t0)t0=Date.now();return zug()||Date.now()-t0>4000}},
  {name:'uhr',sicher:true,seite:true,offen:true,wenn:uhrNoetig,braucht:uhrNoetig,zurueck:'marsch',hell:'dom:#vbMenuKnopf',zeige:'uhr',hinweis:'uhrH',warte:da('#vbMenu')},
  {name:'tempo',seite:true,offen:true,wenn:uhrNoetig,braucht:da('#vbMenu'),zurueck:function(){return uhrNoetig()?'uhr':'marsch'},hell:'dom:#vbMenu [data-tempo="3"]',zeige:'tempo',hinweis:'tempoH',warte:function(){return S().tempo()===3||frage()}},
  {name:'marsch',sicher:true,seite:true,leicht:true,wenn:function(){return zug()&&!frage()},braucht:function(){return zug()||frage()},zurueck:'schluss',tu:menueZu,zeige:'marsch',warte:frage},
  {name:'ankunft',seite:true,offen:true,wenn:frage,hell:[sichtbar('#fremdFrage [data-wahl="kampf"]'),sichtbar('#fremdFrage [data-wahl="ergebnis"]')],marke:'dom:#fremdFrage [data-wahl="kampf"]',tu:menueZu,zeige:'ankunft',hinweis:'ankunftH',warte:function(){return !frage()}},
  {name:'schluss',wenn:function(){return !zug()},hell:'gate',zoom:1,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
