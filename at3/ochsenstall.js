// WAS DIE DATEI TUT: Ochsenstall (AT3 Schritt MV7a, MARKT_FAHRPLAN.md „Rinder, Stiere, Ochsen“, Regel 24: nur gefangen, nie gekauft). Nur Rechnung, das Bild kommt mit MV7b.
// Jedes gefangene Rind (Wildfang, z.gla.wf.tiere, Käfig 'stier', alle 20 Rassen aus stier.js) hat genau einen Wohnort: Beastrium (Grundstand, wie bisher in der Tierschau)
// oder Stall (fünf Boxen, Riesen im Pferch mit zwei Plätzen). Auf einer Fuhre ist es unterwegs und wohnt nirgends neu. Befehle (Weltkern):
//   ostArbeit {id, an 1|0}  Put him to work: wird Zugtier (zieht fortan beide MV2-Fuhren), zieht dabei in den Stall, wenn dort Platz ist
//   ostSchnitt {id, ja 1}   The Snip: aus dem Stier wird ein Ochse, endgültig. ja muss 1 sein (die Rückfrage stellt die Ansicht, MV7b)
//   ostUmzug {id, nach 'stall'|'beastrium'}  jederzeit, außer unterwegs
// Werte: fertig aus ST19 (daten/ochsen.json, erzeugt von tools/mv7a-ochsen.cjs aus stier.js und stier-zug.js), je Rasse und Form. Frisch gefangen schafft ein Tier
// etwa die Hälfte (ST19: alle Werte 20 darunter); jeder Arbeitstag auf der Straße arbeitet es um `erfTag` ein. Dazu eine Anlage je Tier aus dem Seed (±anlage %).
// Fuhren (fuhren.js): last() = Einheiten Ware, tempo() = Tempo gegen vier Menschen in Promille, aus Dauerzug und Tagesstrecke der Teststrecke. Müdigkeit steigt mit
// den Tagen unterwegs (weniger bei hoher Ausdauer) und sinkt je Ruhetag, im Stall schneller. Futter: je Tier und Tag Heu aus dem Lagerhaus (z.lag, Ware 'hay'),
// Menge aus ST19 (kg je Arbeitstag). Fehlt Heu, hungert es: es erholt sich langsamer und zieht ab `hungerTage` keine Fuhre. Unterwegs frisst es am Wegrand.
// Park-Karren (zugtier.js, T6b) nehmen nur Rinder aus dem Beastrium, die nicht unterwegs sind; die Tierschau zeigt Stall und Fuhre nicht.
// Spielstand z.ost (optional, erst wenn es Rinder gibt): {format, tag, q, t:{id:{o,f,a,m,e,h,k,n,b}}, meld, log}; fehlt ein Eintrag (alte Stände), gilt Beastrium, Stier, kein Zugtier.
// Kerne: Rechnung im Weltkern (kern.js), einmal je Spieltag höchstens 64 Tiere; Fragen und Befehle billig. Nichts wächst mit der Welt.
// Notausschalter ?mv=0 und ?mv7a=0: kein Befehl, kein Futter, keine Ochsen vor den Fuhren; z.ost bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&](mv|mv7a)=0\b/.test(Q);
var SUCHE=6;      // TF3b: o.k = 1–5 Karre einer Fuhre, 6 = zieht den Karren des Suchtrupps (heimbringen.js)
var STAND=1,TAG=12000,M31=2147483647,MAX_T=64,MAX_LOG=12,HAY='hay';
var DAT=null;
function lade(){if(NODE)return require('./daten/ochsen.json');var x=new XMLHttpRequest();x.open('GET','daten/ochsen.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(!DAT){DAT=lade();var R={};DAT.rassen.forEach(function(r){R[r.id]=r});DAT.R=R;
  var P=DAT.rassen.map(function(r){return r.ox.paar.fertig.km});DAT.mittel.kmPaar=P.reduce(function(a,b){return a+b},0)/P.length}return DAT}
function setzeDaten(j){DAT=null;if(j){DAT=j;var R={};j.rassen.forEach(function(r){R[r.id]=r});j.R=R;var P=j.rassen.map(function(r){return r.ox.paar.fertig.km});j.mittel.kmPaar=P.reduce(function(a,b){return a+b},0)/P.length}return DAT}
// Vorschläge (Regel 11, Empfehlung ohne Rückfrage)
var Z={
 boxen:5, pferch:2,            // Stall: fünf Boxen (eine je Karren), Pferch für die Riesen
 kopf:4, jeKopf:15,            // vier Menschen zu je 15 Einheiten (daten/fuhren.json)
 faktorLast:2, faktorTempo:1.5,// ein mittlerer eingearbeiteter Ochse trägt doppelt so viel wie vier Menschen und ist anderthalbmal so schnell
 tempoMax:2500, kmMin:1,       // höchstens 2,5-mal so schnell; unter 1 km am Tag zieht es die Fuhre nicht (too_weak)
 frisch:0, erfTag:10,          // eingearbeitet in Prozent: frisch 0, je Arbeitstag (8 h im Joch) +10, je Fuhre mindestens +1
 anlage:8,                     // Anlage je Tier ±8 % aus dem Seed
 mudeTag:50,                   // Müdigkeit je Tag unterwegs × (1,3 − Ausdauer/100)
 ruheStall:40, ruheBeast:20,   // Erholung je Ruhetag, mit Hunger halb so viel
 mudeMax:70, liegt:50,         // ab 70 zieht es nicht los, ab 50 liegt es
 mudeTempo:.35,                // so viel langsamer bei voller Müdigkeit (stier-zug.js Z.rechne „muede“)
 heuKg:10,                     // kg Heu je Einheit 'hay' im Lagerhaus
 hungerTage:2,                 // ab so vielen Tagen ohne Heu zieht es keine Fuhre
 bockHalb:4                    // Zähler „gebockt“: bei so viel Bocken je Stunde (ST19) hält es auf jeder zweiten Fuhre den Karren auf
};
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(NODE)return require('./tiere.js');if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+Q)}catch(e){return null}}return root.AT3TIERE||null}
function LAG(){if(root.AT3LAGER)return root.AT3LAGER;if(NODE)return require('./lagerhaus.js');if(typeof root.importScripts==='function'){try{root.importScripts('lagerhaus.js'+Q)}catch(e){return null}}return root.AT3LAGER||null}

// ── Rinder ──
function liste(z){var w=z&&z.gla&&z.gla.wf;return w&&Array.isArray(w.tiere)?w.tiere:[]}
function istRind(t){return !!t&&t.art==='stier'&&t.gefangen===1}
function rinder(z){return liste(z).filter(istRind)}
function rasseVon(t){var T=TI(),s=T&&T.D().arten[t.wa],q=s&&s.quelle;return q&&q.datei==='stier.js'&&D().R[q.rasse]?q.rasse:null}
function tierVon(z,id){var L=liste(z);for(var i=0;i<L.length;i++)if(L[i].id===id&&istRind(L[i]))return L[i];return null}
function nrVon(id){var m=/^w(\d{1,9})$/.exec(String(id));return m?+m[1]:0}
function neu(z){return{format:STAND,tag:z?tagVon(z):-1,q:0,t:{},meld:null,log:[]}}      // Tag der Anlage: gefüttert wird ab dem nächsten
function eintrag(z,id){var u=z.ost||(z.ost=neu(z));return u.t[id]||(u.t[id]={o:0,f:0,a:0,m:0,e:Z.frisch,h:0,k:0,n:0,b:0})}
function ist(z,id){var o=z&&z.ost&&z.ost.t[id];return o||{o:0,f:0,a:0,m:0,e:Z.frisch,h:0,k:0,n:0,b:0}}
function form(o){return o.f?'ox':'bull'}
function riese(t){var r=rasseVon(t);return !!r&&D().R[r].riese===1}
function anlage(t){return 1+((mix((t.seed>>>0)^0x6f78)%(2*Z.anlage+1))-Z.anlage)/100}
function zwischen(w,e){return w.frisch+(w.fertig-w.frisch)*Math.max(0,Math.min(100,e))/100}
// Werte eines Tiers als Zugtier (eine Form, eingearbeitet e, Anlage, Müdigkeit)
function zug(t,o){var r=D().R[rasseVon(t)];if(!r)return null;var F=r[form(o)],a=anlage(t),E={},P={};['km','bock','F'].forEach(function(k){E[k]=zwischen({frisch:F.einzeln.frisch[k],fertig:F.einzeln.fertig[k]},o.e);P[k]=zwischen({frisch:F.paar.frisch[k],fertig:F.paar.fertig[k]},o.e)});
 var mud=1-Z.mudeTempo*Math.min(100,o.m)/100;return{r:r,F:F,a:a,km:E.km*a*mud,kmPaar:P.km*a*mud,bock:E.bock,Fz:E.F*a,heu:F.einzeln.fertig.heu}}
function stall(z){var B=[],P=[];rinder(z).forEach(function(t){var o=ist(z,t.id);if(o.o===1&&!o.k)(riese(t)?P:B).push(t.id)});return{boxen:B,pferch:P}}
function platz(z,t){var S=stall(z);return riese(t)?S.pferch.length<Z.pferch:S.boxen.length<Z.boxen}
// TF3b: frisch gefangenes Rind gleich in den Stall (heimbringen.js). Wer unterwegs ist, behält seinen Platz. false = voll
function einstallen(z,id){var t=tierVon(z,id);if(AUS||!t||!rasseVon(t))return false;var r=riese(t),n=0;rinder(z).forEach(function(u){if(u.id!==id&&ist(z,u.id).o===1&&riese(u)===r)n++});if(n>=(r?Z.pferch:Z.boxen))return false;
 var o=eintrag(z,id);o.o=1;z.ost.q++;logDazu(z,{tag:tagVon(z),id:id,name:t.name,was:'stall'});return true}
// WL9: erbeuteter Zugochse (wegheim.js) ist schon verschnitten
function verschnitten(z,id){if(!tierVon(z,id))return false;eintrag(z,id).f=1;z.ost.q++;return true}
function melde(z,art,id,grund){var u=z.ost||(z.ost=neu(z));u.meld={n:((u.meld&&u.meld.n)|0)+1,tick:z.tick,art:art,id:id,ok:grund?0:1,grund:grund||''};u.q++}
function logDazu(z,e){var u=z.ost;u.log.unshift(e);if(u.log.length>MAX_LOG)u.log.pop()}
function parkLos(t){if(t.joch!=null){delete t.joch;delete t.jh}}      // aus dem Park-Joch (zugtier.js) lösen

// ── Befehle ──
var ARTEN={
 ostArbeit:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=40&&(w.an===0||w.an===1)},
 ostSchnitt:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=40&&w.ja===1},
 ostUmzug:function(w){return !!w&&typeof w.id==='string'&&w.id.length<=40&&(w.nach==='stall'||w.nach==='beastrium')}};
function befehl(z,art,w){if(AUS||!ARTEN[art]||!ARTEN[art](w))return;var t=tierVon(z,w.id);if(!t){melde(z,art,w.id,'gone');return}if(!rasseVon(t)){melde(z,art,w.id,'not_cattle');return}
 var o=eintrag(z,t.id);if(o.k){melde(z,art,w.id,'away');return}
 if(art==='ostArbeit'){o.a=w.an;var g='';if(w.an&&o.o!==1){if(platz(z,t)){o.o=1;parkLos(t)}else g='stall_full'}melde(z,art,w.id,g);if(!g)logDazu(z,{tag:tagVon(z),id:t.id,name:t.name,was:w.an?'work':'rest'});return}
 if(art==='ostSchnitt'){if(o.f){melde(z,art,w.id,'already');return}o.f=1;melde(z,art,w.id,'');logDazu(z,{tag:tagVon(z),id:t.id,name:t.name,was:'snip'});return}
 if(art==='ostUmzug'){var nach=w.nach==='stall'?1:0;if(o.o===nach){melde(z,art,w.id,'');return}
  if(nach===1&&!platz(z,t)){melde(z,art,w.id,'stall_full');return}o.o=nach;if(nach===1)parkLos(t);melde(z,art,w.id,'');logDazu(z,{tag:tagVon(z),id:t.id,name:t.name,was:nach?'stall':'beastrium'})}}

// TK8: im Turnierplan verplant oder heute schon geübt? Ohne Plan nie gefragt, im Weltkern lädt es kern.js
function TKD(z,id){var S=z.tks||z.tkt||root.AT3EINSATZ?root.AT3TIERSTALL||(typeof module!=='undefined'&&module.exports?require('./tierstall.js'):null):null;return !!(S&&S.dran(z,id))}
// ── Für die Fuhren (fuhren.js): Zieher sind die Nummern n aus der Kennung 'w<n>' ──
function frei(z,nr){if(AUS)return 'off';var t=tierVon(z,'w'+nr);if(!t)return 'gone';if(!rasseVon(t))return 'not_cattle';var o=ist(z,t.id);
 if(o.k||TKD(z,'t:'+t.id))return 'away';if(!o.a)return 'not_draft';if(o.o!==1)return 'not_in_stall';if(o.m>=Z.mudeMax)return 'tired';if(o.h>=Z.hungerTage)return 'hungry';return ''}
function paarKraft(f1,f2){var lo=Math.min(f1,f2),hi=Math.max(f1,f2);return 2*lo*1.08+(hi-lo)*.35}      // wie stier-zug.js Z.paarKraft
// Gespann aus ein oder zwei Tieren: last = Einheiten Ware, tf = Tempo gegen vier Menschen in Promille (0 = zu schwach)
function team(z,nrs){var d=D(),W=nrs.map(function(n){var t=tierVon(z,'w'+n);return t&&zug(t,ist(z,t.id))});if(!W.length||W.some(function(w){return !w}))return null;
 var F=W.length>1?paarKraft(W[0].Fz,W[1].Fz):W[0].Fz,km=W.length>1?Math.min(W[0].kmPaar,W[1].kmPaar):W[0].km,ref=W.length>1?d.mittel.kmPaar:d.mittel.km,
  last=Math.max(1,Math.round(Z.kopf*Z.jeKopf*Z.faktorLast*F/d.mittel.F)),tf=km<Z.kmMin?0:Math.min(Z.tempoMax,Math.round(1000*Z.faktorTempo*km/ref));
 return{last:last,tf:tf,km:Math.round(km*10)/10,bock:Math.round(W.reduce(function(a,w){return a+w.bock},0)/W.length*100)/100}}
// Zähler o.b: auf wie vielen Fuhren es den Karren aufgehalten hat, höchstens einmal je Fuhre (vorher jedes Zucken aus ST19: ein Kampfstier kam in 60 Tagen auf 4.796). Los fest je Tier und Fuhre n
function hieltAuf(t,n,bock){return mix((t.seed>>>0)^Math.imul(n+1,0x9e3779b1)^0x626f)%1000<1000*bock/(bock+Z.bockHalb)}
// Alte Stände zählten jedes Zucken: solche Zähler (mehr als Fuhren) einmal nach dem Laden neu bestimmen (kern.js)
function zaehlerHeil(z){if(!z.ost)return;for(var id in z.ost.t){var o=z.ost.t[id],t=o.b>o.n?tierVon(z,id):null,w=t&&zug(t,o);if(!(o.b>o.n))continue;o.b=0;if(w)for(var i=Math.max(0,o.n-5000);i<o.n;i++)if(hieltAuf(t,i,w.bock))o.b++;z.ost.q++}}
function lebt(z,nr){return !!tierVon(z,'w'+nr)}
function name(z,nr){var t=tierVon(z,'w'+nr);return t?String(t.name||'?').slice(0,60):'?'}
function los(z,nrs,karre){nrs.forEach(function(n){var t=tierVon(z,'w'+n);if(!t)return;var o=eintrag(z,t.id);o.k=karre;parkLos(t)});z.ost.q++}
// Heimkehr: fahr = Ticks auf der Straße (hin und zurück, ohne Warten am Markt; 500 Ticks = 1 Stunde). Ein Arbeitstag hat 8 Stunden Zug (ST19).
// Müdigkeit und Einarbeitung nach den Arbeitstagen, Bocken nach den Stunden im Joch
function heim(z,nrs,fahr){var tage=Math.max(0,(fahr|0)/4000),R=[];nrs.forEach(function(n){var t=tierVon(z,'w'+n);if(!t)return;var o=eintrag(z,t.id),w=zug(t,o),
  aus=w?w.F.werte.ausdauer:60,b=w?Math.round(w.bock*8*tage):0;o.k=0;o.m=Math.min(100,Math.round(o.m+Z.mudeTag*tage*(1.3-aus/100)));var arb=fahr>0?Math.max(1,Math.round(Z.erfTag*tage)):0;o.e=Math.min(100,o.e+arb);if(fahr>0){if(w&&hieltAuf(t,o.n,w.bock))o.b++;o.n++}      // je Arbeitstag erfTag Punkte, mindestens einer; beim Beladen abgesagt: nichts
  R.push({id:t.id,name:t.name,bock:b,m:o.m})});if(z.ost){z.ost.q++;if(R.length)logDazu(z,{tag:tagVon(z),was:'home',tiere:R})}return R}

// ── Je Spieltag (kern.js): füttern und ausruhen. Stall zuerst ──
function tag(z){if(AUS)return;var R=rinder(z);if(!R.length&&!z.ost)return;var u=z.ost||(z.ost=neu(z)),d=tagVon(z);if(u.tag<0){u.tag=d;return}if(d<=u.tag)return;u.tag=d;
 var da={};R.forEach(function(t){da[t.id]=1});for(var id in u.t)if(!da[id])delete u.t[id];      // verkauft, gestorben: der Eintrag geht mit
 var L=LAG(),lag=z.lag;R.slice().sort(function(a,b){return ist(z,b.id).o-ist(z,a.id).o}).forEach(function(t){var o=eintrag(z,t.id);if(o.k)return;      // unterwegs: frisst am Wegrand
  var w=zug(t,o),n=Math.max(1,Math.ceil((w?w.heu:15)/Z.heuKg)),x=lag&&lag.w&&lag.w[HAY];
  if(x&&L&&L.frei(z,HAY)>=n){L.abgang(z,HAY,n);o.h=0}else o.h=Math.min(99,o.h+1);
  o.m=Math.max(0,Math.round(o.m-(o.o===1?Z.ruheStall:Z.ruheBeast)*(o.h?.5:1)))});u.q++}

// ── Auskunft ──
function eins(z,t){var o=ist(z,t.id),r=rasseVon(t),w=zug(t,o),R=D().R[r],F=R[form(o)],T=team(z,[nrVon(t.id)]);
 return{id:t.id,nr:nrVon(t.id),name:String(t.name||'?').slice(0,40),rasse:r,rasseName:R.name,gruppe:R.gruppe,form:form(o),formName:o.f?'Ox':'Bull',
  wohnt:o.k?'road':o.o===1?(R.riese?'pen':'stall'):'beastrium',zug:o.a,karre:o.k===SUCHE?0:o.k,suche:o.k===SUCHE?1:0,muede:o.m,liegt:o.m>=Z.liegt?1:0,hunger:o.h,erf:o.e,fuhren:o.n,gebockt:o.b,
  skulls:F.skulls,yokes:F.yokes,kmTag:Math.round(w.kmPaar*10)/10,kmAllein:Math.round(w.km*10)/10,bock:Math.round(w.bock*100)/100,heu:Math.max(1,Math.ceil(w.heu/Z.heuKg)),
  last:T?T.last:0,tempo:T?T.tf:0,riese:R.riese,park:t.joch>0?t.joch:0,frei:frei(z,nrVon(t.id)),tag:t.tag|0}}
function ochsen(z){if(!z)return{tiere:[],stall:{boxen:[],pferch:[],max:[Z.boxen,Z.pferch]}};var L=rinder(z).filter(function(t){return !!rasseVon(t)}).map(function(t){return eins(z,t)}),S=stall(z);
 return{tiere:L,stall:{boxen:S.boxen,pferch:S.pferch,max:[Z.boxen,Z.pferch]},meld:z.ost&&z.ost.meld||null,log:z.ost?JSON.parse(JSON.stringify(z.ost.log)):[],aus:AUS?1:0}}
function meld(z){var u=z&&z.ost;if(!u)return null;return{q:u.q,n:Object.keys(u.t).length,meld:u.meld}}
// Für tierschau.js und zugtier.js: steht das Tier im Stall oder ist es unterwegs?
function nichtImPark(z,id){var o=z&&z.ost&&z.ost.t[id];return !!o&&(o.o===1||o.k>0)}

// ── Spielstand ──
var FELD=['o','f','a','m','e','h','k','n','b'],GR={o:1,f:1,a:1,m:100,e:100,h:99,k:SUCHE,n:M31,b:M31};
function stand(u){return u?JSON.parse(JSON.stringify({format:STAND,tag:u.tag,q:u.q,t:u.t,meld:u.meld,log:u.log})):null}
function ausStand(d){if(!d||d.format!==STAND||!d.t||typeof d.t!=='object')return null;var u=neu();u.tag=G(d.tag,-1,M31)?d.tag:-1;u.q=G(d.q,0,M31)?d.q:0;var n=0;
 for(var id in d.t){if(n>=MAX_T||!/^w\d{1,9}$/.test(id))continue;var x=d.t[id],o={};if(!x||typeof x!=='object')continue;FELD.forEach(function(k){o[k]=G(x[k],0,GR[k])?x[k]:k==='e'?Z.frisch:0});u.t[id]=o;n++}
 if(Array.isArray(d.log))u.log=JSON.parse(JSON.stringify(d.log.slice(0,MAX_LOG)));if(d.meld&&typeof d.meld==='object')u.meld=JSON.parse(JSON.stringify(d.meld));return u}
function abdruck(u,f){if(!u)return;f(-7707);f(u.tag);var K=Object.keys(u.t).sort();f(K.length);K.forEach(function(id){f(nrVon(id));FELD.forEach(function(k){f(u.t[id][k]|0)})})}

var OS={ARTEN:ARTEN,Z:Z,SUCHE:SUCHE,einstallen:einstallen,verschnitten:verschnitten,neu:neu,befehl:befehl,tag:tag,frei:frei,team:team,los:los,heim:heim,zaehlerHeil:zaehlerHeil,lebt:lebt,name:name,ochsen:ochsen,meld:meld,nichtImPark:nichtImPark,
 stand:stand,ausStand:ausStand,abdruck:abdruck,daten:D,setzeDaten:setzeDaten,rasseVon:rasseVon,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE)module.exports=OS;else root.AT3OCHSENSTALL=OS;
})(typeof self!=='undefined'?self:this);
