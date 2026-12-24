// WAS DIE DATEI TUT: Tutorial „Ludus“, Schritt SL17 (SPIELFELD2_FAHRPLAN.md): „Die teuerste Lektion des Lanisters“ (1.0 lesson.js) als kurze Szene vor dem Ludus-Haus, danach The Men (GM6), ein Mann mit seinen Schlössern (GM2, GM3) und Numerius (GM7).
// · Beginnt beim ersten Antippen des Ludus-Hauses, solange keine andere Führung läuft, nie von selbst: bedingung() ist darum immer falsch. Sonst „Explain this place“. Ohne das neue Menü (?gm=0, ?gm6=0) kein Selbststart.
// · Darsteller sind die Originalfiguren vom Feld: der Lanista (npc.js NF5) geht seinen eigenen Weg, Grom (schmiede.js) wird im Takt des Tutorials geführt (Funktion bei warte), keine eigene Bildschleife, nichts neu
//   gezeichnet. Danach gehen beide von selbst wieder an die Arbeit. Ist Grom fort (KH9a) oder fehlt der Lanista, entfällt die Szene, das Menü wird trotzdem erklärt. Der Löwenkampf wird nur erzählt.
// · Der Tagesbericht wartet, bis die Führung zu Ende ist. Nichts wird umgestellt, gekauft oder gelöst: Antippbar ist nur, was weiterführt. Gemerkt wird vor The Men und vor Numerius.
// Texte sprache/tut-ludus-en.json. Notausschalter ?sl17=0 (kein Selbststart), ?vb7=0 (alle Tutorials).
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='ludus',ORT='ludus',PL={x:1330,y:886},PG={x:1386,y:888},GEHT=62,GEDULD=13;
var an=false,P=null,len=0,weg=0,t0=0,zeit=0;
function el(q){var e=D.querySelector(q);return e&&!e.hidden&&e.getClientRects().length?e:null}
function da(q){return function(){return !!el(q)}}
// Stelle in einer rollenden Seite: rollt sie herein, sobald sie außerhalb liegt, und zeigt nur ihren sichtbaren Teil
function sichtbar(q){return function(){var e=el(q),k=e&&e.parentElement,b,c,o,u;if(!e)return null;while(k&&k!==D.body&&!(k.scrollHeight>k.clientHeight+1&&/auto|scroll/.test(root.getComputedStyle(k).overflowY)))k=k.parentElement;
 if(!k||k===D.body)return 'dom:'+q;b=e.getBoundingClientRect();c=k.getBoundingClientRect();if(b.top<c.top-1||b.bottom>c.bottom+1&&b.top>c.top+5){k.scrollTop+=b.top<c.top?b.top-c.top-4:Math.min(b.bottom-c.bottom+4,b.top-c.top-4);b=e.getBoundingClientRect()}
 o=Math.max(b.top,c.top);u=Math.min(b.bottom,c.bottom);return u-o>8?{x:b.left,y:o,w:b.width,h:u-o,bild:true}:null}}

// ── Darsteller ──
function S(){return root.L4&&root.L4.schmiede}
function grom(){var s=S();return s&&s.grom&&root.L4.figuren().filter(function(f){return f.id==='sf4-schmied'})[0]||null}
function lan(){var N=root.L4NPC,p=N&&N.lanista&&N.lanista();return p&&p.an&&p.bild?p:null}
function sieht(x,y){var c=root.L4.kamera();return Math.abs(x-c.x)<c.cw/2/c.z+26&&y>c.y-c.ch/2/c.z-8&&y<c.y+c.ch/2/c.z+84}
function auf(W,d){for(var i=1;i<W.length;i++){var n=Math.hypot(W[i].x-W[i-1].x,W[i].y-W[i-1].y);if(d<=n&&n){var u=Math.max(0,d)/n;return{x:W[i-1].x+(W[i].x-W[i-1].x)*u,y:W[i-1].y+(W[i].y-W[i-1].y)*u}}d-=n}return W[W.length-1]}
function lang(W){for(var l=0,i=1;i<W.length;i++)l+=Math.hypot(W[i].x-W[i-1].x,W[i].y-W[i-1].y);return l}
// Von wo aus sie zu sehen sind: das letzte Stück des Wegs, das außerhalb des Bilds beginnt (steht einer schon im Bild, geht er von dort)
function vorn(W,x,y){if(sieht(x,y))return 0;var d=lang(W);while(d>0){var p=auf(W,d);if(!sieht(p.x,p.y))break;d-=10}return Math.max(0,d)}
function kannSzene(){var g=grom();return !!(g&&!g.fremd&&S().grom.da()&&lan()&&root.L4NPC.lanWege)}
function auftritt(){var g=grom(),l=lan(),W=root.L4.weg({x:g.x,y:g.fy},PG)||[{x:g.x,y:g.fy},PG],d,p;an=true;
 g.fremd=true;g.weg=null;S().grom.halt(true);P=W;len=lang(W);weg=vorn(W,g.x,g.fy);stell(g);
 W=[{x:Math.round(l.x),y:Math.round(l.fy)},PL];if(!sieht(l.x,l.fy)){W=root.L4.weg(W[0],PL)||W;d=vorn(W,l.x,l.fy);p=auf(W,d);l.x=p.x;l.fy=p.y}
 l.halt=0;l.sagen=0;l.akt=Math.hypot(PL.x-l.x,PL.y-l.fy)<2?null:{pf:root.L4NPC.lanWege().weg({x:Math.round(l.x),y:Math.round(l.fy)},PL),d:0,dir:0,ort:'ludus'};if(!l.akt)steht(l)}
function stell(g){var p=auf(P,weg),dx=p.x-g.x;if(Math.abs(dx)>.05)g.dir=dx>0?1:-1;g.x=p.x;g.y=g.fy=p.y}
function steht(l){l.ort='ludus';l.dir=0;l.pose='stehen';l.halt=1e6}
// true, sobald beide voreinander stehen; dauert es zu lange, wird schon geredet
function kommen(){var n=root.performance.now(),dt=t0?Math.min(.1,(n-t0)/1000):0,g=grom(),l=lan();t0=n;zeit+=dt;if(!g||!l)return true;if(!an){if(zeit>.9)auftritt();return false}
 if(weg<len){weg=Math.min(len,weg+GEHT*dt);g.lauf+=GEHT*dt*.62;stell(g);g.haltung='walk'}if(weg>=len){g.haltung='stand';g.dir=-1}
 if(!l.akt&&l.halt<1e5)steht(l);return weg>=len&&!l.akt&&zeit>3||zeit>GEDULD}
function fest(){var g=grom(),l=lan();if(g){weg=len;stell(g);g.haltung='stand';g.dir=-1}if(l&&(l.akt||l.halt<1e5)){l.akt=null;l.x=PL.x;l.fy=PL.y;steht(l)}}
function heim(){if(!an)return;an=false;var g=grom(),l=lan(),W;if(l){l.halt=1.5;l.ruhe=6}
 if(g){W=(root.L4.weg({x:g.x,y:g.fy},'forge')||[]).slice(1);g.fremd=false;g.job=5;g.jt=0;g.weg=W.length?W:null;if(W.length)g.haltung='walk'}      // geht zu Fuß zurück, danach macht er weiter wie immer
 if(S()&&S().grom)S().grom.halt(false)}
// Wird es mitten in der Führung Mitternacht, legte sich der Tagesbericht (bericht.js) unter das Dunkel, verdeckte das Haus und schlösse Numerius: er wartet, bis sie zu Ende ist
var BERICHT=null;
function ruhe(){var B=root.AT3BERICHT;if(B&&B.offen&&B.offen())B.zu()}
function nachholen(){var R=BERICHT,B=root.AT3BERICHT;BERICHT=null;if(R&&B&&B.neuer)root.setTimeout(function(){B.neuer(R)},1200)}
function steh(){return an}
function buehne(){return an?{x:PL.x-28,y:PL.y-82,w:PG.x-PL.x+58,h:92}:ORT}
function rede(name,wer,o){o=o||{};o.name=o.zeige=name;o.wer=wer;o.hell=buehne;o.zoom=1.5;o.wenn=o.wenn||steh;return o}

// ── The Men, der Mann, Numerius ──
function men(){var M=root.AT3MEN;return !!(M&&M.da&&M.da())}
function leute(){var s=root.AT3SPIEL,p=s&&s.glad&&s.glad.per||{};return Object.keys(p).some(function(k){return p[k]})}
var KNOPF='#ludus4 .l4karte [data-sf8="m"]',liste=da('#gmm'),mann=da('#gm'),num=da('#gm7'),menue=da('#vbMenu');
function offen(){return liste()||mann()}
function frei(){return !offen()&&!num()}
function hatNum(){return !!root.AT3NUMERIUSSEITE&&!!root.AT3VB&&!!root.AT3VB.an}
function aufSeite(n){return function(){var e=el('#gm');return !!e&&e.dataset.seite===n}}
function wo(){return mann()?'seiten':liste()?'treppe':'komm'}
function l(name,q,o){o=o||{};var w=o.wenn;o.name=o.zeige=name;o.seite=true;o.hell=sichtbar(q);o.wenn=function(){return liste()&&!!el(q)&&(!w||w())};o.braucht=o.braucht||liste;o.zurueck=wo;return o}
function m(name,q,o){o=o||{};o.name=o.zeige=name;o.seite=true;o.hell=sichtbar(q);o.wenn=o.wenn||function(){return mann()&&!!el(q)};o.braucht=o.braucht||mann;o.zurueck=wo;return o}
function n(name,q,o){o=o||{};o.name=o.zeige=name;o.wer='n';o.seite=true;o.hell=sichtbar(q);o.wenn=function(){return num()&&!!el(q)};o.braucht=o.braucht||num;o.zurueck='num';return o}

if(root.addEventListener){
 if(!/[?&]sl17=0(?![0-9])/.test(root.location&&root.location.search||''))root.addEventListener('ludus4:tap',function(e){if(!e.detail||e.detail.id!==ORT||T.gesehen(ID)||T.laeuft())return;
  root.setTimeout(function(){if(T.karteAuf(ORT)&&men()&&!T.gesehen(ID)&&!T.laeuft())T.starte(ID).catch(function(x){if(root.console)console.warn('SL17:',x)})},700)});
 root.addEventListener('at3:tutorial',function(e){var d=e.detail||{};if(d.id===ID&&(d.art==='ende'||d.art==='skip')){heim();nachholen()}});
 root.addEventListener('at3:tagesbericht',function(e){if(T.laeuft()===ID){var B=root.AT3BERICHT;if(B&&B.offen&&B.offen()){BERICHT=e.detail;ruhe()}}})}      // läuft nach bericht.js, im selben Zug: die Karte ist wieder zu, bevor vollbild-karten.js ihretwegen andere schließt

var TUT={id:ID,ort:ORT,titel:'The Lanista’s most expensive lesson',kopf:'sf4-schmied',
 bedingung:function(){return false},
 anfang:function(){heim();t0=0;zeit=0;weg=len=0},
 schritte:[
  // ── Die teuerste Lektion ──
  {name:'tuer',wer:'schild',wenn:kannSzene,hell:ORT,zoom:1,zeige:'tuer'},
  rede('gold','l',{wenn:kannSzene,tu:function(){t0=0;zeit=0},hell:function(){return{x:PL.x-28,y:PL.y-82,w:PG.x-PL.x+58,h:92}},warte:kommen}),
  rede('ausgegeben','g',{tu:fest}),rede('wofuer','l'),rede('rechnung','g'),rede('loewe','g'),rede('gewonnen','l'),rede('apfel','g'),rede('lektion','g'),rede('ob','g'),rede('sterben','l'),rede('budget','g'),rede('wert','l'),
  // ── The Men ──
  {name:'niemand',wenn:function(){return men()&&!leute()},hell:ORT,zoom:1,zeige:'niemand'},
  {name:'komm',sicher:true,wenn:function(){return men()&&leute()&&frei()},braucht:frei,zurueck:wo,hell:ORT,zoom:1,zeige:'komm',hinweis:'kommH',warte:'tap:'+ORT},
  {name:'knopf',wenn:function(){return men()&&leute()&&frei()},karte:true,offen:true,braucht:function(){return T.karteAuf(ORT)||offen()},zurueck:'komm',fokus:ORT,zoom:1,hell:sichtbar(KNOPF),zeige:'knopf',hinweis:'knopfH',warte:offen},
  l('treppe','#gmm .gmmbuehne'),
  l('fragt','#gmm .gmmnot'),
  l('rang','#gmm .gmmrang'),
  l('filter','#gmm .gmmfilter'),
  l('zeile','#gmm .gmmz .gmmm'),
  l('pfeil','#gmm .gmmz .gmml'),
  l('mann','#gmm .gmmz .gmmm',{offen:true,hinweis:'mannH',braucht:offen,warte:mann}),
  m('seiten','#gm .gmseiten'),
  m('gear','#gm .gmseiten [data-w="gear"]',{offen:true,hinweis:'gearH',warte:aufSeite('gear')}),
  m('schloss','#gm .gm3l',{wenn:function(){return !!root.AT3MANNGEAR&&aufSeite('gear')()}}),      // die Kacheln kommen einen Augenblick nach der Seite
  m('back','#gm [data-gm="back"]',{offen:true,hinweis:'backH',braucht:offen,warte:function(){return !mann()}}),
  l('zu','#gmm [data-gmm="zu"]',{offen:true,hinweis:'zuH',braucht:function(){return true},warte:function(){return !offen()}}),
  // ── Numerius ──
  {name:'num',sicher:true,seite:true,offen:true,wenn:function(){return hatNum()&&frei()},braucht:function(){return !offen()},zurueck:'num',tu:function(){root.L4.karteZu&&root.L4.karteZu()},hell:'dom:#vbMenuKnopf',zeige:'num',hinweis:'numH',warte:function(){return menue()||num()}},
  {name:'bild',seite:true,offen:true,wenn:function(){return hatNum()&&!num()},braucht:function(){return menue()||num()},zurueck:'num',hell:sichtbar('#gm7Knopf'),zeige:'bild',hinweis:'bildH',warte:num},
  n('amt','#gm7 .g7buehne'),
  n('waffen','#gm7 [data-g7="waffen"]'),
  n('verkauf','#gm7 [data-g7="verkauf"]'),
  n('gesperrt','#gm7 .g7k.zu'),
  n('immer','#gm7 .g7k:not(.zu)'),
  n('fort','#gm7 [data-g7="zu"]',{offen:true,hinweis:'fortH',braucht:function(){return true},warte:function(){return !num()}}),
  {name:'schluss',hell:buehne,zoom:1.4,zeige:'schluss'}]};
TUT.schritte.forEach(function(s){var b=s.braucht;s.braucht=function(){ruhe();return b?b():true};if(!s.zurueck)s.zurueck=s.name});      // je Bild gefragt
T.neu(TUT);
})(typeof self!=='undefined'?self:this);
