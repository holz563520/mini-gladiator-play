// WAS DIE DATEI TUT: Wirtschaft manipulieren, Hauptkern-Teil (AT3 Schritt N16a, AT3_NEUAUSRICHTUNG.md 9a.2). Fenster „Play the market“ am angetippten Ort
// (Knopf unter der Markttabelle, spiel.js): Aufkaufen (Corner), Verkaufen, Überschwemmen (Flood), Betriebe kaufen (Buy out) mit Liefermenge, künstlicher Mangel
// (Fake shortage), eigenes Lager. Fragt den Marktkern (weltkarte.js hebel → marktkern.js hebelAn) nach Preisen, Vorrat und Betrieben des Orts, ändert den Markt
// und bucht Gold, Lager, Betriebe und Verstecke mit dem Befehl „hebel“ im Weltkern (hebel.js). Berater nennt vorher Preis und Wirkung (grüne Pläne gelingen).
// Reihenfolge je Handlung: erst der Markt (er sagt, wie viel wirklich geht und was es kostet), dann der Weltkern; lehnt der Weltkern ab, geht die Ware zurück.
// Zahlen aus daten/hebel.json, Texte aus sprache/hebel-en.json (alles Vorschläge, Regel 11). Kosten: nur beim Öffnen und je Knopfdruck, nichts je Bild.
// Notausschalter ?n16a=0 (kein Knopf).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n16a=0/.test(root.location.search||''));
var UI={C:null,T:null,box:null,o:null,ort:null,info:null,reiter:'kauf',M:null,warten:[],msg:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)s=k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function zahl(x){x=+x||0;return x>=100?String(Math.round(x)):x>=10?x.toFixed(1).replace(/\.0$/,''):String(Math.round(x*100)/100)}
function rid(){return 1+Math.floor(Math.random()*2147483646)}
function laden(o){if(UI.C&&UI.T)return Promise.resolve();return Promise.all([o.json('daten/hebel.json'),o.json('sprache/hebel-en.json')]).then(function(r){UI.C=r[0];UI.T=r[1]})}
// Meldung des Weltkerns (hebel.js meld), von spiel.js weitergereicht
function beiMeld(m){UI.M=m||null;var W=UI.warten;UI.warten=[];W.forEach(function(w){var e=m&&(m.log||[]).filter(function(x){return x.nr===w.nr})[0];if(e)w.ok(e);else UI.warten.push(w)})}
function warte(nr){return new Promise(function(ok){if(nr<0)return ok(null);var e=UI.M&&(UI.M.log||[]).filter(function(x){return x.nr===nr})[0];if(e)return ok(e);
 var w={nr:nr,ok:ok};UI.warten.push(w);setTimeout(function(){var i=UI.warten.indexOf(w);if(i>=0){UI.warten.splice(i,1);ok(null)}},5000)})}
function befehl(w){var o=UI.o;return warte(o.befehl('hebel',w))}
function markt(m){return UI.o.karte&&UI.o.karte.hebel?UI.o.karte.hebel(m).then(function(d){return d&&d.heb||null}):Promise.resolve(null)}
function gold(){return UI.o.gold?UI.o.gold()|0:0}
function meld(){return UI.M||(UI.o.meld&&UI.o.meld())||null}
function lager(){var m=meld();return m&&m.lager||{}}
function wareName(w){var I=UI.info;var x=I&&I.waren.filter(function(e){return e.id===w})[0];return x?x.name:w.replace(/-/g,' ')}
function vstName(id,g){var m=meld(),v=m&&(m.vst||[]).filter(function(x){return x.id===id})[0];return v?wareName(v.w):g}
function grund(g){var s=tx('heb.grund.'+g);return s.indexOf('heb.')===0?g:s}

// ── Fenster ──
function fenster(){zu();var d=document.createElement('div');d.id='hebelBox';d.className='arena-frage';
 d.innerHTML='<style>#hebel .knopf{display:inline-block;width:auto;min-width:0;margin:2px 4px 2px 0;padding:4px 8px}#hebel .knopf.an{outline:2px solid currentColor}#hebel p{margin:6px 0}</style><div class="arena-frage-box" style="text-align:left;max-height:86vh;overflow:auto"><div id="hebel" class="dwi"></div></div>';document.body.appendChild(d);UI.box=d;
 d.addEventListener('click',klick);return d.querySelector('#hebel')}
function zu(){if(UI.box){UI.box.remove();UI.box=null}if(root.AT3SPIEL)root.AT3SPIEL.hebel=null}
function oeffnen(o,ort){if(AUS)return Promise.resolve(false);UI.o=o;UI.ort=ort;UI.msg='';var el=fenster(),e=o.esc;el.innerHTML='<p class="leise">…</p>';
 return laden(o).then(function(){el.innerHTML='<p class="leise">'+e(tx('heb.laedt'))+'</p>';return neuLaden()}).then(function(){return true},function(x){el.innerHTML='<p>'+e(tx('heb.fehler',{g:x&&x.message||x}))+'</p>';return false})}
function neuLaden(){return markt({op:'info',k:UI.ort.k}).then(function(I){UI.info=I;zeigen()})}
function zeigen(){var el=document.getElementById('hebel');if(!el)return;var e=UI.o.esc,I=UI.info,C=UI.C;
 var h='<h3>'+e(tx('heb.titel',{ort:UI.ort.name||(I&&I.name)||'?'}))+'</h3>';
 if(!I){el.innerHTML=h+'<p>'+e(tx('heb.keinMarkt'))+'</p><div class="seiten"><span></span><button class="knopf klein" data-h="zu">'+e(tx('heb.zu'))+'</button></div>';return}
 h+='<p class="leise">'+e(tx('heb.gold',{g:gold()}))+'</p><div class="seiten">';['kauf','flut','betr','mangel','lager'].forEach(function(r){h+='<button class="knopf klein'+(UI.reiter===r?' an':'')+'" data-h="reiter" data-r="'+r+'">'+e(tx('heb.reiter.'+r))+'</button>'});h+='</div>';
 if(UI.msg)h+='<p><b>'+e(UI.msg)+'</b></p>';
 h+=({kauf:hKauf,flut:hFlut,betr:hBetr,mangel:hMangel,lager:hLager}[UI.reiter])(e,I,C);
 h+='<div class="seiten"><span class="leise">'+e(tx('heb.witz'))+'</span><button class="knopf klein" data-h="zu">'+e(tx('heb.zu'))+'</button></div>';el.innerHTML=h;
 if(root.AT3SPIEL)root.AT3SPIEL.hebel={k:I.k,reiter:UI.reiter,waren:I.waren.length,betriebe:I.betriebe.length,verstecke:I.verstecke.length,msg:UI.msg,knoepfe:el.querySelectorAll('button[data-h]').length}}
function waren(I){return I.waren.slice(0,UI.C.maxWaren||10)}
function hKauf(e,I,C){var h='<p>'+e(tx('heb.kauf.text'))+'</p>',L=lager();
 waren(I).forEach(function(x,i){h+='<p>'+e(tx('heb.kauf.zeile',{name:x.name,preis:zahl(x.b*x.p),ampel:tx('heb.ampel.'+(x.p<0.8?'cheap':x.p>1.25?'dear':'fair')),v:Math.floor(x.v)}))+'<br>';
  if(x.v>=1){var mg=Math.min(Math.floor(x.v),Math.floor(gold()/Math.max(0.01,x.b*x.p*1.02)));if(mg>=1&&mg<Math.floor(x.v*C.kaufAnteile[0]))h+='<button class="knopf klein" data-h="kauf" data-i="'+i+'" data-a="0">'+e(tx('heb.kauf.max',{m:mg}))+'</button> ';
   C.kaufAnteile.forEach(function(a){var m=Math.floor(x.v*a);if(m<1)return;var g=Math.ceil(m*x.b*(x.p+Math.max(x.p,a>=1?x.zKauf:x.p))/2);
    h+='<button class="knopf klein" data-h="kauf" data-i="'+i+'" data-a="'+a+'"'+(g>gold()?' disabled':'')+'>'+e(tx('heb.kauf.knopf',{a:Math.round(a*100),m:m,g:g}))+'</button> '});
   h+='<br><span class="leise">'+e(tx('heb.kauf.berater',{z:zahl(x.zKauf),p:zahl(x.p)}))+'</span>'}
  var hat=L[x.id]||0;if(hat>=1)C.verkaufAnteile.forEach(function(a){var m=Math.floor(hat*a);if(m<1)return;h+=' <button class="knopf klein" data-h="verkauf" data-i="'+i+'" data-a="'+a+'">'+e(tx('heb.verkauf.knopf',{a:Math.round(a*100),m:m,g:Math.floor(m*x.b*x.p)}))+'</button>'});
  h+='</p>'});return h}
function hFlut(e,I,C){var h='<p>'+e(tx('heb.flut.text',{t:C.flutTage}))+'</p>',L=lager(),ks=Object.keys(L).filter(function(w){return L[w]>=1});
 Object.keys(I.flut||{}).forEach(function(g){h+='<p class="leise">'+e(g)+': '+e(tx('heb.markt.flut',{bis:I.flut[g]}))+'</p>'});
 if(!ks.length)return h+'<p>'+e(tx('heb.flut.keine'))+'</p>';
 ks.forEach(function(w){var x=I.waren.filter(function(q){return q.id===w})[0],m=Math.floor(L[w]),g=x?Math.floor(m*x.b*x.p*C.flutDump):'?';
  h+='<p><button class="knopf klein" data-h="flut" data-w="'+e(w)+'">'+e(tx('heb.flut.knopf',{m:m,name:wareName(w),g:g}))+'</button>'+(x?'<br><span class="leise">'+e(tx('heb.flut.berater',{z:zahl(x.zFlut),pl:C.betrieb.pleiteP}))+'</span>':'')+'</p>'});return h}
function preisBetr(b){var B=UI.C.betrieb,pl=b.pmin<B.pleiteP;return{preis:Math.max(1,Math.ceil(b.wert*B.preisTage*(pl?B.pleiteRabatt:1))),ertrag:Math.max(0,Math.round(b.basis*B.marge)),pleite:pl}}
function hBetr(e,I,C){var h='<p>'+e(tx('heb.betr.text'))+'</p>',m=meld(),eig=m&&m.betr||[];
 I.betriebe.forEach(function(b,i){var P=preisBetr(b),n=eig.filter(function(x){return x.k===I.k&&x.typ===b.typ}).length,aus=b.aus.map(function(a){return zahl(a[1])+' '+wareName(a[0])}).join(', ');
  h+='<p>'+e(tx('heb.betr.zeile',{name:b.name,n:b.n,aus:aus}))+(P.pleite?' <b>'+e(tx('heb.betr.pleite'))+'</b>':'')+'<br>';
  h+=n>=b.n?'<span class="leise">'+e(tx('heb.betr.voll',{name:b.name}))+'</span>':'<button class="knopf klein" data-h="betr" data-i="'+i+'"'+(P.preis>gold()?' disabled':'')+'>'+e(tx('heb.betr.knopf',{g:P.preis,e:P.ertrag}))+'</button>';h+='</p>'});
 if(eig.length){h+='<h4>'+e(tx('heb.betr.deine'))+'</h4>';eig.forEach(function(b){h+='<p>'+e(tx('heb.betr.liefer',{name:b.name,ort:b.k===I.k?(UI.ort.name||I.name):'#'+b.k,e:Math.round(b.ertrag*b.liefer/100),l:b.liefer}))+'<br>';
  C.betrieb.liefer.forEach(function(l){h+='<button class="knopf klein'+(b.liefer===l?' an':'')+'" data-h="liefer" data-id="'+b.id+'" data-l="'+l+'"'+(b.liefer===l?' disabled':'')+'>'+e(tx('heb.betr.l'+l))+'</button> '});h+='</p>'});
  h+='<p class="leise">'+e(tx('heb.betr.berater'))+'</p>'}
 return h}
function preisMangel(x){var M=UI.C.mangel,m=Math.floor(x.v*M.anteil),wert=m*x.b*x.p;return{m:m,wert:wert,g:Math.ceil(M.bestechungGrund+M.bestechungAnteil*wert)}}
function hMangel(e,I,C){var M=C.mangel,h='<p>'+e(tx('heb.mangel.text',{a:Math.round(M.anteil*100),t:M.tage}))+'</p>';
 if(I.verstecke.length){h+='<h4>'+e(tx('heb.mangel.deine'))+'</h4>';I.verstecke.forEach(function(v){h+='<p>'+e(tx('heb.mangel.zeile',{m:Math.floor(v.m),g:vstName(v.id,v.g),bis:v.bis,p0:zahl(v.p0),p:zahl(v.p)}))+' <button class="knopf klein" data-h="beute" data-id="'+v.id+'">'+e(tx('heb.mangel.verkauf',{g:Math.floor((v.gewinn|0)*M.beuteAnteil)}))+'</button></p>'})}
 waren(I).forEach(function(x,i){var P=preisMangel(x);if(P.m<1)return;h+='<p><button class="knopf klein" data-h="mangel" data-i="'+i+'"'+(P.g>gold()?' disabled':'')+'>'+e(tx('heb.mangel.knopf',{m:P.m,name:x.name,g:P.g}))+'</button><br><span class="leise">'+
  e(tx('heb.mangel.berater',{z:zahl(x.zKauf),b:Math.round(M.beuteAnteil*100)}))+'</span></p>'});return h}
function hLager(e,I,C){var L=lager(),ks=Object.keys(L).filter(function(w){return L[w]>=0.01}),m=meld(),h='';
 h+=ks.length?ks.map(function(w){return'<p>'+e(tx('heb.lager.zeile',{name:wareName(w),m:zahl(L[w])}))+(L[w]>=1?' <button class="knopf klein" data-h="verkaufW" data-w="'+e(w)+'">'+e(tx('heb.verkauf.knopf',{a:100,m:Math.floor(L[w]),g:'?'}).replace(' for about ? gold',''))+'</button>':'')+'</p>'}).join(''):'<p>'+e(tx('heb.lager.leer'))+'</p>';
 if(m){h+='<p class="leise">'+e(tx('heb.lager.summe',{ein:m.ein|0,aus:m.aus|0}))+'</p>';if(m.gestern&&m.gestern.gold)h+='<p class="leise">'+e(tx('heb.lager.gestern',{tag:m.gestern.tag,g:m.gestern.gold}))+'</p>'}return h}

// ── Handlungen ──
function fertig(s){UI.msg=s;if(UI.o.sprich)try{UI.o.sprich(s)}catch(x){}return neuLaden()}
function abgelehnt(e){return e&&!e.ok?tx('heb.fehler',{g:grund(e.grund)}):null}
function kauf(x,a){var k=UI.info.k,m=a>0?Math.floor(x.v*a):Math.floor(x.v);if(m<1)return Promise.resolve();
 return markt({op:'kauf',k:k,w:x.id,m:m,gmax:gold()}).then(function(r){if(!r||!(r.m>0))return fertig(tx(r&&r.arm?'heb.zuwenig':'heb.kauf.leer'));
  if(r.gold>gold()){markt({op:'dazu',k:k,w:x.id,m:r.m});return fertig(tx('heb.zuwenig'))}
  return befehl({op:'kauf',k:k,w:x.id,m:r.m,gold:r.gold}).then(function(e){var f=abgelehnt(e);if(f){markt({op:'dazu',k:k,w:x.id,m:r.m});return fertig(f)}
   return fertig(tx('heb.kauf.ok',{m:Math.floor(r.m),name:x.name,g:r.gold}))})})}
function verkauf(x,a,op){var k=UI.info.k,m=Math.floor((lager()[x.id]||0)*a);if(m<1)return Promise.resolve();
 return markt({op:'verkauf',k:k,w:x.id,m:m}).then(function(r){if(!r)return fertig(tx('heb.keinMarkt'));
  return befehl({op:'verkauf',k:k,w:x.id,m:m,gold:r.gold}).then(function(e){return fertig(abgelehnt(e)||tx('heb.verkauf.ok',{m:m,name:x.name,g:r.gold}))})})}
function flut(w){var k=UI.info.k,m=Math.floor(lager()[w]||0),C=UI.C;if(m<1)return Promise.resolve();
 return markt({op:'flut',k:k,w:w,m:m,t:C.flutTage,dump:C.flutDump}).then(function(r){if(!r)return fertig(tx('heb.keinMarkt'));
  return befehl({op:'flut',k:k,w:w,m:m,gold:r.gold}).then(function(e){return fertig(abgelehnt(e)||tx('heb.flut.ok',{m:m,name:wareName(w),t:C.flutTage,g:r.gold}))})})}
function betrieb(b){var P=preisBetr(b),k=UI.info.k;if(P.preis>gold())return fertig(tx('heb.zuwenig'));
 return befehl({op:'betrieb',k:k,typ:b.typ,name:String(b.name).slice(0,60),gold:P.preis,ertrag:P.ertrag,id:rid(),aus:b.aus.slice(0,4).map(function(a){return[a[0],Math.round(a[1]*100)/100]})})
  .then(function(e){return fertig(abgelehnt(e)||tx('heb.betr.ok',{name:b.name,g:P.preis}))})}
function liefer(id,l){var m=meld(),b=m&&(m.betr||[]).filter(function(x){return x.id===id})[0];if(!b)return Promise.resolve();
 return befehl({op:'liefer',id:id,liefer:l}).then(function(e){var f=abgelehnt(e);if(f)return fertig(f);
  return markt({op:'halten',k:b.k,kid:id,l:l>=100?[]:b.aus.map(function(a){return[a[0],a[1]*(100-l)/100]})}).then(function(){return fertig(tx('heb.betr.liefer',{name:b.name,ort:'#'+b.k,e:Math.round(b.ertrag*l/100),l:l}))})})}
function mangel(x){var P=preisMangel(x),k=UI.info.k,M=UI.C.mangel,id=rid();if(P.g>gold())return fertig(tx('heb.zuwenig'));
 return befehl({op:'mangel',k:k,w:x.id,gold:P.g,id:id,bis:(UI.info.tag|0)+M.tage,m:P.m}).then(function(e){var f=abgelehnt(e);if(f)return fertig(f);
  return markt({op:'mangel',k:k,w:x.id,anteil:M.anteil,t:M.tage,kid:id}).then(function(r){if(!r||!(r.m>0)){befehl({op:'beute',id:id,gold:P.g});return fertig(tx('heb.mangel.leer'))}
   return fertig(tx('heb.mangel.ok',{m:Math.floor(r.m),name:x.name,bis:r.bis}))})})}
function beute(id){var nm=vstName(id,'goods');return markt({op:'beute',k:UI.info.k,kid:id}).then(function(r){if(!r)return fertig(tx('heb.fehler',{g:grund('no_cache')}));var g=Math.floor(r.gold*UI.C.mangel.beuteAnteil);
 return befehl({op:'beute',id:id,gold:g}).then(function(){return fertig(tx('heb.beute.ok',{g:nm,gold:g}))})})}
var BUSY=false;
function klick(ev){var d=UI.box,b=ev.target&&ev.target.closest?ev.target.closest('[data-h]'):null;if(ev.target===d){zu();return}if(!b||b.disabled)return;var h=b.dataset.h,I=UI.info;
 if(h==='zu')return zu();if(h==='reiter'){UI.reiter=b.dataset.r;UI.msg='';return zeigen()}if(BUSY||!I)return;var x=I.waren[+b.dataset.i];
 var p=h==='kauf'?kauf(x,+b.dataset.a):h==='verkauf'?verkauf(x,+b.dataset.a):h==='verkaufW'?verkauf({id:b.dataset.w,name:wareName(b.dataset.w)},1):h==='flut'?flut(b.dataset.w):h==='betr'?betrieb(I.betriebe[+b.dataset.i]):h==='liefer'?liefer(+b.dataset.id,+b.dataset.l):
  h==='mangel'?mangel(x):h==='beute'?beute(+b.dataset.id):null;if(!p)return;BUSY=true;b.disabled=true;
 p.then(function(){BUSY=false},function(err){BUSY=false;UI.msg=tx('heb.fehler',{g:err&&err.message||err});zeigen()})}

var API={AUS:AUS,oeffnen:oeffnen,zu:zu,beiMeld:beiMeld,preisBetr:preisBetr,preisMangel:preisMangel,_ui:UI};
root.AT3HEBELUI=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:this);
