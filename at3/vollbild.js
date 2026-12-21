// WAS DIE DATEI TUT: VB1 Vollbild-Rahmen (VOLLBILD_FAHRPLAN.md): zwei Ansichten „ludus“ und „welt“, immer nur eine sichtbar; der Ludus füllt den ganzen Bildschirm, nichts rollt.
// Menü ☰ mit Uhr, Tempo, Voice, Save & quit, Full screen und den Statuszeilen (die vorhandenen Elemente werden nur umgehängt, spiel.js findet sie weiter über ihre id).
// Bis VB2/VB3: Die Welt-Ansicht ist der alte Kasten (alles aus <main> außer dem Ludus), bildschirmfüllend und in sich rollend, mit vorläufigem Knopf „⌂ Ludus“.
// Jedes scrollIntoView auf ein Element der verborgenen Ansicht schaltet zuerst auf diese Ansicht um, so bleiben alle alten Sprünge (Tor, Missionen, My Places, Karten) erreichbar.
// Notausschalter ?vb=0 (alte lange Seite). Testbrowser (navigator.webdriver) bekommen die alte Ansicht, außer mit ?vb=1. Nichts im Spielstand, nichts je Bild.
(function(){'use strict';
var Q=location.search,d=document,H=d.documentElement;
var AN=/[?&]vb=1\b/.test(Q)||!(/[?&]vb=0\b/.test(Q)||navigator.webdriver);
var VB=window.AT3VB={an:AN,ansicht:null,zeige:function(){},menue:function(){}};
if(!AN)return;
H.classList.add('vb');
var $=function(id){return d.getElementById(id)},main=d.querySelector('main'),ohneLudus=/[?&]ludus4=0\b/.test(Q),gewollt='ludus',offen=false;

// ── Bedienelemente ──
var knopf=d.createElement('button');knopf.id='vbMenuKnopf';knopf.className='knopf';knopf.type='button';knopf.setAttribute('aria-label','Menu');knopf.setAttribute('aria-expanded','false');knopf.textContent='☰';
var panel=d.createElement('div');panel.id='vbMenu';panel.className='papier';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Menu');
panel.innerHTML='<div class="kopf"><h2>Arena Theory III</h2><button type="button" class="vbZu" aria-label="Close">×</button></div><div class="vbUhr"></div><div class="vbKnoepfe"></div><div class="vbStatus"></div>';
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
function anwenden(){var a=wirklich();VB.ansicht=a;H.setAttribute('data-vbsicht',a);
 laden.hidden=!(a==='ludus'&&!ludus());
 heim.hidden=!(a==='welt'&&ludusDa()&&!wahlOffen());
 if(a==='ludus'&&window.L4&&window.L4.neuZeichnen)try{window.L4.neuZeichnen()}catch(x){}}
function zeige(a){gewollt=a==='welt'?'welt':'ludus';if(gewollt==='ludus'){var l=ludus();if(l&&l.style.display==='none')return anwenden()}anwenden()}
VB.zeige=zeige;
heim.onclick=function(){zeige('ludus')};

// Welche Ansicht gehört zu einem Element? Ludus: alles in #ludus4; Welt: alles übrige in <main>; sonst keine (Fenster über allem)
function sichtVon(el){if(!el||!el.closest)return null;if(el.closest('#ludus4'))return'ludus';if(main&&main.contains(el))return'welt';return null}
var sv=Element.prototype.scrollIntoView;
Element.prototype.scrollIntoView=function(){var v=sichtVon(this);if(v&&v!==VB.ansicht){gewollt=v;anwenden()}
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
anwenden();
})();
