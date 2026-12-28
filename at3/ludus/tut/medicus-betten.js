// WAS DIE DATEI TUT: Tutorial „Medicus, Betten und Stuhl“ mit Doktor Hirnhammer, Schritt SL15 (SPIELFELD2_FAHRPLAN.md), dritter Teil nach tut/medicus-haus.js. Nur Daten für L4TUT.neu, keine eigene Zeichnung.
// · Krankenzimmer (Bett eines echten Patienten oder ein leeres, vier Bettsorten, Wandtafel mit Liste, KH4), dann hinauf zum Stuhl (Auswahl, Bettruhe, KH5). Es wird niemand behandelt, niemand setzt sich.
// · Beginnt, wenn die Vorstellung des Doktors (tut/medicus.js, KH10) ganz gesehen ist: gleich danach auf ihrer Karte „What is where“, sonst beim nächsten Betreten. Wer sie überspringt, hat für diesen Besuch Ruhe.
//   Nie, wenn jemand gleich auf eine andere Etage geht oder schon eine Karte offen ist. bedingung() ist darum immer falsch.
// Texte sprache/tut-medicus-betten-en.json. Notausschalter ?sl15=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='medicus-betten',ORT='medicus',PLAN='kh-erklaert',TAFEL='kh4-tafel-ort',LISTE='kh4-liste',STUHL='kh-stuhl',bett=null,nachFilm=false,still=false;
function U(){return root.L4U||null}
function I(){return root.L4KHINTRO}
function drin(){return !!U()&&U().offen()==='krankenhaus'}
function etage(){return drin()?root.L4KRANKENHAUS.etage():''}
function unten(){return /^wards/.test(etage())}
function oben(){return etage()==='shop'}
function da(id){return drin()&&!!U().instanz()&&!!U().instanz().ortVon(id)}
function fenster(){return D.querySelector('#ludus4 .kh5')}
function warn(e){if(root.console)console.warn('SL15:',e)}
function knopf(e){return 'dom:#ludus4 .khEtagen [data-etage="'+e+'"]'}
// Bett des schwersten Patienten auf dieser Etage, einmal je Tutorial gesucht; sonst das erste leere
function patient(){var G=root.AT3SPIEL&&root.AT3SPIEL.glad,P=G&&G.per||{},n=root.L4KRANKENHAUS.nr(etage())-3,J=root.L4KRANKENHAUS.JE_ETAGE,b=null;
 Object.keys(P).forEach(function(k){var p=P[k];if(p.bett&&Math.floor(p.bett.nr/J)===n&&(!b||p.hp<b.hp))b={hp:p.hp,ort:'kh-bett-'+p.bett.nr%J}});return b}
function suche(){bett=unten()?patient():null}
// Sichtbarer Teil der Auswahl im Fenster des Stuhls, höchstens zwei Fünftel der Seite, damit die Blase daneben passt
function auswahl(){var f=fenster(),e=f&&f.querySelector('.kh5r'),b=e&&e.getBoundingClientRect();return b&&b.width?{x:b.left,y:b.top,w:b.width,h:Math.min(b.height,root.innerHeight*.4),bild:true}:null}

// Sein Gesicht für die Blase: die Großaufnahme wie am Stuhl (doktor-kopf.png); ?dn=0: der Kopf aus medicus-leute.png
var NAH=!/[?&]dn=0(?![0-9])/.test(root.location&&root.location.search||'');if(NAH&&T.kopfBild)T.kopfBild('doktor-kopf.png');
function gesicht(){if(NAH)return T.kopfBild?T.kopfBild('doktor-kopf.png'):null;var N=root.L4NPC,p=N&&N.personen?N.personen().filter(function(x){return x.id==='medicus'&&x.bild&&x.bild.img&&x.spec.blatt})[0]:null;if(!p)return null;
 var c=root.document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=96;g.imageSmoothingEnabled=false;g.drawImage(p.bild.img,8*48+11,21,30,30,0,0,96,96);return c}
// Der Fingertipp, der den Stuhl trifft, darf nicht zugleich einen Mann in der Liste wählen, die darunter aufgeht (quer und am PC)
var halt=null;
function schlucken(){los();halt=function(e){if(e.target.closest&&e.target.closest('.kh5')){e.stopPropagation();e.preventDefault()}};D.addEventListener('click',halt,true)}
function los(){if(halt)D.removeEventListener('click',halt,true);halt=null}
function versuch(film){if(still||!drin()||T.gesehen(ID)||T.laeuft()||I()&&(I().laeuft()||I().stufe()<10)||fenster())return;if(film===true?T.karteAuf()&&!T.karteAuf(PLAN):T.karteAuf()||!oben())return;T.starte(ID).catch(warn)}
if(root.addEventListener)root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id===ID&&halt&&d.schritt!=='stuhl'||d.art==='skip'||d.art==='ende')root.setTimeout(los,d.art==='schritt'?250:0)});
if(root.addEventListener&&!/[?&]sl15=0(?![0-9])/.test(root.location&&root.location.search||'')){
 root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='krankenhaus'&&!T.gesehen(ID))root.setTimeout(function(){versuch(false)},900)});
 root.addEventListener('at3:khIntro',function(){var m=I()&&I().mess.szenen;still=!m||m.length<5;if(!still)root.setTimeout(function(){versuch(true)},300)});
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='krankenhaus')still=false})}

T.neu({id:ID,ort:ORT,titel:'The Beds and the Chair',kopf:gesicht,
 bedingung:function(){return false},
 anfang:function(){bett=null;nachFilm=T.karteAuf(PLAN)},
 schritte:[
  {name:'oben',wenn:function(){return !drin()},hell:ORT,zoom:1,zeige:'oben',hinweis:'obenH',warte:'tap:'+ORT},
  {name:'rein',wenn:function(){return !drin()},karte:true,offen:true,braucht:function(){return drin()||T.karteAuf(ORT)},zurueck:'oben',fokus:ORT,zoom:1,hell:'dom:#ludus4 .l4karte .l4unten',zeige:'rein',hinweis:'reinH',warte:drin},
  {name:'plan',wenn:function(){return nachFilm&&drin()&&!!I()},tu:function(){nachFilm=false;if(!T.karteAuf(PLAN))I().uebersicht()},karte:true,braucht:drin,zurueck:'oben',hell:'dom:#ludus4 .l4u .khiListe',zeige:'plan'},
  {name:'runter',wenn:function(){return !unten()},braucht:drin,zurueck:'oben',offen:true,hell:knopf('wards'),zeige:'runter',hinweis:'runterH',warte:unten},
  {name:'bett',tu:suche,wenn:function(){return unten()&&!!patient()},braucht:unten,zurueck:'runter',hell:function(){return bett&&bett.ort},zoom:1.6,zeige:'bett'},
  {name:'leer',wenn:function(){return unten()&&!patient()&&!bett},braucht:unten,zurueck:'runter',hell:'kh-bett-0',zoom:1.6,zeige:'leer'},
  {name:'sorten',braucht:unten,zurueck:'runter',hell:['kh-bett-2','kh-bett-3','kh-bett-12','kh-bett-13'],zoom:1,zeige:'sorten'},
  {name:'tafel',wenn:function(){return da(TAFEL)},braucht:unten,zurueck:'runter',offen:true,sperre:[TAFEL],hell:TAFEL,zoom:1.6,zeige:'tafel',hinweis:'tafelH',warte:'karte:'+LISTE},
  {name:'liste',wenn:function(){return T.karteAuf(LISTE)},karte:true,braucht:function(){return T.karteAuf(LISTE)},zurueck:'tafel',fokus:TAFEL,zoom:1,hell:'dom:#ludus4 .l4u .l4karte',zeige:'liste'},
  {name:'hoch',wenn:function(){return !oben()},braucht:drin,zurueck:'oben',offen:true,hell:knopf('shop'),zeige:'hoch',hinweis:'hochH',warte:oben},
  {name:'stuhl',tu:schlucken,wenn:function(){return !!root.L4KHSTUHL},braucht:oben,zurueck:'hoch',offen:true,sperre:[STUHL],hell:STUHL,zoom:1.6,zeige:'stuhl',hinweis:'stuhlH',warte:function(){return !!fenster()}},
  {name:'wahl',seite:true,wenn:fenster,braucht:fenster,zurueck:'stuhl',hell:auswahl,zeige:'wahl'},
  {name:'ruhe',seite:true,wenn:fenster,braucht:fenster,zurueck:'stuhl',hell:auswahl,zeige:'ruhe'},
  {name:'zu',seite:true,offen:true,wenn:fenster,hell:'dom:#ludus4 .kh5k button',zeige:'zu',hinweis:'zuH',warte:function(){return !fenster()}},
  {name:'schluss',braucht:drin,zurueck:'oben',hell:STUHL,zoom:1.3,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
