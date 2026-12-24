// WAS DIE DATEI TUT: Tutorial „Hühnerfrau“ mit der Hühnerschule, Schritt SL16 (SPIELFELD2_FAHRPLAN.md). Nur Daten für L4TUT.neu (../tutorial.js), keine eigene Zeichnung, keine eigene Schleife.
// · Erster Teil in ihrem Markt (../../hahn/markt.js, HU6a): drei Käfige, Preis, selbst einen Hahn kaufen (der echte Kauf, freiwillig), Nahansicht mit NOW und LIMIT, wohin er kommt. Hähne sind die einzigen Tiere, die man kauft (Regel 24).
// · Zweiter Teil nach 1.0 huehnerschule.js als kurze Szene: Der Lanista und Grom rufen sich quer über den Hof zu, was ein Hahn kann und wie er lernt. Alle drei sind die echten Figuren vom Spielfeld (../npc.js, ../schmiede.js).
// · Beginnt beim ersten Öffnen des Markts (Frage einmal je Sekunde); ein angefangenes geht nach dem Laden bei der Szene weiter. Markt und Nahansicht liegen sehr hoch, darum hebt eine Regel die Blase darüber, nur solange dieses Tutorial läuft; fragt das Spiel etwas (Kampf angekommen), liegt die Frage oben. Der Tagesbericht wartet solange unsichtbar, sonst deckte er um Mitternacht die Szene zu.
// Texte sprache/tut-huehnerfrau-en.json. Notausschalter ?sl16=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='huehnerfrau',ORT='chicken-woman',HUHN='figur:sf6-huhn',WAGEN='figur:sf6-wagen',AUS=/[?&]sl16=0(?![0-9])/.test(root.location&&root.location.search||''),STIL=null,hatte=0,habe=0;
function el(q){var e=D.querySelector(q);return e&&!e.hidden&&e.getClientRects().length?e:null}
function da(id){return root.L4.figuren().some(function(f){return f.id===id&&f.x>-900})}
function frau(){return da('sf6-huhn')?[HUHN,WAGEN]:null}
function wer(id,sonst){return function(){return da(id)?'figur:'+id:sonst}}
var grom=wer('sf4-schmied','forge'),lanista=wer('sf6-lanista','ludus');

// ── Markt und Nahansicht ──
function M(){var m=root.AT3HAHNMARKT;return m&&m.offen()||null}
function markt(){var m=M();if(!m||!m.d||!el('.hum-l'))return false;habe=m.d.haehne.length;return true}
function nah(){return !!el('.huv')}
function frei(){var m=M();return m&&m.d?m.d.angebot.filter(function(e){return !e.weg}):[]}
function kannKauf(){var m=M();return markt()&&!!m.d.platz&&frei().some(function(e){return m.d.gold>=e.preis})}
function raus(){var m=M();if(m&&!m.laeuft)m.F.zu()}
// Stelle in einem rollenden Fenster: rollt sie herein, sobald sie außerhalb liegt oder unter der festen Knopfleiste; unten ins Bild, damit die Blase darüber Platz hat
function stelle(k,q){return function(){var e=el(k+' '+q),R=e&&e.parentElement,l=el(k+(k==='.huh'?' .huh-a':' .huv-a')),b,o,u;if(!e)return null;while(R&&R!==D.body&&!(R.scrollHeight>R.clientHeight+1&&/auto|scroll/.test(root.getComputedStyle(R).overflowY)))R=R.parentElement;
 if(R&&R!==D.body){b=e.getBoundingClientRect();o=Math.max(0,R.getBoundingClientRect().top);u=Math.min(root.innerHeight,R.getBoundingClientRect().bottom);if(l&&!l.contains(e)&&root.getComputedStyle(l).position==='sticky')u=Math.min(u,l.getBoundingClientRect().top);if(b.bottom>u+1||b.top<o-1)R.scrollTop+=b.bottom-u+6}return 'dom:'+k+' '+q}}
function imMarkt(name,o){o.name=name;o.zeige=o.zeige||name;o.seite=true;o.wenn=o.wenn||markt;if(o.braucht===undefined){o.braucht=markt;o.zurueck='schule'}return o}
function stil(an){if(an&&!STIL){STIL=D.createElement('style');STIL.textContent='html .tut-deck.seite{z-index:2147483000!important}html.vbFrage .tut-deck.seite{z-index:50!important}#ludus4 .lb2karte{display:none!important}';D.head.appendChild(STIL)}else if(!an&&STIL){STIL.remove();STIL=null}}
if(root.addEventListener)root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id===ID)stil(d.art!=='ende'&&d.art!=='skip')});

function rede(name,w,hell){return{name:name,wer:w,hell:hell,zoom:1.7,zeige:name}}
T.neu({id:ID,ort:ORT,titel:'The Chicken Woman explains roosters',kopf:'sf6-huhn',
 bedingung:function(){if(AUS||T.laeuft())return false;if(T.stand().some(function(x){return String(x).indexOf(ID+'@')===0}))return !M();if(markt()&&!nah())T.starte(ID);return false},      // im Markt ist das Feld verdeckt, das Gerüst finge erst nach dem Schließen an
 anfang:function(){hatte=0;habe=0},
 werte:function(){var L=frei();return{preis:L.length?L[0].preis:8}},
 schritte:[
  {name:'fort',wenn:function(){return !markt()&&!frau()},hell:'courtyard',zoom:1,wer:'schild',zeige:'fort'},
  {name:'komm',wenn:function(){return !markt()&&!!frau()},hell:frau,zoom:1.3,offen:true,sperre:['sf6-huhn','sf6-wagen'],zeige:'komm',hinweis:'kommH',warte:markt},
  imMarkt('hallo',{hell:stelle('.huh','canvas[data-markt]')}),
  imMarkt('regel',{hell:stelle('.huh','canvas[data-markt]')}),
  imMarkt('kaefige',{wenn:function(){return markt()&&frei().length>0},hell:stelle('.huh','.hum-l')}),
  imMarkt('leer',{wenn:function(){return markt()&&!frei().length},hell:stelle('.huh','.hum-l')}),
  imMarkt('pleite',{wenn:function(){return markt()&&frei().length>0&&!kannKauf()},hell:stelle('.huh','.hum-l')}),
  imMarkt('kauf',{wenn:kannKauf,offen:true,tu:function(){hatte=habe},hell:[stelle('.huh','.hum-l'),'dom:.huh .huh-a'],marke:function(){return 'dom:.huh .hum-l'+(frei().length<3?' button:not([disabled])':'')},hinweis:'kaufH',braucht:null,warte:function(){return nah()||!markt()||habe>hatte&&!M().laeuft}}),
  // ── Nahansicht des gekauften Hahns (HU3) ──
  {name:'auftritt',seite:true,offen:true,wenn:nah,braucht:nah,zurueck:'schule',hell:'dom:.huv .huv-s',zeige:'auftritt',warte:function(){return !!el('.huv .huv-t.da')}},
  {name:'werte',seite:true,wenn:nah,braucht:nah,zurueck:'schule',hell:function(){return stelle('.huv',root.innerHeight<520?'thead':'table')()},zeige:'werte'},
  {name:'heim',seite:true,offen:true,wenn:nah,hell:'dom:.huv [data-hu="fertig"]',zeige:'heim',hinweis:'heimH',warte:function(){return !nah()}},
  imMarkt('zu',{offen:true,hell:stelle('.huh','.huh-a .haupt'),braucht:null,hinweis:'zuH',warte:function(){return !M()}}),
  // ── Hühnerschule ──
  Object.assign(rede('schule','l',lanista),{sicher:true,tu:raus}),
  rede('zahlen','g',grom),
  rede('training','l',lanista),
  rede('lernen','g',grom),
  rede('wo','g',grom),
  rede('tot','l',lanista),
  rede('suppe','g',grom),
  rede('wunden','g',grom),
  {name:'schluss',hell:function(){return frau()||'courtyard'},zoom:1.4,zeige:'schluss'}]});
})(typeof self!=='undefined'?self:this);
