// WAS DIE DATEI TUT: „Parkgrundriss und Standortsuche“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12d; erst beim Antippen geladen, zusammen mit
// parkgrundriss.js, gebaeuderegeln.js, pfadsinn.js und den Datentafeln). Probegelände wählen (flach, hügelig mit Fels, eng am Fluss, bebaut mit geschützter
// Fläche, winzig, Schachtel) und ein Probepaket (klein, mittel, groß); die Suche läuft im Weltkern (Anfrage „parkgrundriss“, Hintergrundkern), das Ergebnis
// zeigt das ganze Paket auf dem Gelände: Ring, Buden, Attraktion mit Schleife und Häuschen, Dienstweg, Betriebsgebäude, Anschluss, freier Korridor.
// Bis zu drei Vorschläge zum Durchblättern („Find another location“), Punkte je Teil, Hinweise, bei Platzmangel Grund und Alternativen.
// Bedienung deutsch (Regel 10), Spieltexte englisch aus daten/parkgrundriss.json. Kerne: Suche im Weltkern, hier nur Zeichnen bei Änderung.
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var GEL={flach:'Flach',huegel:'Hügel mit Fels',eng:'Eng am Fluss',bebaut:'Bebaut, geschützte Fläche',winzig:'Winzig (nur Stichweg)',schachtel:'Schachtel (kein Platz)'};
var PAK={klein:'Klein (Kampfgrube, 3 Buden, Fackellager)',mittel:'Mittel (2 Attraktionen, 6 Buden, 2 Lager)',gross:'Groß (Arena, Tierschau, 10 Buden, 3 Betriebsgebäude)'};
var ART={loop:'voller Ring',postponed:'Ring, einige Buden verschoben',no_room_for_loop:'kein Ring möglich: kurzer Stichweg',no_space:'kein Platz'};
var TEIL={kosten:'Kosten',erde:'Erdarbeit',anschluss:'Anschluss',korridor:'Korridor frei',wiederverwendet:'vorhandene Wege',hinweise:'Hinweise',versorgung:'Versorgungslücke',
 seiten:'Seiten mit Attraktion',ohneRing:'ohne Ring',verschoben:'verschobene Buden'};
var FB={0:'#cdb98a',1:'#9a8a6a',2:'#c9862a',3:'#5a4a3a',4:'#4a6a8a',5:'#8a7aa0'};
var KF={1:'#8a6a3a',2:'#b49a6a',3:'#c9862a',4:'#5a6a4a'},GF={attraktion:'#6a2a1a',bude:'#a0502a',tuer:'#3a3a3a'};
window.AT3_PARKGRUNDRISS={aufbauen:function(el){
 return Promise.all(['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','daten/parkgrundriss.json','daten/gebaeuderegeln.json','daten/gebaeude.json','daten/wegklassen.json']
  .map(function(f){return AT3ED.lade('welt',f)})).then(function(x){
  var PG=window.AT3PARK,P=x[3],R=x[4],KAT=x[5].gebaeude,W=x[6],D=PG.datenPruefen(P,R,KAT),wk=null,nr=0,warte={};
  var h='<h3>Parkgrundriss und Standortsuche</h3><p class="leise">Aus einem Bedarf wird ein ganzes Baupaket: Ring als Hauptrundweg, Buden außen mit der Theke zum Weg, '+
   'Attraktionen im Block dahinter mit Schleife vom Eingangshäuschen zum Tor, Dienstweg dahinter, Betriebsgebäude am Dienstweg, Parkeingang mit Platz. '+
   'Verglichen werden '+P.werte.zuschlag.length+' Ringgrößen, 4 Ausrichtungen und viele Lagen; Pflicht sind freier Platz, Gebäuderegeln und Path sense ohne Fehler. '+
   'Bestehendes, Wege unter Gebäuden und geschützte Flächen bleiben unangetastet. Zahlen sind Vorschläge (Regel 11).</p>'+
   '<p class="'+(D.fehler.length?'witz':'leise')+'">Datenprüfer: '+D.fehler.length+' Fehler'+(D.fehler.length?'':' – der Baumeister rollt den Plan aus, der Erfinder stellt sein Bier darauf.')+'</p>'+
   (D.fehler.length?'<ul>'+D.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')+
   '<div class="wZeile"><select id="pgGel">'+P.muster.map(function(n){return'<option value="'+n+'">'+esc(GEL[n]||n)+'</option>'}).join('')+'</select> '+
   '<select id="pgPak">'+Object.keys(P.pakete).map(function(n){return'<option value="'+n+'">'+esc(PAK[n]||n)+'</option>'}).join('')+'</select></div>'+
   '<p class="leise">Gelände: hell frei, grau Weg/Straße, braun belegt, blau Wasser, lila geschützt; dunklere Felder = mehr Erdarbeit. Paket: Ring, Nebenweg, Schleife (orange), '+
   'Dienstweg (grün), Eingangshäuschen grün, Ausgangshäuschen rot, Eingang weißer Punkt, Korridor gestrichelt.</p>'+
   '<canvas id="pgFlaeche" class="pixel" style="max-width:100%;touch-action:manipulation;border:3px solid var(--rand)"></canvas>'+
   '<div class="wZeile" id="pgWahl"></div><div id="pgErg"><p class="leise">Der Baumeister denkt …</p></div>';
  el.innerHTML=h;
  var cv=el.querySelector('#pgFlaeche'),out=el.querySelector('#pgErg'),wahlEl=el.querySelector('#pgWahl'),gel=el.querySelector('#pgGel'),pak=el.querySelector('#pgPak'),M=null,E=null,vi=0,S=5;
  function suche(){M=PG.muster(gel.value);var auf={w:M.w,h:M.h,g:M.g,erd:M.erd,bedarf:P.pakete[pak.value]},t0=performance.now(),id=++nr;
   out.innerHTML='<p class="leise">Der Baumeister schreitet ab …</p>';
   function fertig(erg,kern){if(id!==nr)return;E=erg;E.dauer=performance.now()-t0;E.kern=kern;vi=0;zeigen()}
   try{if(!wk){wk=new Worker('weltkern.js'+location.search);wk.onmessage=function(m){var d=m.data;if(d.art==='parkgrundriss'&&warte[d.id]){var f=warte[d.id];delete warte[d.id];f(d)}}}
    warte[id]=function(d){if(d.erg)fertig(d.erg,'Weltkern');else fertig(PG.suchen(auf,{P:P,R:R,KAT:KAT,W:W}),'Hauptkern ('+(d.aus?'Weltkern aus':'Weltkern: '+d.fehler)+')')};
    wk.postMessage({art:'parkgrundriss',id:id,auftrag:auf})}
   catch(x){fertig(PG.suchen(auf,{P:P,R:R,KAT:KAT,W:W}),'Hauptkern')}}
  function zeigen(){var v=E.vorschlaege[vi]||null,c=cv.getContext('2d'),i,x,y;cv.width=M.w*S;cv.height=M.h*S;
   for(i=0;i<M.w*M.h;i++){x=i%M.w;y=(i/M.w)|0;c.fillStyle=FB[M.g[i]]||'#000';c.fillRect(x*S,y*S,S,S);if(M.erd[i]&&!M.g[i]){c.fillStyle='rgba(60,40,20,'+Math.min(.5,M.erd[i]*.12)+')';c.fillRect(x*S,y*S,S,S)}}
   if(v){(v.korridore[0]&&v.korridore[0].frei>0)&&(c.setLineDash([4,3]),c.strokeStyle='#3a2a1a',c.lineWidth=1,c.strokeRect(v.korridore[0].x*S+.5,v.korridore[0].y*S+.5,v.korridore[0].w*S-1,v.korridore[0].h*S-1),c.setLineDash([]));
    v.wege.forEach(function(f){c.fillStyle=KF[f[2]];c.fillRect(f[0]*S,f[1]*S,S,S)});
    v.anschluss.forEach(function(f){c.fillStyle='#d8c8a0';c.fillRect(f[0]*S+1,f[1]*S+1,S-2,S-2)});
    v.gebaeude.forEach(function(g){c.fillStyle=GF[g.art]||'#000';c.fillRect(g.x*S+1,g.y*S+1,g.w*S-2,g.h*S-2);
     if(g.haus)[g.haus.ein,g.haus.aus].forEach(function(p,j){c.fillStyle=j?'#b02a1a':'#2a8a2a';c.fillRect(p[0]*S,p[1]*S,S,S)})});
    c.fillStyle='#fff';c.beginPath();c.arc(v.eingang[0]*S+S/2,v.eingang[1]*S+S/2,S*.7,0,7);c.fill()}
   wahlEl.innerHTML=E.vorschlaege.map(function(u,j){return'<button class="knopf'+(j===vi?' an':'')+'" data-v="'+j+'">Vorschlag '+(j+1)+'<small>'+u.punkte+' Punkte · '+u.kosten.gold+' G</small></button>'}).join(' ')+
    (E.vorschlaege.length>1?' <button class="knopf" id="pgAnders">Find another location<small>nächster Vorschlag</small></button>':'');
   wahlEl.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){vi=+b.dataset.v;zeigen()}});
   var an=wahlEl.querySelector('#pgAnders');if(an)an.onclick=function(){vi=(vi+1)%E.vorschlaege.length;zeigen()};
   var t='<p class="'+(E.ok?'leise':'witz')+'">'+(E.ok?'Taugt':'Taugt nicht')+': '+esc(ART[E.grund]||PG.text(E.grund))+' · „'+esc(PG.text(E.ok?(E.grund==='loop'?'ok':E.grund):E.grund,P))+'“ · '+
    E.gepruefte+' Lagen, '+E.zellen+' Feldprüfungen, '+E.dauer.toFixed(0)+' ms im '+esc(E.kern)+'</p>';
   if(E.verschoben&&E.verschoben.length)t+='<p class="leise">Verschoben bis zum nächsten Ausbau: '+esc(E.verschoben.join(', '))+'</p>';
   if(E.hinweise&&E.hinweise.length)t+='<p class="leise">'+E.hinweise.map(function(g){return esc(PG.text(g,P))}).join(' ')+'</p>';
   if(v){t+='<p>Lage ('+v.x+', '+v.y+'), '+v.w+' × '+v.h+' Felder, Drehung '+v.dreh+', '+(v.typ==='ring'?'Ring '+v.ring.w+' × '+v.ring.h+(v.zuschlag?' (+'+v.zuschlag+')':''):'Stichweg')+
     ' · '+v.kosten.gold+' G (Wege '+v.kosten.wege+' Felder, davon '+v.kosten.vorhanden+' vorhanden, Anschluss '+v.kosten.anschluss+', Erdarbeit '+v.kosten.erde+')</p>'+
     '<table class="tabelle"><tr><th>Teil</th><th>Punkte</th></tr>'+Object.keys(v.teile).map(function(k){return'<tr><td>'+esc(TEIL[k]||k)+'</td><td>'+Math.round(v.teile[k])+'</td></tr>'}).join('')+
     '<tr><td><b>Summe</b> (1000 + Teile)</td><td><b>'+v.punkte+'</b></td></tr></table>'+
     '<p class="leise">Korridor für den nächsten Ring: Seite '+esc(v.korridore[0]?v.korridore[0].seite:'–')+', '+Math.round(100*(v.korridore[0]?v.korridore[0].frei:0))+' % frei. '+
     'Gebäude: '+esc(v.gebaeude.map(function(g){return g.id}).join(', '))+'.'+(v.hinweise.length?' Hinweise: '+esc(v.hinweise.join(', ')):'')+'</p>'}
   if(!E.ok&&E.groesste)t+='<p class="witz">Größte freie Fläche '+E.groesste.w+' × '+E.groesste.h+', gebraucht mindestens '+E.braucht.w+' × '+E.braucht.h+
    '. Alternativen: '+E.alternativen.map(function(a){return esc(PG.text(a,P))}).join(' · ')+(E.kleiner?' ('+esc(E.kleiner.id)+' statt '+esc(E.kleiner.statt)+')':'')+'</p>';
   out.innerHTML=t}
  gel.onchange=suche;pak.onchange=suche;suche()})}};
})();
