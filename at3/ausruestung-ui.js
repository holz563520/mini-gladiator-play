// WAS DIE DATEI TUT: Anzeige zu Waffen und Rüstung im Spiel (AT3 Schritt B6): Abschnitt „Armoury“ im Goods-Fenster (Güte wählen, wer fertig gerüstet ist, Ware unterwegs,
// Waffenkammer), Zeile auf der Karte eines Gladiators, dazu die Preisfrage: einmal je Spieltag fragt der Hauptkern den Marktkern nach der Gruppe „arms“ (weltkarte.js
// einkaufPreise wie der Verwalter), gibt sie dem Weltkern (Befehl ruestMarkt) und reicht Käufe weiter (einkaufKauf senkt den Vorrat des Orts).
// Alle Zahlen kommen fertig aus der Gladiatorenmeldung (rue), hier wird nur geschrieben, und nur wenn das Fenster offen ist. Texte sprache/ausruestung-en.json. ?b6=0 aus.
(function(root){
'use strict';
var qs=root.location&&root.location.search||'',AUS=/[?&]b6=0/.test(qs),OHNE_MARKT=/[?&]n12b2=0/.test(qs),v='?v=b3cf7c3d';
var TX=null,R=null,K=null,KA=null,MT={tag:-2,lauf:0,quit:0},N=8;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
if(!AUS&&root.fetch)root.fetch('sprache/ausruestung-en.json'+v).then(function(r){return r.json()}).then(function(j){TX=j},function(){});
function neu(rue,kern,karte){R=rue||null;if(AUS||!R)return;K=kern;KA=karte;markt()}
function markt(){if(OHNE_MARKT||!KA||!K)return;
 if(R.kauf.length&&KA.einkaufKauf){var l=[],q=MT.quit;R.kauf.forEach(function(k){if(k[0]>MT.quit){l.push(k[1],k[2],k[3]);q=Math.max(q,k[0])}});
  if(!l.length||KA.einkaufKauf(l)){MT.quit=q;K.befehl('ruestMarkt',{quit:q})}}
 if(!R.frage.length||MT.lauf||MT.tag===R.tag||!KA.einkaufPreise)return;var tg=R.tag;MT.tag=tg;MT.lauf=1;
 KA.einkaufPreise(R.frage,R.waren).then(function(a){MT.lauf=0;if(!a||!a.preise||!a.preise.length)return;var l=[];
  a.preise.forEach(function(x){l.push(x.zelle);[x.b,x.p,x.v,x.g].forEach(function(F){for(var j=0;j<N;j++)l.push(+F[j]||0)})});K.befehl('ruestMarkt',{tag:tg,l:l.slice(0,(1+4*N)*3)})},function(){MT.lauf=0})}
function wann(an){return t('wann',{tag:Math.floor(an/12000)+1,h:('0'+Math.floor((an%12000)*24/12000)).slice(-2)})}
function zeile(){if(AUS||!R||!TX)return'';
 var h='<p class="leise"><b>'+esc(t('titel'))+'</b> '+esc(t('hin.'+(R.hin||'none')))+'</p><p class="leise">'+esc(t(R.ws?'voll.ws':'voll',{a:R.voll,b:R.leute}))+' ';
 if(!R.ws)for(var s=0;s<4;s++)h+='<button class="knopf klein" data-ruest="'+s+'" aria-pressed="'+(R.s===s)+'">'+(R.s===s?'✓ ':'')+esc(t('stufe.'+s))+'</button> ';h+='</p>';      // WS0: kein Markteinkauf mehr, keine Güteknöpfe
 if(!R.ws&&R.s>1&&!R.stadt)h+='<p class="leise">'+esc(t('nurDorf'))+'</p>';
 R.f.forEach(function(f){h+='<p class="leise">'+esc(t('fahrt',{n:f.n,ort:f.name||'?',k:f.k,wann:wann(f.an)}))+'</p>'});
 if(R.ka.length||R.kz&&Object.keys(R.kz).length){var Z=Object.assign({},R.kz),L=[];R.ka.forEach(function(k){Z[k[0]]=(Z[k[0]]|0)+1});for(var w=0;w<N;w++)if(Z[w])L.push(t('ware.'+w)+' '+Z[w]);h+='<p class="leise">'+esc(t('kammer',{liste:L.join(' · ')}))+'</p>'}
 if(R.n)h+='<p class="leise">'+esc(t('summe',{n:R.n,r:R.rep,g:R.gold}))+'</p>';return h}
function binden(){if(AUS||!root.document||!R)return;[].forEach.call(root.document.querySelectorAll('[data-ruest]'),function(b){b.onclick=function(){K.befehl('ruestStufe',{s:+b.dataset.ruest})}})}
// Karte eines Gladiators: was er trägt, mit Güte und Zustand
function person(gl){if(AUS||!TX||!R||!gl)return'';var L=(gl.rue||[]).map(function(x){return t('stueck',{w:t('eins.'+x[0]),q:t('guete.'+x[1]),z:x[2]})});
 return '<br><span class="leise">'+esc(L.length?t('traegt',{liste:L.join(' · ')}):t('nackt'))+'</span>'+(root.AT3TROPHAEE?root.AT3TROPHAEE.zeile(gl):'')}      // BO2: Trophäe und Bonus
root.AT3RUESTUI={neu:neu,zeile:zeile,binden:binden,person:person};
})(typeof self!=='undefined'?self:this);
