// WAS DIE DATEI TUT: Kleine Ziele nach der Führung, Oberfläche (AT3 Schritt S6, AT3_FAHRPLAN.md): self.L4ZIELE. Gerechnet und bezahlt wird nur im Weltkern (../ziele.js, Meldung at3:ziele).
// · Zettel: höchstens drei oben in der Missionstafel (missionen.js, Gruppe „ziele“ über L4MISSION.art). Der ganze Zettel lässt sich antippen und führt an die richtige Stelle, nur über vorhandene Wege (WOHIN).
// · Beginn: Ist die Führung VB8 vorbei (fertig, übersprungen, abgeschaltet oder das Spiel schon älter als drei Tage), schickt die Datei einmal zielStart. Bis dahin hängt nichts.
// · Erledigt: eine kleine Notiz oben auf dem Spielfeld, mehrere zugleich in einer. Sie wartet, bis nichts anderes offen ist (Fenster, Frage, Kampf, Tutorial, Weltkarte), und geht nach ein paar Sekunden von selbst.
// · Texte sprache/ziele-en.json. Nichts je Bild; ein Zeitgeber je Sekunde nur, bis die Ziele begonnen haben oder solange eine Notiz wartet. Nichts eigenes im Spielstand. Notausschalter ?s6=0 (auch ?sl2=0: ohne Tafel keine Zettel).
(function(root){
'use strict';
var D=root.document,L4=root.L4,Q=root.location&&root.location.search||'';if(!D||!L4||root.L4ZIELE||/[?&]s6=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VER=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var TX=null,M=null,LZ=-1,OFFEN=[],UHR=0,EL=null,ELUHR=0,ANG=false,DAUER=6500;
function S(){return root.AT3SPIEL||null}
function kern(){var s=S();return s&&typeof s.kern==='function'?s.kern():null}
function t(k,w){var o=TX;k.split('.').forEach(function(x){o=o==null?o:o[x]});o=o==null?k:String(o);if(w)for(var n in w)o=o.split('{'+n+'}').join(w[n]);return o}
function zahl(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')}

// ── Wohin ein Zettel führt: M = Eintrag der Missionstafel, T = Ort auf dem Spielfeld antippen ──
function mission(a){return function(){var X=root.L4MISSION,e=X&&X.arten().filter(function(x){return x.id===a})[0],b;if(!e)return{ok:false};try{b=e.bereit()}catch(x){b=null}
 return b&&b.ja?X.go(a):{ok:false,warum:b&&b.warum}}}
function ort(id,zoom){return function(){var o=L4.ortVon&&L4.ortVon(id),e;if(!o)return{ok:false};if(root.AT3VB&&root.AT3VB.an&&root.AT3VB.ansicht!=='ludus')root.AT3VB.zeige('ludus');L4.fokus(id,zoom||1);
 if(o.tippen){o.tippen();return{ok:true}}      // wie tippen.js: Orte mit eigener Antwort
 e=new root.CustomEvent('ludus4:tap',{detail:{id:id},cancelable:true});root.dispatchEvent(e);if(!e.defaultPrevented&&L4.karte)L4.karte(id);return{ok:true}}}
function turnier(){var U=root.AT3ARENATURNIERUI,m=U&&U.meldung&&U.meldung();return m&&(m.t||m.plan&&m.plan.art!=='tafel')?Promise.resolve(U.auf()).then(function(){return{ok:true}}):mission('foreign-arena')()}
// Markt: dorthin, wo gerade Ware liegt. Beute aus Überfällen gehört an den Stand „Fenced Goods“, sonst geht es zum Waffenstand
function markt(){var K=kern();return(K&&K.lagerDaten&&L4.ortVon&&L4.ortVon('stall-fenced')?K.lagerDaten():Promise.resolve(null)).catch(function(){return null}).then(function(d){return ort(d&&d.waren&&d.waren.length?'stall-fenced':'market-stall')()})}
var WOHIN={sweat:ort('training-cellar'),away:mission('foreign-arena'),grom:ort('forge'),raid:mission('raid-outpost'),market:markt,bunks:ort('slave-market'),beast:mission('catch-dogs'),bed:ort('medicus'),
 night:mission('night-work'),purse:markt,head:function(){return L4.ortVon&&L4.ortVon('stall-heads')?ort('stall-heads')():ort('market-stall')()},ambush:mission('set-ambush'),cup:turnier,grave:ort('hall-of-dead')};
function grund(w){var X=root.L4MISSION&&root.L4MISSION.texte&&root.L4MISSION.texte(),u=X&&X.unterwegs;return !w?t('fehler'):u&&u[w]||(/\s/.test(w)?w:'')}      // Satz aus der Tafel, ohne Grund der allgemeine, '' = der Spieler hat das Fenster selbst wieder zugemacht
function geh(id){var f=WOHIN[id],p;if(L4.karteZu)L4.karteZu();try{p=f?f():{ok:false}}catch(x){p=Promise.reject(x)}
 return Promise.resolve(p).catch(function(x){if(root.console)console.warn('S6:',x);return{ok:false}}).then(function(r){var g=r&&r.ok?'':grund(r&&r.warum);if(g&&L4.zeige){if(root.AT3VB&&root.AT3VB.an&&root.AT3VB.ansicht!=='ludus')root.AT3VB.zeige('ludus');
  L4.zeige('mission-board',g,{ms:5000,fokus:true,zoom:1})}return r})}

// ── Drei Zettel in der Missionstafel ──
function zettel(i){return M&&!M.pause&&M.zettel[i]||null}
function anmelden(){var X=root.L4MISSION;if(ANG||!X||!X.art||!TX)return;ANG=true;
 [0,1,2].forEach(function(i){X.art({id:'goal-'+(i+1),gruppe:'ziele',gruppenName:t('gruppe'),knopf:t('knopf'),still:true,zeigt:function(){if(!i)notizZu();return !!zettel(i)}/* Tafel geht auf: Die Notiz hat ihren Zweck erfüllt */,name:function(){var e=zettel(i);return e?t('ziele.'+e.id+'.name'):''},
  text:function(){var e=zettel(i);return e?t('ziele.'+e.id+'.text'):''},bereit:function(){var e=zettel(i);return e?{ja:true,warum:t('lohn',{gold:zahl(e.gold)})}:{ja:false}},oeffne:function(){var e=zettel(i);return e?geh(e.id):{ok:false}}})})}
// Der ganze Zettel ist der Knopf (die Taste darin behandelt missionen.js)
D.addEventListener('click',function(e){var c=e.target&&e.target.closest,z=c&&e.target.closest('#ludus4 .l4m-zeile[data-l4m-art^="goal-"]');if(!z||e.target.closest('[data-l4m]')||!root.L4MISSION)return;root.L4MISSION.go(z.dataset.l4mArt)});
// Offene Tafel nach einer Meldung erneuern, ohne zu springen
function tafelNeu(){var X=root.L4MISSION,id=X&&X.offen&&X.offen(),k=D.querySelector('#ludus4 .l4karte'),l=k&&!k.hidden&&k.dataset.id===id&&k.querySelector('.l4m-liste'),a;if(!l)return;a=l.scrollTop;X.tafel(id);l=k.querySelector('.l4m-liste');if(l)l.scrollTop=a}

// ── Notiz ──
function frei(){var T=root.L4TUT,V=root.AT3VB,k=D.querySelector('#ludus4 .l4karte'),m;if(D.hidden||V&&V.an&&V.ansicht!=='ludus'||T&&T.laeuft&&T.laeuft()||k&&!k.hidden)return false;if(root.L4U&&root.L4U.offen&&root.L4U.offen())return false;
 // Was liegt dort, wo die Notiz hin soll, und in der Bildmitte? Nur das Spielfeld selbst darf es sein
 return[[.5,.12],[.5,.5],[.5,.8]].every(function(q){m=D.elementFromPoint(root.innerWidth*q[0],root.innerHeight*q[1]);return !m||!!m.closest&&(!!m.closest('#ludus4')||m===D.body||m===D.documentElement)})}
function notizZu(){clearTimeout(ELUHR);if(EL){EL.remove();EL=null}}
function notiz(z){var f=D.getElementById('ludus4');if(!f)return;notizZu();EL=D.createElement('button');EL.type='button';EL.id='s6Notiz';EL.setAttribute('aria-label',z.join(' ')+' '+t('auf'));var a=D.createElement('span');a.setAttribute('role','status');
 z.forEach(function(s,i){var e=D.createElement(i?'span':'b');e.textContent=s;a.appendChild(e)});EL.appendChild(a);EL.onclick=function(){notizZu();if(root.L4MISSION){L4.fokus('mission-board',1);root.L4MISSION.tafel()}};f.appendChild(EL);ELUHR=setTimeout(notizZu,DAUER)}
function uhr(){if(!UHR)UHR=setInterval(takt,1000)}
function takt(){if(kern()&&!M)beginn();if(OFFEN.length&&TX&&!EL&&frei())notiz(OFFEN.shift());if(M&&!OFFEN.length){clearInterval(UHR);UHR=0}}
function zeilen(l,rest){var z;if(l.ids.length===1)z=[t('ziele.'+l.ids[0]+'.fertig'),t('erledigt',{name:t('ziele.'+l.ids[0]+'.name'),gold:zahl(l.gold)})];
 else z=[t('mehrere',{n:l.ids.length,gold:zahl(l.gold)}),l.ids.map(function(i){return t('ziele.'+i+'.name')}).join(' · ')];if(!rest)z.push(t('alle'));return z}

// ── Beginn nach der Führung ──
var GEFRAGT=0;
function fuehrungVorbei(){var T=root.L4TUT,G=S()&&S().glad;if(!G||!G.platz)return false;if(/[?&]s6=1(?![0-9])/.test(Q)||!T)return true;if(T.laeuft&&T.laeuft())return false;if(T.gesehen('erste-schritte'))return true;
 return (G.heute|0)>=3||/[?&]vb8=0(?![0-9])/.test(Q)}      // ab Tag 3 beginnt die Führung nicht mehr (tut/erste-schritte.js)
function beginn(){if(M||!TX||Date.now()-GEFRAGT<5000||!fuehrungVorbei())return;GEFRAGT=Date.now();BEGONNEN=true;kern().befehl('zielStart',{})}
var BEGONNEN=false;

// ── Meldung des Weltkerns ──
function meld(d){var erst=!M;M=d||null;if(!M){uhr();return}if(!TX)return;anmelden();var l=M.letzt,n=l?l.n:0;
 if(erst){LZ=n;if(BEGONNEN&&!M.pause&&M.zettel.length===3&&!M.letzt){OFFEN.push([t('neu')]);uhr()}}      // nur, wenn sie gerade eben begonnen haben, nicht nach dem Laden
 else if(n>LZ){LZ=n;OFFEN.push(zeilen(l,M.alle-M.fertig));uhr()}BEGONNEN=false;tafelNeu()}
root.addEventListener('at3:ziele',function(e){meld(e.detail)});

// ── Stil: Papier am Nagel, Farben aus spiel.css ──
var st=D.createElement('style');st.id='s6Css';
st.textContent='#ludus4 .l4m-zeile[data-l4m-art^="goal-"]{position:relative;margin:9px 5px 11px 2px;padding:13px 8px 11px 11px;border:0;background:#efe3c0;color:#2a1a10;cursor:pointer;filter:drop-shadow(2px 2px 0 rgba(58,38,22,.55));'+
 'clip-path:polygon(0 2px,22% 0,48% 2px,77% 0,100% 1px,100% calc(100% - 4px),93% 100%,84% calc(100% - 3px),71% 100%,58% calc(100% - 4px),44% 100%,31% calc(100% - 2px),17% 100%,8% calc(100% - 4px),0 100%)}'+
 '#ludus4 .l4m-zeile[data-l4m-art="goal-1"]{transform:rotate(-.5deg)}#ludus4 .l4m-zeile[data-l4m-art="goal-2"]{transform:rotate(.6deg);background:#e6d8b0}#ludus4 .l4m-zeile[data-l4m-art="goal-3"]{transform:rotate(-.3deg);background:#f3ead0}'+
 '#ludus4 .l4m-zeile[data-l4m-art^="goal-"]::before{content:"";position:absolute;left:50%;top:4px;width:6px;height:6px;background:#a3241a;box-shadow:2px 2px 0 #5a120c,-1px -1px 0 #d2685c}#ludus4 .l4m-zeile[data-l4m-art^="goal-"] .leise{color:#4a3524}'+
 '#ludus4 .l4m-zeile[data-l4m-art^="goal-"] .l4m-go{min-height:44px}#ludus4 .l4m-zeile[data-l4m-art^="goal-"]:active{background:#fff3cf}'+
 '#s6Notiz{position:absolute;z-index:6;left:50%;top:calc(env(safe-area-inset-top) + 66px);transform:translateX(-50%) rotate(-.4deg);box-sizing:border-box;width:max-content;max-width:min(340px,calc(100% - 24px));min-height:44px;padding:14px 14px 10px;border:0;'+
 'background:#efe3c0;color:#2a1a10;font:17px/1.2 "AT3 Text",monospace;text-align:left;cursor:pointer;box-shadow:0 0 0 2px #3a2616,4px 4px 0 2px rgba(20,12,6,.5)}#s6Notiz::before{content:"";position:absolute;left:50%;top:4px;width:6px;height:6px;background:#a3241a;box-shadow:2px 2px 0 #5a120c}'+
 '#s6Notiz b,#s6Notiz span span{display:block;font-weight:400}#s6Notiz span span{margin-top:4px;color:#7a2018}';
if(D.head&&!D.getElementById('s6Css'))D.head.appendChild(st);

var BEREIT=root.fetch?root.fetch(BASIS+'../sprache/ziele-en.json'+(VER?'?v='+VER:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;var Z=kern()&&kern().zustand;M=null;if(Z&&Z.ziele)meld(Z.ziele);uhr()}).catch(function(e){if(root.console)console.warn('S6 texts:',e)}):Promise.resolve();
root.L4ZIELE={bereit:BEREIT,geh:geh,wohin:function(){return Object.keys(WOHIN)},frei:frei,stand:function(){return M},texte:function(){return TX},wartet:function(){return OFFEN.length},_notiz:notiz,_zeilen:zeilen};
})(typeof self!=='undefined'?self:this);
