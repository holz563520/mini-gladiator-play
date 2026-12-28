// WAS DIE DATEI TUT: FI4 (FINANZEN_FAHRPLAN.md): „The Counting Chair“ auf dem Spielfeld und „The Books“ im Spiel (self.L4FINANZEN). Der Stand von Silvius Greasepalm steht auf der Wiese vor dem Ludus
// (Weltpunkt 1385, 1030), lebt mit den Szenen aus finanzen/stand.js und zeigt die echte Kasse: Münztürme, Waage, Rechenbrett, Pflaster. Ein Tipp auf den Stand öffnet The Books mit den Zahlen des Kassenbuchs.
// · Zahlen: nur aus kern.kassenbuch({was:'bild'}) (AT3KASSENBUCH im Weltkern, FI1), gerechnet von AT3FINANZRAT (FI3), gezeigt von finanzen/buch.js und finanzen/sektoren.js (FI2). Hier wird nichts gezählt und nichts geändert.
// · Die Weltuhr steht, solange die Seite offen ist (AT3SPIEL.uhrHalt), das Spielfeld darunter ruht. Die Zurück-Taste des Geräts geht eine Seite zurück, auf der ersten Seite schließt sie.
// · Einfälle (FI7) stehen als Karten da, der Knopf ist noch grau: „He is still sharpening the feathers.“ (Antippen kommt mit FI8). Cut or Feed: Räte aus kern.kassenbuch({was:'tipps'}) (FI12).
// · Feste Schnittstelle (Teil 4): L4FINANZEN.auf({quelle}) → Promise, L4FINANZEN.zu(). Dazu lage() (was der Stand gerade zeigt), daten() (was die offene Seite zeigt), mess, bereit (Promise: Stand steht).
// · Leistung: Der Stand wird in Häppchen vorgezeichnet (höchstens 3 ms am Stück je Bild), danach je Bild nur fertige Teile, 20 Bilder je Sekunde und nur, wenn er im Bildausschnitt ist. Seitendateien werden nach dem Stand
//   im Leerlauf geholt, der erste Tipp wartet nicht auf das Netz. Bühnenbilder der Seite sind echte Ausschnitte des Spielfelds (L4._render), je Ort einmal.
// · Ohne Kassenbuch (?fi1=0) zeigt der Stand nur die Kasse, die Seite sagt, dass nicht gezählt wird. Nichts im Spielstand, kein Spielzufall.
// Notausschalter: ?fi=0, ?fi4=0 (Datei wird nicht geladen, Spielfeld wie vorher). Test tests/at3-fi4.cjs, Bilder tools/fi4-bilder.cjs.
(function(root){
'use strict';
var L4=root.L4,D=root.document,SUCH=root.location&&root.location.search||'';
if(!L4||!D||!L4.leben||/[?&]fi4?=0(?![0-9])/.test(SUCH))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'',FIN=BASIS+'../finanzen/';
// Platz: Fußpunkt des Stands. RECT = alles, was der Stand und seine Szenen erreichen (Träger von links, Ratte von rechts, Krähe von oben), SPERRE = Grundfläche in der Gehkarte
var ORT={x:1385,y:1030},RECT={x:ORT.x-116,y:ORT.y-136,w:232,h:182},SPERRE={x:1336,y:1008,w:96,h:24},HAEPPCHEN=3;
// Stationen für die Bühne einer Quelle: Fußpunkt von Silvius auf dem Spielfeld (wie tools/fi-bude.cjs orte)
var STATION={musik:[826,1530],stand:[530,1597],maler:[900,1800],diebe:[640,1660],tote:[262,452],tiere:[1080,640],arena:[742,1420],grom:[668,404],kram:[352,1606]},WIE={koepfe:'kram',turnier:'arena',raub:'arena',nacht:'arena',strasse:'arena',hehler:'diebe',leute:'arena'};
var F=null,TX=null,S=null,LAGE={gold:0,heute:[0,0],tage7:[]},BUCH=false,OFFEN=null,VERSTECKT=false,LT=-1,BL=null,BLWO=null;
var MESS={bereit:false,fehler:'',bauMs:0,bauMax:0,stuecke:0,n:0,ms:0,max:0,auf:0,aufMax:0,grund:0,teile:0,bytes:0};
var jetzt=function(){return root.performance.now()};
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.kassenbuch?k:null}
function stunde(){var G=root.L4GEB;return G&&G.stunde?G.stunde():12}
function skript(u,glob){return new Promise(function(ok,no){if(glob&&root[glob])return ok();var s=D.createElement('script');s.src=u+VQ;s.onload=function(){ok()};s.onerror=function(){no(new Error('Missing file '+u))};D.head.appendChild(s)})}
function json(u){return root.fetch(u+VQ).then(function(r){if(!r.ok)throw new Error('Missing file '+u);return r.json()})}
function spaeter(f){if(root.requestIdleCallback)root.requestIdleCallback(f,{timeout:400});else root.setTimeout(f,30)}

// ══════ Was der Stand zeigt: genau die Zahlen des Kassenbuchs ══════
// B = Antwort von kern.kassenbuch({was:'bild'}); ohne Buch bleibt nur die Kasse des Spiels
function lageAus(B){if(!B||!B.tage||!B.tage.length){var A=root.AT3SPIEL,g=A&&A.gold?A.gold():null;return{gold:g>0?g:0,heute:[0,0],tage7:[]}}
 var T=B.tage,h=T[T.length-1],e=0,a=0,k;for(k in h.q){e+=h.q[k][0];a+=h.q[k][1]}
 return{gold:B.kasse.gold,heute:[e,a],tage7:T.slice(-7).map(function(t){var s=0,q;for(q in t.q)s+=t.q[q][0]-t.q[q][1];return s})}}
function frage(o){var k=kern();return k?k.kassenbuch(o).catch(function(){return null}):Promise.resolve(null)}
var HOLT=0;function lageHolen(){var nr=++HOLT;return frage({was:'bild',tage:7}).then(function(B){if(nr!==HOLT)return LAGE;BUCH=!!B;LAGE=lageAus(B);if(S){S.lage=LAGE;L4.neuStelle(RECT)}return LAGE})}

// ══════ Der Stand auf dem Spielfeld ══════
function blase(){var b=S.blase;if(b===BL)return;BL=b;if(!L4.zeige)return;if(BLWO){L4.zeige(BLWO,null);BLWO=null}if(!b||!b.s||OFFEN)return;
 var m=S.mund();BLWO={x:Math.round(ORT.x+m[0]/2),y:Math.round(ORT.y+m[1]/2)};L4.zeige(BLWO,/^“/.test(b.s)?b.s:'“'+b.s+'”',{ms:Math.max(1200,(b.bis-S.t)*1000)})}
// t = Uhr des Spielfelds in Sekunden. Der Stand geht nur weiter, wenn er gemalt wird: außer Sicht steht alles still
function male(g,t){if(VERSTECKT||!S)return;var a=jetzt();if(t!==LT){var dt=t-LT;LT=t;if(dt>0&&dt<.5&&!OFFEN){S.stunde=stunde();S.takt(dt);blase()}}
 g.save();g.translate(ORT.x,ORT.y);g.scale(.5,.5);g.imageSmoothingEnabled=false;S.male(g,0,0,'boden');S.male(g,0,0,'rest');g.restore();
 var e=jetzt()-a;MESS.n++;MESS.ms+=e;if(e>MESS.max)MESS.max=e;MESS.teile=S.mess.teile}
function aufstellen(){S=F.neu({texte:TX.stand,lage:LAGE,saat:20261228});S.stunde=stunde();
 // Grundfläche sperren, damit niemand durch die Sänfte läuft (zwischen Lagerhaus und Sänfte bleibt ein Durchgang)
 if(L4.gehkarte&&L4.gehkarte.setze)L4.gehkarte.setze(SPERRE,2);
 L4.leben({id:'fi4-stand',ebene:'sortiert',fy:ORT.y+1,fps:20,rect:RECT,male:male});
 // Antippen: eine unsichtbare Figur über dem Kasten, ein Tipp öffnet The Books
 L4.figur({id:'fi4-tipp',art:'markt',x:ORT.x,y:ORT.y+10,fy:ORT.y+10,bw:1,bh:1,tw:76,th:142,male:function(){},tippen:function(){API.auf()}});
 // Laterne und Kerze leuchten nachts (ludus/nacht.js), Angaben aus stand.js stehen relativ zum Fußpunkt
 var N=root.L4NACHT;if(N&&N.LICHT&&F.LICHT)F.LICHT.forEach(function(l){var e=l.slice();e[2]+=ORT.x;e[3]+=ORT.y;N.LICHT.push(e)});
 MESS.bauMs=F.bauzeit();MESS.bauMax=F.bauMax();MESS.bytes=F.bytes();MESS.bereit=true;L4.neuStelle(RECT)}
var RT=null;function raeteTexte(){return RT||(RT=json(BASIS+'../sprache/finanzen-tipps-en.json').then(function(j){return TX.rat=j})['catch'](function(){RT=null;return null}))}      // FI12
function bauen(){return new Promise(function(ok){(function weiter(){MESS.stuecke++;if(F.bauStueck(HAEPPCHEN))ok();else root.setTimeout(weiter,16)})()})}
var BEREIT=skript(FIN+'stand.js','L4FINANZSTAND').then(function(){return/[?&]fi6=0(?![0-9])/.test(SUCH)?0:skript(FIN+'leben.js','L4SILVIUSLEBEN')['catch'](function(){})}).then(function(){F=root.L4FINANZSTAND;root.L4FINANZV=V;F.spaeter=true;return Promise.all([F.laden(FIN),json(BASIS+'../sprache/finanzen-en.json'),lageHolen()])})
 .then(function(r){TX=r[1];return bauen()}).then(function(){aufstellen();spaeter(function(){seitenTeile()['catch'](function(){});raeteTexte();frage({was:'tipps'})/* FI12: der Weltkern lädt die Räte jetzt, der erste Tipp wartet nicht */});return true})
 ['catch'](function(e){MESS.fehler=String(e&&e.message||e);if(root.console)root.console.warn('FI4:',e);return false});
root.addEventListener('at3:kassenbuch',function(){if(!OFFEN)lageHolen()});
// Der Kern startet nach dieser Datei: einmal nachfragen, sobald er da ist
(function warte(n){if(kern())lageHolen();else if(n<40)root.setTimeout(function(){warte(n+1)},500)})(0);

// ══════ The Books ══════
var TEILE=null,CSS='.fi4-seite{position:fixed;inset:0;z-index:56;background:rgba(14,12,11,.86);display:flex;align-items:center;justify-content:center}.fi4-rahmen{position:relative;width:min(100%,980px);height:min(100%,920px);overflow:hidden}.fi4offen{overflow:hidden}';
function seitenTeile(){if(TEILE)return TEILE;var st=D.createElement('style');st.textContent=CSS;D.head.appendChild(st);
 var css=new Promise(function(ok){var l=D.createElement('link');l.rel='stylesheet';l.href=FIN+'finanzen.css'+VQ;l.onload=l.onerror=function(){ok()};D.head.appendChild(l)});
 TEILE=Promise.all([css,skript(BASIS+'../finanzrat.js','AT3FINANZRAT'),skript(FIN+'buch.js','L4FINANZBUCH').then(function(){return root.L4FINANZBUCH.seiten.trades?null:skript(FIN+'sektoren.js')})]);TEILE['catch'](function(){TEILE=null});return TEILE}
// Quellen wie AT3KASSENBUCH.QUELLEN, aus den Texten und der Auswertung (das Kassenbuch selbst läuft nur im Weltkern)
function quellen(){var R=root.AT3FINANZRAT,O=[],s,i;for(s in R.SEKTOREN)for(i=0;i<R.SEKTOREN[s].length;i++){var id=R.SEKTOREN[s][i];O.push({id:id,name:TX.quellen[id]?TX.quellen[id][0]:id,staendig:R.STAENDIG.indexOf(id)>=0?1:0,station:null,sektor:s})}return O}
// Bühnenbild: echter Ausschnitt des Spielfelds bei Tag, ohne den Stand selbst (den malt die Seite lebendig darüber)
var GRUND={};function grund(ort){var n=ort==='chair'?'chair':STATION[ort]?ort:WIE[ort]||'chair',e=GRUND[n];if(e)return e;var a=jetzt(),P=n==='chair'?[ORT.x,ORT.y,640,560,320,430]:[STATION[n][0],STATION[n][1],427,380,100,250],c=L4._leinwand(P[2],P[3]),G=root.L4GEB;
 // Tag für das Bild: eine von einem Werkzeug gestellte Stunde (L4GEB.probe) wird danach wieder gesetzt
 var k=kern(),echt=k&&k.zustand?((k.zustand.tick|0)%12000)/500:null,vor=G&&G.stunde?G.stunde():null,gestellt=vor!==null&&echt!==null&&Math.abs(vor-echt)>1e-9?vor:null;
 VERSTECKT=true;if(G&&G.probe)G.probe(12);try{L4._render(c.getContext('2d'),{cam:{x:P[0]+(P[2]/2-P[4])/2,y:P[1]+(P[3]/2-P[5])/2,z:2},bw:P[2],bh:P[3],dpr:1,t:L4.uhr?L4.uhr():1})}catch(x){}if(G&&G.probe)G.probe(gestellt);VERSTECKT=false;
 MESS.grund=Math.max(MESS.grund,jetzt()-a);return GRUND[n]={c:c,x:P[4],y:P[5]}}
function ruhe(an){var U=root.L4U,I=U&&U.offen&&U.offen()?U.instanz():L4;if(an){if(I&&I.ruhe){OFFEN.ruht=I;I.ruhe(true)}}else if(OFFEN&&OFFEN.ruht){OFFEN.ruht.ruhe(false)}}
function uhrHalt(an){var A=root.AT3SPIEL;if(A&&A.uhrHalt)try{A.uhrHalt(an)}catch(x){}}
// Zurück-Taste: ein Eintrag im Verlauf, solange die Seite offen ist (wie ludus/tieralbum-ui.js)
var IM=false,ERW=0;
function verlaufAn(){if(IM||ERW)return;try{root.history.pushState({fi4:1},'');IM=true}catch(x){}}
function verlaufAus(){if(!IM)return;IM=false;ERW++;try{root.history.back()}catch(x){ERW--}}
root.addEventListener('popstate',function(e){if(ERW){ERW--;e.stopImmediatePropagation();if(OFFEN)verlaufAn();return}if(!IM||!OFFEN)return;IM=false;e.stopImmediatePropagation();
 var b=OFFEN.buch;if(b&&b.pfad().length>1){b.zurueck();verlaufAn()}else zu(true)},true);
function einfaelle(E){var O={};if(E&&Array.isArray(E.liste))E.liste.forEach(function(m){var q=m.quelle;if(!q||!TX.massnahmen[m.id])return;(O[q]=O[q]||[]).push({id:m.id,gewinn:m.gewinn,preis:m.preis,neben:m.neben,tage:m.tage,geht:'soon'})});return O}
function auf(o){o=o||{};if(OFFEN)return OFFEN.p;var t0=jetzt(),el=D.createElement('div');el.className='fi4-seite';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','The Books');el.innerHTML='<div class="fi4-rahmen"></div>';
 var X=OFFEN={el:el,buch:null,daten:null,fokus:D.activeElement,ruht:null,p:null};if(BLWO&&L4.zeige){L4.zeige(BLWO,null);BLWO=null}
 uhrHalt(true);ruhe(true);
 X.p=Promise.all([BEREIT,seitenTeile(),frage({was:'bild',tage:60}),frage({was:'einfaelle'}),frage({was:'tipps'}),raeteTexte()/* FI12 */]).then(function(r){if(OFFEN!==X)return false;if(!r[0]||!F||!TX)throw new Error(MESS.fehler||'The Books are not ready');
  var B=r[2],leer=!B||!B.tage||!B.tage.length,L=lageAus(B),I=einfaelle(r[3]);if(leer){var A=root.AT3SPIEL,k=kern(),tk=k&&k.zustand?k.zustand.tick|0:0,tg=Math.floor(tk/12000);B={kasse:{gold:L.gold,reserve:0,seit:tg,stimmt:false},tage:[{tag:tg,kasse:L.gold,q:{}}],fehler:[]}}
  BUCH=!leer;LAGE=L;if(S)S.lage=L;var S2=F.neu({texte:TX.stand,lage:L,saat:99});S2.stunde=stunde();
  X.daten={kasse:B.kasse,tage:B.tage,buch:!leer,einfaelle:I};
  D.body.appendChild(el);D.documentElement.classList.add('fi4offen');
  var DB={kasse:B.kasse,tage:B.tage,quellen:quellen(),rat:root.AT3FINANZRAT,fehler:B.fehler&&B.fehler.length?B.fehler:undefined,massnahmen:function(q){return I[q]||[]},laufend:[],texte:TX,stand:S2,
   seite:o.quelle?'quelle':o.seite,id:o.quelle||o.id,grund:grund,los:function(){},zu:function(){zu(false,true)}};
  // FI12: Räte, Akte und Sprünge (finanzen/sektoren.js anRat); ohne Antwort (?fi12=0) fehlt der Knopf Cut or feed
  if(TX.rat)root.L4FINANZBUCH.anRat(DB,r[4],{frage:frage,kern:kern,buch:function(){return X===OFFEN?X.buch:null},zu:function(){zu()},auf:function(){auf({cutfeed:1})}});
  X.buch=root.L4FINANZBUCH.neu(el.firstChild,DB);if(o.cutfeed&&DB.tipps)X.buch.geh('cutfeed');
  verlaufAn();var k1=el.querySelector('button');if(k1&&k1.focus)k1.focus({preventScroll:true});
  MESS.auf=jetzt()-t0;if(MESS.auf>MESS.aufMax)MESS.aufMax=MESS.auf;return true})
 ['catch'](function(e){MESS.fehler=String(e&&e.message||e);if(root.console)root.console.warn('FI4:',e);if(OFFEN===X)zu();return false});
 return X.p}
// vonZurueck: die Zurück-Taste hat den Eintrag schon verbraucht; vomBuch: die Seite hat sich selbst geschlossen
function zu(vonZurueck,vomBuch){var X=OFFEN;if(!X)return false;if(X.buch&&!vomBuch){var b=X.buch;X.buch=null;b.zu();if(!OFFEN)return true}
 ruhe(false);OFFEN=null;[].forEach.call(X.el.querySelectorAll('canvas'),function(c){c.width=c.height=1});if(X.el.parentNode)X.el.parentNode.removeChild(X.el);D.documentElement.classList.remove('fi4offen');
 for(var n in GRUND){GRUND[n].c.width=GRUND[n].c.height=1}GRUND={};uhrHalt(false);if(vonZurueck!==true)verlaufAus();
 if(X.fokus&&X.fokus.isConnected&&X.fokus.focus)try{X.fokus.focus({preventScroll:true})}catch(x){}
 LT=-1;lageHolen();L4.neuZeichnen();return true}

var API=root.L4FINANZEN={ort:ORT,rect:RECT,auf:auf,zu:function(){return zu()},offen:function(){return!!OFFEN},bereit:BEREIT,mess:MESS,
 lage:function(){return{gold:LAGE.gold,heute:LAGE.heute.slice(),tage7:LAGE.tage7.slice(),buch:BUCH,stufe:F?F.stufe(LAGE.gold):0,stunde:S?S.stunde:null,szene:S?S.name:'',steht:!!S}},
 daten:function(){return OFFEN&&OFFEN.daten},seite:function(){return OFFEN&&OFFEN.buch},stand:function(){return S},neu:lageHolen,
 // nur für Prüfwerkzeuge: Lage des Stands von Hand setzen (null = wieder das Kassenbuch)
 _lage:function(l){if(l){HOLT++;LAGE=l;if(S){S.lage=l;L4.neuStelle(RECT)}return l}return lageHolen()}};
})(typeof self!=='undefined'?self:this);
