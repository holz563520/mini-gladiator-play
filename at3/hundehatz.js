// WAS DIE DATEI TUT: Handlung „Set the dogs on them“ (Hunde hetzen) von „Deal with it“ (AT3 Schritt N10c1, Neuausrichtung 9). Eigene Datei, hängt sich über
// AT3HANDLUNG.erweitere an handlungen.js an (wie N10b/N10d mit eigenen Dateien). Ziele Person, Gruppe, Karawane. Meute aus dem eigenen Zwinger (höchstens 6),
// Verteidiger aus dem Profil (Ziel selbst, Gruppenmitglieder, Leibwachen nach Rang, Karawanenwachen; Stufe aus Rang und Alter). Gekämpft wird im Kampfkern
// (kampfkern.js, unveränderte 1.0-Logik): Hunde und Menschen entstehen dort mit der 1.0-Erzeugung (KK.erzeuge, Hunde aus hund.js), der Kampf mit AN.headlessRun.
// Zugesicherte Kernwirkung (grüne Pläne gelingen): das Ziel wird durch die Straßen gejagt (Ruf und Haltung sinken, Ort oder Handel leidet auf Zeit).
// Offene Folge: was der Kampf ergibt (Tote mit Nachfolger, Gebissene verlieren Ruf, tote Wachen drücken die Stimmung). Spielerschutz (E15): nie gegen eigene
// Leute oder Besitz, eigene Hunde sterben nicht (gefallene humpeln heim), niemand schlägt zurück. Rechnung ohne Zufall: gleicher Kampf = gleiche Folgen.
// Kosten nur je Ziel und Meute (höchstens 6 + 6 Kämpfer), nie je Weltgröße. Notausschalter ?hundeHetzen=0 (Handlung zeigt wieder „kommt mit N10c“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]hundeHetzen=0/.test(root.location.search||''));
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function klemm(v,a,b){return Math.max(a,Math.min(b,v))}
function satz(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}
// fester Seed aus Text (FNV-1a), damit dieselbe Person immer derselbe Kämpfer ist und derselbe Tag denselben Kampf ergibt
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function cfg(H){return H.hunde||{}}

// ---------- Meute und Verteidiger (ohne Zufall, nur aus Zwinger und Profil)
function meute(H,W){var C=cfg(H);return liste(W.zwinger).filter(function(d){return d&&!d.weg}).slice(0,C.maxHunde||6)}
// Stufe eines Menschen aus seinem Profil (Vorschlag, Regel 11): Grundstufe, je erreichte Rangschwelle +1, alt −1, nie unter 0, nie über 6
function stufeVon(H,rang,alter){var S=cfg(H).stufe||{},s=S.basis|0;liste(S.rang).forEach(function(r){if(rang>=r)s++});if(S.alterAb&&alter>=S.alterAb)s--;return klemm(s,0,6)}
function wachenVon(H,rang){var n=0;liste(cfg(H).wachen).forEach(function(w){if(rang>=w.rang)n=Math.max(n,w.n|0)});return n}
function aufstellung(H,K,W,ctx,auf,h){var C=cfg(H),r=h.ziel(W,auf.ziel),tag=W.tag|0,V=[],max=C.maxVerteidiger||6;
 function mensch(p){var rang=h.rangVon(K,W,ctx,p.id);V.push({id:'v:'+p.id,person:p.id,name:p.name,stufe:stufeVon(H,rang,p.alter|0),seed:hash('mensch:'+p.id)});return rang}
 if(r.art==='person'||r.art==='gruppe'){var L=r.art==='person'?[r.obj]:r.mitglieder.slice().sort(function(a,b){return a===r.leiter?-1:b===r.leiter?1:0});
  var top=0;L.forEach(function(p){if(p&&h.lebt(p,tag)&&!p.spieler)top=Math.max(top,mensch(p))});
  for(var i=0;i<wachenVon(H,top);i++)V.push({id:'v:wache:'+(i+1),person:'',wache:true,name:'Bodyguard',stufe:C.wachenStufe|0,seed:hash('wache:'+r.id+':'+i)})}
 else if(r.art==='karawane'&&r.obj){for(var j=0;j<(r.obj.wachen|0);j++)V.push({id:'v:wache:'+(j+1),person:'',wache:true,name:'Caravan guard',stufe:klemm(r.obj.stufe|0,0,6),seed:hash('wache:'+r.id+':'+j)})}
 return {ziel:r,hunde:meute(H,W),verteidiger:V.slice(0,max)}}

// ---------- Anschluss an handlungen.js (Preis, Sperre, Satz, Folgen, Ereignis)
function preis(H,K,W,ctx,auf){var C=cfg(H);return (C.grund|0)+(C.jeHund|0)*meute(H,W).length}
function grund(H,K,W,ctx,auf,r,h){
 if(!W.zwinger)return'kommt';                                         // Welt ohne Zwinger (Spiel bis N10c2): Handlung kommt noch
 if(r.obj&&(r.obj.spieler||r.obj.besitz==='spieler'||r.obj.eigner==='spieler'))return'schutz';
 if(!meute(H,W).length)return liste(W.zwinger).length&&liste(W.zwinger).every(function(d){return d&&d.weg})?'unterwegs':'keine Hunde';   // N10c2b1: Meute läuft noch
 if((r.art==='person'||r.art==='gruppe')&&!aufstellung(H,K,W,ctx,auf,h).verteidiger.some(function(v){return v.person}))return'kein Ziel';
 if(r.art==='karawane'&&!(r.obj.wachen|0))return'keine Wachen';
 return''}
// Ausführen nur mit fertigem Kampfergebnis aus dem Kampfkern (auf.kampf), sonst wäre es ein Kampf ohne Kampf
function ausfuehrbar(H,auf){var k=auf.kampf;return k&&Array.isArray(k.einheiten)?'':'kampf fehlt'}
function vorschauSatz(H,K,W,ctx,auf,r,h,p){var C=cfg(H),A=aufstellung(H,K,W,ctx,auf,h),t=r.art==='gruppe'?C.en_gruppe:r.art==='karawane'?C.en_karawane:C.en;
 return {dauer:C.dauer|0,text:satz(t||C.en,{name:r.name,preis:p,dauer:C.dauer|0,n:A.hunde.length,gegner:A.verteidiger.length,tage:(C.kern||{}).tage|0})}}
function ortName(W,id){var o=ids(W.orte)[id];return o?o.name:''}
function folgen(H,K,W,ctx,auf,r,h){var C=cfg(H),KW=C.kern||{},KF=C.kampf||{},tag=W.tag|0,F=[],bis=tag+(KW.tage|0),A=aufstellung(H,K,W,ctx,auf,h);
 // zugesichert: gejagt
 var gejagt=A.verteidiger.filter(function(v){return v.person});
 gejagt.forEach(function(v){if(KW.ruf)F.push({art:'ruf',ziel:v.person,wert:KW.ruf|0});if(KW.haltung)F.push({art:'haltung',ziel:v.person,wert:KW.haltung|0})});
 var ort=r.art==='karawane'?(r.obj&&r.obj.ort)||'':r.ort,stimmung=r.art==='karawane'?0:KW.stimmung|0;
 if(ort&&r.art==='karawane'&&KW.handelKarawane)F.push({art:'ortsbilanz',ziel:ort,feld:'handel',wert:KW.handelKarawane|0,bis:bis});
 // offen: was der Kampf ergibt
 var k=auf.kampf,E=k?ids(liste(k.einheiten).map(function(u){return {id:u.key,u:u}})):{};
 if(k){A.verteidiger.forEach(function(v){var e=E[v.id];if(!e)return;e=e.u;
   if(v.person){if(e.tot)F.push({art:'tod',ziel:v.person,verursacher:'spieler'});else if(e.verletzt&&KF.rufVerletzt)F.push({art:'ruf',ziel:v.person,wert:KF.rufVerletzt|0})}
   else if(e.tot)stimmung+=KF.stimmungJeWache|0})}
 if(ort&&stimmung)F.push({art:'ortsbilanz',ziel:ort,feld:'stimmung',wert:stimmung,bis:bis});
 return F}
function ereignis(H,auf,r,q,tag){var A=r.art==='person'?[r.obj]:r.art==='gruppe'?[r.leiter]:[];var p=A[0];if(!p)return null;
 return {id:'e:'+q,art:cfg(H).ereignis||'demuetigung',tag:tag,beteiligte:[{person:'spieler',rolle:'verursacher'},{person:p.id,rolle:'opfer'}]}}
var GRUND_EN={'keine Hunde':'Your kennel is empty. Barking yourself is beneath you.','keine Wachen':'Nobody guards that caravan. The dogs find that boring.',
 'kampf fehlt':'The dogs have not run yet.','kein Ziel':'Nobody there to chase.','unterwegs':'The pack is still out. Even dogs do one job at a time.'};

// ---------- Kampf im Kampfkern. kern: {erzeuge(w), rechne(a)} (Browser: über kampfanschluss.js, Node-Test: direkt), KA: kampfanschluss.js (Auftrag).
// Jeder Hund und jeder Verteidiger wird mit seinem eigenen Seed in der 1.0-Erzeugung gebaut (gleicher Hund = gleiche Werte), der Kampf-Seed kommt aus Ziel und Tag.
function kaempfe(H,K,W,ctx,auf,h,KA,kern){var A=aufstellung(H,K,W,ctx,auf,h),r=A.ziel,on=ortName(W,r.ort||(r.obj&&r.obj.ort)),oid=r.ort||(r.obj&&r.obj.ort)||'?';
 var heim={art:'schule',ortId:'ludus',name:'Your kennel'},her={art:'stadt',ortId:oid,name:on||'?'},geb={ortId:oid,name:on||'?'};
 function bau(x,art,stufe){var w={seed:x.seed>>>0,teams:{blau:{art:art,n:1,stufe:stufe},rot:{art:art==='dog'?'human':'dog',n:1,stufe:0}}};
  return Promise.resolve(kern.erzeuge(w)).then(function(t){var k=t.blau[0].kaempfer;k.id=x.id;k.name=x.name;k.g.name=x.name;return k})}
 var blau=[],rot=[],p=Promise.resolve();
 A.hunde.forEach(function(d){p=p.then(function(){return bau({id:'h:'+d.id,name:d.name,seed:d.seed>>>0},'dog',klemm(d.stufe|0,0,6))}).then(function(k){k.herkunft=heim;k.geburtsort={ortId:'ludus',name:'Your kennel'};blau.push({kaempfer:k,reihe:'front'})})});
 A.verteidiger.forEach(function(v){p=p.then(function(){return bau(v,'human',v.stufe)}).then(function(k){k.herkunft=her;k.geburtsort=geb;rot.push({kaempfer:k,reihe:'front'})})});
 return p.then(function(){var seed=hash('hatz:'+r.art+':'+r.id+':'+(W.tag|0)),a=KA.auftrag('hatz:'+r.id+':'+(W.tag|0),seed,{blau:blau,rot:rot},'Set the dogs on them');
  return Promise.resolve(kern.rechne(a))}).then(function(e){return {auftrag:e.auftrag,seed:e.seed,sieger:e.sieger,zeit:e.zeit,rechenMs:e.rechenMs,
   einheiten:e.einheiten.map(function(u){return {key:u.key,name:u.name,art:u.art,tot:!!u.tot,unten:!!u.unten,verletzt:!!u.verletzt,schwer:!!u.schwer,kills:u.kills|0,ursache:u.ursache||''}})}})}
// Bericht nach dem Kampf (englisch, für Berater und Protokoll). Eigene Hunde sterben nie: gefallene humpeln heim (Spielerschutz).
function bericht(H,k){var B=cfg(H).bericht||{},hu=liste(k&&k.einheiten).filter(function(u){return u.key.indexOf('h:')===0}),ve=liste(k&&k.einheiten).filter(function(u){return u.key.indexOf('v:')===0});
 var L=[k.sieger===0?B.sieg:k.sieger===1?B.flucht:B.patt];
 ve.forEach(function(u){if(u.tot)L.push(satz(B.tot,{name:u.name}));else if(u.verletzt)L.push(satz(B.gebissen,{name:u.name}))});
 hu.forEach(function(u){if(u.tot||u.unten||u.schwer)L.push(satz(B.humpelt,{name:u.name}))});
 return L.filter(Boolean)}

// Prüfer (aus handlungen.js pruefen): Werte, Texte, Ereignis, Spielerschutz-Regeln, Prüffall
function pruefen(H,K,ctx,f,Hw,x){var C=H.hunde,HA=x.HA.hunde;if(!HA)return;if(!C){f('liste','hunde','Abschnitt hunde fehlt');return}
 ['person','gruppe','karawane'].forEach(function(z){if(HA.ziele.indexOf(z)<0)f('abdeckung','hunde:'+z,'Hunde hetzen braucht Zielart '+z)});
 if(!x.E[C.ereignis])f('verweis','hunde','Ereignisart fehlt in politik.json: '+C.ereignis);else if(!x.E[C.ereignis].feindlich)Hw.push({art:'hinweis',id:'hunde',text:'Ereignisart ist nicht feindlich'});
 if(!(C.maxHunde>=1&&C.maxHunde<=6))f('wert','hunde:maxHunde','1–6 Hunde (Kampfkern und Handy)');if(!(C.maxVerteidiger>=1&&C.maxVerteidiger<=6))f('wert','hunde:maxVerteidiger','1–6 Verteidiger');
 if(!(C.grund>0))f('wert','hunde:grund','Preis > 0');var KW=C.kern||{};if(!(KW.tage>0))f('wert','hunde:kern','Kernwirkung braucht Tage > 0');
 if(!(KW.ruf<0||KW.haltung<0))f('wert','hunde:kern','zugesicherte Kernwirkung fehlt (Ruf oder Haltung muss sinken)');
 ['en','en_gruppe','en_karawane'].forEach(function(k){if(!C[k])f('text','hunde:'+k,'englischer Satz fehlt');else if(PO&&ctx.verboten){var v=PO.verboten(ctx.verboten,C[k]);if(v.length)f('verboten','hunde:'+k,'verbotenes Wort: '+v.join(', '))}});
 ['sieg','flucht','patt','tot','gebissen','humpelt'].forEach(function(k){if(!(C.bericht||{})[k])f('text','hunde:bericht:'+k,'Berichtsatz fehlt')});
 liste((C.beispiel||{}).zwinger).forEach(function(d){if(!d.id||!d.name||!(d.seed>0))f('feld','hunde:zwinger:'+(d.id||'?'),'Hund braucht Kennung, Namen und Seed');if(!(d.stufe>=0&&d.stufe<=6))f('wert','hunde:zwinger:'+d.id,'Stufe 0–6')});
 if(C.frei===false)Hw.push({art:'vorschlag',id:'hunde',text:'Vorschlag, noch nicht freigegeben (Regel 11)'})}
var PO=root.AT3POLITIK||(typeof require==='function'?(function(){try{return require('./politik.js')}catch(e){return null}})():null);
var HH={pruefen:pruefen,aufstellung:aufstellung,meute:meute,stufeVon:stufeVon,kaempfe:kaempfe,bericht:bericht,hash:hash,
 preis:preis,grund:grund,ausfuehrbar:ausfuehrbar,vorschauSatz:vorschauSatz,folgen:folgen,ereignis:ereignis,grundEn:GRUND_EN,AUS:AUS};
// Prüfwelt des Editors: Zwinger und Karawanen aus dem eigenen Prüffall (handlungen.json hunde.beispiel)
HH.welt=function(H,X){var B=cfg(H).beispiel;if(!B)return;X.zwinger=JSON.parse(JSON.stringify(liste(B.zwinger)));X.karawanen=liste(X.karawanen).concat(JSON.parse(JSON.stringify(liste(B.karawanen))))};
if(typeof module!=='undefined'&&module.exports)module.exports=HH;
else{root.AT3HUNDEHATZ=HH;if(!AUS&&root.AT3HANDLUNG&&root.AT3HANDLUNG.erweitere)root.AT3HANDLUNG.erweitere('hunde',HH)}
})(typeof window!=='undefined'?window:this);
