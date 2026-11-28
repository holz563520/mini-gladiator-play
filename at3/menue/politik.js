// WAS DIE DATEI TUT: Menü „Ziele & Beziehungen“ des AT3-Master-Editors (Schritt N9e). Zeigt die Kataloge aus daten/politik.json (Zielarten mit Anlass, Mitteln,
// Hindernissen und nächsten Handlungen; Beziehungsarten mit Richtung, Bereichen, Hebel und Erbe; Ereignisarten mit Rollen und Folgen; getrennte Zugehörigkeiten),
// den Prüffall (Personen mit Rang und tatsächlichem Einfluss, Kurzbild „Wants / Remembers / Can be influenced through“) und den Prüfer (politik.js).
// Freigabe je Eintrag per Häkchen; „Als Datei speichern“ gibt politik.json fürs Repository aus. Nichts wird im Browser dauerhaft gespeichert.
AT3ED.menue('politik',function(el){
 el.innerHTML='<p class="leise">Wird geholt … die Höflinge flüstern noch, wer wem was schuldet.</p>';
 var Q=['politik','systeme','kulturen','religionen'],D={};
 Promise.all([AT3ED.lade('politik','politik.js')].concat(Q.map(function(q){return AT3ED.lade('politik','daten/'+q+'.json')}))).then(function(r){
  Q.forEach(function(q,i){D[q]=r[i+1]});
  var PO=window.AT3POLITIK,C=PO.kontext(D.systeme,D.kulturen,D.religionen),K=JSON.parse(JSON.stringify(D.politik)),geaendert=false,ansicht='ziele';
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function nach(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
  function de(l,id){var x=nach(K[l],id);return x?esc(x.de):'<span class="witz">'+esc(id)+'?</span>'}
  function des(l,L){return (L||[]).map(function(x){return de(l,x)}).join(', ')||'–'}
  function frei(l,x){return '<input type="checkbox" data-frei="'+l+':'+esc(x.id)+'"'+(x.frei?' checked':'')+' style="width:24px;height:24px" title="freigegeben">'}
  function ziele(){return '<p class="leise">Jede politisch aktive Person hat ein Ziel aus dieser Liste (14.2). Neu bewertet wird nur bei den genannten Ereignissen, nicht in jedem Bild.</p>'+
   K.zielarten.map(function(z){return '<div style="border-top:2px solid var(--rand);padding:6px 0"><h3 style="margin:0">'+frei('zielarten',z)+' '+esc(z.de)+'</h3><p style="margin:2px 0"><i>'+esc(z.en)+'</i></p><table class="tabelle">'+
    '<tr><th>Anlass</th><td>'+z.anlaesse.map(function(a){return nach(K.lagen,a)?de('lagen',a):de('ereignisarten',a)}).join(', ')+'</td></tr>'+
    '<tr><th>Mittel</th><td>'+des('mittel',z.mittel)+'</td></tr><tr><th>Hindernisse</th><td>'+des('hindernisse',z.hindernisse)+'</td></tr>'+
    '<tr><th>Handlungen</th><td>'+des('handlungen',z.handlungen)+'</td></tr><tr><th>Kultur neigt dazu</th><td>'+esc((z.neigung||[]).join(', ')||'–')+'</td></tr>'+
    '<tr><th>Neu bewerten bei</th><td>'+des('ereignisarten',z.neu)+'</td></tr></table></div>'}).join('')}
  function beziehungen(){var ERBE={ja:'geht aufs Erbe über',nein:'erlischt beim Erben','pruefen':'wird beim Erbfall geprüft'};
   return '<p class="leise">Beziehungen quer durch die Zweige, gerichtet wo nötig (A vertraut B, B misstraut A). Hebel: wer daraus Einfluss gewinnt (Gewicht = Vorschlag).</p>'+
    '<h3>Getrennte Zugehörigkeiten</h3><table class="tabelle">'+K.zugehoerigkeiten.map(function(z){return '<tr><td>'+frei('zugehoerigkeiten',z)+'</td><th>'+esc(z.de)+'</th><td>'+esc(z.quelle)+'</td></tr>'}).join('')+'</table>'+
    '<h3>Beziehungsarten</h3><table class="tabelle"><tr><th></th><th>Art</th><th>Richtung</th><th>Bereiche</th><th>Hebel</th><th>Erbe</th></tr>'+K.beziehungsarten.map(function(a){
     return '<tr><td>'+frei('beziehungsarten',a)+'</td><td><b>'+esc(a.de)+'</b><br><i>'+esc(a.en)+'</i></td><td>'+(a.gerichtet?'gerichtet':'beidseitig')+(a.rollen?'<br>Rollen: '+esc(Object.keys(a.rollen).join(', ')):'')+'</td><td>'+des('bereiche',a.bereiche)+
      '</td><td>'+(a.hebel?esc(a.hebel)+' +'+a.einfluss+'<br><i>'+esc(a.ueber)+'</i>':'–')+'</td><td>'+esc(ERBE[a.erbe]||a.erbe)+'</td></tr>'}).join('')+'</table>'}
  function ereignisse(){return '<p class="leise">Ereignisse brauchen Beteiligte, Anlass, Tag, Ort und Folgen (14.1, I00). Naturereignisse brauchen keinen Anlass; feindliche nie gegen den Spieler.</p>'+
   '<table class="tabelle"><tr><th></th><th>Ereignis</th><th>Rollen</th><th>Folgen</th><th>Art</th></tr>'+K.ereignisarten.map(function(e){
    return '<tr><td>'+frei('ereignisarten',e)+'</td><td><b>'+esc(e.de)+'</b><br><i>'+esc(e.en)+'</i></td><td>'+esc(e.rollen.join(', '))+'</td><td>'+esc(e.folgen.join(', '))+'</td><td>'+
     [e.natur?'Natur':'',e.feindlich?'feindlich':'',e.erinnerung?'Erinnerung':''].filter(Boolean).join(', ')+'</td></tr>'}).join('')+'</table>'+
   '<p><b>Spielerschutz (I00):</b> '+esc(K.schutz.regel)+'</p>'}
  function beispiel(){var W=K.beispiel,P={};W.personen.forEach(function(p){P[p.id]=p});
   function nm(id){return esc(P[id]?P[id].name:id)}
   return '<p class="leise">'+esc(W.hinweis)+' Tag '+W.tag+'.</p>'+W.personen.map(function(p){var kb=PO.kurzbild(K,W,p.id),ku=nach(D.kulturen.kulturkreise,p.kultur)||D.kulturen.kulturkreise[p.kultur-1],
     re=nach(D.religionen.religionen,p.religion),rg=PO.rang(K,C,p),ei=PO.einfluss(K,C,W,p.id);
    return '<div data-person="'+esc(p.id)+'" style="border-top:2px solid var(--rand);padding:6px 0"><h3 style="margin:0">'+esc(p.name)+' <small class="leise">'+esc(p.amt?p.amt.stufe:'')+'</small></h3>'+
     '<p style="margin:2px 0"><i>'+esc(kb.wants)+'</i><br><i>'+esc(kb.remembers)+'</i><br><i>'+esc(kb.influence)+'</i></p><table class="tabelle">'+
     '<tr><th>Zugehörigkeit</th><td>Kultur '+esc(ku?ku.en:p.kultur)+' · Glaube '+esc(re?re.en:p.religion)+' · Herrschaft '+esc(p.herrschaft)+' · Haus '+esc(p.familie||'–')+'</td></tr>'+
     '<tr><th>Rang / Einfluss</th><td>'+rg+' / <b'+(ei-rg>=20?' style="color:var(--gut)"':'')+'>'+ei+'</b></td></tr>'+
     '<tr><th>Ziel</th><td>'+de('zielarten',p.ziel.art)+' · Mittel '+des('mittel',p.ziel.mittel)+' · Hindernis '+des('hindernisse',p.ziel.hindernisse)+' · nächste Handlung '+de('handlungen',p.ziel.naechste)+'</td></tr></table></div>'}).join('')+
    '<h3>Beziehungen im Prüffall</h3><table class="tabelle"><tr><th>von</th><th>Art</th><th>zu</th><th>Bereich</th><th>Stärke</th></tr>'+W.beziehungen.map(function(b){
     return '<tr><td>'+nm(b.von)+'</td><td>'+de('beziehungsarten',b.art)+(b.rolle?' ('+esc(b.rolle)+')':'')+(b.geheim?' · geheim':'')+'</td><td>'+nm(b.zu)+'</td><td>'+de('bereiche',b.bereich)+'</td><td>'+b.wert+'</td></tr>'}).join('')+'</table>'}
  function pruefer(){var t=performance.now(),Pk=PO.pruefen(K,C),Pw=PO.pruefeWelt(K,K.beispiel,C),ms=performance.now()-t,F=Pk.fehler.concat(Pw.fehler);
   return '<p>'+Pk.zahlen.zielarten+' Zielarten · '+Pk.zahlen.beziehungsarten+' Beziehungsarten · '+Pk.zahlen.ereignisarten+' Ereignisarten · '+Pk.zahlen.handlungen+' Handlungen · Prüffall '+
    Pw.zahlen.personen+' Personen, '+Pw.zahlen.beziehungen+' Beziehungen, '+Pw.zahlen.ereignisse+' Ereignisse · geprüft in '+ms.toFixed(1).replace('.',',')+' ms</p>'+
    (F.length?'<p class="witz">'+F.length+' Fehler:</p><ul>'+F.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':
     '<p style="color:var(--gut)">Keine Fehler. Jedes Ziel hat Anlass, Mittel und eine nächste Handlung, jede Beziehung passt in ihren Bereich, kein Ereignis ohne Ursache, der Spieler bleibt geschützt.</p>')+
    (Pk.hinweise.length?'<p>'+Pk.hinweise.length+' Hinweise:</p><ul>'+Pk.hinweise.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':'')}
  function speichern(){var b=new Blob([PO.alsText(K)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='politik.json';
   document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},0)}
  function zeichne(){var A=[['ziele','Ziele',K.zielarten.length],['beziehungen','Beziehungen',K.beziehungsarten.length],['ereignisse','Ereignisse',K.ereignisarten.length],['beispiel','Prüffall',K.beispiel.personen.length],['pruefer','Prüfer']];
   var h='<p>'+A.map(function(a){return '<button class="knopf klein'+(a[0]===ansicht?' an':'')+'" data-ansicht="'+a[0]+'">'+a[1]+(a[2]?' ('+a[2]+')':'')+'</button>'}).join(' ')+'</p>';
   h+=ansicht==='ziele'?ziele():ansicht==='beziehungen'?beziehungen():ansicht==='ereignisse'?ereignisse():ansicht==='beispiel'?beispiel():pruefer();
   h+='<p><button class="knopf" id="pSpeichern">Als Datei speichern<small>politik.json fürs Repository'+(geaendert?' · geändert':'')+'</small></button> <button class="knopf" id="pZurueck">Zurücksetzen</button></p>';
   el.innerHTML=h;
   [].forEach.call(el.querySelectorAll('[data-ansicht]'),function(b){b.onclick=function(){ansicht=b.dataset.ansicht;zeichne()}});
   [].forEach.call(el.querySelectorAll('[data-frei]'),function(c){c.onchange=function(){var p=c.dataset.frei.split(':'),x=nach(K[p[0]],p.slice(1).join(':'));if(x){x.frei=c.checked;geaendert=true;zeichne()}}});
   el.querySelector('#pSpeichern').onclick=speichern;
   el.querySelector('#pZurueck').onclick=function(){K=JSON.parse(JSON.stringify(D.politik));geaendert=false;zeichne()}}
  zeichne();
 }).catch(function(e){el.innerHTML='<p class="witz">Hofakte nicht lesbar: '+String(e.message).replace(/</g,'&lt;')+'</p>'})});
