// WAS DIE DATEI TUT: Tutorial „Tor“ mit Orontes, Schritt SL16 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung, keine eigene Schleife.
// · Missionstafel und erster Kampf sind Sache von VB8. Hier kommt der Rest: Raids und Beasts, warum etwas nicht geht, dann der Auszug (SL9, ../auszug.js): sammeln, durchs Tor, und wer wie heimkommt.
// · Wie in 1.0 (outside.js) schickt Orontes die Leute hinaus. Er spricht nur, sein Gesicht steht in der Blase; er bleibt bei seinem Laden.
// · Der Spieler darf losschicken, was er will, oder die Tafel mit × schließen. Bei „Away Fixture“ folgt die Kamera seinem Mann durchs Tor; bei allem anderen geht es gleich mit der Heimkehr weiter.
// · Beginnt beim ersten Antippen von Tor oder Tafel, solange keine andere Führung läuft; ein angefangenes geht nach dem Laden bei der Heimkehr weiter.
// · Der Weg durchs Tor dauert bis zu einer Minute. Wird es dabei Mitternacht, wartet der Tagesbericht unsichtbar bis zum Ende, sonst deckte er das Tor zu.
// Texte sprache/tut-tor-en.json. Notausschalter ?sl16=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='tor',TOR='gate',BRETT='mission-board',KARTE='#ludus4 .l4karte',PLATZ={x:690,y:1352,w:230,h:88},AUS=/[?&]sl16=0(?![0-9])/.test(root.location&&root.location.search||'');
var alt={},trupp=null,go='',t0=0,STIL=null;
function el(q){var e=D.querySelector(q);return e&&!e.hidden&&e.getClientRects().length?e:null}
function sichtbar(q){return function(){var e=el(q),k=e&&e.parentElement,b,c;if(!e)return null;while(k&&k!==D.body&&!(k.scrollHeight>k.clientHeight+1&&/auto|scroll/.test(root.getComputedStyle(k).overflowY)))k=k.parentElement;
 if(k&&k!==D.body){b=e.getBoundingClientRect();c=k.getBoundingClientRect();if(b.bottom>c.bottom+1||b.top<c.top-1)k.scrollTop+=b.bottom>c.bottom?b.bottom-c.bottom+4:b.top-c.top-4}return 'dom:'+q}}      // rollt die Stelle in der Tafel herein (wie VB8)
function stil(an){if(an&&!STIL){STIL=D.createElement('style');STIL.textContent='#ludus4 .lb2karte{display:none!important}';D.head.appendChild(STIL)}else if(!an&&STIL){STIL.remove();STIL=null}}
function uhr(){t0=Date.now()}
function seit(){return Date.now()-t0}

// ── Tafel ──
function tafelDa(){return !!root.L4MISSION&&!!root.L4.ortVon(BRETT)}
function offen(){return T.karteAuf(BRETT)||T.karteAuf(TOR)}
function auf(){if(!offen())root.L4MISSION.tafel(BRETT)}
function kannKampf(){if(!root.AT3KAMPFSTART||!tafelDa())return false;try{var a=root.L4MISSION.arten().filter(function(x){return x.id==='foreign-arena'})[0],b=a&&a.bereit();return !!b&&!!b.ja}catch(e){return false}}
function brett(name,o){o.name=o.zeige=name;o.karte=true;o.wenn=o.wenn||tafelDa;o.tu=o.tu||auf;if(o.braucht===undefined){o.braucht=offen;o.zurueck=name}o.fokus=BRETT;o.zoom=1;return o}
function zeile(id){return sichtbar(KARTE+' [data-l4m-art="'+id+'"]')}
function wahl(){var K=root.AT3KAMPFWAHL;return K&&K.zustand()||null}
function bereit(){var w=wahl();return !!w&&w.bereit&&w.phase==='wahl'}
function fort(){var w=wahl();return !!w&&w.phase==='weg'}

// ── Der Trupp, der gerade losgeschickt wurde ──
function zuege(){var g=root.AT3SPIEL&&root.AT3SPIEL.glad,L=[];['fa','ang'].forEach(function(k){(g&&g[k]&&g[k].zug||[]).forEach(function(z){L.push({k:k+z.q,ids:z.ids||[]})})});return L}
function merken(){alt={};trupp=null;go='';zuege().forEach(function(z){alt[z.k]=1})}
function neu(){if(!trupp){var z=zuege().filter(function(z){return !alt[z.k]&&z.ids.length})[0];if(z)trupp=z.ids.slice()}return !!trupp&&!!root.L4AUSZUG}
function figur(id){return root.L4.figuren().some(function(f){return f.id==='sf5-'+id&&f.x>-900})}
// der Mann, dem die Kamera folgt: der erste, der noch zu sehen ist
function mann(){var L=(trupp||[]).filter(figur);return L.length?'figur:sf5-'+L[0]:null}
function draussen(id){return root.L4AUSZUG.fort(id)}
function amPlatz(id){var w=root.L4LEUTE&&root.L4LEUTE.wo(id);return !!w&&w.tat==='auszug'&&!w.weg}

if(root.addEventListener){
 if(!AUS)root.addEventListener('ludus4:tap',function(e){var o=e.detail&&e.detail.id;if(o!==TOR&&o!==BRETT||T.gesehen(ID)||T.laeuft())return;
  root.setTimeout(function(){if(offen()&&!T.gesehen(ID)&&!T.laeuft())T.starte(ID).catch(function(x){if(root.console)console.warn('SL16:',x)})},700)});
 root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id===ID)stil(d.art!=='ende'&&d.art!=='skip')});
 root.addEventListener('click',function(e){var b=T.laeuft&&T.laeuft()===ID&&e.target&&e.target.closest&&e.target.closest('[data-l4m]');if(b&&!b.disabled)go=b.dataset.l4m},true)}

T.neu({id:ID,ort:TOR,titel:'Orontes explains the gate',kopf:'sf6-orontes',
 bedingung:function(){return !AUS&&T.stand().some(function(x){return String(x).indexOf(ID+'@')===0})},      // von selbst nur, um Angefangenes zu beenden
 anfang:merken,
 schritte:[
  {name:'hallo',hell:TOR,zoom:1,zeige:'hallo'},
  brett('raub',{hell:zeile('raid-outpost')}),
  brett('tiere',{hell:zeile('catch-dogs')}),
  brett('warum',{hell:sichtbar(KARTE+' [data-l4m-art="foreign-arena"] .l4m-text>span:last-child')}),
  brett('los',{wenn:kannKampf,seite:true,offen:true,tu:function(){merken();auf()},hell:'dom:'+KARTE,marke:function(){return zeile('foreign-arena')()&&'dom:'+KARTE+' [data-l4m="foreign-arena"]'},hinweis:'losH',      // seite: höher hinauf, damit das × der Tafel frei bleibt
   braucht:null,warte:function(){return !offen()}}),
  {name:'suche',seite:true,wenn:function(){return go==='foreign-arena'&&!bereit()},tu:uhr,braucht:function(){return !!wahl()||seit()<15000},zurueck:'heimkehr',zeige:'suche',warte:bereit},
  {name:'wen',seite:true,offen:true,wenn:bereit,braucht:wahl,zurueck:'heimkehr',hell:['dom:#awF .leute','dom:#awF .haupt'],marke:'dom:#awF .haupt',zeige:'wen',hinweis:'wenH',warte:fort},
  {name:'zurueck',seite:true,offen:true,wenn:fort,hell:'dom:#awF .fort .haupt',zeige:'zurueck',hinweis:'zurueckH',tu:uhr,warte:function(){if(wahl()){uhr();return false}return neu()||seit()>4000}},
  // ── Auszug (SL9) ──
  {name:'geht',wenn:neu,tu:uhr,hell:function(){return mann()||PLATZ},zoom:1.3,zeige:'geht',warte:function(){return seit()>4500&&(trupp.every(amPlatz)||trupp.some(draussen))||seit()>60000}},
  {name:'sammeln',wenn:neu,tu:uhr,hell:PLATZ,zoom:1.3,zeige:'sammeln',warte:function(){return seit()>5000&&trupp.some(draussen)||seit()>55000}},
  {name:'raus',wenn:neu,tu:uhr,hell:function(){return mann()||PLATZ},zoom:1.3,zeige:'raus',warte:function(){return seit()>5000&&trupp.every(draussen)&&!mann()||seit()>30000}},
  {name:'schild',wenn:neu,hell:TOR,zoom:1.2,zeige:'schild'},
  {name:'niemand',wenn:function(){return !trupp&&!kannKampf()},hell:BRETT,zoom:1.4,zeige:'niemand'},
  {name:'heimkehr',sicher:true,hell:TOR,zoom:1,zeige:'heimkehr'},
  {name:'verletzt',hell:'medicus',zoom:1,zeige:'verletzt'},
  {name:'beute',hell:'warehouse',zoom:1,zeige:'beute'},
  {name:'fang',hell:'beastrium',zoom:1,zeige:'fang'},
  {name:'schluss',hell:TOR,zoom:1,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
