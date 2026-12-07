// WAS DIE DATEI TUT: Menü „Profilbilder“ des AT3-Master-Editors (BEWEGUNG_FAHRPLAN.md, Schritt PB0). Prüf-Tabelle zum Ausstattungskatalog daten/portraits.json, kein Zeichnen:
// (1) Berufe je Zeichenpaket PB2a–e und Zweig mit Merkmal (Hand, Tracht, Kopf, Spuren), fehlende Berufe rot; (2) die 10 Stände mit Anteilen und die Zuordnung Person → Stand;
// (3) alle Bauteile mit Farben und dem Schritt, der sie zeichnet; (4) Prüfer. Abgeglichen mit daten/gebaeude.json (alle Gebäude mit Arbeitern), den Hofämtern
// (reichsleute.js HOF), den Einsätzen der Soldaten (soldaten.js ARTEN), den Herrschaftssystemen (daten/systeme.json) und der Palette AT3-64: kommt dort etwas dazu, wird es hier rot.
// Nur lesen, nichts wird gespeichert. Das Spiel lädt weder diese Seite noch (vor PB1) den Katalog. pruefen und standVon sind reine Rechnung (Test tests/at3-pb0.cjs).
(function(root){
'use strict';
var FELDER=['hintergrund','kleidung','kopf','schmuck','haar','bart','haltung'],STAENDE=['sklave','bettler','tageloehner','bauer','bauerntoelpel','handwerker','haendler','buerger','edelmann','herrscher'];
var WO=['gesicht','haende','kleid','haar'],EINZEL=['herr','chef','gladiator','lanista'];
function nach(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
// Stand im Bild zu einer Person q = {rolle, stand (1–6), zweig, haltung}: erste passende Regel
function standVon(D,q){for(var i=0;i<D.zuordnung.length;i++){var w=D.zuordnung[i].wenn;
  if((!w.rolle||w.rolle.indexOf(q.rolle)>=0)&&(!w.stand||w.stand.indexOf(q.stand)>=0)&&(!w.zweig||String(q.zweig||'').indexOf(w.zweig)===0)&&(!w.haltung||w.haltung.indexOf(q.haltung)>=0))return D.zuordnung[i].stand}return null}
// Q = {gebaeude:[…], hof:[{id}], arten:[…], systeme:[{id}], farben:[…]}. luecken = fehlende Berufe {art, id, name, zweig}
function pruefen(D,Q){var F=[],H=[],L=[],G={},S={},R={},ids={},U={},B=D.bauteile,sig={},je={};
 Q.gebaeude.forEach(function(g){G[g.id]=g});
 function teil(art,id,wo,paket){if(!nach(B[art],id))F.push(wo+': Bauteil „'+id+'“ fehlt unter '+art);var k=art+':'+id;(U[k]=U[k]||{})[paket]=1}
 D.berufe.forEach(function(b){var wo='Beruf '+b.id;if(ids[b.id])F.push(wo+' doppelt');ids[b.id]=1;
  if(!nach(D.pakete,b.paket))F.push(wo+': Paket '+b.paket+' unbekannt');je[b.paket]=(je[b.paket]||0)+1;
  if(!b.de||!b.en||!b.witz)F.push(wo+': Name oder Witz fehlt');
  if(!b.gebaeude.length&&!b.fuer)F.push(wo+': gehört zu niemandem');
  b.gebaeude.forEach(function(g){if(!G[g]){F.push(wo+': Gebäude '+g+' unbekannt');return}if(S[g])F.push('Gebäude '+g+' doppelt ('+S[g]+', '+b.id+')');S[g]=b.id;
   if(G[g].beruf&&G[g].beruf!==b.en)H.push(b.de+': im Spiel heißt er „'+G[g].beruf+'“ ('+G[g].name+'), im Katalog eigenes Bild „'+b.en+'“')});
  if(b.gebaeude.length&&G[b.gebaeude[0]]&&G[b.gebaeude[0]].zweig!==b.zweig)F.push(wo+': Zweig stimmt nicht mit gebaeude.json überein');
  if(b.fuer)(b.fuer.wert||['']).forEach(function(w){var k=b.fuer.rolle+':'+w;if(R[k])F.push('Rolle '+k+' doppelt');R[k]=b.id});
  teil('hand',b.hand,wo,b.paket);teil('tracht',b.tracht,wo,b.paket);if(b.kopf)teil('kopf',b.kopf,wo,b.paket);
  b.spuren.forEach(function(s){teil('spuren',s.art,wo,b.paket);if(WO.indexOf(s.wo)<0||!(s.st>=1&&s.st<=3))F.push(wo+': Spur '+s.art+' mit falschem Ort oder falscher Stärke')});
  if(b.je)Object.keys(b.je).forEach(function(k){teil('hand',b.je[k],wo,b.paket);if(b.fuer?!nach(Q.systeme,k):b.gebaeude.indexOf(k)<0)F.push(wo+': „je“ kennt '+k+' nicht')});
  if(b.hand==='keine'&&b.tracht==='keine'&&!b.kopf&&!b.spuren.length)F.push(wo+': ohne Merkmal');
  var z=JSON.stringify([b.hand,b.tracht,b.kopf,b.spuren]);if(sig[z])F.push(wo+' sieht aus wie '+sig[z]);sig[z]=b.id});
 Q.gebaeude.forEach(function(g){if(!/^households/.test(g.zweig)&&!S[g.id])L.push({art:'gebaeude',id:g.id,name:(g.beruf||'Hand')+' · '+g.name,zweig:g.zweig})});
 function rolle(r,w,n,z){if(!R[r+':'+w])L.push({art:r,id:w||r,name:n,zweig:z})}
 EINZEL.forEach(function(r){rolle(r,'','Rolle '+r,'ohne Gebäude')});
 Q.hof.forEach(function(h){rolle('hof',h.id,'Hofamt '+h.id,'Hof')});Q.arten.forEach(function(a){rolle('soldat',a,'Soldat '+a,'military')});
 STAENDE.forEach(function(id){if(!nach(D.staende,id))F.push('Stand '+id+' fehlt')});
 D.staende.forEach(function(s){FELDER.forEach(function(f){var sum=0;(s[f]||[]).forEach(function(x){sum+=x[1];teil(f,x[0],'Stand '+s.id,'PB1')});if(sum!==100)F.push('Stand '+s.id+': '+f+' ergibt '+sum+' % statt 100')});
  s.spuren.forEach(function(x){teil('spuren',x[0],'Stand '+s.id,'PB1');if(!(x[1]>0&&x[1]<=100))F.push('Stand '+s.id+': Chance von '+x[0])})});
 D.rollen.forEach(function(r){teil('zusatz',r.zusatz,'Rolle '+r.id,'PB1')});
 var zw={};Q.gebaeude.forEach(function(g){zw[g.zweig]=1});D.zuordnung.forEach(function(z){if(!nach(D.staende,z.stand))F.push('Zuordnung: Stand '+z.stand+' unbekannt')});
 Object.keys(zw).forEach(function(z){for(var s=1;s<=6;s++)if(!standVon(D,{rolle:'arbeiter',stand:s,zweig:z,haltung:0}))F.push('Zuordnung: Stand '+s+' in '+z+' bleibt ohne Bild')});
 var n=0;Object.keys(B).forEach(function(art){var da={};B[art].forEach(function(t){var k=art+':'+t.id,u=Object.keys(U[k]||{}),leer=/^keiner?$/.test(t.id),soll=leer||u.length!==1?'PB1':u[0];n++;
  if(da[t.id])F.push('Bauteil '+k+' doppelt');da[t.id]=1;
  if(!u.length&&!leer)H.push('Bauteil '+k+' wird nirgends benutzt');else if(t.wer!==soll)F.push('Bauteil '+k+': zeichnet '+t.wer+', gebraucht von '+u.join(', ')+' (richtig: '+soll+')');
  t.farben.forEach(function(c){if(Q.farben.indexOf(c)<0)F.push('Bauteil '+k+': Farbe '+c+' nicht in AT3-64')})})});
 return{fehler:F,hinweise:H,luecken:L,zahlen:{berufe:D.berufe.length,gebaeude:Object.keys(S).length,staende:D.staende.length,bauteile:n,je:je}}}
var P={pruefen:pruefen,standVon:standVon,FELDER:FELDER,STAENDE:STAENDE};
if(typeof module!=='undefined'&&module.exports){module.exports=P;return}

root.AT3ED.menue('portraits',function(el){
 el.innerHTML='<p class="leise">Wird geholt … der Hofmaler sucht noch jemanden, der stillhält.</p>';
 var lade=function(u){return root.AT3ED.lade('portraits',u)};
 Promise.all(['daten/portraits.json','daten/gebaeude.json','daten/systeme.json','reichsleute.js','soldaten.js','at3-64.js'].map(lade)).then(function(r){
  var D=r[0],GJ=r[1],A=root.AT3_64,Q={gebaeude:GJ.gebaeude,hof:root.AT3REICHSLEUTE.HOF,arten:root.AT3SOLDATEN.ARTEN,systeme:r[2].systeme,farben:A.PALETTEN[A.PALETTE].farben};
  var E=pruefen(D,Q),B=D.bauteile,G={},ansicht='berufe',paket='';GJ.gebaeude.forEach(function(g){G[g.id]=g});
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function de(art,id){var t=nach(B[art],id);return t?'<span title="'+esc(t.zeichnen)+'">'+esc(t.de)+'</span>':'<span class="witz">'+esc(id)+'?</span>'}
  function zname(z){if(!z)return'Ohne eigenes Gebäude';var p=z.split('/'),h=nach(GJ.zweige,p[0]),u=h&&nach(h.unter,p[1]);return(h?h.de:p[0])+(p[1]?' · '+(u?u.name:p[1]):'')}
  function wer(b){if(b.fuer)return'Rolle '+b.fuer.rolle+(b.fuer.wert?' ('+b.fuer.wert.join(', ')+')':'');return b.gebaeude.map(function(g){return G[g]?G[g].name:g+'?'}).join(', ')}
  function merkmal(b){var L=[];if(b.hand!=='keine')L.push('Hand: '+de('hand',b.hand));if(b.tracht!=='keine')L.push('Tracht: '+de('tracht',b.tracht));if(b.kopf)L.push('Kopf: '+de('kopf',b.kopf));
   if(b.spuren.length)L.push('Spuren: '+b.spuren.map(function(s){return de('spuren',s.art)+' ('+({gesicht:'Gesicht',haende:'Hände',kleid:'Kleid',haar:'Haar'}[s.wo]||esc(s.wo))+' '+s.st+')'}).join(', '));
   if(b.je)L.push('<small>je '+(b.fuer?'System':'Bude')+': '+Object.keys(b.je).map(function(k){var s=nach(Q.systeme,k);return esc(G[k]?G[k].name:s?s.de:k)+' → '+de('hand',b.je[k])}).join(' · ')+'</small>');return L.join('<br>')}
  function luecken(){return E.luecken.length?'<h3 class="witz">Fehlende Berufe ('+E.luecken.length+')</h3><table class="tabelle">'+E.luecken.map(function(l){
    return'<tr data-fehlt="'+esc(l.art+':'+l.id)+'" style="background:#8c1a10;color:#f6ecd0"><td>'+esc(l.name)+'</td><td>'+esc(l.zweig)+'</td><td>kein Merkmal im Katalog</td></tr>'}).join('')+'</table>':
   '<p class="gut" id="pVoll">Kein Beruf fehlt: '+E.zahlen.gebaeude+' Gebäude mit Arbeitern, '+Q.hof.length+' Hofämter, '+Q.arten.length+' Einsätze der Soldaten und '+EINZEL.length+' Einzelrollen haben ein Merkmal.</p>'}
  function berufe(){var h=luecken()+'<div class="wZeile"><select id="pPaket"><option value="">Alle Pakete ('+D.berufe.length+')</option>'+D.pakete.map(function(p){
    return'<option value="'+p.id+'"'+(p.id===paket?' selected':'')+'>'+p.id+' '+esc(p.de)+' ('+(E.zahlen.je[p.id]||0)+')</option>'}).join('')+'</select></div>';
   D.pakete.forEach(function(p){if(paket&&p.id!==paket)return;var Z=[],M={};D.berufe.forEach(function(b){if(b.paket!==p.id)return;var z=b.zweig||'';if(!M[z]){M[z]=[];Z.push(z)}M[z].push(b)});
    h+='<h3 data-paket="'+p.id+'">'+p.id+' '+esc(p.de)+' <small class="leise">'+(E.zahlen.je[p.id]||0)+' Berufe · '+esc(p.datei)+'</small></h3><table class="tabelle">';
    Z.forEach(function(z){h+='<tr><th colspan="2">'+esc(zname(z))+'</th></tr>'+M[z].map(function(b){
     return'<tr data-beruf="'+b.id+'"><td style="width:42%"><b>'+esc(b.de)+'</b><br><i>'+esc(b.en)+'</i><br><small class="leise">'+esc(wer(b))+'</small></td><td>'+merkmal(b)+'<br><small class="leise">'+esc(b.witz)+'</small></td></tr>'}).join('')});h+='</table>'});return h}
  function bed(w){var L=[];if(w.rolle)L.push('Rolle '+w.rolle.join(' oder '));if(w.zweig)L.push('Zweig '+w.zweig);if(w.stand)L.push('Stand '+w.stand.join(' oder '));if(w.haltung)L.push('Haltung trottelig');return L.join(', ')}
  function staende(){return'<p class="leise">Aus jeder Zeile wird je Person genau ein Bauteil gewählt (Anteile in %). Spuren sind einzelne Chancen. Das Merkmal des Berufs kommt darüber.</p>'+D.staende.map(function(s){
    return'<h3 data-stand="'+s.id+'">'+esc(s.de)+' <small class="leise">'+esc(s.en)+(s.besucher?' · Besucher „'+esc(s.besucher)+'“':'')+'</small></h3><p class="leise">'+esc(s.witz)+'</p><table class="tabelle">'+
     FELDER.concat('spuren').map(function(f){return'<tr><th>'+({hintergrund:'Hintergrund',kleidung:'Kleidung',kopf:'Kopf',schmuck:'Schmuck',haar:'Haar',bart:'Bart',haltung:'Haltung',spuren:'Spuren'}[f])+'</th><td>'+
      (s[f].map(function(x){return de(f,x[0])+' '+x[1]+' %'}).join(' · ')||'keine')+'</td></tr>'}).join('')+'</table>'}).join('')+
   '<h3>Wer bekommt welchen Stand</h3><p class="leise">Die erste passende Zeile gilt.</p><table class="tabelle">'+D.zuordnung.map(function(z){var s=nach(D.staende,z.stand);return'<tr><td>'+esc(bed(z.wenn))+'</td><td><b>'+esc(s?s.de:z.stand+'?')+'</b></td></tr>'}).join('')+'</table>'+
   '<h3>Rang im Betrieb</h3><table class="tabelle">'+D.rollen.map(function(r){return'<tr><th>'+esc(r.de)+'</th><td>'+de('zusatz',r.zusatz)+'<br><small>'+esc(r.zeichnen)+'</small></td></tr>'}).join('')+'</table>'}
  function bauteile(){return'<p class="leise">Was nur ein Paket braucht, zeichnet das Paket. Was mehrere brauchen, zeichnet PB1, damit die parallelen Chats nichts doppelt malen.</p>'+Object.keys(B).map(function(art){
    return'<h3>'+esc(art)+' <small class="leise">'+B[art].length+', davon PB1: '+B[art].filter(function(t){return t.wer==='PB1'}).length+'</small></h3><table class="tabelle">'+B[art].map(function(t){
     return'<tr data-teil="'+art+':'+t.id+'"><td style="width:38%"><b>'+esc(t.de)+'</b><br><small class="leise">'+t.id+' · '+t.wer+'</small></td><td>'+t.farben.map(function(c){return'<i style="display:inline-block;width:16px;height:16px;margin-right:2px;border:1px solid var(--rand);background:'+esc(c)+'"></i>'}).join('')+' '+esc(t.zeichnen)+'</td></tr>'}).join('')+'</table>'}).join('')}
  function pruefer(){function li(L,k){return'<ul>'+L.map(function(x){return'<li class="'+k+'">'+esc(x)+'</li>'}).join('')+'</ul>'}
   return'<p>'+E.zahlen.berufe+' Berufe · '+E.zahlen.staende+' Stände · '+E.zahlen.bauteile+' Bauteile</p>'+luecken()+(E.fehler.length?'<h3 class="witz">Fehler ('+E.fehler.length+')</h3>'+li(E.fehler,'witz'):'<p class="gut">Keine Fehler.</p>')+
    '<h3>Hinweise ('+E.hinweise.length+')</h3>'+li(E.hinweise,'leise')}
  var AN={berufe:['Berufe',berufe],staende:['Stände',staende],bauteile:['Bauteile',bauteile],pruefer:['Prüfer',pruefer]};
  function zeichne(){var schlecht=E.fehler.length+E.luecken.length;
   el.innerHTML='<p>Was Leute auf ihrem Profilbild tragen, halten und nicht mehr abgewaschen bekommen. Nur Daten, gemalt wird ab PB1. Alle Anteile sind Vorschläge.</p><div class="wZeile">'+Object.keys(AN).map(function(k){
     return'<button class="knopf klein'+(k===ansicht?' an':'')+'" data-ansicht="'+k+'">'+AN[k][0]+(k==='pruefer'&&schlecht?' ('+schlecht+')':'')+'</button>'}).join('')+'</div><div id="pInhalt">'+AN[ansicht][1]()+'</div>';
   [].forEach.call(el.querySelectorAll('[data-ansicht]'),function(b){b.onclick=function(){ansicht=b.dataset.ansicht;zeichne()}});
   var s=el.querySelector('#pPaket');if(s)s.onchange=function(){paket=s.value;zeichne()}}
  zeichne()}).catch(function(e){el.innerHTML='<p class="witz">Katalog nicht lesbar: '+String(e.message).replace(/</g,'&lt;')+'</p>'})});
})(typeof self!=='undefined'?self:this);
