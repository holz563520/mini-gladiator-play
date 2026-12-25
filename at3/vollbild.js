// WAS DIE DATEI TUT: VB1 Vollbild-Rahmen (VOLLBILD_FAHRPLAN.md): zwei Ansichten „ludus“ und „welt“, immer nur eine sichtbar; der Ludus füllt den ganzen Bildschirm, nichts rollt.
// Menü ☰ mit Uhr, Tempo, Voice, Save & quit, Full screen und den Statuszeilen (die vorhandenen Elemente werden nur umgehängt, spiel.js findet sie weiter über ihre id).
// Mit ?vb2=0: Die Welt-Ansicht ist der alte Kasten (alles aus <main> außer dem Ludus), bildschirmfüllend und in sich rollend, mit vorläufigem Knopf „⌂ Ludus“.
// Jedes scrollIntoView auf ein Element der verborgenen Ansicht schaltet zuerst auf diese Ansicht um, so bleiben alle alten Sprünge (Tor, Missionen, My Places, Karten) erreichbar.
// VB2 Weltkarte randlos: Die Karte füllt den Bildschirm, ihre alten Textkästen (unverändert) liegen als ein Blatt am unteren Rand (quer und am PC rechts), nur nach Antippen oder für eine Mission, mit ×.
//   Wechsel mit Blende: dunkel, umschalten, erst wieder hell, wenn die Karte ohne Ersatzbilder steht (höchstens BLENDE_MAX ms, bei einer Mission bis das Ziel gefunden ist). Im Ludus zeichnet die Karte
//   einmal unsichtbar vor (alle 250 ms ein Bild, bis sie vollständig ist). Zurück-Taste: ein Eintrag im Verlauf, solange die Welt offen ist. Notausschalter ?vb2=0 (Welt wie in VB1).
// Notausschalter ?vb=0 (alte lange Seite). Testbrowser (navigator.webdriver) bekommen die alte Ansicht, außer mit ?vb=1. Nichts im Spielstand, nichts je Bild.
(function(){'use strict';
var Q=location.search,d=document,H=d.documentElement;
var AN=/[?&]vb=1\b/.test(Q)||!(/[?&]vb=0\b/.test(Q)||navigator.webdriver);
var VB=window.AT3VB={an:AN,ansicht:null,zeige:function(){},menue:function(){}};
if(!AN)return;
var V2=VB.vb2=!/[?&]vb2=0\b/.test(Q);H.classList.add('vb');if(V2)H.classList.add('vb2');
var $=function(id){return d.getElementById(id)},main=d.querySelector('main'),ohneLudus=/[?&]ludus4=0\b/.test(Q),gewollt='ludus',offen=false;

// ── Bedienelemente ──
var knopf=d.createElement('button');knopf.id='vbMenuKnopf';knopf.className='knopf';knopf.type='button';knopf.setAttribute('aria-label','Menu');knopf.setAttribute('aria-expanded','false');knopf.textContent='☰';
var panel=d.createElement('div');panel.id='vbMenu';panel.className='papier';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Menu');
panel.innerHTML='<div class="kopf"><h2>Arena Theory</h2><button type="button" class="vbZu" aria-label="Close">×</button></div><div class="vbUhr"></div><div class="vbKnoepfe"></div><div class="vbStatus"></div>';
var heim=d.createElement('button');heim.id='vbLudusKnopf';heim.className='knopf';heim.type='button';heim.textContent='⌂ Ludus';heim.hidden=true;
var laden=d.createElement('div');laden.id='vbLaden';laden.setAttribute('aria-hidden','true');
var voll=d.createElement('button');voll.id='vbVollKnopf';voll.className='knopf klein';voll.type='button';
d.body.appendChild(laden);d.body.appendChild(heim);d.body.appendChild(knopf);d.body.appendChild(panel);

// Vorhandenes umhängen: Uhr samt Tempo, Info- und Speicherzeilen; Voice, Save & quit; Statuszeile
var uhr=$('uhr'),st=$('stimmeKnopf'),sp=$('speicherKnopf'),status=$('status');
if(uhr)panel.querySelector('.vbUhr').appendChild(uhr);
var kn=panel.querySelector('.vbKnoepfe');if(st)kn.appendChild(st);if(sp)kn.appendChild(sp);
var kannVoll=!!(H.requestFullscreen||H.webkitRequestFullscreen)&&(d.fullscreenEnabled||d.webkitFullscreenEnabled);
if(kannVoll)kn.appendChild(voll);
if(status)panel.querySelector('.vbStatus').appendChild(status);
function istVoll(){return !!(d.fullscreenElement||d.webkitFullscreenElement)}
function vollText(){voll.textContent=istVoll()?'Leave full screen':'Full screen';voll.setAttribute('aria-pressed',istVoll()?'true':'false')}
vollText();d.addEventListener('fullscreenchange',vollText);d.addEventListener('webkitfullscreenchange',vollText);
voll.onclick=function(){try{if(istVoll())(d.exitFullscreen||d.webkitExitFullscreen).call(d);else{var p=(H.requestFullscreen||H.webkitRequestFullscreen).call(H,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){})}}catch(x){}menue(false)};
if(sp)sp.addEventListener('click',function(){menue(false)});

function menue(an){offen=an==null?!offen:!!an;panel.hidden=!offen;knopf.setAttribute('aria-expanded',offen?'true':'false')}
VB.menue=menue;
knopf.onclick=function(){menue()};
panel.querySelector('.vbZu').onclick=function(){menue(false)};
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&offen)menue(false)});
d.addEventListener('pointerdown',function(e){if(offen&&!panel.contains(e.target)&&!knopf.contains(e.target))menue(false)},true);

// Ladeschirm: bis der Ludus steht, eine dunkle Fläche mit der Statuszeile statt des alten Weltkastens
function ladeText(){laden.textContent=status&&status.textContent||''}
if(status&&window.MutationObserver)new MutationObserver(ladeText).observe(status,{childList:true,characterData:true,subtree:true});ladeText();

// ── Ansichten ──
function ludus(){return $('ludus4')}
function ludusDa(){var l=ludus();return !!l&&l.style.display!=='none'}
function wahlOffen(){var w=$('at3Wahl');return !!w&&!w.hidden&&w.style.display!=='none'}
// Was wirklich zu sehen ist: der gewollte Ludus nur, wenn er steht und keine Startplatz-Wahl läuft; sonst die Welt
function wirklich(){if(ohneLudus||wahlOffen())return'welt';if(gewollt==='welt')return'welt';var l=ludus();if(l&&l.style.display==='none')return'welt';return'ludus'}
function anwenden(){var a=wirklich();VB.ansicht=a;if(V2){H.classList.toggle('vbWahl',wahlOffen());if(wahlOffen())blattZeige(false)}H.setAttribute('data-vbsicht',a);
 laden.hidden=!(a==='ludus'&&!ludus());
 heim.hidden=!(a==='welt'&&ludusDa()&&!wahlOffen());
 if(a==='ludus'&&window.L4&&window.L4.neuZeichnen)try{window.L4.neuZeichnen()}catch(x){}}

// ── VB2: Blende, Zurück-Taste, Blatt, Vorzeichnen ──
var BLENDE_MAX=2500,MISSION_MAX=12000,BLENDE_EIN=150,TIPP_MS=4000,ruhig=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var blende=null,blatt=null,blattKopf=null,bUhr=0,bNr=0,tippT=-1e9,vorlauf=false,rollZiel=null,imVerlauf=false,erwartet=0;
function karte(){var s=window.AT3SPIEL,k=s&&s.karte;if(typeof k==='function')k=k();return k&&k.mess?k:null}
function mission(){var s=window.AT3SPIEL,m=s&&s.mission;return !!(m&&m.phase==='sucht')}
// Fragt weltkarte.js vor jedem Bild: verborgene Welt zeichnet nicht, außer einmal je Freigabe beim Vorzeichnen
VB.weltZu=function(){if(VB.ansicht==='welt')return false;if(vorlauf){vorlauf=false;return false}return true};
function blendeAn(a,fertig){var nr=++bNr,k=karte(),z0=k?k.mess.zeichnen:0,t0=performance.now(),M0=mission();clearTimeout(bUhr);
 blende.textContent='';blende.classList.add('an');VB.blende=true;
 bUhr=setTimeout(function(){if(nr!==bNr)return;fertig();warten()},ruhig||blende.dataset.voll?0:BLENDE_EIN);
 function warten(){if(nr!==bNr)return;blende.dataset.voll='1';var t=performance.now()-t0,k=karte(),m=k&&k.mess,ms=a==='welt'&&mission();M0=M0||ms;
  if(ms&&t>400){var w=$('weltInfo');blende.textContent=w?w.textContent:''}
  var kat=a==='welt'&&window.AT3SPIEL_KATALOG===false;if(kat&&t<MISSION_MAX){bUhr=setTimeout(warten,60);return}      // Spielstart schneller: Bäume und Karren sind unterwegs
  var steht=a!=='welt'||m&&m.zeichnen>z0+1&&m.sichtbar>0&&!m.ersatz&&!m.rand;
  if(ms?t<MISSION_MAX:!steht&&t<(M0?MISSION_MAX:BLENDE_MAX)){if(k&&a==='welt')k.plan();if(!ms&&M0){M0=false;t0=performance.now()-BLENDE_MAX/2;z0=m?m.zeichnen:0}bUhr=setTimeout(warten,60);return}
  VB.blendeMs=Math.round(t);blende.classList.remove('an');delete blende.dataset.voll;VB.blende=false}}
// Verlauf: genau ein Eintrag, solange die Welt offen ist; history.back() meldet sich erst später, darum wird mitgezählt
function verlauf(a){if(a==='welt'&&!wahlOffen()&&ludusDa()){if(imVerlauf||erwartet)return;try{history.pushState({at3vb:'welt'},'');imVerlauf=true}catch(x){}}
 else if(a==='ludus'&&imVerlauf){imVerlauf=false;erwartet++;try{history.back()}catch(x){erwartet--}}}
function blattZeige(an){if(!blatt)return;an=!!an;if(an!==H.classList.contains('vbBlatt')){H.classList.toggle('vbBlatt',an);if(an)main.scrollTop=0}}
VB.blatt=function(an){if(an!=null&&V2)blattZeige(an);return H.classList.contains('vbBlatt')};
function wechsel(a){if(VB.ansicht===a||!V2||!VB.ansicht){anwenden();return}
 VB.ansicht=a;if(a==='ludus'){blattZeige(false);tippT=-1e9}verlauf(a);rollZiel=null;blendeAn(a,function(){anwenden();if(rollZiel&&a==='welt'){try{sv.call(rollZiel,{block:'start'})}catch(x){}}rollZiel=null})}
function vb2Start(){
 blende=d.createElement('div');blende.id='vbBlende';blende.setAttribute('aria-hidden','true');d.body.appendChild(blende);
 blatt=main;blattKopf=d.createElement('div');blattKopf.id='vbBlattKopf';blattKopf.innerHTML='<button type="button" class="vbZu" aria-label="Close">×</button>';main.insertBefore(blattKopf,main.firstChild);
 blattKopf.firstChild.onclick=function(){tippT=-1e9;blattZeige(false)};
 // Build bleibt erreichbar (Menü ☰), die übrigen Knöpfe der Karte sind ausgeblendet, bis Thomas entscheidet
 var bau=$('bauKnopf');if(bau){kn.appendChild(bau);bau.addEventListener('click',function(){menue(false);tippT=performance.now();if(VB.ansicht!=='welt')zeige('welt')})}
 try{if(history.state&&history.state.at3vb)history.replaceState(null,'')}catch(x){}
 window.addEventListener('popstate',function(){if(erwartet){erwartet--;if(VB.ansicht==='welt'&&!erwartet)verlauf('welt');return}
  if(!imVerlauf)return;imVerlauf=false;menue(false);if(VB.ansicht==='welt'){gewollt='ludus';wechsel(wirklich())}});
 // Antippen (nicht Wischen) merkt sich die Zeit: ändert sich danach ein Kasten der Welt, geht das Blatt auf
 var px=0,py=0;d.addEventListener('pointerdown',function(e){px=e.clientX;py=e.clientY},true);
 d.addEventListener('pointerup',function(e){if(blattKopf.contains(e.target)||heim.contains(e.target))return;if(Math.abs(e.clientX-px)+Math.abs(e.clientY-py)<8)tippT=performance.now()},true);
 if(window.MutationObserver)new MutationObserver(function(L){if(VB.ansicht!=='welt'||mission()||performance.now()-tippT>TIPP_MS)return;
  for(var i=L.length-1;i>=0;i--){var e=L[i].target;if(e.nodeType!==1)e=e.parentElement;if(!e||e===blattKopf||e.id==='weltCv'||e.closest('#ludus4')||e.closest('#welt>.kopf'))continue;
   if(L[i].type==='attributes'&&e.hidden)continue;var zu=!H.classList.contains('vbBlatt');blattZeige(true);if(zu){var z=e===main||e.id==='welt'?null:e.closest('#welt>*,main>*');if(z)try{sv.call(z,{block:'start'})}catch(x){}}return}
  }).observe(main,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']});
 // Nach einer Mission das Blatt mit dem Ergebnis zeigen; Vorzeichnen der Karte, solange der Ludus offen ist
 var alteM=null;setInterval(function(){var S=window.AT3SPIEL,m=S&&S.mission;if(m&&m!==alteM&&m.phase!=='sucht'){alteM=m;if(VB.ansicht==='welt')blattZeige(true)}
  if(VB.vorFertig||d.hidden||window.AT3SPIEL_KATALOG===false||window.L4&&L4.eile&&L4.eile()/* erst das Spielfeld */||window.AT3ANKUNFT&&AT3ANKUNFT.beschaeftigt()/* VB6: erst Film und Ludus */||VB.ansicht!=='ludus'||!ludus())return;var k=karte();if(!k||!k.plan)return;if(k.mess.bereit||k.mess.fertig){VB.vorFertig=true;return}vorlauf=true;k.plan()},250)}
function zeige(a){gewollt=a==='welt'?'welt':'ludus';if(gewollt==='ludus'){var l=ludus();if(l&&l.style.display==='none')return anwenden()}if(V2)wechsel(wirklich());else anwenden()}
VB.zeige=zeige;
heim.onclick=function(){zeige('ludus')};

// Welche Ansicht gehört zu einem Element? Ludus: alles in #ludus4; Welt: alles übrige in <main>; sonst keine (Fenster über allem)
function sichtVon(el){if(!el||!el.closest)return null;if(el.closest('#ludus4'))return'ludus';if(main&&main.contains(el))return'welt';return null}
var sv=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){var v=sichtVon(this);if(v&&v!==VB.ansicht){gewollt=v;if(V2)wechsel(wirklich());else anwenden()}
 if(V2&&v==='welt'){if(this===main||this.id==='welt'){tippT=-1e9;blattZeige(false);return}if(this.id==='weltCv')return;blattZeige(true);if(H.getAttribute('data-vbsicht')!=='welt'){rollZiel=this;return}}
 if(v==='ludus'||this.id==='ludus4')return;      // der Ludus füllt den Bildschirm: nichts zu rollen (sonst verschiebt der Browser die feste Fläche)
 return sv.apply(this,arguments)};

// Der Ludus entsteht erst nach dem Laden, die Startplatz-Wahl blendet ihn aus (lb5Feld): beides beobachten
if(window.MutationObserver){
 var beobL=null;
 var mo=new MutationObserver(function(){var l=ludus();if(l&&beobL!==l){beobL=l;new MutationObserver(anwenden).observe(l,{attributes:true,attributeFilter:['style']})}anwenden()});
 mo.observe(main||d.body,{childList:true});mo.observe(d.body,{childList:true});
}
// Drehen und Größenwechsel: Seite oben halten (iOS schiebt das Dokument sonst gern ein Stück)
function oben(){if(window.scrollY||window.scrollX)window.scrollTo(0,0)}
window.addEventListener('resize',oben);window.addEventListener('orientationchange',function(){setTimeout(oben,250)});
if(V2)vb2Start();
anwenden();
})();
