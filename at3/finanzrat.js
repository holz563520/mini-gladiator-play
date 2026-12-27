// WAS DIE DATEI TUT: Auswertung des Kassenbuchs für „The Books“ und „The Trades“ (AT3 Schritt FI3, FINANZEN_FAHRPLAN.md, Schnittstelle Teil 2). Reine Rechnung, liest nur, ändert nie Gold. self.AT3FINANZRAT, beide Kerne.
//  bild(tage, kasse, {tage:7|30|60, fehler}) → {gold, heute, ein, aus, seit, tage, verlauf, prognose, quellen, best, schlecht}. tage = AT3KASSENBUCH.tage(z, 60) (ältester zuerst, heute zuletzt), kasse = AT3KASSENBUCH.kasse(z) oder eine Zahl.
//   heute = Einnahmen minus Ausgaben von heute · tage = so viele Tage stecken wirklich in ein und aus · verlauf = Zeitraum, mindestens 14 Tage
//   quellen: [{id, sektor, ein, aus, vor:[ein, aus]|null, trend, gleich}], größte Einnahme zuerst. vor = gleich langer Zeitraum davor, null wenn er nicht vollständig im Buch steht (dann auch trend null).
//    trend = Gold mehr (+) oder weniger (−) als davor: bei Quellen, die mehr einbringen als kosten, die Einnahme, sonst die AUSGABE (+ heißt dort: teurer). gleich = 1: unter 8 % oder unter 5 Gold, „same“.
//   prognose: null unter fünf Tagen, sonst {gold, plus, minus, tag, anteil}: Kasse in sieben Tagen, plus und minus sind Abstände (gold − minus wird nie negativ, plus ist nie 0), anteil = Unsicherheit als Anteil.
//    Rechnung: Kasse + 7 × Mittel der letzten 14 VOLLEN Tage; der laufende Tag zählt nie mit, sonst wäre die Prognose jeden Morgen zu niedrig.
//    Band: mittlerer eigener Fehler der letzten 14 Vergleiche, ab sieben Vergleichen, vorher fest 11 %, nie unter 2 % (auch nach lauter gleichen Tagen ist nichts sicher). fehler = Liste solcher Anteile, ältester zuerst (0,08 = 8 %); fehlt sie, rechnet fehler(tage) sie aus dem Buch selbst nach.
//  ohne(bild, tage, id) → Prognose ohne eine Quelle („What if“), gleiche Unsicherheit · vergleich(tage, id, ab, bis) → {vor, nach, tageVor, tageNach}: Einnahmen minus Ausgaben je Tag im Mittel, ab und bis eingeschlossen,
//   davor gleich viele Tage, mindestens fünf; nur volle Tage; ohne Tage null; ohne id alles · sektoren(bild) → [{id, ein, aus, rest, vor, trend, gleich, quellen}], trend hier immer auf rest
//  fluss(bild) → {links, rechts}, beide gleich groß. links = Einnahmen je Sektor, dazu 'klein' (Small change) und 'truhe' (From the chest); rechts = Ausgaben je Quelle, dazu 'klein' und 'bleibt' (Kept).
(function(root){'use strict';
var VOR=7,MITTEL=14,AB=5,FEST=.11,GENUG=7,UNTEN=.02,SEKTOREN={sand:['arena','turnier','leute','medicus'],eisen:['stand','grom'],raubgut:['raub','strasse','nacht','diebe','hehler'],kunst:['maler','musik'],reste:['tote','koepfe','kram'],vieh:['tiere','karren'],plaene:['intrige','komitee','massnahme','boss','ziele'],sonst:['alt','boot']},
 STAENDIG=['stand','kram','maler','musik','diebe','tote'],VON={},k;
for(k in SEKTOREN)SEKTOREN[k].forEach(function(q){VON[q]=k});
function zahl(x){x=+x;return isFinite(x)&&x>0?x:0}
function liste(t){return Array.isArray(t)?t.filter(function(d){return d&&typeof d==='object'}):[]}
// Steht im Kassenbuch eine neue Quelle (SC, LH), gilt dessen Sektor; die eigene Tabelle reicht auch ohne Kassenbuch
function sektorVon(id){var B=root.AT3KASSENBUCH,Q=B&&B.QUELLEN,i;if(Array.isArray(Q))for(i=0;i<Q.length;i++)if(Q[i].id===id&&SEKTOREN[Q[i].sektor])return Q[i].sektor;return Object.prototype.hasOwnProperty.call(VON,id)?VON[id]:'sonst'}
function summen(t,von,bis){var S=Object.create(null),i,q,e,s;for(i=Math.max(0,von);i<bis;i++)for(q in t[i].q||{}){e=t[i].q[q]||[];s=S[q]||(S[q]=[0,0]);s[0]+=zahl(e[0]);s[1]+=zahl(e[1])}return S}
function netto(d,nur,nicht){var s=0,q,e;for(q in d.q||{})if((nur==null||q===nur)&&(nicht==null||q!==nicht)){e=d.q[q]||[];s+=zahl(e[0])-zahl(e[1])}return s}
// Eine Prognose aus den Tagesergebnissen N[von..bis): Endstand und die Größe, auf die sich der Anteil bezieht (auch bei leerer Kasse nie nichts, wenn sich etwas bewegt)
function blick(gold,N,bis){var von=Math.max(0,bis-MITTEL),n=bis-von,s=0,b=0,i;for(i=von;i<bis;i++){s+=N[i];b+=Math.abs(N[i])}s=n?gold+VOR*s/n:gold;return{g:Math.max(0,s),b:Math.max(gold,s,n?VOR*b/n:0)}}
function fehler(tage){var t=liste(tage),n=t.length-1,N=t.map(function(d){return netto(d)}),F=[],i,j,g,w,p;
 for(i=AB-1;i+VOR<=n;i++){g=zahl(t[i-1].kasse);w=g;for(j=i;j<i+VOR;j++)w+=N[j];p=blick(g,N,i);F.push(p.b?Math.abs(p.g-w)/p.b:0)}return F}
function anteil(F){F=(Array.isArray(F)?F:[]).filter(function(x){return typeof x==='number'&&isFinite(x)&&x>=0});if(F.length<GENUG)return FEST;F=F.slice(-MITTEL);return Math.max(UNTEN,F.reduce(function(s,x){return s+x},0)/F.length)}
function gleich(d,vor){return Math.abs(d)<Math.max(5,Math.abs(vor)*.08)?1:0}
function bild(tage,kasse,o){
 o=o||{};var t=liste(tage),n=t.length,Z=o.tage===30||o.tage===60?o.tage:7,gold=zahl(kasse&&typeof kasse==='object'?kasse.gold:kasse),S=summen(t,n-Z,n),V=n>=2*Z?summen(t,n-2*Z,n-Z):null,L=[],ein=0,aus=0,q,s,v,d,prog=null,p,a,b,m;
 for(q in V||{})if(!S[q]&&V[q][0]+V[q][1]>0)S[q]=[0,0,1];      // nur davor etwas: bleibt sichtbar, zählt aber nicht als „in Betrieb“
 for(q in S){s=S[q];v=V?V[q]||[0,0]:null;ein+=s[0];aus+=s[1];if(!(s[0]+s[1])&&!(v&&v[0]+v[1])&&STAENDIG.indexOf(q)<0)continue;
  d=s[0]+s[1]?s[0]>=s[1]?0:1:v&&v[1]>v[0]?1:0;L.push({id:q,sektor:sektorVon(q),ein:s[0],aus:s[1],vor:v&&v.slice(0,2),trend:v?s[d]-v[d]:null,gleich:v?gleich(s[d]-v[d],v[d]):0})}
 L.sort(function(x,y){return y.ein-x.ein||y.aus-x.aus||(x.id<y.id?-1:1)});
 var best=L.length&&L[0].ein>0?L[0].id:null,St=L.filter(function(x){return STAENDIG.indexOf(x.id)>=0&&!S[x.id][2]}),schlecht=St.length>1?St[St.length-1]:null;
 // Bei Gleichstand nie dieselbe Quelle als beste und schlechteste
 if(schlecht){St.forEach(function(x){if(x.ein<schlecht.ein||schlecht.id===best&&x.ein===schlecht.ein)schlecht=x});schlecht=schlecht.id===best?null:schlecht.id}
 if(n>=AB){p=blick(gold,t.map(function(x){return netto(x)}),n-1);a=anteil(o.fehler||fehler(t));m=Math.round(p.g);b=Math.max(1,Math.round(a*p.b));prog={gold:m,plus:b,minus:Math.min(m,b),tag:t[n-1].tag+VOR,anteil:a}}
 return{gold:gold,heute:n?netto(t[n-1]):0,ein:ein,aus:aus,seit:kasse&&typeof kasse.seit==='number'?kasse.seit:n?t[0].tag:null,tage:Math.min(n,Z),verlauf:t.slice(-Math.max(MITTEL,Z)).map(function(x){return[x.tag,zahl(x.kasse)]}),prognose:prog,quellen:L,best:best,schlecht:schlecht}}
function ohne(B,tage,id){
 if(!B||!B.prognose)return null;var t=liste(tage),p=B.prognose,g=Math.round(blick(B.gold,t.map(function(d){return netto(d,null,id)}),t.length-1).g);
 return{gold:g,plus:p.plus,minus:Math.min(g,p.plus),tag:p.tag,anteil:p.anteil}}
function vergleich(tage,id,ab,bis){
 var t=liste(tage).slice(0,-1),l=Math.max(5,bis-ab+1),m=function(von,b){var T=t.filter(function(d){return d.tag>=von&&d.tag<=b});return[T.length?Math.round(T.reduce(function(s,d){return s+netto(d,id)},0)/T.length*100)/100:null,T.length]},v=m(ab-l,ab-1),n=m(ab,bis);
 return{vor:v[0],nach:n[0],tageVor:v[1],tageNach:n[1]}}
function sektoren(B){
 var M={},L=[],id;((B&&B.quellen)||[]).forEach(function(q){var s=M[q.sektor]||(M[q.sektor]={id:q.sektor,ein:0,aus:0,rest:0,vor:q.vor?[0,0]:null,trend:null,gleich:0,quellen:[]});s.ein+=q.ein;s.aus+=q.aus;if(q.vor){s.vor[0]+=q.vor[0];s.vor[1]+=q.vor[1]}s.quellen.push(q.id)});
 for(id in M){var s=M[id],v;if(!(s.ein+s.aus))continue;s.rest=s.ein-s.aus;if(s.vor){v=s.vor[0]-s.vor[1];s.trend=s.rest-v;s.gleich=gleich(s.trend,v)}L.push(s)}
 return L.sort(function(a,b){return b.rest-a.rest||(a.id<b.id?-1:1)})}
function straenge(L,feld,max){L=L.filter(function(x){return x[feld]>0}).map(function(x){return{id:x.id,gold:x[feld]}}).sort(function(a,b){return b.gold-a.gold||(a.id<b.id?-1:1)});
 if(L.length>max){var r=L.splice(max-1);L.push({id:'klein',gold:r.reduce(function(s,x){return s+x.gold},0)})}return L}
function fluss(B){
 if(!B)return{links:[],rechts:[]};var d=B.ein-B.aus,l=straenge(sektoren(B),'ein',d<0?4:5),r=straenge(B.quellen,'aus',d>0?3:4);
 if(d<0)l.push({id:'truhe',gold:-d});if(d>0)r.push({id:'bleibt',gold:d});return{links:l,rechts:r}}
var P={bild:bild,ohne:ohne,vergleich:vergleich,sektoren:sektoren,fluss:fluss,fehler:fehler,SEKTOREN:SEKTOREN,STAENDIG:STAENDIG};
if(typeof module!=='undefined'&&module.exports)module.exports=P;root.AT3FINANZRAT=P;
})(typeof self!=='undefined'?self:this);
