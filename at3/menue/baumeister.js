// WAS DIE DATEI TUT: „Baumeister-Erfinder“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12f2a; erst beim Antippen geladen, zusammen mit baumeister.js,
// daten/baumeister.json und sprache/baumeister-en.json). Zeigt Name, Titel, Beschreibung, Datenprüfer, die echte Gladiatorfigur als Kartenblatt (AT3-64, im
// Kampfkern gezeichnet wie die Arbeiter: figurbild.js karte und nahKarte), die Vorstellung Zeile für Zeile, „Spruch ziehen“ je Anlass und alle Sprüche je Stimme.
// Bedienung deutsch, Spieltexte englisch (Regel 10). Kerne: Hauptkern nur beim Antippen (Sprüche unter 0,1 ms), Figur im Kampfkern.
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
var ST_DE={builder:'Baumeister',inventor:'Erfinder',narrator:'Erzähler'};
function blattBild(S,r,b,mal){var c=document.createElement('canvas');c.width=b.w;c.height=b.h;var x=c.getContext('2d'),im=x.createImageData(b.w,b.h),
  rgb=S.PALETTEN[r.palette].farben.map(S.farbe),farben={};
 for(var i=0;i<b.p64.length;i++){var n=b.p64[i];if(n===255)continue;farben[n]=1;var q=rgb[n],o=i*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}
 x.putImageData(im,0,0);c.className='pixel';c.style.width=(b.w*mal)+'px';c.style.height=(b.h*mal)+'px';c.style.background='#e2cc9a';c.dataset.farben=Object.keys(farben).length;return c}
window.AT3_BAUMEISTER_MENUE={aufbauen:function(el){
 return Promise.all([AT3ED.lade('welt','baumeister.js'),AT3ED.lade('welt','daten/baumeister.json'),AT3ED.lade('welt','sprache/baumeister-en.json')]).then(function(x){
  var B=window.AT3BAUMEISTER,D=x[1],T=x[2],P=B.datenPruefen(D,T),z=B.neu(Date.now()>>>0),F=D.figur;
  var h='<h3>'+esc(B.name(D,T))+' <span class="leise">· '+esc(B.titel(D,T))+'</span></h3>'+
   '<p class="leise">Baumeister und Erfinder in einer Person (E35). Als Baumeister lästert er über „the Inventor“, als Erfinder über „the Builder“. Name, Sprüche, Farben und Stimmwerte sind Vorschläge (Regel 11). '+
   'Alternativen: '+F.alternativen.map(function(k){return esc(B.text(T,k))}).join(', ')+'.</p>'+
   '<p>'+esc(B.text(T,F.beschreibung))+'</p>'+
   '<p class="'+(P.fehler.length?'witz':'leise')+'" id="bmPruef">Datenprüfer: '+P.fehler.length+' Fehler, '+P.hinweise.length+' Hinweise, '+P.sprueche+' Sprüche'+(P.fehler.length?'':' – er hat nichts zu meckern. Beunruhigend.')+'</p>'+
   (P.fehler.length||P.hinweise.length?'<ul>'+P.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+P.hinweise.map(function(f){return'<li class="leise">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')+
   '<h3>Figur</h3><p class="leise">Echte 1.0-Gladiatorfigur (Regel 22), '+F.groesse+' cm, '+F.gewicht+' kg, '+F.alter+' Jahre. Kartenblatt AT3-64 aus dem Kampfkern: Gehen 8, Stehen 1, Arbeiten 4, je rechts und links; dazu Nahblatt 2×.</p>'+
   '<div id="bmFigur" class="wZeile"><span class="leise">Der Kampfkern zeichnet ihn … er besteht auf seiner guten Seite.</span></div>'+
   '<h3>Vorstellung</h3><p><button class="knopf klein" id="bmIntro">Vorstellung abspielen</button> <button class="knopf klein" id="bmIntroAlle">Alle Zeilen</button></p><div id="bmIntroText"></div>'+
   '<h3>Spruch ziehen</h3><div class="wZeile"><select id="bmAnlass">'+Object.keys(D.anlaesse).map(function(a){return'<option value="'+a+'">'+a+' – '+esc(D.anlaesse[a].text)+'</option>'}).join('')+'</select>'+
   '<button class="knopf klein" id="bmZieh">Ziehen</button></div><p id="bmSpruch" class="leise">Werte für Platzhalter: building = Pottage Stall, cost = 120 gold, invention = Queue Crier.</p>'+
   '<h3>Alle Sprüche</h3>'+Object.keys(D.anlaesse).map(function(a){return'<p><b>'+esc(a)+'</b> <span class="leise">'+esc(D.anlaesse[a].text)+'</span></p><ul>'+D.anlaesse[a].stimmen.map(function(s){
    return((T.sprueche||{})[a+'.'+s]||[]).map(function(t){return'<li><span class="leise">'+ST_DE[s]+':</span> '+esc(t)+'</li>'}).join('')}).join('')+'</ul>'}).join('');
  el.innerHTML=h;
  var q=function(s){return el.querySelector(s)};
  q('#bmZieh').onclick=function(){var t0=performance.now(),r=B.spruch(z,D,T,q('#bmAnlass').value,{building:'Pottage Stall',cost:'120 gold',invention:'Queue Crier'}),ms=performance.now()-t0;
   q('#bmSpruch').innerHTML=r?'<b>'+esc(r.wer)+':</b> „'+esc(r.text)+'“ <span class="leise">('+ST_DE[r.stimme]+', Nr. '+(r.nr+1)+', '+ms.toFixed(2).replace('.',',')+' ms)</span>':'<span class="witz">Er schweigt. Das ist neu.</span>'};
  var lauf=null;
  function intro(alle){clearTimeout(lauf);var L=B.vorstellung(z,D,T,true),i=0,box=q('#bmIntroText');box.innerHTML='';
   (function weiter(){if(i>=L.length)return;var v=L[i++],p=document.createElement('p');p.className=v.wer==='narrator'?'leise':'';p.innerHTML='<b>'+esc(v.label)+':</b> '+esc(v.text);box.appendChild(p);
    if(alle)weiter();else lauf=setTimeout(weiter,1800)})()}
  q('#bmIntro').onclick=function(){intro(false)};q('#bmIntroAlle').onclick=function(){intro(true)};
  // Figur im Kampfkern (wie Arbeiter und Besucher): Kartenblatt und Nahblatt
  var g=B.gladiator(D,T),fig=q('#bmFigur');
  Promise.all([AT3ED.lade('welt','at3-64.js'),AT3ED.lade('welt','kampfanschluss.js')]).then(function(){var S=window.AT3_64,KA=window.AT3Kampf,t0=performance.now();
   return Promise.all([KA.kfiguren({gs:[{pid:0,g:g}],palette:S.PALETTE},'',V),KA.knah({gs:[{pid:0,g:g}],palette:S.PALETTE},'',V)]).then(function(r){var ms=performance.now()-t0;fig.innerHTML='';
    var k=r[0].blaetter[0],n=r[1].blaetter&&r[1].blaetter[0],a=blattBild(S,r[0],k,3);a.id='bmKarte';fig.appendChild(a);
    if(n){var b=blattBild(S,r[1],n,1);b.id='bmNah';fig.appendChild(b)}
    var info=document.createElement('p');info.className='leise';info.id='bmFigurInfo';
    info.textContent='Kartenblatt '+k.w+' × '+k.h+', '+a.dataset.farben+' Farben'+(n?', Nahblatt '+n.w+' × '+n.h:'')+' · Kampfkern '+Math.round(ms)+' ms (einmal, danach fertig)';fig.appendChild(info)})})
   .catch(function(e){fig.innerHTML='<p class="witz">Figur verlegt: '+esc(e.message)+'</p>'});
 })}};
})();
