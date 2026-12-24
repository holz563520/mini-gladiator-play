// WAS DIE DATEI TUT: Gezänk der Skeleton Crew zwischen den Liedern (AT3 Schritt BD14, BARDE_FAHRPLAN.md), self.AT3GEZAENK im Hauptkern: kurze Wortwechsel von Tullius (T), Gluttonius (G) und Dormius (D).
// · Texte: sprache/barde-trio-en.json „zank“ = [{b: Bedingung, z: [[wer, Satz], …]}]. Bedingungen: leer/voll (Topf), tot (eigener Gefallener gestern oder heute), gast (Boss am Pfosten, BG9), schlaf:D und schlaf:G (nur wenn er gerade schläft, er murmelt weiter).
//   Keiner kommt wieder, solange ein anderer passender noch nicht dran war. Wer schläft und reden soll, wird geweckt; er fängt nie an. Danach schläft Dormius in gut der Hälfte der Fälle wieder ein.
// · Wann: nur in der Pause der Regie (auftritt.js ruft zwischen), der erste 7 bis 14 s nach einem Lied, dann alle 45 bis 85 s (BD9; davor 28 bis 52, das waren über 60 in einer Stunde), mit einem Boss am Pfosten seltener, weil der auch dazwischenruft. Es redet immer nur einer:
//   nie während eines Lieds, einer Karte, nachts, bei „Shut up“, während jemand aus dem Publikum dran ist (BD7) oder der Boss spricht (BG9).
// · Mit „Voice“ gesprochen, wenn man nah genug ist, sonst nur Sprechblasen. Die Lieder bleiben unberührt: Beginnt eines, bricht der Wortwechsel samt Stimme ab.
// · stimme(k) = Sprechstimme von T, G oder D (dieselben Werte wie bei BG9), auch für die Karten (liederbuch.js).
// Leistung: zweimal je Sekunde ein kurzer Blick. Nichts im Spielstand, kein Spielzufall. Notausschalter ?bd14=0, ?bd=0.
(function(root){
'use strict';
var ERST=[7000,14000],ABSTAND=[45000,85000],MITGAST=[70000,120000],RUHT=45;
// Werte wie kerker-rede.js stimme() aus boss-auftritt-en.json „stimmen“, damit sie auch ohne Kerker so klingen (der Test vergleicht)
var LEER={style:undefined,presence:undefined,comp:undefined,air:undefined,fx:undefined,growl:undefined,nasal:undefined,wild:undefined,tvar:undefined,accent:undefined,shake:0,room:.16};
var STIMMEN={T:{presence:.65,nasal:.18,range:7,speed:1.05,oq:.5,tilt:.66,breath:.06,rough:.03,creak:.12,slur:.04,lively:.95,pitch:150,size:.97},
 G:{presence:.6,growl:.28,range:6.5,speed:1,oq:.45,tilt:.6,breath:.08,rough:.18,creak:.3,slur:.18,lively:1.1,pitch:104,size:1.12},
 D:{range:8.5,speed:.94*.92,oq:.54,tilt:.56,breath:.14+.16,rough:.05,creak:.3,slur:.1,lively:.95,pitch:118,size:1.02}};
function stimme(k){var v={},n;for(n in LEER)v[n]=LEER[n];for(n in STIMMEN[k]||{})v[n]=STIMMEN[k][n];return v}
// ── Reine Rechnung (auch in Node) ── st = {topf, tot, gast, schlaf:{G, D}}
function gilt(q,st){var b=q.b||'',s=st.schlaf||{},wer=q.z[0][0];if(b.indexOf('schlaf:')===0)return !!s[b.charAt(7)]&&wer!==b.charAt(7)&&!s[wer]||!!s[b.charAt(7)]&&wer===b.charAt(7);
 if(s[wer])return false;return b===''||b==='leer'&&st.topf===0||b==='voll'&&st.topf>=200||b==='tot'&&!!st.tot||b==='gast'&&!!st.gast}
// Nummer des nächsten Wortwechsels oder −1. da = {Nummer: 1} der schon gehörten, wird ergänzt. Passt einer mit Bedingung, kommt er in der Hälfte der Fälle zuerst
function waehle(L,st,da,r){var P=[],i,N,B,R,X;for(i=0;i<L.length;i++)if(gilt(L[i],st))P.push(i);if(!P.length)return-1;N=P.filter(function(i){return!da[i]});if(!N.length){P.forEach(function(i){delete da[i]});N=P.length>1?P.filter(function(i){return i!==da.letzt}):P}
 R=(da.reihe||[]).slice(-RUHT);X=N.filter(function(i){return R.indexOf(i)<0});if(X.length)N=X;      // BD9: beginnt die Runde von vorn, warten die zuletzt gehörten noch
 B=N.filter(function(i){return L[i].b});if(B.length&&B.length<N.length&&r()<.5)N=B;i=N[Math.min(N.length-1,Math.floor(r()*N.length))];da[i]=1;da.letzt=i;da.reihe=R.concat(i);return i}
function lang(s){return Math.max(2100,900+s.length*55)}
function dauer(q){return q.z.reduce(function(s,x){return s+lang(x[1])},0)}
var REIN={gilt:gilt,waehle:waehle,lang:lang,dauer:dauer,stimme:stimme,ERST:ERST,ABSTAND:ABSTAND};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var A=root.AT3AUFTRITT,B=root.L4BARDE,T=root.L4BARDETRIO;if(!A||!A.zank||!B||!T||/[?&]bd(14|13)?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var L=null,DA={},TEXT=null,NAECHST=0,H=null,M={wechsel:0,saetze:0,abbruch:0,log:[]};
function zf(a,b){return a+Math.random()*(b-a)}      // nur Darstellung
function St(){var S=root.AT3SPIEL,s=S&&S.stimme&&S.stimme();return s&&s.istAn&&s.istAn()?s:null}
function lage(){return{topf:H.topf(),tot:H.lage().gefallen,gast:H.gast(),schlaf:{G:H.schlaeft('G'),D:H.schlaeft('D')}}}
function sage(k,s,murmelt){var ms=lang(s),F=H.figur(k),v;if(!murmelt){if(H.schlaeft(k))F.haltung('wecken');else if(k!=='T'||F.lage().haltung==='stehen')F.haltung('meckern',Math.max(2000,Math.min(ms,4200)))}
 H.redet([k],s,ms);if(H.laut()>.3&&(v=St()))v.sag(s,{stimme:stimme(k)});M.saetze++;M.log.push([k,s]);if(M.log.length>80)M.log.shift();return ms}
function weiter(t){var x=TEXT.q.z[TEXT.i],ms=sage(x[0],x[1],TEXT.murmelt===x[0]);TEXT.text=x[1];TEXT.bis=t+ms;TEXT.spaet=t+ms+4000}
// Schluss, auch mitten im Satz: Blase und Stimme weg
function still(){var s;if(TEXT){M.abbruch++;H.stumm();s=St();if(s&&s.still&&s.lage&&s.lage()&&s.lage().text===TEXT.text)s.still();TEXT=null}NAECHST=0}
function fertig(t){var P=H.gast()?MITGAST:ABSTAND;TEXT=null;NAECHST=t+zf(P[0],P[1]);[['D',.55],['G',.3]].forEach(function(p){if(!H.schlaeft(p[0])&&Math.random()<p[1])H.figur(p[0]).haltung('schlafen')})}
function publikum(){var P=root.L4BARDEPUBLIKUM;return!!(P&&P.buehne&&P.buehne())}
// In der Pause zweimal je Sekunde: true, solange geredet wird. rest = ms bis zum nächsten Lied
function zwischen(t,rest,nacht){var q,i,s,l;if(nacht||H.karteAuf()||H.schweigt()){if(TEXT)still();return false}
 if(TEXT){if(t<TEXT.bis&&t>TEXT.bis-60000)return true;s=St();l=s&&s.lage&&s.lage();if(l&&l.text===TEXT.text&&t<TEXT.spaet)return true;if(++TEXT.i<TEXT.q.z.length){weiter(t);return true}fertig(t);return false}
 if(!L)return false;if(!NAECHST||NAECHST-t>200000)NAECHST=t+zf(ERST[0],ERST[1]);if(t<NAECHST)return false;if(publikum()||!H.sieht(B.ort)){NAECHST=t+4000;return false}
 if(rest<9000)return false;i=waehle(L,lage(),DA,Math.random);q=L[i];if(!q||dauer(q)+3000>rest){if(q)delete DA[i];NAECHST=t+4000;return false}
 var b=q.b&&q.b.indexOf('schlaf:')===0?q.b.charAt(7):'';TEXT={q:q,i:0,murmelt:b};M.wechsel++;q.z.forEach(function(x){if(x[0]!==b&&H.schlaeft(x[0]))H.figur(x[0]).haltung('wecken')});weiter(t);return true}
// Hat gerade der Boss geredet, bleibt es danach kurz ruhig
function warte(t){if(!TEXT)NAECHST=Math.max(NAECHST,t+12000)}
var API=root.AT3GEZAENK={zwischen:zwischen,still:still,warte:warte,laeuft:function(){return!!TEXT},stimme:stimme,mess:M,_rein:REIN,_bald:function(){NAECHST=1},_nur:function(q){L=[].concat(q);DA={}}};
API.bereit=T.bereit.then(function(ok){if(!ok)return false;L=(T.texte()||{}).zank||null;H=A.zank(API);return!!L});
})(typeof self!=='undefined'?self:this);
