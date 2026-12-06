// WAS DIE DATEI TUT: Reiter „Drogen“ des AT3-Master-Editors (Schritt N15e1b, E34, AT3_NEUAUSRICHTUNG.md 9b). Zeigt und ändert die Zahlen aus N15e1a:
// Drogen und Vices (vices.json: Wirkung als englischer Kurztext, Laune, Tempo, Abhängigkeit), Anbau (markt.json drogen), Nachfrage je Stand und Sucht
// (markt.json vice.kopf, stadtrechnung.json vice), Problemwert-Gewichte (stadtrechnung.json problem) mit Vorschau je Stand, Prüfer und „Als Datei speichern“
// für alle drei Dateien wie Reiter „Handel“ (N15b2b). Rechnung in drogen-editor.js. Wirkung bleibt abstrakt, keine Herstellungswege. Alle Zahlen Vorschläge
// (Regel 11). Bedienung deutsch, Inhalte englisch. Nichts wird im Browser gespeichert. Läuft nur beim Öffnen auf dem Hauptkern (keine Marktrechnung).
AT3ED.menue('drogen',function(el){
 el.innerHTML='<p class="leise">Wird geholt … der Apotheker sucht noch das Etikett, auf dem „harmlos“ steht.</p>';
 var DAT=['vices','markt','stadtrechnung','waren','landwirtschaft','stufen'];
 Promise.all([AT3ED.lade('drogen','drogen-editor.js')].concat(DAT.map(function(n){return AT3ED.lade('drogen','daten/'+n+'.json')}))).then(function(r){
  var X=window.AT3DROGENED,kopie=function(o){return JSON.parse(JSON.stringify(o))};
  var VJ=kopie(r[1]),MJ=kopie(r[2]),SJ=kopie(r[3]),WAR=r[4],LW=r[5],STU=r[6],tab='pruefer',P=null,neu={vices:false,markt:false,stadtrechnung:false},vw=null,zug='voll';
  var W={},K={};(WAR.waren||[]).forEach(function(w){W[w.id]=w});(LW.kulturen||[]).forEach(function(k){K[k.id]=k});
  var ZEILEN=(STU.stufen||[]).slice(0,X.NS).map(function(s){return s.name}).concat(['Rookery (Elendsviertel)']);
  if(!document.getElementById('drStil')){var st=document.createElement('style');st.id='drStil';st.textContent=
   '.drTabs{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.drTabs .knopf{flex:1 1 auto}'+
   '.drKarte{border:2px solid var(--rand);background:var(--papier2);padding:8px 10px;margin:8px 0}.drKarte h3{margin:0 0 4px}'+
   '.drOk{color:var(--gut)}.drNein{color:var(--blut)}.drListe li{margin:3px 0}.drTab{overflow-x:auto}'+
   '.drTab table{border-collapse:collapse;font-size:14px}.drTab td,.drTab th{border-bottom:1px solid var(--papier2);padding:3px 3px;text-align:right;white-space:nowrap}'+
   '.drTab td:first-child,.drTab th:first-child{text-align:left}.drTab input{width:4.2em;font:inherit}'+
   '.drForm{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:6px 0}.drForm label{display:flex;flex-direction:column;font-size:15px}.drForm input,.drForm select{font:inherit;font-size:17px;max-width:8em}'+
   '.drForm input.breit{max-width:14em}.drMarke{display:inline-block;border:1px solid var(--rand);padding:0 5px;margin-left:4px;font-size:13px}';
   document.head.appendChild(st)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function z1(v){return(Math.round(v*10)/10).toString().replace('.',',')}
  function wn(id){return W[id]?W[id].name:id}
  function zeichne(){P=X.pruefen({vices:VJ,markt:MJ,stadt:SJ,waren:WAR,land:LW});
   var tabs=[['pruefer','Prüfer'],['vices','Drogen & Vices'],['anbau','Anbau'],['nachfrage','Nachfrage & Sucht'],['problem','Problemwert'],['speichern','Speichern']];
   var g=neu.vices||neu.markt||neu.stadtrechnung;
   el.innerHTML='<div class="drTabs">'+tabs.map(function(t){return '<button class="knopf klein'+(tab===t[0]?' an':'')+'" data-tab="'+t[0]+'">'+t[1]+
    (t[0]==='pruefer'&&P.fehler.length?' ('+P.fehler.length+')':'')+(t[0]==='speichern'&&g?' •':'')+'</button>'}).join('')+'</div>'+
    '<div id="drInhalt">'+({pruefer:vPruefer,vices:vVices,anbau:vAnbau,nachfrage:vNachfrage,problem:vProblem,speichern:vSpeichern}[tab])()+'</div>';
   binde()}
  function vPruefer(){var V=VJ.vices||[];
   var h='<p>'+V.length+' Vices, davon '+V.filter(function(v){return v.echt}).length+' Drogen mit echtem Namen · '+(MJ.viceWaren||[]).length+' im Markt · <b>alle Zahlen sind Vorschläge</b></p>';
   if(P.fehler.length)h+='<h3>Fehler</h3><ul class="drListe">'+P.fehler.map(function(f){return '<li class="drNein"><b>'+esc(f.ziel)+'</b> – '+esc(f.text)+'</li>'}).join('')+'</ul>';
   else h+='<p class="drOk">Keine Fehler. Der Stadtrat ist zufrieden, der Dealer auch.</p>';
   if(P.hinweise.length)h+='<h3>Hinweise</h3><ul class="drListe">'+P.hinweise.map(function(f){return '<li><b>'+esc(f.ziel)+'</b> – '+esc(f.text)+'</li>'}).join('')+'</ul>';
   h+='<p class="leise">Wirkung im Spiel: Marktkern (markt.js Nachfrage und Anbau, stadtrechnung.js Sucht und Problemwert), sichtbar in der Ortsinfo (Hooked, Problem). '+
    'Wirkung ist ein reiner Spielwert. Neue Werte gelten erst, wenn die Dateien im Repository ersetzt sind.</p>';
   return h}
  function vVices(){
   var h='<p class="leise">Laune und Tempo: Prozentpunkte je voll versorgtem Nutzer (× „Laune je“ bzw. „Tempo je“ im Reiter Nachfrage & Sucht). Abhängigkeit 1 leicht · 2 mittel · 3 stark. Wirkung ist ein englischer Kurztext fürs Spiel.</p>';
   (VJ.vices||[]).forEach(function(v,i){var w=W[v.ware]||{},k=K[v.anbau];
    h+='<div class="drKarte"><h3>'+esc(wn(v.ware))+(v.echt?'<span class="drMarke">Droge</span>':'<span class="drMarke">erfunden</span>')+(v.fern?'<span class="drMarke">nur Fernhandel</span>':'')+(v.selten?'<span class="drMarke">selten</span>':'')+'</h3>'+
     '<div class="drForm"><label>Wirkung<input class="breit" type="text" maxlength="40" data-vt="'+i+'" value="'+esc(v.wirkung)+'"></label>'+
     '<label>Laune<input type="number" step="1" min="-20" max="20" data-vn="'+i+'" data-k="laune" value="'+v.laune+'"></label>'+
     '<label>Tempo<input type="number" step="1" min="-20" max="20" data-vn="'+i+'" data-k="tempo" value="'+v.tempo+'"></label>'+
     '<label>Abhängigkeit<select data-va="'+i+'">'+[1,2,3].map(function(a){return '<option value="'+a+'"'+(v.abhaengigkeit===a?' selected':'')+'>'+a+' '+['leicht','mittel','stark'][a-1]+'</option>'}).join('')+'</select></label></div>'+
     '<p class="leise">'+(k?'Feld: '+esc(k.name):'Herkunft: '+esc(v.anbau||'–'))+(v.verarbeitung?' · Verarbeitung: '+esc(v.verarbeitung)+' (nur Name)':'')+(w.preis?' · Grundpreis '+w.preis:'')+(w.haltbar?' · hält '+w.haltbar+' Tage':'')+'</p></div>'});
   return h}
  function vAnbau(){var D=MJ.drogen||{};
   var h='<p class="leise">Drogen wachsen nur in abgelegenen Orten bis zur Ortsgröße „bis Größe“ (4 = Marktflecken), nur in einem Teil der passenden Orte (nach Ortszelle), eine Droge je Ort aus den Biomen ihres Feldes. Den Rest bringen Händler, oder er fehlt.</p>'+
    '<div class="drForm"><label>Ernte je Kopf und Tag<input type="number" step="0.005" min="0" max="1" data-md="jeKopf" value="'+D.jeKopf+'"></label>'+
    '<label>Anteil der Orte<input type="number" step="0.05" min="0" max="1" data-md="anteil" value="'+D.anteil+'"></label>'+
    '<label>seltene Felder × <input type="number" step="0.05" min="0" max="1" data-md="selten" value="'+D.selten+'"></label>'+
    '<label>bis Größe<input type="number" step="1" min="0" max="10" data-md="bisG" value="'+D.bisG+'"></label></div>';
   h+='<p class="leise">Rund '+Math.round((D.anteil||0)*100)+' % der kleinen Orte mit passendem Biom bauen an, seltene Felder nur '+Math.round((D.anteil||0)*(D.selten||0)*100)+' %. Ein Ort mit 500 Leuten erntet '+z1(500*(D.jeKopf||0))+' Einheiten am Tag.</p>';
   h+='<div class="drTab"><table><tr><th>Droge</th><th>Feld</th><th>Biome</th><th>selten</th></tr>'+(WAR.waren||[]).filter(function(w){return w.droge}).map(function(w){var k=K[w.droge.kultur]||{};
    return '<tr><td>'+esc(w.name)+'</td><td>'+esc(k.name||w.droge.kultur)+'</td><td>'+esc((k.biome||[]).join(', '))+'</td><td>'+(k.selten?'ja':'–')+'</td></tr>'}).join('')+'</table></div>';
   h+='<p class="leise">Felder und Biome stehen im Reiter Landwirtschaft (landwirtschaft.json).</p>';
   return h}
  function vNachfrage(){var MK=(MJ.vice&&MJ.vice.kopf)||[],VI=SJ.vice||{};
   var h='<p class="leise"><b>Markt</b>: so viel Vice-Ware kauft ein Kopf des Stands am Tag (verteilt gleich auf die Vices im Markt). <b>Stadt</b>: Nachfrage in der Suchtrechnung; geteilt durch „Nutzer je“ ergibt den Anteil der Nutzer.</p>';
   h+='<div class="drTab"><table><tr><th>Stand</th><th>Markt</th><th>Stadt</th><th>Nutzer</th></tr>'+ZEILEN.map(function(n,r){var s=r<X.NS?(VI.kopf||[])[r]:VI.elend;
    return '<tr><td>'+esc(n)+'</td><td>'+(r<X.NS?'<input type="number" step="0.001" min="0" data-mk="'+r+'" value="'+MK[r]+'">':'–')+'</td>'+
     '<td><input type="number" step="0.001" min="0" data-sk="'+r+'" value="'+s+'"></td><td>'+z1(100*Math.min(1,(+s||0)/Math.max(1e-9,VI.nutzerJe||0)))+' %</td></tr>'}).join('')+'</table></div>';
   function f(k,t,s){return '<label>'+t+'<input type="number" step="'+s+'" min="0" data-sv="'+k+'" value="'+VI[k]+'"></label>'}
   h+='<h3>Sucht und Entzug</h3><div class="drForm">'+f('nutzerJe','Nutzer je','0.005')+f('auf','Aufbau je Tag','0.005')+f('abbau','Abbau je Tag','0.001')+
    f('launeJe','Laune je','1')+f('tempoJe','Tempo je','1')+f('entzugLaune','Entzug → Laune','0.05')+f('entzugArbeit','Entzug → Arbeit','0.05')+'</div>';
   h+='<h3>Elendsviertel</h3><div class="drForm">'+f('schmuggel','Schmuggel je Kopf','0.005')+f('schmuggelAnteil','Schmuggel-Anteil','0.05')+'</div>';
   h+='<p class="leise">Starke Drogen (Abhängigkeit 3) erreichen die Hälfte ihrer Abhängigen nach '+X.halbTage(SJ,3)+' Tagen, leichte nach '+X.halbTage(SJ,1)+'. Ohne Nachschub bleibt die Sucht, es kommt Entzug: Laune und Arbeit sinken, bis jemand liefert.</p>';
   return h}
  function vProblem(){var PW=SJ.problem||{},V=VJ.vices||[];if(vw==null||!V[vw])vw=Math.max(0,V.findIndex(function(v){return v.ware==='opium'}));var v=V[vw]||{};
   var h='<p class="leise">Problemwert je Vice und Ort (0–100) = Gewicht Abhängige × Abhängige % + Gewicht Entzug × Entzug % + Gewicht Arbeit × Arbeitsausfall %, Tag für Tag gedämpft. Ab N15e2 bannt eine Stadt danach.</p>'+
    '<div class="drForm"><label>Abhängige ×<input type="number" step="0.5" min="0" max="50" data-pw="abh" value="'+PW.abh+'"></label>'+
    '<label>Entzug ×<input type="number" step="0.5" min="0" max="50" data-pw="entzug" value="'+PW.entzug+'"></label>'+
    '<label>Arbeit ×<input type="number" step="0.5" min="0" max="50" data-pw="arbeit" value="'+PW.arbeit+'"></label>'+
    '<label>Dämpfung<input type="number" step="0.01" min="0.01" max="1" data-pw="daempf" value="'+PW.daempf+'"></label></div>';
   h+='<h3>Vorschau</h3><div class="drForm"><label>Vice<select id="drVw">'+V.map(function(x,i){return '<option value="'+i+'"'+(i===vw?' selected':'')+'>'+esc(wn(x.ware))+'</option>'}).join('')+'</select></label>'+
    '<label>Versorgung<select id="drZug">'+[['voll','voll'],['halb','halb'],['stopp','Lieferstopp']].map(function(o){return '<option value="'+o[0]+'"'+(zug===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label></div>';
   h+='<div class="drTab"><table><tr><th>Stand</th><th>Abh. %</th><th>Entzug %</th><th>Ausfall %</th><th>Problem</th></tr>'+ZEILEN.map(function(n,r){
    var e;if(zug==='stopp'){var a=X.vorschau(SJ,v,r,1).abh;e={abh:a,entzug:a,ausfall:0,problem:X.problem(PW,a,a,0)}}else e=X.vorschau(SJ,v,r,zug==='voll'?1:0.5);
    return '<tr><td>'+esc(n)+'</td><td>'+z1(e.abh)+'</td><td>'+z1(e.entzug)+'</td><td>'+z1(e.ausfall)+'</td><td'+(e.problem>=50?' class="drNein"':'')+'><b>'+Math.round(e.problem)+'</b></td></tr>'}).join('')+'</table></div>';
   h+='<p class="leise">Eingeschwungen, die Vice allein im Ort, ein Stand für sich. Im Spiel teilen sich mehrere Vices die Nachfrage, die Stadt mittelt über ihre Stände. „Lieferstopp“: am Tag nach dem letzten Wagen, alle noch süchtig.</p>';
   return h}
  function vSpeichern(){var h=(P.fehler.length?'<p class="drNein">Achtung: '+P.fehler.length+' Fehler im Prüfer.</p>':'');
   [['vices','vices.json'],['markt','markt.json'],['stadtrechnung','stadtrechnung.json']].forEach(function(d){
    h+='<div class="drKarte"><h3>'+d[1]+'</h3><p>'+(neu[d[0]]?'Geändert. ':'Nichts geändert. ')+'Herunterladen und im Repository <code>dist/at3/daten/'+d[1]+'</code> ersetzen.</p>'+
     '<button class="knopf" data-speichern="'+d[0]+'">Als Datei speichern</button></div>'});
   return h}
  function binde(){
   el.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){tab=b.dataset.tab;zeichne()}});
   function zahl(inp,datei,f){inp.onchange=function(){var x=parseFloat(this.value);if(!isFinite(x))return;f(x);neu[datei]=true;zeichne()}}
   function r4(x){return Math.round(x*1e4)/1e4}
   el.querySelectorAll('[data-vt]').forEach(function(i){i.onchange=function(){VJ.vices[+i.dataset.vt].wirkung=this.value.trim();neu.vices=true;zeichne()}});
   el.querySelectorAll('[data-vn]').forEach(function(i){zahl(i,'vices',function(x){VJ.vices[+i.dataset.vn][i.dataset.k]=Math.round(x)})});
   el.querySelectorAll('[data-va]').forEach(function(s){s.onchange=function(){VJ.vices[+s.dataset.va].abhaengigkeit=+this.value;neu.vices=true;zeichne()}});
   el.querySelectorAll('[data-md]').forEach(function(i){zahl(i,'markt',function(x){if(x<0)return;MJ.drogen[i.dataset.md]=i.dataset.md==='bisG'?Math.round(x):r4(x)})});
   el.querySelectorAll('[data-mk]').forEach(function(i){zahl(i,'markt',function(x){if(x>=0)MJ.vice.kopf[+i.dataset.mk]=r4(x)})});
   el.querySelectorAll('[data-sk]').forEach(function(i){zahl(i,'stadtrechnung',function(x){if(!(x>=0))return;var r=+i.dataset.sk;if(r<X.NS)SJ.vice.kopf[r]=r4(x);else SJ.vice.elend=r4(x)})});
   el.querySelectorAll('[data-sv]').forEach(function(i){zahl(i,'stadtrechnung',function(x){if(x>=0)SJ.vice[i.dataset.sv]=r4(x)})});
   el.querySelectorAll('[data-pw]').forEach(function(i){zahl(i,'stadtrechnung',function(x){if(x>=0)SJ.problem[i.dataset.pw]=r4(x)})});
   var q=function(id){return document.getElementById(id)};
   if(q('drVw'))q('drVw').onchange=function(){vw=+this.value;zeichne()};
   if(q('drZug'))q('drZug').onchange=function(){zug=this.value;zeichne()};
   el.querySelectorAll('[data-speichern]').forEach(function(b){b.onclick=function(){var d=b.dataset.speichern,o={vices:VJ,markt:MJ,stadtrechnung:SJ}[d];
    var bl=new Blob([X.alsText(o)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=d+'.json';
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)}});
  }
  zeichne();
 }).catch(function(e){el.innerHTML='<p class="drNein">Konnte nicht laden: '+String(e&&e.message||e).replace(/</g,'&lt;')+'</p>'});
});
