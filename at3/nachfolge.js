// WAS DIE DATEI TUT: Ämter und Nachfolge von Arena Theory 3.0 (Schritt N9f, Neuausrichtung 14.2, Paket I11). Ämter bestehen getrennt von ihren Inhabern;
// je politischem System Erbfolge, Bestimmung, Ernennung, Wahl, Reichtum, Weihe, Zuruf oder Söldnergewalt, dazu wer absetzen darf und Amtszeiten.
// Rechnet für einen Fall (Tod, Absetzung, Abdankung, Amtszeit, Eroberung) Ansprüche, Lager, Entscheidung und Übergabe: Amtsgut bleibt beim Amt, Privatbesitz
// geht an den Erben, Amtsverträge binden den Nachfolger, persönliche Verträge und Schulden gehen auf den Nachlass, Beziehungen nach Erbregel (Freundschaft
// erlischt), Spielerbesitz und bezahlte Spielerzusagen bleiben; fällt das Ziel einer Zusage weg, pausiert sie und gibt nicht verbrauchte Mittel frei.
// Kerne: reine Rechnung ohne Bildschirm und ohne Zufall (gleiche Daten = gleiches Ergebnis, Gleichstand nach Kennung); jetzt nur im Master-Editor (Menü
// „Ämter & Nachfolge“) und in Tests. Später im Weltkern ereignisgesteuert (D1a). Braucht politik.js (Rang, Einfluss, Schreibweise).
(function(root){
'use strict';
var PO=root.AT3POLITIK||(typeof require==='function'?require('./politik.js'):null);
var VERFAHREN_PFLICHT=['erbfolge','ernennung','wahl'];          // Fahrplan N9f: Erbe, Wahl, Absetzung je System
var ANLASS_PFLICHT=['tod','absetzung','abdankung','amtszeit'];
var ENTSCHEIDE=['blutfolge','testament-dann-lager','gunst','stimmen','vermoegen','lager','lager-militaer'];
var ERHALT_PFLICHT={amtsgut:'amt',privatbesitz:'nachlass',spielerbesitz:'bleibt',amtsvertrag:'amt',personenvertrag:'nachlass',beziehung:'art',zusage:'bleibt'};
function liste(x){return Array.isArray(x)?x:[]}
function ids(L){var m={};liste(L).forEach(function(x){if(x&&x.id!=null)m[x.id]=x});return m}
function kopie(o){return JSON.parse(JSON.stringify(o))}
function nachId(a,b){return a<b?-1:a>b?1:0}

// ---------- Katalog prüfen. K = politik.json (Beziehungsarten, Ereignisarten), ctx = politik.kontext(...)
function pruefen(N,K,ctx){ctx=ctx||{};var F=[],H=[];function f(art,id,text){F.push({art:art,id:id,text:text})}
 if(N.format!==1)f('format','nachfolge','Format 1 erwartet');
 ['anlaesse','anspruchsarten','verfahren','absetzer','systeme','erhalt'].forEach(function(l){var s={};if(!liste(N[l]).length)f('liste',l,'Liste fehlt oder ist leer');
  liste(N[l]).forEach(function(x){if(!x||!x.id)f('id',l,'Eintrag ohne Kennung');else if(s[x.id])f('id',l+':'+x.id,'Kennung doppelt');else s[x.id]=1;
   if(x&&!x.de)f('text',l+':'+x.id,'deutsche Bezeichnung fehlt');if(x&&l!=='systeme'&&!x.en)f('text',l+':'+x.id,'englischer Text fehlt');
   if(x&&x.en&&PO){var v=PO.verboten(ctx.verboten,x.en);if(v.length)f('verboten',l+':'+x.id,'verbotenes Wort: '+v.join(', '))}})});
 var E=ids(K&&K.ereignisarten),AN=ids(N.anlaesse),AS=ids(N.anspruchsarten),V=ids(N.verfahren),AB=ids(N.absetzer),BA=ids(K&&K.beziehungsarten);
 ANLASS_PFLICHT.forEach(function(a){if(!AN[a])f('abdeckung','anlass:'+a,'Anlass fehlt')});
 liste(N.anlaesse).forEach(function(a){if(!E[a.ereignis])f('verweis','anlass:'+a.id,'Ereignisart fehlt in politik.json: '+a.ereignis)});
 liste(N.anspruchsarten).forEach(function(a){if(!(a.staerke>=0&&a.staerke<=100))f('wert','anspruch:'+a.id,'Stärke 0–100')});
 VERFAHREN_PFLICHT.forEach(function(v){if(!V[v])f('abdeckung','verfahren:'+v,'Verfahren fehlt')});
 liste(N.verfahren).forEach(function(v){var id='verfahren:'+v.id;if(ENTSCHEIDE.indexOf(v.entscheid)<0)f('feld',id,'unbekannte Entscheidung '+v.entscheid);
  if(!liste(v.ansprueche).length)f('feld',id,'keine Anspruchsarten');liste(v.ansprueche).forEach(function(a){if(!AS[a])f('verweis',id,'unbekannter Anspruch '+a)});
  if(v.waehler&&v.waehler!=='oberherr'&&!(ctx.ketten&&ctx.ketten[v.waehler]))f('verweis',id,'Wähler: unbekannte Amtskette '+v.waehler);
  if((v.entscheid==='stimmen'||v.entscheid==='vermoegen')&&!v.waehler)f('feld',id,'Wahl ohne Wähler');
  if(v.entscheid==='gunst'&&v.waehler!=='oberherr')f('feld',id,'Ernennung braucht den Oberherrn');
  if(v.entscheid==='blutfolge'&&liste(v.ansprueche).indexOf('blut')<0)f('feld',id,'Erbfolge ohne Erbanspruch')});
 liste(N.absetzer).forEach(function(a){if(a.kette&&!(ctx.ketten&&ctx.ketten[a.kette]))f('verweis','absetzer:'+a.id,'unbekannte Amtskette '+a.kette);
  if(a.stufe&&ctx.ketten&&!Object.keys(ctx.ketten).some(function(k){return ctx.ketten[k].indexOf(a.stufe)>=0}))f('verweis','absetzer:'+a.id,'unbekannte Stufe '+a.stufe);
  if(a.id!=='oberherr'&&!a.kette&&!a.stufe)f('feld','absetzer:'+a.id,'Kette oder Stufe nötig')});
 (ctx.systeme||[]).forEach(function(s){if(!liste(N.systeme).some(function(x){return x.id===s}))f('abdeckung','system:'+s,'politisches System ohne Nachfolgeregel')});
 liste(N.systeme).forEach(function(s){var id='system:'+s.id;if(ctx.systeme&&ctx.systeme.indexOf(s.id)<0)f('verweis',id,'unbekanntes System');
  if(!s.amt||!(ctx.ketten&&ctx.ketten[s.amt.kette]&&ctx.ketten[s.amt.kette].indexOf(s.amt.stufe)>=0))f('amt',id,'Herrscheramt nicht in der Amtskette');
  if(!V[s.herrscher]||!V[s.unter])f('verweis',id,'unbekanntes Verfahren');
  if(!liste(s.absetzung).length)f('feld',id,'niemand darf absetzen (Absetzung je System nötig)');liste(s.absetzung).forEach(function(a){if(!AB[a])f('verweis',id,'unbekannter Absetzer '+a)});
  if(!(s.amtszeit>=0))f('wert',id,'Amtszeit ≥ 0 (0 = auf Lebenszeit)')});
 var L=N.lager||{};Object.keys(L.gewichte||{}).forEach(function(b){if(BA&&K&&!BA[b])f('verweis','lager','unbekannte Beziehungsart '+b)});
 if(K)liste(K.beziehungsarten).forEach(function(b){if(!(L.gewichte&&b.id in L.gewichte))f('abdeckung','lager:'+b.id,'Beziehungsart ohne Lagergewicht')});
 if(!(L.gewichte&&L.gewichte.feindschaft<0))f('wert','lager','Feindschaft muss gegen das Lager zählen');
 if(!(L.anfechtung>=1&&L.schwelle>=0&&L.volljaehrig>0&&liste(L.blutfolge).length))f('wert','lager','anfechtung ≥ 1, schwelle, volljaehrig, blutfolge nötig');
 var ER=ids(N.erhalt);Object.keys(ERHALT_PFLICHT).forEach(function(k){if(!ER[k])f('abdeckung','erhalt:'+k,'Erhaltregel fehlt');else if(ER[k].regel!==ERHALT_PFLICHT[k])f('erhalt','erhalt:'+k,'Regel muss '+ERHALT_PFLICHT[k]+' sein (14.2, I11)')});
 var offen=0;['anlaesse','anspruchsarten','verfahren','absetzer','systeme','erhalt'].forEach(function(l){liste(N[l]).forEach(function(x){if('frei' in x&&!x.frei)offen++})});
 liste(N.beispiel&&N.beispiel.zusagen).forEach(function(z){if(z.en&&PO){var v=PO.verboten(ctx.verboten,z.en);if(v.length)f('verboten','zusage:'+z.id,'verbotenes Wort: '+v.join(', '))}});
 if(offen)H.push({art:'freigabe',id:'nachfolge',text:offen+' Einträge (Texte und Vorschlagszahlen) warten auf Freigabe durch Thomas'});
 return{fehler:F,hinweise:H,zahlen:{verfahren:liste(N.verfahren).length,systeme:liste(N.systeme).length,anlaesse:liste(N.anlaesse).length,anspruchsarten:liste(N.anspruchsarten).length}}}

// ---------- Hilfen über einer Welt W {tag, herrschaften, aemter, personen, beziehungen, besitz, vertraege, ansprueche, zusagen, faelle, erledigt}
function lebt(p,tag){return !!p&&!(p.tot>0&&p.tot<=tag)}
function aemterVon(W,pid){return liste(W.aemter).filter(function(a){return a.inhaber===pid})}
// Ämter sind getrennt von Personen: das Personenbild für politik.js entsteht nur aus der Ämterliste (höchstes Amt zählt für den Rang).
function personenMitAmt(K,W,ctx){var tag=W.tag|0;return liste(W.personen).filter(function(p){return lebt(p,tag)}).map(function(p){
 var best=null,br=-1;aemterVon(W,p.id).forEach(function(a){var r=PO.rang(K,ctx,{amt:a});if(r>br||r===br&&a.id<best.id){br=r;best=a}});
 return{id:p.id,name:p.name,amt:best?{kette:best.kette,stufe:best.stufe}:null}})}
function einflussAlle(K,W,ctx){var P=personenMitAmt(K,W,ctx),T={};P.forEach(function(p){T[p.id]=1});
 var W2={personen:P,beziehungen:liste(W.beziehungen).filter(function(b){return T[b.von]&&T[b.zu]})},E={};P.forEach(function(p){E[p.id]=PO.einfluss(K,ctx,W2,p.id)});return E}
function systemVon(N,W,amt){var H=ids(W.herrschaften)[amt.herrschaft];return H?ids(N.systeme)[H.sys]:null}
function verfahrenFuer(N,W,amt){var S=systemVon(N,W,amt);if(!S)return null;var top=S.amt.kette===amt.kette&&S.amt.stufe===amt.stufe;return ids(N.verfahren)[top?S.herrscher:S.unter]||null}
// Bindung einer Person an einen Anwärter: Lagergewicht × Stärke/100 über alle Beziehungen beider Richtungen (Vorschlag N.lager).
function bindung(N,W,a,b){var G=(N.lager||{}).gewichte||{},s=0;liste(W.beziehungen).forEach(function(r){if(r.von===a&&r.zu===b||r.von===b&&r.zu===a)s+=(G[r.art]|0)*Math.abs(r.wert|0)/100});return Math.round(s*10)/10}
// Wer über ein Amt herrscht: Inhaber des Oberamts, darüber dessen Oberamt (für Absetzung durch einen Oberherrn).
function oberKette(W,amt){var A=ids(W.aemter),L=[],x=amt,n=0;while(x&&x.ober&&n++<16){x=A[x.ober];if(x)L.push(x)}return L}

// ---------- Ansprüche: automatisch aus Familie (blut) und Rang, ausdrücklich aus W.ansprueche (Testament, Kandidatur, Zeichen, Eroberung).
function ansprueche(N,K,W,ctx,amt,alt){var V=verfahrenFuer(N,W,amt),tag=W.tag|0,LG=N.lager||{},P=ids(W.personen),AS=ids(N.anspruchsarten),C={};if(!V)return[];
 var erlaubt=liste(V.ansprueche);function darf(pid){var p=P[pid];return p&&lebt(p,tag)&&(p.alter|0)>=(LG.volljaehrig|0)&&pid!==alt}
 function add(pid,art,ord){if(erlaubt.indexOf(art)<0||!darf(pid)||!AS[art])return;var c=C[pid]||(C[pid]={person:pid,ansprueche:[],anspruch:0,ordnung:1e9});
  if(c.ansprueche.indexOf(art)<0)c.ansprueche.push(art);c.anspruch=Math.max(c.anspruch,AS[art].staerke|0);if(ord!=null)c.ordnung=Math.min(c.ordnung,ord)}
 var FA=ids(K.beziehungsarten).familie,BF=liste(LG.blutfolge);
 if(alt)liste(W.beziehungen).forEach(function(r){if(r.art!=='familie'||r.von!==alt)return;var rolle=FA&&FA.rollen?FA.rollen[r.rolle]:null,i=BF.indexOf(rolle);
  if(i<0||P[r.zu]&&P[r.zu].spieler)return;add(r.zu,'blut',i*1000+(200-(P[r.zu]?P[r.zu].alter|0:0)))});
 var kette=(ctx.ketten||{})[amt.kette]||[],st=kette.indexOf(amt.stufe);
 if(st>=0)liste(W.aemter).forEach(function(a){if(a.herrschaft===amt.herrschaft&&a.kette===amt.kette&&kette.indexOf(a.stufe)===st+1&&a.inhaber&&!(P[a.inhaber]||{}).spieler)add(a.inhaber,'rang')});
 liste(W.ansprueche).forEach(function(a){if(a.amt===amt.id&&a.echt!==false&&!(a.seit>tag))add(a.person,a.art)});
 return Object.keys(C).sort().map(function(k){return C[k]})}

// ---------- Lager: jede lebende erwachsene Person (nicht der Spieler, keine eigenen Personen des Spielers) stellt sich zum Anwärter mit der stärksten Bindung.
function lager(N,K,W,ctx,amt,kand,E){var LG=N.lager||{},tag=W.tag|0,M={};kand.forEach(function(c){M[c.person]=[]});
 liste(W.personen).forEach(function(p){if(M[p.id]||!lebt(p,tag)||p.spieler||(p.alter|0)<(LG.volljaehrig|0))return;var best=null,bw=-1e9;
  kand.forEach(function(c){var w=bindung(N,W,p.id,c.person);if(w>bw||w===bw&&best&&c.person<best){bw=w;best=c.person}});
  if(best&&bw>=(LG.schwelle|0))M[best].push(p.id)});
 kand.forEach(function(c){c.mitglieder=M[c.person].sort();c.zusage=0;
  liste(W.zusagen).forEach(function(z){if(z.art==='anspruch-staerken'&&z.status==='laeuft'&&z.person===c.person&&z.amt===amt.id)c.zusage+=z.staerke|0});
  c.einfluss=E[c.person]|0;c.staerke=c.anspruch+c.einfluss+c.zusage+c.mitglieder.reduce(function(s,m){return s+(E[m]|0)},0)});return kand}

// ---------- Darf dieser Fall eintreten? (Tod belegt, Amtszeit abgelaufen, Absetzer erlaubt, Spielerschutz)
function erlaubt(N,W,ctx,fall){var A=ids(W.aemter)[fall.amt],P=ids(W.personen),tag=W.tag|0;if(!A)return'unbekanntes Amt';var S=systemVon(N,W,A);if(!S)return'unbekannte Herrschaft';
 if(!ids(N.anlaesse)[fall.anlass])return'unbekannter Anlass';var alt=P[A.inhaber];
 if(fall.anlass==='tod'&&!(alt&&alt.tot>0&&alt.tot<=tag))return'Inhaber lebt';
 if(fall.anlass==='amtszeit'&&!(S.amtszeit>0&&(A.seit|0)+S.amtszeit<=tag))return'Amtszeit läuft noch oder ist lebenslang';
 if(fall.anlass==='absetzung'){if(alt&&alt.spieler)return'Spielerschutz: eigene Person des Spielers wird nicht abgesetzt (I00)';
  var wer=ids(W.aemter)[fall.verursacher]?ids(W.aemter)[fall.verursacher].inhaber:fall.verursacher,AB=ids(N.absetzer);if(!P[wer]||!lebt(P[wer],tag))return'Absetzer unbekannt oder tot';
  var meine=aemterVon(W,wer),ok=liste(S.absetzung).some(function(k){var x=AB[k];if(!x)return false;
   if(k==='oberherr')return oberKette(W,A).some(function(o){return o.inhaber===wer});
   return meine.some(function(m){return m.herrschaft===A.herrschaft&&m.id!==A.id&&(!x.kette||m.kette===x.kette)&&(!x.stufe||m.stufe===x.stufe)})});
  if(!ok)return'darf in diesem System nicht absetzen'}
 return''}

// ---------- Nachfolge für einen Fall: Ansprüche, Lager, Entscheidung, Übergabe (noch nicht angewandt).
function nachfolge(N,K,W,ctx,fall){var tag=W.tag|0,A=ids(W.aemter)[fall.amt],P=ids(W.personen),LG=N.lager||{},R={fall:fall.id,amt:fall.amt,anlass:fall.anlass};
 var grund=erlaubt(N,W,ctx,fall);if(grund){R.abgelehnt=grund;return R}
 var V=verfahrenFuer(N,W,A),alt=A.inhaber,E=einflussAlle(K,W,ctx);R.verfahren=V.id;R.alt=alt;
 var kand=lager(N,K,W,ctx,A,ansprueche(N,K,W,ctx,A,alt),E);R.kandidaten=kand;
 function stark(a,b){return b.staerke-a.staerke||nachId(a.person,b.person)}
 var neu=null,legit=null;
 if(kand.length){var testa=kand.filter(function(c){return c.ansprueche.indexOf('testament')>=0}).sort(stark)[0];
  if(V.entscheid==='blutfolge'){legit=testa||kand.filter(function(c){return c.ansprueche.indexOf('blut')>=0}).sort(function(a,b){return a.ordnung-b.ordnung||nachId(a.person,b.person)})[0]||kand.slice().sort(stark)[0];neu=legit}
  else if(V.entscheid==='testament-dann-lager'){neu=testa||kand.slice().sort(stark)[0];legit=testa||null}
  else if(V.entscheid==='gunst'){var ob=oberKette(W,A).filter(function(o){return o.inhaber&&lebt(P[o.inhaber],tag)})[0];R.waehler=ob?[ob.inhaber]:[];
   neu=kand.slice().sort(function(a,b){var x=ob?bindung(N,W,ob.inhaber,b.person)-bindung(N,W,ob.inhaber,a.person):0;return x||stark(a,b)})[0]}
  else if(V.entscheid==='stimmen'||V.entscheid==='vermoegen'){var wl=[];liste(W.aemter).forEach(function(a){if(a.herrschaft===A.herrschaft&&a.kette===V.waehler&&a.inhaber&&lebt(P[a.inhaber],tag)&&wl.indexOf(a.inhaber)<0)wl.push(a.inhaber)});
   R.waehler=wl.sort();kand.forEach(function(c){c.stimmen=0});var KM=ids(kand.map(function(c){return{id:c.person,c:c}}));
   wl.forEach(function(w){var c=KM[w]?KM[w].c:null;if(!c)kand.forEach(function(k){if(k.mitglieder.indexOf(w)>=0)c=k});if(c)c.stimmen++});
   neu=kand.slice().sort(function(a,b){return V.entscheid==='vermoegen'?((P[b.person].vermoegen|0)-(P[a.person].vermoegen|0))||stark(a,b):(b.stimmen-a.stimmen)||stark(a,b)})[0]}
  else if(V.entscheid==='lager-militaer'){kand.forEach(function(c){c.waffen=c.mitglieder.concat([c.person]).reduce(function(s,m){return s+aemterVon(W,m).filter(function(a){return a.kette==='truppen'}).length},0)});
   neu=kand.slice().sort(function(a,b){return b.waffen-a.waffen||stark(a,b)})[0]}
  else neu=kand.slice().sort(stark)[0]}
 R.neu=neu?neu.person:'';R.vakant=!neu;
 if(legit&&V.anfechtbar){var h=kand.filter(function(c){return c!==legit}).sort(stark)[0];R.legitim=legit.person;
  if(h&&h.staerke>legit.staerke*(LG.anfechtung||1)){R.umstritten=true;R.herausforderer=h.person}}
 R.uebergabe=uebergabe(N,K,W,ctx,A,R,kand);
 R.ereignisse=[{art:fall.anlass==='tod'?'erbfall':V.entscheid==='stimmen'?'wahl':'amtswechsel',neu:R.neu,alt:alt}].concat(R.umstritten?[{art:'fehde-beginn',neu:R.herausforderer,alt:R.neu}]:[]);
 return R}

// Erbe des Nachlasses: erste lebende erwachsene Person nach Blutfolge (Kind, Geschwister, Ehe; Ältere zuerst), keine eigene Person des Spielers.
function blutErbe(N,K,W,alt){var LG=N.lager||{},BF=liste(LG.blutfolge),FA=ids(K.beziehungsarten).familie,P=ids(W.personen),tag=W.tag|0,best='',bo=1e9;
 liste(W.beziehungen).forEach(function(r){if(r.art!=='familie'||r.von!==alt||!FA||!FA.rollen)return;var i=BF.indexOf(FA.rollen[r.rolle]),p=P[r.zu];
  if(i<0||!lebt(p,tag)||p.spieler||(p.alter|0)<(LG.volljaehrig|0))return;var o=i*1000+(200-(p.alter|0));if(o<bo||o===bo&&r.zu<best){bo=o;best=r.zu}});return best}
// Übergabe: Amtsgut und Amtsverträge folgen dem Amt; beim Tod Nachlass (Privatbesitz, persönliche Verträge, Beziehungen nach Erbregel) an den Erben.
function uebergabe(N,K,W,ctx,A,R,kand){var tag=W.tag|0,P=ids(W.personen),alt=R.alt,tot=R.anlass==='tod',BA=ids(K.beziehungsarten),U={besitz:[],vertraege:[],beziehungen:{erbt:[],erlischt:[],pruefen:[]},zusagen:[],erbe:''};
 if(tot){var t=liste(W.ansprueche).filter(function(a){return a.art==='testament'&&a.echt!==false&&a.vonPerson===alt&&lebt(P[a.person],tag)})[0];
  var blut=blutErbe(N,K,W,alt);
  U.erbe=t?t.person:blut;U.heimfall=U.erbe?'':(oberKette(W,A)[0]||A).id}
 var nach=U.erbe||U.heimfall;
 liste(W.besitz).forEach(function(b){if(b.art==='amtsgut'&&b.amt===A.id)U.besitz.push({id:b.id,regel:'amt',von:alt,zu:R.neu||'',amt:A.id});
  else if(tot&&b.art==='privatbesitz'&&b.eigner===alt)U.besitz.push({id:b.id,regel:'nachlass',von:alt,zu:nach})});
 liste(W.vertraege).forEach(function(v){if(v.art==='amtsvertrag'&&v.amt===A.id)U.vertraege.push({id:v.id,regel:'amt',bindet:R.neu||'',spieler:v.gegen==='spieler'});
  else if(tot&&v.art==='personenvertrag'&&(v.partei===alt||v.gegen===alt))U.vertraege.push({id:v.id,regel:'nachlass',zu:nach,spieler:v.gegen==='spieler'||v.partei==='spieler'})});
 if(tot)liste(W.beziehungen).forEach(function(r,i){if(r.von!==alt&&r.zu!==alt)return;var a=BA[r.art],x={nr:i,von:r.von,zu:r.zu,art:r.art};
  if(r.art==='familie'||!U.erbe||!a||a.erbe==='nein')U.beziehungen.erlischt.push(x);else if(a.erbe==='ja')U.beziehungen.erbt.push(x);else U.beziehungen.pruefen.push(x)});
 var gueltig={};kand.forEach(function(c){gueltig[c.person]=1});
 liste(W.zusagen).forEach(function(z){if(z.amt!==A.id||z.status!=='laeuft')return;
  if(z.art==='anspruch-staerken'){if(gueltig[z.person])U.zusagen.push({id:z.id,status:'erfuellt',wirkung:'+'+z.staerke,gewonnen:R.neu===z.person});
   else U.zusagen.push({id:z.id,status:'pausiert',frei:Math.max(0,(z.bezahlt|0)-(z.verbraucht|0)),angebot:'neue Entscheidung'})}
  else U.zusagen.push({id:z.id,status:'laeuft',bindet:R.neu||''})});
 return U}

// Anwenden (genau einmal je Fall): neue Welt, die alte bleibt unverändert. IDs bleiben stabil, nichts wird gewürfelt.
function anwenden(N,K,W,ctx,R){var X=kopie(W);X.erledigt=liste(X.erledigt);if(R.abgelehnt||X.erledigt.indexOf(R.fall)>=0)return X;
 var A=ids(X.aemter),a=A[R.amt],U=R.uebergabe,B=ids(X.besitz),V=ids(X.vertraege),Z=ids(X.zusagen);
 if(R.neu)liste(X.aemter).forEach(function(o){if(o!==a&&o.inhaber===R.neu&&o.herrschaft===a.herrschaft&&o.kette===a.kette)o.inhaber=''});   // Aufstieg: altes Amt derselben Kette wird frei
 a.inhaber=R.neu||'';a.seit=X.tag|0;
 U.besitz.forEach(function(b){if(b.regel==='nachlass'&&B[b.id]&&B[b.id].art!=='spielerbesitz')B[b.id].eigner=b.zu});
 U.vertraege.forEach(function(v){var x=V[v.id];if(!x||v.regel!=='nachlass')return;if(x.partei===R.alt)x.partei=v.zu;if(x.gegen===R.alt)x.gegen=v.zu});
 var neuB=[],weg={};U.beziehungen.erlischt.forEach(function(x){weg[x.nr]=1});
 U.beziehungen.erbt.concat(U.beziehungen.pruefen).forEach(function(x){weg[x.nr]=1;var r=kopie(X.beziehungen[x.nr]);if(r.von===R.alt)r.von=U.erbe;if(r.zu===R.alt)r.zu=U.erbe;
  if(U.beziehungen.pruefen.indexOf(x)>=0)r.pruefen=true;if(r.von!==r.zu&&!X.beziehungen.some(function(q){return q.von===r.von&&q.zu===r.zu&&q.art===r.art}))neuB.push(r)});
 X.beziehungen=X.beziehungen.filter(function(r,i){return !weg[i]}).concat(neuB);
 U.zusagen.forEach(function(z){var x=Z[z.id];if(!x)return;if(z.status==='erfuellt'){x.status='erfuellt';x.verbraucht=x.bezahlt}else if(z.status==='pausiert'){x.status='pausiert';x.frei=z.frei}});
 X.erledigt.push(R.fall);return X}

// Alle Fälle der Reihe nach (spätere Fälle sehen die Folgen früherer; f3 setzt den neuen Herzog voraus).
function ablauf(N,K,W,ctx){var X=kopie(W),E=[];liste(X.faelle).forEach(function(f){var R=nachfolge(N,K,X,ctx,f);E.push(R);X=anwenden(N,K,X,ctx,R)});return{welt:X,ergebnisse:E}}

// ---------- Weltdaten prüfen: Ämter getrennt (jedes Amt genau einmal, Inhaber lebt oder leer), Besitz eindeutig, Verträge und Zusagen verweisen richtig.
function pruefeWelt(N,K,W,ctx){var F=[],tag=W.tag|0;function f(art,id,text){F.push({art:art,id:id,text:text})}
 var H=ids(W.herrschaften),P=ids(W.personen),A={},ER=ids(N.erhalt);
 liste(W.personen).forEach(function(p,i){if(!p.id||liste(W.personen).findIndex(function(q){return q.id===p.id})!==i||p.id==='spieler')f('id','person:'+p.id,'Kennung fehlt, doppelt oder reserviert');
  if('amt' in p)f('amt','person:'+p.id,'Amt gehört nicht in die Person (Ämterliste)');if(!H[p.herrschaft])f('person','person:'+p.id,'unbekannte Herrschaft')});
 liste(W.herrschaften).forEach(function(h){if(!ids(N.systeme)[h.sys])f('herrschaft','herrschaft:'+h.id,'System ohne Nachfolgeregel: '+h.sys)});
 liste(W.aemter).forEach(function(a){var id='amt:'+a.id;if(!a.id||A[a.id])f('id',id,'Amtskennung fehlt oder doppelt');A[a.id]=a;
  if(!H[a.herrschaft])f('amt',id,'unbekannte Herrschaft');if(!(ctx.ketten&&ctx.ketten[a.kette]&&ctx.ketten[a.kette].indexOf(a.stufe)>=0))f('amt',id,'Stufe nicht in der Amtskette');
  if(a.inhaber&&!P[a.inhaber])f('amt',id,'unbekannter Inhaber');if(a.inhaber&&P[a.inhaber]&&P[a.inhaber].tot>0&&P[a.inhaber].tot<tag)f('amt',id,'Inhaber längst tot, Nachfolge fehlt');
  if(!(a.seit<=tag))f('amt',id,'Amt aus der Zukunft')});
 liste(W.aemter).forEach(function(a){if(a.ober&&!A[a.ober])f('amt','amt:'+a.id,'unbekanntes Oberamt');if(oberKette(W,a).some(function(o){return o.id===a.id}))f('amt','amt:'+a.id,'Oberämter im Kreis')});
 var BG={};liste(W.besitz).forEach(function(b){var id='besitz:'+b.id;if(!b.id||BG[b.id])f('id',id,'Besitzkennung fehlt oder doppelt');BG[b.id]=1;if(!ER[b.art]||ER[b.art].was!=='besitz')f('besitz',id,'unbekannte Besitzart');
  if(b.art==='amtsgut'&&(!A[b.amt]||b.eigner))f('besitz',id,'Amtsgut gehört dem Amt, nicht einer Person');
  if(b.art==='privatbesitz'&&(b.amt||!(P[b.eigner]||A[b.eigner])))f('besitz',id,'Privatbesitz braucht einen Eigner');
  if(b.art==='spielerbesitz'&&!(b.eigner==='spieler'||P[b.eigner]&&P[b.eigner].spieler))f('besitz',id,'Spielerbesitz gehört dem Spieler oder seinen Personen')});
 function partei(x){return x==='spieler'||!!P[x]||!!A[x]}
 liste(W.vertraege).forEach(function(v){var id='vertrag:'+v.id;if(!ER[v.art]||ER[v.art].was!=='vertrag')f('vertrag',id,'unbekannte Vertragsart');
  if(v.art==='amtsvertrag'&&(!A[v.amt]||v.partei))f('vertrag',id,'Amtsvertrag bindet das Amt, nicht eine Person');
  if(v.art==='personenvertrag'&&!partei(v.partei))f('vertrag',id,'Vertragspartei unbekannt');if(!partei(v.gegen))f('vertrag',id,'Gegenpartei unbekannt')});
 liste(W.ansprueche).forEach(function(a){if(!P[a.person]||!A[a.amt]||!ids(N.anspruchsarten)[a.art])f('anspruch','anspruch:'+a.person+'>'+a.amt,'Person, Amt oder Art unbekannt')});
 liste(W.zusagen).forEach(function(z){var id='zusage:'+z.id;if(!A[z.amt])f('zusage',id,'unbekanntes Amt');if(z.art==='anspruch-staerken'&&!P[z.person])f('zusage',id,'unbekannte Person');
  if(!(z.verbraucht>=0&&z.verbraucht<=z.bezahlt&&z.bezahlt<=z.kosten))f('zusage',id,'verbraucht ≤ bezahlt ≤ Kosten');if(['laeuft','erfuellt','pausiert'].indexOf(z.status)<0)f('zusage',id,'unbekannter Stand')});
 liste(W.beziehungen).forEach(function(r){if(!(P[r.von]||r.von==='spieler')||!(P[r.zu]||r.zu==='spieler'))f('beziehung','beziehung:'+r.von+'>'+r.zu,'Person unbekannt');if(K&&!ids(K.beziehungsarten)[r.art])f('beziehung','beziehung:'+r.von+'>'+r.zu,'unbekannte Art')});
 liste(W.faelle).forEach(function(x){if(!A[x.amt]||!ids(N.anlaesse)[x.anlass])f('fall','fall:'+x.id,'Amt oder Anlass unbekannt')});
 return{fehler:F,zahlen:{aemter:liste(W.aemter).length,personen:liste(W.personen).length,besitz:liste(W.besitz).length,vertraege:liste(W.vertraege).length,zusagen:liste(W.zusagen).length,faelle:liste(W.faelle).length}}}

// Übergabe prüfen (I11): nach dem Wechsel keine verlorenen oder verdoppelten Dinge, Spielerbesitz/-verträge unverändert, Ämter weiter vorhanden.
function pruefeUebergabe(W0,W1){var F=[];function f(id,t){F.push({art:'uebergabe',id:id,text:t})}
 [['aemter','Amt'],['besitz','Besitz'],['vertraege','Vertrag'],['zusagen','Zusage']].forEach(function(l){var a=liste(W0[l[0]]).map(function(x){return x.id}).sort().join(),b=liste(W1[l[0]]).map(function(x){return x.id}).sort().join();if(a!==b)f(l[0],l[1]+'-Kennungen verändert')});
 var B1=ids(W1.besitz),V1=ids(W1.vertraege);
 liste(W0.besitz).forEach(function(b){if(b.art==='spielerbesitz'&&JSON.stringify(B1[b.id])!==JSON.stringify(b))f('besitz:'+b.id,'Spielerbesitz verändert')});
 liste(W0.vertraege).forEach(function(v){var x=V1[v.id];if((v.gegen==='spieler'||v.partei==='spieler')&&(!x||x.gegen!==v.gegen&&v.gegen==='spieler'||x.partei!==v.partei&&v.partei==='spieler'))f('vertrag:'+v.id,'Spielervertrag gekündigt oder umgeschrieben')});
 var Z1=ids(W1.zusagen);liste(W0.zusagen).forEach(function(z){var x=Z1[z.id];if(x&&(x.bezahlt!==z.bezahlt||x.kosten!==z.kosten))f('zusage:'+z.id,'gebundene Kosten verändert');
  if(x&&x.status==='pausiert'&&x.frei!==(z.bezahlt|0)-(z.verbraucht|0))f('zusage:'+z.id,'nicht verbrauchte Mittel nicht freigegeben')});
 return F}

// Kurzbild englisch für Editor und später das Antippen eines Amts: „Office … / Held by … / Passes by …“.
function amtBild(N,W,amtId){var A=ids(W.aemter)[amtId],P=ids(W.personen);if(!A)return null;var V=verfahrenFuer(N,W,A),S=systemVon(N,W,A),AB=ids(N.absetzer);
 return{office:A.stufe,held:A.inhaber?'Held by '+(P[A.inhaber]?P[A.inhaber].name:A.inhaber)+' since day '+A.seit+'.':'Vacant. Everyone is very polite about it.',
  passes:V?V.en:'',removed:'Can be removed by '+(S?liste(S.absetzung).map(function(k){return AB[k]?AB[k].en:k}).join(' or '):'nobody')+'.'+(S&&S.amtszeit?' Term: '+S.amtszeit+' days.':'')}}

var NF={pruefen:pruefen,pruefeWelt:pruefeWelt,ansprueche:ansprueche,lager:lager,bindung:bindung,erlaubt:erlaubt,nachfolge:nachfolge,anwenden:anwenden,ablauf:ablauf,
 pruefeUebergabe:pruefeUebergabe,amtBild:amtBild,verfahrenFuer:verfahrenFuer,einflussAlle:einflussAlle,VERFAHREN_PFLICHT:VERFAHREN_PFLICHT,ANLASS_PFLICHT:ANLASS_PFLICHT};
if(typeof module!=='undefined'&&module.exports)module.exports=NF;else root.AT3NACHFOLGE=NF;
})(typeof self!=='undefined'?self:this);
