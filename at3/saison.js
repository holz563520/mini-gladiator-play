// WAS DIE DATEI TUT: Richtung, Gruppen, Gesamtplan und Versprechen von Quintus (AT3 Schritt MA12, MANAGER_FAHRPLAN.md, Schnittstelle Teil 3). Nur Rechnung, keine Oberfläche, von niemandem geladen (das tut MA14). self.AT3SAISON.
//  gruppen(z) → [{id:'m:<pid>', gruppe:'super'|'talent'|'muell'|'offen', von:'spieler'|'quintus', satz:'key'[, unb:1]}]   Das Zeichen des Spielers (glaSorte, Feld so) gewinnt immer. Ohne Zeichen schlägt Quintus vor:
//   Talent ab SUPER_AB Supertalent, ab TALENT_AB Talent, darunter Trash; wer auf Stufe 3 mindestens HAELT Siegchance hat, ist mindestens Talent. Ungeprüfte (Talent oder Kampfwert „?“) ohne Zeichen sind 'offen'.
//   unb:1 = sein Kampfwert ist noch „?“: Er behält sein Zeichen, wird aber nie eingeteilt (keine Zahl, kein Zug). satz: gruppe.zeichen | gruppe.talent | gruppe.haelt | gruppe.offen.
//  richtung(z) → 'protect' | 'home' | 'gold' (Vorgabe 'protect') · setze(z, richtung) → {ok:1} | {ok:0, grund:'form'|'laeuft'|'aus'}   gesperrt, solange eine Saison läuft
//  entwurf(z, {richtung, ohne:[id], ausser:[terminId]}) → ändert nichts. {von, bis, tage, richtung, ohne, ausser, zeilen, zuege, rechnung, versprochen, tote:{super, talent, muell}, leer:null|'key'}
//   zeilen [{id, gruppe, von, uebt:'key', wohin:'key', mit:[id], fahrten, teile:[{art:'train'|'rest'|'road'|'fight'|'bed', von, bis}]}]   teile decken jeden Tag genau einmal, Wertvollste oben.
//   zuege  [{termin:id|null, karte:{k, stufe, mal, spieltag}|null, ids, ersatz:[id], gruppe, stufe, los, tag, heim, sieg, tod, gold, fest:0|1, plus[, q]}]   nach Abreisetag. los = Abreise, tag = Kampftag, heim = Tag der Heimkehr
//    (der Zug ist von los bis heim belegt). fest 1 = in den nächsten FEST Tagen (Tinte), sonst Bleistift. gold = Siegchance × Preisgeld dieses Zugs, tod = Todesgefahr je Mann, plus = eingerechnete Übungstage.
//   rechnung = die ehrliche Zahl: Summe gold, jeder Zug gewichtet mit der Chance, dass seine Männer dann noch leben. versprochen = ein Viertel darüber, aufgerundet (unter 1.000 auf 50, sonst auf 100).
//    Beide stehen immer zusammen im Ergebnis. tote = erwartete Tote je Gruppe. leer = warum nichts dasteht: plan.leer.aus | .niemand | .offen | .bett | .nichts.
//   Läuft eine Saison, zeigt entwurf den Rest bis zu ihrem Ende: ihre angelegten Züge stehen fest (mit q), die Richtung ist die der Saison.
//  start(z, {q, entwurf:{richtung, ohne, ausser}, ziel}) → {ok:1, stand, neu:[q], abgelehnt:[{los, grund}]} | {ok:0, grund:'aus'|'form'|'doppelt'|'laeuft'|plan.leer.…}
//   rechnet den Entwurf selbst neu (Zahlen von außen glaubt er nicht), friert Versprechen und Rechnung ein und legt die Züge der nächsten FEST Tage über AT3EINSATZ.start an.
//  morgen(z) → null | {tag, schon:0|1, gebucht, neu:[q], aus:[q], abgelehnt, fertig:null|Bucheintrag}   einmal je Spieltag: Ergebnisse buchen (AT3TERMINE.ergebnis, jeder Zug genau einmal), Hilfe des Spielers zählen,
//   Bleistift neu rechnen, die neu fälligen Züge anlegen; nach dem letzten Tag Urteil ins Buch. Ein zweiter Aufruf am selben Tag ändert nichts.
//  ab(z, q) → {ok:1, eintrag} | {ok:0, grund}   Abbruch: Urteil 'off' (CALLED OFF), der Kranz bleibt, nicht abgereiste Züge gehen über AT3EINSATZ.ab zurück. Wer unterwegs ist, kommt normal heim, gezählt wird danach nichts mehr.
//  stand(z) → null | {q, tag, von, bis, richtung, versprochen, rechnung, gezahlt, tote:{super, talent, muell}, erwartet:{…}, geholfen, zuege}   geholfen = Männer der Saison, die der Spieler selbst verschickt hat
//  buch(z) → {saisons:[höchstens 12 {q, von, bis, richtung, versprochen, rechnung, gezahlt, tote, geholfen, urteil:'kept'|'nearly'|'broken'|'off'}], alle:{n, versprochen, rechnung, gezahlt, tote, kept, nearly, broken, off}, blaetter:0–10}
// So entsteht der Plan (Fahrplan „Der Gesamtplan“): 1. Termine aus AT3TERMINE (Turniere und offene Herausforderung) rückwärts vom letzten Losschicktag, Supertalente zuerst, dann Talente, dann Trash.
//  2. Tag für Tag die gewöhnlichen Kämpfe (Arenen und doppeltes Preisgeld aus kampfrat.js): Geschützte reisen allein und nur innerhalb ihrer Grenzen, die übrigen zu dritt dorthin, wo es je Reisetag am meisten bringt.
//  3. Nie mehr als ZUEGE eigene Züge zugleich, und nie mehr als drei mit denen des Spielers. Jeder Zug ist bis zum letzten Tag wieder daheim (Profit ist nur ausgezahltes Preisgeld).
// Grenzen (Fahrplan „Die Richtung“), an jedem Zug eingehalten: protect: Supertalent ab 90 % und höchstens 3 % Todesgefahr, Talent ab 75 % und höchstens 8 %, Trash ohne Grenze und ohne Schontag, auch angeschlagen ab WUND Leben.
//  home: Supertalent wie oben, alle anderen ab 85 % und höchstens 4 %. gold: jeder dorthin, wo es am meisten bringt. Fünf Totenköpfe bleiben in jeder Richtung tabu.
//  Geschützt = wer eine Grenze hat. Geschützte ruhen am Tag vor einem Termin und am Tag nach jeder Heimkehr und üben danach PAUSE Tage, bevor sie wieder gewöhnlich kämpfen (sonst würden sie nie besser).
//  Gewöhnliche Kämpfe Geschützter belegen höchstens einen eigenen Zug zugleich, solange Ungeschützte fahren könnten: sonst käme Trash nie an die Reihe.
//  Termine: Geschützte nur, wenn die Chance mit den Übungstagen bis zur Abreise ihre Grenze erreicht (Siegchance = das Turnier gewinnen). Ungeschützte nur, wenn der Termin je Reisetag mindestens so viel bringt wie ihr bester gewöhnlicher Kampf.
//  Termine mit Einlass 'tr.einlass.kaempfe' (noch keine drei Arenakämpfe) plant er erst, wenn seine eigenen Züge davor die fehlenden Kämpfe heimgebracht haben; andere Einlassgründe nie.
// Ehrlichkeit: Jede Zahl kommt aus kampfchance.js (über kampfrat.js mit Übungstagen) oder von der Phase (AT3TERMINE.chance). In sehr sicheren Gruppenkämpfen sterben mehr als gerechnet (MANAGER_MESSUNG.md Abschnitt 8:
//  drei Mann auf Stufe 1, 309 Kämpfe, 10 Tote statt 0,8, also 1,1 % je Mann und Kampf; in offenen Kämpfen stimmt die Rechnung). Darum gilt für Züge mit zwei oder drei Mann mindestens GRUPPE_BODEN Todesgefahr je Mann. Bei Turnieren zählt nur der Gesamtsieg mal Gesamtpreis, Rundenpreise auf dem Weg fehlen (eher zu wenig).
//  Übungstage über 20 bringen in der Vorhersage nichts mehr (so weit ist sie gemessen). Heilung Angeschlagener ist geschätzt (HEIL Punkte je Tag), unbekannte Bettruhe gilt als BETT Tage.
// Spielstand: nur die Felder richtung, saison, buch, blaetter in z.ma (Besitzer MA6) und die Kennung in z.ma.q. Kaputte Felder beginnen still neu. saison höchstens MAX_Z offene Züge, rund 3 KB.
// Kerne: Weltkern oder Node, kein Zufall, nichts je Bild, nichts wächst mit der Welt. Alle Zahlen oben sind Vorschläge (Regel 11), GRUPPE_BODEN ist gemessen. Notausschalter ?ma=0, ?ma12=0: entwurf ist leer, start lehnt ab, morgen ruht.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports, SUCH=(root.location&&root.location.search)||'';
var AUS=/[?&]ma(12)?=0(&|$)/.test(SUCH);
var TAG=12000, TAGE=30, FEST=6, ZUEGE=2, MAXZ=3, MAXT=3, SUPER_AB=80, TALENT_AB=62, HAELT=.5, GESUND=70, WUND=50, HEIL=10, BETT=6, PAUSE=2, UEB_MAX=20, GRUPPE_BODEN=.011, MEHR=1.25,
 KEPT=1, NEARLY=.85, BLATT0=6, BLATT_MAX=10, BUCH_MAX=12, MAX_Z=24, MAX_Q=32, MAX_HELFER=32, VERLOREN=2;
var RICHTUNGEN=['protect','home','gold'], GR=['super','talent','muell','offen'], RANG={super:0,talent:1,muell:2,offen:3};
var GRENZE={protect:{super:[.9,.03],talent:[.75,.08]},home:{super:[.9,.03],talent:[.85,.04],muell:[.85,.04]},gold:{}};

var MOD={};
function lade(g,f){if(root[g])return root[g];if(NODE){if(!(g in MOD))try{MOD[g]=require('./'+f)}catch(e){MOD[g]=null}return MOD[g]}
 if(typeof root.importScripts==='function'){try{root.importScripts(f+SUCH)}catch(e){return null}}return root[g]||null}
function T(){return lade('AT3TERMINE','termine.js')}
function KR(){return lade('AT3KAMPFRAT','kampfrat.js')}
function CH(){return lade('AT3CHANCE','kampfchance.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function AT(){return lade('AT3ARENATURNIER','arenaturnier.js')}
function RF(){return lade('AT3RANGFOLGE','rangfolge.js')}
function EIN(){return root.AT3EINSATZ||(NODE?lade('AT3EINSATZ','einsatz.js'):null)}
function KH(){return root.AT3KH||(NODE?lade('AT3KH','krankenhaus.js'):null)}
function ASSESS(){return root.AT3ASSESS||(NODE?lade('AT3ASSESS','assessment.js'):null)}
function heute(z){return Math.floor(((z&&z.tick)||0)/TAG)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function pidVon(w){var m=/^m:(\d+)$/.exec(String(w));return m?+m[1]:typeof w==='number'&&ganz(w,1,1e10)?w:null}
function lebt(p){return !!p&&!!p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot)}
function null3(){return{super:0,talent:0,muell:0}}

// ══ Gruppen ══
function gruppen(z){var a=z&&z.gla,P=a&&a.per,A=ASSESS(),C=CH(),R=RF(),L=[],id,p,so,kw,ta,t,g,satz,c;if(!P)return L;
 for(id in P){p=P[id];if(!lebt(p))continue;id=+id;so=p.so==='super'||p.so==='talent'||p.so==='muell'?p.so:'';
  kw=!(A&&A.bekannt)||A.bekannt(id,'kampfwert',z);ta=!(A&&A.bekannt)||A.bekannt(id,'talent',z);
  if(so){L.push(kw?{id:'m:'+id,gruppe:so,von:'spieler',satz:'gruppe.zeichen'}:{id:'m:'+id,gruppe:so,von:'spieler',satz:'gruppe.zeichen',unb:1});continue}
  if(!kw||!ta){L.push({id:'m:'+id,gruppe:'offen',von:'quintus',satz:'gruppe.offen',unb:1});continue}
  t=R&&R.talent?R.talent(p.g):62;g=t>=SUPER_AB?'super':t>=TALENT_AB?'talent':'muell';satz='gruppe.talent';
  if(g==='muell'&&C&&!AUS){c=C.schaetze([p.g],3);if(c&&!c.unbekannt&&c.sieg>=HAELT){g='talent';satz='gruppe.haelt'}}
  L.push({id:'m:'+id,gruppe:g,von:'quintus',satz:satz})}
 return L.sort(function(x,y){return pidVon(x.id)-pidVon(y.id)})}

// ══ Spielstand: nur eigene Felder in z.ma ══
function maVon(z,anlegen){var m=z&&z.ma;if(m&&typeof m==='object'&&!Array.isArray(m))return m;if(!anlegen||!z)return null;return z.ma={v:1}}
function zugOk(f){return !!f&&txt(f.q,60)&&Array.isArray(f.ids)&&f.ids.length>=1&&f.ids.length<=8&&f.ids.every(function(i){return ganz(i,1,1e10)})&&ganz(f.los,0,1e9)&&ganz(f.tag,f.los,1e9)&&ganz(f.heim,f.tag,1e9)&&
 (f.t===0||txt(f.t,40))&&(f.k===0||Array.isArray(f.k)&&f.k.length===4)&&f.g>=0&&f.s>=0&&f.s<=1&&f.td>=0&&f.td<=1&&ganz(f.st,1,5)}
function totOk(t){return !!t&&GR.slice(0,3).every(function(g){return t[g]>=0&&t[g]<1e6})}
function saisonVon(z){var m=maVon(z),S=m&&m.saison;if(!S||typeof S!=='object')return null;
 if(!txt(S.q,40)||!ganz(S.von,0,1e9)||!ganz(S.bis,S.von,S.von+TAGE)||RICHTUNGEN.indexOf(S.richtung)<0||!(S.versprochen>0)||!(S.rechnung>=0)||!(S.gezahlt>=0)||!totOk(S.tote)||!totOk(S.erw)||!Array.isArray(S.zuege)||S.zuege.length>MAX_Z||
  !S.zuege.every(zugOk)||!Array.isArray(S.helfer)||!S.gr||typeof S.gr!=='object'||!ganz(S.nr,0,1e6)||!ganz(S.tagM,0,1e9)||!Array.isArray(S.ohne)||!Array.isArray(S.ausser)){m.saison=null;return null}
 return S}
function eintragOk(e){return !!e&&txt(e.q,40)&&ganz(e.von,0,1e9)&&ganz(e.bis,e.von,1e9)&&RICHTUNGEN.indexOf(e.richtung)>=0&&e.versprochen>=0&&e.rechnung>=0&&e.gezahlt>=0&&totOk(e.tote)&&ganz(e.geholfen,0,MAX_HELFER)&&['kept','nearly','broken','off'].indexOf(e.urteil)>=0}
function buchVon(z){var m=maVon(z),B=m&&m.buch;return Array.isArray(B)?B.filter(eintragOk).slice(-BUCH_MAX):[]}
function blaetter(z){var m=maVon(z);return m&&ganz(m.blaetter,0,BLATT_MAX)?m.blaetter:BLATT0}
function richtung(z){var S=saisonVon(z),m=maVon(z);return S?S.richtung:m&&RICHTUNGEN.indexOf(m.richtung)>=0?m.richtung:'protect'}
function setze(z,r){if(AUS)return{ok:0,grund:'aus'};if(!z||RICHTUNGEN.indexOf(r)<0)return{ok:0,grund:'form'};if(saisonVon(z))return{ok:0,grund:'laeuft'};maVon(z,1).richtung=r;return{ok:1}}

// ══ Entwurf ══
function schoen(x){return x<=0?0:x<1000?Math.ceil(x/50-1e-9)*50:Math.ceil(x/100-1e-9)*100}
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
// Tag, an dem ein fremder Zug wieder daheim ist (wie termine.js heimTag); unbekannt = BETT Tage
function heimFremd(z,t,d0){var K=T(),s=null;try{s=t.q&&K&&K.stand?K.stand(z,t.q):null}catch(e){}if(s&&ganz(s.heim,0,1e9))return s.heim;
 if(t.zu===2&&t.heim>0)return Math.floor(t.heim/TAG);if(t.an>0&&t.ab>=0&&t.an>=t.ab)return Math.floor((2*t.an-t.ab)/TAG);return d0+BETT}
function leerPlan(z,R,o,d0,bis,key){return{von:d0,bis:bis,tage:bis-d0+1,richtung:R,ohne:o.ohne,ausser:o.ausser,zeilen:[],zuege:[],rechnung:0,versprochen:0,tote:null3(),leer:key}}
function sauber(o){o=o&&typeof o==='object'?o:{};var ohne=[],aus=[];(Array.isArray(o.ohne)?o.ohne:[]).slice(0,64).forEach(function(w){var p=pidVon(w);if(p!=null&&ohne.indexOf('m:'+p)<0)ohne.push('m:'+p)});
 (Array.isArray(o.ausser)?o.ausser:[]).slice(0,16).forEach(function(t){if(txt(t,40)&&aus.indexOf(t)<0)aus.push(t)});return{richtung:RICHTUNGEN.indexOf(o.richtung)>=0?o.richtung:null,ohne:ohne,ausser:aus}}

// Ein Durchgang. X = alles Vorbereitete (Männer, Tage, Termine), sperre = Termine, die in diesem Durchgang ausfallen, mitTermin 0 = nur gewöhnliche Kämpfe (für den Einlass)
function rechne(z,X,sperre,mitTermin){var d0=X.d0,N=X.N,end=d0+N-1,R=X.R,M=X.M,C=CH(),K=KR(),E=AS(),Tm=T(),Z=[],used=new Uint8Array(N),solo=new Uint8Array(N),i,j,d;
 M.forEach(function(m){m.t=m.t0.slice();m.ab=d0;m.fahrten=0;m.erst=null});
 function grenze(m){return GRENZE[R][m.gruppe]||null}
 function plus(m,tag){var n=0,k;for(k=0;k<tag-d0&&n<UEB_MAX;k++)if(m.t[k]==='')n++;return n}
 function gAm(m,p){return m.n[p]||(m.n[p]=p>0?K.nach(m.g,p):m.g)}
 function stAm(m,p){var v=m.s[p];return v!=null?v:(m.s[p]=C.staerke(gAm(m,p)))}
 function allein(m,p,st){var k=p*8+st;return m.c[k]||(m.c[k]=C.schaetze([gAm(m,p)],st))}
 function frei(m,von,bis){if(bis>end)return false;for(var k=von-d0;k<=bis-d0;k++)if(m.t[k]!=='')return false;return true}
 function platz(von,bis,einzeln){if(bis>end)return false;for(var k=von-d0;k<=bis-d0;k++)if(used[k]>=X.cap[k]||(einzeln&&solo[k]>=einzeln))return false;return true}
 function ersatzFuer(ids,gr,von,bis,ok){for(var q=0;q<X.sort.length;q++){var m=X.sort[q];if(m.gruppe===gr&&m.geht&&ids.indexOf(m)<0&&frei(m,von,bis)&&(!ok||ok(m)))return['m:'+m.pid]}return[]}
 function buche(o,ms,einzeln){var k,a=o.los-d0,b=o.heim-d0;for(k=a;k<=b;k++){used[k]++;if(einzeln)solo[k]++}
  ms.forEach(function(m){for(k=a;k<=b;k++)m.t[k]=k+d0>=o.tag&&k+d0<o.tag+(o.dauer||1)?'F':'R';
   if(grenze(m)){if(o.termin&&a>0&&m.t[a-1]==='')m.t[a-1]='r';if(b+1<N&&m.t[b+1]==='')m.t[b+1]='r';m.ab=o.heim+2+PAUSE}else m.ab=o.heim+1;m.fahrten++;if(m.erst==null)m.erst=o});
  o.ids=ms.map(function(m){return'm:'+m.pid});o.fest=o.los<d0+FEST?1:0;delete o.dauer;Z.push(o)}
 // bester gewöhnlicher Kampf einer Gruppe Ungeschützter am Tag d: die Stärksten, die bis zur Heimkehr frei sind, möglichst zu dritt
 function gruppenfahrt(d,nurWert){var A=X.arenen(d),best=null,U=[],a,p,L,n,gs,c,key,w,H;
  for(j=0;j<M.length;j++){var m=M[j];if(m.geht&&!grenze(m)&&m.t[d-d0]===''&&m.ab<=d&&m.hp+HEIL*(d-d0)>=WUND){p=plus(m,d);U.push({m:m,p:p,st:stAm(m,p)})}}
  if(!U.length)return null;U.sort(function(x,y){return y.st-x.st||x.m.pid-y.m.pid});
  for(a=0;a<A.length;a++){H=A[a].heim;if(H>end||(!nurWert&&!platz(d,H,0)))continue;L=[];for(j=0;j<U.length&&L.length<MAXT;j++)if(frei(U[j].m,d,H))L.push(U[j]);n=L.length;if(!n)continue;
   key=A[a].stufe+'|'+L.map(function(x){return x.m.pid+'.'+x.p}).join(',');c=X.gc[key];if(!c){gs=L.map(function(x){return gAm(x.m,x.p)});c=X.gc[key]=n===1?allein(L[0].m,L[0].p,A[a].stufe):C.schaetze(gs,A[a].stufe)}
   if(!c||c.unbekannt||c.skulls>=5)continue;w=c.sieg*E.preis(A[a].stufe,n)*A[a].mal/(H-d+1);
   if(w>0&&(!best||w>best.w+1e-9||(Math.abs(w-best.w)<=1e-9&&H<best.A.heim)))best={w:w,A:A[a],L:L,c:c}}
  return best}
 function einzelfahrt(d,einzeln){var A=X.arenen(d),best=null,a,m,g,p,c,w,H,r;
  for(j=0;j<X.sort.length;j++){m=X.sort[j];g=grenze(m);if(!m.geht||!g||m.t[d-d0]!==''||m.ab>d||m.hp+HEIL*(d-d0)<GESUND)continue;p=plus(m,d);r=RANG[m.gruppe];if(best&&r>best.r)break;
   for(a=0;a<A.length;a++){H=A[a].heim;if(!platz(d,H,einzeln)||!frei(m,d,H))continue;c=allein(m,p,A[a].stufe);if(!c||c.unbekannt||c.skulls>=5||c.sieg<g[0]||c.tod>g[1])continue;
    w=c.sieg*E.preis(A[a].stufe,1)*A[a].mal/(H-d+1);if(w>0&&(!best||w>best.w+1e-9||(Math.abs(w-best.w)<=1e-9&&H<best.A.heim)))best={w:w,A:A[a],m:m,c:c,p:p,r:r,g:g}}}
  return best}
 function kampftag(d,A){return A.sp!=null?Math.min(A.heim,Math.max(d,A.sp)):Math.min(A.heim,Math.max(d,Math.floor((d===d0?(z.tick||0)/TAG:d)+A.tage+.1)))}
 function fahrt(d,A,ms,c,n,pl,einzeln,ers){var tod=c.tod==null?0:n>1?Math.max(GRUPPE_BODEN,c.tod):c.tod;
  buche({termin:null,karte:{k:A.k,stufe:A.stufe,mal:A.mal,spieltag:A.sp},ersatz:ers,gruppe:ms[0].gruppe,stufe:A.stufe,los:d,tag:kampftag(d,A),heim:A.heim,sieg:c.sieg,tod:tod,gold:c.sieg*E.preis(A.stufe,n)*A.mal,plus:pl},ms,einzeln)}

 // ── schon angelegte Züge einer laufenden Saison stehen fest ──
 X.fest.forEach(function(f){if(f.heim<d0)return;var a=Math.max(d0,f.los),ms=[],k;f.ids.forEach(function(pid){var m=X.per[pid];if(m)ms.push(m)});if(!ms.length)return;      // wer inzwischen tot ist, steht nicht mehr im Zug; Ersatz oder Ausfall entscheidet AT3EINSATZ
  for(k=a-d0;k<=Math.min(end,f.heim)-d0;k++){used[k]++;if(f.k&&ms.length===1)solo[k]++}
  ms.forEach(function(m){for(k=a-d0;k<=Math.min(end,f.heim)-d0;k++)m.t[k]=k+d0===f.tag?'F':'R';if(grenze(m)){if(f.heim+1<=end&&m.t[f.heim+1-d0]==='')m.t[f.heim+1-d0]='r';m.ab=f.heim+2+PAUSE}else m.ab=f.heim+1;m.fahrten++;if(m.erst==null)m.erst=f});
  Z.push({termin:f.t||null,karte:f.k?{k:f.k[0],stufe:f.k[1],mal:f.k[2],spieltag:f.k[3]}:null,ids:ms.map(function(m){return'm:'+m.pid}),ersatz:[],gruppe:ms[0].gruppe,stufe:f.st,los:f.los,tag:f.tag,heim:f.heim,sieg:f.s,tod:f.td,gold:f.g,fest:1,plus:0,q:f.q})});

 // ── 1. Termine, rückwärts vom letzten Losschicktag ──
 if(mitTermin)X.termine.forEach(function(t){if(sperre[t.id])return;var L=t.los,H=t.tag+t.tage-1+Math.ceil(t.weg/TAG);if(L<d0||H>end||!platz(L,H,0))return;
  if(Z.some(function(o){return o.termin&&o.los<=H&&o.heim>=L}))return;      // nur ein Turnier zugleich
  var gewaehlt=[],gr,q,m,g,p,c,ids,alle=null,minp=UEB_MAX;
  function ruhe(m){return grenze(m)&&L>d0&&m.t[L-1-d0]===''?1:0}
  function einer(m){p=Math.max(0,plus(m,L)-ruhe(m));try{c=Tm.chance(z,t,['m:'+m.pid],p)}catch(e){c=null}return c&&!c.unbekannt?{m:m,p:p,c:c}:null}
  function zusammen(Lm){var mp=UEB_MAX;Lm.forEach(function(x){mp=Math.min(mp,x.p)});if(Lm.length===1)return{c:Lm[0].c,p:mp};try{c=Tm.chance(z,t,Lm.map(function(x){return'm:'+x.m.pid}),mp)}catch(e){c=null}return c&&!c.unbekannt?{c:c,p:mp}:null}
  for(gr=0;gr<3&&gewaehlt.length<t.max;gr++){var kand=[],n0=gewaehlt.length;for(q=0;q<X.sort.length&&kand.length<t.max+2;q++){m=X.sort[q];if(m.gruppe===GR[gr]&&m.geht&&frei(m,L,H)&&(L>d0||m.hp>=(grenze(m)?GESUND:WUND)))kand.push(m)}
   kand=kand.map(einer).filter(function(x){g=x&&grenze(x.m);return x&&x.c.skulls<5&&(!g||x.c.tod<=g[1])}).sort(function(x,y){return y.c.sieg-x.c.sieg||x.m.pid-y.m.pid});
   for(q=0;q<kand.length&&gewaehlt.length<t.max;q++){var probe=gewaehlt.concat([kand[q]]),zs=probe.length>=t.min?zusammen(probe):{c:kand[q].c,p:kand[q].p};if(!zs)continue;g=grenze(kand[q].m);
    if(probe.length>=t.min){if(zs.c.skulls>=5||(g&&(zs.c.sieg<g[0]||zs.c.tod>g[1]))||(alle&&zs.c.sieg<alle.c.sieg-1e-9))continue;
     if(!probe.every(function(x){var gx=grenze(x.m);return !gx||(zs.c.sieg>=gx[0]&&zs.c.tod<=gx[1])}))continue}
    gewaehlt=probe;if(probe.length>=t.min)alle=zs}
   if(gewaehlt.length<t.min)gewaehlt=gewaehlt.slice(0,n0)}
  if(!alle||gewaehlt.length<t.min)return;
  // Ungeschützte nur, wenn es mehr bringt als ihr bester gewöhnlicher Kampf
  if(!gewaehlt.some(function(x){return grenze(x.m)})){var v=gruppenfahrt(L,1);if(v&&alle.c.sieg*t.preis/(H-L+1)<v.w)return}
  var ms=gewaehlt.map(function(x){return x.m}),n=ms.length,tod=alle.c.tod==null?0:alle.c.tod;
  buche({termin:t.id,karte:null,ersatz:ersatzFuer(ms,ms[0].gruppe,L,H,function(m){var x=einer(m),gx=grenze(m);return !!x&&x.c.skulls<5&&(!gx||(x.c.sieg>=gx[0]&&x.c.tod<=gx[1]))}),gruppe:ms[0].gruppe,stufe:t.stufe,los:L,tag:t.tag,heim:H,dauer:t.tage,sieg:alle.c.sieg,tod:tod,gold:alle.c.sieg*t.preis,plus:alle.p},ms,0)});

 // ── 2. gewöhnliche Kämpfe, Tag für Tag ──
 for(d=d0;d<=end;d++){if(used[d-d0]>=X.cap[d-d0])continue;var runde,b,gab;
  for(runde=0;runde<3;runde++){gab=1;while(gab&&used[d-d0]<X.cap[d-d0]){gab=0;
    if(runde===1){b=gruppenfahrt(d,0);if(b){var ms2=b.L.map(function(x){return x.m}),pm=UEB_MAX;b.L.forEach(function(x){pm=Math.min(pm,x.p)});fahrt(d,b.A,ms2,b.c,ms2.length,pm,0,ersatzFuer(ms2,ms2[0].gruppe,d,b.A.heim,function(m){return !grenze(m)}));gab=1}}
    else{b=einzelfahrt(d,runde===0?1:ZUEGE);if(b){var gg=b.g,st=b.A.stufe;fahrt(d,b.A,[b.m],b.c,1,b.p,1,ersatzFuer([b.m],b.m.gruppe,d,b.A.heim,function(m){var c=allein(m,plus(m,d),st);return !!c&&!c.unbekannt&&c.skulls<5&&c.sieg>=gg[0]&&c.tod<=gg[1]}));gab=runde===2?1:0}}}}}
 Z.sort(function(x,y){return x.los-y.los||x.heim-y.heim||(x.ids[0]<y.ids[0]?-1:1)});return Z}

function entwurf(z,o,intern){var S0=saisonVon(z),opt=sauber(o),d0=z?heute(z):0,S=intern?intern.saison:S0,R=S?S.richtung:opt.richtung||richtung(z),bis=S?Math.max(d0,S.bis):d0+TAGE-1,N=bis-d0+1;
 if(S){opt.ohne=S.ohne.slice();opt.ausser=S.ausser.slice()}
 var a=z&&z.gla,C=CH(),K=KR(),E=AS(),Tm=T();if(AUS||!a||!a.per||!C||C.AUS||!K||!E)return leerPlan(z,R,opt,d0,bis,'plan.leer.aus');
 var G=gruppen(z),KHm=KH(),M=[],per={},X,i,k,w=welt(z),h=w&&K._heimat?K._heimat(z):null,eigen={};
 if(S)S.zuege.forEach(function(f){eigen[f.q]=1});
 // ── Männer: jeder Tag ein Zeichen ('' frei, b Bett, x fort, h gebunden, r Ruhe, R Reise, F Kampf) ──
 G.forEach(function(e){var pid=pidVon(e.id),p=a.per[pid],m={pid:pid,g:p.g,gruppe:e.gruppe,von:e.von,unb:e.unb?1:0,hp:p.hp==null?100:+p.hp||0,t0:[],n:[],s:[],c:[],fahrten:0,erst:null,lebt:1,geht:0},n=0,f,von,runde;
  for(k=0;k<N;k++)m.t0.push('');
  try{n=KHm&&KHm.bettruhe?KHm.bettruhe(z,pid)|0:0}catch(x){}if(n<=0&&p.ruht)n=BETT;for(k=0;k<Math.min(N,n);k++)m.t0[k]='b';
  // fort, gebunden, von anderen Plänen gehalten: was AT3TERMINE.frei weiß (eigene Züge der Saison kommen danach darüber)
  if(Tm&&Tm.frei)for(von=d0,runde=0;runde<3&&von<=bis;runde++){try{f=Tm.frei(z,e.id,von,bis)}catch(x){f=null}if(!f||f.ok!==0)break;var b=ganz(f.bis,0,1e9)?(f.grund==='hurt'?f.bis-1:f.bis):f.grund==='hurt'||f.grund==='away'?d0+BETT-1:bis;
   if(f.grund==='unfit')break;for(k=Math.max(0,von-d0);k<=Math.min(bis,b)-d0;k++)if(m.t0[k]==='')m.t0[k]=f.grund==='hurt'?'b':f.grund==='away'?'x':'h';von=Math.max(von,b)+1}
  m.geht=!m.unb&&e.gruppe!=='offen'&&opt.ohne.indexOf(e.id)<0?1:0;if(m.geht&&C.schaetze([p.g],1).unbekannt){m.geht=0;m.unb=1}
  m.st0=m.unb?0:C.staerke(p.g);
  // Angeschlagene ruhen, bis sie wieder dürfen (Heilung geschätzt)
  var schwelle=(GRENZE[R][e.gruppe]?GESUND:WUND),ruhe=m.hp<schwelle?Math.ceil((schwelle-m.hp)/HEIL):0;for(k=0;k<Math.min(N,ruhe);k++)if(m.t0[k]==='')m.t0[k]='r';
  M.push(m);per[pid]=m});
 if(S)S.zuege.forEach(function(f){f.ids.forEach(function(pid){var m=per[pid];if(m)for(k=Math.max(d0,f.los)-d0;k<=Math.min(bis,f.heim)-d0;k++)m.t0[k]=''})});
 // ── Züge: wie viele eigene an jedem Tag fahren dürfen ──
 var cap=new Uint8Array(N),fremd=new Uint8Array(N);((a.fa&&a.fa.zug)||[]).forEach(function(t){if(!t||eigen[t.q])return;var H=heimFremd(z,t,d0);for(k=0;k<=Math.min(bis,H)-d0;k++)fremd[k]++});
 for(k=0;k<N;k++)cap[k]=Math.max(0,Math.min(ZUEGE,MAXZ-fremd[k]));
 var AR={};function arenen(d){if(AR[d])return AR[d];var L=[];if(h&&K._arenen)try{L=K._arenen({tick:d===d0?z.tick:d*TAG},w,h)}catch(x){L=[]}return AR[d]=L}
 var sort=M.slice().sort(function(x,y){return RANG[x.gruppe]-RANG[y.gruppe]||y.st0-x.st0||x.pid-y.pid});
 // ── Termine: Turniere und offene Herausforderung ──
 var termine=[],fehlen=0,warten=[];if(Tm&&Tm.liste){var Lt=[];try{Lt=Tm.liste(z,d0,N).concat(Tm.briefe?Tm.briefe(z):[])}catch(x){Lt=[]}
  var AB=AT()&&AT().AB_KAEMPFE||3,nb=0;[a.fa,a.ar].forEach(function(b){if(b&&b.buch&&b.buch.erledigt)nb+=Object.keys(b.buch.erledigt).length});fehlen=Math.max(0,AB-nb);
  Lt.forEach(function(t){if(opt.ausser.indexOf(t.id)>=0||(S&&S.zuege.some(function(f){return f.t===t.id})))return;if(t.einlass){if(!/\.kaempfe$/.test(t.einlass)||!fehlen)return;warten.push(t)}termine.push(t)});termine.sort(function(x,y){return x.los-y.los||x.tag-y.tag})}
 X={d0:d0,N:N,R:R,M:M,per:per,sort:sort,cap:cap,arenen:arenen,termine:termine,fest:S?S.zuege:[],gc:{}};
 // Einlass „drei Arenakämpfe“: solche Termine nur, wenn die eigenen Züge davor genug Kämpfe heimbringen. Sonst fällt der früheste aus und es wird neu gerechnet.
 var sperre={},Z,runde,kaputt;for(runde=0;runde<=warten.length;runde++){Z=rechne(z,X,sperre,1);kaputt=null;
  for(i=0;i<warten.length&&!kaputt;i++){var t=warten[i];if(sperre[t.id]||!Z.some(function(o){return o.termin===t.id}))continue;if(Z.filter(function(o){return !o.termin&&o.heim<t.ansage}).length<fehlen)kaputt=t}
  if(!kaputt)break;sperre[kaputt.id]=1}
 // ── Rechnung: jeder Zug mit der Chance, dass seine Männer dann noch leben ──
 var rech=0,tote=null3();Z.forEach(function(o){var ms=o.ids.map(function(id){return per[pidVon(id)]}).filter(Boolean),wt=0;ms.forEach(function(m){wt+=m.lebt});wt=ms.length?wt/ms.length:1;rech+=o.gold*wt;
  ms.forEach(function(m){if(tote[m.gruppe]!=null)tote[m.gruppe]+=m.lebt*o.tod;m.lebt*=1-o.tod})});
 GR.slice(0,3).forEach(function(g){tote[g]=Math.round(tote[g]*100)/100});
 // ── Zeilen ──
 var ART={'':'train',h:'train',r:'rest',b:'bed',x:'road',R:'road',F:'fight'},zeilen=sort.map(function(m){var teile=[],k,art,alt=null,erst=m.erst,bett=m.t.every(function(c){return c==='b'});
  for(k=0;k<N;k++){art=ART[m.t[k]];if(alt&&alt.art===art)alt.bis=d0+k;else teile.push(alt={art:art,von:d0+k,bis:d0+k})}
  var mit=[];if(erst)(erst.ids||[]).forEach(function(id){var w=typeof id==='number'?'m:'+id:id;if(w!=='m:'+m.pid)mit.push(w)});
  return{id:'m:'+m.pid,gruppe:m.gruppe,von:m.von,uebt:bett?'plan.uebt.bett':m.unb?'plan.uebt.pruefung':'plan.uebt.keller',
   wohin:erst?((erst.termin||erst.t)?'plan.wohin.turnier':'plan.wohin.arena'):m.gruppe==='offen'||m.unb?'plan.wohin.medicus':bett?'plan.wohin.bett':m.t[0]==='x'?'plan.wohin.fort':'plan.wohin.daheim',mit:mit,fahrten:m.fahrten,teile:teile}});
 rech=Math.round(rech);
 var leer=Z.length?null:!M.length?'plan.leer.niemand':!M.some(function(m){return m.geht})?'plan.leer.offen':M.every(function(m){return !m.geht||m.t[0]==='b'||m.t[0]==='r'})&&M.some(function(m){return m.t[0]==='b'})?'plan.leer.bett':'plan.leer.nichts';
 Z.forEach(function(o){o.sieg=Math.round(o.sieg*1e4)/1e4;o.tod=Math.round(o.tod*1e4)/1e4;o.gold=Math.round(o.gold*10)/10});
 return{von:d0,bis:bis,tage:N,richtung:R,ohne:opt.ohne,ausser:opt.ausser,zeilen:zeilen,zuege:Z,rechnung:rech,versprochen:schoen(rech*MEHR),tote:tote,leer:rech>0?null:leer||'plan.leer.nichts'}}

// ══ Saison ══
function standVon(z,S){return{q:S.q,tag:heute(z),von:S.von,bis:S.bis,richtung:S.richtung,versprochen:S.versprochen,rechnung:S.rechnung,gezahlt:S.gezahlt,tote:Object.assign({},S.tote),erwartet:Object.assign({},S.erw),geholfen:S.helfer.length,zuege:S.zuege.length}}
function stand(z){var S=saisonVon(z);return S?standVon(z,S):null}
// die fälligen Züge anlegen: alles, was in den nächsten FEST Tagen abreist und noch keine Kennung hat. Der einzige Weg, Männer loszuschicken, ist AT3EINSATZ.
function anlegen(z,S,E,R){var Ei=EIN(),Tm=T(),d=heute(z);E.zuege.forEach(function(o){if(o.q||o.los>=d+FEST||S.zuege.length>=MAX_Z)return;var q=S.q+'#'+(S.nr+1),r=null,t=o.termin&&Tm&&Tm.termin?Tm.termin(z,o.termin):null;
  if(o.termin&&!t){R.abgelehnt.push({los:o.los,grund:'gone'});return}
  try{r=Ei&&Ei.start?Ei.start(z,{q:q,termin:t,karte:o.karte?Object.assign({ids:o.ids.map(pidVon)},o.karte):null,los:o.los,ids:o.ids.slice(),ersatz:o.ersatz.slice(),ziel:S.ziel||null}):{ok:0,grund:'einsatz'}}catch(e){r={ok:0,grund:'fehler'}}
  if(!r||r.ok!==1){R.abgelehnt.push({los:o.los,grund:r&&txt(r.grund,40)?r.grund:'einsatz'});return}
  S.nr++;S.zuege.push({q:q,t:o.termin||0,k:o.karte?[o.karte.k,o.karte.stufe,o.karte.mal,o.karte.spieltag==null?null:o.karte.spieltag]:0,ids:o.ids.map(pidVon),los:o.los,tag:o.tag,heim:o.heim,g:o.gold,s:o.sieg,td:o.tod,st:o.stufe});R.neu.push(q)})}
function schon(z,q){var m=maVon(z);return !!m&&((Array.isArray(m.q)&&m.q.indexOf(q)>=0)||buchVon(z).some(function(e){return e.q===q}))}
function start(z,o){if(AUS)return{ok:0,grund:'aus'};if(!z||!o||typeof o!=='object'||!txt(o.q,40)||/#/.test(o.q)||(o.ziel!=null&&!txt(o.ziel,60)))return{ok:0,grund:'form'};
 var S=saisonVon(z);if(S)return{ok:0,grund:S.q===o.q?'doppelt':'laeuft'};if(schon(z,o.q))return{ok:0,grund:'doppelt'};
 var opt=sauber(o.entwurf),E=entwurf(z,{richtung:opt.richtung||richtung(z),ohne:opt.ohne,ausser:opt.ausser});if(!(E.versprochen>0))return{ok:0,grund:E.leer||'plan.leer.nichts'};
 var m=maVon(z,1),gr={},R={neu:[],abgelehnt:[]};E.zeilen.forEach(function(r){gr[pidVon(r.id)]=r.gruppe.charAt(0)});
 if(!Array.isArray(m.q))m.q=[];m.q.push(o.q);if(m.q.length>MAX_Q)m.q.splice(0,m.q.length-MAX_Q);
 S=m.saison={q:o.q,von:E.von,bis:E.bis,richtung:E.richtung,ohne:E.ohne,ausser:E.ausser,versprochen:E.versprochen,rechnung:E.rechnung,erw:E.tote,gezahlt:0,tote:null3(),helfer:[],gr:gr,zuege:[],nr:0,tagM:E.von,ziel:o.ziel||null};m.richtung=E.richtung;
 anlegen(z,S,E,R);return{ok:1,stand:standVon(z,S),neu:R.neu,abgelehnt:R.abgelehnt}}
function schluss(z,S,off){var m=maVon(z,1),B=buchVon(z),u=off?'off':S.gezahlt>=S.versprochen*KEPT?'kept':S.gezahlt>=S.versprochen*NEARLY?'nearly':'broken',
  e={q:S.q,von:S.von,bis:Math.min(S.bis,Math.max(S.von,heute(z)-(off?0:1))),richtung:S.richtung,versprochen:S.versprochen,rechnung:S.rechnung,gezahlt:S.gezahlt,tote:Object.assign({},S.tote),geholfen:S.helfer.length,urteil:u};
 B.push(e);m.buch=B.slice(-BUCH_MAX);m.blaetter=Math.max(0,Math.min(BLATT_MAX,blaetter(z)+(u==='kept'?1:u==='broken'?-1:0)));m.saison=null;return e}
// Ergebnisse der eigenen Züge buchen: jeder Zug genau einmal, danach ist er aus der Liste
function buche(z,S,R){var Tm=T(),Ei=EIN(),d=heute(z),L=null,bleibt=[];try{L=Ei&&Ei.liste?Ei.liste(z):null}catch(e){L=null}
 S.zuege.forEach(function(f){var e=null,s=null;try{e=Tm&&Tm.ergebnis?Tm.ergebnis(z,f.q):null}catch(x){}
  if(e){S.gezahlt+=e.gold|0;(e.tot||[]).forEach(function(w){var g=S.gr[pidVon(w)],n=g==='s'?'super':g==='t'?'talent':g==='m'?'muell':null;if(n)S.tote[n]++});R.gebucht++;return}
  try{s=Tm&&Tm.stand?Tm.stand(z,f.q):null}catch(x){}
  var gelistet=false;if(Array.isArray(L))L.forEach(function(p){if(!p||(p.q!==f.q&&p!==f.q))return;gelistet=true;var I=Array.isArray(p.ids)?p.ids.map(pidVon):null;if(I&&I.length>=1&&I.length<=8&&I.every(function(i){return i!=null}))f.ids=I});      // hat der Einsatzplaner den Ersatzmann geschickt, gilt seine Liste
  if(!s&&((Array.isArray(L)&&!gelistet)||d>f.heim+VERLOREN)){R.aus.push(f.q);return}      // abgesagt, ausgefallen oder verschollen: nichts gezählt, die Männer sind wieder frei
  bleibt.push(f)});S.zuege=bleibt}
function hilfe(z,S){var Z=(z.gla&&z.gla.fa&&z.gla.fa.zug)||[],eigen={};S.zuege.forEach(function(f){eigen[f.q]=1});
 Z.forEach(function(t){if(!t||!Array.isArray(t.ids)||eigen[t.q]||(typeof t.q==='string'&&t.q.indexOf(S.q+'#')===0))return;t.ids.forEach(function(pid){if(S.gr[pid]&&S.helfer.indexOf(pid)<0&&S.helfer.length<MAX_HELFER)S.helfer.push(pid)})})}
function morgen(z){if(AUS)return null;var S=saisonVon(z);if(!S)return null;var d=heute(z),R={tag:d,schon:0,gebucht:0,neu:[],aus:[],abgelehnt:[],fertig:null};if(S.tagM===d){R.schon=1;return R}
 S.tagM=d;buche(z,S,R);hilfe(z,S);if(d>S.bis){R.fertig=schluss(z,S,0);return R}
 anlegen(z,S,entwurf(z,null,{saison:S}),R);return R}
function ab(z,q){if(AUS)return{ok:0,grund:'aus'};var S=saisonVon(z);if(!S||S.q!==q)return{ok:0,grund:'gone'};var Ei=EIN(),d=heute(z),R={gebucht:0,aus:[]};buche(z,S,R);
 S.zuege.forEach(function(f){if(f.los>=d)try{if(Ei&&Ei.ab)Ei.ab(z,f.q)}catch(e){}});return{ok:1,eintrag:schluss(z,S,1)}}
function buch(z){var B=buchVon(z),alle={n:B.length,versprochen:0,rechnung:0,gezahlt:0,tote:null3(),kept:0,nearly:0,broken:0,off:0};
 B.forEach(function(e){alle.versprochen+=e.versprochen;alle.rechnung+=e.rechnung;alle.gezahlt+=e.gezahlt;GR.slice(0,3).forEach(function(g){alle.tote[g]+=e.tote[g]});alle[e.urteil]++});
 return{saisons:B.map(function(e){return Object.assign({},e,{tote:Object.assign({},e.tote)})}),alle:alle,blaetter:blaetter(z)}}

var P={gruppen:gruppen,richtung:richtung,setze:setze,entwurf:function(z,o){return entwurf(z,o,null)},start:start,ab:ab,morgen:morgen,stand:stand,buch:buch,
 RICHTUNGEN:RICHTUNGEN,GRENZE:GRENZE,TAGE:TAGE,FEST:FEST,ZUEGE:ZUEGE,GESUND:GESUND,WUND:WUND,PAUSE:PAUSE,GRUPPE_BODEN:GRUPPE_BODEN,MEHR:MEHR,SUPER_AB:SUPER_AB,TALENT_AB:TALENT_AB,HAELT:HAELT,BLATT0:BLATT0,BUCH_MAX:BUCH_MAX,_schoen:schoen,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(NODE)module.exports=P;else root.AT3SAISON=P;
})(typeof self!=='undefined'?self:this);
