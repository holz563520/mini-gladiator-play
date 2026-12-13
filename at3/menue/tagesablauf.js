// WAS DIE DATEI TUT: Menü „Tagesablauf“ des AT3-Master-Editors (Schritt LW4). Echte Welt aus dem Seed (auf Knopfdruck), Ort und Person wählen, Zeitleiste über den Tag
// mit Ort und Tätigkeit (tagesablauf.js über stadtleute.js und wohnort.js), Uhrzeit-Regler mit „Wo ist sie jetzt“, Spieltag für die Streuung, Probe „verreist“ und Probe-Gast,
// dazu „Die ganze Stadt um diese Zeit“ (alle Bewohner gezählt nach Ort, mit Rechenzeit). Noch keine Figuren (LW6). Nichts wird gespeichert.
// LW5: „Auf dem Stadtplan“: echter Stadtplan des Orts (ortsbild.js + stadtbild.js), Sperrkarte (ortssperre.js), Wege (stadtwege.js) mit Richtungskarten aus einem
// eigenen Helferkern (helfer.js, Auftrag 'stadtwege'); Tageswege der Person als Linie, Lage zur Uhrzeit als Punkt, wahlweise alle Bewohner als Punkte;
// „Aufbau je Ortsgröße messen“ (Ergebnis auch in window.__lw5Mess für den Browsertest).
AT3ED.menue('tagesablauf',function(el){
 var E=AT3ED.lade.bind(null,'tagesablauf'),W=null,O=null,TD=null;
 var ART={heim:'daheim',strasse:'auf der Straße',arbeit:'Arbeit',markt:'Markt',brunnen:'Brunnen',schenke:'Schenke',tempel:'Tempel',herberge:'Herberge',bad:'Bad',forum:'Forum',arena:'Arena',tor:'Stadttor',platz:'Platz',streife:'Streife',weg:'unterwegs',fehlt:'verreist'};
 var FARBE={heim:'#5b4a8a',strasse:'#7a5a3a',arbeit:'#a8742a',markt:'#2f7f4f',brunnen:'#2f6f9f',schenke:'#9a3030',tempel:'#c9a227',herberge:'#7f4f7f',bad:'#3f9f9f',forum:'#6f6f6f',arena:'#b04a20',tor:'#4f4f2f',platz:'#8f8f6f',streife:'#304f7f'};
 function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function $(id){return el.querySelector('#'+id)}
 function uhr(m){m=Math.max(0,Math.min(1439.9,m));return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+Math.floor(m%60)).slice(-2)}
 function ortText(o){if(!o)return '–';if(o.art==='heim')return 'daheim · '+esc(o.haus)+' Nr. '+(o.q+1);if(o.art==='strasse')return 'Schlafplatz auf der Straße '+(o.platz+1);
  if(o.art==='streife')return 'Streife'+(o.ziel?' · gerade '+ortText(o.ziel):'');var n=ART[o.art]||o.art;return n+(o.geb>=0?' · '+esc(o.id)+' #'+o.geb:o.art==='tor'||o.art==='platz'?'':' · <span class="witz">kein Gebäude, darum Platz</span>')}
 el.innerHTML='<p class="leise">Wer ist wann wo? Der Tagesablauf jedes Bewohners folgt nur aus Seed, Ortsnummer, Personennummer und Uhrzeit. Nichts wird gespeichert, die Toten auch nicht.</p>'+
  '<p>Welt-Seed <input id="taSeed" type="number" value="563520" style="width:8em"> Ort Nr. <input id="taOrt" type="number" value="0" min="0" style="width:6em"> '+
  '<button class="knopf" id="taLaden">Welt erschaffen und Ort laden</button> <span id="taWeltInfo" class="leise"></span></p><div id="taGroessen"></div>'+
  '<div id="taOrtInfo"></div><div id="taPerson" hidden>'+
  '<p>Person Nr. <button class="knopf" id="taZur">◀</button> <input id="taNr" type="number" value="0" min="0" style="width:6em"> <button class="knopf" id="taVor">▶</button> '+
  '<button class="knopf" id="taZufall">Zufall</button> · nächste mit Plan <select id="taPlanWahl"></select> · Spieltag <input id="taTag" type="number" value="0" min="0" style="width:5em"> '+
  '· Probe <select id="taReise"><option value="">daheim</option><option value="bald">bricht bald auf</option><option value="weg">unterwegs</option><option value="gast">zu Gast woanders</option></select> '+
  '· Probe-Gast <select id="taGast"><option value="">kein Gast</option><option value="trade">Handel</option><option value="faith">Glaube</option><option value="arena">Arena</option><option value="politics">sonst</option></select></p>'+
  '<div id="taWer"></div><div id="taLeiste" style="position:relative;height:44px;border:1px solid #6b5536;margin:8px 0 2px;display:flex;overflow:hidden"></div>'+
  '<div style="display:flex;justify-content:space-between;font-size:12px" class="leise"><span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span><span>24:00</span></div>'+
  '<p>Uhrzeit <input id="taZeit" type="range" min="0" max="1439" step="5" value="600" style="width:60%;vertical-align:middle"> <b id="taZeitT">10:00</b></p>'+
  '<p id="taJetzt"></p><div id="taTabelle"></div><h3>Die ganze Stadt um diese Zeit</h3><p><button class="knopf" id="taStadt">Alle Bewohner zählen</button></p><div id="taStadtInfo"></div>'+
  '<h3>Auf dem Stadtplan: Wege in der Stadt (LW5)</h3><p class="leise">Echte Gassen, Plätze, Türen und Tore. Je Ziel eine Abstandskarte, im Helferkern gerechnet, einmal je Ort. Linie = Tageswege, Punkt = jetzt (hohl = drinnen).</p>'+
  '<p><button class="knopf" id="taWege">Stadtplan und Wege aufbauen</button> <label><input type="checkbox" id="taAlle"> alle Bewohner als Punkte</label> <span id="taWegeInfo" class="leise"></span></p>'+
  '<div style="overflow:auto;max-height:720px"><canvas id="taKarte" width="10" height="10" style="image-rendering:pixelated;border:1px solid #6b5536;display:none"></canvas></div><p id="taWegeJetzt"></p>'+
  '<p><button class="knopf" id="taMessen">Aufbau je Ortsgröße messen</button></p><div id="taMessInfo"></div>'+
  '<h3>Figuren im Ort (LW6)</h3><p class="leise">Die Bewohner als echte 1.0-Figuren, wie im Spiel beim Hineinzoomen: dieselbe Datei (stadtleben.js), dieselbe Auswahl und Obergrenze, dieselben Blätter vom Kampfkern. Boden hier nur als Rauten aus der Sperrkarte. Erst „Stadtplan und Wege aufbauen“. Figur antippen zeigt, was sie gerade tut.</p>'+
  '<p><button class="knopf" id="lwStart">Figuren zeigen</button> <label><input type="checkbox" id="lwLauf" checked> Uhr läuft (Spieltempo 1×)</label> Zoom <select id="lwZoom"><option value="0">1×</option><option value="1">½</option><option value="2">¼</option><option value="3">⅛</option><option value="4">⅟16 (keine)</option></select> '+
  'Obergrenze <select id="lwCap"><option value="800">PC 800</option><option value="300">Handy 300</option></select> <button class="knopf klein" id="lwL">◀</button><button class="knopf klein" id="lwO">▲</button><button class="knopf klein" id="lwU">▼</button><button class="knopf klein" id="lwR">▶</button> <span id="lwInfo" class="leise"></span></p>'+
  '<canvas id="lwCv" width="960" height="560" style="border:1px solid #6b5536;display:none;max-width:100%;image-rendering:pixelated"></canvas><p id="lwWer"></p></div>'+
  '<h3>Obergrenzen der Figuren (LW8)</h3><p class="leise">Wie viele Figuren das Spiel höchstens auf einmal zeigt, getrennt für Handy (grober Zeiger, kleiner Schirm) und PC. Stadtbewohner = Figuren im Ort beim Hineinzoomen (LW6, weiter draußen weniger: ½ 50 %, ¼ 25 %, ⅛ 12 %); Umland = Leute auf kurzen Wegen rund um die Orte (LW2b, ebenso abgestuft); Verkehr = Zusatzfiguren der Gruppen, Karawanen und Truppen je Bild (darüber nur die Anführer). Gemerkt in diesem Browser, gilt sofort in jedem offenen Spiel auf diesem Gerät (auch ohne geladene Welt einstellbar). Messwerte der Abschlussmessung stehen in LEBEN_FAHRPLAN.md (LW8).</p>'+
  '<div id="lw8Regler"></div><p><button class="knopf klein" id="lw8Grund">Grundwerte</button> <span id="lw8Info" class="leise"></span></p>';
 function laden(){var seed=+$('taSeed').value>>>0;$('taWeltInfo').textContent=W&&W.seed===seed?'':'Die Welt wird erschaffen … ein paar Sekunden, die Götter tippen langsam.';
  setTimeout(function(){welt(seed).then(function(){ort(+$('taOrt').value|0)}).catch(function(e){$('taWeltInfo').innerHTML='<span class="witz">Eingestürzt: '+esc(e.message)+'</span>'})},30)}
 function welt(seed){if(W&&W.seed===seed)return Promise.resolve(W);
  return ['weltgen.js','ortsnamen.js','orte.js','aussenposten.js','stadtliste.js','ortsbild.js','herrschaften.js','herrscher.js','wohnort.js','stadtleute.js','tagesablauf.js'].reduce(function(k,f){return k.then(function(){return E(f)})},Promise.resolve())
   .then(function(){return Promise.all(['gebaeude','rezepte','kulturen','religionen','tagesablauf'].map(function(f){return E('daten/'+f+'.json')}))}).then(function(r){
    var t=performance.now(),WG=window.AT3WG,OR=window.AT3ORTE,SL=window.AT3_STADTLISTE,A=WG.ansicht(WG.erde(seed,1).buffer),L=window.AT3LEUTE;
    var D={O:OR,DD:OR.daten(r[0],r[1],r[2]),SL:SL,SLD:SL.daten(r[0]),REL:r[3].religionen,KK:r[2].kulturkreise,OB:window.AT3ORTSBILD,ON:window.AT3ORTSNAMEN};L.setzeDaten(D);
    TD=window.AT3TAGESABLAUF.setzeDaten(r[4]);W={seed:seed,A:A,D:D,L:L,WO:window.AT3WOHNORT,TA:window.AT3TAGESABLAUF,ms:performance.now()-t};
    $('taWeltInfo').textContent='Welt mit '+A.kopf[0].toLocaleString('de-DE')+' Orten in '+Math.round(W.ms)+' ms erschaffen.'+(W.TA.AUS?' Tagesablauf ist ausgeschaltet (?lw4=0).':'');$('taOrt').max=A.kopf[0]-1;
    // je Ortsgröße der erste Ort als Schnellwahl
    var jeG={};for(var k=0;k<Math.min(A.kopf[0],6000);k++){var g=OR.groesse(seed,A,k);if(jeG[g]==null)jeG[g]=k}
    $('taGroessen').innerHTML='<p class="leise">Schnellwahl nach Größe: '+Object.keys(jeG).sort(function(a,b){return a-b}).map(function(g){return '<button class="knopf" data-ort="'+jeG[g]+'">G'+g+' · Ort '+jeG[g]+'</button>'}).join(' ')+'</p>';
    [].forEach.call($('taGroessen').querySelectorAll('[data-ort]'),function(b){b.onclick=function(){$('taOrt').value=b.dataset.ort;ort(+b.dataset.ort)}});return W})}
 function ort(k){if(!W)return;k=Math.max(0,Math.min(W.A.kopf[0]-1,k|0));var t=performance.now();O=W.L.ortVon(W.seed,1,W.A,k,W.D);
  if(!O){$('taOrtInfo').innerHTML='<p class="witz">Hier ist kein Ort. Nur Gras und ein schlechtes Gefühl.</p>';$('taPerson').hidden=true;return}
  var ms=performance.now()-t,Z={},t2=performance.now();for(var nr=0;nr<O.n;nr++){var p=W.L.person(O,nr),g=p.geb>=0?O.geb[p.geb]:null,pl=W.TA.planVon(TD,p,g,W.TA.saat(O,nr));Z[pl]=(Z[pl]||0)+1}
  O._plaene=Z;var ms2=performance.now()-t2;
  $('taOrtInfo').innerHTML='<p><b>'+esc(O.name)+'</b> · Ort '+k+' · '+O.einw.toLocaleString('de-DE')+' Einwohner, davon '+O.n.toLocaleString('de-DE')+' mit Arbeit (Personen) · '+O.geb.length+' Arbeitsgebäude · aufgebaut in '+ms.toFixed(1)+' ms</p>'+
   '<p class="leise">Pläne: '+Object.keys(Z).sort(function(a,b){return Z[b]-Z[a]}).map(function(id){return esc(TD.plaene[id].de)+' '+Z[id]}).join(' · ')+' (alle '+O.n+' Personen eingeteilt in '+ms2.toFixed(1)+' ms)</p>';
  $('taPlanWahl').innerHTML=Object.keys(TD.plaene).filter(function(id){return!TD.plaene[id].gast}).map(function(id){return '<option value="'+id+'">'+esc(TD.plaene[id].de)+' ('+(Z[id]||0)+')</option>'}).join('');
  $('taNr').max=O.n-1;if((+$('taNr').value|0)>=O.n)$('taNr').value=0;$('taPerson').hidden=false;zeigen()}
 function plan(){var tg=Math.max(0,+$('taTag').value|0),gw=$('taGast').value,nr=Math.max(0,Math.min(O.n-1,+$('taNr').value|0));
  if(gw){var e={heim:(O.k+1)%W.A.kopf[0],grund:gw,gi:0,los:nr};return{gast:e,T:W.TA.gastTag(TD,O,e,tg),tg:tg}}
  var p=W.L.person(O,nr),wohn=W.WO&&!W.WO.AUS?W.WO.heim(O,W.L,nr):null;return{nr:nr,p:p,wohn:wohn,T:W.TA.tag(TD,O,nr,tg,{L:W.L,WO:W.WO,p:p,wohn:wohn}),tg:tg}}
 function zeigen(){if(!O)return;var X=plan(),T=X.T,m=+$('taZeit').value;$('taZeitT').textContent=uhr(m);
  if(!T){$('taWer').innerHTML='<p class="witz">Tagesablauf ist ausgeschaltet (?lw4=0).</p>';$('taLeiste').innerHTML='';$('taTabelle').innerHTML='';$('taJetzt').textContent='';return}
  if(X.gast)$('taWer').innerHTML='<p><b>Probe-Gast</b> aus Ort '+X.gast.heim+' · Grund '+esc(X.gast.grund)+' · Plan <b>'+esc(T.planDe)+'</b> · schläft in: '+ortText(T.segs[0].ort)+'</p>';
  else{var p=X.p,g=p.geb>=0?O.geb[p.geb]:null;$('taWer').innerHTML='<p><b>'+esc(W.L.name(p))+'</b> · Nr. '+X.nr+' · '+esc(p.rolle)+' · Stand '+p.stand+' · Alter '+p.alter+
   ' · Arbeit: '+(g?esc(g.id)+' #'+p.geb+' ('+esc(g.zweig)+', '+esc(g.t||'–')+')':'–')+' · Wohnort: '+(X.wohn?X.wohn.art==='haus'?esc(X.wohn.id)+' Nr. '+(X.wohn.q+1):'Straße':'–')+' · Plan <b>'+esc(T.planDe)+'</b></p>'}
  $('taLeiste').innerHTML=T.segs.map(function(s){var a=s.ort.art,f=FARBE[a]||'#888',bg=s.art==='weg'?'repeating-linear-gradient(45deg,'+f+' 0 4px,#e8dcc0 4px 8px)':f;
   return '<div title="'+uhr(s.ab)+'–'+uhr(s.bis)+' '+esc((TD.tun[s.tun]||{}).de||s.tun)+' · '+esc(ART[a]||a)+'" style="flex:0 0 '+(100*(s.bis-s.ab)/1440)+'%;background:'+bg+';border-right:1px solid #2a2016;color:#fff;font-size:10px;overflow:hidden;white-space:nowrap;padding:2px">'+(s.bis-s.ab>50&&s.art!=='weg'?esc(ART[a]||a):'')+'</div>'}).join('')+
   '<div style="position:absolute;left:'+(100*m/1440)+'%;top:0;bottom:0;width:2px;background:#000"></div>';
  var tick=X.tg*12000+m*12000/1440,r=X.gast?W.TA.gastort(TD,O,X.gast,tick):W.TA.tagesort(TD,O,X.nr,tick,{L:W.L,WO:W.WO,p:X.p,wohn:X.wohn,reise:$('taReise').value?{zu:$('taReise').value,grund:'trade'}:null});
  $('taJetzt').innerHTML='Um <b>'+uhr(m)+'</b> (Tag '+X.tg+', Tick '+Math.round(tick).toLocaleString('de-DE')+'): <b>'+esc(r.de)+'</b> <span class="leise">„'+esc(r.en)+'“</span> · '+(r.art==='fehlt'?'nicht im Ort (Reise)':r.art==='weg'?'unterwegs von '+ortText(r.von)+' nach '+ortText(r.ort)+', '+Math.round(100*r.anteil)+' % geschafft':ortText(r.ort));
  $('taTabelle').innerHTML='<table class="tabelle"><tr><th>von</th><th>bis</th><th>Tätigkeit</th><th>Ort</th></tr>'+T.segs.map(function(s,i){var an=m>=s.ab&&m<s.bis;
   return '<tr'+(an?' style="background:#f0d890"':'')+'><td>'+uhr(s.ab)+'</td><td>'+uhr(s.bis)+'</td><td>'+esc((TD.tun[s.tun]||{}).de||s.tun)+'</td><td>'+(s.art==='weg'?'Weg: '+ortText(s.von)+' → '+ortText(s.ort):ortText(s.ort))+'</td></tr>'}).join('')+'</table>'
  karteZeichnen(X,m)}
 function stadt(){if(!O)return;var tg=Math.max(0,+$('taTag').value|0),m=+$('taZeit').value,tick=tg*12000+m*12000/1440,Z={},t=performance.now();
  for(var nr=0;nr<O.n;nr++){var r=W.TA.tagesort(TD,O,nr,tick,{L:W.L,WO:W.WO});var a=r.art==='weg'?'weg':r.art==='fehlt'?'fehlt':r.ort.art;Z[a]=(Z[a]||0)+1}
  var ms=performance.now()-t;$('taStadtInfo').innerHTML='<p>Um '+uhr(m)+' an Tag '+tg+': '+Object.keys(Z).sort(function(a,b){return Z[b]-Z[a]}).map(function(a){return '<span style="color:'+(FARBE[a]||'#333')+'">■</span> '+esc(ART[a]||a)+' '+Z[a]}).join(' · ')+
   '</p><p class="leise">'+O.n+' Personen in '+ms.toFixed(1)+' ms ('+(1000*ms/Math.max(1,O.n)).toFixed(1)+' µs je Person, Hauptkern). Reisen gibt es im Editor nicht, darum fehlt hier niemand; im Spiel fehlt, wer verreist ist.</p>'}
 $('taLaden').onclick=laden;$('taOrt').onchange=function(){if(W)ort(+$('taOrt').value|0)};
 ['taNr','taTag','taReise','taGast'].forEach(function(id){$(id).onchange=zeigen});$('taZeit').oninput=zeigen;
 $('taVor').onclick=function(){$('taNr').value=Math.min(O.n-1,(+$('taNr').value|0)+1);zeigen()};$('taZur').onclick=function(){$('taNr').value=Math.max(0,(+$('taNr').value|0)-1);zeigen()};
 $('taZufall').onclick=function(){$('taNr').value=Math.floor(Math.random()*O.n);zeigen()};
 $('taPlanWahl').onchange=function(){var w=$('taPlanWahl').value,a=+$('taNr').value|0;for(var i=1;i<=O.n;i++){var nr=(a+i)%O.n,p=W.L.person(O,nr),g=p.geb>=0?O.geb[p.geb]:null;
  if(W.TA.planVon(TD,p,g,W.TA.saat(O,nr))===w){$('taNr').value=nr;$('taGast').value='';zeigen();return}}};
 $('taStadt').onclick=stadt;
 // ── LW5: Stadtplan, Wege, Helferkern ──
 var SW=null,OS=null,OB=null,SB=null,KOL=null,ST=null,HK=null,HKwarte=null,BILD=null,Z=3;
 var FK=['#2a2016','#c8b088','#e6d6a8','#a89070','#d8c040','#b8a060','#8a6a3a','#7a4a2a','#7fa060','#9ab060','#a8a860','#b0a050','#4f7040','#8fb070'];
 function wegeLaden(){return ['at3-64.js','baubild.js','baukasten.js','stadtbild.js','landwirtschaft.js','ortssperre.js','stadtwege.js'].reduce(function(k,f){return k.then(function(){return E(f)})},Promise.resolve())
  .then(function(){return Promise.all([E('kartei/kollision.json'),E('daten/gebaeude.json'),E('daten/landwirtschaft.json').catch(function(){return null}),E('daten/waren.json').catch(function(){return null}),E('daten/rezepte.json')])}).then(function(r){
   SW=window.AT3STADTWEGE;OS=window.AT3ORTSSPERRE;OB=window.AT3ORTSBILD;SB=window.AT3_STADTBILD;KOL=r[0];SB.setzeDaten(r[1]);if(window.AT3LANDW&&r[2]&&r[3])SB.setzeLandw(window.AT3LANDW.daten(r[2],r[1],r[3],r[4]))})}
 // eigener Helferkern (wie im Spiel helfer.js): Aufträge nacheinander, wie beim Verteiler im Weltkern
 function helfer(){if(HK)return HK;try{var w=new Worker('helfer.js'+location.search),ch=new MessageChannel();w.postMessage({art:'port',port:ch.port2},[ch.port2]);
   HK={w:w,p:ch.port1,senden:function(a){return new Promise(function(ok){HKwarte=ok;ch.port1.postMessage(a,[])})}};ch.port1.onmessage=function(e){var f=HKwarte;HKwarte=null;if(f)f(e.data.wert)}}
  catch(e){HK={senden:function(a){return new Promise(function(ok){setTimeout(function(){ok(SW.rechnen(a))},0)})},hier:true}}return HK}
 // Plan, Sperrkarte, Ziele; dann alle Karten im Helfer (Paket für Paket)
 function ortWege(k,O2){var t0=performance.now(),w=OB.wahl(W.seed,W.A,k,W.D,W.D.ON),P=OB.planen(SB,w.opt).P,tp=performance.now()-t0,t1=performance.now(),M=OS.maske(P,KOL,w.opt),tm=performance.now()-t1;
  var t2=performance.now(),S=SW.ort(W.seed+':'+k,P,M,O2),tz=performance.now()-t2,A=SW.auftraege(S),H=helfer(),t3=performance.now();
  if(S.fertig>=S.offen)return Promise.resolve({S:S,plan:tp,maske:tm,ziele:tz,wand:0,pakete:0});
  return A.reduce(function(q,a){return q.then(function(){return H.senden(a).then(function(r){SW.aufnehmen(S,r)})})},Promise.resolve()).then(function(){return{S:S,plan:tp,maske:tm,ziele:tz,wand:performance.now()-t3,pakete:A.length,hier:!!H.hier}})}
 function hausZahl(O2){var Hz={};if(W.WO&&!W.WO.AUS)W.WO.arten(O2,W.L).forEach(function(a){Hz[a.haus]=a.n});return Hz}
 function wege(){if(!O)return;$('taWegeInfo').textContent='Die Stadtplaner vermessen jede Gasse …';
  (SW?Promise.resolve():wegeLaden()).then(function(){if(SW.AUS){$('taWegeInfo').innerHTML='<span class="witz">Wege sind ausgeschaltet (?lw5=0).</span>';return}
   return ortWege(O.k,O).then(function(x){ST={S:x.S,O:O,Hz:hausZahl(O)};BILD=null;var S=x.S,G=S.Z.gruppen;
    $('taWegeInfo').innerHTML='Plan '+S.W+' × '+S.W+' Felder ('+x.plan.toFixed(0)+' ms, Hauptkern, nicht gezählt) · Sperrkarte '+x.maske.toFixed(1)+' ms · '+S.n.toLocaleString('de-DE')+' begehbare Felder · '+S.Z.c.length+' Ziele (Tore '+G.tor.length+', Markt '+G.markt.length+', Brunnen '+G.brunnen.length+', Plätze '+G.platz.length+') · <b>'+S.fertig+' Karten</b> in '+x.pakete+' Paketen, Helfer '+S.helferMs.toFixed(0)+' ms (längstes Paket '+S.maxPaketMs.toFixed(0)+' ms)'+(x.hier?' <span class="witz">(ohne Helfer auf dem Hauptkern)</span>':'')+' · '+(S.bytes/1048576).toFixed(2)+' MB';
    $('taKarte').style.display='';zeigen()})}).catch(function(e){$('taWegeInfo').innerHTML='<span class="witz">Eingestürzt: '+esc(e.message)+'</span>'})}
 function lageVon(nr,tick,c){var r=W.TA.tagesort(TD,O,nr,tick,c);var tg=Math.floor(tick/12000);
  return{r:r,l:SW.lage(ST.S,r,{O:O,nr:nr,hausZahl:ST.Hz,vorher:function(m){return W.TA.tagesort(TD,O,nr,tg*12000+m*12000/1440,c)}})}}
 function hintergrund(S){var c=document.createElement('canvas'),Wd=S.W;c.width=Wd;c.height=Wd;var g=c.getContext('2d'),im=g.createImageData(Wd,Wd),Zs=S.P.zellen;
  for(var k=0;k<Wd*Wd;k++){var v=S.M[k]&15,f=v?FK[v]:(Zs.charAt(k)==='w'||Zs.charAt(k)==='n'?'#3a5a7a':'#2a2016'),o=k*4;im.data[o]=parseInt(f.substr(1,2),16);im.data[o+1]=parseInt(f.substr(3,2),16);im.data[o+2]=parseInt(f.substr(5,2),16);im.data[o+3]=255}
  g.putImageData(im,0,0);return c}
 function karteZeichnen(X,m){if(!ST||ST.O!==O||!SW)return;var S=ST.S,cv=$('taKarte'),Wd=S.W;Z=Wd>250?2:3;if(cv.width!==Wd*Z){cv.width=Wd*Z;cv.height=Wd*Z}
  var g=cv.getContext('2d');if(!BILD)BILD=hintergrund(S);g.imageSmoothingEnabled=false;g.drawImage(BILD,0,0,Wd*Z,Wd*Z);
  var G=S.Z.gruppen;g.fillStyle='#000';['tor','markt','brunnen','platz'].forEach(function(a){G[a].forEach(function(z){var k=S.Z.c[z];g.fillRect((k%Wd)*Z-1,((k/Wd)|0)*Z-1,Z+2,Z+2)})});
  var tick=X.tg*12000+m*12000/1440,c=X.gast?null:{L:W.L,WO:W.WO,p:X.p,wohn:X.wohn};
  if($('taAlle').checked){var t=performance.now(),n=0;g.fillStyle='rgba(20,20,90,.75)';for(var nr=0;nr<O.n;nr++){var q=lageVon(nr,tick,{L:W.L,WO:W.WO}).l;if(!q)continue;n++;g.fillRect(q.x*Z-1,q.y*Z-1,q.innen?1:2,q.innen?1:2)}
   var ms=performance.now()-t;$('taWegeJetzt').dataset.alle=ms.toFixed(1);}
  var T=X.T;if(!T)return;var cc=X.gast?{O:O,heim:X.gast.heim,hausZahl:ST.Hz}:{O:O,nr:X.nr,hausZahl:ST.Hz};
  var Lw=SW.tagWege(S,T,cc,X.gast?null:function(mm){return W.TA.tagesort(TD,O,X.nr,X.tg*12000+mm*12000/1440,c)});
  Lw.forEach(function(w){var P=w.pfad,an=m>=w.ab&&m<w.bis;g.strokeStyle=an?'#e02010':P.echt?'rgba(200,40,20,.55)':'rgba(120,120,120,.8)';g.lineWidth=an?2.5:1.5;g.setLineDash(P.echt?[]:[4,3]);g.beginPath();
   P.z.forEach(function(k,i){var x=(k%Wd+.5)*Z,y=(((k/Wd)|0)+.5)*Z;if(i)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke()});g.setLineDash([]);
  var r=X.gast?W.TA.gastort(TD,O,X.gast,tick):W.TA.tagesort(TD,O,X.nr,tick,c),l=r?SW.lage(S,r,X.gast?cc:Object.assign({vorher:function(mm){return W.TA.tagesort(TD,O,X.nr,X.tg*12000+mm*12000/1440,c)}},cc)):null;
  if(l){g.beginPath();g.arc(l.x*Z,l.y*Z,Math.max(4,Z*1.6),0,7);g.lineWidth=2.5;g.strokeStyle='#fff';g.fillStyle=l.innen?'rgba(0,0,0,0)':'#e02010';g.fill();g.stroke();
   if(l.innen){g.strokeStyle='#e02010';g.stroke()}}
  $('taWegeJetzt').innerHTML=!l?'Gerade nicht im Ort (oder keine Lage).':'Punkt bei Feld '+l.x.toFixed(1)+' / '+l.y.toFixed(1)+' · '+(l.art==='weg'?'unterwegs auf '+(l.pfad.echt?'echtem Weg':'<span class="witz">Ersatzlinie</span>')+' ('+l.pfad.z.length+' Felder)':l.innen?'drinnen':'draußen')+
   ' · '+Lw.length+' Wege heute'+($('taAlle').checked?' · alle '+O.n+' Bewohner in '+$('taWegeJetzt').dataset.alle+' ms':'')}
 $('taWege').onclick=wege;$('taAlle').onchange=zeigen;
 // Messung je Ortsgröße: erster Ort jeder Größe, Plan und Karte (Hauptkern, nicht gezählt), Karten im Helfer, dann alle Bewohner zu einer Uhrzeit
 $('taMessen').onclick=function(){if(!W){$('taMessInfo').textContent='Erst die Welt erschaffen.';return}$('taMessInfo').textContent='Gemessen wird … jede Größe einmal.';
  (SW?Promise.resolve():wegeLaden()).then(function(){var jeG={};for(var k=0;k<Math.min(W.A.kopf[0],6000);k++){var g=W.D.O.groesse(W.seed,W.A,k);if(jeG[g]==null)jeG[g]=k}
   var R=[];return Object.keys(jeG).sort(function(a,b){return a-b}).reduce(function(q,g){return q.then(function(){var k=jeG[g],O2=W.L.ortVon(W.seed,1,W.A,k,W.D);SW.weg(W.seed+':'+k);
     return ortWege(k,O2).then(function(x){var S=x.S,Hz=hausZahl(O2),tick=3*12000+500*8,t=performance.now(),n=0,echt=0,weg=0;
      for(var nr=0;nr<O2.n;nr++){var r=W.TA.tagesort(TD,O2,nr,tick,{L:W.L,WO:W.WO}),l=SW.lage(S,r,{O:O2,nr:nr,hausZahl:Hz});if(l){n++;if(l.art==='weg'){weg++;if(l.echt)echt++}}}
      var lp=performance.now()-t,t5=performance.now(),S5=SW.allesHier(SW.ort(W.seed+':'+k+':probe',S.P,S.M,O2)),hk=performance.now()-t5;SW.weg(S5.key);   // Probe auf dem Hauptkern (wird mit gedrosselt; Hintergrundkerne drosselt der Browser nicht)
      R.push({hauptMs:Math.round(hk),g:+g,k:k,W:S.W,felder:S.n,ziele:S.Z.c.length,karten:S.fertig,pakete:x.pakete,helferMs:Math.round(S.helferMs),maxPaketMs:Math.round(S.maxPaketMs),wandMs:Math.round(x.wand),
       mb:+(S.bytes/1048576).toFixed(2),planMs:Math.round(x.plan),maskeMs:+x.maske.toFixed(1),personen:O2.n,lageMs:+lp.toFixed(1),usJe:+(1000*lp/Math.max(1,O2.n)).toFixed(1),unterwegs:weg,echt:echt})})})},Promise.resolve())
    .then(function(){window.__lw5Mess=R;var st=SW.stand();$('taMessInfo').innerHTML='<table class="tabelle"><tr><th>Größe</th><th>Ort</th><th>Plan</th><th>begehbar</th><th>Ziele</th><th>Karten</th><th>Pakete</th><th>Helfer gesamt</th><th>längstes Paket</th><th>dasselbe auf dem Hauptkern</th><th>Speicher</th><th>alle Bewohner um 8 Uhr</th></tr>'+
     R.map(function(x){return '<tr><td>G'+x.g+'</td><td>'+x.k+'</td><td>'+x.W+'²</td><td>'+x.felder.toLocaleString('de-DE')+'</td><td>'+x.ziele+'</td><td>'+x.karten+'</td><td>'+x.pakete+'</td><td>'+x.helferMs+' ms</td><td>'+x.maxPaketMs+' ms</td><td>'+x.mb+' MB</td><td>'+x.personen+' in '+x.lageMs+' ms ('+x.usJe+' µs, '+x.unterwegs+' unterwegs, '+x.echt+' auf echtem Weg)</td></tr>'}).join('')+
     '</table><p class="leise">Gemerkt: '+st.orte+' von höchstens '+st.maxOrte+' Orten, '+(st.bytes/1048576).toFixed(1)+' von '+(st.max/1048576)+' MB. Kosten nur beim Öffnen eines Orts; danach ist ein Weg nur Ablaufen der Karte. Gedrosselt messen: Entwicklerwerkzeuge, CPU 4× langsamer (der Browser drosselt nur den Hauptkern, darum die Spalte „dasselbe auf dem Hauptkern“).</p>'})})
   .catch(function(e){$('taMessInfo').innerHTML='<span class="witz">Eingestürzt: '+esc(e.message)+'</span>'})};

 // ── LW6: Figuren im Ort (stadtleben.js), Probe auf dem Stadtplan ohne Weltkarte ──
 var SLV=null,LWT=null,LWCAM=null,LWRAF=0,LWTICK=0,LWZEIT=0,LWAPI=null,KAH=null;
 function lwLaden(){return ['gang.js','stadtfigur.js','stadtleben.js','kampfanschluss.js'].reduce(function(k,f){return k.then(function(){return E(f)})},Promise.resolve()).then(function(){SLV=window.AT3STADTLEBEN})}
 function lwStart(){if(!ST||ST.O!==O){$('lwInfo').innerHTML='<span class="witz">Erst „Stadtplan und Wege aufbauen“.</span>';return}$('lwInfo').textContent='Die Bewohner ziehen sich an …';
  lwLaden().then(function(){if(SLV.AUS){$('lwInfo').innerHTML='<span class="witz">Figuren sind ausgeschaltet (?lw6=0).</span>';return}
   var tg=Math.max(0,+$('taTag').value|0),S=ST.S,t0=performance.now(),pk=SLV.paket({TA:W.TA,TD:TD,O:O,L:W.L,WO:W.WO,tag:tg,wer:function(nr){var p=W.L.person(O,nr);var h=W.WO&&!W.WO.AUS?W.WO.heim(O,W.L,nr):null;if(h)p.wohn=h;return p}}),pms=performance.now()-t0;
   SLV.setzeO({V:'',seed:function(){return W.seed},anschluss:function(){return KAH||(KAH=Promise.resolve(window.AT3Kampf))},person:function(k,nr){var p=W.L.person(O,nr);return Promise.resolve(p)},
    oeffnen:function(e){var p=W.L.person(O,e.nr);$('lwWer').innerHTML='<b>'+esc(W.L.name(p))+'</b> · Nr. '+e.nr+' · '+esc(p.rolle)+' · Stand '+p.stand+' · Doing now: <b>'+esc(SLV.tunText(e.k,e.nr,lwMin()))+'</b>'}});
   SLV._orte.clear();LWT=SLV.probeOrt({k:O.k,name:O.name,x0:0,y0:0,W:S.W,M:S.M,Z:S.Z,paket:pk});LWT.plan.key=S.key;LWT.S=S;
   LWCAM={x:S.W/2,y:S.W/2,z:0,lod:+$('lwZoom').value,nah:0};LWTICK=tg*12000+(+$('taZeit').value)*12000/1440;LWZEIT=performance.now();
   var cv=$('lwCv');cv.style.display='';LWAPI={g:cv.getContext('2d'),WX:0,umX:function(x){return x},cv:cv,hoeheBei:function(){return 0},cam:function(){return LWCAM},tick:function(){return LWTICK},zf:function(){return 1<<LWCAM.lod},plan:lwPlan};
   $('lwInfo').textContent='Paket: '+pk.n+' Bewohner, '+(pk.seg.length/6)+' Abschnitte in '+pms.toFixed(0)+' ms (Hauptkern; im Spiel im Weltkern, in Teilen zu '+SLV.TEIL+')';window.__lw6={paketMs:pms,n:pk.n};lwPlan()}).catch(function(e){$('lwInfo').innerHTML='<span class="witz">Eingestürzt: '+esc(e.message)+'</span>'})}
 function lwMin(){return (LWTICK%12000)*1440/12000}
 function lwPlan(){if(!LWRAF)LWRAF=requestAnimationFrame(lwMalen)}
 var LWBG=['#2a2016','#c8b088','#e6d6a8','#a89070','#d8c040','#b8a060','#8a6a3a','#6a4a2a','#7fa060','#9ab060','#a8a860','#b0a050','#4f7040','#8fb070'];
 function lwMalen(){LWRAF=0;if(!LWT||!SLV)return;var cv=$('lwCv'),g=LWAPI.g,Wc=cv.width,Hc=cv.height,jetzt=performance.now();if($('lwLauf').checked)LWTICK+=(jetzt-LWZEIT)*0.05;LWZEIT=jetzt;
  $('taZeit').value=Math.floor(lwMin());$('taZeitT').textContent=uhr(lwMin());
  var Z=1<<LWCAM.lod,CX=(LWCAM.x-LWCAM.y)*32,CY=(LWCAM.x+LWCAM.y)*16,S=ST.S,Wd=S.W;g.fillStyle='#14100c';g.fillRect(0,0,Wc,Hc);
  // Boden: Rauten der sichtbaren Felder (Farbe der Feldklasse, Gesperrtes dunkel, Wasser blau)
  var hb=Wc/2*Z,hh=Hc/2*Z,us=[],vs=[];[[CX-hb,CY-hh],[CX+hb,CY-hh],[CX-hb,CY+hh],[CX+hb,CY+hh]].forEach(function(p){us.push((p[0]/32+p[1]/16)/2);vs.push((p[1]/16-p[0]/32)/2)});
  var i0=Math.max(0,Math.floor(Math.min.apply(null,us))-1),i1=Math.min(Wd-1,Math.ceil(Math.max.apply(null,us))+1),j0=Math.max(0,Math.floor(Math.min.apply(null,vs))-1),j1=Math.min(Wd-1,Math.ceil(Math.max.apply(null,vs))+1),Zs=S.P?S.P.zellen:'';
  if(Z<=2)for(var j=j0;j<=j1;j++)for(var i=i0;i<=i1;i++){var k=j*Wd+i,v=S.M[k]&15,ch=Zs.charAt(k),sx=((i-j)*32-CX)/Z+Wc/2,sy=((i+j)*16-CY)/Z+Hc/2;if(sx<-40||sx>Wc+40||sy<-20||sy>Hc+20)continue;
   g.fillStyle=v?LWBG[v]:(ch==='w'||ch==='n'?'#3a5a7a':'#4a3622');g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+32/Z,sy+16/Z);g.lineTo(sx,sy+32/Z);g.lineTo(sx-32/Z,sy+16/Z);g.closePath();g.fill()}
  else{g.fillStyle='#6b5536';g.fillRect(0,0,Wc,Hc)}
  var t=performance.now(),weiter=SLV.malen(LWAPI,CX,CY,Z,Wc,Hc),ms=performance.now()-t,st=SLV.zustand();window.__lw6Z=st;window.__lw6Z.bildMs=ms;
  $('lwInfo').textContent=uhr(lwMin())+' · '+st.gezeigt+' Figuren gezeigt (Obergrenze '+st.cap+', '+st.kandidaten+' draußen im Ausschnitt, '+st.drinnen+' drinnen ausgelassen) · malen '+ms.toFixed(1)+' ms (größtes '+st.maxMs.toFixed(1)+') · Auswahlrunde '+st.selRunde.toFixed(1)+' ms in Zeitanteilen zu '+SLV.SLICE_MS+' ms · Blätter: '+st.blaetterTyp+' Typen, '+st.blaetterEigen+' eigene';
  if(weiter||$('lwLauf').checked)lwPlan()}
 // ── LW8: Regler für die Obergrenzen (stadtleben.js obergrenzen/obergrenzenSetzen, localStorage at3.lw8.obergrenzen; weltkarte.js liest denselben Schlüssel) ──
 var LW8N={stadtPc:'Stadtbewohner PC',stadtHandy:'Stadtbewohner Handy',umlandPc:'Umland PC',umlandHandy:'Umland Handy',verkehrPc:'Verkehr PC',verkehrHandy:'Verkehr Handy'},LW8S={stadt:50,umland:50,verkehr:100};
 function lw8Zeigen(){var g=SLV.obergrenzen(),G=SLV.LW8_GRUND,h='';for(var k in LW8N){var a=SLV.lw8Art(k),sp=SLV.LW8_SPANNE[a];
   h+='<p><label style="display:inline-block;width:12em">'+LW8N[k]+'</label><input type="range" data-lw8="'+k+'" min="'+sp[0]+'" max="'+sp[1]+'" step="'+LW8S[a]+'" value="'+g[k]+'" style="width:45%;vertical-align:middle"> <b id="lw8_'+k+'">'+g[k]+'</b> <span class="leise">(Grund '+G[k]+')</span></p>'}
  $('lw8Regler').innerHTML=h;$('lwCap').innerHTML='<option value="'+g.stadtPc+'">PC '+g.stadtPc+'</option><option value="'+g.stadtHandy+'">Handy '+g.stadtHandy+'</option>';
  $('lw8Info').innerHTML=SLV.LW8_AUS?'<span class="witz">?lw8=0: es gelten nur die Grundwerte.</span>':'';
  [].forEach.call(el.querySelectorAll('[data-lw8]'),function(r){r.oninput=function(){$('lw8_'+r.dataset.lw8).textContent=r.value};
   r.onchange=function(){var o={};o[r.dataset.lw8]=+r.value;SLV.obergrenzenSetzen(o);lw8Zeigen();lw8Probe();$('lw8Info').textContent='Gemerkt. Die Gladiatoren zählen nach.'}})}
 function lw8Probe(){if(LWT){SLV.grenzenSetzen({cap:+$('lwCap').value});LWT.sel=null;lwPlan()}}
 E('stadtleben.js').then(function(){SLV=window.AT3STADTLEBEN;lw8Zeigen()}).catch(function(){$('lw8Info').textContent='stadtleben.js fehlt.'});
 $('lw8Grund').onclick=function(){if(!SLV)return;SLV.obergrenzenSetzen(null);lw8Zeigen();lw8Probe();$('lw8Info').textContent='Grundwerte wieder da.'};
 $('lwStart').onclick=lwStart;$('lwZoom').onchange=function(){if(LWCAM){LWCAM.lod=+$('lwZoom').value;lwPlan()}};$('lwCap').onchange=function(){if(SLV){SLV.grenzenSetzen({cap:+$('lwCap').value});if(LWT)LWT.sel=null;lwPlan()}};
 [['lwL',-1,1],['lwR',1,-1],['lwO',-1,-1],['lwU',1,1]].forEach(function(q){$(q[0]).onclick=function(){if(!LWCAM)return;var d=12<<LWCAM.lod;LWCAM.x+=q[1]*d;LWCAM.y+=q[2]*d;lwPlan()}});
 $('lwCv').onclick=function(e){if(SLV&&LWAPI&&!SLV.bei(LWAPI,e.clientX,e.clientY))$('lwWer').textContent='Da steht niemand. Oder er ist schon wieder drin.'};
 $('taZeit').addEventListener('change',function(){if(LWT){var tg=Math.max(0,+$('taTag').value|0);LWTICK=tg*12000+(+$('taZeit').value)*12000/1440;LWT.sel=null;lwPlan()}});
});
