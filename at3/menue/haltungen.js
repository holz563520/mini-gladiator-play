// WAS DIE DATEI TUT: Master-Editor → Grafik → „Haltungen“ (BW1, BEWEGUNG_FAHRPLAN.md, Thomas 07.12.2026). Zeigt je Stand (und für einen Kandidaten vom Sklavenmarkt) alle vier Haltungen
// normal, aufrecht, gebeugt, trottelig mit Gehen, Stehen und den neuen Posen Umschauen und Ausruhen, daneben die Figur wie vorher, auf der Karte 1×, 2× und 4×; dazu die Verteilung der 60 Besuchertypen
// und die Messung von Speicher und Zeichenzeit (vorher gegen nachher). Gezeichnet im Kampfkern (figurbild.js karte und nahKarte), ohne gang.js. Ein Takt für alle Figuren, endet mit der Seite.
var AT3_HALTUNGEN=(function(){
'use strict';
var S=window.AT3_64,KA=window.AT3Kampf,V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'',E={stufe:2,typ:0,seed:563520},lauf=0;
var NAMEN=['Normal','Aufrecht','Gebeugt','Trottelig'],ZEILEN=[['Bauer',[0,1,2,3,4]],['Bauerntölpel',[5,6,7]],['Tagelöhner',[8,9]],['Handwerker',[10,11,12]],['Händler',[13,14]],['Bürger',[15,16]],['Edelmann',[17,18,19]]];
var SPRUCH=['Steht herum wie immer.','Trägt die Nase so hoch, dass es hineinregnet.','Der Friedhof hat schon nach ihm gefragt.','Mund offen, Kopf zu.'];
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')},kb=function(b){return (b/1024).toFixed(1).replace('.',',')+' KB'},pz=function(a,b){return (b>=a?'+':'')+((b/a-1)*100).toFixed(1).replace('.',',')+' %'};
function holen(st,w){w=Object.assign({bseed:E.seed,palette:S.PALETTE,stufe:st},w);return st===1?KA.kfiguren(w,'',V):KA.knah(w,'',V)}
function bild(b){var P=S.PALETTEN[S.PALETTE].farben.map(S.farbe),c=document.createElement('canvas');c.width=b.w;c.height=b.h;var x=c.getContext('2d'),im=x.createImageData(b.w,b.h);
 for(var i=0;i<b.p64.length;i++){var n=b.p64[i];if(n===255)continue;var f=P[n],o=i*4;im.data[o]=f[0];im.data[o+1]=f[1];im.data[o+2]=f[2];im.data[o+3]=255}x.putImageData(im,0,0);return c}
function pose(r,id){return r.posen.filter(function(p){return p.id===id})[0]||null}
// Eine Zelle: Gehen (läuft), Stehen, Kopf links, Kopf rechts, Ausruhen; obere Zeile nach rechts, untere nach links
function malen(z,t){var r=z.r,g=z.cv.getContext('2d'),B=[],p=pose(r,'gehen'),Z=z.z;B.push(p.ab+Math.floor(t/110)%p.n);B.push(pose(r,'stehen').ab);var u=pose(r,'umschauen'),a=pose(r,'ausruhen');if(u)B.push(u.ab,u.ab+1);if(a)B.push(a.ab);
 g.imageSmoothingEnabled=false;g.fillStyle='#8a9a5a';g.fillRect(0,0,z.cv.width,z.cv.height);for(var d=0;d<2;d++)for(var i=0;i<B.length;i++)g.drawImage(z.c,B[i]*r.fw,d*r.fh,r.fw,r.fh,i*r.fw*Z,d*r.fh*Z,r.fw*Z,r.fh*Z)}
function takt(nr){var letzt=-1;(function f(t){if(nr!==lauf||!E.el||!document.body.contains(E.el))return;var k=Math.floor(t/110);if(k!==letzt){letzt=k;(E.zellen||[]).forEach(function(z){malen(z,t)})}requestAnimationFrame(f)})(performance.now())}
function zelle(ziel,r,titel,an,hinweis){var b=r.blaetter[0],Z=E.stufe===1?3:E.stufe===2?1.5:1,n=pose(r,'umschauen')?5:2,d=document.createElement('div'),cv=document.createElement('canvas');d.className='hzZelle'+(an?' an':'');d.title=hinweis||'';
 d.innerHTML='<div>'+titel+(an?' <small>· so im Spiel</small>':'')+'</div>';cv.width=Math.round(n*r.fw*Z);cv.height=Math.round(2*r.fh*Z);d.appendChild(cv);ziel.appendChild(d);var z={cv:cv,c:bild(b),r:r,z:Z};E.zellen.push(z);malen(z,0)}
// Zeilen nacheinander holen; wird inzwischen umgestellt, bricht der alte Lauf ab
function zeigen(){var nr=++lauf,z=E.el.querySelector('#hzZeilen');z.innerHTML='';E.zellen=[];E.fertig=false;takt(nr);
 var L=ZEILEN.map(function(q){return{name:q[0],w:{btypen:[(q[1][E.typ%q[1].length]+20*Math.floor(E.typ/q[1].length))%60],ohneArbeit:true}}});if(E.glad)L.push({name:'Sklavenmarkt: '+E.glad.name,w:{gs:[{pid:0,g:E.glad}]}});
 return L.reduce(function(k,q){return k.then(function(){if(nr!==lauf)return;var A=[holen(E.stufe,Object.assign({},q.w,{bw1:0})),holen(E.stufe,q.w)];for(var h=0;h<4;h++)A.push(holen(E.stufe,Object.assign({},q.w,{haltung:h})));
  return Promise.all(A).then(function(R){if(nr!==lauf)return;var el=document.createElement('div'),eig=R[1].blaetter[0].haltung;el.innerHTML='<h4>'+esc(q.name)+'</h4><div class="hzReihe"></div>';z.appendChild(el);var rz=el.lastChild;
   zelle(rz,R[0],'Vorher');for(var h=0;h<4;h++)zelle(rz,R[2+h],NAMEN[h],h===eig,SPRUCH[h])})})},Promise.resolve()).then(function(){if(nr===lauf)E.fertig=true})}
// Verteilung: alle 60 Besuchertypen mit ihrer Haltung im Spiel
function verteilung(){var z=E.el.querySelector('#hzVert'),T=[];for(var i=0;i<60;i++)T.push(i);return holen(1,{btypen:T,ohneArbeit:true}).then(function(R){var h='<table class="tab"><tr><th>Stand</th>'+NAMEN.map(function(n){return'<th>'+n+'</th>'}).join('')+'</tr>',G=[0,0,0,0];
  ZEILEN.forEach(function(q){var n=[0,0,0,0];R.blaetter.forEach(function(b){if(q[1].indexOf(b.pid%20)>=0){n[b.haltung]++;G[b.haltung]++}});h+='<tr><td>'+q[0]+'</td>'+n.map(function(k){return'<td>'+(k||'–')+'</td>'}).join('')+'</tr>'});
  E.vert=G;z.innerHTML=h+'<tr><th>Alle 60</th>'+G.map(function(k){return'<th>'+k+'</th>'}).join('')+'</tr></table>'})}
// Messung: gleiche Aufträge vorher (bw1:0) und nachher; Speicher = Bildpunkte × 4 (Leinwand im Hauptkern), Zeit im Kampfkern je Figur
function messen(){var z=E.el.querySelector('#hzMess'),T=[0,5,10,17,24,39],AUF=[];z.innerHTML='<p class="leise">Die Waage wird geeicht …</p>';
 [1,2,4].forEach(function(s){AUF.push({n:'Besucher '+s+'×',s:s,w:{btypen:T,ohneArbeit:true,vh:s===1}});if(E.glad)AUF.push({n:'Person '+s+'×',s:s,w:{gs:[{pid:0,g:E.glad}]}})});E.mess=[];
 return AUF.reduce(function(k,a){return k.then(function(){return holen(a.s,Object.assign({},a.w,{bw1:0}))}).then(function(A){return holen(a.s,a.w).then(function(N){var f=function(R){var b=0,m=0;R.blaetter.forEach(function(q){b+=q.p64.length*4+(q.vh?q.vh.p64.length*4:0);m+=q.ms});return{b:b/R.blaetter.length,ms:m/R.blaetter.length}};
   E.mess.push({n:a.n,alt:f(A),neu:f(N)})})})},Promise.resolve()).then(function(){
  // Volle Lager wie im Spiel: 60 Besuchertypen 1×, 30 auf 2×, 12 auf 4×; Personen 40 auf 1×, 40 auf 2×, 16 auf 4× (je mit Durchscheinbild = doppelt)
  var M={'Besucher 1×':60,'Besucher 2×':30,'Besucher 4×':12,'Person 1×':80,'Person 2×':80,'Person 4×':32},a=0,b=0;E.mess.forEach(function(q){a+=q.alt.b*M[q.n];b+=q.neu.b*M[q.n]});E.summe={alt:a,neu:b};
  z.innerHTML='<table class="tab"><tr><th>Blatt</th><th>vorher</th><th>nachher</th><th>Speicher</th><th>Kern vorher</th><th>Kern nachher</th></tr>'+E.mess.map(function(q){return'<tr><td>'+q.n+'</td><td>'+kb(q.alt.b)+'</td><td>'+kb(q.neu.b)+'</td><td>'+pz(q.alt.b,q.neu.b)+'</td><td>'+q.alt.ms.toFixed(1)+' ms</td><td>'+q.neu.ms.toFixed(1)+' ms</td></tr>'}).join('')+
   '<tr><th>Volle Lager im Spiel</th><th>'+kb(a)+'</th><th>'+kb(b)+'</th><th>'+pz(a,b)+'</th><th></th><th></th></tr></table><p class="leise">Ziel: höchstens +25 %. Die Zeichenzeit fällt im Kampfkern an, einmal je Blatt; der Hauptkern kopiert wie bisher ein Bild je Figur.</p>'})}
function aufbauen(el){E.el=el;el.innerHTML='<style>.hzReihe{display:flex;flex-wrap:wrap;gap:6px}.hzZelle{border:2px solid #a08a5a;padding:2px 4px;font-size:12px;max-width:100%;box-sizing:border-box}.hzZelle.an{border-color:#7a2b1a}.hzZelle canvas{display:block;max-width:100%;image-rendering:pixelated}</style>'+
  '<p>Wie einer steht, so fällt er auch. Adlige tragen den Kopf hoch, solange er noch dran ist; Alte schauen schon mal nach, wo sie bald liegen; einfache Leute lassen hängen, was hängen kann.</p>'+
  '<p>Ansicht: <select id="hzStufe"><option value="1">Karte 1×</option><option value="2">Nah 2×</option><option value="4">Nah 4×</option></select> <button class="knopf klein" id="hzTyp">Andere Leute</button></p>'+
  '<p class="leise">Je Kasten: Gehen, Stehen, Kopf links, Kopf rechts (aus Sicht der Figur), Ausruhen; oben nach rechts, unten nach links. Roter Rahmen: diese Haltung trägt die Figur im Spiel.</p><div id="hzZeilen"></div>'+
  '<h4>Wer wie steht (60 Besuchertypen)</h4><div id="hzVert"><p class="leise">Wird gezählt …</p></div><h4>Speicher und Zeichenzeit</h4><p><button class="knopf klein" id="hzMessen">Messen (vorher gegen nachher)</button></p><div id="hzMess"></div>'+
  '<p class="witz">Einer von zwölf Edelleuten ist auch bloß ein Trottel. Er trägt es nur in Purpur.</p>';
 var st=el.querySelector('#hzStufe');st.value=String(E.stufe);st.onchange=function(){E.stufe=+st.value;zeigen().catch(fehler)};el.querySelector('#hzTyp').onclick=function(){E.typ++;zeigen().catch(fehler)};el.querySelector('#hzMessen').onclick=function(){messen().catch(fehler)};
 return KA.wuerfle({seed:E.seed,n:1},'',V).then(function(r){var L=r&&(r.lot||r.kandidaten||r);E.glad=L&&L[0]&&(L[0].g||L[0])||null},function(){E.glad=null}).then(zeigen).then(verteilung).catch(fehler)}
function fehler(e){var z=E.el.querySelector('#hzVert');z.innerHTML='<p class="witz">Haltung verloren: '+esc(e.message)+'</p>';E.fehler=e.message}
return {aufbauen:aufbauen,E:E,messen:messen};
})();
