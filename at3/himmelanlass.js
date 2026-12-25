// WAS DIE DATEI TUT: Anlässe aus dem Spiel für den Himmel hinter dem Globus und der Knopf „Sky“ (Phase HI, HI4, HIMMEL_FAHRPLAN.md), aus mit ?gk=0 geladen: self.AT3HIMMELANLASS. Liest nur, ändert nichts am Spielstand.
// anlaesse(D, tag, feste, seed) → [{ art, id, tag, wert }] · D = AT3BARDE.daten(z) (BD1) oder null, tag = Spieltag ab 0 (Tick / 12000), feste = Namen aus daten/religionen.json oder null. Fehlt eine Quelle, entfallen ihre Anlässe still.
//   gefallen (eigener Toter, wert NAME) · niederlage und sieg (Kämpfe mit eigenen Leuten gegen Fremde; Jagden und Turniere unter eigenen Leuten zählen nicht) · kasse (Meldung „leer“) · feiertag (jeder 10. Tag wie in reisegruende.js, wert FEAST) · kalender (Tag 100, 200 … so, wie das Spiel zählt, also ab 1, wert N)
//   Aus den Meldungen gelten die von heute und gestern, Feiertag und Kalender nur am Tag selbst. Rangfolge, „höchstens einer je Spieltag“ und „jeder nur einmal“ rechnet gk/himmel.js (H.offen), gemerkt im Browser unter at3-himmel.
// liste() → { spiel, tag, L } | null: ruft gk/himmel.js kurz vor und bei jeder Ziehung. Antwortet sofort mit dem letzten Stand und fragt den Weltkern höchstens alle 5 Sekunden neu ({ frage: 'barde' }); keine eigene Uhr, nichts je Bild.
// starten({ knopf, text, karte, kern, json, spiel }): von spiel.js. Knopf nur am Globus, gemerkt unter at3.himmel ('1' | '0', beim Laden der Karte von gk/anschluss.js gelesen). Im randlosen Vollbild (VB2) ist die Knopfreihe verborgen, dort steht er unten links, wo auf den Karten „Arenas“ steht.
(function(root){
'use strict';
var TAG=12000,FEST=10,BLATT=100,FRIST=5000,JAGD={tierjagd:1,hundefang:1};

function anlaesse(D,tag,feste,seed){var L=[];if(!(tag>=0))return L;
 (D&&Array.isArray(D.L)?D.L:[]).forEach(function(m){if(!m||m.tag!==tag&&m.tag!==tag-1)return;var id=m.id+'@'+m.tag,w=m.w||{};
  if(m.art==='gefallen'){var n=m.wir&&m.wir[0]&&m.wir[0][1];L.push({art:'gefallen',id:id+'|'+(n||''),tag:m.tag,wert:{NAME:n||''}})}
  else if(m.art==='kasse')L.push({art:'kasse',id:id,tag:m.tag,wert:{}});
  else if((m.sieg===0||m.sieg===1)&&!JAGD[m.art]&&!w.eigene)L.push({art:m.sieg?'sieg':'niederlage',id:id,tag:m.tag,wert:{}})});
 if(tag>0&&tag%FEST===0&&feste&&feste.length)L.push({art:'feiertag',id:'fest@'+tag,tag:tag,wert:{FEAST:feste[(tag/FEST*7+(seed>>>0)%feste.length)%feste.length]}});
 if((tag+1)%BLATT===0)L.push({art:'kalender',id:'blatt@'+tag,tag:tag,wert:{N:tag+1}});
 return L}
function feiertage(R){var L=[];(R&&Array.isArray(R.religionen)?R.religionen:[]).forEach(function(r){(Array.isArray(r.feiertage)?r.feiertage:[]).forEach(function(f){if(f&&f.en)L.push(f.en)})});return L}

var O=null,D=null,FESTE=null,festFrage=false,FRAGT=0,AN=true,KN=null;
function heute(){var t=root.AT3SPIEL&&root.AT3SPIEL.tick;return typeof t==='number'?Math.floor(t/TAG):NaN}
function holen(tag){var k=O.kern(),j=Date.now();
 if(tag>0&&tag%FEST===0&&!FESTE&&!festFrage){festFrage=true;O.json('daten/religionen.json').then(function(r){FESTE=feiertage(r)},function(){festFrage=false})}
 if(!k||!k.leute||j-FRAGT<FRIST)return;FRAGT=j;try{k.leute({frage:'barde'}).then(function(r){D=r&&r.barde||null},function(){})}catch(e){}}
function liste(){if(!O)return null;var tag=heute(),s=O.spiel();if(isNaN(tag)||!s||!s[2])return null;holen(tag);return{spiel:s.join('|'),tag:tag,L:anlaesse(D,tag,FESTE,s[0])}}

function himmel(){var K=O.karte(),G=K&&K.gk&&K.gk();return G&&G.k&&G.k.himmel||null}
// Wird während des Ladens der Karte getippt, zieht der Himmel nach, sobald er da ist
function stelle(n){var h=himmel();if(h&&h.schalte)h.schalte(AN);else if(n>0)setTimeout(function(){stelle(n-1)},500)}
// Auch gk/anschluss.js ruft das, wenn das Spiel zu einem Ort springt
function sicht(){if(!KN)return;var K=O.karte(),k=K&&K.kamera&&K.kamera(),h=!(k&&k.globus);if(KN.hidden!==h)KN.hidden=h}
function starten(o){O=o;var b=o.knopf,VB=root.AT3VB,wi=document.getElementById('weltInfo');if(!b||matchMedia('(prefers-reduced-motion:reduce)').matches)return;      // „weniger Bewegung“: Der Himmel steht ohnehin still
 try{AN=localStorage.getItem('at3.himmel')!=='0'}catch(e){}
 var schrift=function(){b.textContent=o.text+(AN?"\non":"\noff")};KN=b;schrift();b.title="Comets, shooting stars and other sky events";b.setAttribute("aria-label",o.text+", shooting stars and other sky events");b.type='button';b.style.minHeight='48px';b.setAttribute('aria-pressed',AN?'true':'false');
 if(VB&&VB.an&&VB.vb2){var st=document.createElement('style');st.textContent='#himmelKnopf{position:fixed;z-index:4;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));min-width:52px;max-width:74px;padding:2px 8px;line-height:1;white-space:pre-line}#himmelKnopf[aria-pressed=true]{background:var(--knopf-an)}#himmelKnopf[hidden],html:not([data-vbsicht=welt]) #himmelKnopf,html.vbWahl #himmelKnopf,html.vbBlatt #himmelKnopf{display:none!important}';document.head.appendChild(st);document.body.appendChild(b)}
 b.onclick=function(){AN=!AN;schrift();b.setAttribute('aria-pressed',AN?'true':'false');try{localStorage.setItem('at3.himmel',AN?'1':'0')}catch(e){}stelle(60)};
 // Jeder Stufenwechsel schreibt die Zeile weltInfo neu: Das genügt als Zeichen, ohne eine weitere Stelle in spiel.js
 if(wi)new MutationObserver(sicht).observe(wi,{childList:true,characterData:true,subtree:true});sicht()}

var API={anlaesse:anlaesse,feiertage:feiertage,liste:liste,starten:starten,sicht:sicht,an:function(){return AN}};
root.AT3HIMMELANLASS=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
