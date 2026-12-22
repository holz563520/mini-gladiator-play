// WAS DIE DATEI TUT: Fakten zu den Tieren (BESTIENTAFEL_FAHRPLAN.md, Schritt CE4): self.L4TIERFAKTEN, benutzt von der Liste (tieralbum-ui.js) und ab CE5 von der Tierkarte am Käfig.
//   laden()       Versprechen: Texte sind da (true) oder nicht (false). Lädt erst beim ersten Aufruf, bei einem Fehler darf man es noch einmal versuchen.
//   fakten(k)     Liste der Texte zu einem Schlüssel. k = Art, hund.<Rasse> oder ein Haken davon ('loewe:w')
//                 oder hahn.<Rasse> (sprache/hahnfakten-en.json, gleiche Form {"hahn.shamo":{"fakten":[{"t","q"}]}}, je Rasse ein Fakt; gefüllt mit CE6b und CE6c)
//   block(k)      fertiger Faktenblock als HTML. Gibt es (noch) keine Fakten, steht dort ein Satz statt einer Lücke.
// Die Quellen (Feld q) sieht man im Spiel nicht. Nichts im Spielstand. Notausschalter ?ce=0, ?ce4=0. Texte sprache/tierfakten-en.json, Überschrift sprache/tieralbum-en.json.
(function(root){
'use strict';
var D=root.document,Q=root.location&&root.location.search||'';if(!D||/[?&]ce4?=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var F=null,T={},LAUF=null;
function hol(n){return root.fetch(BASIS+'../sprache/'+n+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function laden(){return LAUF||(LAUF=Promise.all([hol('tierfakten-en.json'),hol('tieralbum-en.json'),hol('hahnfakten-en.json').catch(function(){return{}})]).then(function(j){F=j[0];for(var k in j[2])F[k]=j[2][k];T=j[1];return true}).catch(function(e){LAUF=null;if(root.console)console.warn('CE4 facts:',e);return false}))}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fakten(k){k=String(k||'').replace(/:[mw]$/,'');var e=F&&Object.prototype.hasOwnProperty.call(F,k)?F[k]:null;return(e&&Array.isArray(e.fakten)?e.fakten:[]).map(function(f){return f&&f.t||''}).filter(Boolean)}
function block(k){stil();var L=fakten(k);return '<div class="ce4fakt"><b>'+ESC(T.fakten||'')+'</b>'+(L.length?'<ul>'+L.map(function(t){return '<li>'+ESC(t)+'</li>'}).join('')+'</ul>':'<p>'+ESC(T.faktenLeer||'')+'</p>')+'</div>'}
function stil(){if(D.getElementById('ce4fCss'))return;var c=D.createElement('style');c.id='ce4fCss';c.textContent=
 '.ce4fakt b{display:block;font-weight:normal;color:var(--blut)}.ce4fakt ul{list-style:none;margin:2px 0 0;padding:0}.ce4fakt li{position:relative;margin:0;padding:6px 0 6px 18px;border-top:1px dotted var(--rand)}.ce4fakt li:first-child{border-top:0}'+
 '.ce4fakt li:before{content:"";position:absolute;left:2px;top:13px;width:8px;height:8px;background:var(--blut);clip-path:polygon(0 0,100% 0,50% 100%)}.ce4fakt p{margin:4px 0;color:var(--tinte2);font-style:italic}';D.head.appendChild(c)}
root.L4TIERFAKTEN={laden:laden,fakten:fakten,block:block};
})(typeof self!=='undefined'?self:this);
