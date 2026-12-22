// WAS DIE DATEI TUT: VB3b Karten statt Blatt auf der Weltkarte (VOLLBILD_FAHRPLAN.md): Ort, Feld, Reisender, Tier … erscheinen als eine Karte unten, quer und am PC rechts, mit ×, wie im Ludus (VB3a).
// Die alten Kästen bleiben, wo sie sind, und spiel.js schreibt weiter hinein. Gezeigt wird nur, was zum letzten Antippen gehört: die Texte #karte (Überschrift) und #weltInfo zusammen in einer Karte,
// samt Nahaufnahme und „Doing now“, oder ein Fenster allein (Pecking Order, Crowd Ledger, Goods …). Schließt das Fenster sich selbst, steht wieder die Karte davor; × schließt alles. „Deal with it“ (#zielDwiBox) liegt an derselben Stelle,
// solange es offen ist, ist die Karte dahinter weg. Was vom Antippen davor übrig ist, taucht nie wieder auf.
// Nichts je Bild, nichts im Spielstand. Notausschalter ?vb3b=0 (oder ?vb3=0, ?vb2=0, ?vb=0): Blatt wie in VB2.
(function(){'use strict';
var VB=window.AT3VB,d=document,H=d.documentElement,main=d.querySelector('main');
if(!VB||!VB.an||!VB.vb2||!main||!window.MutationObserver||/[?&]vb3b?=0\b/.test(location.search))return;
H.classList.add('vb3b');
var $=function(id){return d.getElementById(id)},TEXT=['karte','weltInfo','nahKarte'],AN=[],FENSTER=null,neu=true,sicht=null,TIPP_MS=4000,tippT=-1e9;
var FEST={weltCv:1,fpRahmen:1,vbBlattKopf:1,ludus4:1,feld:1,welt:1,uhr:1,mess:1,tunZeile:1};
// Der Kasten, zu dem ein Element gehört: direktes Kind von #welt oder main
function kasten(e){if(e&&e.nodeType!==1)e=e.parentElement;e=e&&e.closest('#welt>*,main>*');return e&&!FEST[e.id]&&!e.classList.contains('kopf')?e:null}
function istText(b){return TEXT.indexOf(b.id)>=0}      // nahKarte (gerede.js): die Nahaufnahme gehört zum Text der angetippten Person
function voll(b){return !b.hidden&&!!(b.textContent.trim()||b.querySelector('canvas,img,input'))}
function malen(){var L=FENSTER?[FENSTER]:AN.slice(),t=$('tunZeile');if(t&&!FENSTER&&AN.indexOf(t.previousElementSibling)>=0)L.push(t);      // „Doing now“ steht immer hinter seinem Text
 [].forEach.call(main.querySelectorAll('.vbEins'),function(e){if(L.indexOf(e)<0)e.classList.remove('vbEins')});L.forEach(function(e){if(!e.classList.contains('vbEins'))e.classList.add('vbEins')});
 H.classList.toggle('vbFenster',!!FENSTER&&FENSTER.parentNode===main)}
// Fenster mit eigenem Knopf schließen, damit es selbst aufräumt (Figuren, laufende Fragen)
function fensterZu(){var f=FENSTER;if(!f)return;FENSTER=null;if(f.hidden)return;if(f.id==='warenLeiste'||f.id==='bauLeiste'){var k=$(f.id==='bauLeiste'?'bauKnopf':'warenKnopf');if(k&&!k.disabled)k.click()}
 else{var b=f.querySelector('#leuteZu,#ledgerZu');if(b)b.click()}if(!f.hidden)f.hidden=true}
function beginn(){if(!neu)return;neu=false;AN=[];if(FENSTER&&FENSTER.id!=='bauLeiste')fensterZu();main.scrollTop=0}      // beim Bauen bleibt die Bauleiste stehen
function dazu(b){beginn();if(istText(b)){if(AN.indexOf(b)<0)AN.push(b)}else if(FENSTER!==b){fensterZu();FENSTER=b;main.scrollTop=0}}
function zu(){AN=[];tippT=-1e9;fensterZu();var N=window.AT3GEREDE,k=$('nahKarte');if(k&&!k.hidden&&main.contains(k)&&N&&N.nahZu)N.nahZu();neu=true;malen()}      // die Nahaufnahme zeichnet sonst unsichtbar weiter
function frisch(){return performance.now()-tippT<TIPP_MS||VB.blatt()||!!(window.AT3SPIEL&&AT3SPIEL.mission&&AT3SPIEL.mission.phase==='sucht')}
function wechsel(){if(sicht!==VB.ansicht){sicht=VB.ansicht;if(sicht==='welt')neu=true}return sicht==='welt'}

new MutationObserver(function(L){if(!wechsel()||!frisch())return;var F=null;
 L.forEach(function(r){var b=kasten(r.target);if(r.type==='attributes'){if(r.target!==b)return;if(b.hidden){if(b===FENSTER){FENSTER=null;if(!AN.some(voll))VB.blatt(false);main.scrollTop=0}}else if(istText(b)){if(b.id!=='weltInfo'&&b.id!=='karte')dazu(b)}else F=b;return}
  [].forEach.call(r.addedNodes,function(n){var k=n.nodeType===1&&kasten(n);if(k===n&&!k.hidden&&!istText(k)&&/^SECTION$/.test(k.tagName))F=k});
  if(b&&istText(b)&&voll(b))dazu(b)});
 if(F)dazu(F);malen()}).observe(main,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});

// Antippen der Karte (nicht Wischen): das Nächste, was geschrieben wird, ersetzt die alte Karte. Antippen in der Karte gehört zur selben Karte
var px=0,py=0;d.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY},true);
d.addEventListener('pointerup',function(e){if(Math.abs(e.clientX-px)+Math.abs(e.clientY-py)>=8)return;tippT=performance.now();if(e.target===$('weltCv')&&VB.ansicht==='welt')neu=true},true);

// Alte Sprünge auf einen Kasten zeigen genau diesen; die Karte beginnt dann oben
var sv=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){var r=sv.apply(this,arguments);if(main.contains(this)&&VB.ansicht==='welt'){wechsel();var b=kasten(this);if(b&&voll(b)){dazu(b);malen();if(b===this)main.scrollTop=0}}return r};

// Blatt zu (×, ⌂ Ludus, Zurück-Taste) räumt auf; Blatt auf ohne Kasten (Ergebnis einer Mission) zeigt den letzten Satz. „Deal with it“ verdeckt die Karte nicht, es ersetzt sie
var offen=false;new MutationObserver(function(){wechsel();var a=VB.blatt();if(a===offen)return;offen=a;if(!a)zu();else if(!FENSTER&&!AN.length){var w=$('weltInfo');if(w&&voll(w))AN=[w];malen()}}).observe(H,{attributes:true,attributeFilter:['class','data-vbsicht']});
new MutationObserver(function(){H.classList.toggle('vbZiel',!!$('zielDwiBox'))}).observe(d.body,{childList:true});
d.addEventListener('keydown',function(e){if(e.key!=='Escape'||e.defaultPrevented||VB.ansicht!=='welt')return;if($('zielDwiBox')){if(window.AT3ANGRIFFZIEL)AT3ANGRIFFZIEL.zu()}else if(VB.blatt()&&!d.querySelector('[aria-modal=true]'))VB.blatt(false)});
// Überschrift (#karte) vor den Feldtext (#weltInfo), sobald spiel.js beide unter die Karte gelegt hat
var warte=setInterval(function(){if(!d.body.classList.contains('sb5'))return;clearInterval(warte);var k=$('karte'),w=$('weltInfo');if(k.parentNode===w.parentNode)w.parentNode.insertBefore(k,w)},100);
// haelt(): spiel.js überschreibt den Text einer offenen Karte beim Zoomen nicht mehr mit dem Maßstab
VB.weltkarten={offen:function(){return VB.blatt()?(FENSTER?[FENSTER]:AN.filter(voll)).map(function(e){return e.id}):[]},zu:function(){VB.blatt(false)},haelt:function(){return VB.ansicht==='welt'&&VB.blatt()}};
})();
