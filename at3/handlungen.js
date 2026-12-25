// WAS DIE DATEI TUT: Handlungen „Deal with it“ von Arena Theory 3.0 (Schritt N10a1, Neuausrichtung 9 und 14.4–14.5). Handlungsmenü je Ziel (Person, Gruppe,
// Gebäude, Ort, Karawane, Außenposten; höchstens 5, bereite zuerst), Vorschau mit Preis, Dauer und einem englischen Beratersatz, Ausführen der ersten zwei Handlungen
// Bestechen und Gerücht, Folgen in Rangordnung und Ortsbilanz (Gold, Ruf, Haltung, Beziehungen, Ortsbilanz auf Zeit, Wissen; Tod mit Nachfolger über nachfolge.js).
// Spielerschutz: nie gegen eigene Personen oder Spielerbesitz, keine Folge trifft sie, niemand schlägt zurück. Gerüchte laufen nur über bestehende Beziehungen.
// Kerne: reine Rechnung ohne Bildschirm und ohne Zufall (gleiche Daten = gleiches Ergebnis); Kosten nur je Ziel und seinen Kontakten, nie je Weltgröße.
// Jetzt nur im Master-Editor (Menü „Deal with it“) und in Tests; im Spiel mit N10a2. Braucht politik.js und nachfolge.js.
(function(root){
'use strict';
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
var NF=root.AT3NACHFOLGE||(typeof require==='function'?require('./nachfolge.js'):null);
var AKTIV_PFLICHT=['bestechen','geruecht'];
var ZIELE_PFLICHT=['person','gruppe','gebaeude','ort','karawane','aussenposten'];
var FOLGEN_PFLICHT=['gold','ruf','haltung','beziehung','ortsbilanz','wissen','tod','nachfolger'];
var BILANZ=['wohlstand','stimmung','handel'];
// Erweiterungen: weitere Handlungen in eigenen Dateien (N10c hundehatz.js, N10b1 angriff.js); ohne angemeldete Datei bleibt eine aktive Handlung „kommt“. x: {preis, grund, ausfuehrbar, vorschauSatz, folgen, ereignis, grundEn, welt}
var EXTRA={};function erweitere(id,x){if(id&&x)EXTRA[id]=x}
function hilfe(){return{ziel:ziel,lebt:lebt,rangVon:rangVon}}
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function kopie(o){return JSON.parse(JSON.stringify(o))}
function nachId(a,b){return a<b?-1:a>b?1:0}
function klemm(H,feld,v){var g=(H.grenzen||{})[feld];return g?Math.max(g[0],Math.min(g[1],v)):v}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function satz(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}

// ---------- Katalog prüfen. K = politik.json, ctx = politik.kontext(...)
function pruefen(H,K,ctx){ctx=ctx||{};var F=[],Hw=[];function f(art,id,text){F.push({art:art,id:id,text:text})}
 if(H.format!==1)f('format','handlungen','Format 1 erwartet');
 ['zielarten','handlungen','folgenarten'].forEach(function(l){var s={};if(!liste(H[l]).length)f('liste',l,'Liste fehlt oder ist leer');
  liste(H[l]).forEach(function(x){if(!x||!x.id)f('id',l,'Eintrag ohne Kennung');else if(s[x.id])f('id',l+':'+x.id,'Kennung doppelt');else s[x.id]=1;
   if(x&&!x.de)f('text',l+':'+x.id,'deutsche Bezeichnung fehlt');if(x&&!x.en)f('text',l+':'+x.id,'englischer Text fehlt');
   [x&&x.en,x&&x.en_kurz].forEach(function(t){if(t&&PO){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten',l+':'+x.id,'verbotenes Wort: '+v.join(', '))}})})});
 var Z=ids(H.zielarten),HA=ids(H.handlungen),FA=ids(H.folgenarten),E=ids(K&&K.ereignisarten),BA=ids(K&&K.beziehungsarten);
 ZIELE_PFLICHT.forEach(function(z){if(!Z[z])f('abdeckung','ziel:'+z,'Zielart fehlt');else if(!liste(H.handlungen).some(function(h){return h.ziele.indexOf(z)>=0}))f('abdeckung','ziel:'+z,'keine Handlung für diese Zielart')});
 AKTIV_PFLICHT.forEach(function(a){if(!HA[a])f('abdeckung','handlung:'+a,'Handlung fehlt');else if(!HA[a].aktiv)f('abdeckung','handlung:'+a,'muss mit N10a aktiv sein')});
 FOLGEN_PFLICHT.forEach(function(a){if(!FA[a])f('abdeckung','folge:'+a,'Folgenart fehlt')});
 liste(H.handlungen).forEach(function(h){var id='handlung:'+h.id;if(!liste(h.ziele).length)f('feld',id,'keine Ziele');liste(h.ziele).forEach(function(z){if(!Z[z])f('verweis',id,'unbekannte Zielart '+z)});
  if(!/^N\d+[a-z]\d*$/.test(h.schritt||''))f('feld',id,'Schritt fehlt');if(h.aktiv&&AKTIV_PFLICHT.indexOf(h.id)<0&&!EXTRA[h.id])f('feld',id,'erst mit '+h.schritt+' aktiv');
  if(h.braucht&&!BA[h.braucht])f('verweis',id,'braucht unbekannte Beziehungsart '+h.braucht)});
 var M=H.menue||{};if(!(M.max>=1&&M.max<=5))f('wert','menue','höchstens 5 Handlungen je Ziel (Handy)');
 ['ruf','haltung','wohlstand','stimmung','handel','beziehung'].forEach(function(g){var x=(H.grenzen||{})[g];if(!x||!(x[0]<x[1]))f('wert','grenzen:'+g,'Grenze fehlt')});
 var B=H.bestechen||{};if(!BA[B.beziehung])f('verweis','bestechen','unbekannte Beziehungsart '+B.beziehung);if(!E[B.ereignis])f('verweis','bestechen','Ereignisart fehlt in politik.json: '+B.ereignis);
 ['grund','dauer','wert','tage'].forEach(function(k){if(!(B[k]>0))f('wert','bestechen:'+k,'muss größer 0 sein')});
 if(B.haltung<0)f('wert','bestechen:haltung','Bestechung darf die Haltung nicht senken');
 var G=H.geruecht||{};if(!E[G.ereignis])f('verweis','geruecht','Ereignisart fehlt in politik.json: '+G.ereignis);else if(!E[G.ereignis].feindlich)Hw.push({art:'hinweis',id:'geruecht',text:'Ereignisart ist nicht feindlich'});
 if(!(G.stufen>=1&&G.stufen<=3))f('wert','geruecht:stufen','Reichweite 1–3 Stufen (keine allwissenden NPCs)');if(!(G.glaubeMin>0&&G.glaubeMin<G.glaube))f('wert','geruecht:glaube','Glaube muss unter die Schwelle fallen können');
 var s={};liste(G.arten).forEach(function(a){var id='geruecht:'+a.id;if(s[a.id])f('id',id,'Kennung doppelt');s[a.id]=1;if(!a.de||!a.en)f('text',id,'Text fehlt');
  if(a.en&&PO){var v=PO.verboten(ctx.verboten,a.en);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}
  liste(a.ziele).forEach(function(z){if(!Z[z])f('verweis',id,'unbekannte Zielart '+z);else if(HA.geruecht&&HA.geruecht.ziele.indexOf(z)<0)f('verweis',id,'Gerücht hat keine Zielart '+z)});
  if(!(a.tage>0))f('wert',id,'Tage > 0');if(!BILANZ.some(function(k){return a[k]})&&!a.ruf)f('wert',id,'wirkt auf nichts')});
 if(!liste(G.arten).length)f('liste','geruecht','keine Gerüchtarten');
 Object.keys(EXTRA).sort().forEach(function(k){if(EXTRA[k].pruefen)EXTRA[k].pruefen(H,K,ctx,f,Hw,{ids:ids,E:E,Z:Z,HA:HA})});
 liste(H.handlungen).filter(function(h){return h.aktiv}).forEach(function(h){h.ziele.forEach(function(z){if(h.id==='geruecht'&&!liste(G.arten).some(function(a){return a.ziele.indexOf(z)>=0}))f('abdeckung','geruecht:'+z,'keine Gerüchtart für '+z)})});
 liste(H.handlungen).forEach(function(h){if(h.frei===false&&h.aktiv)Hw.push({art:'vorschlag',id:'handlung:'+h.id,text:'Vorschlag, noch nicht freigegeben (Regel 11)'})});
 return{fehler:F,hinweise:Hw,zahlen:{zielarten:liste(H.zielarten).length,handlungen:liste(H.handlungen).length,aktiv:liste(H.handlungen).filter(function(h){return h.aktiv}).length,geruechte:liste(G.arten).length}}}

// ---------- Prüfwelt: Prüffall aus nachfolge.json nach allen Fällen, dazu Orte, Gruppen, Gebäude, Ruf und Haltung aus handlungen.json.
function welt(H,N,K,ctx){var B=H.beispiel||{},X=NF?NF.ablauf(N,K,N.beispiel,ctx).welt:kopie(N.beispiel);X.tag=B.tag|0;X.faelle=[];
 var P=ids(X.personen);liste(B.personen).forEach(function(o){var p=P[o.id];if(p)Object.keys(o).forEach(function(k){if(k!=='id')p[k]=o[k]})});
 liste(X.personen).forEach(function(p){if(p.ruf==null)p.ruf=50;if(p.haltung==null)p.haltung=0});
 X.orte=kopie(liste(B.orte));X.gruppen=kopie(liste(B.gruppen));X.gebaeude=kopie(liste(B.gebaeude));X.spieler=kopie(B.spieler||{gold:0});
 X.eingriffe=[];X.geruechte=[];X.ereignisse=[];X.protokoll=[];Object.keys(EXTRA).sort().forEach(function(k){if(EXTRA[k].welt)EXTRA[k].welt(H,X)});return X}

// ---------- Ziel auflösen. z = {art, id}. Ergebnis: {art, id, name, obj, leiter (Person), ort, mitglieder}
function ziel(W,z){var P=ids(W.personen),o=null,r={art:z&&z.art,id:z&&z.id,name:'',obj:null,leiter:null,ort:'',mitglieder:[]};if(!z)return r;
 if(z.art==='person'){o=P[z.id];if(o){r.leiter=o;r.ort=o.ort||'';r.mitglieder=[o]}}
 else if(z.art==='gruppe'){o=ids(W.gruppen)[z.id];if(o){r.leiter=P[o.leiter]||null;r.ort=o.ort;r.mitglieder=liste(o.mitglieder).map(function(m){return P[m]}).filter(Boolean)}}
 else if(z.art==='gebaeude'){o=ids(W.gebaeude)[z.id];if(o){r.leiter=P[o.leiter]||null;r.ort=o.ort}}
 else if(z.art==='ort'){o=ids(W.orte)[z.id];if(o)r.ort=o.id}
 else o=ids(W[z.art==='karawane'?'karawanen':'aussenposten'])[z.id]||null;
 r.obj=o;r.name=o?o.name:'';return r}
// Spielerschutz: eigene Person, Spieler, Spielerbesitz oder eine Gruppe/ein Gebäude unter eigener Leitung.
function eigen(W,r){var B=ids(W.besitz);if(!r.obj)return false;if(r.art==='person')return !!r.obj.spieler||r.id==='spieler';
 if(r.leiter&&r.leiter.spieler)return true;if(r.art==='gruppe')return r.mitglieder.some(function(m){return m.spieler});
 if(r.art==='gebaeude'){var b=B[r.obj.besitz];return !!b&&(b.art==='spielerbesitz'||b.eigner==='spieler')}return false}
function rangVon(K,W,ctx,pid){var r=0;liste(W.aemter).forEach(function(a){if(a.inhaber===pid)r=Math.max(r,PO.rang(K,ctx,{amt:a}))});return r}

// ---------- Preis, Grund für Sperre, Vorschau
function art(H,a){return ids((H.geruecht||{}).arten)[a]||null}
function preis(H,K,W,ctx,auf){var r=ziel(W,auf.ziel),B=H.bestechen||{},G=H.geruecht||{};
 if(auf.handlung==='bestechen'){var l=r.leiter;if(!l)return 0;var p=(B.grund|0)+(B.jeRang|0)*rangVon(K,W,ctx,l.id)+Math.round((l.vermoegen|0)*(B.vermoegenProzent|0)/100);
  if(r.art==='gruppe')r.mitglieder.forEach(function(m){if(m!==l)p+=Math.round(((B.grund|0)+(B.jeRang|0)*rangVon(K,W,ctx,m.id))*(B.mitgliedProzent|0)/100)});return p}
 if(auf.handlung==='geruecht'){if(r.art==='ort')return (G.grund|0)+Math.round((r.obj?r.obj.einwohner|0:0)*(G.jeTausend|0)/1000);
  var q=r.leiter;return (G.grund|0)+Math.round((q?q.ruf|0:0)/Math.max(1,G.jeRuf|0))}
 if(EXTRA[auf.handlung])return EXTRA[auf.handlung].preis(H,K,W,ctx,auf,r,hilfe())|0;
 return 0}
function grund(H,K,W,ctx,auf){var h=ids(H.handlungen)[auf.handlung],r=ziel(W,auf.ziel),tag=W.tag|0;
 if(!h)return'unbekannte Handlung';if(!r.obj)return'unbekanntes Ziel';if(h.ziele.indexOf(r.art)<0)return'passt nicht zum Ziel';
 if(eigen(W,r))return'schutz';if(!h.aktiv)return'kommt';
 if(r.art==='person'&&!lebt(r.obj,tag))return'tot';
 if(AKTIV_PFLICHT.indexOf(auf.handlung)<0&&!EXTRA[auf.handlung])return'kommt';   // N10c/N10b1: ohne eigene Datei (Notausschalter, Spiel vor ihrem Schritt) kommt die Handlung noch
 if(EXTRA[auf.handlung]){var xg=EXTRA[auf.handlung].grund(H,K,W,ctx,auf,r,hilfe());if(xg)return xg}
 if(auf.handlung==='bestechen'){if(!r.leiter||!lebt(r.leiter,tag))return'kein Ansprechpartner';if(r.leiter.unbestechlich)return'unbestechlich'}
 if(auf.handlung==='geruecht'){var a=art(H,auf.art);if(!a)return'Gerücht wählen';if(a.ziele.indexOf(r.art)<0)return'Gerücht passt nicht zum Ziel';
  if(r.art!=='ort'&&(!r.leiter||!lebt(r.leiter,tag)))return'kein Ziel'}
 if(preis(H,K,W,ctx,auf)>((W.spieler||{}).gold|0))return'gold';
 return''}
var GRUND_EN={schutz:null,kommt:'Not yet. The plan is still being drawn.',tot:'Already dead. Bribes do not reach that far.',unbestechlich:'Incorruptible. Rare, inconvenient, admirable.',
 gold:'Not enough gold. Corruption is a cash business.','kein Ansprechpartner':'Nobody there to take the money.',
 'kein Ziel':'Nobody there to be unpleasant to.','unbekanntes Ziel':'Nobody there to be unpleasant to.','unbekannte Handlung':'Nobody in the ludus knows how to do that.','passt nicht zum Ziel':'Wrong victim for this sort of thing.',
 'Gerücht wählen':'Pick a rumour first.','Gerücht passt nicht zum Ziel':'Not even your best liar could make that one stick.'};
function grundEn(H,g){if(g==='schutz')return (H.schutz||{}).gesperrt||'Off limits.';if(GRUND_EN[g])return GRUND_EN[g];
 for(var k in EXTRA)if(EXTRA[k].grundEn&&EXTRA[k].grundEn[g])return EXTRA[k].grundEn[g];return /^[A-Z].* /.test(g)&&!/[äöüß]/.test(g)?g:'Not possible right now. Nobody wants to say why.'}

// Handlungsmenü für ein Ziel: höchstens menue.max Einträge, bereit → gesperrt → kommt, „braucht“ unerfüllt ganz hinten.
function menue(H,K,W,ctx,z,alle){var r=ziel(W,z),max=(H.menue||{}).max||5,BZ=liste(W.beziehungen);
 var L=liste(H.handlungen).filter(function(h){return h.ziele.indexOf(r.art)>=0}).map(function(h,i){
  var auf={handlung:h.id,ziel:z},g=h.aktiv?grund(H,K,W,ctx,h.id==='geruecht'?{handlung:h.id,ziel:z,art:ersteArt(H,r.art)}:auf):eigen(W,r)?'schutz':'kommt';
  var fehlt=EXTRA[h.id]&&EXTRA[h.id].fehlt?!!EXTRA[h.id].fehlt(H,K,W,ctx,r):h.braucht&&!BZ.some(   // N10d1: Erweiterung sagt selbst, ob ihr etwas fehlt
   function(b){return b.art===h.braucht&&b.zu===r.id&&b.von==='spieler'||b.art===h.braucht&&b.von==='spieler'&&b.zu===(r.leiter&&r.leiter.id)});
  var stand=g===''?'bereit':g==='kommt'?'kommt':'gesperrt';
  return{id:h.id,en:h.en,de:h.de,kurz:h.en_kurz,schritt:h.schritt,stand:stand,grund:g,grundEn:g?grundEn(H,g):'',fehlt:!!fehlt,nr:i}});
 var O={bereit:0,gesperrt:1,kommt:2};L.sort(function(a,b){return (a.fehlt-b.fehlt)||(O[a.stand]-O[b.stand])||(a.nr-b.nr)});return alle?L:L.slice(0,max)}   // N10d3a: alle = auch die zweite Seite (Spiel: „More dirty work“)
function ersteArt(H,za){var a=liste((H.geruecht||{}).arten).filter(function(x){return x.ziele.indexOf(za)>=0})[0];return a?a.id:''}
function arten(H,za){return liste((H.geruecht||{}).arten).filter(function(x){return x.ziele.indexOf(za)>=0})}

// ---------- Folgen berechnen (ohne sie anzuwenden)
function verbreitung(H,K,W,ctx,r){var G=H.geruecht||{},tag=W.tag|0,P=ids(W.personen),ort=r.ort,ziel=r.art==='ort'?'':(r.leiter&&r.leiter.id);
 var dabei=liste(W.personen).filter(function(p){return lebt(p,tag)&&!p.spieler&&p.ort===ort&&p.id!==ziel});
 dabei.sort(function(a,b){return (rangVon(K,W,ctx,a.id)-rangVon(K,W,ctx,b.id))||nachId(a.id,b.id)});
 var kennt={},rand=[];dabei.slice(0,G.saat|0).forEach(function(p){kennt[p.id]={person:p.id,glaube:G.glaube|0,stufe:0,von:''};rand.push(p.id)});
 for(var s=1;s<=(G.stufen|0)&&rand.length;s++){var neu=[];rand.sort(nachId).forEach(function(k){var g0=kennt[k].glaube;
   liste(W.beziehungen).forEach(function(b){var o=b.von===k?b.zu:b.zu===k?b.von:null;if(!o||kennt[o]||o===ziel||o==='spieler')return;var q=P[o];if(!q||q.spieler||!lebt(q,tag))return;
    var g=Math.floor(g0*Math.abs(b.wert|0)/100);if(g<(G.glaubeMin|0))return;if(!kennt[o]||kennt[o].glaube<g){if(!kennt[o])neu.push(o);kennt[o]={person:o,glaube:g,stufe:s,von:k}}})});rand=neu}
 return Object.keys(kennt).sort(nachId).map(function(k){return kennt[k]})}
function folgen(H,K,W,ctx,auf){var r=ziel(W,auf.ziel),tag=W.tag|0,F=[],p=preis(H,K,W,ctx,auf);F.push({art:'gold',ziel:'spieler',wert:-p});
 if(auf.handlung==='bestechen'){var B=H.bestechen||{},l=r.leiter;
  F.push({art:'beziehung',ziel:l.id,von:l.id,zu:'spieler',bez:B.beziehung,wert:B.wert|0,bis:tag+(B.tage|0)});
  F.push({art:'haltung',ziel:l.id,wert:B.haltung|0});
  if(r.art==='gruppe')r.mitglieder.forEach(function(m){if(m!==l&&!m.spieler)F.push({art:'haltung',ziel:m.id,wert:B.mitgliedHaltung|0})})}
 if(auf.handlung==='geruecht'){var a=art(H,auf.art),kennt=verbreitung(H,K,W,ctx,r),T=r.art==='ort'?'':r.leiter.id;
  F.push({art:'wissen',ziel:r.id,geruecht:a.id,kennt:kennt,bis:tag+(a.tage|0)});
  if(r.art==='ort')BILANZ.forEach(function(k){if(a[k])F.push({art:'ortsbilanz',ziel:r.id,feld:k,wert:a[k],bis:tag+(a.tage|0)})});
  else{if(a.ruf)F.push({art:'ruf',ziel:T,wert:a.ruf});
   if(a.bindung)kennt.forEach(function(k){liste(W.beziehungen).forEach(function(b,i){if(b.von===k.person&&b.zu===T&&(b.wert|0)>0)F.push({art:'beziehung',ziel:T,nr:i,von:b.von,zu:b.zu,bez:b.art,wert:a.bindung,aendern:true})})})}}
 if(EXTRA[auf.handlung])F=F.concat(EXTRA[auf.handlung].folgen(H,K,W,ctx,auf,r,hilfe()));
 return F}
function vorschau(H,K,W,ctx,auf){var g=grund(H,K,W,ctx,auf),r=ziel(W,auf.ziel),h=ids(H.handlungen)[auf.handlung];
 if(g)return{ok:false,grund:g,satz:grundEn(H,g),preis:0,folgen:[]};
 var p=preis(H,K,W,ctx,auf),w={name:r.name,preis:p,leiter:r.leiter?r.leiter.name:''},t;
 if(auf.handlung==='bestechen'){var B=H.bestechen;w.dauer=B.dauer;w.tage=B.tage;t=r.art==='gruppe'?B.en_gruppe:r.art==='gebaeude'?B.en_gebaeude||B.en:B.en}
 else if(EXTRA[auf.handlung]){var xs=EXTRA[auf.handlung].vorschauSatz(H,K,W,ctx,auf,r,hilfe(),p);w.dauer=xs.dauer;t=xs.text}
 else{var a=art(H,auf.art);w.dauer=H.geruecht.dauer;w.tage=a.tage;t=a.en}
 return{ok:true,grund:'',preis:p,dauer:w.dauer,satz:satz(t,w),folgen:folgen(H,K,W,ctx,auf),handlung:h.en}}

// ---------- Folgen anwenden. Tod: Person fehlt ab heute, jedes ihrer Ämter geht über nachfolge.js an den Nachfolger (Folge „nachfolger“).
function anwenden(H,N,K,W,ctx,F,quelle){var X=kopie(W),P=ids(X.personen),tag=X.tag|0,aus=[];X.eingriffe=liste(X.eingriffe);X.geruechte=liste(X.geruechte);
 F.forEach(function(f){var p=P[f.ziel];if(p&&p.spieler&&f.art!=='wissen')return;                       // Spielerschutz: keine Folge trifft eigene Personen
  if(f.art==='gold'&&f.ziel==='spieler'){X.spieler.gold=(X.spieler.gold|0)+(f.wert|0);aus.push(f)}
  else if(f.art==='ruf'&&p){p.ruf=klemm(H,'ruf',(p.ruf|0)+(f.wert|0));aus.push(f)}
  else if(f.art==='haltung'&&p){p.haltung=klemm(H,'haltung',(p.haltung|0)+(f.wert|0));aus.push(f)}
  else if(f.art==='beziehung'){if(f.aendern){var b=X.beziehungen.filter(function(q){return q.von===f.von&&q.zu===f.zu&&q.art===f.bez})[0];if(b){b.wert=klemm(H,'beziehung',(b.wert|0)+(f.wert|0));aus.push(f)}}
   else{var e=X.beziehungen.filter(function(q){return q.von===f.von&&q.zu===f.zu&&q.art===f.bez})[0];if(e){e.wert=klemm(H,'beziehung',Math.max(e.wert|0,f.wert|0));e.bis=Math.max(e.bis|0,f.bis|0)}
    else X.beziehungen.push({von:f.von,zu:f.zu,art:f.bez,wert:f.wert,bis:f.bis,quelle:quelle||''});aus.push(f)}}
  else if(f.art==='ortsbilanz'){X.eingriffe.push({ort:f.ziel,feld:f.feld,wert:f.wert,bis:f.bis,quelle:quelle||''});aus.push(f)}
  else if(f.art==='wissen'){X.geruechte.push({id:quelle||'g'+X.geruechte.length,art:f.geruecht,ziel:f.ziel,kennt:f.kennt,bis:f.bis});aus.push(f)}
  else if(f.art==='tod'&&p&&lebt(p,tag)){p.tot=tag;aus.push(f);
   liste(X.aemter).filter(function(a){return a.inhaber===p.id}).map(function(a){return a.id}).sort(nachId).forEach(function(aid){
    var fall={id:'tod:'+p.id+':'+aid,amt:aid,anlass:'tod',tag:tag,verursacher:f.verursacher||''},R=NF.nachfolge(N,K,X,ctx,fall);X=NF.anwenden(N,K,X,ctx,R);P=ids(X.personen);
    aus.push({art:'nachfolger',ziel:aid,wert:R.neu||'',alt:p.id,umstritten:!!R.umstritten})})}
  else{for(var xk in EXTRA)if(EXTRA[xk].anwendenFolge&&EXTRA[xk].anwendenFolge(X,f,tag)){aus.push(f);break}}});   // N10d2: eigene Folgenarten der Erweiterungen (Stillstand, Markt, Ladung)
 return{welt:X,folgen:aus}}

// Handlung ausführen: Vorschau, Folgen anwenden, Ereignis (Spielerschutz über politik.js) und Protokoll.
function ausfuehren(H,N,K,W,ctx,auf){var V=vorschau(H,K,W,ctx,auf);if(!V.ok)return{ok:false,grund:V.grund,satz:V.satz,welt:W,folgen:[]};
 var xa=EXTRA[auf.handlung]&&EXTRA[auf.handlung].ausfuehrbar?EXTRA[auf.handlung].ausfuehrbar(H,auf):'';if(xa)return{ok:false,grund:xa,satz:grundEn(H,xa),welt:W,folgen:[]};
 var q=auf.id||('h'+liste(W.protokoll).length),A=anwenden(H,N,K,W,ctx,V.folgen,q),X=A.welt,r=ziel(W,auf.ziel),tag=X.tag|0;
 var ev=null;if(EXTRA[auf.handlung])ev=EXTRA[auf.handlung].ereignis(H,auf,r,q,tag);
 else if(auf.handlung==='bestechen')ev={id:'e:'+q,art:H.bestechen.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'spender'},{person:r.leiter.id,rolle:'empfaenger'}]};
 else if(r.art!=='ort')ev={id:'e:'+q,art:H.geruecht.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'verursacher'},{person:r.leiter.id,rolle:'opfer'}]};
 if(ev){if(PO&&!PO.schutz(K,ev))return{ok:false,grund:'schutz',satz:grundEn(H,'schutz'),welt:W,folgen:[]};X.ereignisse.push(ev)}
 X.protokoll.push({id:q,tag:tag,handlung:auf.handlung,art:auf.art||'',ziel:auf.ziel,preis:V.preis,satz:V.satz});
 return{ok:true,grund:'',satz:V.satz,preis:V.preis,welt:X,folgen:A.folgen}}

// ---------- Ansichten: Ortsbilanz (Grundwert + laufende Eingriffe, Tote fehlen) und Rangordnung (Rang aus Ämtern, Einfluss, Ruf, Haltung)
function ortsbilanz(H,W,oid,tag){tag=tag==null?W.tag|0:tag;var o=ids(W.orte)[oid];if(!o)return null;var r={id:o.id,name:o.name,einwohner:o.einwohner|0,tote:0,eingriffe:[]};
 BILANZ.forEach(function(k){r[k]=o[k]|0});liste(W.eingriffe).forEach(function(e){if(e.ort===oid&&(e.bis|0)>tag){r[e.feld]+=e.wert|0;r.eingriffe.push(e)}});
 BILANZ.forEach(function(k){r[k]=klemm(H,k,r[k])});liste(W.personen).forEach(function(p){if(p.ort===oid&&!lebt(p,tag))r.tote++});r.einwohner-=r.tote;return r}
function rangordnung(K,W,ctx,herrschaft){var tag=W.tag|0,E=NF?NF.einflussAlle(K,W,ctx):{},L=[];
 liste(W.personen).forEach(function(p){if(!lebt(p,tag))return;var best=null,br=-1;liste(W.aemter).forEach(function(a){if(a.inhaber!==p.id||herrschaft&&a.herrschaft!==herrschaft)return;
   var r=PO.rang(K,ctx,{amt:a});if(r>br||r===br&&a.id<best.id){br=r;best=a}});if(!best)return;
  L.push({id:p.id,name:p.name,amt:best.stufe,amtId:best.id,herrschaft:best.herrschaft,rang:br,einfluss:E[p.id]|0,ruf:p.ruf|0,haltung:p.haltung|0})});
 L.sort(function(a,b){return (b.rang-a.rang)||(b.einfluss-a.einfluss)||nachId(a.id,b.id)});return L}
// Spieltage weiter: abgelaufene Eingriffe, Gefälligkeiten auf Zeit und Gerüchte fallen weg.
function tage(W,n){var X=kopie(W);X.tag=(X.tag|0)+(n|0);var t=X.tag;X.eingriffe=liste(X.eingriffe).filter(function(e){return (e.bis|0)>t});
 X.beziehungen=liste(X.beziehungen).filter(function(b){return !(b.bis>0)||b.bis>t});X.geruechte=liste(X.geruechte).filter(function(g){return (g.bis|0)>t});return X}

// ---------- Prüfer: Spielerschutz zwischen zwei Weltständen, Prüffall gegen die Erwartung
function pruefeSchutz(H,W0,W1){var F=[],P0=ids(W0.personen),B0=ids(W0.besitz);function f(id,t){F.push({art:'schutz',id:id,text:t})}
 liste(W1.personen).forEach(function(p){var a=P0[p.id];if(!a||!a.spieler)return;['ruf','haltung','tot','ort'].forEach(function(k){if(a[k]!==p[k])f(p.id,'eigene Person verändert: '+k)})});
 liste(W1.besitz).forEach(function(b){var a=B0[b.id];if(a&&a.art==='spielerbesitz'&&a.eigner!==b.eigner)f(b.id,'Spielerbesitz verloren')});
 liste(W1.beziehungen).forEach(function(b){if(b.zu==='spieler'&&(b.wert|0)<0&&!liste(W0.beziehungen).some(function(q){return q.von===b.von&&q.zu===b.zu&&q.art===b.art}))f(b.von,'neue Feindschaft gegen den Spieler')});
 if(liste(W1.ereignisse).some(function(e){return liste(e.beteiligte).some(function(x){return x.person==='spieler'&&x.rolle==='opfer'})}))f('ereignis','Spieler als Opfer');
 return F}
function pruefeBeispiel(H,N,K,ctx){var W=welt(H,N,K,ctx),W0=W,E=[],F=[];
 var AU=liste((H.beispiel||{}).auftraege);Object.keys(EXTRA).sort().forEach(function(e){if(EXTRA[e].auftraege)AU=AU.concat(liste(EXTRA[e].auftraege(H)))});   // N10d1: Prüffall der Erweiterungen
 AU.forEach(function(a){if(a.gold!=null){W=kopie(W);W.spieler.gold=a.gold|0}var R=ausfuehren(H,N,K,W,ctx,a),ist=R.ok?'ok':R.grund;E.push({id:a.id,ist:ist,erwartet:a.erwartet,satz:R.satz,folgen:R.folgen,preis:R.preis|0});
  if(ist!==a.erwartet)F.push({art:'beispiel',id:a.id,text:'erwartet '+a.erwartet+', ist '+ist});if(R.ok)W=R.welt});
 F=F.concat(pruefeSchutz(H,W0,W));return{fehler:F,ergebnisse:E,welt:W,start:W0}}

var HD={pruefen:pruefen,welt:welt,ziel:ziel,eigen:eigen,menue:menue,arten:arten,preis:preis,grund:grund,grundEn:grundEn,vorschau:vorschau,folgen:folgen,verbreitung:verbreitung,
 anwenden:anwenden,ausfuehren:ausfuehren,ortsbilanz:ortsbilanz,rangordnung:rangordnung,tage:tage,pruefeSchutz:pruefeSchutz,pruefeBeispiel:pruefeBeispiel,
 AKTIV_PFLICHT:AKTIV_PFLICHT,ZIELE_PFLICHT:ZIELE_PFLICHT,FOLGEN_PFLICHT:FOLGEN_PFLICHT,erweitere:erweitere,EXTRA:EXTRA};
// N10c: Hunde hetzen (eigene Datei). Node: hier geladen; Browser: hundehatz.js meldet sich selbst an (oder wird hier gefunden, wenn vorher geladen).
var HH=root.AT3HUNDEHATZ||(typeof module!=='undefined'&&module.exports&&typeof require==='function'?(function(){try{return require('./hundehatz.js')}catch(e){return null}})():null);if(HH&&!HH.AUS)erweitere('hunde',HH);
// N10b1: Angreifen (eigene Datei angriff.js). Node: hier geladen; Browser: angriff.js meldet sich selbst an (oder wird hier gefunden, wenn vorher geladen).
var AGM=root.AT3ANGRIFF||(typeof module!=='undefined'&&module.exports&&typeof require==='function'?(function(){try{return require('./angriff.js')}catch(e){return null}})():null);if(AGM&&AGM.anmelden)AGM.anmelden(HD);
if(typeof module!=='undefined'&&module.exports)module.exports=HD;else root.AT3HANDLUNG=HD;
})(typeof window!=='undefined'?window:this);
