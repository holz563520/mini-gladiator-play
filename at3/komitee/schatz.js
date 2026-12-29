// WAS DIE DATEI TUT: Aurelias zwei Zwischenstände im Komitee (AT3 Schritt SC10, SCHATZKAMMER_FAHRPLAN.md „Im Komitee“). Phase SC, Figur overdraft, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nie eine Wahl, nie ein Ziel, nie Gold.
// · It Has Moved Up in the World: eine Füllstufe zum ersten Mal erreicht (z.sc.h aus schatz.js). Am Tag danach, je Stufe genau einmal; die Stufe, mit der ein Stand beginnt, zählt nicht. Tafeln: Kasse mit der neuen Grenze · welche Behälter seit der letzten Stufe gebracht haben.
// · A Moment of Silence: gestern ein Zusammenbruch (AT3SCHATZ.traene = 3), höchstens alle zehn Tage. Tafel: Morgen gegen Abend.
// Abgleich mit Silvius (komitee/finanzen.js): Ihm gehören Kassenrekord, bester Verdiener, Wochenverlust und Prognose, ihr Stufe und Trauer. Legt er heute seinen Bericht auf den Tisch, kommt sie einen Tag später. Darum steht ihre Zeile in der Liste hinter FI.
// Beide Berichte teilen sich ein Thema (kammer): So liegt höchstens ein Eintrag von ihr auf dem Stapel. Welcher es ist, steht im Titel (sc.stufe.titel.<Stufe> oder sc.trauer.titel). Eine Stufe löst eine wartende Trauer ab, nie umgekehrt.
// Alle Zahlen MEASURED aus dem Kassenbuch, Stand am Tag des Berichts. Ohne Kassenbuch (?fi=0) oder Schatzkammer schweigt sie. Am Todestag eines eigenen Manns kein Leichenschmaus: ruhiger Text, kein Zwischenruf.
// Kosten: einmal je Spieltag vier Tage aus dem Buch. Notausschalter ?sc=0, einzeln ?sc10=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE;if(!KO||/[?&]sc(10)?=0(?![0-9])/.test(SUCH))return;
var TAG=12000,ID='SC',THEMA='kammer',SILVIUS='FI:bericht:kasse';
var RUHE=11,VERLAUF=30,MIN=7;      // Vorschläge (Regel 11): Tage zwischen zwei betrauerten Zusammenbrüchen (11, weil ein Bericht einen Tag warten kann: so liegen immer zehn dazwischen), längster und kürzester Verlauf
function KB(){var k=root.AT3KASSENBUCH||(NODE?require('../kassenbuch.js'):null);return k&&!k.AUS?k:null}
function SCH(){var s=root.AT3SCHATZ||(NODE?require('../schatz.js'):null);return s&&!s.AUS?s:null}
function heute(z){return Math.floor(z.tick/TAG)}
function voll(z,n,vor){var k=KB();return k&&z.fi?k.tage(z,n).filter(function(d){return d.tag<vor}):[]}      // nur volle Tage vor diesem
function summe(d,i){var s=0,q;for(q in d.q)s+=d.q[q][i];return s}
function kenn(id){return ID+':bericht:'+id}

// ── Silvius: Hat er an diesem Tag seinen Bericht aufgelegt (wartet noch oder schon gehört)? ──
function silvius(z,ab,bis){var K=z.ko||{};return (K.stapel||[]).concat(K.archiv||[]).some(function(e){return (e.id===SILVIUS||e.id.indexOf(SILVIUS+'#')===0)&&e.tag>=ab&&e.tag<=bis})}
// Der Tag, von dem heute zu berichten ist: gestern, oder vorgestern, wenn gestern Silvius dran war. Heute er: keiner
function dran(z,d){var t=heute(z);return !silvius(z,t,t)&&(d===t-1||d===t-2&&silvius(z,t-1,t-1))}

// ── Stufe zum ersten Mal erreicht ──
function neueStufe(z){var S=SCH(),h=S&&S.heil(z.sc)?z.sc.h:null;if(!h||h[0]<2||!dran(z,h[1]))return 0;
 // Wirklich gestiegen? Kurz davor muss ein Tagesabschluss unter der Grenze liegen. Sonst ist es der Anfang des Spiels oder ein alter Stand, der schon so reich war
 return voll(z,6,h[1]).some(function(d){return d.tag>=h[1]-3&&d.kasse<S.AB[h[0]-1]})?h[0]:0}

// ── Zusammenbruch: L = volle Tage, i = Nummer des Tags ──
function bruch(L,i){var a=L[i-1],d=L[i];return !!a&&a.tag===d.tag-1&&SCH().traene(summe(d,1),a.kasse)===3}
function brueche(L){var A=[],i;for(i=1;i<L.length;i++)if(bruch(L,i)&&(!A.length||L[i].tag-L[A[A.length-1]].tag>=RUHE))A.push(i);return A}
function neueTrauer(z){var t=heute(z),L=voll(z,5,t),i,K=z.ko,A,d;
 for(i=L.length-1;i>0&&!(bruch(L,i)&&dran(z,L[i].tag));i--);if(!(i>0))return false;d=L[i].tag;
 if((K&&K.stapel||[]).concat(K&&K.archiv||[]).some(function(e){return e.phase===ID&&(e.titel==='sc.trauer.titel'?e.tag>t-RUHE+1:e.art==='stand'&&e.id===kenn(THEMA))}))return false;      // gerade erst getrauert, oder eine Stufe wartet noch
 L=voll(z,60,t);A=brueche(L);return A.some(function(j){return L[j].tag===d})}

function themen(z){if(!SCH()||!KB()||!z.fi)return[];var s=neueStufe(z);
 if(s)return[{id:THEMA,art:'stand',rang:2,titel:'sc.stufe.titel.'+s}];
 return neueTrauer(z)?[{id:THEMA,art:'stand',rang:2,titel:'sc.trauer.titel'}]:[]}

// ── Vorträge, mit den Zahlen vom Tag des Berichts ──
function eintrag(z){var K=z.ko||{},L=(K.archiv||[]).concat(K.stapel||[]).filter(function(e){return e.phase===ID&&e.thema===THEMA});return L[L.length-1]||null}
function todestag(z,tage){var T=z.tb&&z.tb.t;return Array.isArray(T)&&T.slice(-60).some(function(e){return !!e&&tage.indexOf(e.t)>=0})}
function stufe(z,s,tag){var AB=SCH().AB,g=AB[s-1],L=voll(z,60,tag),von=0,i,M={},S={},W,P,T=[],p='sc.stufe.';
 for(i=0;i<L.length;i++)if(L[i].kasse<AB[s-2])von=i+1;      // seit die vorige Stufe zuletzt noch nicht erreicht war
 L=L.slice(Math.max(0,L.length-VERLAUF,Math.min(von,L.length-MIN)));
 if(L.length>=3){P=L.map(function(d){return[d.tag,d.kasse]});
  T.push({d:{art:'verlauf',titel:p+'t1',einheit:'gold',reihen:[{k:p+'kasse',p:P,ehr:'w'},{k:p+'grenze',p:P.map(function(e){return[e[0],g]}),ehr:'w'}]},satz:[p+'s1'+(silvius(z,tag-7,heute(z))?'.silvius':''),{}],zeig:0,rufe:[['greasepalm',p+'r1']]})}
 KB().QUELLEN.forEach(function(q){S[q.id]=q.sektor});L.forEach(function(d){for(var q in d.q)if(d.q[q][0]>0){var k=S[q]||'sonst';M[k]=(M[k]||0)+d.q[q][0]}});
 W=Object.keys(M).sort(function(a,b){return M[b]-M[a]||(a<b?-1:1)}).map(function(k){return{k:p+'q.'+k,n:M[k],ehr:'w'}});
 if(W.length>6)W=W.slice(0,5).concat({k:p+'q.rest',n:W.slice(5).reduce(function(x,e){return x+e.n},0),ehr:'w'});
 if(W.length)T.push({d:{art:'balken',titel:p+'t2',einheit:'gold',werte:W},satz:[p+'s2',{n:L.length}],zeig:0,rufe:[['voss',p+'r2']]});
 return{titel:p+'titel.'+s,kurz:[p+'kurz.'+s,{n:g}],tafeln:T,wege:[]}}
function trauer(z,tag){var L=voll(z,60,tag),A=brueche(L),i=A[A.length-1],p='sc.trauer.',still,a,d,aus,T;
 if(!i)return{titel:p+'titel',kurz:[p+'kurz.lang',{}],tafeln:[],wege:[]};      // so lange nicht hingehört, dass der Tag nicht mehr im Buch steht
 a=L[i-1].kasse;d=L[i];aus=summe(d,1);still=todestag(z,[d.tag,heute(z)]);
 T={d:{art:'vergleich',titel:p+'t1',einheit:'gold',namen:[p+'vor',p+'nach'],paare:[{k:p+'kasse',vor:a,nach:d.kasse,ehr:'w'},{k:p+'aus',vor:0,nach:aus,ehr:'w'},{k:p+'ein',vor:0,nach:summe(d,0),ehr:'w'}]},satz:[p+'s1'+(still?'.still':d.kasse>=a?'.mehr':''),{}],zeig:0};
 if(!still)T.rufe=[['greasepalm',p+'r1']];
 return{titel:p+'titel',kurz:[p+'kurz'+(still?'.still':''),{n:aus}],tafeln:[T],wege:[]}}
function vortrag(z){var e=eintrag(z),m=e&&/^sc\.stufe\.titel\.(\d+)$/.exec(e.titel);if(!e||!SCH()||!KB())throw new Error('kein Bericht');return m?stufe(z,+m[1],e.tag):trauer(z,e.tag)}

function nein(){return{ok:0,grund:'no'}}
function leer(){return{teil:0,schritt:null,spieler:null,faeden:[],wirkung:[]}}
KO.melde({id:ID,themen:themen,vortrag:vortrag,start:nein,tag:function(){},stand:leer,ende:function(){}});
})(typeof self!=='undefined'?self:globalThis);
