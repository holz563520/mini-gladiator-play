// WAS DIE DATEI TUT: „Masterplan in Ausbaustufen“ im AT3-Master-Editor (Menü Welt & Bau, Schritt N12d2a; erst beim Antippen geladen, zusammen mit
// masterplan.js, parkgrundriss.js, gebaeuderegeln.js, pfadsinn.js und den Datentafeln). Probegelände wählen; der Masterplan wird im Weltkern gerechnet
// (Anfrage „masterplan“, einmal je Gelände, Hintergrundkern). Gezeigt: Park-Rahmen der höchsten Stufe, die passt, die Bereiche aller Stufen ineinander,
// die freigehaltenen Korridore, Ringmitte und Querspange, das Baupaket der gewählten Stufe und ihre Erfolgsprüfung als Liste (Geldreserve und Besucher
// zum Ausprobieren). Seit N12d2b1 dazu der Ausbau (masterausbau.js): Querspange, Great Amphitheatre mit Abkürzungen, zweiter Eingang, Viertel. Seit N12d2b2 „gewachsen“ (masterwachsen.js): jede Stufe behält alles von der vorigen und bekommt einen Anbau, neu Hinzugekommenes umrahmt, Gestaltetes des Spielers markiert; Umschalter auf „neu geordnet“ (wie N12d2a). Stufen, Gebäude je Stufe und Schwellen stehen als Tabelle aus daten/masterplan.json darunter, mit Datenprüfer.
// N12d2c2: Stufen und Schwellen hier bearbeitbar (Tabelle unten): Datenprüfer, neu rechnen (geänderte Daten im Hauptkern), als Datei speichern.
// Bedienung deutsch (Regel 10), Spieltexte englisch aus der Datentafel. Kerne: Rechnung im Weltkern, hier nur Zeichnen bei Änderung.
(function(){
'use strict';
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var GEL={weit:'Weit (160 × 128, bis 3000 Besucher)',flach:'Flach',huegel:'Hügel mit Fels',eng:'Eng am Fluss',bebaut:'Bebaut, geschützte Fläche',gestaltet:'Weit mit eigener Gestaltung (geschützt)',winzig:'Winzig',schachtel:'Schachtel'};
var TEIL={spange:'Querspange der Acht',mitte:'Great Amphitheatre in der Mitte',abkuerzung:'Abkürzungen',eingang2:'zweiter Eingang'};
var GR_DE={loop:'voller Ring',postponed:'Ring, Buden verschoben',mitte_frei:'voller Ring, Mitte frei',too_small:'passt nicht mehr auf das Gelände',no_space:'kein Platz im Bereich'};
var PP={kreislauf:'Besucherkreislauf je Attraktion',essen:'Essen',trinken:'Trinken',latrine:'Latrinen',schleife:'Schleifen unter Obergrenze',ausgang:'Ausgang erreichbar',reserve:'Geldreserve'};
var FB={0:'#cdb98a',1:'#9a8a6a',2:'#c9862a',3:'#5a4a3a',4:'#4a6a8a',5:'#8a7aa0'};
var KF={1:'#8a6a3a',2:'#b49a6a',3:'#c9862a',4:'#5a6a4a'},GF={attraktion:'#6a2a1a',bude:'#a0502a',tuer:'#3a3a3a'};
var SF=['#2a6a2a','#2a4a8a','#8a5a1a','#7a1a5a'];
window.AT3_MASTERPLAN={aufbauen:function(el){
 return Promise.all(['gebaeuderegeln.js','pfadsinn.js','parkgrundriss.js','masterplan.js','masterausbau.js','masterwachsen.js','daten/parkgrundriss.json','daten/gebaeuderegeln.json','daten/gebaeude.json','daten/wegklassen.json','daten/masterplan.json']
  .map(function(f){return AT3ED.lade('welt',f)})).then(function(x){
  var PG=window.AT3PARK,MP=window.AT3MASTER,C={P:x[6],R:x[7],KAT:x[8].gebaeude,W:x[9],M:x[10]},AU=window.AT3AUSBAU,M=C.M,D=MP.datenPruefen(M,C.KAT,C.P),wk=null,nr=0,warte={};
  var h='<h3>Masterplan in Ausbaustufen</h3><p class="leise">Der Park wächst nach einem Plan aus dem Gelände, nicht Gebäude für Gebäude ins Blaue. '+
   'Die Standortsuche (N12d) sucht zuerst Platz für die höchste Stufe, die passt; ihr Rahmen ist der Park. Jede kleinere Stufe bekommt darin einen eigenen Bereich an derselben Eingangsseite, '+
   'was spätere Stufen brauchen, bleibt als Korridor frei (dazu Ringmitte für das Great Amphitheatre und Querspange der Acht). Die nächste Stufe wird erst vorgeschlagen, wenn die Erfolgsprüfung grün ist. '+
   'Gerechnet wird einmal je Gelände im Weltkern. Zahlen sind Vorschläge (Regel 11).</p>'+
   '<p class="'+(D.fehler.length?'witz':'leise')+'">Datenprüfer: '+D.fehler.length+' Fehler'+(D.fehler.length?'':' – der Baumeister nickt, der Erfinder hat schon Stufe 5 gezeichnet.')+'</p>'+
   (D.fehler.length?'<ul>'+D.fehler.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':'')+
   '<div class="wZeile"><select id="mpGel">'+C.P.muster.concat(['weit','gestaltet']).map(function(n){return'<option value="'+n+'">'+esc(GEL[n]||n)+'</option>'}).join('')+'</select> <label><input type="checkbox" id="mpWachs" checked> gewachsen (N12d2b2)</label></div>'+
   '<p class="leise">Rahmen je Stufe farbig (1 grün, 2 blau, 3 ocker, 4 purpur), Korridore der späteren Stufen schraffiert, Ringmitte und Querspange gestrichelt; '+
   'darin das Baupaket der gewählten Stufe wie in der Standortsuche.</p>'+
   '<canvas id="mpFlaeche" class="pixel" style="max-width:100%;touch-action:manipulation;border:3px solid var(--rand)"></canvas>'+
   '<div class="wZeile" id="mpStufen"></div><div id="mpErg"><p class="leise">Der Baumeister denkt …</p></div>'+
   '<div class="wZeile">Geldreserve <input id="mpGold" type="number" value="1000" min="0" step="100" style="width:6em"> Besucher <input id="mpBes" type="number" min="0" step="50" style="width:6em" placeholder="aus Stufe"></div>'+
   '<div id="mpPruef"></div><h4>Stufen und Schwellen bearbeiten (daten/masterplan.json)</h4><div id="mpTafel"></div>';
  el.innerHTML=h;
  var cv=el.querySelector('#mpFlaeche'),out=el.querySelector('#mpErg'),stEl=el.querySelector('#mpStufen'),pr=el.querySelector('#mpPruef'),gel=el.querySelector('#mpGel'),
   gold=el.querySelector('#mpGold'),wachs=el.querySelector('#mpWachs'),bes=el.querySelector('#mpBes'),G=null,E=null,si=0,S=5;
  // N12d2c2: Stufen und Schwellen bearbeitbar. Prüfen mit dem Datenprüfer, rechnen (geänderte Daten im Hauptkern, der Weltkern kennt nur die Datei), als Datei speichern.
  var tf=el.querySelector('#mpTafel'),M0=JSON.stringify(M),geaendert=false,KN={};C.KAT.forEach(function(g){KN[g.id]=g});
  var WF=[['spiel','Spielraum je Bereich (Felder)',1],['mitteRand','Rand um die Ringmitte (Felder)',1],['personenJeFeld','Wartende je Schleifenfeld',1],['anteilWartend','Anteil gleichzeitig wartend (0–1)',0.01],['ausgangAnteil','Anteil Wege mit Ausgang (0–1)',0.05]];
  function num(v){var x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:NaN}
  function tafel(F){var w=M.werte,bud=w.proBude||{};
   tf.innerHTML='<p class="leise">Zahlen sind Vorschläge (Regel 11). Ändern, „Prüfen und rechnen“, dann „Als Datei speichern“ und die Datei im Repository <code>dist/at3/daten/masterplan.json</code> ersetzen. Gebäude als ids mit Komma; „Mitte“ nur Attraktionen.</p>'+
    '<div style="overflow-x:auto;max-width:100%"><table class="tabelle"><tr><th>Stufe</th><th>Besucher</th><th>Schleife</th><th>Reserve</th><th>neue Gebäude</th><th>Mitte</th></tr>'+
    M.stufen.map(function(st,j){return'<tr><td>'+st.nr+' '+esc(st.name)+'<br><small>'+esc(st.grundriss)+'</small></td><td><input data-st="'+j+'" data-f="besucher" type="number" min="1" step="50" value="'+st.besucher+'" style="width:5em"></td>'+
     '<td><input data-st="'+j+'" data-f="schlange" type="number" min="1" step="1" value="'+(st.schlange||'')+'" style="width:3.5em"></td><td><input data-st="'+j+'" data-f="reserve" type="number" min="0" step="50" value="'+st.reserve+'" style="width:5em"></td>'+
     '<td><input data-st="'+j+'" data-f="neu" value="'+esc((st.neu||[]).join(', '))+'" style="width:100%;min-width:12em"><br><small class="leise">'+esc((st.neu||[]).map(function(id){return KN[id]?KN[id].name:'?'}).join(', '))+'</small></td>'+
     '<td><input data-st="'+j+'" data-f="mitte" value="'+esc((st.mitte||[]).join(', '))+'" style="width:6em"></td></tr>'}).join('')+'</table></div>'+
    '<div class="wZeile">Je Bude versorgt: Essen <input data-w="proBude.essen" type="number" min="1" step="50" value="'+bud.essen+'" style="width:5em"> Trinken <input data-w="proBude.trinken" type="number" min="1" step="50" value="'+bud.trinken+'" style="width:5em"> Latrine <input data-w="proBude.latrine" type="number" min="1" step="50" value="'+bud.latrine+'" style="width:5em"></div>'+
    '<div class="wZeile">'+WF.map(function(f){return esc(f[1])+' <input data-w="'+f[0]+'" type="number" min="0" step="'+f[2]+'" value="'+w[f[0]]+'" style="width:5em">'}).join(' · ')+'</div>'+
    '<div class="wZeile"><button class="knopf" id="mpUeb">Prüfen und rechnen</button> <button class="knopf" id="mpSp"'+(geaendert?'':' disabled')+'>Als Datei speichern</button> <button class="knopf klein" id="mpZur"'+(geaendert?'':' disabled')+'>Zurücksetzen</button></div>'+
    (F?'<p class="'+(F.length?'witz':'leise')+'">'+(F.length?'Datenprüfer: '+F.length+' Fehler – nichts übernommen.':(geaendert?'Übernommen und neu gerechnet. Der Erfinder will sofort mehr Besucher, der Baumeister mehr Latrinen.':'Nichts geändert.'))+'</p>'+
     (F.length?'<ul>'+F.map(function(f){return'<li class="witz">'+esc(f.id)+': '+esc(f.text)+'</li>'}).join('')+'</ul>':''):'');
   tf.querySelector('#mpUeb').onclick=uebernehmen;tf.querySelector('#mpZur').onclick=function(){var A=JSON.parse(M0);Object.keys(A).forEach(function(k){M[k]=A[k]});geaendert=false;tafel(null);rechne()};
   tf.querySelector('#mpSp').onclick=function(){var b=new Blob([JSON.stringify(M,null,1)+'\n'],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='masterplan.json';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}}
  function uebernehmen(){var N=JSON.parse(JSON.stringify(M)),liste=function(v){return String(v).split(/[\s,;]+/).filter(Boolean)};
   tf.querySelectorAll('[data-st]').forEach(function(i){var st=N.stufen[+i.dataset.st],f=i.dataset.f;
    if(f==='neu')st.neu=liste(i.value);else if(f==='mitte'){var m=liste(i.value);if(m.length)st.mitte=m;else delete st.mitte}
    else if(f==='schlange'&&i.value==='')delete st.schlange;else st[f]=num(i.value)});
   tf.querySelectorAll('[data-w]').forEach(function(i){var k=i.dataset.w.split('.');if(k.length>1)N.werte[k[0]][k[1]]=num(i.value);else N.werte[k[0]]=num(i.value)});
   var F=MP.datenPruefen(N,C.KAT,C.P).fehler;if(F.length){tafel(F);return}
   var neu=JSON.stringify(N)!==JSON.stringify(M);Object.keys(N).forEach(function(k){M[k]=N[k]});geaendert=JSON.stringify(M)!==M0;tafel([]);if(neu)rechne()}
  tafel(null);
  function rechne(){G=MP.muster(gel.value);var auf={w:G.w,h:G.h,g:G.g,erd:G.erd},t0=performance.now(),id=++nr;out.innerHTML='<p class="leise">Der Baumeister zeichnet vier Stufen …</p>';pr.innerHTML='';
   function fertig(erg,kern,zw){if(id!==nr)return;E=erg;E.dauer=performance.now()-t0;E.kern=kern;E.zw=zw;si=Math.max(0,E.top);zeigen()}
   if(geaendert){setTimeout(function(){fertig(MP.rechnen(auf,C),'Hauptkern (geänderte Daten)',false)},30);return}
   try{if(!wk){wk=new Worker('weltkern.js'+location.search);wk.onmessage=function(m){var d=m.data;if(d.art==='masterplan'&&warte[d.id]){var f=warte[d.id];delete warte[d.id];f(d)}}}
    warte[id]=function(d){if(d.erg)fertig(d.erg,'Weltkern',d.zwischen);else fertig(MP.rechnen(auf,C),'Hauptkern ('+(d.aus?'Weltkern aus':'Weltkern: '+d.fehler)+')',false)};
    wk.postMessage({art:'masterplan',id:id,auftrag:auf})}
   catch(e){fertig(MP.rechnen(auf,C),'Hauptkern',false)}}
  function zeigen(){var c=cv.getContext('2d'),i,x,y;cv.width=G.w*S;cv.height=G.h*S;
   for(i=0;i<G.w*G.h;i++){x=i%G.w;y=(i/G.w)|0;c.fillStyle=FB[G.g[i]]||'#000';c.fillRect(x*S,y*S,S,S);if(G.erd[i]&&!G.g[i]){c.fillStyle='rgba(60,40,20,'+Math.min(.5,G.erd[i]*.12)+')';c.fillRect(x*S,y*S,S,S)}}
   var st=E.stufen[si]||null,wa=wachs.checked&&st&&st.wachsen&&st.wachsen.gesamt?st.wachsen:null,au=wa?wa.ausbau:st&&st.ausbau,v=wa?wa.gesamt:st&&st.vorschlag&&au?AU.mitAusbau(st.vorschlag,au):st&&st.vorschlag;
   if(st){c.save();st.korridore.forEach(function(k){c.fillStyle='rgba(40,30,20,.18)';c.fillRect(k.x*S,k.y*S,k.w*S,k.h*S)});c.restore();
    st.frei.forEach(function(f){c.setLineDash([4,3]);c.strokeStyle='#3a2a1a';c.lineWidth=1;c.strokeRect(f.x*S+.5,f.y*S+.5,f.w*S-1,f.h*S-1);c.setLineDash([])})}
   if(v){v.wege.forEach(function(f){c.fillStyle=KF[f[2]];c.fillRect(f[0]*S,f[1]*S,S,S)});
    v.anschluss.forEach(function(f){c.fillStyle='#d8c8a0';c.fillRect(f[0]*S+1,f[1]*S+1,S-2,S-2)});
    v.gebaeude.forEach(function(g){c.fillStyle=GF[g.art]||'#000';c.fillRect(g.x*S+1,g.y*S+1,g.w*S-2,g.h*S-2);
     if(g.haus)[g.haus.ein,g.haus.aus].forEach(function(p,j){c.fillStyle=j?'#b02a1a':'#2a8a2a';c.fillRect(p[0]*S,p[1]*S,S,S)})})}
   if(wa&&wa.art==='anbau'){c.strokeStyle='#fff';c.lineWidth=1;wa.neu.wege.forEach(function(f){c.strokeRect(f[0]*S+.5,f[1]*S+.5,S-1,S-1)});
    wa.neu.gebaeude.forEach(function(g){c.strokeRect(g.x*S+.5,g.y*S+.5,g.w*S-1,g.h*S-1)});c.fillStyle='#ffe060';wa.verbindung.wege.forEach(function(f){c.fillRect(f[0]*S+1,f[1]*S+1,S-2,S-2)})}
   if(wa&&wa.gestaltet){var q0=wa.gestaltet;c.strokeStyle='#e03030';c.lineWidth=2;c.setLineDash([5,3]);c.strokeRect(q0.x*S-1,q0.y*S-1,q0.w*S+2,q0.h*S+2);c.setLineDash([])}
   if(wa)(wa.viertel||[]).forEach(function(q,j){c.strokeStyle=['#b02a1a','#2a6a2a','#7a1a5a'][j%3];c.lineWidth=2;c.setLineDash([2,2]);c.strokeRect(q.x*S-2,q.y*S-2,q.w*S+4,q.h*S+4);c.setLineDash([]);
    c.fillStyle='#1a1008';c.font='16px "AT3 Text",monospace';c.fillText(q.name,q.x*S,q.y*S-4)});
   if(au&&!wa)(au.viertel||[]).forEach(function(q,j){c.strokeStyle=['#b02a1a','#2a6a2a','#7a1a5a'][j%3];c.lineWidth=2;c.setLineDash([2,2]);c.strokeRect(q.x*S-2,q.y*S-2,q.w*S+4,q.h*S+4);c.setLineDash([]);
    c.fillStyle='#1a1008';c.font='16px "AT3 Text",monospace';c.fillText(q.name,q.x*S,q.y*S-4)});
   if(au&&au.eingang2){c.fillStyle='#fff';c.beginPath();c.arc(au.eingang2[0]*S+S/2,au.eingang2[1]*S+S/2,S*.7,0,7);c.fill()}
   E.stufen.forEach(function(s,j){if(!s.bereich)return;var b=s.bereich;c.strokeStyle=SF[j%SF.length];c.lineWidth=j===si?3:1.5;c.strokeRect(b.x*S+1,b.y*S+1,b.w*S-2,b.h*S-2)});
   if(E.eingang){c.fillStyle='#fff';c.beginPath();c.arc(E.eingang[0]*S+S/2,E.eingang[1]*S+S/2,S*.7,0,7);c.fill()}
   stEl.innerHTML=E.stufen.map(function(s,j){return'<button class="knopf'+(j===si?' an':'')+'" data-s="'+j+'"'+(s.bereich?'':' disabled')+'>'+s.nr+' '+esc(s.name)+'<small>'+esc(GR_DE[s.grund]||s.grund)+'</small></button>'}).join(' ');
   stEl.querySelectorAll('[data-s]').forEach(function(b){b.onclick=function(){si=+b.dataset.s;zeigen()}});
   var t='<p class="'+(E.ok?'leise':'witz')+'">'+(E.ok?'Masterplan bis Stufe '+(E.top+1)+' von '+E.stufen.length:'Kein Masterplan')+' · „'+esc(M.en[E.ok?(E.grund==='ok'?'gruen':'kleiner'):'no_plan'])+'“ · '+
    E.suchen+' Standortsuchen, '+E.ms+' ms Rechnung, '+E.dauer.toFixed(0)+' ms im '+esc(E.kern)+(E.zw?' (aus dem Zwischenspeicher)':'')+'</p>';
   if(!E.ok&&E.erste)t+='<p class="witz">Erste Stufe: '+esc(PG.text(E.erste.grund,C.P))+(E.erste.groesste?' · größte freie Fläche '+E.erste.groesste.w+' × '+E.erste.groesste.h+', nötig etwa '+E.erste.braucht.w+' × '+E.erste.braucht.h:'')+'</p>';
   if(st&&st.bereich)t+='<p>Stufe '+st.nr+' „'+esc(st.name)+'“: Bereich '+st.bereich.w+' × '+st.bereich.h+' ab ('+st.bereich.x+', '+st.bereich.y+'), '+st.korridore.length+' Korridore frei für spätere Stufen'+
    (st.frei.length?', dazu '+st.frei.map(function(f){return f.art==='mitte'?'Ringmitte '+f.w+' × '+f.h+' für '+esc(f.ids.join(', ')):'Querspange '+f.w+' × '+f.h}).join(', '):'')+
    (v?' · Paket '+v.gebaeude.length+' Gebäude'+(v.kosten?', '+v.kosten.gold+' G Wege':''):' · kein Paket')+(v&&v.verschoben&&v.verschoben.length?' · verschoben: '+esc(v.verschoben.join(', ')):'')+'</p>';
   if(au)t+='<p>Ausbau (N12d2b1): '+(au.teile.length?esc(au.teile.map(function(x){return TEIL[x]||x}).join(', ')):'nichts')+
    (au.blick?' · Amphitheatre '+(au.blick==='ring'?'mit Rundgang zum Ring':'zur Abkürzung'):'')+' · '+au.kosten+' G · Path sense '+(au.pfad.ok?'🟢':'🔴 '+esc(au.pfad.fehler.join(', ')))+
    (au.pfad.hinweise.length?' · Hinweise: '+esc(au.pfad.hinweise.join(', ')):'')+'</p>'+
    (au.hinweise.length?'<p class="witz">'+au.hinweise.map(function(h){return'„'+esc(M.en[h]||h)+'“'}).join(' ')+'</p>':'')+
    (au.viertel.length?'<p class="leise">Viertel: '+au.viertel.map(function(q){return esc(q.name)+' ('+esc(q.gebaeude.join(', '))+')'}).join(' · ')+'</p>':'');
   if(wa)t+='<p>Wachsen (N12d2b2): '+({start:'erste Stufe',anbau:'Anbau an Stufe '+(si)+' – nichts wird abgerissen',neu:'neu geordnet (kein Anbau passt)'}[wa.art]||wa.art)+
    (wa.anbau?' · Anbauring '+wa.anbau.w+' × '+wa.anbau.h+', Verbindungsweg '+wa.verbindung.wege.length+' Felder (gelb)':'')+' · '+wa.kosten+' G neu · Path sense '+(wa.pfad&&wa.pfad.ok?'🟢':'🔴 '+esc(wa.pfad?wa.pfad.fehler.join(', '):''))+
    ' · '+(E.wachsenMs|0)+' ms, '+(E.wachsenSuchen|0)+' Suchen</p>'+(wa.hinweise.length?'<p class="witz">'+wa.hinweise.map(function(h){return'„'+esc(M.en[h]||h)+'“'}).join(' ')+'</p>':'')+
    (wa.gestaltet?'<p class="leise">Eigene Gestaltung im Weg: '+wa.gestaltet.felder+' Felder (rot gestrichelt), der Plan geht darum herum.</p>':'');
   out.innerHTML=t;pruef()}
  function pruef(){var st=E&&E.stufen[si];if(!st||!st.vorschlag){pr.innerHTML='';return}var md=JSON.parse(JSON.stringify(M.stufen[si]));if(bes.value!=='')md.besucher=+bes.value;
   var wa=wachs.checked&&st.wachsen&&st.wachsen.gesamt,zu=MP.zustandAusPaket(wa?st.wachsen.gesamt:st.ausbau?AU.mitAusbau(st.vorschlag,st.ausbau):st.vorschlag,md,C,gold.value===''?null:+gold.value),r=MP.naechste(E,si,zu,M);
   pr.innerHTML='<h4>Erfolgsprüfung Stufe '+st.nr+' ('+zu.besucher+' Besucher)</h4><table class="tabelle"><tr><th>Punkt</th><th>ist</th><th>soll</th><th></th></tr>'+r.liste.map(function(p){
     return'<tr><td>'+esc(PP[p.id]||p.id)+'</td><td>'+esc(Array.isArray(p.ist)?p.ist.join(', '):p.ist==null?'?':p.ist)+'</td><td>'+esc(p.soll)+'</td><td>'+(p.ok===true?'🟢':p.ok===null?'⚪':'🔴')+'</td></tr>'}).join('')+'</table>'+
    '<p class="'+(r.gruen?'leise':'witz')+'">„'+esc(r.text)+'“'+(r.naechste!=null?' → nächster Vorschlag: Stufe '+(r.naechste+1)+' '+esc(M.stufen[r.naechste].name):'')+'</p>'}
  gel.onchange=rechne;wachs.onchange=zeigen;gold.oninput=pruef;bes.oninput=pruef;rechne()})}};
})();
