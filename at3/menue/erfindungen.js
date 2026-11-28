// WAS DIE DATEI TUT: „Erfindungen“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12f3; wird erst beim Antippen geladen, zusammen mit erfindungen.js,
// daten/gebaeude.json und daten/erfindungen.json). Zeigt, was der Baumeister-Erfinder nach und nach freischaltet: je Stufe der Bauhütte die Erfindungen in
// Reihenfolge mit Art, Gebäude aus dem Katalog, Voraussetzung (Parkstufe, Bauhütte, Ruhm, vorher nötig), Probelauf (Tage, Kosten, Satz) und Wirkung.
// Zahlen direkt änderbar, der Prüfer läuft bei jeder Änderung neu. Probe: Parkstufe, Bauhütte und Ruhm wählen → was jetzt erforschbar ist und was danach
// erreichbar wäre. Neue Ideen nur als Vorschlag (Regel 11). „Als Datei speichern“ gibt erfindungen.json fürs Repository aus, nichts bleibt im Browser.
// Bedienung deutsch, Spieltexte englisch (Regel 10). Kerne: Hauptkern, nur beim Antippen (Prüfen unter 1 ms bei 33 Einträgen).
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
window.AT3_ERFINDUNGEN={aufbauen:function(el){
 return Promise.all([AT3ED.lade('welt','erfindungen.js'),AT3ED.lade('welt','daten/gebaeude.json'),AT3ED.lade('welt','daten/erfindungen.json')]).then(function(x){
  var X=window.AT3ERFINDUNGEN,KAT=x[1],ORG=x[2],E=JSON.parse(JSON.stringify(ORG)),geaendert=false,probe={parkstufe:1,bauhuette:1,ruhm:0};
  var G={};KAT.gebaeude.forEach(function(g){G[g.id]=g});
  function erf(id){return E.erfindungen.filter(function(e){return e.id===id})[0]}
  function nm(id){var e=erf(id);return e?e.name:id}
  function zahl(id,feld,w,min,max){return '<input type="number" inputmode="numeric" min="'+min+'" max="'+max+'" value="'+w+'" data-e="'+esc(id)+'" data-f="'+feld+'" style="width:3.6em">'}
  function zeichne(){
   var t=performance.now(),P=X.pruefen(E,KAT),ms=performance.now()-t,R=X.reihenfolge(E).ids,A=E.arten;
   var h='<h3>Erfindungen des Baumeister-Erfinders</h3><p class="leise">Nur Gebäude, Buden und Ausbaustufen aus dem Katalog. Betriebsgebäude kommen über den Bedarf. '+
    'Nach dem Probelauf liegt die Erfindung als Bauvorschlag am Plantisch (Anschluss mit N12f2c). Alle Zahlen sind Vorschläge (Regel 11).</p>'+
    '<p id="eriPruefer" class="'+(P.fehler.length?'witz':'leise')+'">Prüfer: '+P.fehler.length+' Fehler, '+P.hinweise.length+' Hinweise · '+P.zahlen.erfindungen+' Erfindungen ('+
     P.zahlen.attraktion+' Attraktionen, '+P.zahlen.bude+' Buden, '+P.zahlen.verbesserung+' Verbesserungen) · geprüft in '+ms.toFixed(2).replace('.',',')+' ms'+
     (P.fehler.length?'':' – kein Freiwilliger wurde bei dieser Prüfung verletzt.')+'</p>'+
    (P.fehler.length||P.hinweise.length?'<ul>'+P.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+
     P.hinweise.map(function(f){return'<li class="leise">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')+
    '<p class="leise">Von Anfang an da: '+E.grundbestand.map(function(id){return esc(G[id]?G[id].name:id)}).join(', ')+'.</p>';
   E.bauhuette.forEach(function(b){
    var Z=R.map(erf).filter(function(e){return e&&e.voraussetzung.bauhuette===b.stufe});
    h+='<h3>Bauhütte '+b.stufe+': '+esc(b.name)+' <span class="leise">('+Z.length+', Parkstufen '+b.parkstufen.join(', ')+')</span></h3>'+
     '<div class="eriTafel">'+Z.map(function(e){var v=e.voraussetzung,p=e.probelauf,g=G[e.gebaeude];
      return '<div data-id="'+esc(e.id)+'" style="border-top:2px solid var(--rand);padding:5px 0"><b>'+esc(e.name)+'</b> <small class="leise">'+esc(A[e.art]?A[e.art].de:e.art)+(g&&g.name===e.name?'':' · '+esc(g?g.name:e.gebaeude)+(e.stufe?' Stufe '+e.stufe:''))+
       (v.nach.length?' · nach '+v.nach.map(function(n){return esc(nm(n))}).join(', '):'')+'</small><br><i>'+esc(e.wirkung)+'</i>'+
       '<div class="wZeile" style="flex-wrap:wrap;gap:4px 10px;margin:3px 0">Park '+zahl(e.id,'parkstufe',v.parkstufe,1,4)+' Hütte '+zahl(e.id,'bauhuette',v.bauhuette,1,3)+' Ruhm '+zahl(e.id,'ruhm',v.ruhm,0,150)+
       ' Probe '+zahl(e.id,'tage',p.tage,1,60)+' Tage '+zahl(e.id,'kosten',p.kosten,0,100000)+' Gold</div><small><i>Trial: '+esc(p.satz)+'</i></small></div>'}).join('')+'</div>'});
   h+='<h3>Neue Ideen <span class="leise">(nur Vorschlag an Thomas, nicht freischaltbar)</span></h3><ul>'+(E.ideen||[]).map(function(i){
    return '<li><b>'+esc(i.name)+'</b> <span class="leise">('+esc(A[i.art]?A[i.art].de:i.art)+')</span> – '+esc(i.de)+'</li>'}).join('')+'</ul>';
   h+='<h3>Probe: was ist erforschbar?</h3><div class="wZeile">Parkstufe '+wahl('pPark',probe.parkstufe,[1,2,3,4])+' Bauhütte '+wahl('pHuette',probe.bauhuette,[1,2,3])+
    ' Ruhm <input type="number" id="pRuhm" min="0" max="150" value="'+probe.ruhm+'" style="width:4.2em"></div><div id="eriProbe">'+probeText()+'</div>';
   h+='<p><button class="knopf" id="eriSpeichern">Als Datei speichern<small>erfindungen.json fürs Repository'+(geaendert?' · geändert':'')+'</small></button> '+
    '<button class="knopf" id="eriZurueck">Zurücksetzen</button></p>';
   el.innerHTML=h;
   [].forEach.call(el.querySelectorAll('input[data-e]'),function(i){i.onchange=function(){var e=erf(i.dataset.e),f=i.dataset.f,w=Math.round(+i.value);if(!e||!isFinite(w))return;
    if(f==='tage'||f==='kosten')e.probelauf[f]=w;else e.voraussetzung[f]=w;geaendert=true;zeichne()}});
   function neuProbe(){probe={parkstufe:+el.querySelector('#pPark').value,bauhuette:+el.querySelector('#pHuette').value,ruhm:Math.max(0,Math.round(+el.querySelector('#pRuhm').value)||0)};
    el.querySelector('#eriProbe').innerHTML=probeText()}
   el.querySelector('#pPark').onchange=neuProbe;el.querySelector('#pHuette').onchange=neuProbe;el.querySelector('#pRuhm').onchange=neuProbe;
   el.querySelector('#eriSpeichern').onclick=speichern;
   el.querySelector('#eriZurueck').onclick=function(){E=JSON.parse(JSON.stringify(ORG));geaendert=false;zeichne()};
  }
  function wahl(id,w,L){return '<select id="'+id+'">'+L.map(function(s){return '<option value="'+s+'"'+(s===w?' selected':'')+'>'+s+'</option>'}).join('')+'</select>'}
  function probeText(){
   var jetzt=X.verfuegbar(E,{parkstufe:probe.parkstufe,bauhuette:probe.bauhuette,ruhm:probe.ruhm,fertig:[]}),alle=X.erreichbar(E,probe),
    naechste=X.verfuegbar(E,{parkstufe:probe.parkstufe,bauhuette:probe.bauhuette,ruhm:probe.ruhm,fertig:alle}).gesperrt.slice(0,3),
    GR={park:'höhere Parkstufe',bauhuette:'höhere Bauhütte',ruhm:'mehr Ruhm'};
   return '<p>Ohne fertige Erfindung sofort erforschbar: <b id="eriJetzt">'+jetzt.frei.length+'</b>'+(jetzt.frei.length?' ('+jetzt.frei.map(function(i){return esc(nm(i))}).join(', ')+')':'')+'.</p>'+
    '<p>Nacheinander erreichbar bei diesem Stand: <b id="eriAlle">'+alle.length+'</b> von '+E.erfindungen.length+'.</p>'+
    (naechste.length?'<p class="leise">Als Nächstes gesperrt: '+naechste.map(function(s){return esc(nm(s.id))+' ('+s.gruende.map(function(g){return GR[g]||'erst '+esc(nm(g.slice(5)))}).join(', ')+')'}).join(' · ')+'</p>':
     '<p class="leise">Nichts mehr gesperrt. Der Erfinder sucht schon neue Freiwillige.</p>')}
  function speichern(){var b=new Blob([X.alsText(E)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='erfindungen.json';
   document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},0)}
  zeichne();
 })}};
})();
