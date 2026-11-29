// WAS DIE DATEI TUT: Übrige Handlungen „Deal with it“ von Arena Theory 3.0, Teil N10d2a: Sabotage (Gebäude, Außenposten, Ort) und Überfall (Karawane, Außenposten), Daten in daten/handlungen-n10d2.json.
// Meldet sich bei handlungen.js an (AT3HANDLUNG.erweitere wie N10c1/N10d1); verbinden(H, X) hängt die Daten an und schaltet beide Handlungen ein.
// Folgen: Ortsbilanz auf Zeit, Schuld (Ruf) beim Leiter bzw. Karawanenführer (Rangordnung), Stillstand des Ziels, Marktfolgen (Angebot weniger, Lieferung fehlt), Ladung weg, Hehlergold.
// Stillstand, Markt und Ladung wirken nur in Welten, die sie tragen (W.stillstand, W.markt, Karawanen mit ladung); im Spiel kommen sie mit N10d2b (Marktkern, Verkehr).
// Spielerschutz (E15): anonym über angeheuerte Leute, kein Ereignis mit dem Spieler, keine Toten, eigene Gebäude, Karawanen und Außenposten tabu, niemand schlägt zurück.
// Kerne: reine Rechnung ohne Zufall und ohne Bildschirm, Kosten nur je Ziel und seinen Leuten. Notausschalter ?n10d2=0 (meldet sich nicht an, Menü zeigt „kommt“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n10d2=0/.test(root.location.search||''));
var HD=root.AT3HANDLUNG||(typeof require==='function'?require('./handlungen.js'):null);
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
var IDS=['sabotage','ueberfall'],BILANZ=['wohlstand','stimmung','handel'];
var SAB_ZIELE=['gebaeude','aussenposten','ort'],UEB_ZIELE=['karawane','aussenposten'];
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function X(H){return H&&H.n10d2||null}
function fuell(t,w){return String(t||'').replace(/\{(\w+)\}/g,function(m,k){return w[k]!=null?w[k]:m})}   // {name} {preis} {dauer} {leiter} füllt handlungen.js
function zk(r){return r.art+':'+r.id}
// Spielerbesitz bei Karawane und Außenposten (Gebäude und Personen prüft handlungen.js)
function eigenObj(o){return !!o&&(o.besitz==='spieler'||o.eigner==='spieler'||!!o.spieler)}
function angeworben(W,pid){var t=W.tag|0;return liste(W.beziehungen).some(function(b){return b.von==='spieler'&&b.zu===pid&&b.art==='patronage'&&(!(b.bis>0)||b.bis>t)})}
// Insider (N10d1): angeworbener Leiter; beim Gebäude auch Leute desselben Gebäudes (Spiel: geb-Nummer, Kennung „b“+Nummer), beim Ort irgendwer im Ort
function insider(W,r){var t=W.tag|0,l0=r.leiter||leiterVon(W,r);if(l0&&!l0.spieler&&lebt(l0,t)&&angeworben(W,l0.id))return l0;   // N10d2b2: auch der Vorarbeiter eines Außenpostens (obj.leiter)
 if(r.art!=='gebaeude'&&r.art!=='ort')return null;var o=r.obj,best=null;
 liste(W.personen).forEach(function(q){if(best||q.spieler||!lebt(q,t)||!angeworben(W,q.id))return;
  if(r.art==='ort'?q.ort===r.id:q.geb!=null&&(o.geb!=null&&o.geb===q.geb&&q.ort===o.ort||'b'+q.geb===r.id&&q.ort===o.ort))best=q});return best}
function still(W,r){var t=W.tag|0,s=zk(r);return liste(W.stillstand).filter(function(e){return e.ziel===s&&(e.bis|0)>t})[0]||null}
function ortVon(r){return r.art==='ort'?r.id:(r.obj&&r.obj.ort)||r.ort||''}
function fracht(r){return liste(r.obj&&(r.art==='karawane'?r.obj.ladung:r.obj.vorrat)).filter(function(l){return l&&l.ware&&(l.menge|0)>0})}
function wpreis(H,W,ware){var P=W.preise||{},Q=((X(H)||{}).ueberfall||{}).preise||{};return P[ware]!=null?+P[ware]:Q[ware]!=null?+Q[ware]:1}
function frachtText(L){return L.map(function(l){return (l.menge|0)+' '+l.ware}).join(', ')}
function leiterVon(W,r){if(r.leiter)return r.leiter;var o=r.obj;return o&&o.leiter?ids(W.personen)[o.leiter]||null:null}

// ---------- Sabotage (Gebäude, Außenposten, Ort)
function sabCfg(H,r){var S=(X(H)||{}).sabotage;return S&&S[r.art]||null}
var SAB={
 preis:function(H,K,W,ctx,auf,r){var c=sabCfg(H,r),S=X(H).sabotage;if(!c)return 0;var p=c.grund|0;
  if(r.art==='ort')p+=Math.round(((r.obj&&r.obj.einwohner)|0)*(c.jeTausend|0)/1000);if(r.art==='aussenposten')p+=(c.jeWache|0)*((r.obj&&r.obj.wachen)|0);
  if(insider(W,r))p=Math.round(p*(S.insiderProzent|0)/100);return p},
 grund:function(H,K,W,ctx,auf,r){if(!sabCfg(H,r))return'kommt';if(eigenObj(r.obj))return'eigen';if(still(W,r))return'qualmt';return''},
 folgen:function(H,K,W,ctx,auf,r){var c=sabCfg(H,r),tag=W.tag|0,bis=tag+(c.tage|0),ort=ortVon(r),F=[],l=leiterVon(W,r);
  if(ort)BILANZ.forEach(function(k){if(c[k])F.push({art:'ortsbilanz',ziel:ort,feld:k,wert:c[k]|0,bis:bis})});
  if(c.ruf&&l&&!l.spieler&&lebt(l,tag))F.push({art:'ruf',ziel:l.id,wert:c.ruf|0,tx:'dwi.f.schuld'});
  if(Array.isArray(W.stillstand)&&c.stillstand)F.push({art:'stillstand',ziel:zk(r),bis:tag+(c.stillstand|0)});
  if(Array.isArray(W.markt)&&c.markt&&ort){if(r.art==='gebaeude'&&r.obj.ware)F.push({art:'markt',ziel:ort,ware:r.obj.ware,anteil:c.markt|0,bis:tag+(c.stillstand|0||c.tage|0)});
   else if(r.art==='ort'&&c.marktGruppe)F.push({art:'markt',ziel:ort,gruppe:c.marktGruppe,anteil:c.markt|0,bis:tag+(c.stillstand|0||c.tage|0)})}
  return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var S=X(H).sabotage,c=sabCfg(H,r),l=leiterVon(W,r),i=insider(W,r),t=S.en[r.art]||'';
  if(c.ruf&&l&&!l.spieler)t+=fuell(S.en_schuld,{leiter:l.name});
  if(Array.isArray(W.stillstand)&&c.stillstand)t+=fuell(S.en_still,{still:c.stillstand});
  if(Array.isArray(W.markt)&&c.markt&&(r.art==='gebaeude'&&r.obj.ware||r.art==='ort'&&c.marktGruppe))t+=fuell(S.en_markt,{ware:r.art==='gebaeude'?r.obj.ware:c.marktGruppe});
  if(i)t+=fuell(S.en_insider,{spitzel:i.name});return{dauer:S.dauer,text:t}},
 ereignis:function(){return null}};   // anonym: kein Ereignis mit dem Spieler (E15)

// ---------- Überfall (Karawane, Außenposten)
function beute(H,W,r){var U=X(H).ueberfall,w=0;fracht(r).forEach(function(l){w+=(l.menge|0)*wpreis(H,W,l.ware)});return Math.round(w*(U.hehlerProzent|0)/100)}
var UEB={
 preis:function(H,K,W,ctx,auf,r){var U=(X(H)||{}).ueberfall||{};return (U.grund|0)+(U.jeWache|0)*((r.obj&&r.obj.wachen)|0)},
 grund:function(H,K,W,ctx,auf,r){if(!(X(H)||{}).ueberfall)return'kommt';if(eigenObj(r.obj))return'eigen';if(!fracht(r).length)return'leer';return''},
 folgen:function(H,K,W,ctx,auf,r){var U=X(H).ueberfall,tag=W.tag|0,F=[],L=fracht(r),l=leiterVon(W,r),b=beute(H,W,r),heim=r.obj.ort||'';
  if(b>0)F.push({art:'gold',ziel:'spieler',wert:b,beute:true});
  F.push({art:'ladung',ziel:zk(r),weg:L.map(function(x){return{ware:x.ware,menge:x.menge|0}})});
  if(U.ruf&&l&&!l.spieler&&lebt(l,tag))F.push({art:'ruf',ziel:l.id,wert:U.ruf|0,tx:'dwi.f.beraubt'});
  if(heim&&U.handel)F.push({art:'ortsbilanz',ziel:heim,feld:'handel',wert:U.handel|0,bis:tag+(U.tage|0)});
  if(Array.isArray(W.markt)&&r.art==='karawane'&&r.obj.ziel)L.forEach(function(x){F.push({art:'markt',ziel:r.obj.ziel,ware:x.ware,menge:-(x.menge|0)})});
  return F},
 vorschauSatz:function(H,K,W,ctx,auf,r){var U=X(H).ueberfall,l=leiterVon(W,r),t=fuell(U.en[r.art]||'',{ladung:frachtText(fracht(r)),beute:beute(H,W,r)});
  if(U.ruf&&l&&!l.spieler)t+=fuell(U.en_schuld,{leiter:l.name});return{dauer:U.dauer,text:t}},
 ereignis:function(){return null}};

// ---------- eigene Folgenarten anwenden (Anschluss in handlungen.js anwenden): Stillstand, Markt, Ladung
function anwendenFolge(X1,f,tag){
 if(f.art==='stillstand'){X1.stillstand=liste(X1.stillstand);X1.stillstand.push({ziel:f.ziel,bis:f.bis|0});return true}
 if(f.art==='markt'){X1.markt=liste(X1.markt);X1.markt.push({ort:f.ziel,ware:f.ware||'',gruppe:f.gruppe||'',menge:f.menge|0,anteil:f.anteil|0,bis:f.bis|0,tag:tag});return true}
 if(f.art==='ladung'){var i=f.ziel.indexOf(':'),art=f.ziel.slice(0,i),id=f.ziel.slice(i+1),o=ids(X1[art==='karawane'?'karawanen':'aussenposten'])[id],feld=art==='karawane'?'ladung':'vorrat';if(!o)return false;
  var weg={};liste(f.weg).forEach(function(w){weg[w.ware]=(weg[w.ware]|0)+(w.menge|0)});o[feld]=liste(o[feld]).map(function(l){return{ware:l.ware,menge:Math.max(0,(l.menge|0)-(weg[l.ware]|0))}});return true}
 return false}

// ---------- Prüfung, Prüfwelt, Prüffall
function pruefen(H,K,ctx,f,Hw){var D=X(H);if(!D)return;var HA=ids(H.handlungen),S=D.sabotage||{},U=D.ueberfall||{};
 if(D.format!==1)f('format','n10d2','Format 1 erwartet');
 IDS.forEach(function(id){if(!HA[id])f('abdeckung','handlung:'+id,'Handlung fehlt in handlungen.json')});
 function zielePruef(id,Z){var h=HA[id];if(h)Z.forEach(function(z){if(h.ziele.indexOf(z)<0)f('abdeckung',id+':'+z,'Zielart '+z+' fehlt in handlungen.json')})}
 zielePruef('sabotage',SAB_ZIELE);zielePruef('ueberfall',UEB_ZIELE);
 function text(id,t){if(!t){f('text',id,'englischer Text fehlt');return}if(PO&&ctx.verboten){var v=PO.verboten(ctx.verboten,t);if(v.length)f('verboten',id,'verbotenes Wort: '+v.join(', '))}}
 if(!(S.dauer>0))f('wert','sabotage:dauer','muss größer 0 sein');if(!(S.insiderProzent>=0&&S.insiderProzent<=100))f('wert','sabotage:insiderProzent','0–100 %');
 SAB_ZIELE.forEach(function(z){var c=S[z];if(!c){f('abdeckung','sabotage:'+z,'Werte fehlen');return}if(!(c.grund>0))f('wert','sabotage:'+z+':grund','muss größer 0 sein');if(!(c.tage>0))f('wert','sabotage:'+z+':tage','muss größer 0 sein');
  BILANZ.concat(['ruf']).forEach(function(k){if((c[k]|0)>0)f('wert','sabotage:'+z+':'+k,'Sabotage darf nichts verbessern')});if(!BILANZ.some(function(k){return c[k]}))f('wert','sabotage:'+z,'wirkt auf keine Ortsbilanz');
  if((c.markt|0)>0||(c.markt|0)<-100)f('wert','sabotage:'+z+':markt','Angebot −100 … 0 %');text('sabotage:en:'+z,(S.en||{})[z])});
 ['en_schuld','en_still','en_markt','en_insider'].forEach(function(k){text('sabotage:'+k,S[k])});
 ['grund','jeWache','dauer','tage'].forEach(function(k){if(!(U[k]>=0))f('wert','ueberfall:'+k,'Zahl fehlt')});if(!(U.dauer>0))f('wert','ueberfall:dauer','muss größer 0 sein');
 if(!(U.hehlerProzent>=0&&U.hehlerProzent<=100))f('wert','ueberfall:hehlerProzent','0–100 %');if((U.ruf|0)>0||(U.handel|0)>0)f('wert','ueberfall','Überfall darf nichts verbessern');
 if(U.hehlerProzent>0)Hw.push({art:'vorschlag',id:'ueberfall:hehlerProzent',text:'Hehlergold ist eine neue kleine Einnahme (Vorschlag, Regel 11)'});
 UEB_ZIELE.forEach(function(z){text('ueberfall:en:'+z,(U.en||{})[z])});text('ueberfall:en_schuld',U.en_schuld);
 var B=D.beispiel||{};liste(B.auftraege).forEach(function(a){if(IDS.indexOf(a.handlung)<0)f('verweis','beispiel:'+a.id,'unbekannte Handlung '+a.handlung)})}
function welt(H,W){var D=X(H);if(!D)return;W.stillstand=liste(W.stillstand);W.markt=liste(W.markt);var B=D.beispiel;if(!B)return;function k(x){return JSON.parse(JSON.stringify(liste(x)))}
 W.preise=Object.assign({},W.preise||{},B.preise||{});W.gebaeude=liste(W.gebaeude).concat(k(B.gebaeude));W.karawanen=liste(W.karawanen).concat(k(B.karawanen));W.aussenposten=liste(W.aussenposten).concat(k(B.aussenposten))}
function auftraege(H){var D=X(H);return D&&D.beispiel?liste(D.beispiel.auftraege):[]}

// verbinden: Daten an handlungen.json hängen, Handlungen einschalten (nur die eigenen Einträge)
var GE={qualmt:'Still smouldering from the last time.',leer:'Empty wagons.',eigen:'That one is yours.'};
function verbinden(H,D){if(!H||!D)return H;H.n10d2=D;if(AUS)return H;var HA=ids(H.handlungen);
 liste(D.aktiv).forEach(function(a){var h=HA[a.id];if(h){h.aktiv=true;h.schritt=a.schritt}});Object.keys(D.gruendeEn||{}).forEach(function(k){GE[k]=D.gruendeEn[k]});return H}
function anmelden(){var reg=HD&&HD.erweitere;if(AUS||!reg)return false;var e1={},e2={};Object.keys(SAB).forEach(function(k){e1[k]=SAB[k]});Object.keys(UEB).forEach(function(k){e2[k]=UEB[k]});
 e1.grundEn=e2.grundEn=GE;e1.anwendenFolge=anwendenFolge;e1.pruefen=pruefen;e1.welt=welt;e1.auftraege=auftraege;reg('sabotage',e1);reg('ueberfall',e2);return true}
anmelden();

var N={AUS:AUS,IDS:IDS,verbinden:verbinden,anmelden:anmelden,insider:insider,still:still,fracht:fracht,beute:beute,anwendenFolge:anwendenFolge,SAB:SAB,UEB:UEB};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3HANDLUNG_N10D2=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
