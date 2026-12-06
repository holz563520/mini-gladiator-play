// WAS DIE DATEI TUT: Anzeige der Verbote (AT3 N15e2b, E34): Block „Forbidden fruit“ in der Stadtübersicht „The Pecking Order“ (stadtansicht.js, Ebene Ort) mit jedem Bann
// (von vornherein oder wegen Problem samt Tagen), Schwarzmarktaufschlag und Beschlagnahme; Zeile beim Antippen eines Marktschilds; Text des roten Siegels „BANNED“ auf den
// Marktschildern der Weltkarte (weltkarte.js schildBild, Zahl der Banne aus marktkern.js antwortSchilder). Die Banne selbst rechnet verbote.js (N15e2a) im Marktkern; hier nur
// Anzeige, ändert nichts am Spiel. Texte sprache/verbote-en.json (Spiel nur Englisch). Notausschalter ?n15e2b=0 (spiel.js lädt die Datei nicht, keine Siegel, kein Block).
(function(root){
'use strict';
var O=null,TX=null,LADEN=null;
function t(k,v){var s=TX&&TX[k];if(s==null)return k;if(v)s=s.replace(/\{(\w+)\}/g,function(m,x){return v[x]!=null?String(v[x]):m});return s}
function e(s){return O&&O.esc?O.esc(String(s)):String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zahl(n){n=Math.round(n||0);return O&&O.zahl?O.zahl(n):String(n)}
// o = {json, esc, zahl}; lädt die Texte einmal
function init(o){O=o;return LADEN||(LADEN=o.json('sprache/verbote-en.json').then(function(d){TX=d||{};return true},function(){TX={};return true}))}
function stil(){if(!root.document||document.getElementById('verboteStil'))return;var s=document.createElement('style');s.id='verboteStil';
 s.textContent='.bannBlock{border:2px solid var(--blut);background:var(--papier2);padding:4px 8px;margin:6px 0}.bannBlock h3{margin:2px 0}.bannBlock ul{margin:4px 0 4px 18px;padding:0}'+
  '.bannBlock .siegel{display:inline-block;background:var(--blut);color:var(--papier);padding:0 5px;margin-right:6px;font-size:14px;letter-spacing:1px}';document.head.appendChild(s)}
// HTML des Blocks aus der Ortsinfo der Stadtrechnung (stadtrechnung.info: verbote, beschlag); herr = Name des Herrn (optional)
function stadtHtml(st,herr){var L=st&&st.verbote;if(!L)return '<p class="leise">'+e(t('bann.fehlt'))+'</p>';
 var h='<h3>'+e(t('bann.titel'))+'</h3>';if(!L.length)return h+'<p class="leise">'+e(t('bann.keins'))+'</p>';
 h+='<ul>';L.forEach(function(x){h+='<li><span class="siegel">'+e(t('bann.schild'))+'</span>'+e(x.art==='vorab'?t('bann.vorab',{n:x.name,herr:herr?t('bann.vorab.herr',{h:herr}):''}):x.tage>0?t('bann.problem',{n:x.name,d:zahl(x.tage)}):t('bann.problem.frisch',{n:x.name}))+'</li>'});
 h+='</ul><p class="leise">'+e(t('bann.preis',{f:L[0].aufschlag}))+' '+e(st.beschlag>=0.5?t('bann.beschlag',{c:zahl(st.beschlag)}):t('bann.beschlag0'))+'</p>';return h}
// Füllt el (Platzhalter der Stadtübersicht) mit dem Block; frage = Promise der Ortsinfo (KARTE.markt), still() = Ansicht noch dieselbe
function stadt(el,frage,still,herr){if(!el)return Promise.resolve(false);stil();el.className='bannBlock';el.innerHTML='<p class="leise">'+e(t('bann.laedt'))+'</p>';
 return Promise.resolve(frage).then(function(m){if(still&&!still())return false;var st=m&&m.stadt;el.innerHTML=stadtHtml(st,herr);
  if(root.AT3SPIEL)root.AT3SPIEL.verbote={k:m&&m.k!=null?m.k:null,n:st&&st.verbote?st.verbote.length:-1,namen:st&&st.verbote?st.verbote.map(function(x){return x.name+':'+x.art}):[]};return true},
  function(){if(!still||still())el.innerHTML='<p class="leise">'+e(t('bann.fehlt'))+'</p>';return false})}
// Zeile beim Antippen eines Marktschilds mit n Bannen
function schildZeile(n){return n>0?e(n===1?t('bann.schildZeile1'):t('bann.schildZeile',{n:n})):''}
var API={init:init,stadt:stadt,stadtHtml:stadtHtml,schildZeile:schildZeile,schild:function(){return t('bann.schild')},t:t};
root.AT3VERBOTEUI=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
