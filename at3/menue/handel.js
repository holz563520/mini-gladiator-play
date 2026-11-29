// WAS DIE DATEI TUT: Reiter „Handel“ des AT3-Master-Editors (Schritt N15b2b, AT3_NEUAUSRICHTUNG.md 9a.1). Zeigt und ändert daten/handel.json:
// Prüfer, Zollsätze je Herrschaftssystem (mit Streuung, Binnenzoll und Lohnschwelle: wie viel teurer die Ware am Ziel sein muss), Sperren (Fehden zwischen Reichen,
// gesperrte Warengruppen je System), Ladung (Menge je Art, Warengruppen je Fahrt, Spanne, Fracht, Vorratsgrenzen, Rast, Mittelung) und „Als Datei speichern“
// fürs Repository (dist/at3/daten/handel.json ersetzen). Rechnung in handel.js (pruefen, schwelle, zollBereich, alsText). Alle Zahlen Vorschläge (Regel 11).
// Bedienung deutsch, Inhalte englisch. Nichts wird im Browser dauerhaft gespeichert. Läuft nur beim Öffnen auf dem Hauptkern (keine Marktrechnung, nur Formeln).
AT3ED.menue('handel',function(el){
 el.innerHTML='<p class="leise">Wird geholt … der Zöllner zählt noch das Wechselgeld nach.</p>';
 Promise.all([AT3ED.lade('handel','handel.js'),AT3ED.lade('handel','daten/handel.json'),AT3ED.lade('handel','daten/waren.json'),AT3ED.lade('handel','daten/systeme.json')]).then(function(r){
  var X=window.AT3HANDEL,HJ=JSON.parse(JSON.stringify(r[1])),WAR=r[2],SYSJ=r[3],tab='pruefer',geaendert=false,P=null;
  var GR=[],gde={};(WAR.gruppen||[]).forEach(function(g){var b=g.bilanz||g.id;if(GR.indexOf(b)<0)GR.push(b);if(g.id===b||!gde[b])gde[b]=g.de||g.name||b});
  var sde={};(SYSJ.systeme||[]).forEach(function(s){sde[s.id]=s.de||s.name});
  var ARTEN=['zu Fuß','Karren','Reiter','Karawane'],TAGE=[5,10,20];
  if(!document.getElementById('haStil')){var st=document.createElement('style');st.id='haStil';st.textContent=
   '.haTabs{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 10px}.haTabs .knopf{flex:1 1 auto}'+
   '.haKarte{border:2px solid var(--rand);background:var(--papier2);padding:8px 10px;margin:8px 0}.haKarte h3{margin:0 0 4px}'+
   '.haOk{color:var(--gut)}.haNein{color:var(--blut)}.haListe li{margin:3px 0}.haTab{overflow-x:auto}'+
   '.haTab table{border-collapse:collapse;font-size:16px}.haTab td{white-space:nowrap}.haTab table{font-size:14px}.haTab td,.haTab th{padding:3px 3px!important}.haTab td,.haTab th{border-bottom:1px solid var(--papier2);padding:3px 6px;text-align:right}.haTab td:first-child,.haTab th:first-child{text-align:left}'+
   '.haForm{display:flex;flex-wrap:wrap;gap:8px;align-items:end;margin:6px 0}.haForm label{display:flex;flex-direction:column;font-size:15px}.haForm input{font:inherit;font-size:17px;max-width:8em}'+
   '.haChips{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:16px}.haChips label{display:flex;gap:4px;align-items:center;min-height:32px}';
   document.head.appendChild(st)}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function pz(v){return(Math.round(v*1000)/10).toString().replace('.',',')+' %'}
  function z2(v){return(Math.round(v*100)/100).toString().replace('.',',')}
  function zeichne(){P=X.pruefen(HJ,GR);
   var tabs=[['pruefer','Prüfer'],['zoll','Zollsätze'],['sperren','Sperren'],['ladung','Ladung'],['speichern','Speichern']];
   el.innerHTML='<div class="haTabs">'+tabs.map(function(t){return '<button class="knopf klein'+(tab===t[0]?' an':'')+'" data-tab="'+t[0]+'">'+t[1]+
    (t[0]==='pruefer'&&P.fehler.length?' ('+P.fehler.length+')':'')+(t[0]==='speichern'&&geaendert?' •':'')+'</button>'}).join('')+'</div>'+
    '<div id="haInhalt">'+({pruefer:vPruefer,zoll:vZoll,sperren:vSperren,ladung:vLadung,speichern:vSpeichern}[tab])()+'</div>';
   binde()}
  function vPruefer(){
   var h='<p>'+X.SYS.length+' Herrschaftssysteme · '+GR.length+' Warengruppen · Karawane '+(HJ.ladung||[])[3]+' Einheiten · <b>alle Zahlen sind Vorschläge</b></p>';
   if(P.fehler.length)h+='<h3>Fehler</h3><ul class="haListe">'+P.fehler.map(function(f){return '<li class="haNein"><b>'+esc(f.ziel)+'</b> – '+esc(f.text)+'</li>'}).join('')+'</ul>';
   else h+='<p class="haOk">Keine Fehler. Die Zöllner sind zufrieden, die Schmuggler weniger.</p>';
   if(P.hinweise.length)h+='<h3>Hinweise</h3><ul class="haListe">'+P.hinweise.map(function(f){return '<li><b>'+esc(f.ziel)+'</b> – '+esc(f.text)+'</li>'}).join('')+'</ul>';
   h+='<p class="leise">Wirkung im Spiel: Marktkern (handel.js), sichtbar in der Ortsinfo (Imported/Exported, Zoll, Traders). Neue Werte gelten erst, wenn die Datei im Repository ersetzt ist.</p>';
   return h}
  function vZoll(){
   var h='<p class="leise">Wer an ein fremdes Reich liefert, zahlt dessen Zoll (Satz nach Herrschaftssystem, je Reich gestreut). Zwischen Teilherrschaften eines Reichs gilt der Binnenzoll.</p>';
   h+='<div class="haForm"><label>Streuung je Reich (%)<input type="number" step="1" min="0" max="100" id="haSt" value="'+Math.round((HJ.zollStreuung||0)*100)+'"></label>'+
    '<label>Binnenzoll (%)<input type="number" step="0.5" min="0" max="95" id="haBz" value="'+Math.round((HJ.binnenzoll||0)*1000)/10+'"></label></div>';
   h+='<div class="haTab"><table><tr><th>System</th><th>Zoll %</th><th>je Reich</th>'+TAGE.map(function(t){return '<th>'+t+' T.</th>'}).join('')+'</tr>'+X.SYS.map(function(s){
    var b=X.zollBereich(HJ,s);return '<tr><td>'+esc(sde[s]||s)+'</td><td><input type="number" step="0.5" min="0" max="95" style="width:3.6em;font:inherit" data-zoll="'+s+'" value="'+Math.round(b[1]*1000)/10+'"></td>'+
     '<td>'+pz(b[0]).replace(' %','')+'–'+pz(b[2])+'</td>'+TAGE.map(function(t){return '<td>× '+z2(X.schwelle(HJ,b[1],t))+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>';
   h+='<p class="leise">„5/10/20 T.“: so viel teurer muss eine Ware am Ziel sein als daheim, damit ein Händler sie bei mittlerem Zoll und so vielen Fahrtagen mitnimmt. Binnenzoll: × '+z2(X.schwelle(HJ,HJ.binnenzoll||0,10))+' bei 10 Tagen.</p>';
   return h}
  function vSperren(){
   var h='<h3>Fehden</h3><div class="haForm"><label>Reichspaare in Fehde (‰)<input type="number" step="1" min="0" max="1000" id="haSp" value="'+HJ.sperreProm+'"></label>'+
    '<label>Fehde dauert (Tage)<input type="number" step="1" min="1" max="3650" id="haSt2" value="'+HJ.sperreTage+'"></label></div>';
   h+='<p class="leise">Je Reichspaar wird für jeden Zeitraum aus dem Seed gewürfelt: in '+z2(HJ.sperreProm/10)+' % der Fälle fährt dann kein Händler zwischen beiden Reichen.</p>';
   var W=HJ.warenSperren||{};
   h+='<h3>Gesperrte Waren</h3><p class="leise">Diese Warengruppen lässt das Herrschaftssystem nicht herein (Händler laden sie nicht für ein solches Ziel).</p>';
   X.SYS.forEach(function(s){var L=W[s]||[];h+='<div class="haKarte"><h3>'+esc(sde[s]||s)+(L.length?' <span class="leise">('+L.length+' gesperrt)</span>':'')+'</h3><div class="haChips">'+
    GR.map(function(g){return '<label><input type="checkbox" data-ws="'+s+'" data-g="'+g+'"'+(L.indexOf(g)>=0?' checked':'')+'>'+esc(gde[g])+'</label>'}).join('')+'</div></div>'});
   return h}
  function vLadung(){var L=HJ.ladung||[0,0,0,0],R=HJ.rastTage||[0,0];
   var h='<h3>Höchstmenge je Fahrt (Wareneinheiten)</h3><div class="haForm">'+ARTEN.map(function(a,i){return '<label>'+a+'<input type="number" step="10" min="0" data-lad="'+i+'" value="'+L[i]+'"></label>'}).join('')+'</div>';
   h+='<p class="leise">Handelsreisen fahren als Karawane, Versorgungsreisen als Karren.</p>';
   h+='<h3>Laden und Verkaufen</h3><div class="haForm">'+
    '<label>Warengruppen je Fahrt<input type="number" step="1" min="1" max="12" data-num="maxWaren" value="'+HJ.maxWaren+'"></label>'+
    '<label>Spanne (Aufschlag)<input type="number" step="0.01" min="0" data-num="spanne" value="'+HJ.spanne+'"></label>'+
    '<label>Fracht je Tag<input type="number" step="0.005" min="0" data-num="frachtJeTag" value="'+HJ.frachtJeTag+'"></label>'+
    '<label>Rest daheim (× Soll)<input type="number" step="0.1" min="0" data-num="restSoll" value="'+HJ.restSoll+'"></label>'+
    '<label>Ziel füllen bis (× Soll)<input type="number" step="0.1" min="0" data-num="zielSoll" value="'+HJ.zielSoll+'"></label></div>';
   h+='<h3>Rast und Anzeige</h3><div class="haForm">'+
    '<label>Rast am Ziel von (Tage)<input type="number" step="1" min="0" max="60" data-rast="0" value="'+R[0]+'"></label>'+
    '<label>bis (Tage)<input type="number" step="1" min="0" max="60" data-rast="1" value="'+R[1]+'"></label>'+
    '<label>Mittel über (Tage)<input type="number" step="1" min="1" max="365" data-num="mittelTage" value="'+HJ.mittelTage+'"></label></div>';
   h+='<p class="leise">Ein Händler kauft, wenn der Preis am Ziel nach Zoll höher ist als daheim × (1 + Spanne + Fracht × Fahrtage), die lohnendste Gruppe zuerst. '+
    'Daheim bleibt mindestens „Rest“ × Sollvorrat liegen, am Ziel füllt er höchstens bis „Ziel füllen bis“ × Sollvorrat. Ohne Zoll lohnt eine 10-Tage-Fahrt ab × '+z2(X.schwelle(HJ,0,10))+'. '+
    '„Mittel über“ glättet Einfuhr, Ausfuhr und Zoll in der Ortsinfo.</p>';
   return h}
  function vSpeichern(){return '<p>'+(geaendert?'Geändert. ':'Nichts geändert. ')+(P.fehler.length?'<span class="haNein">Achtung: '+P.fehler.length+' Fehler im Prüfer.</span> ':'')+
   'Datei herunterladen und im Repository <code>dist/at3/daten/handel.json</code> ersetzen.</p><button class="knopf" id="haSpeichern">Als Datei speichern</button>'}
  function binde(){
   el.querySelectorAll('[data-tab]').forEach(function(b){b.onclick=function(){tab=b.dataset.tab;zeichne()}});
   var q=function(id){return document.getElementById(id)};
   function zahl(inp,f){inp.onchange=function(){var v=parseFloat(this.value);if(!(v>=0))return;f(v);geaendert=true;zeichne()}}
   function r4(v){return Math.round(v*1e4)/1e4}
   if(q('haSt'))zahl(q('haSt'),function(v){HJ.zollStreuung=r4(Math.min(100,v)/100)});
   if(q('haBz'))zahl(q('haBz'),function(v){HJ.binnenzoll=r4(v/100)});
   el.querySelectorAll('[data-zoll]').forEach(function(i){zahl(i,function(v){(HJ.zoll||(HJ.zoll={}))[i.dataset.zoll]=r4(v/100)})});
   if(q('haSp'))zahl(q('haSp'),function(v){HJ.sperreProm=Math.round(v)});
   if(q('haSt2'))zahl(q('haSt2'),function(v){HJ.sperreTage=Math.max(1,Math.round(v))});
   el.querySelectorAll('[data-ws]').forEach(function(c){c.onchange=function(){var W=HJ.warenSperren||(HJ.warenSperren={}),s=c.dataset.ws,g=c.dataset.g,L=W[s]||(W[s]=[]),i=L.indexOf(g);
    if(c.checked&&i<0)L.push(g);if(!c.checked&&i>=0)L.splice(i,1);L.sort(function(a,b){return GR.indexOf(a)-GR.indexOf(b)});geaendert=true;zeichne()}});
   el.querySelectorAll('[data-lad]').forEach(function(i){zahl(i,function(v){HJ.ladung[+i.dataset.lad]=Math.round(v)})});
   el.querySelectorAll('[data-num]').forEach(function(i){zahl(i,function(v){var k=i.dataset.num;HJ[k]=(k==='maxWaren'||k==='mittelTage')?Math.round(v):r4(v)})});
   el.querySelectorAll('[data-rast]').forEach(function(i){zahl(i,function(v){HJ.rastTage[+i.dataset.rast]=Math.round(v)})});
   if(q('haSpeichern'))q('haSpeichern').onclick=function(){var b=new Blob([X.alsText(HJ)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='handel.json';
    document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1000)};
  }
  zeichne();
 }).catch(function(e){el.innerHTML='<p class="haNein">Konnte nicht laden: '+String(e&&e.message||e).replace(/</g,'&lt;')+'</p>'});
});
