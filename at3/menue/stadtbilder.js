// WAS DIE DATEI TUT: Reiter „Stadtbilder“ im Gebäudebaukasten des AT3-Master-Editors (Schritt N6a, Thomas 21.11.2026). Ortsbilder aus Bauplan und Teilen (stadtbild.js):
// · Wahl (seit N6b2c2): Einwohner (1–20.000, Schnellwahl je Siedlungsart oder Elendssiedlung), Biom (13), Baustil der Kultur (12 oder „nach Biom“), Seed (Würfeln).
//   Der Plan entsteht aus der Gebäudeliste (stadtliste.js): Blöcke mit Innenhof, 4 Tore, Hauptstraßen, Mauer ab Marktflecken; Zusatzteile gibt es nicht mehr.
// · Kartenansicht als Sichtfenster zum Wischen (N6b2-0): nur sichtbare Kacheln werden gebaut und gehalten (höchstens 32), bis dahin Ersatzbild (Bodenfarbe + Klötze),
//   Zähler gebaut/gehalten/KB/größter Schritt; wahlweise Nachbarschaftsbild mit dem Biom ringsum, Probestadt 200 × 200 zum Messen; vier Varianten nebeneinander.
// · First Person: der Ort als Kulisse von vier Seiten (Plan gedreht), mit Arbeiter als Maßstab, Abstand ½, ¼, ⅛.
// · Messung aller Siedlungsarten eines Bioms: Zusammensetzen gedrosselt, größter Einzelschritt, Bildspeicher, Kacheln, Größe des Plans; Ampel nach Budgetgruppe „Große Anlagen“.
// · Vor den Toren und Umland (N6b2c3): Schalter (Standard an), Info zu Stinktor, Gräberstraße und Gehöften; Messung und Sichtfenster mit Außenring.
// · Gebäudeliste nach Einwohnern (N6b2c1, stadtliste.js): alle Gebäude des Orts nach Zweigen mit Anzahl, Grundfläche, Lage und Herkunft; erst beim Antippen geladen.
// · Außenposten (N6b4b4): Wahl einer Postenart (Mine, Steinbruch, Holzfäller … und Gehöfte), Seite zum eigenen Ort, Leute; Plan aus stadtbild.js postenPlan(),
//   gleiches Sichtfenster, Varianten, First Person; eigene Messung aller Postenarten des Bioms.
// · Echter Ort (N7a1): Haken mit Welt-Seed und Ort Nr.; Welt einmal je Seed (erst beim Haken), Planwahl, Lage, Tore und Straßen am Rand aus ortsbild.js.
// · Hohe Flussbrücken (N11b5b): beim echten Ort mit Haken „Weltwasser und hohe Flussbrücken“ die Wassermaske der Welt wie im Ortskern (ortsbild.js wasserMaske, ohne
//   Weltstraßen in der Maske) und die Brücken aus P.flussbr mit den Bildern des Spiels (bruebild.js, Steinbrücke), Info mit Spuren, Höhe und Fahrrinne. Notausschalter ?n11b5b=0.
// Nichts davon lädt das Spiel. Bis N6b sind alle Teile Skizzen aus dem Baukasten (Bauklassen-Teile mit Farbtausch nach Biom und Baustil).
var AT3_STADTBILDER_MENUE=(function(){
'use strict';
var S,BK,SB,FP,E={obj:{},seite:0,stufe:2,umland:false,lauf:0};
var N11B5B=!/[?&]n11b5b=0/.test(location.search);   // N11b5b: hohe Flussbrücken im Stadtbild
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};
var ART_DE={homestead:'Gehöft',hamlet:'Weiler',village:'Dorf','market-town':'Marktflecken',city:'Stadt','great-city':'Großstadt',capital:'Hauptstadt',slum:'Elendssiedlung'};
var TOR_DE={south:'Süd',north:'Nord',east:'Ost',west:'West'},UMRISS_DE={rund:'rund',oval:'oval',unregelmaessig:'unregelmäßig mit Beulen',quadrat:'quadratisch',rechteck:'rechteckig',offen:'offen (ohne Mauer)'},DORF_DE={weiler:'Haufen um den Brunnenplatz',strasse:'Straßendorf',haufen:'Haufendorf um den Platz',anger:'Angerdorf'};
var POSTEN_DE={'iron-mine':'Eisenmine','copper-mine':'Kupfermine','tin-mine':'Zinnmine','silver-mine':'Silbermine','sulphur-pit':'Schwefelgrube','gold-wash':'Goldwäsche',quarry:'Steinbruch','marble-quarry':'Marmorbruch',
 woodcutter:'Holzfällerlager','resin-tapper':'Harzerei',charcoal:'Köhlerei',fisher:'Fischerhütte','sea-fishery':'Seefischerei','reed-cutter':'Schilfschnitt','peat-cut':'Torfstich','salt-pan':'Salzsiederei',hunter:'Jagdhütte',trapper:'Fallensteller',
 'wheat-farm':'Gehöft Weizen','barley-farm':'Gehöft Gerste','oat-farm':'Gehöft Hafer','sheep-farm':'Gehöft Schafe','cattle-ranch':'Gehöft Rinder','pig-farm':'Gehöft Schweine','goat-pen':'Gehöft Ziegen','olive-grove':'Gehöft Oliven',vineyard:'Gehöft Wein',orchard:'Gehöft Obst'};
var SEITE_DE={north:'Norden',east:'Osten',south:'Süden',west:'Westen'},ZIEL_DE={tor:'Stollentor',wand:'Abbauwand',waldrand:'Waldrand',steg:'Steg',becken:'Siedebecken',ufer:'Ufer'};
function postenIds(){return Object.keys(SB.POSTEN_ANLAGE).concat(Object.keys(SB.POSTEN_HOF))}
// Plan zur Wahl: Ortsbild oder Postenplan (N6b4b4)
function planVon(w){if(w.echt){var r=window.AT3ORTSBILD.planen(SB,w);E.ersatz=r.ersatz?r.fehler:null;return r.P}E.ersatz=null;return w.posten?SB.postenPlan({art:w.posten,biom:w.biom,stil:w.stil,seed:w.seed,arb:w.arb,ortSeite:w.ortSeite}):SB.plan(w)}
var GANZ_BIS=4;   // ganzes Bild (Varianten, First Person, Messung am Stück) nur bis Marktflecken; größere Orte nur im Sichtfenster (Kacheln)
var AMPEL={gruen:'🟢',gelb:'🟡',rot:'🔴'};
function lade(f){return AT3ED.lade('grafik',f)}
function $(q){return E.el.querySelector(q)}
function hole(id){return E.obj[id]||null}
function aufbauen(el){E.el=el;el.innerHTML='<p class="leise">Die Stadtväter werden aus dem Bett geklopft …</p>';
 return Promise.all(['at3-64.js','baubild.js','fp.js','stadtliste.js'].map(lade)).then(function(){return N11B5B?lade('bruebild.js').catch(function(){}):null}).then(function(){return lade('baukasten.js')}).then(function(){return lade('stadtbild.js')}).then(function(){return lade('daten/gebaeude.json')}).then(function(d){
  S=window.AT3_64;BK=window.AT3_BAUKASTEN;SB=window.AT3_STADTBILD;FP=window.AT3_FP;E.gebD=SB.setzeDaten(d);E.gebJ=d;   // N6b2c2: Plan braucht die Gebäudeliste
  // N6b4b2: Flurgürtel braucht die Landwirtschaftsdaten (fehlen sie, plant stadtbild.js ohne Flur wie vorher)
  return Promise.all([lade('landwirtschaft.js'),lade('begehbar.js'),lade('daten/landwirtschaft.json'),lade('daten/waren.json'),lade('daten/rezepte.json')]).then(function(r){
   if(window.AT3LANDW)SB.setzeLandw(window.AT3LANDW.daten(r[2],d,r[3],r[4]))},function(){})}).then(function(){
  return Promise.all([lade('daten/ortsbilder.json'),lade('kartei/objekte.json'),lade('kartei/budgets.json')])}).then(function(r){E.orte=r[0];E.budgets=r[2];
  // Nur, was Stadtbilder brauchen: alle Baukasten-Teile (mit Varianten und Randteilen), Böden, Pflanzen und Dinge aller Biome, Arbeiter als Maßstab
  var brauch={'figur-arbeiter':1};Object.keys(SB.BIOME).forEach(function(b){SB.kennungen(SB.plan({art:'great-city',biom:b,seed:1})).forEach(function(i){brauch[i]=1});
   SB.BIOME[b].baeume.forEach(function(i){brauch[i]=1});
   postenIds().forEach(function(p){SB.kennungen(SB.postenPlan({art:p,biom:b,seed:1})).forEach(function(i){brauch[i]=1})})});   // N6b4b4: Teile der Postenpläne
  if(window.AT3BRUBILD)window.AT3BRUBILD.ARTEN.forEach(function(i){brauch[i]=1});
  (SB.SA_IDS||[]).forEach(function(i){brauch[i]=1});   // Auflage Schlamm (Thomas 30.11.2026)   // N11b5b: Brückenbilder
  ['statue','gestuerzt','schande'].forEach(function(x){brauch['ehrensaeule-'+x]=1;brauch['ehrensaeule-'+x+'-i']=1});   // N6b4b2: beide Achsen (andere Pläne drehen die Säulen anders)
  ['markt-stand','lager-platz','ware-water','ware-stamm','fels-block','leiche','tier-reh','busch-gruen','baum-olive','fels-kante-i','fels-kante-j','fels-treppe-s','fels-treppe-n','fels-treppe-o','fels-treppe-w'].concat(SB.WEHR_IDS).forEach(function(i){brauch[i]=1});
  E.kartei={};(r[1].objekte||[]).forEach(function(o){E.kartei[o.id]=1});   // N11b5b: zum Nachladen
  var ids=(r[1].objekte||[]).filter(function(o){return o.id.indexOf('bk-')===0||brauch[o.id]}).map(function(o){return o.id});
  // nacheinander statt alle gleichzeitig: die Ladeanzeige des Editors zählt sonst jede Datei in jedem offenen Ladefenster mit
  return ids.reduce(function(k,id){return k.then(function(){return lade('kartei/obj/'+id+'.json').then(function(o){E.obj[id]=o},function(){})})},Promise.resolve())}).then(zeigen)
  .catch(function(e){el.innerHTML='<p class="witz">Stadt abgebrannt: '+esc(e.message)+'</p>'})}
function zeigen(){var el=E.el,O=E.orte,biome=O.biome||[],stile=O.baustile||[];
 var h='<style>.sbForm{display:flex;flex-wrap:wrap;gap:6px 12px}.sbForm label{display:flex;flex-direction:column;font-size:.9em}.sbForm input{width:7em}.sbZus{display:flex;flex-wrap:wrap;gap:2px 10px;font-size:.85em}'+
  '.sbZus label{display:flex;gap:3px;align-items:center}.sbKarte{overflow-x:auto;max-width:100%}.sbVar{display:flex;flex-wrap:wrap;gap:6px}.sbVar figure{margin:0;max-width:48%}.sbVar canvas{max-width:100%}'+
  '.sbFp canvas{width:320px;max-width:100%}#sbFenster{touch-action:none;cursor:grab;max-width:100%;background:#1a1410;display:block}</style>'+
  '<p>Ein Ort ist auf der Karte ein großes Bild. Es entsteht aus einem <b>Bauplan</b> (Einwohner, Biom, Baustil, Seed) und den <b>Teilen</b> des Baukastens. Der Plan stellt jedes Gebäude der Gebäudeliste innen in Blöcke mit Innenhof, an Gassen, mit 4 Toren (Tor-Gewerbe und Umland folgen mit N6b2c3). Gespeichert wird nur der Plan, gebaut wird das Bild im Bildkern, wenn der Ort ins Bild kommt. So kostet ein Weiler weniger als eine Hauptstadt und keine Stadt mehr als ihr Abriss.</p>'+
  '<p class="leise">Bis N6b sind alle Teile Skizzen: Bauklassen-Teile mit Farbtausch je Biom und Baustil. Die schöne Bauweise je Biom kommt mit N6b und N6c, die Baustile mit N6d, weitere Zusatzteile mit N6e.</p>';
 h+='<div class="sbForm">'+
  '<label>Einwohner <input id="sbOrtEinw" type="number" min="1" max="20000" value="150"></label>'+
  '<label>Schnellwahl <select id="sbArt"><option value="">nach Einwohnern</option>'+Object.keys(SB.ARTEN).map(function(a){return '<option value="'+a+'">'+ART_DE[a]+' · '+SB.ARTEN[a].einw.toLocaleString('de-DE')+'</option>'}).join('')+'</select></label>'+
  '<label>Biom <select id="sbBiom">'+biome.map(function(b){return '<option value="'+b.id+'">'+esc(b.de)+(b.nurAussenposten?' (nur Außenposten)':'')+'</option>'}).join('')+'</select></label>'+
  '<label>Baustil <select id="sbStil"><option value="">nach Biom</option>'+stile.map(function(s){return '<option value="'+s.id+'">'+esc(s.en)+'</option>'}).join('')+'</select></label>'+
  '<label>Seed <input id="sbSeed" type="number" min="0" max="4294967295" value="7"></label>'+
  '<label>&nbsp;<button class="knopf klein" id="sbWuerfel">🎲 Würfeln</button></label></div>'+
  '<div class="sbForm"><label>Außenposten (N6b4b4) <select id="sbPosten"><option value="">– kein, Ortsbild –</option>'+postenIds().map(function(p){return '<option value="'+p+'">'+esc(POSTEN_DE[p]||p)+'</option>'}).join('')+'</select></label>'+
  '<label>Eigener Ort liegt im <select id="sbOrtSeite">'+['south','north','east','west'].map(function(s){return '<option value="'+s+'">'+SEITE_DE[s]+'</option>'}).join('')+'</select></label>'+
  '<label>Leute <input id="sbLeute" type="number" min="1" max="16" value="5"></label></div>'+
  '<div class="sbForm"><label title="N7a1: ein echter Ort der Seed-Welt; Einwohner und Gebäudeliste aus der Ortsbilanz, Biom aus der Hauptzone, Fluss, Küste, Burgberg und Religion aus der Welt">Echter Ort (N7a1) <input type="checkbox" id="sbEcht"></label>'+
  '<label>Welt-Seed <input id="sbWeltSeed" type="number" min="0" max="4294967295" value="563520"></label><label>Ort Nr. <input id="sbOrtNr" type="number" min="0" value="0"></label>'+
  '<label>&nbsp;<button class="knopf klein" id="sbOrtWuerfel">🎲 anderer Ort</button></label>'+(N11B5B?'<label title="N11b5b: Wassermaske der Welt wie im Spiel (Fluss, Meer, Ufer) und hohe Flussbrücken mit Fahrrinne für Schiffe; aus = Ort ohne Weltwasser wie vorher"><input type="checkbox" id="sbWeltWasser" checked> Weltwasser und hohe Flussbrücken</label>':'')+'</div><p class="leise" id="sbEchtInfo"></p>'+
  '<p class="leise" id="sbBauweise"></p>'+
  '<p><label title="N6b2c3: stinkendes Gewerbe und Elendsbuden am Stinktor, Gräberstraße mit Friedhof, Gehöfte an den Ausfallstraßen"><input type="checkbox" id="sbAussen" checked> Vor den Toren und Umland</label> &nbsp; <label title="Auflage Schlamm (Thomas 30.11.2026): Schlamm in den Gassen, Pfützen, Bretter über Löchern, nasse Wäsche"><input type="checkbox" id="sbSchlamm"> Schlamm-Auflage</label> &nbsp; <label title="N6b2d: Wehrgang 4 Stufen hoch mit Zinnen, Türme 3 × 3 (6 Stufen), Tore mit Sturz, Treppen innen; aus = Platzhalter wie vorher"><input type="checkbox" id="sbWehr" checked> Begehbare Mauer</label> &nbsp; <label title="N6b2c4c1: ab Marktflecken mitten durch die Stadt mit Ufergassen, Brücken und Flusstoren; Weiler und Dörfer: Fluss vor dem Ort mit Furt. Im Spiel kommt die Richtung aus der Welt (orte.js flussAchse).">Fluss <select id="sbFluss"><option value="">keiner</option><option value="ns">Nord–Süd</option><option value="ow">Ost–West</option></select></label> &nbsp; <label title="N6b2c4c2: gerade Küste mit Kai, Molen und Holzstegen mit Anlegern, Seemauer mit Hafentor, Hafen/Werft/Seefischerei am Kai; Weiler und Dörfer: Strand mit Bootssteg. Mit Fluss mündet er ins Meer (Richtung quer zur Küste). Im Spiel kommt die Seite aus der Welt (orte.js kuesteSeite).">Küste <select id="sbKueste"><option value="">keine</option><option value="south">Süden</option><option value="north">Norden</option><option value="east">Osten</option><option value="west">Westen</option></select></label> &nbsp; <label title="N6b2c4c3: ab Marktflecken ein Burgberg am Stadtrand (Fels mit Terrassen und Treppen, oben Palast, Statthalter oder Tempel, ab Großstadt ein zweites Monument), die Mauer läuft über den Fels. Im Spiel nur, wenn Gebirge die Hauptzone ist (orte.js huegel)."><input type="checkbox" id="sbHuegel"> Hügel (Burgberg)</label> &nbsp; <label><input type="checkbox" id="sbUmland"> Nachbarschaftsbild (4 Felder Biom ringsum)</label> &nbsp; <label title="Größte Stadt (20.000 Einwohner) zum Messen"><input type="checkbox" id="sbProbe"> Probestadt 20.000 Einwohner</label></p>'+
  '<p id="sbInfo" class="leise"></p><div class="sbKarte" id="sbKarte"></div>'+
  '<h3>Varianten <span class="leise">(gleiche Wahl, vier Seeds; bis Marktflecken)</span></h3><p><button class="knopf" id="sbVarKnopf">Vier Varianten zeigen</button></p><div class="sbVar" id="sbVar"></div>'+
  '<h3>First Person <span class="leise">(der Ort als Kulisse)</span></h3><div class="sbFp"><canvas id="sbFp" width="'+FP.W+'" height="'+FP.H+'" class="pixel"></canvas>'+
  '<p><button class="knopf klein" id="sbLinks">◀</button> <span id="sbSeite"></span> <button class="knopf klein" id="sbRechts">▶</button></p>'+
  '<p>Abstand: <button class="knopf klein" data-sbstufe="1">½</button> <button class="knopf klein" data-sbstufe="2">¼</button> <button class="knopf klein" data-sbstufe="3">⅛</button></p></div>'+
  '<h3>Gebäudeliste nach Einwohnern <span class="leise">(N6b2c1, Biom und Seed von oben)</span></h3>'+
  '<p class="leise">Alle Gebäude, die der Ort hat und die später im Bild stehen und in der Stadtübersicht stehen. Versorgung wächst mit den Einwohnern (Vorbild: die freigegebene 10.000er-Skizze), dazu Grundbedarf je Größe und die Leitgebäude der Ortsbilanz. Alle Zahlen sind Vorschläge.</p>'+
  '<div class="sbForm"><label>Einwohner <input id="sbEinw" type="number" min="1" max="20000" value="10000"></label><label>&nbsp;<button class="knopf klein" id="sbListeKnopf">Liste zeigen</button></label></div><div id="sbListe"></div>'+
  '<h3>Messung</h3><p><button class="knopf" id="sbMessen">Alle Siedlungsarten dieses Bioms messen<small>Gehöft bis Marktflecken und Elendssiedlung am Stück, gedrosselt ×'+E.budgets.drossel+' · größter Einzelschritt · Bildspeicher · Kacheln</small></button></p><div id="sbTabelle"></div>'+
  '<p><button class="knopf" id="sbPostenMessen">Alle Außenposten dieses Bioms messen<small>N6b4b4 · Plan und Bild am Stück, gedrosselt ×'+E.budgets.drossel+' · größter Einzelschritt · Bildspeicher</small></button></p><div id="sbPostenTabelle"></div>'+
  '<p><button class="knopf" id="sbFensterMessen">Sichtfenster der Probestadt messen<small>20.000 Einwohner · Handy-Sicht 360 × 640 · 40-mal wischen · gedrosselt ×'+E.budgets.drossel+'</small></button></p><div id="sbFensterTabelle"></div>';
 el.innerHTML=h;
 $('#sbArt').onchange=function(){var a=$('#sbArt').value;if(a)$('#sbOrtEinw').value=SB.ARTEN[a].einw;neu()};$('#sbOrtEinw').onchange=function(){if($('#sbArt').value!=='slum')$('#sbArt').value='';neu()};['#sbBiom','#sbStil','#sbSeed'].forEach(function(q){$(q).onchange=neu});$('#sbUmland').onchange=function(){E.umland=$('#sbUmland').checked;neu()};$('#sbAussen').onchange=neu;$('#sbWehr').onchange=neu;$('#sbFluss').onchange=neu;$('#sbKueste').onchange=neu;$('#sbHuegel').onchange=neu;$('#sbSchlamm').onchange=neu;$('#sbProbe').onchange=function(){E.probe=$('#sbProbe').checked;neu()};
 ['#sbPosten','#sbOrtSeite','#sbLeute'].forEach(function(q){$(q).onchange=neu});
 $('#sbEcht').onchange=echt;if($('#sbWeltWasser'))$('#sbWeltWasser').onchange=neu;$('#sbWeltSeed').onchange=echt;$('#sbOrtNr').onchange=echt;$('#sbOrtWuerfel').onclick=function(){var n=E.welt&&E.welt.seed===(+$('#sbWeltSeed').value>>>0)?E.welt.A.orte.length:4000;$('#sbOrtNr').value=Math.floor(Math.random()*n);$('#sbEcht').checked=true;echt()};
 $('#sbWuerfel').onclick=function(){$('#sbSeed').value=Math.floor(Math.random()*1e6);neu()};
 $('#sbVarKnopf').onclick=varianten;$('#sbListeKnopf').onclick=gebListe;$('#sbEinw').onchange=gebListe;$('#sbMessen').onclick=messen;$('#sbPostenMessen').onclick=postenMessen;$('#sbFensterMessen').onclick=fensterMessen;
 $('#sbLinks').onclick=function(){E.seite=(E.seite+7)%8;fp()};$('#sbRechts').onclick=function(){E.seite=(E.seite+1)%8;fp()};
 [].forEach.call(el.querySelectorAll('[data-sbstufe]'),function(b){b.onclick=function(){E.stufe=+b.dataset.sbstufe;fpBau()}});
 neu()}
var GIPFEL_DE={'royal-palace':'Königspalast',governor:'Statthalter',temple:'Tempel',senate:'Senat'};
var ZWEIG_DE={households:'Wohnen',administration:'Verwaltung',faith:'Glaube',military:'Militär',economy:'Wirtschaft',underworld:'Unterwelt'};
var LAGE_DE={innen:'innen',tor:'vor dem Tor',umland:'Umland'},QUELLE_DE={versorgung:'Versorgung',grund:'Grundbedarf',leit:'Leitgebäude',wohnen:'Wohnen'};
function gebListe(){var z=$('#sbListe');z.innerHTML='<p class="leise">Der Stadtschreiber zählt …</p>';
 var los=function(){var SL=window.AT3_STADTLISTE,einw=Math.max(1,Math.min(20000,+$('#sbEinw').value|0)),t0=performance.now(),
   r=SL.probe(einw,$('#sbBiom').value,+$('#sbSeed').value>>>0,E.gebD),ms=performance.now()-t0,s=r.summe,gr={};
  r.gebaeude.forEach(function(g){(gr[g.haupt]=gr[g.haupt]||[]).push(g)});
  var h='<p><b>'+(ART_DE[r.art]||'Hauptstadt')+' mit '+einw.toLocaleString('de-DE')+' Einwohnern</b> · '+s.gebaeude+' Gebäude ('+s.innen+' innen, '+s.tor+' vor dem Tor'+(s.umland?', '+s.umland+' Umland':'')+') · Grundfläche innen '+s.flaeche+
   ' Planfelder (Bild ×1,5: '+Math.round(s.flaeche*2.25)+' Felder), vor dem Tor '+s.flaecheTor+' · gerechnet in '+ms.toFixed(2)+' ms</p>';
  if(r.wohnen.length)h+='<p class="leise">Wohnen je Stand: '+r.wohnen.map(function(w){return 'Stand '+w.stand+': '+w.leute+' Leute in '+w.n+' × '+w.haus+' (je '+w.je+')'}).join(' · ')+'</p>';
  h+='<table class="tabelle"><tr><th>Gebäude</th><th>Anzahl</th><th>Fläche</th><th>Lage</th><th>Herkunft</th></tr>';
  ['households','administration','faith','military','economy','underworld'].forEach(function(k){if(!gr[k])return;var n=gr[k].reduce(function(a,g){return a+g.n},0);
   h+='<tr><th colspan="5" style="text-align:left">'+ZWEIG_DE[k]+' · '+n+'</th></tr>'+gr[k].map(function(g){return '<tr><td>'+esc(g.name)+' <span class="leise">'+esc(g.zweig)+'</span></td><td>'+g.n+'</td><td>'+g.w+' × '+g.h+'</td><td>'+LAGE_DE[g.lage]+'</td><td>'+QUELLE_DE[g.quelle]+'</td></tr>'}).join('')});
  z.innerHTML=h+'</table>'};
 if(E.gebD)return los();
 lade('stadtliste.js').then(function(){return lade('daten/gebaeude.json')}).then(function(d){E.gebD=window.AT3_STADTLISTE.daten(d);los()})
  .catch(function(e){z.innerHTML='<p class="witz">Stadtschreiber verschollen: '+esc(e.message)+'</p>'})}
function wahl(seed){if($('#sbEcht')&&$('#sbEcht').checked&&E.echt){var we=Object.assign({},E.echt.w.opt);if(seed!=null)we.seed=seed;if($('#sbAussen')&&!$('#sbAussen').checked)we.aussen=false;if($('#sbWehr')&&!$('#sbWehr').checked)we.wehr=false;we.echt=true;if(N11B5B&&$('#sbWeltWasser')&&$('#sbWeltWasser').checked){var mk=maske();if(mk)we.welt=mk}return we}
 var w={einw:Math.max(1,Math.min(20000,+$('#sbOrtEinw').value|0)),biom:$('#sbBiom').value,stil:$('#sbStil').value,seed:seed==null?(+$('#sbSeed').value>>>0):seed};if($('#sbAussen')&&!$('#sbAussen').checked)w.aussen=false;if($('#sbWehr')&&!$('#sbWehr').checked)w.wehr=false;if($('#sbFluss')&&$('#sbFluss').value)w.fluss=$('#sbFluss').value;if($('#sbKueste')&&$('#sbKueste').value)w.kueste=$('#sbKueste').value;if($('#sbHuegel')&&$('#sbHuegel').checked)w.huegel=true;if($('#sbSchlamm')&&$('#sbSchlamm').checked)w.auflage='mud';
 if($('#sbArt').value==='slum')w.art='slum';
 if($('#sbPosten')&&$('#sbPosten').value){w.posten=$('#sbPosten').value;w.ortSeite=$('#sbOrtSeite').value;w.arb=Math.max(1,Math.min(16,+$('#sbLeute').value|0))}return w}
function leinwand(r){var c=document.createElement('canvas');c.width=Math.max(1,r.w);c.height=Math.max(1,r.h);if(!r.w)return c;var x=c.getContext('2d'),d=x.createImageData(r.w,r.h),P=S.PALETTEN[S.PALETTE].farben.map(S.farbe);
 for(var i=0;i<r.px.length;i++){var n=r.px[i];if(n===255)continue;var c3=P[n],o=i*4;d.data[o]=c3[0];d.data[o+1]=c3[1];d.data[o+2]=c3[2];d.data[o+3]=255}x.putImageData(d,0,0);c.className='pixel';return c}
var HOF_DE={cottage:'Kate',farmstead:'Bauernhof','villa-rustica':'Gutshof','herders-camp':'Hirtenlager',plantation:'Plantage','oasis-garden':'Oasengarten'};
function hofZahl(f){var n={};f.hoefe.forEach(function(h){n[h.art]=(n[h.art]|0)+1});return Object.keys(n).map(function(k){return n[k]+' '+(HOF_DE[k]||k)}).join(', ')}
// N7a1 Echter Ort: Erde einmal je Welt-Seed auf dem Hauptkern (nur im Editor, auf Knopfdruck), dann Wahl und Lage aus ortsbild.js
function echtLaden(seed){if(E.welt&&E.welt.seed===seed)return Promise.resolve(E.welt);
 return ['weltgen.js','ortsnamen.js','orte.js','aussenposten.js','ortsbild.js'].reduce(function(k,f){return k.then(function(){return lade(f)})},Promise.resolve())
  .then(function(){return Promise.all(['daten/rezepte.json','daten/kulturen.json','daten/religionen.json'].map(lade))}).then(function(r){
   var WG=window.AT3WG,O=window.AT3ORTE,SL=window.AT3_STADTLISTE,t=performance.now(),e=WG.erde(seed,1),A=WG.ansicht(e.buffer);
   E.welt={seed:seed,A:A,WG:WG,ON:window.AT3ORTSNAMEN,AP:window.AT3POSTEN,OB:window.AT3ORTSBILD,ms:performance.now()-t,
    D:{O:O,DD:O.daten(E.gebJ,r[0],r[1]),SL:SL,SLD:SL.daten(E.gebJ),REL:r[2].religionen,KK:r[1].kulturkreise}};return E.welt})}
// N11b5b: Wassermaske des echten Orts wie im Ortskern (ortskern.js maske), einmal je Welt und Ort gemerkt; Höhe am Ortspunkt aus dem Gelände der Welt
function maske(){var Wl=E.welt,x=E.echt;if(!Wl||!x||!Wl.OB.wasserMaske)return null;var key=Wl.seed+':'+x.k;if(E.maskeKey===key)return E.maske;
 try{var G=Wl.WG,p=Wl.OB.punkt(G,Wl.seed,Wl.A,x.k),puf=new Uint8Array(G.GEL_BYTES),cx=p[0]>>6,cy=p[1]>>6,b=G.ausschnitt(Wl.A,cx,cy,puf);G.gelaende({seed:Wl.seed,cx:cx,cy:cy,daten:b});
  var h0=new Uint16Array(b.buffer,b.byteOffset,G.FELDER)[((p[1]&63)<<6)|(p[0]&63)];E.maske=Wl.OB.wasserMaske(G,Wl.seed,Wl.A,x.k,x.w.roh.g,h0,puf,0,false)}catch(e){E.maske=null}
 E.maskeKey=key;return E.maske}
// N11b5b: Brückenbilder wie im Bildkern vorbereitet (bruebild.js, Kartei-Bilder, fehlt eins: graues Ersatzbild), einmal
function bruVor(){if(E.bru!==undefined)return E.bru;var BR=window.AT3BRUBILD;if(!BR||!N11B5B)return(E.bru=null);
 var liste=BR.ARTEN.map(function(id){return SB.malbild(hole(id))}),grau=S.naechste(132,128,122,S.PALETTE),du=new Uint8Array(64),he=new Uint8Array(64),i,r,k;
 for(i=0;i<64;i++){du[i]=S.dunkler(i);he[i]=i}for(r=0;r<S.REIHEN.length;r++)for(k=0;k<S.REIHEN[r].n-1;k++)he[S.START[r]+k]=S.START[r]+k+1;
 return(E.bru={B:BR.vorbereiten(liste,grau,S.dunkler(grau),he,du),sammeln:BR.sammeln,ersatz:liste.filter(function(x){return!x}).length})}
function echt(){var z=$('#sbEchtInfo');if(!$('#sbEcht').checked){E.echt=null;z.textContent='';neu();return}
 var seed=+$('#sbWeltSeed').value>>>0;z.textContent=E.welt&&E.welt.seed===seed?'':'Die Welt wird erschaffen … sieben Tage sind eingeplant, es dauert ein paar Sekunden.';
 setTimeout(function(){echtLaden(seed).then(function(Wl){var n=Wl.A.orte.length,k=Math.max(0,Math.min(n-1,+$('#sbOrtNr').value|0));$('#sbOrtNr').value=k;$('#sbOrtNr').max=n-1;
  E.echt={k:k,w:Wl.OB.wahl(seed,Wl.A,k,Wl.D,Wl.ON)};neu()}).catch(function(e){z.innerHTML='<span class="witz">Die Welt ist beim Erschaffen eingestürzt: '+esc(e.message)+'</span>'})},30)}
function we0(P,w){return w.welt?'<br>Flussbrücken: keine (kein Fluss quert eine Gasse)':''}
function echtInfo(P,w){var z=$('#sbEchtInfo');if(!w.echt||!E.echt||!E.welt){if(z&&!$('#sbEcht').checked)z.textContent='';return}var Wl=E.welt,x=E.echt.w,o=x.opt,L=Wl.OB.lage(Wl.WG,Wl.seed,Wl.A,E.echt.k,P),
  halb=Wl.AP.halb(x.roh.g),kom=function(v){return Math.round(v).toLocaleString('de-DE')},tor=function(t){return SEITE_DE[t.seite]+' ('+kom(t.x)+', '+kom(t.y)+')'};
 z.innerHTML='<b>'+esc(x.name)+'</b> · Ort '+E.echt.k+' von '+Wl.A.orte.length+' · '+kom(o.liste.einw)+' Einwohner · Biom '+esc(o.biom)+(o.fluss?' · Fluss '+(o.fluss==='ns'?'Nord–Süd':'Ost–West'):'')+(o.kueste?' · Küste im '+SEITE_DE[o.kueste]:'')+(o.huegel?' · Burgberg':'')+(o.religion?' · Religion '+esc(o.religion):'')+
  (x.stilKultur?' · Baustil der Kultur '+esc(x.stilKultur)+' (kommt mit N6d, bis dahin nach Biom)':'')+' · Plan-Seed '+o.seed+
  '<br>In der Welt: Ecke ('+kom(L.x0)+', '+kom(L.y0)+'), '+L.W+' × '+L.W+' Felder, Mitte = Ortspunkt ('+kom(L.punkt[0])+', '+kom(L.punkt[1])+')'+
  ' · Mauertore: '+(L.tore.length?L.tore.map(tor).join(', '):'keine (offener Ort)')+' · Straßen am Bildrand: '+(L.ausgaenge.filter(function(a){return a.art==='strasse'}).map(tor).join(', ')||'keine')+
  (P.W/2>halb?'<br><span class="witz">Bild ist breiter als der Platz, den die Außenposten frei lassen: halbe Breite '+(P.W>>1)+' statt höchstens '+halb+' Felder.</span>':'')+
  (P.flussbr?'<br>Flussbrücken (N11b5b): '+P.flussbr.n+' Brücke'+(P.flussbr.n===1?'':'n')+', '+(P.flussbr.st.length/5)+' Stücke, '+P.flussbr.br.map(function(b){return b.spuren+' Spuren, '+b.L+' Felder lang, '+b.hoch+' Stufen hoch, Fahrrinne '+b.rinne+' Felder'}).join('; ')+(P.flussbr.gleich?' · '+P.flussbr.gleich+' Spuren auf eine Höhe gebracht':'')+' · Flussschiffe gibt es noch nicht, sie fahren später durch die Fahrrinne':we0(P,w))+(E.ersatz?'<br><span class="witz">Plan gescheitert ('+esc(E.ersatz)+'), Ersatz ohne Vor-den-Toren-Ring.</span>':'')+(Wl.ms?' <span class="leise">· Welt gerechnet in '+kom(Wl.ms)+' ms</span>':'');Wl.ms=0}
function neu(){var w;try{w=wahl();if(E.probe){delete w.art;delete w.posten;w.einw=SB.PROBE_EINW}E.plan=planVon(w)}catch(e){$('#sbInfo').innerHTML='<span class="witz">'+esc(e.message)+'</span>';return}
 var B=(E.orte.biome||[]).filter(function(b){return b.id===w.biom})[0],st=(E.orte.baustile||[]).filter(function(s){return s.id===w.stil})[0];
 $('#sbBauweise').innerHTML='Bauweise im Biom: '+esc(B?B.bauweise:'')+(st?' · Baustil: '+esc(st.de)+(st.kulturen?' ('+esc(st.kulturen.join(', '))+')':''):'')+(B&&B.nurAussenposten?' · <span class="witz">Hier wohnen nur Außenposten. Und die nicht gern.</span>':'');
 var n=SB.zaehle(E.plan),P=E.plan,kb=(JSON.stringify(P).length/1024);
 if(P.posten){var Q=P.posten,bg={f:0,p:0,x:0};for(var q=0;q<Q.begeh.length;q++)bg[Q.begeh.charAt(q)]++;
  $('#sbInfo').innerHTML='<b>'+esc(POSTEN_DE[Q.id]||Q.id)+' · '+P.W+' × '+P.W+' Felder</b> · '+P.einw+' Leute · '+(Q.haus?'Hütte '+Q.haus.w+' × '+Q.haus.h:'')+(P.flur&&P.flur.hoefe.length?' ('+(HOF_DE[P.flur.hoefe[0].art]||P.flur.hoefe[0].art)+'), '+P.flur.felder+' Felder'+(P.flur.fehlt?' · <span class="witz">'+P.flur.fehlt+' ohne Platz</span>':''):'')+
   (Q.ziel?' · Ziel: '+(ZIEL_DE[Q.ziel.art]||Q.ziel.art):'')+'<br>Weg: '+Q.weg.felder+' Feldwegfelder bis zum Rand im '+SEITE_DE[Q.anschluss.seite]+' (Feld '+Q.weg.rand.i+', '+Q.weg.rand.j+'), draußen weiter zum Ort'+(Q.weg.fehlt?' · <span class="witz">'+Q.weg.fehlt+' Ziel ohne Weg</span>':'')+
   '<br>Begehbar: '+bg.f+' frei, '+bg.p+' nur zu Fuß, '+bg.x+' gesperrt'+(Q.anlage==='mine'?' (Untertage gesperrt, das Tor ist das Ende des Wegs)':'')+' · Plan '+kb.toFixed(1)+' KB · Bilder sind Platzhalter bis N6b4d';
  fenster(P,E.umland);E.fpRoh=null;fpBau();return}
 $('#sbInfo').innerHTML='<b>'+(E.probe?'Probestadt ':'')+ART_DE[P.art]+' mit '+P.einw.toLocaleString('de-DE')+' Einwohnern · '+P.W+' × '+P.W+' Felder</b>'+(P.umriss&&P.umriss.dorf?'':' · Blöcke '+P.nb+' × '+P.nb+' zu '+BK.feld(P.block)+' Feldern')+' · Seed '+P.seed+(E.umland?' · mit Umland':'')+' · '+n.haeuser+' Häuser, '+n.besondere+' besondere Bauten, '+n.mauer+' Mauerstücke, '+n.dinge+' Dinge'+(P.umriss?'<br>'+(P.umriss.dorf?'Gewachsen: '+DORF_DE[P.umriss.dorf]+(P.vielfalt?' · '+P.vielfalt.gaerten+' Gärten'+(P.vielfalt.gassen?', '+P.vielfalt.gassen+' Seitengassen':''):'')+' · '+P.umriss.tore.length+' Ausgänge: '+P.umriss.tore.map(function(t){return TOR_DE[t]}).join(', ')+' · ':'')+'Umriss '+UMRISS_DE[P.umriss.art]+(P.umriss.art==='offen'?'':', '+P.umriss.ecken+' Ecken'+(P.umriss.beulen?', '+P.umriss.beulen+' Beule'+(P.umriss.beulen>1?'n':''):'')+' · '+P.umriss.tore.length+' Tore: '+P.umriss.tore.map(function(t){return TOR_DE[t]}).join(', ')):'')+(P.aussen?'<br>Vor den Toren und Umland: Ring '+BK.feld(P.aussen.ring)+' Felder um '+BK.feld(P.aussen.innenW)+' innen · Stinktor '+TOR_DE[P.aussen.stinktor]+' ('+P.aussen.buden+' Elendsbuden) · Gräberstraße '+TOR_DE[P.aussen.graebertor]+' ('+P.aussen.graeber+' Grabhäuschen) · '+P.aussen.hoefe+' Gehöfte (davon '+P.aussen.hoefeExtra+' nach Einwohnern)':' · nur innen')+
  (P.kueste?'<br>Küste im '+({south:'Süden',north:'Norden',east:'Osten',west:'Westen'})[P.kueste.seite]+' · '+(P.kueste.strand?'Strand, '+P.kueste.stege+' Bootssteg'+(P.kueste.stege===1?'':'e'):P.kueste.hafentore+' Hafentor'+(P.kueste.hafentore===1?'':'e')+', '+P.kueste.molen+' Mole'+(P.kueste.molen===1?'':'n')+', '+P.kueste.stege+' Stege mit '+P.kueste.anleger+' Anlegern, '+P.kueste.hafen+' Hafenbau'+(P.kueste.hafen===1?'':'ten')+' am Kai'):'')+(P.wehr?'<br>Mauer begehbar: '+P.wehr.k.length.toLocaleString('de-DE')+' Felder Wehrgang (4 Stufen), '+P.wehr.tuerme.length+' Türme (6 Stufen), '+P.wehr.tore+' Tore mit Sturz, '+P.wehr.treppen.length+' Treppen hinauf':'')+(P.huegel?'<br>Burgberg mit '+P.huegel.stufen+' Stufen · oben '+P.huegel.gipfel.map(function(id){return GIPFEL_DE[id]||id}).join(' und ')+' · '+P.huegel.felder+' Felder gehoben':'')+(P.fluss?'<br>Fluss '+(P.fluss.achse==='ns'?'Nord–Süd':'Ost–West')+', '+BK.feld(P.fluss.breite)+' Felder breit · '+(P.fluss.furten!=null?P.fluss.furten+' Furt'+(P.fluss.furten===1?'':'en')+' (Fluss vor dem Ort)':P.fluss.bruecken+' Brücke'+(P.fluss.bruecken===1?'':'n')+' · '+P.fluss.tore+' Flusstor'+(P.fluss.tore===1?'':'e')):'')+
  (P.flur?'<br>Flur: '+P.flur.felder.toLocaleString('de-DE')+' Felder, '+P.flur.hoefe.length+' Höfe ('+hofZahl(P.flur)+'), '+P.flur.wege.toLocaleString('de-DE')+' Feldwegfelder'+(P.flur.fehlt?' · <span class="witz">'+P.flur.fehlt+' Felder ohne Platz</span>':''):'')+
  (P.gespiegelt?' · gespiegelt':'')+' · Plan '+kb.toFixed(1)+' KB im Speicher (gespeichert wird nur das Rezept: Einwohner, Biom, Stil, Seed)';
 echtInfo(P,w);fenster(P,E.umland);E.fpRoh=null;
 if(E.probe||P.g>GANZ_BIS){E.fpObj=null;$('#sbSeite').textContent='First Person nur bis Marktflecken (größere Orte wären am Stück zu groß; im Spiel nur sichtbare Kacheln).';var c=$('#sbFp');c.getContext('2d').clearRect(0,0,c.width,c.height)}else fpBau()}
// N11b5b: Teile, die ein echter Ort mit Weltwasser braucht und die beim Öffnen nicht geladen wurden (Marktstände, Schlammböden …), aus der Kartei nachladen, dann neu bauen
function nachladen(L,P,umland){if(!E.kartei)return;E.geholt=E.geholt||{};var ids=L.filter(function(id){return E.kartei[id]&&!E.obj[id]&&!E.geholt[id]});if(!ids.length)return;ids.forEach(function(id){E.geholt[id]=1});
 ids.reduce(function(k,id){return k.then(function(){return lade('kartei/obj/'+id+'.json').then(function(o){E.obj[id]=o},function(){})})},Promise.resolve()).then(function(){if(E.plan===P)fenster(P,umland)})}
// Sichtfenster (N6b2-0): Wischen wie später im Spiel; je Bild ein Schritt mit 4 ms, gezeichnet werden fertige Kacheln, sonst das Ersatzbild aus dem Plan
function fenster(P,umland){var lauf=++E.lauf,kb=SB.kachelBauer(P,hole,{umland:umland?4:0,bru:P.flussbr?bruVor():null}),z=$('#sbKarte'),PAL=S.PALETTEN[S.PALETTE].farben,bilder=new Map();E.kb=kb;
 z.innerHTML='<canvas id="sbFenster" class="pixel" title="Wischen zum Verschieben"></canvas><p class="leise" id="sbZaehler"></p>';
 var cv=$('#sbFenster'),cw=Math.max(240,Math.min(z.clientWidth||360,640)),ch=Math.min(480,Math.round(cw*4/3));cv.width=cw;cv.height=ch;var x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 var U=umland?4:0,vx=kb.ax-cw/2,vy=kb.ay+(P.W/2+U)*16-ch/2,zieh=null,zeit=0;
 var setz=function(){vx=Math.round(Math.max(0,Math.min(kb.w-cw,vx)));vy=Math.round(Math.max(0,Math.min(kb.h-ch,vy)));kb.sicht(vx,vy,cw,ch)};setz();
 cv.onpointerdown=function(e){zieh={x:e.clientX,y:e.clientY};cv.setPointerCapture(e.pointerId);cv.style.cursor='grabbing'};
 cv.onpointermove=function(e){if(!zieh)return;var f=cv.width/(cv.getBoundingClientRect().width||cv.width);vx-=(e.clientX-zieh.x)*f;vy-=(e.clientY-zieh.y)*f;zieh={x:e.clientX,y:e.clientY};setz()};
 cv.onpointerup=cv.onpointercancel=function(){zieh=null;cv.style.cursor='grab'};
 var kachelBild=function(k){var b=bilder.get(k.t);if(b&&b.px===k.px)return b.cv;var c=leinwand({w:k.w,h:k.h,px:k.px});bilder.set(k.t,{px:k.px,cv:c});return c};
 var ersatz=function(offen){if(!offen.length)return;var u=kb.umrisse(vx,vy,cw,ch),F=u.farben,ox=-vx,oy=-vy;x.save();x.beginPath();offen.forEach(function(k){x.rect(k.x+ox,k.y+oy,k.w,k.h)});x.clip();
  x.fillStyle=PAL[F.boden];x.beginPath();u.flaeche.forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0]+ox,p[1]+oy)});x.fill();
  u.bauten.forEach(function(b){var X=b.X+ox,Y=b.Y+oy,H=b.rolle==='mauer'?20:28,N=[X,Y],O=[X+b.fw*32,Y+b.fw*16],S2=[X+(b.fw-b.fh)*32,Y+(b.fw+b.fh)*16],Wp=[X-b.fh*32,Y+b.fh*16];
   x.fillStyle=PAL[F.wand];x.beginPath();x.moveTo(Wp[0],Wp[1]-H);x.lineTo(S2[0],S2[1]-H);x.lineTo(O[0],O[1]-H);x.lineTo(O[0],O[1]);x.lineTo(S2[0],S2[1]);x.lineTo(Wp[0],Wp[1]);x.fill();
   x.fillStyle=PAL[F.dach];x.beginPath();[N,O,S2,Wp].forEach(function(p,i){x[i?'lineTo':'moveTo'](p[0],p[1]-H)});x.fill()});x.restore()};
 (function tick(){if(lauf!==E.lauf)return;kb.schritt(4);x.clearRect(0,0,cw,ch);var vis=kb.sichtbare(),offen=[];
  vis.forEach(function(k){if(k.fertig){if(k.px)x.drawImage(kachelBild(k),k.x-vx,k.y-vy)}else offen.push(k)});ersatz(offen);
  bilder.forEach(function(b,t){var k=kb.kachel(t%kb.NX,(t/kb.NX)|0);if(!k||k.px!==b.px)bilder.delete(t)});
  var jetzt=performance.now();if(jetzt-zeit>250){zeit=jetzt;var s=kb.stand();if(s.fehlt.length)nachladen(s.fehlt,P,umland);$('#sbZaehler').innerHTML=(s.aufgebaut?'':'Fächer werden angelegt … · ')+'Im Bild '+s.imBild+' Kacheln, davon '+(vis.length-offen.length)+' fertig'+
   ' · gehalten '+s.gehalten+' / '+kb.grenze+' ('+(s.bytes/1024).toFixed(0)+' KB) · gebaut '+s.gebaut+' · verworfen '+s.verworfen+' · Gebäudebilder '+s.haeuser+' ('+(s.hausBytes/1024).toFixed(0)+' KB)'+
   ' · größter Schritt '+s.maxMs.toFixed(1)+' ms · Fächer '+s.aufbauMs.toFixed(0)+' ms in Schritten, Index '+(s.fachBytes/1024).toFixed(0)+' KB · Rohbild '+kb.w+' × '+kb.h+' ('+s.kacheln+' Kachelplätze)'+
   (s.fehlt.length?' · <span class="witz">fehlt: '+esc(s.fehlt.join(', '))+'</span>':'')+(s.ueber?' · <span class="witz">'+s.ueber+' Gebäude größer als geschätzt</span>':'')}
  requestAnimationFrame(tick)})()}
// Messung Sichtfenster: Probestadt 200 × 200, Handy-Sicht, 40-mal wischen; gedrosselt = Zeitanteil 4 ms / Drossel, größter Schritt ×Drossel
function fensterMessen(){var w=wahl(),n=E.budgets.drossel||4,g=E.budgets.gruppen.anlagen||{karte:{ms:8}},out=$('#sbFensterTabelle');out.textContent='Misst …';
 setTimeout(function(){var t0=performance.now(),P=SB.plan({einw:SB.PROBE_EINW,biom:w.biom,stil:w.stil,seed:w.seed}),tp=performance.now()-t0,kb=SB.kachelBauer(P,hole,{}),maxB=0,maxG=0,lang=0,sch=0,m=0,PW=P.W;
  var cx=kb.ax-180,cy=kb.ay+PW*16-320,lauf=function(){var f;do{var a=performance.now();f=kb.schritt(4/n);var d=(performance.now()-a)*n;if(d>m)m=d;if(d>g.karte.ms)lang++;sch++;var s=kb.stand();if(s.bytes>maxB)maxB=s.bytes;if(s.gehalten>maxG)maxG=s.gehalten}while(!f)};
  kb.sicht(cx,cy,360,640);lauf();for(var k=1;k<=40;k++){kb.sicht(cx+((k*997)%(PW*40))-PW*20,cy+((k*577)%(PW*20))-PW*10,360,640);lauf()}var s=kb.stand(),farbe=maxG<=32&&maxB<=2097152&&lang*50<=sch?'gruen':maxG<=32?'gelb':'rot';
  E.fensterMessung={plan:tp,s:s,maxB:maxB,maxG:maxG,lang:lang,schritte:sch,gross:m,farbe:farbe};
  out.innerHTML='<p>'+AMPEL[farbe]+' <b>Probestadt 20.000 Einwohner ('+PW+' × '+PW+' Felder)</b> · Plan '+tp.toFixed(0)+' ms (einmal) · Fächer '+(s.aufbauMs*n).toFixed(0)+' ms gedrosselt in Schritten · Index '+(s.fachBytes/1024).toFixed(0)+' KB · höchstens '+maxG+' Kacheln gehalten = '+(maxB/1024).toFixed(0)+' KB'+
   ' · gebaut '+s.gebaut+', verworfen '+s.verworfen+' · größter Schritt '+m.toFixed(1)+' ms gedrosselt · Schritte über '+g.karte.ms+' ms: '+lang+' von '+sch+'</p><p class="leise">Ziel: höchstens 32 Kacheln (≈ 2 MB), unabhängig von der Stadtgröße. Lange Einzelschritte kommen vom ersten Umfärben der Teile je Bauklasse (Vorwärmen mit N7a) und von der Speicherbereinigung.</p>'},30)}
function varianten(){var w=wahl(),z=$('#sbVar');z.innerHTML='';if(E.plan&&E.plan.g>GANZ_BIS&&w.art!=='slum'){z.innerHTML='<p class="leise">Varianten am Stück nur bis Marktflecken. Größere Orte: Seed würfeln und im Sichtfenster ansehen.</p>';return}
 [0,1,2,3].forEach(function(k){var P=planVon(Object.assign({},w,{seed:(w.seed+k*7919)>>>0})),r=SB.malen(P,hole,{}),f=document.createElement('figure'),cv=leinwand(r);
  f.appendChild(cv);var c=document.createElement('figcaption');c.className='leise';c.textContent='Seed '+P.seed+(P.gespiegelt?' · gespiegelt':'');f.appendChild(c);z.appendChild(f)})}
// First Person: der Plan von vier Seiten (gedreht), verkleinert auf den Abstand; schräge Seiten nimmt fp.js von der Nachbarrichtung
function klein(r,n){var f=1<<n,w=Math.max(1,Math.ceil(r.w/f)),h=Math.max(1,Math.ceil(r.h/f)),px=new Uint8Array(w*h).fill(255);
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var best=255;for(var dy=0;dy<f&&best===255;dy++)for(var dx=0;dx<f;dx++){var sy=y*f+dy,sx=x*f+dx;if(sy<r.h&&sx<r.w){var v=r.px[sy*r.w+sx];if(v!==255){best=v;break}}}px[y*w+x]=best}
 return{w:w,h:h,px:px}}
function fpBau(){if(!E.plan)return;[].forEach.call(E.el.querySelectorAll('[data-sbstufe]'),function(b){b.classList.toggle('an',+b.dataset.sbstufe===E.stufe)});
 if(!E.fpRoh){var P=E.plan;E.fpRoh=[];for(var d=0;d<4;d++){E.fpRoh.push(SB.malen(P,hole,{}));P=SB.drehen(P)}}
 var bilder=E.fpRoh.map(function(r){return BK.zuBild(klein(r,E.stufe))}),fig=hole('figur-arbeiter'),f=1<<E.stufe;
 E.fpObj={id:'sb-vorschau',kat:'einrichtung',bild:bilder[0],richtungen:bilder.slice(1)};S.ansichtenErgaenzen(E.fpObj);
 E.fpFig=null;if(fig){var fb=klein({w:fig.bild.w,h:fig.bild.h,px:(function(){var px=new Uint8Array(fig.bild.w*fig.bild.h).fill(255);fig.bild.z.forEach(function(z,y){for(var x=0;x<z.length;x++)if(z[x]!=='.')px[y*fig.bild.w+x]=S.ZEICHEN.indexOf(z[x])});return px})()},Math.max(0,E.stufe-1));
  E.fpFig={id:'sb-figur',kat:'einrichtung',bild:BK.zuBild(fb)};S.ansichtenErgaenzen(E.fpFig)}
 fp()}
function fp(){if(!E.fpObj)return;var x=$('#sbFp').getContext('2d'),sz=[{o:E.fpObj,r:E.seite,x:FP.W>>1,y:FP.H-14}];
 if(E.fpFig)sz.push({o:E.fpFig,r:0,x:(FP.W>>1)-Math.min(140,(E.fpObj.bild.w>>1)+10),y:FP.H-8});FP.zeichne(x,sz);
 $('#sbSeite').textContent='Seite '+(E.seite+1)+' von 8 · Abstand 1/'+(1<<E.stufe)}
// Messung: Siedlungsarten bis Marktflecken und Elendssiedlung (Probe-Einwohner) mit der aktuellen Wahl von Biom, Baustil, Seed; größere Orte misst das Sichtfenster. Gedrosselt = jedes Bild n-mal gebaut;
// größter Einzelschritt mit Zeitanteil 4 ms / Drossel gebaut und ×Drossel gerechnet (so lang dauert er auf einem 4× langsameren Handy).
function messen(){var w=wahl(),n=E.budgets.drossel||4,g=E.budgets.gruppen.anlagen||{karte:{ms:8},bildspeicher:4194304},zeilen=[];
 Object.keys(SB.ARTEN).filter(function(a){return SB.ARTEN[a].g<=GANZ_BIS}).forEach(function(a){var P=SB.plan({art:a,biom:w.biom,stil:w.stil,seed:w.seed}),t=performance.now(),r;for(var k=0;k<n;k++)r=SB.malen(P,hole,{});var ms=performance.now()-t;
  var b=SB.bauer(P,hole,{});while(!b.schritt(4/n));var s=b.bild(),gross=s.maxMs*n,kach=SB.kacheln(r).length,mem=r.w*r.h,kb=JSON.stringify(P).length/1024;
  var farbe=gross<=g.karte.ms&&mem<=g.bildspeicher?'gruen':gross<=2*g.karte.ms&&mem<=g.bildspeicher?'gelb':'rot';
  zeilen.push({art:a,W:P.W,bild:r.w+' × '+r.h,teile:r.teile,ms:ms,gross:gross,mem:mem,kach:kach,kb:kb,farbe:farbe,fehlt:r.fehlt.length})});
 E.messung=zeilen;
 $('#sbTabelle').innerHTML='<table class="tabelle"><tr><th>Art</th><th>Felder</th><th>Bild</th><th>Teile</th><th>ms ×'+n+'</th><th>größter Schritt</th><th>Bildspeicher</th><th>Kacheln</th><th>Plan</th></tr>'+zeilen.map(function(z){
  return '<tr><td>'+AMPEL[z.farbe]+' '+ART_DE[z.art]+'</td><td>'+z.W+' × '+z.W+'</td><td>'+z.bild+'</td><td>'+z.teile+'</td><td>'+z.ms.toFixed(1)+'</td><td>'+z.gross.toFixed(1)+' ms</td><td>'+(z.mem/1024).toFixed(0)+' KB</td><td>'+z.kach+'</td><td>'+z.kb.toFixed(1)+' KB</td></tr>'}).join('')+'</table>'+
  '<p class="leise">Budget „Große Anlagen“: Schritt ≤ '+g.karte.ms+' ms gedrosselt, Bildspeicher ≤ '+(g.bildspeicher/1048576).toFixed(0)+' MB je Bild (1 Byte je Bildpunkt). Gebaut wird einmal je Ort, der ins Bild kommt, im Bildkern (ab N7a), danach nur Kopieren der Kacheln.</p>'}
// N6b4b4: alle Postenarten mit der Wahl von Biom, Baustil, Seed und Ortsseite; Plan (Rechnung) und Bild gedrosselt wie messen()
function postenMessen(){var w=wahl(),n=E.budgets.drossel||4,g=E.budgets.gruppen.anlagen||{karte:{ms:8},bildspeicher:4194304},Z=[];
 postenIds().forEach(function(id){var o={art:id,biom:w.biom,stil:w.stil,seed:w.seed,arb:5,ortSeite:$('#sbOrtSeite').value},t0=performance.now(),P;for(var k=0;k<n;k++)P=SB.postenPlan(o);var tp=(performance.now()-t0);
  var t=performance.now(),r;for(k=0;k<n;k++)r=SB.malen(P,hole,{});var ms=performance.now()-t,b=SB.bauer(P,hole,{});while(!b.schritt(4/n));var s=b.bild(),gross=s.maxMs*n,mem=r.w*r.h;
  var farbe=gross<=g.karte.ms&&mem<=g.bildspeicher&&!P.posten.weg.fehlt?'gruen':gross<=2*g.karte.ms&&mem<=g.bildspeicher?'gelb':'rot';
  Z.push({id:id,W:P.W,tp:tp,ms:ms,gross:gross,mem:mem,bild:r.w+' × '+r.h,weg:P.posten.weg,farbe:farbe,fehlt:r.fehlt.length})});
 E.postenMessung=Z;
 $('#sbPostenTabelle').innerHTML='<table class="tabelle"><tr><th>Posten</th><th>Felder</th><th>Plan ms ×'+n+'</th><th>Bild ms ×'+n+'</th><th>größter Schritt</th><th>Bild</th><th>Bildspeicher</th><th>Weg</th></tr>'+Z.map(function(z){
  return '<tr><td>'+AMPEL[z.farbe]+' '+esc(POSTEN_DE[z.id]||z.id)+'</td><td>'+z.W+' × '+z.W+'</td><td>'+z.tp.toFixed(1)+'</td><td>'+z.ms.toFixed(1)+'</td><td>'+z.gross.toFixed(1)+' ms</td><td>'+z.bild+'</td><td>'+(z.mem/1024).toFixed(0)+' KB</td><td>'+z.weg.felder+(z.weg.fehlt?' <span class="witz">Ziel ohne Weg</span>':'')+'</td></tr>'}).join('')+'</table>'+
  '<p class="leise">Budget „Große Anlagen“: Schritt ≤ '+g.karte.ms+' ms gedrosselt, Bildspeicher ≤ '+(g.bildspeicher/1048576).toFixed(0)+' MB. Ein Posten wird im Spiel einmal gebaut, wenn er ins Bild kommt (N7a).</p>'}
return{aufbauen:aufbauen,E:E};
})();
