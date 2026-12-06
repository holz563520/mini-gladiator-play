// WAS DIE DATEI TUT: Erfindungen des Baumeister-Erfinders (Schritt N12f3, AT3_NEUAUSRICHTUNG.md 3.4): prüft daten/erfindungen.json gegen den Gebäudekatalog
// (gebaeude.json), ordnet die Erfindungen in sinnvoller Reihenfolge und sagt, welche bei einem Parkzustand (Parkstufe, Stufe der Bauhütte, Ruhm, fertige
// Erfindungen) als Nächstes erforscht werden können. pruefen() nennt Fehler (sperren die Übernahme) und Hinweise. Nur Gebäude, Buden und Ausbaustufen, die im
// Katalog schon stehen; neue Dinge nur als „ideen“ (Vorschlag an Thomas, Regel 11). Reine Rechnung ohne Bildschirm und ohne Abhängigkeiten, läuft auf jedem Kern;
// im Spiel später im Weltkern (Regel 13). Kosten fest durch die Länge der Liste (unter 100 Einträge), nichts hängt von der Weltgröße ab (Regel 14).
// Der Anschluss an den Plantisch (Probelauf starten, Bauvorschlag) kommt mit N12f2c.
(function(root){
'use strict';
var ID=/^[a-z0-9]+(-[a-z0-9]+)*$/, DEUTSCH=/[äöüÄÖÜß„“]|\b(der|und|nicht|ist|eine?|wurde|schade)\b/i;   // grobe Sprachprobe für Spieltexte (Regel 10)
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function nachId(L,id){for(var i=0;i<(L||[]).length;i++)if(L[i].id===id)return L[i];return null}
function bh(E,s){for(var i=0;i<(E.bauhuette||[]).length;i++)if(E.bauhuette[i].stufe===s)return E.bauhuette[i];return null}
function ruhmMax(E){return E.ruhm&&ganz(E.ruhm.max,1,100000)?E.ruhm.max:150}

// ── Prüfer: E = erfindungen.json, KAT = gebaeude.json (ganz oder nur .gebaeude) ──
function pruefen(E,KAT){
 var F=[],H=[],f=function(id,t){F.push({id:id,text:t})},h=function(id,t){H.push({id:id,text:t})};
 var kat=Array.isArray(KAT)?KAT:(KAT&&KAT.gebaeude)||[],G={};kat.forEach(function(g){G[g.id]=g});
 if(!E||E.format!=='at3-erfindungen'||E.version!==1){f('datei','Format at3-erfindungen, Version 1 erwartet');return{fehler:F,hinweise:H,zahlen:{}}}
 var A=E.arten||{},PS=(E.parkstufen||[]).map(function(p){return p.stufe}),RM=ruhmMax(E);
 [1,2,3,4].forEach(function(s){if(PS.indexOf(s)<0)f('parkstufen','Parkstufe '+s+' fehlt')});
 [1,2,3].forEach(function(s){var b=bh(E,s);if(!b)f('bauhuette','Bauhütte Stufe '+s+' fehlt');else if(!b.name||DEUTSCH.test(b.name))f('bauhuette','Stufe '+s+' braucht einen englischen Namen');
  else (b.parkstufen||[]).forEach(function(p){if(PS.indexOf(p)<0)f('bauhuette','Stufe '+s+': unbekannte Parkstufe '+p)})});
 var grund={};(E.grundbestand||[]).forEach(function(id){if(!G[id])f(id,'Grundbestand: nicht im Gebäudekatalog');else if(G[id].bereich!=='arena')f(id,'Grundbestand: nicht auf dem Arena-Gelände');grund[id]=1});
 var L=E.erfindungen||[],ids={},belegt={},n={attraktion:0,bude:0,verbesserung:0,schleife:0};
 L.forEach(function(e){
  var id=e&&e.id;if(!id||!ID.test(id)){f(String(id),'Kennung fehlt oder ist nicht klein-mit-Bindestrich');return}
  if(ids[id])f(id,'Kennung doppelt');ids[id]=e;
  var a=A[e.art];if(!a){f(id,'unbekannte Art „'+e.art+'“');return}
  n[e.art]=(n[e.art]||0)+1;
  if(e.art==='schleife'){f(id,'Einfälle für die Warteschleife sind noch neu: nur unter „ideen“ (Vorschlag an Thomas)');return}
  var g=G[e.gebaeude];
  if(!g){f(id,'Gebäude „'+e.gebaeude+'“ steht nicht im Katalog (neue Dinge nur unter „ideen“)');return}
  if(g.bereich!=='arena')f(id,'Gebäude liegt nicht auf dem Arena-Gelände');
  if(a.zugang.indexOf(g.zugang)<0)f(id,'Art '+a.de+' passt nicht zum Zugang „'+g.zugang+'“ von '+g.name);
  var st=g.groesse&&g.groesse.stufen;
  if(e.stufe!=null){
   if(e.art!=='verbesserung')f(id,'Ausbaustufe nur bei Art Verbesserung');
   if(!st||!ganz(e.stufe,2,st.length))f(id,'Ausbaustufe '+e.stufe+' gibt es bei '+g.name+' nicht (2 … '+(st?st.length:0)+')');
   else if(e.name!==st[e.stufe-1].name)f(id,'Name „'+e.name+'“ ≠ Stufenname „'+st[e.stufe-1].name+'“');
  }else{
   if(e.art==='verbesserung'&&g.zugang!=='teil')f(id,'Verbesserung an einer Attraktion braucht eine Ausbaustufe');
   if(e.name!==g.name)f(id,'Name „'+e.name+'“ ≠ Katalogname „'+g.name+'“');
   if(grund[e.gebaeude])f(id,g.name+' ist schon im Grundbestand');
  }
  var k=e.gebaeude+'#'+(e.stufe||1);if(belegt[k])f(id,'Schaltet dasselbe frei wie '+belegt[k]);belegt[k]=id;
  var v=e.voraussetzung||{};
  if(!ganz(v.parkstufe,1,4))f(id,'Parkstufe 1 … 4 erwartet');
  if(!ganz(v.bauhuette,1,3))f(id,'Stufe der Bauhütte 1 … 3 erwartet');
  else{var b=bh(E,v.bauhuette);if(b&&ganz(v.parkstufe,1,4)&&(b.parkstufen||[]).indexOf(v.parkstufe)<0)f(id,'Parkstufe '+v.parkstufe+' braucht eine höhere Bauhütte als Stufe '+v.bauhuette)}
  if(!ganz(v.ruhm,0,RM))f(id,'Ruhm 0 … '+RM+' erwartet');
  if(!Array.isArray(v.nach))f(id,'„nach“ muss eine Liste sein');
  var p=e.probelauf||{};
  if(!ganz(p.tage,1,60))f(id,'Probelauf: 1 … 60 Spieltage erwartet');
  if(!ganz(p.kosten,0,100000))f(id,'Probelauf: Kosten in ganzem Gold erwartet');
  if(!p.satz||typeof p.satz!=='string'||p.satz.length<10)f(id,'Probelauf: Satz für den Bericht fehlt');
  else if(DEUTSCH.test(p.satz))f(id,'Probelauf: Satz muss englisch sein (Regel 10)');
  else if(p.satz.length>160)h(id,'Probelauf-Satz länger als 160 Zeichen');
  if(!/volunteer|candidate/i.test(p.satz||''))h(id,'Probelauf ohne Freiwilligen');
  if(!e.wirkung||DEUTSCH.test(e.wirkung))f(id,'Wirkung (englisch) fehlt');
 });
 // Voraussetzungen: vorhanden, nicht später freischaltbar als die Erfindung selbst, keine Kreise
 L.forEach(function(e){var v=e&&e.voraussetzung;if(!v||!Array.isArray(v.nach))return;
  v.nach.forEach(function(x){var q=ids[x];if(!q){f(e.id,'„nach“: unbekannte Erfindung '+x);return}if(x===e.id){f(e.id,'braucht sich selbst');return}
   var w=q.voraussetzung||{};if(w.parkstufe>v.parkstufe||w.bauhuette>v.bauhuette||w.ruhm>v.ruhm)f(e.id,'braucht '+x+', das erst später freigeschaltet wird')})});
 var reihe=reihenfolge(E);if(reihe.kreis.length)f('nach','Kreis in den Voraussetzungen: '+reihe.kreis.join(', '));
 // Abdeckung: jede Attraktion, Bude und jedes Bauteil des Arena-Geländes ist Grundbestand oder Erfindung (Betriebsgebäude kommen über den Bedarf)
 kat.forEach(function(g){if(g.bereich!=='arena'||g.zugang==='tuer'||grund[g.id]||(E.andererWeg&&E.andererWeg[g.id]))return;      // N15e3b: andererWeg = kommt über ein eigenes System (Apotheke über die Wirtschaft)
  if(!L.some(function(e){return e.gebaeude===g.id&&!e.stufe}))h(g.id,g.name+' ('+g.zugang+') ist weder Grundbestand noch Erfindung')});
 // Stufenreihe: Stufe s braucht Stufe s−1 (über „nach“, auch mittelbar)
 L.forEach(function(e){if(!e.stufe||e.stufe<3)return;var vor=L.filter(function(x){return x.gebaeude===e.gebaeude&&x.stufe===e.stufe-1})[0];
  if(vor&&!braucht(ids,e.id,vor.id))f(e.id,'Ausbaustufe '+e.stufe+' muss nach Stufe '+(e.stufe-1)+' ('+vor.id+') kommen')});
 L.forEach(function(e){if(e.stufe!==2)return;var basis=L.filter(function(x){return x.gebaeude===e.gebaeude&&!x.stufe})[0];
  if(basis&&!braucht(ids,e.id,basis.id))f(e.id,'Ausbaustufe 2 muss nach '+basis.id+' kommen')});
 // Ideen: wirklich neu, nicht im Katalog, nicht schon Erfindung
 (E.ideen||[]).forEach(function(i){if(!i||!ID.test(i.id||''))return f(String(i&&i.id),'Idee ohne gültige Kennung');
  if(G[i.id]||ids[i.id])f(i.id,'Idee ist schon Gebäude oder Erfindung');if(!A[i.art])f(i.id,'Idee mit unbekannter Art');
  if(i.status!=='vorschlag')f(i.id,'Ideen bleiben Vorschlag, bis Thomas zustimmt (Regel 11)')});
 if((E.ideen||[]).length)h('ideen',(E.ideen||[]).length+' neue Ideen warten auf Thomas (nicht freischaltbar)');
 return{fehler:F,hinweise:H,zahlen:{erfindungen:L.length,attraktion:n.attraktion,bude:n.bude,verbesserung:n.verbesserung,ideen:(E.ideen||[]).length,grundbestand:(E.grundbestand||[]).length}};
}
// Braucht a (mittelbar) b?
function braucht(ids,a,b){var s=[a],seen={};while(s.length){var x=s.pop();if(seen[x])continue;seen[x]=1;var e=ids[x];if(!e)continue;
 var N=(e.voraussetzung&&e.voraussetzung.nach)||[];for(var i=0;i<N.length;i++){if(N[i]===b)return true;s.push(N[i])}}return false}

// ── Reihenfolge: nach Bauhütte, Parkstufe, Ruhm, Datei; Voraussetzungen immer vorher (stabil). kreis = Kennungen, die nicht einzuordnen waren. ──
function reihenfolge(E){
 var L=(E.erfindungen||[]).slice(),pos={};L.forEach(function(e,i){pos[e.id]=i});
 function v(e){return e.voraussetzung||{}}
 L.sort(function(a,b){return (v(a).bauhuette-v(b).bauhuette)||(v(a).parkstufe-v(b).parkstufe)||(v(a).ruhm-v(b).ruhm)||(pos[a.id]-pos[b.id])});
 var fertig={},aus=[],rest=L,weiter=true;
 while(rest.length&&weiter){weiter=false;var neu=[];
  for(var i=0;i<rest.length;i++){var e=rest[i],N=v(e).nach||[];
   if(N.every(function(x){return fertig[x]||!pos.hasOwnProperty(x)})&&!weiter){fertig[e.id]=1;aus.push(e.id);weiter=true}else neu.push(e)}
  rest=neu}
 return{ids:aus,kreis:rest.map(function(e){return e.id})};
}
// ── Was ist bei Zustand Z = {parkstufe, bauhuette, ruhm, fertig:[ids]} erforschbar? frei = jetzt möglich; gesperrt = mit Grund (für Editor und Plantisch) ──
function verfuegbar(E,Z){
 Z=Z||{};var fertig={};(Z.fertig||[]).forEach(function(x){fertig[x]=1});var ruhm=Math.max(0,+Z.ruhm||0),frei=[],gesperrt=[];
 reihenfolge(E).ids.forEach(function(id){var e=nachId(E.erfindungen,id),v=e.voraussetzung,g=[];if(fertig[id])return;
  if((Z.parkstufe|0)<v.parkstufe)g.push('park');if((Z.bauhuette|0)<v.bauhuette)g.push('bauhuette');if(ruhm<v.ruhm)g.push('ruhm');
  (v.nach||[]).forEach(function(x){if(!fertig[x])g.push('nach:'+x)});
  if(g.length)gesperrt.push({id:id,gruende:g});else frei.push(id)});
 return{frei:frei,gesperrt:gesperrt};
}
// Alles, was bei Parkstufe, Bauhütte und Ruhm nacheinander erforschbar wäre (fertig wächst, bis nichts mehr dazukommt). Für die Probe im Editor und Tests.
function erreichbar(E,Z){var fertig=(Z&&Z.fertig||[]).slice(),r;
 do{r=verfuegbar(E,{parkstufe:Z.parkstufe,bauhuette:Z.bauhuette,ruhm:Z.ruhm,fertig:fertig});fertig=fertig.concat(r.frei)}while(r.frei.length);
 return fertig}
// Eine Erfindung je Zeile wie in der Datei im Repository
function alsText(E){var K=Object.keys(E),z=K.map(function(k){var w=E[k];
 if(Array.isArray(w)&&w.length&&typeof w[0]==='object')return ' '+JSON.stringify(k)+': [\n'+w.map(function(x){return '  '+JSON.stringify(x)}).join(',\n')+'\n ]';
 if(w&&typeof w==='object'&&!Array.isArray(w)&&Object.keys(w).some(function(q){return w[q]&&typeof w[q]==='object'}))return ' '+JSON.stringify(k)+': {\n'+Object.keys(w).map(function(q){return '  '+JSON.stringify(q)+': '+JSON.stringify(w[q])}).join(',\n')+'\n }';
 return ' '+JSON.stringify(k)+': '+JSON.stringify(w)});
 return '{\n'+z.join(',\n')+'\n}\n'}

var API={pruefen:pruefen,reihenfolge:reihenfolge,verfuegbar:verfuegbar,erreichbar:erreichbar,braucht:braucht,alsText:alsText};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3ERFINDUNGEN=API;
})(typeof self!=='undefined'?self:this);
