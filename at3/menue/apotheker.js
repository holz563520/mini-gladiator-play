// WAS DIE DATEI TUT: „Apotheker“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N15f; erst beim Antippen geladen, mit baumeister.js, apotheker.js, daten/apotheker.json und
// sprache/apotheker-en.json). Wie der Baumeister-Reiter (N12f2a): Name, Titel, Beschreibung, Datenprüfer, echte Gladiatorfigur als Kartenblatt und Nahblatt (Kampfkern),
// Vorstellung, „Spruch ziehen“ je Anlass. Dazu der Spracheditor: jede englische Zeile (Namen, Vorstellung, Sprüche je Anlass) im Textfeld ändern, Zeilen dazu oder weg,
// Prüfer läuft beim Tippen, „Als Datei speichern“ lädt apotheker-en.json herunter (unverändert Zeichen für Zeichen gleich). Bedienung deutsch, Spieltexte englisch (Regel 10).
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
var BEISPIEL={recipe:"Widow's Calm",drug:'Opium',carrier:'honey',town:'Lower Mudwick',gold:42,n:7};
function blattBild(S,r,b,mal){var c=document.createElement('canvas');c.width=b.w;c.height=b.h;var x=c.getContext('2d'),im=x.createImageData(b.w,b.h),rgb=S.PALETTEN[r.palette].farben.map(S.farbe),farben={};
 for(var i=0;i<b.p64.length;i++){var n=b.p64[i];if(n===255)continue;farben[n]=1;var q=rgb[n],o=i*4;im.data[o]=q[0];im.data[o+1]=q[1];im.data[o+2]=q[2];im.data[o+3]=255}
 x.putImageData(im,0,0);c.className='pixel';c.style.width=(b.w*mal)+'px';c.style.height=(b.h*mal)+'px';c.style.background='#e2cc9a';c.dataset.farben=Object.keys(farben).length;return c}
// Text wie gespeichert: zwei Leerzeichen Einzug je Ebene, wie die Datei im Repo
function alsText(o){return JSON.stringify(o,null,1)+'\n'}
window.AT3_APOTHEKER_MENUE={alsText:alsText,aufbauen:function(el){
 return Promise.all([AT3ED.lade('welt','baumeister.js'),AT3ED.lade('welt','daten/apotheker.json'),AT3ED.lade('welt','sprache/apotheker-en.json')]).then(function(x){return AT3ED.lade('welt','apotheker.js').then(function(){return x})}).then(function(x){
  var A=window.AT3APOTHEKER_FIGUR,D=x[1],T=JSON.parse(JSON.stringify(x[2])),ORIG=alsText(x[2]),z=A.neu(Date.now()>>>0),Fi=D.figur;
  function pruefHtml(){var P=A.datenPruefen(D,T);return '<span class="'+(P.fehler.length?'witz':'leise')+'">Datenprüfer: '+P.fehler.length+' Fehler, '+P.hinweise.length+' Hinweise, '+P.sprueche+' Sprüche'+(P.fehler.length?'':' – sauber etikettiert. Ausnahmsweise.')+'</span>'+
   (P.fehler.length||P.hinweise.length?'<ul>'+P.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+P.hinweise.map(function(f){return'<li class="leise">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')}
  var anl=Object.keys(D.anlaesse);
  var h='<h3>'+esc(A.name(D,T))+' <span class="leise">· '+esc(A.titel(D,T))+'</span></h3>'+
   '<p class="leise">Apotheker der Bude im Park (E34). Stellt sich und die Rezepturen vor, kommentiert Brauen, Banne, Verkauf, Theke und Proben; steht neben der Bude. Name, Sprüche, Farben und Stimmwerte sind Vorschläge (Regel 11). Alternativen: '+
   Fi.alternativen.map(function(k){return esc(A.text(T,k))}).join(', ')+'.</p><p>'+esc(A.text(T,Fi.beschreibung))+'</p><div id="apkPruef">'+pruefHtml()+'</div>'+
   '<h3>Figur</h3><p class="leise">Echte 1.0-Gladiatorfigur (Regel 22), '+Fi.groesse+' cm, '+Fi.gewicht+' kg, '+Fi.alter+' Jahre. Kartenblatt AT3-64 aus dem Kampfkern, dazu Nahblatt.</p>'+
   '<div id="apkFigur" class="wZeile"><span class="leise">Der Kampfkern zeichnet ihn … er hält die Luft an, damit man die Flecken nicht sieht.</span></div>'+
   '<h3>Vorstellung</h3><p><button class="knopf klein" id="apkIntro">Vorstellung abspielen</button> <button class="knopf klein" id="apkIntroAlle">Alle Zeilen</button></p><div id="apkIntroText"></div>'+
   '<h3>Spruch ziehen</h3><div class="wZeile"><select id="apkAnlass">'+anl.map(function(a){return'<option value="'+a+'">'+a+' – '+esc(D.anlaesse[a].text)+'</option>'}).join('')+'</select>'+
   '<button class="knopf klein" id="apkZieh">Ziehen</button></div><p id="apkZSpruch" class="leise">Werte für Platzhalter: recipe = Widow\'s Calm, drug = Opium, carrier = honey, town = Lower Mudwick, gold = 42, n = 7.</p>'+
   '<h3>Spracheditor</h3><p class="leise">Jede Zeile ist ein englischer Text. Leere Zeile = Spruch weg, neue Zeile = Spruch dazu. Platzhalter: '+esc(D.platzhalter.join(' '))+'. Prüfer läuft beim Tippen.</p>'+
   '<div id="apkSprache">'+Object.keys(T.texte).map(function(k){return'<p><label><b>'+esc(k)+'</b><br><input data-text="'+esc(k)+'" value="'+esc(T.texte[k])+'" style="width:100%"></label></p>'}).join('')+
   anl.map(function(a){return D.anlaesse[a].stimmen.map(function(s){var k=a+'.'+s,L=(T.sprueche||{})[k]||[];return'<p><label><b>'+esc(a)+'</b> <span class="leise">'+esc(D.anlaesse[a].text)+'</span><br><textarea data-sprueche="'+esc(k)+'" rows="'+Math.max(2,L.length+1)+'" style="width:100%">'+esc(L.join('\n'))+'</textarea></label></p>'}).join('')}).join('')+
   '</div><p><button class="knopf" id="apkSpeichern">Als Datei speichern</button> <span class="leise" id="apkGeaendert">unverändert</span></p>';
  el.innerHTML=h;var q=function(s){return el.querySelector(s)};
  function geaendert(){q('#apkPruef').innerHTML=pruefHtml();q('#apkGeaendert').textContent=alsText(T)===ORIG?'unverändert':'geändert – erst nach dem Speichern und Einchecken im Spiel'}
  el.querySelectorAll('[data-text]').forEach(function(i){i.oninput=function(){T.texte[i.dataset.text]=i.value;geaendert()}});
  el.querySelectorAll('[data-sprueche]').forEach(function(t){t.oninput=function(){T.sprueche[t.dataset.sprueche]=t.value.split('\n').map(function(s){return s.trim()}).filter(Boolean);geaendert()}});
  q('#apkSpeichern').onclick=function(){var bl=new Blob([alsText(T)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='apotheker-en.json';document.body.appendChild(a);a.click();a.remove()};
  q('#apkZieh').onclick=function(){var t0=performance.now(),r=A.spruch(z,D,T,q('#apkAnlass').value,BEISPIEL),ms=performance.now()-t0;
   q('#apkZSpruch').innerHTML=r?'<b>'+esc(r.wer)+':</b> „'+esc(r.text)+'“ <span class="leise">(Nr. '+(r.nr+1)+', '+ms.toFixed(2).replace('.',',')+' ms)</span>':'<span class="witz">Er schweigt. Verdächtig.</span>'};
  var lauf=null;
  function intro(alle){clearTimeout(lauf);var L=A.vorstellung(z,D,T,true),i=0,box=q('#apkIntroText');box.innerHTML='';
   (function weiter(){if(i>=L.length)return;var v=L[i++],p=document.createElement('p');p.className=v.wer==='narrator'?'leise':'';p.innerHTML='<b>'+esc(v.label)+':</b> '+esc(v.text);box.appendChild(p);
    if(alle)weiter();else lauf=setTimeout(weiter,D.vorstellung_ms||1800)})()}
  q('#apkIntro').onclick=function(){intro(false)};q('#apkIntroAlle').onclick=function(){intro(true)};
  var g=A.gladiator(D,T),fig=q('#apkFigur');
  Promise.all([AT3ED.lade('welt','at3-64.js'),AT3ED.lade('welt','kampfanschluss.js')]).then(function(){var S=window.AT3_64,KA=window.AT3Kampf,t0=performance.now();
   return Promise.all([KA.kfiguren({gs:[{pid:0,g:g}],palette:S.PALETTE},'',V),KA.knah({gs:[{pid:0,g:g}],palette:S.PALETTE},'',V)]).then(function(r){var ms=performance.now()-t0;fig.innerHTML='';
    var k=r[0].blaetter[0],n=r[1].blaetter&&r[1].blaetter[0],a=blattBild(S,r[0],k,3);a.id='apkKarte';fig.appendChild(a);
    if(n){var b=blattBild(S,r[1],n,1);b.id='apkNah';fig.appendChild(b)}
    var info=document.createElement('p');info.className='leise';info.id='apkFigurInfo';
    info.textContent='Kartenblatt '+k.w+' × '+k.h+', '+a.dataset.farben+' Farben'+(n?', Nahblatt '+n.w+' × '+n.h:'')+' · Kampfkern '+Math.round(ms)+' ms (einmal, danach fertig)';fig.appendChild(info)})})
   .catch(function(e){fig.innerHTML='<p class="witz">Figur verlegt: '+esc(e.message)+'</p>'});
 })}};
})();
