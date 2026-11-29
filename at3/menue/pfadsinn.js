// WAS DIE DATEI TUT: „Wegklassen und Path sense“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12c2a; erst beim Antippen geladen, zusammen mit pfadsinn.js
// und daten/wegklassen.json). Zeigt die vier Wegklassen mit Belag und Breite, die Anlegeregeln mit Schwere, das Kleinzeug am Weg, den Datenprüfer und eine
// Probefläche: Musterplan wählen (ein guter, zehn absichtlich schlechte), Felder antippen (kein Weg → Ring → Nebenweg → Schleife → Dienstweg), Ergebnis sofort
// mit Grund und Feld. Bedienung deutsch (Regel 10). Kerne: Hauptkern, nur beim Antippen (Prüfung eines 30 × 22-Plans unter 1 ms, Zeichnen nur bei Änderung).
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var NAME={gut:'Guter Plan',sackgasse:'Sackgasse',gegenstrom:'Ausgang gegen den Strom',latrine:'Latrine an der Garküche',bude_innen:'Bude innen im Ring',
 lieferung_quer:'Lieferwege quer durchs Volk',schleife_allein:'Schleife ohne Attraktion',ring_offen:'Ring offen',dienst_besucher:'Bude am Dienstweg',
 schmal:'Ring zu schmal',belag:'Schleife auf Kies'};
var ART={1:'Trampelpfad',2:'Kiesweg',3:'Pflaster',4:'Steinstraße',5:'Queue Path'};
var GFARBE={attraktion:'#6a2a1a',bude:'#a0502a',tuer:'#3a3a3a'};
window.AT3_PFADSINN={aufbauen:function(el){
 return Promise.all([AT3ED.lade('welt','pfadsinn.js'),AT3ED.lade('welt','daten/wegklassen.json')]).then(function(x){
  var PS=window.AT3PFAD,W=x[1],D=PS.datenPruefen(W),KL=[];Object.keys(W.klassen).forEach(function(k){KL[W.klassen[k].nr]=W.klassen[k]});
  var h='<h3>Wegklassen und „Path sense“</h3><p class="leise">Vier Klassen auf den vorhandenen Wegarten, keine neue Wegtechnik. Die Klasse sagt, wofür ein Weg da ist; '+
   'der Prüfer nennt, warum ein Plan nicht taugt. Zahlen sind Vorschläge (Regel 11).</p>'+
   '<p class="'+(D.fehler.length?'witz':'leise')+'">Datenprüfer: '+D.fehler.length+' Fehler'+(D.fehler.length?'':' – der Baumeister nickt, der Erfinder gähnt.')+'</p>'+
   (D.fehler.length?'<ul>'+D.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')+
   '<table class="tabelle"><tr><th>Klasse</th><th>Belag</th><th>Breite</th><th>Besucher</th><th>Karren</th></tr>'+
   KL.filter(Boolean).map(function(c){return'<tr><td><span style="display:inline-block;width:.9em;height:.9em;background:'+c.farbe+';border:1px solid var(--rand)"></span> '+esc(c.de)+
    '</td><td>'+c.wegarten.map(function(a){return(a===c.standard?'<b>':'')+ART[a]+(a===c.standard?'</b>':'')}).join(', ')+'</td><td>'+c.breite+'</td><td>'+(c.besucher?'ja':'nein')+
    '</td><td>'+(c.karren?'ja':'nein')+'</td></tr>'}).join('')+'</table>'+
   '<h3>Anlegeregeln</h3><table class="tabelle"><tr><th>Regel</th><th>Schwere</th></tr>'+
   Object.keys(W.regeln).map(function(g){return'<tr><td>'+esc(PS.text(g))+' <span class="leise">('+esc(g)+')</span></td><td>'+(W.regeln[g].schwere==='fehler'?'Fehler':'Hinweis')+'</td></tr>'}).join('')+
   '</table><p class="leise">Latrine–Garküche mindestens '+W.werte.latrineAbstand+' Felder, Schleife höchstens '+W.werte.schleifeAbstand+' Felder von ihrer Attraktion, '+
   'höchstens '+W.werte.kreuzungenMax+' Stellen, an denen Lieferwege das Volk berühren. Laufrichtung: '+(W.laufrichtung===1?'im Uhrzeigersinn':'gegen den Uhrzeigersinn')+'.</p>'+
   '<h3>Kleinzeug am Weg</h3><p class="leise">'+esc(W.kleinzeug.hinweis)+'</p><ul>'+
   Object.keys(W.kleinzeug).filter(function(k){return k!=='hinweis'}).map(function(k){var z=W.kleinzeug[k];return'<li>'+esc(z.de)+' <span class="leise">('+esc(z.en)+') an '+
    z.klassen.map(function(c){return esc(W.klassen[c].de)}).join(', ')+(z.abstand?', alle '+z.abstand+' Felder':'')+(z.an?', am '+(z.an==='abzweig'?'Abzweig':'Eingangshäuschen'):'')+'</span></li>'}).join('')+'</ul>'+
   '<h3>Probefläche</h3><div class="wZeile"><select id="psWahl">'+PS.BEISPIELE.map(function(n){return'<option value="'+n+'">'+esc(NAME[n]||n)+'</option>'}).join('')+'</select></div>'+
   '<p class="leise">Feld antippen: kein Weg → Ring → Nebenweg → Schleife → Dienstweg. Rot umrandet: Fehler, gelb: Hinweis. Eingang: weißer Punkt.</p>'+
   '<canvas id="psFlaeche" class="pixel" style="max-width:100%;touch-action:manipulation;border:3px solid var(--rand)"></canvas><div id="psErg"></div>';
  el.innerHTML=h;
  var cv=el.querySelector('#psFlaeche'),out=el.querySelector('#psErg'),wahl=el.querySelector('#psWahl'),P,S=12;
  function neu(){P=PS.beispiel(wahl.value,W);zeigen()}
  function zeigen(){var t0=performance.now(),E=PS.pruefen(P,W),ms=performance.now()-t0;
   cv.width=P.w*S;cv.height=P.h*S;var c=cv.getContext('2d'),i,x,y;c.fillStyle='#e2cc9a';c.fillRect(0,0,cv.width,cv.height);
   for(i=0;i<P.k.length;i++)if(P.k[i]){c.fillStyle=KL[P.k[i]].farbe;c.fillRect((i%P.w)*S,((i/P.w)|0)*S,S,S)}
   P.gebaeude.forEach(function(g){c.fillStyle=GFARBE[g.art]||'#000';c.fillRect(g.x*S+1,g.y*S+1,g.w*S-2,g.h*S-2);
    if(g.haus)[g.haus.ein,g.haus.aus].forEach(function(p,j){if(!p)return;c.fillStyle=j?'#7a1a1a':'#1a5a1a';c.fillRect(p[0]*S+2,p[1]*S+2,S-4,S-4)})});
   if(P.eingang){c.fillStyle='#fff';c.beginPath();c.arc(P.eingang[0]*S+S/2,P.eingang[1]*S+S/2,S/3,0,7);c.fill()}
   function mark(L,f){c.strokeStyle=f;c.lineWidth=2;L.forEach(function(e){if(e.x!=null)c.strokeRect(e.x*S+1,e.y*S+1,S-2,S-2)})}
   mark(E.hinweise,'#e8c030');mark(E.fehler,'#d02010');
   var erw=PS.ERWARTET[wahl.value];
   out.innerHTML='<p class="'+(E.ok?'leise':'witz')+'">'+(E.ok?'Taugt':'Taugt nicht')+'. '+E.fehler.length+' Fehler, '+E.hinweise.length+' Hinweise · '+ms.toFixed(2)+' ms · Ring '+
    E.zahlen.ring+' Felder, Schleifen '+E.zahlen.schleifen+', Sackgassen '+(E.zahlen.sackgassen||0)+', Kreuzungen '+(E.zahlen.kreuzungen||0)+
    (erw?' · erwartet: '+esc(PS.text(erw)):'')+'</p><ul>'+
    E.fehler.map(function(f){return'<li class="witz">'+esc(PS.text(f.grund))+(f.x!=null?' <span class="leise">('+f.x+', '+f.y+')</span>':'')+'</li>'}).join('')+
    E.hinweise.map(function(f){return'<li class="leise">'+esc(PS.text(f.grund))+(f.x!=null?' ('+f.x+', '+f.y+')':'')+'</li>'}).join('')+'</ul>'}
  wahl.onchange=neu;
  cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*P.w),y=Math.floor((e.clientY-r.top)/r.height*P.h);
   if(x<0||y<0||x>=P.w||y>=P.h)return;var i=y*P.w+x,c=((P.k[i]|0)+1)%5;P.k[i]=c;P.a[i]=c?KL[c].standard:0;zeigen()});
  neu()})}};
})();
