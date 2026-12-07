// WAS DIE DATEI TUT: Vice Tent im Spiel, Hauptkern (AT3 Schritt N15e4c): (1) Bauvorschlag am Plantisch (Einzelbau wie apothekebude.js, über root.AT3EINZEL_ATTR), sobald
// der Baumeister das Zelt erfunden hat und eine fertige Apotheke im Park steht (zum Testen ?viceFrei=1 ohne Erfindung). (2) Fenster beim Antippen des Zelts: Bild, Verkauf an
// Parkgäste, Stammkunden, darunter die Kämpfer des offenen Kampftermins mit „courage draught“ (Befehl glaMut, zweites Antippen bestätigt; nie automatisch) und wer
// am Haken hängt. Alle Zahlen kommen fertig aus dem Weltkern (Warenmeldung apo.vice, Gladiatorenmeldung per[].sucht/mut). Solange das Fenster offen ist, sieht es einmal je
// Sekunde nach, ob sich etwas geändert hat; sonst rechnet hier nichts. Texte sprache/vicezelt-en.json, Rattenpergament (karte, knopf, leise, schlecht). Notausschalter ?n15e4c=0.
(function(root){
'use strict';
if(root.AT3VICE)return;
var qs=root.location&&root.location.search||'',AUS=/[?&](n15e4c|n15e3b?)=0/.test(qs),FREI=/[?&]viceFrei=1/.test(qs),v=(/[?&]v=[^&]*/.exec(qs)||[''])[0],TX=null,O=null,BILD=null,UHR=0,ALT='',FRAGE=null,WAHL={},ID='vice-tent';
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function $(id){return root.document.getElementById(id)}
var LADEN=AUS||!root.fetch?null:root.fetch('sprache/vicezelt-en.json'+v).then(function(r){return r.json()}).then(function(j){TX=j},function(){});
// ── Plantisch ──
function vorschlag(c){var k=c&&c.k,B=k&&k.bauten||[],P=c&&c.P;if(AUS||!k||!(k.stufe>=1)||!TX)return null;
 if(B.some(function(b){return b.id===ID})||!B.some(function(b){return b.id==='apothecary-stall'&&b.fertig}))return null;      // gebaut oder im Bau · ohne Apotheke keine Ware
 if(!FREI&&!(P&&P.erfunden&&P.erfunden().indexOf(ID)>=0))return null;var g=c.KAT&&c.KAT[ID],gs=g&&g.groesse;
 return{id:'vice-zelt',art:'bude',bid:ID,name:g?g.name:'Vice Tent',grund:t('bude.grund'),kosten:gs?gs.w*gs.h:16,ablehnen:function(){}}}
if(!AUS)(root.AT3EINZEL_ATTR||(root.AT3EINZEL_ATTR={}))[ID]={vorschlag:vorschlag};
// ── Fenster ──
function feld(){var f=$('viceFenster');if(f)return f;var a=$('apoFenster');if(!a)return null;f=root.document.createElement('div');f.id='viceFenster';f.hidden=true;a.parentNode.insertBefore(f,a.nextSibling);return f}
function oeffnen(o){if(AUS)return;O=o||O;var f=feld();if(!f||!O)return;f.hidden=false;ALT='';FRAGE=null;Promise.resolve(LADEN).then(function(){zeigen();if(!UHR)UHR=root.setInterval(function(){if(f.hidden)zu();else zeigen()},1000);if(f.scrollIntoView)f.scrollIntoView({block:'nearest'})})}
function zu(){var f=$('viceFenster');if(f)f.hidden=true;if(UHR){root.clearInterval(UHR);UHR=0}}
function bild(){var c=$('viceBild');if(!c||!root.AT3_64||!root.fetch)return;var go=function(b){var cv=root.AT3_64.zuCanvas(b.bild,'A');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0)};
 if(BILD)return go(BILD);root.fetch('kartei/obj/vicezelt-sued.json'+v).then(function(r){return r.json()}).then(function(b){BILD=b;go(b)},function(){})}
function griffText(s){return t('griff.'+(s>=70?'stark':s>=40?'mittel':'leicht'),{n:s})}
function zeigen(){var W=O.waren(),A=W&&W.apo,X=A&&A.vice,GL=O.glad(),T=GL&&GL.arena&&GL.arena.termin,per=GL&&GL.per||{},f=$('viceFenster');if(!f)return;
 var gold=GL?GL.gold|0:0,ids=T?T.ids.filter(function(id){return per[id]}):[],hk=Object.keys(per).map(Number).filter(function(id){return per[id].sucht}),rez=A?(A.rez||[]).filter(function(r){return r.an}).length:0;
 var sig=JSON.stringify([X,T&&T.id,T&&T.zu,ids,gold,rez,FRAGE,ids.concat(hk).map(function(id){var p=per[id];return[p.name,p.sucht,p.mut,p.ruht]}),!!TX]);if(sig===ALT)return;ALT=sig;
 if(root.document.activeElement&&root.document.activeElement.tagName==='SELECT'&&f.contains(root.document.activeElement))root.document.activeElement.blur();
 var h='<div class="karte"><button class="knopf klein" id="viceZu" style="float:right">'+esc(t('schliessen'))+'</button><b>'+esc(t('titel'))+'</b><div><canvas id="viceBild" width="1" height="1" style="image-rendering:pixelated;float:left;margin:4px 8px 4px 0;max-width:45%"></canvas><p class="leise">'+esc(t('intro'))+'</p></div><div style="clear:both"></div>';
 if(!X||X.zelt<2)h+='<p class="leise">'+esc(t('bau'))+'</p>';
 else{h+='<p><b>'+esc(t('gaeste'))+'</b></p>'+(rez?'':'<p class="schlecht">'+esc(t('leer'))+'</p>')+'<p>'+esc(X.n?t('verkauf',{n:X.n,g:X.g}):t('verkaufLeer'))+'</p>'+(X.k||X.stamm?'<p class="leise">'+esc(t('stamm',{k:X.k,s:X.stamm,p:X.ch}))+'</p>':'');
  h+='<p><button class="knopf klein" id="viceApo">'+esc(t('rezepte'))+'</button></p><p><b>'+esc(t('mut'))+'</b></p><p class="leise">'+esc(t('mutInfo'))+'</p>';
  if(!ids.length)h+='<p>'+esc(t('keinKampf'))+'</p>';
  else{h+='<p>'+esc(t('kampf',{l:T.label||'',s:T.skulls|0,tag:(T.tag|0)+1}))+'</p>';ids.forEach(function(id){var p=per[id],d=WAHL[id]|0,pr=X.preis[d];h+='<p><b>'+esc(p.name)+'</b> '+(p.sucht?'<span class="schlecht">'+esc(zustand(p.sucht,p.mut))+'</span> ':'');
    if(p.mut)h+='<span class="leise">'+esc(t('hat'))+'</span>';else if(T.zu>=2)h+='<span class="leise">'+esc(t('spaet'))+'</span>';else if(p.ruht)h+='<span class="leise">'+esc(t('ruht'))+'</span>';
    else{h+='<br><select data-vd="'+id+'" aria-label="'+esc(t('wahl'))+'">'+X.namen.map(function(n,i){return '<option value="'+i+'"'+(i===d?' selected':'')+'>'+esc(n+': '+t('wirkt.'+i))+'</option>'}).join('')+'</select> ';
     if(FRAGE===id)h+='<br><span class="schlecht">'+esc(t('frage',{n:p.name,w:X.namen[d]}))+'</span><br><button class="knopf klein" data-vja="'+id+'"'+(gold<pr?' disabled':'')+'>'+esc(t('ja',{g:pr}))+'</button> <button class="knopf klein" data-vnein="1">'+esc(t('nein'))+'</button>';
     else h+='<button class="knopf klein" data-vfrage="'+id+'"'+(gold<pr?' disabled':'')+'>'+esc(t('geben',{g:pr}))+'</button>'}h+='</p>'})}
  var rest=hk.filter(function(id){return ids.indexOf(id)<0});if(rest.length)h+='<p><b>'+esc(t('haken'))+'</b></p>'+rest.map(function(id){return '<p>'+esc(per[id].name)+' <span class="schlecht">'+esc(zustand(per[id].sucht,0))+'</span></p>'}).join('')}
 f.innerHTML=h+'</div>';bild();$('viceZu').onclick=zu;if($('viceApo'))$('viceApo').onclick=function(){if(root.AT3APOUI){zu();root.AT3APOUI.oeffnen(true)}};
 alle('[data-vd]',function(s){s.onchange=function(){WAHL[+s.dataset.vd]=+s.value;ALT='';zeigen()}});alle('[data-vfrage]',function(b){b.onclick=function(){FRAGE=+b.dataset.vfrage;zeigen()}});alle('[data-vnein]',function(b){b.onclick=function(){FRAGE=null;zeigen()}});
 alle('[data-vja]',function(b){b.onclick=function(){var id=+b.dataset.vja;b.disabled=true;FRAGE=null;O.befehl('glaMut',{pid:id,d:WAHL[id]|0,t:T.id})}});
 function alle(q,fn){[].forEach.call(f.querySelectorAll(q),fn)}}
function zustand(s,mut){return t('haengt',{w:s.name})+' '+griffText(s.staerke)+(mut?'':' '+(s.entzug?t('entzug',{n:s.noch}):t('erholt')))}
root.AT3VICE={oeffnen:oeffnen,zu:zu,vorschlag:vorschlag,texte:function(j){TX=j}};
})(typeof window!=='undefined'?window:this);
