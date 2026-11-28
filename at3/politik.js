// WAS DIE DATEI TUT: Datenmodell und Prüfer für Ziele, Beziehungen und Ereignisse von Arena Theory 3.0 (Schritt N9e, Neuausrichtung 14.1–14.2, Paket I00).
// Prüft daten/politik.json (Kataloge: Zugehörigkeiten, Bereiche, Beziehungsarten, Lagen, Mittel, Hindernisse, Handlungen, Zielarten, Ereignisarten, Schutz)
// und Weltdaten nach diesem Modell (Personen mit getrennter Kultur/Religion/Herrschaft/Familie, Amt und Ziel; gerichtete Beziehungen; Ereignisse mit
// Beteiligten, Anlass, Tag, Ort und Folgen). Dazu formaler Rang, tatsächlicher Einfluss, Spielerschutz und Kurzbild „Wants / Remembers / Can be influenced through“.
// Kerne: reine Rechnung ohne Bildschirm, ohne Zufall, unter 1 ms; jetzt nur im Master-Editor (Menü „Ziele & Beziehungen“) und in Tests. Das Spiel lädt diese
// Datei noch nicht; Handeln nach Zielen kommt mit D1a im Weltkern. Kein zweiter Wirtschaftskern, keine eigenen Personenkopien (Personen-IDs kommen mit N9a).
(function(root){
'use strict';
var BEREICHE_PFLICHT=['verwaltung','familie','militaer','gilde','religion'];          // Fahrplan N9e: Beziehungen quer durch diese Zweige
var ZUGEH_PFLICHT=['kultur','religion','herrschaft','familie'];                    // 14.1: getrennte Zugehörigkeiten
var ZIELE_PFLICHT=['amt-gewinnen','erbe-sichern','unabhaengigkeit','schulden-abbauen','handel-oeffnen','tempel-staerken','fehde-beilegen'];   // Beispiele aus 14.2
var BEZ_PFLICHT=['familie','freundschaft','feindschaft','gefaelligkeit','schuld','patronage','glaube','buendnis','geheimnis'];             // Liste aus 14.2
var LISTEN=['zugehoerigkeiten','bereiche','beziehungsarten','lagen','mittel','hindernisse','handlungen','zielarten','ereignisarten'];
function ids(L){var m={};(L||[]).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function liste(x){return Array.isArray(x)?x:[]}
function verboten(L,text){var s=' '+String(text||'').toLowerCase().replace(/[^a-z' ]+/g,' ')+' ',t=[];(L||[]).forEach(function(w){if(s.indexOf(' '+w.toLowerCase())>=0)t.push(w)});return t}

// Katalog prüfen. ctx: {werte:[…], systeme:[…], ketten:{name:[stufen oben zuerst]}, verboten:[…]}
function pruefen(K,ctx){ctx=ctx||{};var F=[],H=[],I={};
 function f(art,id,text){F.push({art:art,id:id,text:text})}
 if(K.format!==1)f('format','politik','Format 1 erwartet');
 LISTEN.forEach(function(l){var seen={};if(!Array.isArray(K[l])||!K[l].length)f('liste',l,'Liste fehlt oder ist leer');
  liste(K[l]).forEach(function(x){if(!x||!x.id)f('id',l,'Eintrag ohne Kennung');else if(seen[x.id])f('id',l+':'+x.id,'Kennung doppelt');else seen[x.id]=1;
   if(x&&!x.en)f('text',l+':'+x.id,'englischer Text fehlt');if(x&&!x.de)f('text',l+':'+x.id,'deutsche Bezeichnung fehlt');
   [x&&x.en,x&&x.ueber].forEach(function(t){var v=verboten(ctx.verboten,t);if(v.length)f('verboten',l+':'+x.id,'verbotenes Wort: '+v.join(', '))})});
  I[l]=ids(K[l])});
 ZUGEH_PFLICHT.forEach(function(z){if(!I.zugehoerigkeiten[z])f('abdeckung','zugehoerigkeit:'+z,'Zugehörigkeit fehlt (Kultur, Religion, Herrschaft, Familie getrennt)')});
 BEREICHE_PFLICHT.forEach(function(b){if(!I.bereiche[b])f('abdeckung','bereich:'+b,'Bereich fehlt')});
 liste(K.bereiche).forEach(function(b){liste(b.ketten).forEach(function(k){if(ctx.ketten&&!ctx.ketten[k])f('kette','bereich:'+b.id,'unbekannte Amtskette '+k)})});
 BEZ_PFLICHT.forEach(function(b){if(!I.beziehungsarten[b])f('abdeckung','beziehung:'+b,'Beziehungsart fehlt')});
 liste(K.beziehungsarten).forEach(function(a){var id='beziehung:'+a.id;
  if(typeof a.gerichtet!=='boolean')f('feld',id,'gerichtet ja/nein fehlt');
  if(!liste(a.bereiche).length)f('feld',id,'keine Bereiche');liste(a.bereiche).forEach(function(b){if(!I.bereiche[b])f('bereich',id,'unbekannter Bereich '+b)});
  if(['','von','zu'].indexOf(a.hebel)<0)f('feld',id,'hebel muss leer, von oder zu sein');
  if(a.hebel&&!a.gerichtet)f('feld',id,'Hebel nur bei gerichteten Beziehungen');
  if(a.hebel&&!/\{n\}/.test(a.ueber||''))f('text',id,'„Can be influenced through“-Text mit {n} fehlt');
  if(['ja','nein','pruefen'].indexOf(a.erbe)<0)f('feld',id,'erbe muss ja, nein oder pruefen sein');
  if(typeof a.einfluss!=='number'||a.einfluss<0||a.einfluss>100)f('wert',id,'Einfluss 0–100');
  if(a.rollen){Object.keys(a.rollen).forEach(function(r){if(!a.rollen[a.rollen[r]])f('rolle',id,'Gegenrolle zu '+r+' fehlt')})}});
 if(I.beziehungsarten.freundschaft&&I.beziehungsarten.freundschaft.erbe!=='nein')f('erbe','beziehung:freundschaft','Freundschaft geht nicht automatisch auf den Erben über (14.2)');
 BEREICHE_PFLICHT.forEach(function(b){if(!liste(K.beziehungsarten).some(function(a){return liste(a.bereiche).indexOf(b)>=0}))f('abdeckung','bereich:'+b,'keine Beziehungsart in diesem Bereich')});
 liste(K.handlungen).forEach(function(h){var id='handlung:'+h.id;if(!liste(h.mittel).length)f('feld',id,'keine Mittel');
  liste(h.mittel).forEach(function(m){if(!I.mittel[m])f('verweis',id,'unbekanntes Mittel '+m)});
  liste(h.systeme).forEach(function(s){if(ctx.systeme&&ctx.systeme.indexOf(s)<0)f('verweis',id,'unbekanntes System '+s)})});
 ZIELE_PFLICHT.forEach(function(z){if(!I.zielarten[z])f('abdeckung','ziel:'+z,'Zielart aus 14.2 fehlt')});
 var genutzt={mittel:{},hindernisse:{},handlungen:{},lagen:{}};
 liste(K.zielarten).forEach(function(z){var id='ziel:'+z.id;
  if(!liste(z.anlaesse).length)f('feld',id,'kein Anlass');
  liste(z.anlaesse).forEach(function(a){if(!I.lagen[a]&&!I.ereignisarten[a])f('verweis',id,'Anlass weder Lage noch Ereignis: '+a);genutzt.lagen[a]=1});
  ['mittel','hindernisse','handlungen'].forEach(function(l){liste(z[l]).forEach(function(x){if(!I[l][x])f('verweis',id,'unbekannt in '+l+': '+x);genutzt[l][x]=1})});
  if(!liste(z.mittel).length||!liste(z.handlungen).length)f('feld',id,'Mittel und Handlungen nötig');
  liste(z.handlungen).forEach(function(h){var H2=I.handlungen[h];if(H2&&!liste(H2.mittel).some(function(m){return liste(z.mittel).indexOf(m)>=0}))f('verweis',id,'Handlung '+h+' braucht kein Mittel dieses Ziels')});
  liste(z.neigung).forEach(function(w){if(ctx.werte&&ctx.werte.indexOf(w)<0)f('verweis',id,'unbekannter Kulturwert '+w)});
  if(!liste(z.neu).length)f('feld',id,'Neubewertung: kein Ereignis (Ziele nur bei relevanten Änderungen neu bewerten)');
  liste(z.neu).forEach(function(e){if(!I.ereignisarten[e])f('verweis',id,'unbekanntes Ereignis '+e)})});
 ['mittel','hindernisse','handlungen','lagen'].forEach(function(l){liste(K[l]).forEach(function(x){if(!genutzt[l][x.id])H.push({art:'ungenutzt',id:l+':'+x.id,text:'von keiner Zielart benutzt'})})});
 var FOLGEN=['amt','besitz','beziehung','ziel'];
 liste(K.ereignisarten).forEach(function(e){var id='ereignis:'+e.id;if(!liste(e.rollen).length)f('feld',id,'keine Rollen');
  if(!liste(e.folgen).length)f('feld',id,'keine Folgen (Ereignisse brauchen nachvollziehbare Folgen, 14.1)');
  liste(e.folgen).forEach(function(x){if(FOLGEN.indexOf(x)<0)f('feld',id,'unbekannte Folge '+x)});
  ['natur','feindlich','erinnerung'].forEach(function(k){if(typeof e[k]!=='boolean')f('feld',id,k+' ja/nein fehlt')});
  if(e.natur&&e.feindlich)f('feld',id,'Naturereignis kann nicht feindlich sein')});
 var S=K.schutz||{};if(!S.spieler||!S.regel||!liste(S.opferrollen).length)f('schutz','schutz','Spielerschutz nicht zentral festgelegt (I00)');
 liste(K.ereignisarten).forEach(function(e){if(e.feindlich&&!liste(e.rollen).some(function(r){return liste(S.opferrollen).indexOf(r)>=0}))f('schutz','ereignis:'+e.id,'feindliches Ereignis ohne Opferrolle')});
 var R=K.rangwert||{};if(!(R.oben>0&&R.schritt>0&&R.min>=0))f('wert','rangwert','oben, schritt, min fehlen');
 var offen=0;LISTEN.forEach(function(l){liste(K[l]).forEach(function(x){if('frei' in x&&!x.frei)offen++})});
 if(offen)H.push({art:'freigabe',id:'politik',text:offen+' Einträge (Texte und Vorschlagszahlen) warten auf Freigabe durch Thomas'});
 return{fehler:F,hinweise:H,zahlen:{zielarten:liste(K.zielarten).length,beziehungsarten:liste(K.beziehungsarten).length,ereignisarten:liste(K.ereignisarten).length,handlungen:liste(K.handlungen).length}};
}

// Formaler Rang aus dem Amt (Vorschlag rangwert): Stufe 0 = oben. Ketten oben zuerst.
function rang(K,ctx,p){var a=p&&p.amt,R=K.rangwert||{};if(!a||!a.kette)return 0;var L=(ctx.ketten||{})[a.kette];if(!L)return 0;var i=L.indexOf(a.stufe);if(i<0)return 0;
 return Math.max(R.min|0,(R.oben|0)-(R.schritt|0)*i)}
// Tatsächlicher Einfluss = Rang + Hebel aus Beziehungen (Gewicht der Art × Stärke). Getrennt vom Rang (14.2).
function einfluss(K,ctx,W,id){var A=ids(K.beziehungsarten),p=ids(W.personen)[id],s=rang(K,ctx,p);
 liste(W.beziehungen).forEach(function(b){var a=A[b.art];if(!a||!a.hebel)return;var wer=a.hebel==='von'?b.von:b.zu;if(wer===id)s+=Math.round(a.einfluss*Math.abs(b.wert|0)/100)});return s}
// Spielerschutz zentral (I00): feindliches Ereignis mit dem Spieler als Opfer nur, wenn der Spieler selbst beteiligt verursacht.
function schutz(K,e){var S=K.schutz||{},art=ids(K.ereignisarten)[e.art];if(!art||!art.feindlich)return true;
 var opfer=liste(e.beteiligte).some(function(b){return b.person===S.spieler&&liste(S.opferrollen).indexOf(b.rolle)>=0});
 var selbst=liste(e.beteiligte).some(function(b){return b.person===S.spieler&&liste(S.opferrollen).indexOf(b.rolle)<0});
 return !opfer||selbst}

// Weltdaten nach dem Modell prüfen. W: {tag, herrschaften:[{id,sys,ober}], personen:[…], beziehungen:[…], ereignisse:[…]}
function pruefeWelt(K,W,ctx){ctx=ctx||{};var F=[];function f(art,id,text){F.push({art:art,id:id,text:text})}
 var Z=ids(K.zielarten),A=ids(K.beziehungsarten),E=ids(K.ereignisarten),L=ids(K.lagen),HD=ids(K.handlungen),B=ids(K.bereiche),HS=ids(W.herrschaften),S=(K.schutz||{}).spieler;
 var P={},EV={},tag=W.tag|0;
 liste(W.personen).forEach(function(p){if(!p.id||P[p.id]||p.id===S)f('id','person:'+p.id,'Personenkennung fehlt, doppelt oder reserviert');P[p.id]=p});
 liste(W.ereignisse).forEach(function(e){if(!e.id||EV[e.id])f('id','ereignis:'+e.id,'Ereigniskennung fehlt oder doppelt');EV[e.id]=e});
 function istPerson(x){return !!P[x]||x===S}
 liste(W.personen).forEach(function(p){var id='person:'+p.id;
  if(!(p.kultur>=1&&p.kultur<=(ctx.kulturen||24)))f('zugehoerigkeit',id,'Kultur 1–'+(ctx.kulturen||24));
  if(ctx.religionen&&ctx.religionen.indexOf(p.religion)<0)f('zugehoerigkeit',id,'unbekannte Religion '+p.religion);
  if(!HS[p.herrschaft])f('zugehoerigkeit',id,'unbekannte Herrschaft '+p.herrschaft);
  if(typeof p.familie!=='string')f('zugehoerigkeit',id,'Familie fehlt (leer erlaubt)');
  if(p.amt&&!(ctx.ketten&&ctx.ketten[p.amt.kette]&&ctx.ketten[p.amt.kette].indexOf(p.amt.stufe)>=0))f('amt',id,'Amt nicht in der Kette: '+(p.amt.kette+' / '+p.amt.stufe));
  var z=p.ziel;if(!z)return;var za=Z[z.art];if(!za){f('ziel',id,'unbekannte Zielart '+z.art);return}
  var an=EV[z.anlass];if(an){if(liste(za.anlaesse).indexOf(an.art)<0)f('ziel',id,'Anlass '+z.anlass+' ('+an.art+') passt nicht zum Ziel');if(an.tag>z.seit)f('ziel',id,'Ziel älter als sein Anlass')}
  else if(!L[z.anlass]||liste(za.anlaesse).indexOf(z.anlass)<0)f('ziel',id,'Anlass fehlt oder passt nicht: '+z.anlass);
  liste(z.mittel).forEach(function(m){if(liste(za.mittel).indexOf(m)<0)f('ziel',id,'Mittel '+m+' gehört nicht zum Ziel')});
  liste(z.hindernisse).forEach(function(m){if(liste(za.hindernisse).indexOf(m)<0)f('ziel',id,'Hindernis '+m+' gehört nicht zum Ziel')});
  liste(z.unterstuetzer).forEach(function(u){if(!P[u]||u===p.id)f('ziel',id,'Unterstützer unbekannt: '+u)});
  var h=HD[z.naechste];if(!h||liste(za.handlungen).indexOf(z.naechste)<0)f('ziel',id,'nächste Handlung passt nicht: '+z.naechste);
  else{if(!liste(h.mittel).some(function(m){return liste(z.mittel).indexOf(m)>=0}))f('ziel',id,'nächste Handlung ohne eigenes Mittel');
   var hs=HS[p.herrschaft];if(h.systeme&&hs&&h.systeme.indexOf(hs.sys)<0)f('ziel',id,'Handlung '+h.id+' gibt es in '+hs.sys+' nicht')}
  if(!(z.seit<=tag))f('ziel',id,'Ziel aus der Zukunft')});
 liste(W.herrschaften).forEach(function(h){if(ctx.systeme&&ctx.systeme.indexOf(h.sys)<0)f('herrschaft','herrschaft:'+h.id,'unbekanntes System '+h.sys);if(h.ober&&!HS[h.ober])f('herrschaft','herrschaft:'+h.id,'unbekannter Oberherr')});
 var bez={};liste(W.beziehungen).forEach(function(b){bez[b.von+'>'+b.zu+'>'+b.art]=b});
 liste(W.beziehungen).forEach(function(b){var id='beziehung:'+b.von+'>'+b.zu+':'+b.art,a=A[b.art];
  if(!a){f('beziehung',id,'unbekannte Art');return}
  if(!istPerson(b.von)||!istPerson(b.zu)||b.von===b.zu)f('beziehung',id,'Personen unbekannt oder gleich');
  if(!B[b.bereich]||liste(a.bereiche).indexOf(b.bereich)<0)f('beziehung',id,'Bereich passt nicht: '+b.bereich);
  if(!(b.wert>=-100&&b.wert<=100))f('beziehung',id,'Stärke −100 bis 100');
  if(b.art==='freundschaft'&&b.wert<0||b.art==='feindschaft'&&b.wert>0)f('beziehung',id,'Vorzeichen passt nicht zur Art');
  if(!a.gerichtet){var g=bez[b.zu+'>'+b.von+'>'+b.art];if(!g)f('beziehung',id,'Gegenstück fehlt (ungerichtete Beziehung)');
   else if(a.rollen&&a.rollen[b.rolle]!==g.rolle)f('beziehung',id,'Rolle '+b.rolle+' passt nicht zu '+g.rolle)}
  if(a.rollen&&!a.rollen[b.rolle])f('beziehung',id,'Rolle fehlt');
  if(b.anlass){var e=EV[b.anlass];if(!e)f('beziehung',id,'Anlass unbekannt');else if(![b.von,b.zu].every(function(x){return liste(e.beteiligte).some(function(t){return t.person===x})}))f('beziehung',id,'Anlass ohne beide Beteiligten')}
  if(!(b.seit<=tag))f('beziehung',id,'Beziehung aus der Zukunft')});
 liste(W.ereignisse).forEach(function(e){var id='ereignis:'+e.id,a=E[e.art];if(!a){f('ereignis',id,'unbekannte Art');return}
  if(!liste(e.beteiligte).length)f('ereignis',id,'keine Beteiligten');
  liste(e.beteiligte).forEach(function(t){if(!istPerson(t.person))f('ereignis',id,'unbekannte Person '+t.person);if(liste(a.rollen).indexOf(t.rolle)<0)f('ereignis',id,'unbekannte Rolle '+t.rolle)});
  if(!(e.tag>=0&&e.tag<=tag))f('ereignis',id,'Tag fehlt oder liegt in der Zukunft');if(typeof e.ort!=='number')f('ereignis',id,'Ort fehlt');
  if(!a.natur){var an=EV[e.anlass];if(an){if(an.tag>e.tag)f('ereignis',id,'Anlass später als das Ereignis')}else if(!L[e.anlass])f('ereignis',id,'Anlass fehlt (Zufall ersetzt keine Ursache, 14.1)')}
  if(!liste(e.folgen).length)f('ereignis',id,'keine Folgen');
  liste(e.folgen).forEach(function(x){if(liste(a.folgen).indexOf(x.art)<0)f('ereignis',id,'Folge '+x.art+' passt nicht zur Art');
   if(x.art==='beziehung'&&!bez[x.von+'>'+x.zu+'>'+x.bez])f('ereignis',id,'Folge: Beziehung fehlt in der Welt');
   if(x.art==='ziel'&&!(P[x.person]&&P[x.person].ziel&&P[x.person].ziel.art===x.ziel))f('ereignis',id,'Folge: Ziel fehlt bei der Person')});
  if(!schutz(K,e))f('schutz',id,'feindliches Ereignis gegen den Spieler (Spielerschutz, I00)')});
 return{fehler:F,zahlen:{personen:liste(W.personen).length,beziehungen:liste(W.beziehungen).length,ereignisse:liste(W.ereignisse).length}};
}

// Kurzbild nach 14.6, englisch: Wants … / Remembers … / Can be influenced through … Geheime Beziehungen bleiben verborgen (Unbekanntes nicht als Tatsache).
function kurzbild(K,W,id){var P=ids(W.personen),p=P[id],Z=ids(K.zielarten),A=ids(K.beziehungsarten),E=ids(K.ereignisarten),M=ids(K.mittel);if(!p)return null;
 function nm(x){return P[x]?P[x].name:x}
 var mem=liste(W.ereignisse).filter(function(e){return E[e.art]&&E[e.art].erinnerung&&liste(e.beteiligte).some(function(t){return t.person===id})})
  .sort(function(a,b){return b.tag-a.tag||(a.id<b.id?-1:1)}).slice(0,2).map(function(e){var o=liste(e.beteiligte).filter(function(t){return t.person!==id}).map(function(t){return nm(t.person)});
   return E[e.art].en+' on day '+e.tag+(o.length?' ('+o.join(', ')+')':'')});
 var inf=[];liste(W.beziehungen).forEach(function(b){var a=A[b.art];if(!a||!a.hebel||b.geheim)return;var opfer=a.hebel==='von'?b.zu:b.von,wer=a.hebel==='von'?b.von:b.zu;
  if(opfer===id)inf.push(a.ueber.replace('{n}',nm(wer)))});
 liste(p.ziel&&p.ziel.mittel).forEach(function(m){if(M[m])inf.push(M[m].en)});
 return{wants:p.ziel&&Z[p.ziel.art]?Z[p.ziel.art].en:'Wants nothing anyone has noticed.',remembers:mem.length?'Remembers '+mem.join('; ')+'.':'Remembers nothing worth repeating.',
  influence:'Can be influenced through '+(inf.length?inf.join(', '):'nothing obvious')+'.'}}

// Schreibweise: Listen von Objekten eine Zeile je Eintrag, auch eine Ebene tiefer (beispiel).
function alsText(d){
 function eins(v){return JSON.stringify(v)}
 function istL(v){return Array.isArray(v)&&v.length&&v.some(function(x){return x&&typeof x==='object'})}
 function wert(v,e){var z='\n'+e;if(istL(v))return '['+z+'  '+v.map(eins).join(','+z+'  ')+z+']';
  if(v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).some(function(k){return istL(v[k])}))return '{'+z+' '+Object.keys(v).map(function(k){return JSON.stringify(k)+':'+wert(v[k],e+' ')}).join(','+z+' ')+z+'}';
  return eins(v)}
 return '{\n'+Object.keys(d).map(function(k){return ' '+JSON.stringify(k)+':'+wert(d[k],' ')}).join(',\n')+'\n}\n';
}
// Kontext aus den vorhandenen Daten (systeme.json, kulturen.json, religionen.json): Amtsketten oben zuerst, Truppenränge umgedreht.
function kontext(sys,kul,rel){var k={};liste(sys&&sys.aemter).forEach(function(a){k[a.kette]=a.stufen.slice()});
 var t=[];liste(sys&&sys.truppen).forEach(function(x){x.rang.slice().reverse().forEach(function(r){if(t.indexOf(r)<0)t.push(r)})});k.truppen=t;
 return{ketten:k,systeme:liste(sys&&sys.systeme).map(function(s){return s.id}),werte:liste(kul&&kul.werte).map(function(w){return w.id}),verboten:(kul&&kul.verboten)||[],
  kulturen:liste(kul&&kul.kulturkreise).length||24,religionen:rel?liste(rel.religionen).map(function(r){return r.id}):null}}
var P={pruefen:pruefen,pruefeWelt:pruefeWelt,rang:rang,einfluss:einfluss,schutz:schutz,kurzbild:kurzbild,alsText:alsText,kontext:kontext,verboten:verboten,
 BEREICHE_PFLICHT:BEREICHE_PFLICHT,ZIELE_PFLICHT:ZIELE_PFLICHT,BEZ_PFLICHT:BEZ_PFLICHT};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3POLITIK=P;
})(typeof self!=='undefined'?self:this);
