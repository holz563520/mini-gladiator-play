// WAS DIE DATEI TUT: Tutorial „Erste Sitzung“, Schritt KO9 (KOMITEE_FAHRPLAN.md): Beim ersten Besuch in The Undertaking stellen sich die fünf vom Komitee vor, höchstens 60 Sekunden. Nur Daten für L4TUT.neu (../tutorial.js), keine Zeichnung.
// · Beginnt unten im Saal, einmal je Spielstand (Kennung 'komitee' in l4t, alte Stände also auch einmal). Nie oben von selbst: bedingung() ist immer falsch. Später: Boden eines Raums antippen, „Explain this place“.
// · Der Tisch ist am Tag leer: Dann läutet die Vorstellung die Glocke (koLaeute, wie von Hand), und die fünf kommen die Treppe herunter. Sie reden in der Reihenfolge, in der sie eintreffen; wer schon auf dem Podest wartet, zuletzt.
//   Ist einer nicht da (spät am Abend, Uhr steht, ?ko8=0), wird sein Stuhl gezeigt.
// · Jede Blase geht nach ihrer Zeit (DAUER, zusammen 54,5 s) von selbst weiter, „Next“ ist schneller, „Skip“ beendet alles. Wartet ein Vortrag, führt der letzte Schritt auf „Take your seat“, sonst sagt er, wo der Knopf erscheint.
// · Drängt sich nie vor: Anfang nur, wenn die Karte unten frei zu sehen ist (kein Fenster, Kampf, Boss, keine Karte darüber), sonst wartet sie, solange man unten ist. Legt sich später etwas darüber, steht ihre Zeit.
//   Wird die Karte mitten darin verlassen, gilt sie als nicht gesehen und kommt beim nächsten Besuch.
// · Geladen wird die Datei auch beim Öffnen der Karte (Zeile in ../tutorial.js), damit der Knopf nach dem Laden da ist. Ein Zeitgeber, nur solange die Vorstellung läuft oder wartet; nichts je Bild.
// Texte sprache/tut-komitee-en.json. Notausschalter ?ko9=0 (kein Selbststart, kein Knopf, keine Zeile im Tagesbericht), ?vb7=0 (alle Tutorials), ?ko=0.
(function(root){
'use strict';
var T=root.L4TUT,D=root.document;if(!T)return;
var ID='komitee',KARTE='komitee',F=['voss','greasepalm','synergus','keeneye','bliss'],TAKT=250,ABEND=9000,Q=root.location&&root.location.search||'';
var AUS=/[?&]ko9?=0(?![0-9])/.test(Q),SELBST=!AUS&&(/[?&]vb7=1(?![0-9])/.test(Q)||!(root.navigator&&root.navigator.webdriver));      // Testbrowser wie im Gerüst: von selbst nur mit ?vb7=1
var DAUER={hallo:7000,platz:10000,spaeter:10000},JE=7500;      // Vorschläge (Regel 11): 7 + 5 × 7,5 + 10 = 54,5 s
var LAUF=0,WART=0,war='',zeit=0,vor=0;
function U(){return root.L4U||null}
function unten(){return !!U()&&!!U().offen&&U().offen()===KARTE}
function welt(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.zustand||{}}
function meldung(){return welt().komitee||null}
function wartet(){var m=meldung(),S=m&&m.stapel||[];return S.filter(function(s){return s.art==='wahl'})[0]||S[0]||null}
function buehne(){return !!D.getElementById('koDeck')}
function streifen(){return !!wartet()&&!!D.querySelector('#koSitz button')}
function warn(e){if(root.console)console.warn('KO9:',e)}

// ── Wer steht wo ──
function redner(k){var s=wartet();return !!s&&s.figur===k}
function figur(k){if(redner(k)||!unten())return null;return U().instanz().figuren().filter(function(f){return f.id==='ko8-'+k&&!f.aus&&f.x>-400})[0]?'figur:ko8-'+k:null}
function stelle(k){return function(){return redner(k)?{x:436,y:104,w:52,h:94}:figur(k)||'ko-stuhl'+F.indexOf(k)}}
function reihenfolge(){var L=root.L4KOLEBEN,s=L&&L.stand&&L.stand(),r=s&&s.s&&s.s.p&&s.s.p.rang||[0,1,2,3,4];return F.slice().sort(function(a,b){return redner(a)-redner(b)||r[F.indexOf(a)]-r[F.indexOf(b)]})}
function laeute(){var Z=welt(),m=meldung(),S=root.AT3SPIEL;if(!m||m.glocke||(Z.tick||0)%12000>=ABEND||F.some(figur))return;S.kern().befehl('koLaeute',{q:'v'+Date.now()})}

// ── Zeit: läuft nur, solange die Blase wirklich oben liegt ──
function sichtbar(){var b=D.querySelector('.tut-deck .tut-skip'),r=b&&b.getBoundingClientRect(),e=r&&r.width&&D.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !D.hidden&&!!e&&!!e.closest('.tut-deck')}
function takt(){LAUF=0;if(T.laeuft()!==ID)return;var n=root.performance.now(),dt=Math.min(1500,n-vor),s=T.lage().schritt;vor=n;if(s!==war){war=s;zeit=0}      // echte Zeit, damit ein langsames Gerät nicht über 60 s kommt
 if(sichtbar()&&(zeit+=dt)>=(DAUER[s]||JE)){zeit=0;if(DAUER[s]&&s!=='hallo')T.ueberspringen();else T.weiter()}
 if(T.laeuft()===ID)LAUF=root.setTimeout(takt,TAKT)}

// ── Anfang von selbst, Knopf „Explain this place“ ──
function frei(){var V=root.AT3VB,I=U().instanz(),c=I&&I._cv&&I._cv(),r;if(D.hidden||!meldung()||D.getElementById('s6Notiz')||!c||!I.laeuft()||T.karteAuf()||buehne()||V&&V.karten&&V.karten.offen().length)return false;r=c.getBoundingClientRect();
 return[.2,.45,.7].every(function(q){return D.elementFromPoint(r.x+r.width*.5,r.y+r.height*q)===c})}
function versuch(){WART=0;if(!SELBST||!unten()||T.gesehen(ID))return;if(T.laeuft()||!frei()){WART=root.setTimeout(versuch,700);return}T.starte(ID).catch(warn)}
function warte(ms){if(SELBST&&!WART&&unten()&&!T.gesehen(ID))WART=root.setTimeout(versuch,ms)}
function knopf(){var k=D.querySelector('#ludus4 .l4u .l4karte'),X=root.L4TIPPEN&&root.L4TIPPEN.texte(),p,b;if(!k||k.hidden||k.dataset.id!=='ko'||T.laeuft()||k.querySelector('[data-ko9]'))return;
 p=D.createElement('p');b=D.createElement('button');b.type='button';b.className='knopf klein';b.style.minHeight='44px';b.dataset.ko9='1';b.textContent=X&&X.tutorial&&X.tutorial.erklaeren||'Explain this place';b.onclick=function(){T.starte(ID,true).catch(warn)};p.appendChild(b);k.appendChild(p)}
if(root.addEventListener&&!AUS){
 root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id===KARTE)warte(900)});
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id!==KARTE||T.laeuft()!==ID)return;T.ueberspringen();T.stand(T.stand().filter(function(x){return x!==ID}))});
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte===KARTE&&/^ko-raum-/.test(d.id))root.setTimeout(knopf,0)});
 warte(900)}

function person(k){return{name:k,wer:k,zeige:k,wenn:unten,hell:stelle(k),zoom:1.5}}
var LEUTE=F.map(person),TUT={id:ID,ort:'ludus',titel:'The committee introduces itself',figur:{},
 bedingung:function(){return false},
 anfang:function(){var r=reihenfolge();LEUTE.sort(function(a,b){return r.indexOf(a.name)-r.indexOf(b.name)});TUT.schritte.splice.apply(TUT.schritte,[1,5].concat(LEUTE));laeute();war='';zeit=0;vor=root.performance.now();if(!LAUF)LAUF=root.setTimeout(takt,TAKT)},
 schritte:[{name:'hallo',wer:'synergus',wenn:unten,hell:'ko-tisch',zoom:1.05,zeige:'hallo'}].concat(LEUTE,[
  {name:'platz',wer:'schild',wenn:function(){return unten()&&streifen()},offen:true,fokus:'ko-platz',zoom:1.3,hell:'dom:#koSitz button',zeige:'platz',hinweis:'platzH',warte:buehne},
  {name:'spaeter',wer:'schild',wenn:function(){return unten()&&!wartet()},hell:'ko-platz',zoom:1.5,zeige:'spaeter'}])};
F.forEach(function(k){TUT.figur[k]=function(){return figur(k)}});
T.neu(TUT);
})(typeof self!=='undefined'?self:this);
