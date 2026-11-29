// WAS DIE DATEI TUT: Menü „Ämter & Nachfolge“ des AT3-Master-Editors (Schritt N9f). Zeigt aus daten/nachfolge.json je politischem System das Verfahren für
// Herrscher und Ämter, wer absetzen darf und die Amtszeit; Anspruchsarten und Lagergewichte; die Erhaltregeln für Besitz, Verträge, Beziehungen und Spielerzusagen;
// den Prüffall (Ämter getrennt von Personen, jeder Fall mit Ansprüchen, Lagern, Stimmen, Entscheidung und Übergabe, rechnend über nachfolge.js) und den Prüfer.
// Freigabe je Eintrag per Häkchen; „Als Datei speichern“ gibt nachfolge.json fürs Repository aus. Nichts wird im Browser dauerhaft gespeichert.
AT3ED.menue('nachfolge',function(el){
 el.innerHTML='<p class="leise">Wird geholt … der Thron ist noch warm, die Erben schon unterwegs.</p>';
 var Q=['nachfolge','politik','systeme','kulturen','religionen'],D={};
 AT3ED.lade('nachfolge','politik.js').then(function(){return AT3ED.lade('nachfolge','nachfolge.js')}).then(function(){return Promise.all(Q.map(function(q){return AT3ED.lade('nachfolge','daten/'+q+'.json')}))}).then(function(r){
  Q.forEach(function(q,i){D[q]=r[i]});
  var PO=window.AT3POLITIK,NF=window.AT3NACHFOLGE,C=PO.kontext(D.systeme,D.kulturen,D.religionen),K=D.politik,N=JSON.parse(JSON.stringify(D.nachfolge)),geaendert=false,ansicht='systeme';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function nach(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
  function de(l,id){var x=nach(N[l],id);return x?esc(x.de):'<span class="witz">'+esc(id)+'?</span>'}
  function frei(l,x){return '<input type="checkbox" data-frei="'+l+':'+esc(x.id)+'"'+(x.frei?' checked':'')+' style="width:24px;height:24px" title="freigegeben">'}
  function systeme(){return '<p class="leise">Ämter bestehen unabhängig von ihren Inhabern. Je System: wie Herrscher und Ämter weitergegeben werden, wer absetzen darf, wie lange ein Amt dauert (0 = auf Lebenszeit).</p>'+
   '<table class="tabelle"><tr><th></th><th>System</th><th>Nachfolge</th><th>Absetzen</th></tr>'+N.systeme.map(function(s){
    return '<tr><td>'+frei('systeme',s)+'</td><td><b>'+esc(s.de)+'</b><br><small>'+esc(s.amt.stufe)+'</small></td><td>Herrscher: '+de('verfahren',s.herrscher)+'<br>Ämter: '+de('verfahren',s.unter)+'</td><td>'+
     s.absetzung.map(function(a){return de('absetzer',a)}).join(', ')+'<br><small>'+(s.amtszeit?s.amtszeit+' Tage':'Lebenszeit')+'</small></td></tr>'}).join('')+'</table>'+
   '<h3>Verfahren</h3><table class="tabelle"><tr><th></th><th>Verfahren</th><th>Ansprüche</th></tr>'+N.verfahren.map(function(v){
    return '<tr><td>'+frei('verfahren',v)+'</td><td><b>'+esc(v.de)+'</b><br><i>'+esc(v.en)+'</i><br><small>'+esc(v.entscheid)+(v.waehler?' · Wähler: '+esc(v.waehler):'')+(v.anfechtbar?' · anfechtbar':'')+'</small></td><td>'+
     v.ansprueche.map(function(a){return de('anspruchsarten',a)}).join(', ')+'</td></tr>'}).join('')+'</table>'}
  function lagerS(){var L=N.lager;return '<p class="leise">'+esc(L.hinweis)+'</p><h3>Anspruchsarten</h3><table class="tabelle"><tr><th></th><th>Anspruch</th><th>Stärke</th></tr>'+N.anspruchsarten.map(function(a){
    return '<tr><td>'+frei('anspruchsarten',a)+'</td><td><b>'+esc(a.de)+'</b><br><i>'+esc(a.en)+'</i></td><td>'+a.staerke+'</td></tr>'}).join('')+'</table>'+
   '<h3>Lagergewichte je Beziehungsart</h3><table class="tabelle">'+Object.keys(L.gewichte).map(function(k){return '<tr><th>'+esc(k)+'</th><td>'+L.gewichte[k]+'</td></tr>'}).join('')+
   '<tr><th>Schwelle</th><td>'+L.schwelle+'</td></tr><tr><th>Erbstreit ab</th><td>'+String(L.anfechtung).replace('.',',')+' × rechtmäßiger Erbe</td></tr><tr><th>Blutfolge</th><td>'+esc(L.blutfolge.join(' → '))+'</td></tr><tr><th>volljährig ab</th><td>'+L.volljaehrig+'</td></tr></table>'+
   '<h3>Anlässe</h3><table class="tabelle">'+N.anlaesse.map(function(a){return '<tr><td>'+frei('anlaesse',a)+'</td><th>'+esc(a.de)+'</th><td><i>'+esc(a.en)+'</i> · Ereignis '+esc(a.ereignis)+'</td></tr>'}).join('')+'</table>'}
  function erhalt(){var R={amt:'bleibt beim Amt',nachlass:'geht an den Erben',bleibt:'bleibt unverändert',art:'nach Erbregel der Beziehungsart'};
   return '<p class="leise">Beim Wechsel wird alles ausdrücklich geprüft (14.2, I11). Freundschaft geht nie automatisch auf den Erben über; bezahlte Spielerzusagen werden nicht still entwertet.</p>'+
   '<table class="tabelle"><tr><th></th><th>Was</th><th>Regel</th><th>Text</th></tr>'+N.erhalt.map(function(x){return '<tr><td>'+frei('erhalt',x)+'</td><td><b>'+esc(x.de)+'</b></td><td>'+esc(R[x.regel]||x.regel)+'</td><td><i>'+esc(x.en)+'</i></td></tr>'}).join('')+'</table>'+
   '<h3>Beziehungen beim Erbfall (aus politik.json)</h3><table class="tabelle">'+K.beziehungsarten.map(function(a){return '<tr><th>'+esc(a.de)+'</th><td>'+({ja:'geht über',nein:'erlischt',pruefen:'geht über, wird geprüft'}[a.erbe])+(a.id==='familie'?' (der Erbe hat seine eigene Familie)':'')+'</td></tr>'}).join('')+'</table>'}
  function beispiel(){var W=N.beispiel,P={};W.personen.forEach(function(p){P[p.id]=p});function nm(id){return esc(id==='spieler'?'Spieler':P[id]?P[id].name:id||'–')}
   var t=performance.now(),A=NF.ablauf(N,K,W,C),ms=performance.now()-t;
   var h='<p class="leise">'+esc(W.hinweis)+' Tag '+W.tag+'.</p><h3>Ämter vorher</h3><table class="tabelle">'+W.aemter.map(function(a){var b=NF.amtBild(N,W,a.id);
    return '<tr data-amt="'+esc(a.id)+'"><th>'+esc(b.office)+'<br><small class="leise">'+esc(a.herrschaft)+'</small></th><td><i>'+esc(b.held)+' '+esc(b.removed)+'</i><br>'+esc(b.passes)+'</td></tr>'}).join('')+'</table>';
   A.ergebnisse.forEach(function(R,i){var f=W.faelle[i];h+='<div data-fall="'+esc(R.fall)+'" style="border-top:2px solid var(--rand);padding:6px 0"><h3 style="margin:0">'+esc(R.fall)+': '+de('anlaesse',f.anlass)+' · '+esc(R.amt)+'</h3>';
    if(R.abgelehnt){h+='<p class="witz">abgelehnt: '+esc(R.abgelehnt)+'</p></div>';return}
    h+='<p style="margin:2px 0">Verfahren '+de('verfahren',R.verfahren)+(R.waehler&&R.waehler.length?' · Wähler: '+R.waehler.map(nm).join(', '):'')+'</p><table class="tabelle"><tr><th>Anwärter</th><th>Anspruch</th><th>Lager</th><th>Stärke</th>'+(R.verfahren==='wahl'||R.verfahren==='weihe'?'<th>Stimmen</th>':'')+'</tr>'+
     R.kandidaten.map(function(c){return '<tr><td>'+(c.person===R.neu?'<b>'+nm(c.person)+'</b>':nm(c.person))+'</td><td>'+c.ansprueche.map(function(a){return de('anspruchsarten',a)}).join(', ')+' ('+c.anspruch+')</td><td>'+
      (c.mitglieder.map(nm).join(', ')||'–')+(c.zusage?' · Spielerzusage +'+c.zusage:'')+'</td><td>'+c.staerke+'</td>'+(c.stimmen!=null?'<td>'+c.stimmen+'</td>':'')+'</tr>'}).join('')+'</table>';
    h+='<p style="margin:2px 0"><b>Neu: '+nm(R.neu)+'</b>'+(R.umstritten?' · <span class="witz">Erbstreit: '+nm(R.herausforderer)+' erkennt das nicht an</span>':'')+(R.vakant?' · Amt bleibt frei':'')+'</p>';
    var U=R.uebergabe,z=[];if(U.erbe||U.heimfall)z.push('Nachlass an '+(U.erbe?nm(U.erbe):'Amt '+esc(U.heimfall)));
    U.besitz.forEach(function(b){var x=nach(W.besitz,b.id);z.push(esc(x.name)+' → '+(b.regel==='amt'?'bleibt beim Amt ('+nm(b.zu)+')':nm(b.zu)))});
    U.vertraege.forEach(function(v){var x=nach(W.vertraege,v.id);z.push(esc(x.name)+' → '+(v.regel==='amt'?'bindet '+nm(v.bindet):'an '+nm(v.zu))+(v.spieler?' (dein Vertrag bleibt gültig)':''))});
    if(U.beziehungen.erbt.length)z.push('erbt: '+U.beziehungen.erbt.map(function(b){return esc(b.art)+' '+nm(b.von)+'→'+nm(b.zu)}).join(', '));
    if(U.beziehungen.pruefen.length)z.push('geprüft: '+U.beziehungen.pruefen.map(function(b){return esc(b.art)+' '+nm(b.von)+'→'+nm(b.zu)}).join(', '));
    var fr=U.beziehungen.erlischt.filter(function(b){return b.art!=='familie'});if(fr.length)z.push('erlischt: '+fr.map(function(b){return esc(b.art)+' '+nm(b.von)+'→'+nm(b.zu)}).join(', '));
    U.zusagen.forEach(function(x){z.push('Zusage '+esc(x.id)+': '+(x.status==='erfuellt'?'erfüllt ('+esc(x.wirkung)+', '+(x.gewonnen?'gewonnen':'nicht gewonnen')+')':x.status==='pausiert'?'pausiert, '+x.frei+' frei, neue Entscheidung':'läuft weiter, bindet '+nm(x.bindet)))});
    h+='<ul style="margin:2px 0">'+z.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>'});
   var Fw=NF.pruefeWelt(N,K,A.welt,C).fehler.concat(NF.pruefeUebergabe(W,A.welt));
   return h+'<p>Alle Fälle gerechnet in '+ms.toFixed(1).replace('.',',')+' ms · Welt danach: '+(Fw.length?'<span class="witz">'+Fw.length+' Fehler</span>':'<span style="color:var(--gut)">stimmig</span>')+'</p>'}
  function pruefer(){var t=performance.now(),Pk=NF.pruefen(N,K,C),Pw=NF.pruefeWelt(N,K,N.beispiel,C),A=NF.ablauf(N,K,N.beispiel,C),Pa=NF.pruefeWelt(N,K,A.welt,C).fehler.concat(NF.pruefeUebergabe(N.beispiel,A.welt)),ms=performance.now()-t,F=Pk.fehler.concat(Pw.fehler,Pa);
   return '<p>'+Pk.zahlen.systeme+' Systeme · '+Pk.zahlen.verfahren+' Verfahren · '+Pk.zahlen.anlaesse+' Anlässe · '+Pk.zahlen.anspruchsarten+' Anspruchsarten · Prüffall '+Pw.zahlen.aemter+' Ämter, '+Pw.zahlen.personen+' Personen, '+Pw.zahlen.faelle+' Fälle · geprüft in '+ms.toFixed(1).replace('.',',')+' ms</p>'+
    (F.length?'<p class="witz">'+F.length+' Fehler:</p><ul>'+F.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':
     '<p style="color:var(--gut)">Keine Fehler. Jedes System regelt Erbe, Wahl oder Ernennung und wer absetzen darf; Ämter bleiben, wenn Menschen gehen; nach jedem Wechsel ist nichts verloren oder doppelt, dein Besitz und deine Verträge bleiben.</p>')+
    (Pk.hinweise.length?'<p>'+Pk.hinweise.length+' Hinweise:</p><ul>'+Pk.hinweise.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':'')}
  function speichern(){var b=new Blob([PO.alsText(N)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='nachfolge.json';
   document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},0)}
  function zeichne(){var A=[['systeme','Systeme',N.systeme.length],['lager','Ansprüche & Lager',N.anspruchsarten.length],['erhalt','Erhalt',N.erhalt.length],['beispiel','Prüffall',N.beispiel.faelle.length],['pruefer','Prüfer']];
   var h='<p>'+A.map(function(a){return '<button class="knopf klein'+(a[0]===ansicht?' an':'')+'" data-ansicht="'+a[0]+'">'+a[1]+(a[2]?' ('+a[2]+')':'')+'</button>'}).join(' ')+'</p>';
   h+=ansicht==='systeme'?systeme():ansicht==='lager'?lagerS():ansicht==='erhalt'?erhalt():ansicht==='beispiel'?beispiel():pruefer();
   h+='<p><button class="knopf" id="nSpeichern">Als Datei speichern<small>nachfolge.json fürs Repository'+(geaendert?' · geändert':'')+'</small></button> <button class="knopf" id="nZurueck">Zurücksetzen</button></p>';
   el.innerHTML=h;
   [].forEach.call(el.querySelectorAll('[data-ansicht]'),function(b){b.onclick=function(){ansicht=b.dataset.ansicht;zeichne()}});
   [].forEach.call(el.querySelectorAll('[data-frei]'),function(c){c.onchange=function(){var p=c.dataset.frei.split(':'),x=nach(N[p[0]],p.slice(1).join(':'));if(x){x.frei=c.checked;geaendert=true;zeichne()}}});
   el.querySelector('#nSpeichern').onclick=speichern;
   el.querySelector('#nZurueck').onclick=function(){N=JSON.parse(JSON.stringify(D.nachfolge));geaendert=false;zeichne()}}
  zeichne();
 }).catch(function(e){el.innerHTML='<p class="witz">Thronakte nicht lesbar: '+String(e.message).replace(/</g,'&lt;')+'</p>'})});
