// WAS DIE DATEI TUT: Menü „Deal with it“ des AT3-Master-Editors (Schritt N10a1). Knopf „Deal with it“ an jedem Ziel der Prüfwelt (Person, Gruppe, Gebäude, Ort):
// Handlungsmenü (höchstens 5, bereite zuerst), Beratersatz mit Preis und Dauer, „Do it“ wendet die Folgen an; daneben Rangordnung und Ortsbilanz mit Änderungen,
// Spieltag weiter (Gerüchte und Gefälligkeiten laufen ab). Dazu Katalog der Handlungen, Gerüchtarten, Prüffall und Prüfer (handlungen.js). Freigabe per Häkchen,
// „Als Datei speichern“ gibt handlungen.json fürs Repository aus. Nichts wird im Browser dauerhaft gespeichert. Notausschalter ?dealWithIt=0 (Menü fehlt).
AT3ED.menue('handlungen',function(el){
 el.innerHTML='<p class="leise">Wird geholt … die Geldbeutel klimpern schon.</p>';
 var Q=['handlungen','nachfolge','politik','systeme','kulturen','religionen','handlungen-n10d','handlungen-n10d2','handlungen-n10d3','handlungen-n10d4','lupanar','lupanarbuch'],D={};
 AT3ED.lade('handlungen','politik.js').then(function(){return AT3ED.lade('handlungen','nachfolge.js')}).then(function(){return AT3ED.lade('handlungen','hundehatz.js')}).then(function(){return AT3ED.lade('handlungen','handlungen.js')}).then(function(){return AT3ED.lade('handlungen','handlungen-n10d.js')}).then(function(){return AT3ED.lade('handlungen','handlungen-n10d2.js')}).then(function(){return AT3ED.lade('handlungen','handlungen-n10d3.js')}).then(function(){return AT3ED.lade('handlungen','handlungen-n10d4.js')}).then(function(){return AT3ED.lade('handlungen','lupanar.js')}).then(function(){return AT3ED.lade('handlungen','lupanarbuch.js')})   // N10d1: Erpressen, Anwerben
 .then(function(){return Promise.all(['stadtfigur.js','kampfanschluss.js'].map(function(f){return AT3ED.lade('handlungen',f)}))}).then(function(){return AT3ED.lade('handlungen','angriff.js')}).then(function(){return AT3ED.lade('handlungen','menue/angriff.js')})   // N10b1 Angreifen
 .then(function(){return Promise.all(Q.map(function(q){return AT3ED.lade('handlungen','daten/'+q+'.json')}))}).then(function(r){
  Q.forEach(function(q,i){D[q]=r[i]});
  var PO=window.AT3POLITIK,HD=window.AT3HANDLUNG,C=PO.kontext(D.systeme,D.kulturen,D.religionen),K=D.politik,N=D.nachfolge,H=JSON.parse(JSON.stringify(D.handlungen)),
   AG=window.AT3ANGRIFF,AE=window.AT3ED_ANGRIFF,X10=window.AT3HANDLUNG_N10D,_v=X10&&X10.verbinden(H,D['handlungen-n10d']),X12=window.AT3HANDLUNG_N10D2,_v2=X12&&X12.verbinden(H,D['handlungen-n10d2']),X13=window.AT3HANDLUNG_N10D3,_v3=X13&&X13.verbinden(H,D['handlungen-n10d3']),X14=window.AT3HANDLUNG_N10D4,_v5=X14&&X14.verbinden(H,D['handlungen-n10d4']),LB=window.AT3LUPBUCH&&!window.AT3LUPBUCH.AUS?window.AT3LUPBUCH:null,_v4=LB&&LB.verbinden(H,D.lupanarbuch,D.lupanar),geaendert=false,ansicht='knopf',W=neueWelt(),W0=W,wahl='person:p13',offenM=false,auf=null,meldung='';
  function neueWelt(){C.kampf=true;return AG?AG.welt(HD,H,N,K,C):HD.welt(H,N,K,C)}   // N10b1: Lage der Orte, Heim, Profile; Kampf im Editor möglich
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function nach(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
  function frei(l,x){return '<input type="checkbox" data-frei="'+l+':'+esc(x.id)+'"'+(x.frei?' checked':'')+' style="width:24px;height:24px" title="freigegeben">'}
  function zielVon(s){var i=s.indexOf(':');return{art:s.slice(0,i),id:s.slice(i+1)}}
  function name(id){if(id==='spieler')return'dir';var p=nach(W.personen,id)||nach(W.orte,id)||nach(W.gruppen,id)||nach(W.gebaeude,id)||nach(W.aemter,id);return p?(p.name||p.stufe):id}
  function folgeText(f){var w=(f.wert>0?'+':'')+f.wert;switch(f.art){
   case'gold':return 'Gold '+w;case'ruf':return 'Ruf '+esc(name(f.ziel))+' '+w;case'haltung':return 'Haltung '+esc(name(f.ziel))+' '+w;
   case'beziehung':return f.aendern?'Beziehung '+esc(name(f.von))+' → '+esc(name(f.zu))+' ('+esc(f.bez)+') '+w:'Neu: '+esc(name(f.von))+' → '+esc(name(f.zu))+' '+esc(f.bez)+' '+f.wert+' bis Tag '+f.bis;
   case'ortsbilanz':return esc(name(f.ziel))+': '+f.feld+' '+w+' bis Tag '+f.bis;
   case'wissen':return 'Glauben es: '+f.kennt.map(function(k){return esc(name(k.person))+' '+k.glaube}).join(', ')+' (bis Tag '+f.bis+')';
   case'stillstand':return 'Steht still: '+esc(f.ziel)+' bis Tag '+f.bis;case'markt':return 'Markt '+esc(name(f.ziel))+': '+esc(f.ware||f.gruppe)+' '+(f.menge?f.menge+' Vorrat':f.anteil+' % Angebot bis Tag '+f.bis);   // N10d2
   case'ladung':return 'Ladung weg: '+esc(f.ziel)+' ('+(f.weg||[]).map(function(x){return x.menge+' '+esc(x.ware)}).join(', ')+')';
   case'entfuehrt':return 'Entführt: '+esc(name(f.ziel))+' (Weg '+f.code+')';case'rekrut':return 'Rekrut im eigenen Ludus: '+esc(f.name)+', '+f.alter+' Jahre, aus '+esc(name(f.ort));   // N10d3a
   case'tod':return (f.verschleppt?'Verschleppt: ':'Tot: ')+esc(name(f.ziel));case'nachfolger':return esc(name(f.ziel))+': '+(f.wert?esc(name(f.wert)):'bleibt frei');default:return esc(f.art)}}
  function zielListe(){var o=[];W.personen.forEach(function(p){if(!(p.tot>0&&p.tot<=W.tag))o.push(['person:'+p.id,'Person · '+p.name+(p.spieler?' (deine)':'')])});
   W.gruppen.forEach(function(g){o.push(['gruppe:'+g.id,'Gruppe · '+g.name])});W.gebaeude.forEach(function(g){o.push(['gebaeude:'+g.id,'Gebäude · '+g.name])});
   W.orte.forEach(function(g){o.push(['ort:'+g.id,'Ort · '+g.name])});(W.karawanen||[]).forEach(function(g){o.push(['karawane:'+g.id,'Karawane · '+g.name])});   // N10c
   (W.aussenposten||[]).forEach(function(g){o.push(['aussenposten:'+g.id,'Außenposten · '+g.name])});   // N10d2
   return '<select id="hZiel" style="font-size:16px;max-width:100%">'+o.map(function(x){return '<option value="'+esc(x[0])+'"'+(x[0]===wahl?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select>'}
  function tabellen(){var R=HD.rangordnung(K,W,C),R0={};HD.rangordnung(K,W0,C).forEach(function(x){R0[x.id]=x});
   function d(a,b){return a===b?'':' <small class="witz">('+(a>b?'+':'')+(a-b)+')</small>'}
   var h='<h3>Rangordnung</h3><table class="tabelle"><tr><th>Person</th><th>Rang</th><th>Einfluss</th><th>Ruf</th><th>Haltung</th></tr>'+R.map(function(x){var y=R0[x.id]||x;
    return '<tr><td><b>'+esc(x.name)+'</b><br><small>'+esc(x.amt)+'</small></td><td>'+x.rang+'</td><td>'+x.einfluss+'</td><td>'+x.ruf+d(x.ruf,y.ruf)+'</td><td>'+x.haltung+d(x.haltung,y.haltung)+'</td></tr>'}).join('')+'</table>';
   h+='<h3>Ortsbilanz</h3><table class="tabelle"><tr><th>Ort</th><th>Einw.</th><th>Wohlst.</th><th>Stimm.</th><th>Handel</th></tr>'+W.orte.map(function(o){var b=HD.ortsbilanz(H,W,o.id),a=HD.ortsbilanz(H,W0,o.id,W.tag);
    return '<tr><td><b>'+esc(o.name)+'</b></td><td>'+b.einwohner+d(b.einwohner,a.einwohner)+'</td><td>'+b.wohlstand+d(b.wohlstand,a.wohlstand)+'</td><td>'+b.stimmung+d(b.stimmung,a.stimmung)+'</td><td>'+b.handel+d(b.handel,a.handel)+'</td></tr>'}).join('')+'</table>';
   if(W.geruechte.length)h+='<p class="leise">Laufende Gerüchte: '+W.geruechte.map(function(g){return esc(g.art)+' über '+esc(name(g.ziel))+' (bis Tag '+g.bis+', '+g.kennt.length+' glauben es)'}).join('; ')+'</p>';
   var St=(W.stillstand||[]).filter(function(e){return e.bis>W.tag}),Mk=W.markt||[];   // N10d2: Stillstand und Marktfolgen der Prüfwelt
   if(St.length)h+='<p class="leise">Steht still: '+St.map(function(e){return esc(e.ziel)+' bis Tag '+e.bis}).join('; ')+'</p>';
   if(Mk.length)h+='<p class="leise">Marktfolgen: '+Mk.map(function(e){return esc(name(e.ort))+' '+esc(e.ware||e.gruppe)+' '+(e.menge?e.menge+' Vorrat':e.anteil+' % Angebot bis Tag '+e.bis)}).join('; ')+'</p>';
   return h}
  function knopf(){var z=zielVon(wahl),M=HD.menue(H,K,W,C,z),h='<p class="leise">Prüfwelt aus dem Prüffall „Ämter & Nachfolge“, Tag '+W.tag+' · dein Gold: <b id="hGold">'+W.spieler.gold+'</b></p>'+
    '<p>'+zielListe()+'</p><p><button class="knopf" id="hDeal">Deal with it</button></p>';
   if(offenM){h+='<div id="hMenue">'+M.map(function(m){return '<p><button class="knopf klein'+(auf&&auf.handlung===m.id?' an':'')+'" data-h="'+m.id+'"'+(m.stand==='bereit'?'':' disabled')+'>'+esc(m.en)+
     '<small>'+(m.stand==='bereit'?esc(m.kurz):m.stand==='kommt'?'kommt mit '+esc(m.schritt):esc(m.grundEn))+'</small></button></p>'}).join('')+'</div>';
    if(auf&&auf.handlung==='geruecht')h+='<p>'+HD.arten(H,z.art).map(function(a){return '<button class="knopf klein'+(auf.art===a.id?' an':'')+'" data-art="'+a.id+'">'+esc(a.de)+'</button>'}).join(' ')+'</p>';
    if(auf&&auf.handlung==='entfuehren'&&X13&&H.n10d3)h+='<p>'+X13.wege(H).map(function(a){return '<button class="knopf klein'+(auf.art===a.id?' an':'')+'" data-art="'+a.id+'">'+esc(a.de)+'</button>'}).join(' ')+'</p>';   // N10d3a: Weg wählen
    if(auf&&LB&&LB.IDS.indexOf(auf.handlung)>=0)h+='<p>'+LB.wege(H,auf.handlung).map(function(a){return '<button class="knopf klein'+(auf.art===a.id?' an':'')+'" data-art="'+a.id+'">'+esc(a.de)+'</button>'}).join(' ')+'</p>';   // N10e3a: Einladen und Druck aus dem Buch
    if(auf&&auf.handlung==='angreifen'&&AE)h+=AE.html(angriffKontext());   // N10b1
    else if(auf){var V=HD.vorschau(H,K,W,C,auf);h+='<div class="karte" id="hVorschau"><p><i>'+esc(V.satz)+'</i></p>'+(V.ok&&auf.handlung==='hunde'?hatzText(auf):'')+(V.ok?'<ul>'+V.folgen.map(function(f){return '<li>'+folgeText(f)+'</li>'}).join('')+'</ul><p><button class="knopf" id="hTun">Do it</button></p>':'')+'</div>'}}
   if(meldung)h+='<p id="hMeldung" style="color:var(--gut)">'+meldung+'</p>'+(angriffErg&&AE?AE.bericht(angriffErg,esc):'');
   h+='<p><button class="knopf klein" id="hTag">Spieltag +1</button> <button class="knopf klein" id="hWelt">Prüfwelt neu</button></p>'+tabellen();
   if(W.protokoll.length)h+='<h3>Getan</h3><ul>'+W.protokoll.map(function(p){return '<li>Tag '+p.tag+': '+esc(p.satz)+'</li>'}).join('')+'</ul>';return h}
  // N10c: Hunde hetzen. Meute und Verteidiger zeigen; „Do it“ lässt erst im Kampfkern kämpfen (kampfanschluss.js, 1.0 unverändert), dann wirken die Folgen.
  function hatzHilfe(){return{ziel:HD.ziel,lebt:function(p,t){return !(p.tot>0&&p.tot<=t)},rangVon:function(k,w,c,id){var r=0;(w.aemter||[]).forEach(function(a){if(a.inhaber===id)r=Math.max(r,PO.rang(k,c,{amt:a}))});return r}}}
  function hatzText(a){var HH=window.AT3HUNDEHATZ,A=HH.aufstellung(H,K,W,C,a,hatzHilfe());
   return '<p class="leise" id="hMeute">Meute: '+A.hunde.map(function(d){return esc(d.name)+' (Stufe '+d.stufe+')'}).join(', ')+'<br>Gegen: '+A.verteidiger.map(function(v){return esc(v.name)+' (Stufe '+v.stufe+')'}).join(', ')+
    '<br>Zugesichert: die Hatz. Offen: was der Kampf im Kampfkern ergibt.</p>'}
  function hatz(a){var HH=window.AT3HUNDEHATZ,v=(location.search.match(/[?&]v=([^&]*)/)||[])[1]||'';meldung='Die Hunde laufen … der Kampfkern rechnet.';zeichne();
   return AT3ED.lade('handlungen','kampfanschluss.js').then(function(){var KA=window.AT3Kampf;KA.starteKern('',v);
    return HH.kaempfe(H,K,W,C,a,hatzHilfe(),KA,{erzeuge:function(w){return KA.erzeuge(w,'',v)},rechne:function(x){return KA.rechne(x,'',v)}})})
   .then(function(k){a.kampf=k;var R=HD.ausfuehren(H,N,K,W,C,a);if(R.ok){W=R.welt;meldung='Done. '+esc(HH.bericht(H,k).join(' '))+' <small>(Kampf '+Math.round(k.rechenMs)+' ms)</small>'}else meldung=esc(R.satz);zeichne()},
    function(e){meldung='<span class="witz">Kampfkern: '+esc(e.message)+'</span>';zeichne()})}
  function katalog(){return '<p class="leise">'+esc(H.menue.hinweis)+'</p><table class="tabelle"><tr><th></th><th>Handlung</th><th>Ziele</th></tr>'+H.handlungen.map(function(x){
    return '<tr><td>'+frei('handlungen',x)+'</td><td><b>'+esc(x.de)+'</b> '+(x.aktiv?'<small style="color:var(--gut)">aktiv</small>':'<small>'+esc(x.schritt)+'</small>')+'<br><i>'+esc(x.en)+'</i><br><small>'+esc(x.en_kurz)+'</small></td><td>'+
     x.ziele.map(function(z){var a=nach(H.zielarten,z);return a?esc(a.de):'<span class="witz">'+esc(z)+'?</span>'}).join(', ')+(x.braucht?'<br><small>braucht '+esc(x.braucht)+'</small>':'')+'</td></tr>'}).join('')+'</table>'+
   '<h3>Bestechen</h3><p class="leise">'+esc(H.bestechen.hinweis)+'</p><p>Grund '+H.bestechen.grund+' · je Rangpunkt '+H.bestechen.jeRang+' · '+H.bestechen.vermoegenProzent+' % vom Vermögen · Gefälligkeit '+H.bestechen.wert+' für '+H.bestechen.tage+' Tage · Haltung +'+H.bestechen.haltung+'</p>'+
   (H.n10d?'<h3>Erpressen und Anwerben (N10d1, handlungen-n10d.json)</h3><p class="leise">'+esc(H.n10d.erpressen.hinweis)+'</p><p class="leise">'+esc(H.n10d.anwerben.hinweis)+'</p><p class="leise">'+esc(H.n10d.geheimnis.hinweis)+'</p><p>Geheimnisse ('+H.n10d.geheimnis.anteil+' % der Leute): '+H.n10d.geheimnis.arten.map(function(a){return esc(a.de)}).join(' · ')+'</p>':'')+
   (H.n10d2?'<h3>Sabotage und Überfall (N10d2, handlungen-n10d2.json)</h3><p class="leise">'+esc(H.n10d2.sabotage.hinweis)+'</p><p class="leise">'+esc(H.n10d2.ueberfall.hinweis)+'</p>'+   // N10d2
    '<p>Sabotage: '+['gebaeude','aussenposten','ort'].map(function(z){var c=H.n10d2.sabotage[z];return z+' '+c.grund+' Gold, '+c.tage+' Tage, steht '+c.stillstand+' Tage still'}).join(' · ')+'<br>Überfall: '+H.n10d2.ueberfall.grund+' + '+H.n10d2.ueberfall.jeWache+' je Wache, Hehler '+H.n10d2.ueberfall.hehlerProzent+' %</p>':'')+
   (H.n10d3?'<h3>Entführen (N10d3, handlungen-n10d3.json)</h3><p class="leise">'+esc(H.n10d3.entfuehren.hinweis)+'</p><p>Preis '+H.n10d3.entfuehren.grund+' + '+H.n10d3.entfuehren.jeRang+' je Rangpunkt · ab '+H.n10d3.entfuehren.alterMin+' Jahren · bis Rang '+H.n10d3.entfuehren.rangMax+' · Ort '+H.n10d3.entfuehren.ortSperre+' Tage wachsam</p><ul>'+   // N10d3a
    H.n10d3.wege.map(function(w){return '<li><b>'+esc(w.de)+'</b>: '+esc(w.hinweis)+'</li>'}).join('')+'</ul>'+((W.ludus||[]).length?'<p>Im eigenen Ludus (Prüfwelt): '+W.ludus.map(function(x){return esc(x.name)+' aus '+esc(name(x.ort))}).join(', ')+'</p>':''):'')+
   (H.n10d4?'<h3>Anfixen (N10d4/N15e4b, handlungen-n10d4.json)</h3><p class="leise">'+esc(H.n10d4.anfixen.hinweis)+'</p><ul>'+H.n10d4.wege.map(function(w){return '<li><b>'+esc(w.de)+'</b>: '+w.preis+' Gold, Suchtstärke '+w.staerke+'</li>'}).join('')+'</ul>':'')+   // N15e4b
   lupanar()+   // N10e2a
   lupbuch()+   // N10e3a
   '<h3>Folgenarten</h3><ul>'+H.folgenarten.map(function(f){return '<li>'+esc(f.de)+'</li>'}).join('')+'</ul><p class="leise">'+esc(H.schutz.regel)+'</p>'}
  function lupanar(){var LU=window.AT3LUPANAR,DL=D.lupanar;if(!LU||LU.AUS||!DL)return '';var B=LU.pruefeBeispiel(DL,HD,H,N,K,C);   // N10e2a: Gäste und Geheimnisse (lupanar.json)
   return '<h3>Lupanar: Gäste und Geheimnisse (N10e2a, lupanar.json)</h3><p class="leise">'+esc(DL.hinweis)+'</p><p class="leise">'+esc(DL.gaeste.hinweis)+'</p><p class="leise">'+esc(DL.geheimnis.hinweis)+'</p>'+
    '<p>'+DL.stufen.map(function(s){return esc(s.name)+': bis Stand '+s.maxStand+(s.herrscher?' + Herrscher':'')+', '+s.plaetze+' Plätze, Geheimnis '+s.geheimnis}).join(' · ')+'<br>Preis je Gast: '+[3,4,5,6].map(function(s){return 'Stand '+s+' '+DL.preis[s]}).join(' · ')+' · Herrscher '+DL.preis.herrscher+' Gold</p>'+
    '<table class="tabelle"><tr><th>Prüffall</th><th>Gäste</th><th>Gold</th><th>Geheimnisse</th></tr>'+B.ergebnisse.map(function(e){return '<tr><td><b>'+esc(e.id)+'</b> '+esc(e.name)+', '+e.tage+' Tage</td><td>'+e.gaeste+' (bis Stand '+e.maxStand+(e.herrscher?', Herrscher':'')+')<br><small>'+esc(e.namen.join(', '))+'</small></td><td>'+e.gold+'</td><td>'+e.geheimnisse+(e.stark?'<br><small>stärkstes: '+esc(e.stark)+' ('+e.staerke+')</small>':'')+'</td></tr>'}).join('')+'</table>'+
    '<p>'+(B.fehler.length?'<span class="witz">'+B.fehler.length+' Fehler</span>':'<span style="color:var(--gut)">stimmig: nur Erwachsene, keine eigenen Leute, Gold = Preise</span>')+'</p>'}
  function lupbuch(){var D3=H.lupbuch;if(!LB||!D3)return '';var B=HD.pruefeBeispiel(H,N,K,C),E=B.ergebnisse.filter(function(e){return /^lb/.test(e.id)}),T=D3.texte||{};   // N10e3a: Buch und Handlungen (lupanarbuch.json)
   function t(k,w){var x=T[k]||k;for(var n in w||{})x=x.split('{'+n+'}').join(w[n]);return x}
   var bu=LB.buch(D3,{seed:563520,tag:12,gaeste:[{tag:11,name:'Gnaeus Pietas',ort:'Lantern Quay',eingeladen:1},{tag:10,name:'Hobb Ledgerwick',ort:'Lantern Quay'},{tag:9,name:'Tibbo Clayfoot',ort:'Cassivel'}],seiten:[{name:'Gnaeus Pietas',staerke:7,tage:170,m:['married','pious','standing for office']},{name:'Hobb Ledgerwick',staerke:4,tage:120,m:['married']}]},t);
   return '<h3>Lupanar: Buch und Handlungen (N10e3a, lupanarbuch.json)</h3><p class="leise">'+esc(D3.hinweis)+'</p>'+
    ['einladen','einfluss'].map(function(id){var X=D3[id];return '<p><b>'+esc(id==='einladen'?'Einladen':'Druck aus dem Buch')+'</b> <span class="leise">'+esc(X.hinweis)+'</span></p><table class="tabelle"><tr><th>Weg</th><th>Zahlen</th></tr>'+X.wege.map(function(w){
     var z=Object.keys(w).filter(function(k){return typeof w[k]==='number'}).map(function(k){return k+' '+w[k]}).join(' · ')+(w.braucht?' · braucht '+w.braucht:'');return '<tr><td><b>'+esc(w.de)+'</b><br><i>'+esc(w.en)+'</i></td><td><small>'+esc(z)+'</small></td></tr>'}).join('')+'</table>'}).join('')+
    '<table class="tabelle"><tr><th>Prüffall</th><th>Ergebnis</th></tr>'+E.map(function(e){return '<tr><td><b>'+esc(e.id)+'</b></td><td>'+(e.ist===e.erwartet?'':'<span class="witz">erwartet '+esc(e.erwartet)+'</span> ')+esc(e.ist)+'<br><small>'+esc(e.satz)+'</small></td></tr>'}).join('')+'</table>'+
    '<div class="karte">'+LB.buchHtml(bu,t,esc)+'</div>'}
  function geruechte(){var G=H.geruecht;return '<p class="leise">'+esc(G.hinweis)+'</p><table class="tabelle"><tr><th></th><th>Gerücht</th><th>Wirkung</th></tr>'+G.arten.map(function(a){
    var w=['wohlstand','stimmung','handel','ruf','bindung'].filter(function(k){return a[k]}).map(function(k){return k+' '+(a[k]>0?'+':'')+a[k]}).join(', ');
    return '<tr><td>'+frei('geruecht',a)+'</td><td><b>'+esc(a.de)+'</b> <small>('+a.ziele.join(', ')+')</small><br><i>'+esc(a.en)+'</i></td><td>'+esc(w)+'<br><small>'+a.tage+' Tage</small></td></tr>'}).join('')+'</table>'}
  function beispiel(){var B=HD.pruefeBeispiel(H,N,K,C);return '<p class="leise">'+esc(H.beispiel.hinweis)+'</p>'+B.ergebnisse.map(function(e){var ok=e.ist===e.erwartet;
    return '<div class="karte" data-auftrag="'+e.id+'"><p><b>'+esc(e.id)+'</b> '+(e.ist==='ok'?'gelungen':'abgelehnt: '+esc(e.ist))+(ok?'':' <span class="witz">erwartet '+esc(e.erwartet)+'</span>')+'</p><p><i>'+esc(e.satz)+'</i></p>'+
     (e.folgen.length?'<ul>'+e.folgen.map(function(f){return '<li>'+folgeText(f)+'</li>'}).join('')+'</ul>':'')+'</div>'}).join('')+
   '<p>'+(B.fehler.length?'<span class="witz">'+B.fehler.length+' Fehler</span>':'<span style="color:var(--gut)">stimmig, Spielerschutz gehalten</span>')+'</p>'}
  function pruefer(){var t=performance.now(),Pk=HD.pruefen(H,K,C),B=HD.pruefeBeispiel(H,N,K,C),BA=AG?AG.pruefeBeispiel(HD,H,N,K,C):{fehler:[]},ms=performance.now()-t,LU=window.AT3LUPANAR,LP=LU&&!LU.AUS&&D.lupanar?LU.pruefen(D.lupanar,K,C,PO).fehler.concat(LU.pruefeBeispiel(D.lupanar,HD,H,N,K,C).fehler):[],F=Pk.fehler.concat(B.fehler,BA.fehler,LP);
   return '<p>'+Pk.zahlen.zielarten+' Zielarten · '+Pk.zahlen.handlungen+' Handlungen, davon '+Pk.zahlen.aktiv+' aktiv · '+Pk.zahlen.geruechte+' Gerüchtarten · Prüffall '+B.ergebnisse.length+' Aufträge · geprüft in '+ms.toFixed(1).replace('.',',')+' ms</p>'+
    (F.length?'<p class="witz">'+F.length+' Fehler:</p><ul>'+F.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':
     '<p style="color:var(--gut)">Keine Fehler. Jedes Ziel hat ein Menü mit höchstens 5 Handlungen, Bestechen und Gerücht wirken auf Rangordnung und Ortsbilanz, Gerüchte laufen nur über echte Kontakte, deine Leute bleiben unberührt.</p>')+
    (Pk.hinweise.length?'<p>'+Pk.hinweise.length+' Hinweise:</p><ul>'+Pk.hinweise.map(function(x){return '<li>'+esc(x.id)+': '+esc(x.text)+'</li>'}).join('')+'</ul>':'')}
  function ohneN10d(){var S=JSON.parse(JSON.stringify(H)),O={};delete S.n10d;delete S.n10d2;delete S.n10d3;D.handlungen.handlungen.forEach(function(h){O[h.id]=h});S.handlungen.forEach(function(h){var o=O[h.id];if(o){h.aktiv=o.aktiv;h.schritt=o.schritt}});return S}   // N10d1: eigene Datei bleibt getrennt
  function speichern(){var b=new Blob([PO.alsText(ohneN10d())],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='handlungen.json';
   document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},0)}
  // N10b1: Angreifen (Abschnitt menue/angriff.js)
  var angriffErg=null;function angriffKontext(){return{H:H,K:K,N:N,C:C,HD:HD,W:W,auf:auf,esc:esc,zeichne:zeichne}}
  function angriffBeispiel(){if(!AG)return '';var B=AG.pruefeBeispiel(HD,H,N,K,C);return '<h3>Angreifen</h3><p class="leise">'+esc(H.angreifen.beispiel.hinweis)+'</p>'+B.ergebnisse.map(function(e){var ok=e.ist===e.erwartet;
    return '<div class="karte" data-angriff="'+e.id+'"><p><b>'+esc(e.id)+'</b> '+(e.ist==='ok'?'gelungen':'abgelehnt: '+esc(e.ist))+(ok?'':' <span class="witz">erwartet '+esc(e.erwartet)+'</span>')+'</p><p><i>'+esc(e.satz)+'</i></p>'+
     (e.folgen.length?'<ul>'+e.folgen.map(function(f){return '<li>'+folgeText(f)+'</li>'}).join('')+'</ul>':'')+'</div>'}).join('')+'<p>'+(B.fehler.length?'<span class="witz">'+B.fehler.length+' Fehler</span>':'<span style="color:var(--gut)">Angriff stimmig, Spielerschutz gehalten</span>')+'</p>'}
  function zeichne(){var A=[['knopf','Deal with it'],['katalog','Handlungen',H.handlungen.length],['geruechte','Gerüchte',H.geruecht.arten.length],['beispiel','Prüffall',H.beispiel.auftraege.length],['pruefer','Prüfer']];
   var h='<p>'+A.map(function(a){return '<button class="knopf klein'+(a[0]===ansicht?' an':'')+'" data-ansicht="'+a[0]+'">'+a[1]+(a[2]?' ('+a[2]+')':'')+'</button>'}).join(' ')+'</p>';
   h+=ansicht==='knopf'?knopf():ansicht==='katalog'?katalog():ansicht==='geruechte'?geruechte():ansicht==='beispiel'?beispiel()+angriffBeispiel():pruefer();
   h+='<p><button class="knopf" id="hSpeichern">Als Datei speichern<small>handlungen.json fürs Repository'+(geaendert?' · geändert':'')+'</small></button> <button class="knopf" id="hZurueck">Zurücksetzen</button></p>';
   el.innerHTML=h;
   [].forEach.call(el.querySelectorAll('[data-ansicht]'),function(b){b.onclick=function(){ansicht=b.dataset.ansicht;zeichne()}});
   [].forEach.call(el.querySelectorAll('[data-frei]'),function(c){c.onchange=function(){var p=c.dataset.frei.split(':'),L=p[0]==='geruecht'?H.geruecht.arten:H[p[0]],x=nach(L,p.slice(1).join(':'));if(x){x.frei=c.checked;geaendert=true;zeichne()}}});
   var s=el.querySelector('#hZiel');if(s)s.onchange=function(){wahl=s.value;offenM=false;auf=null;meldung='';angriffErg=null;zeichne()};
   var d=el.querySelector('#hDeal');if(d)d.onclick=function(){offenM=!offenM;auf=null;meldung='';zeichne()};
   [].forEach.call(el.querySelectorAll('[data-h]'),function(b){b.onclick=function(){var z=zielVon(wahl);auf={handlung:b.dataset.h,ziel:z};if(auf.handlung==='geruecht'){var a=HD.arten(H,z.art)[0];auf.art=a?a.id:''}if(auf.handlung==='entfuehren'&&X13)auf.art='block';if(LB&&LB.IDS.indexOf(auf.handlung)>=0)auf.art=(LB.wege(H,auf.handlung)[0]||{}).id||'';meldung='';zeichne()}});
   [].forEach.call(el.querySelectorAll('[data-art]'),function(b){b.onclick=function(){auf.art=b.dataset.art;zeichne()}});
   if(auf&&auf.handlung==='angreifen'&&AE)AE.binde(el,angriffKontext(),function(R,erg){angriffErg=erg;if(R.ok){W=R.welt;meldung='Done. '+esc(R.satz)}else meldung=esc(R.satz);offenM=false;auf=null;zeichne()});   // N10b1
   var t=el.querySelector('#hTun');if(t)t.onclick=function(){if(auf.handlung==='hunde'){var a=auf;offenM=false;auf=null;return hatz(a)}var R=HD.ausfuehren(H,N,K,W,C,auf);if(R.ok){W=R.welt;meldung='Done. '+esc(R.satz.split(':')[0])+'.'}else meldung=esc(R.satz);offenM=false;auf=null;zeichne()};
   var g=el.querySelector('#hTag');if(g)g.onclick=function(){W=HD.tage(W,1);meldung='';zeichne()};
   var w=el.querySelector('#hWelt');if(w)w.onclick=function(){W=neueWelt();angriffErg=null;W0=W;offenM=false;auf=null;meldung='';zeichne()};
   el.querySelector('#hSpeichern').onclick=speichern;
   el.querySelector('#hZurueck').onclick=function(){H=JSON.parse(JSON.stringify(D.handlungen));if(X10)X10.verbinden(H,D['handlungen-n10d']);if(X12)X12.verbinden(H,D['handlungen-n10d2']);if(X13)X13.verbinden(H,D['handlungen-n10d3']);if(LB)LB.verbinden(H,D.lupanarbuch,D.lupanar);geaendert=false;zeichne()}}
  zeichne();
 }).catch(function(e){el.innerHTML='<p class="witz">Bestechungsliste nicht lesbar: '+String(e.message).replace(/</g,'&lt;')+'</p>'})});
