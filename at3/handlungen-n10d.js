// WAS DIE DATEI TUT: Übrige Handlungen „Deal with it“ von Arena Theory 3.0, Teil N10d1: Erpressen und Anwerben (Daten in daten/handlungen-n10d.json).
// Meldet sich bei handlungen.js an (gemeinsame Schnittstelle AT3HANDLUNG.erweitere wie hundehatz.js aus N10c1); verbinden(H, X) hängt die Daten an handlungen.json und schaltet die Handlungen ein.
// Geheimnisse: rund jede dritte Person hat eins (fest aus Seed, Ort und Person), bekannt nur über Spitzel (angeworbene Leute mit Beziehung oder im selben Gebäude)
// oder eine Beziehung „geheimnis“ vom Spieler (vorbereitet für N10e Lupanar und N15e4 Sucht, Anfixen kommt mit N10d4).
// Spielerschutz (E15): nie gegen eigene Personen, keine Feindschaft gegen den Spieler, niemand schlägt zurück; Erpressen bringt kein Gold (keine Balanceänderung).
// Kerne: reine Rechnung ohne Zufall und ohne Bildschirm, Kosten nur je Ziel und seinen Kontakten. Notausschalter ?n10d1=0 (meldet sich nicht an, Menü zeigt „kommt“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10d1=0/.test(root.location.search||''));
var HD=root.AT3HANDLUNG||(typeof require==='function'?require('./handlungen.js'):null);
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
var IDS=['erpressen','anwerben'];
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function X(H){return H&&H.n10d||null}
// nur die eigenen Platzhalter füllen, {name} {preis} {dauer} {leiter} füllt handlungen.js
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}
function rangVon(K,W,ctx,pid){var r=0;if(!PO)return 0;liste(W.aemter).forEach(function(a){if(a.inhaber===pid)r=Math.max(r,PO.rang(K,ctx,{amt:a}))});return r}

// ---------- Geheimnis einer Person: fest gesetzt (p.geheimnis, '' = keins) oder aus Seed, Ort und Person (Vorschlag: anteil %)
function geheimnis(H,W,p){var G=(X(H)||{}).geheimnis||{},A=liste(G.arten);if(!p||!A.length)return '';if(p.geheimnis!=null)return String(p.geheimnis);
 var h=mix(hash((W.seed>>>0)+'|'+(p.ort||'')+'|'+(p.nr!=null?p.nr:p.id)));return h%100<(G.anteil|0)?A[(h>>>8)%A.length].id:''}
function geheimnisEn(H,id){var a=ids(((X(H)||{}).geheimnis||{}).arten)[id];return a?a.en:''}
// angeworben: laufende Patronage des Spielers
function angeworben(W,pid){var t=W.tag|0;return liste(W.beziehungen).some(function(b){return b.von==='spieler'&&b.zu===pid&&b.art==='patronage'&&(!(b.bis>0)||b.bis>t)})}
function gefallen(W,pid){var t=W.tag|0,m=0;liste(W.beziehungen).forEach(function(b){if(b.von===pid&&b.zu==='spieler'&&b.art==='gefaelligkeit'&&(!(b.bis>0)||b.bis>t))m=Math.max(m,b.wert|0)});return m}
// Spitzel, die etwas über p wissen: Angeworbene mit einer Beziehung zu p oder im selben Gebäude. Dazu „geheimnis“ vom Spieler zu p.
function spitzel(W,p){var t=W.tag|0,P=ids(W.personen),S={};if(!p)return [];
 if(liste(W.beziehungen).some(function(b){return b.von==='spieler'&&b.zu===p.id&&b.art==='geheimnis'&&(!(b.bis>0)||b.bis>t)}))S.spieler=1;
 liste(W.personen).forEach(function(q){if(q===p||q.spieler||!lebt(q,t)||!angeworben(W,q.id))return;
  if(q.geb!=null&&q.geb===p.geb&&q.ort===p.ort)S[q.id]=1;
  else if(liste(W.beziehungen).some(function(b){return b.von===q.id&&b.zu===p.id||b.zu===q.id&&b.von===p.id}))S[q.id]=1});
 return Object.keys(S).sort().filter(function(k){return k==='spieler'||P[k]})}

// ---------- Erpressen (Person)
var ERP={
 preis:function(H,K,W,ctx,auf,r){return ((X(H)||{}).erpressen||{}).grund|0},
 grund:function(H,K,W,ctx,auf,r){var E=(X(H)||{}).erpressen;if(!E)return'kommt';var p=r.obj;
  if(!spitzel(W,p).length)return'unbekannt';if(!geheimnis(H,W,p))return'sauber';if(gefallen(W,p.id)>=(E.wert|0))return'schon';return''},
 fehlt:function(H,K,W,ctx,r){return r.art==='person'&&!!r.obj&&(!spitzel(W,r.obj).length||!geheimnis(H,W,r.obj))},
 folgen:function(H,K,W,ctx,auf,r){var E=X(H).erpressen,tag=W.tag|0,p=r.obj;
  return[{art:'beziehung',ziel:p.id,von:p.id,zu:'spieler',bez:E.beziehung,wert:E.wert|0,bis:tag+(E.tage|0),tx:'dwi.f.erpresst'},{art:'haltung',ziel:p.id,wert:E.haltung|0}]},
 vorschauSatz:function(H,K,W,ctx,auf,r){var E=X(H).erpressen;return{dauer:E.dauer,text:fuell(E.en,{tage:E.tage,geheimnis:geheimnisEn(H,geheimnis(H,W,r.obj))})}},
 ereignis:function(H,auf,r,q,tag){return{id:'e:'+q,art:X(H).erpressen.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'verursacher'},{person:r.obj.id,rolle:'opfer'}]}}};

// ---------- Anwerben (Person, Gruppe über den Leiter)
function leute(r){return r.art==='gruppe'?r.mitglieder.filter(function(m){return !m.spieler}):r.leiter?[r.leiter]:[]}
var ANW={
 preis:function(H,K,W,ctx,auf,r){var A=(X(H)||{}).anwerben||{},l=r.leiter;if(!l)return 0;
  function eins(p){return (A.grund|0)+(A.jeRang|0)*rangVon(K,W,ctx,p.id)+Math.round((p.vermoegen|0)*(A.vermoegenProzent|0)/100)}
  var s=eins(l);if(r.art==='gruppe')r.mitglieder.forEach(function(m){if(m!==l&&!m.spieler)s+=Math.round(eins(m)*(A.mitgliedProzent|0)/100)});return s},
 grund:function(H,K,W,ctx,auf,r){var A=(X(H)||{}).anwerben;if(!A)return'kommt';var l=r.leiter,tag=W.tag|0;
  if(!l||!lebt(l,tag))return'kein Ansprechpartner';if(l.unbestechlich)return'unbestechlich';if(angeworben(W,l.id))return'schon';
  if((l.haltung|0)<(A.haltungMin|0)&&gefallen(W,l.id)<(A.erpresstAb|0))return'abgeneigt';return''},
 folgen:function(H,K,W,ctx,auf,r){var A=X(H).anwerben,tag=W.tag|0,l=r.leiter,F=[];
  leute(r).forEach(function(m){if(!lebt(m,tag))return;F.push({art:'beziehung',ziel:m.id,von:'spieler',zu:m.id,bez:A.beziehung,wert:A.wert|0,bis:tag+(A.tage|0),tx:'dwi.f.angeworben'});
   F.push({art:'haltung',ziel:m.id,wert:m===l?A.haltung|0:A.mitgliedHaltung|0})});return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var A=X(H).anwerben;return{dauer:A.dauer,text:fuell(r.art==='gruppe'?A.en_gruppe||A.en:A.en,{tage:A.tage})}},
 ereignis:function(H,auf,r,q,tag){return{id:'e:'+q,art:X(H).anwerben.ereignis,tag:tag,beteiligte:[{person:'spieler',rolle:'auftraggeber'},{person:r.leiter.id,rolle:'vertragspartner'}]}}};

// ---------- gemeinsame Haken: Prüfung, Prüfwelt, Prüffall
function pruefen(H,K,ctx,f,Hw){var D=X(H);if(!D)return;var BA=ids(K&&K.beziehungsarten),E=ids(K&&K.ereignisarten),HA=ids(H.handlungen);
 if(D.format!==1)f('format','n10d','Format 1 erwartet');
 IDS.forEach(function(id){var h=HA[id],B=D[id]||{};if(!h)f('abdeckung','handlung:'+id,'Handlung fehlt in handlungen.json');
  if(!BA[B.beziehung])f('verweis',id,'unbekannte Beziehungsart '+B.beziehung);if(!E[B.ereignis])f('verweis',id,'Ereignisart fehlt in politik.json: '+B.ereignis);
  ['dauer','wert','tage'].forEach(function(k){if(!(B[k]>0))f('wert',id+':'+k,'muss größer 0 sein')});if(!B.en)f('text',id,'englischer Text fehlt');
  if(B.en&&PO){var v=PO.verboten(ctx.verboten,B.en);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}});
 if(((D.anwerben||{}).haltung|0)<0)f('wert','anwerben:haltung','Anwerben darf die Haltung nicht senken');
 if(((D.erpressen||{}).haltung|0)>0)Hw.push({art:'hinweis',id:'erpressen',text:'Erpressen hebt die Haltung (ungewöhnlich)'});
 var G=D.geheimnis||{};if(!(G.anteil>=0&&G.anteil<=100))f('wert','geheimnis:anteil','0–100 %');if(!liste(G.arten).length)f('liste','geheimnis','keine Geheimnisarten');
 var s={};liste(G.arten).forEach(function(a){if(s[a.id])f('id','geheimnis:'+a.id,'Kennung doppelt');s[a.id]=1;if(!a.de||!a.en)f('text','geheimnis:'+a.id,'Text fehlt');
  if(a.en&&PO){var v=PO.verboten(ctx.verboten,a.en);if(v.length)f('verboten','geheimnis:'+a.id,'verbotenes Wort: '+v.join(', '))}});
 Object.keys((D.beispiel||{}).geheimnisse||{}).forEach(function(k){var g=D.beispiel.geheimnisse[k];if(g&&!s[g])f('verweis','beispiel:'+k,'unbekanntes Geheimnis '+g)})}
function welt(H,W){var D=X(H);if(!D||!D.beispiel)return;var B=D.beispiel,P=ids(W.personen);
 Object.keys(B.geheimnisse||{}).forEach(function(k){if(P[k])P[k].geheimnis=B.geheimnisse[k]});
 liste(B.personen).forEach(function(o){var p=P[o.id];if(p)Object.keys(o).forEach(function(k){if(k!=='id')p[k]=o[k]})})}
function auftraege(H){var D=X(H);return D&&D.beispiel?liste(D.beispiel.auftraege):[]}

// verbinden: Daten an handlungen.json hängen, Handlungen einschalten (Kopie von H nicht nötig: nur die eigenen Einträge)
function verbinden(H,D){if(!H||!D)return H;H.n10d=D;if(AUS)return H;var HA=ids(H.handlungen);
 liste(D.aktiv).forEach(function(a){var h=HA[a.id];if(h){h.aktiv=true;h.schritt=a.schritt}});
 liste(D.spaeter).forEach(function(a){var h=HA[a.id];if(h&&!h.aktiv)h.schritt=a.schritt});Object.keys(D.gruendeEn||{}).forEach(function(k){GE[k]=D.gruendeEn[k]});return H}
var GE={unbekannt:'Nobody on your payroll knows anything about them.',sauber:'Clean. Suspicious, but clean.',schon:'Already handled.',abgeneigt:'Distrusts your ludus too much.'};   // Texte aus der Datei beim Verbinden
function anmelden(){var reg=HD&&HD.erweitere;if(AUS||!reg)return false;var e1={},e2={};Object.keys(ERP).forEach(function(k){e1[k]=ERP[k]});Object.keys(ANW).forEach(function(k){e2[k]=ANW[k]});
 e1.grundEn=e2.grundEn=GE;e1.pruefen=pruefen;e1.welt=welt;e1.auftraege=auftraege;reg('erpressen',e1);reg('anwerben',e2);return true}
anmelden();

var N={AUS:AUS,IDS:IDS,verbinden:verbinden,anmelden:anmelden,geheimnis:geheimnis,geheimnisEn:geheimnisEn,spitzel:spitzel,angeworben:angeworben,gefallen:gefallen,ERP:ERP,ANW:ANW};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3HANDLUNG_N10D=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
