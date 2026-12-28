// WAS DIE DATEI TUT: Tutorial „Medicus, an der Tür“ mit Doktor Hirnhammer, Schritt SL15 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung.
// · Drei Teile: hier die Tür (wer kommt ins Bett, was kostet es, Knopf „See the patients“, hinein) → die Vorstellung des Doktors aus 1.0 (tut/medicus.js, KH10, unverändert) → Betten und Stuhl (tut/medicus-betten.js).
// · Beginnt beim ersten Antippen des Hauses, solange keine andere Führung läuft, nie von selbst: bedingung() ist darum immer falsch. Skip an der Tür gilt auch für den dritten Teil.
//   „Explain this place“ zeigt die Tür und danach drinnen die Betten noch einmal. Ist der Doktor gerade nicht vor dem Haus, spricht er durch die Tür (hell ist dann das Haus).
// Behandelt und gebucht wird nichts. Texte sprache/tut-medicus-haus-en.json. Notausschalter ?sl15=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT;if(!T)return;
var ID='medicus-haus',BETTEN='medicus-betten',ORT='medicus',FIG='sf6-medicus',folge=false;
function doktor(){var f=root.L4&&root.L4.figuren().filter(function(x){return x.id===FIG&&!x.aus&&x.x>0})[0];return f?'figur:'+FIG:ORT}
// Sein Gesicht für die Blase: die Großaufnahme wie am Stuhl (doktor-kopf.png aus at3/doktor-nah.js); bis das Bild da ist, bleibt es weg. ?dn=0: der Kopf aus medicus-leute.png wie bisher
var NAH=!/[?&]dn=0(?![0-9])/.test(root.location&&root.location.search||'');if(NAH&&T.kopfBild)T.kopfBild('doktor-kopf.png');
function gesicht(){if(NAH)return T.kopfBild?T.kopfBild('doktor-kopf.png'):null;var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='medicus'&&x.bild&&x.bild.img&&x.spec.blatt})[0]:null;if(!p)return null;
 var c=root.document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=96;g.imageSmoothingEnabled=false;g.drawImage(p.bild.img,8*48+11,21,30,30,0,0,96,96);return c}
function drin(){return !!(root.L4U&&root.L4U.offen()==='krankenhaus')}
function abgang(){var k=root.L4U&&root.L4U.karteVon&&root.L4U.karteVon(ORT);return !!k&&k.id==='krankenhaus'}
function karte(){return T.karteAuf(ORT)}
function warn(e){if(root.console)console.warn('SL15:',e)}
// Wiederholung: Die Betten sind schon gesehen, starten also nicht von selbst; nach der Tür gehören sie trotzdem dazu
function weiter(){if(!folge||!drin()||T.laeuft())return;var I=root.L4KHINTRO;if(I&&(I.laeuft()||I.stufe()<10))return;folge=false;T.starte(BETTEN,true).catch(warn)}

if(root.addEventListener){
 if(!/[?&]sl15=0(?![0-9])/.test(root.location&&root.location.search||''))root.addEventListener('ludus4:tap',function(e){if(!e.detail||e.detail.id!==ORT||T.gesehen(ID)||T.laeuft())return;
  root.setTimeout(function(){if(karte()&&!T.gesehen(ID)&&!T.laeuft())T.starte(ID).catch(warn)},700)});
 root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id!==ID)return;if(d.art==='skip'&&!T.gesehen(BETTEN))T.stand(T.stand().concat([BETTEN]));if(d.art==='ende'&&drin()&&T.gesehen(BETTEN)){folge=true;root.setTimeout(weiter,900)}});
 root.addEventListener('at3:khIntro',function(){root.setTimeout(weiter,300)});
 root.addEventListener('ludus4u:zu',function(){folge=false})}

T.neu({id:ID,ort:ORT,titel:'The Medicus',kopf:gesicht,
 bedingung:function(){return false},
 schritte:[
  {name:'hallo',hell:doktor,zoom:1.6,zeige:'hallo'},
  {name:'wer',hell:doktor,zoom:1.6,zeige:'wer'},
  {name:'halb',hell:doktor,zoom:1.6,zeige:'halb'},
  {name:'frei',hell:doktor,zoom:1.6,zeige:'frei'},
  {name:'haus',hell:ORT,zoom:1,zeige:'haus',hinweis:'hausH',warte:'tap:'+ORT},
  {name:'liste',wenn:karte,karte:true,braucht:karte,zurueck:'haus',fokus:ORT,zoom:1,hell:'dom:#ludus4 .l4karte',marke:'dom:#ludus4 .l4karte [data-sf8="a"]',zeige:'liste'},
  {name:'rein',wenn:abgang,karte:true,offen:true,braucht:function(){return drin()||karte()},zurueck:'haus',fokus:ORT,zoom:1,hell:'dom:#ludus4 .l4karte .l4unten',zeige:'rein',hinweis:'reinH',warte:drin}]});
})(typeof self!=='undefined'?self:this);
