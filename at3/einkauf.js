// WAS DIE DATEI TUT: Einkauf des Parks auf den Märkten der nächsten Orte (AT3 Schritt N12b1, Neuausrichtung 3.3 „Waren“, E26 kein eigenes Dorf).
// LB3 (LUDUSBAU_FAHRPLAN.md): Für den Ludus gibt es keinen Einkauf. Das Lagerhaus des Ludus (lagerhaus.js, Spielstand z.lag) füllen nur Überfälle; diese Datei
// beliefert ausschließlich die Lager eines (alten) Parks (z.war) und fasst z.lag nie an. Der Park-Bau selbst wird mit LB4 stillgelegt.
// Der Verwalter des Parks schaut einmal je Spieltag in die Lager: Was unter die Hälfte des Sollbestands fällt (Bretter, Stein, Wasser, Mahlzeiten; Stämme und
// Fleisch kommen nur aus den Ketten), kauft er bis zum Soll im nächsten Ort (gladiatoren.js orteUm, Umkreis 6 Erdzellen) und bezahlt aus der Parkkasse (bau.js
// gold, Rücklage bleibt). Eine Karawane bringt die Ware über die Straße: Fahrzeit aus der Luftlinie mal Umweg und Karawanentempo wie reisen.js, bei der Ankunft
// wird sie in die fertigen Lager gebucht (waren.js erzeugen), was nicht passt, als Stapel neben das erste Lager (die Träger räumen ihn ein). Gekauftes zählt
// waren.js als erzeugt (Summe aller Ware + verbraucht − erzeugt = Startvorrat bleibt wahr), der eigene Zähler gek sagt, wie viel davon gekauft war.
// N12b2a Marktpreis und Marktvorrat: Der Verwalter bittet (Meldung frage) den Hauptkern um Preise und Vorrat der nächsten Orte, der Hauptkern fragt den Marktkern
// (marktkern.js einkauf) und schickt den Befehl einkaufMarkt {tag, l} zurück. Mit Preisen kauft der Verwalter im günstigsten Ort nach Preis und Fracht (unter
// den Orten, die mindestens die Hälfte der besten Menge liefern können), höchstens die Hälfte des Vorrats der Warengruppe; jeder Kauf steht in der Meldung kauf,
// der Hauptkern gibt ihn an den Marktkern weiter (ekKauf senkt den Vorrat) und quittiert ({quit}). Ohne Preise (kein Marktkern, ?n15a=0, ?n12b2=0) wie N12b1:
// nächster Ort, Grundpreis. Alle Zahlen sind Vorschläge (Regel 11).
// N12b2b Karawane als echte Reise: Gibt es Reisen (reisen.js, N13a) mit Ortsnetz, legt der Verwalter zu jedem Kauf eine Karawanenreise an (Art 3, Merkmal EK_BIT
// in info) vom Ort des Kaufs zum Ort, der dem Park am nächsten liegt, und von dort die letzte Meile bis zum Park (Weltstraße am Marktstand, reisen.js geben/lage
// über letzteMeile/ziel). Sie erscheint im „Traffic“ (verkehr.js). Die Ankunft der Fahrt ist dann die Ankunft der Reise (f.an folgt g.an); fällt die Reise aus
// (keine Route, Reisen neu gestartet), bleibt die geschätzte Fahrzeit. Ohne Reisen wie N12b2a. Notausschalter ?n12b2b=0.
// N12b2c Bedarf des Bauherrn: Läuft ein Komplettbau (komplettbau.js, N12e2a), meldet der Bauherr einmal je Spieltag das noch fehlende Material seiner Baustellen
// (komplettbau.js bauherr: Bretter, Stein). Der Verwalter rechnet dann mit Soll = Grundvorrat (SOLL, bleibt für eigene Bauten) + Bedarf und kauft, sobald der
// Bestand unter Bedarf + halbem Grundvorrat fällt, bis zum vollen Soll (Ladung, Lagerplatz und Kasse begrenzen wie bisher). Der Bedarf steht nicht im Spielstand
// (aus der Welt gerechnet). Notausschalter ?n12b2c=0 (feste Zahlen wie N12b2b).
// Einschalten: Befehl „einkauf {an:1}“ (über waren.js, das Spiel schickt ihn nach „wirtschaft“). Zustand z.ek im Spielstand und Fingerabdruck.
// Kerne: nur Weltkern (Regel 13). Kosten: je Tick ein Blick auf höchstens MAX_F Fahrten, je Spieltag einmal die Lager durchzählen und einmal (gemerkt) die Orte
// im Umkreis suchen; nichts hängt von der Weltgröße ab (Regel 14). Notausschalter ?n12b=0 (Befehl tut nichts, kein Einkauf).
// Wiederverwendet: Lager, Bestände, erzeugen und Stapel aus G7 (waren.js), Ortsliste mit Namen aus G9c1 (gladiatoren.js orteUm), Karawanentempo aus N13a.
(function(root){
'use strict';
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}   // N12b2b: Reisen (im Weltkern nur, wenn reisen.js schon geladen ist)
function KBH(z){return z&&z.kb?(root.AT3KOMPLETT||(typeof module!=='undefined'&&module.exports?require('./komplettbau.js'):null)):null}   // N12b2c: Bauherr (nur mit Komplettbau)
// N12k4c1: Badwaren (Wasser, Feuerholz, Seife, Olivenöl, Parfum) für Arena Baths und Oil & Massage: eigener kleiner Vorrat in bad-betrieb.js, der Verwalter kauft dort nach
function badB(z){var B=z&&z.kb&&z.kb.bauten;if(!B||!B.some(function(b){return b.fertig&&(b.id==='arena-bath'||b.id==='massage')}))return null;if(root.AT3BADBETRIEB)return root.AT3BADBETRIEB;
 if(typeof module!=='undefined'&&module.exports)return require('./bad-betrieb.js');if(typeof root.importScripts==='function'){try{root.importScripts('bad-betrieb.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3BADBETRIEB||null}
// B9: Futter der gefangenen Tiere (tierfutter.js), nur geladen, wenn der Park Tiere hat
function TFU(z){var T=root.AT3TIERFUTTER;if(T)return T.hatTiere(z)?T:null;if(/[?&]b9=0/.test(root.location&&root.location.search||''))return null;
 if(!(z&&(z.dwi&&z.dwi.zw&&z.dwi.zw.length||z.gla&&z.gla.zg||z.tsc&&z.tsc.tiere&&z.tsc.tiere.length)))return null;
 if(typeof module!=='undefined'&&module.exports)T=require('./tierfutter.js');else if(typeof root.importScripts==='function'){try{root.importScripts('tierfutter.js'+(root.location&&root.location.search||''))}catch(x){}T=root.AT3TIERFUTTER}
 return T&&T.hatTiere(z)?T:null}
function PBB(){return root.AT3PARKBETRIEB||(typeof module!=='undefined'&&module.exports?require('./parkbetrieb.js'):null)}   // B8: Ware der Buden (budenbetrieb.js über parkbetrieb.js)
function BUD(){return /[?&]b8=0/.test(root.location&&root.location.search||'')?null:root.AT3BUDEN||(typeof module!=='undefined'&&module.exports?require('./budenbetrieb.js'):null)}
// B10: Überschuss verkaufen und Handelsvertrag (handelskontor.js), Notausschalter ?b10=0
function HK(){if(/[?&]b10=0/.test(root.location&&root.location.search||''))return null;if(root.AT3KONTOR)return root.AT3KONTOR;if(typeof module!=='undefined'&&module.exports)return require('./handelskontor.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('handelskontor.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3KONTOR||null}
function kaufMelden(z,zelle,w,m){var e=z.ek;e.kq.push([e.knr++,zelle,MARKT[w],m]);if(e.kq.length>MAX_KQ)e.kq.shift()}      // B10: Menge negativ = Ware kommt auf den Markt
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
var TAG=12000, STAND=3, NW=6, M31=2147483647, WX=614400;
// Vorschläge (Regel 11)
var SOLL=[100,100,50,30,0,0];        // Sollbestand je Ware wie ketten.js SOLL, dazu Stein 100 (wird im Park nicht erzeugt); Stämme und Fleisch nie gekauft
var SCHWELLE=50;                     // % des Solls: darunter kauft der Verwalter bis zum Soll nach
var RUNDEN=10;                       // Menge auf volle 10 aufrunden
var KARAWANE=240;                    // Ladung einer Karawane (wie handel.json Karawane)
var PREIS=[1,1,1,1,1,1];             // Gold je Einheit (Grundpreis aus waren.json, bis N12b2 der Marktpreis des Orts kommt)
var FRACHT=10240;                    // Fracht: 1 Gold je 10 Einheiten und Erdzelle (1.024 Felder) Weg, mindestens 1
var RUECKLAGE=200;                   // so viel Gold lässt der Verwalter immer in der Kasse (zum Bauen)
var UMKREIS=6, ORTE=3;               // Orte im Umkreis von 6 Erdzellen, die 3 nächsten
var UMWEG=13, TEMPO=30, LADEN=600;   // Straße 1,3 × Luftlinie; Karawane wie reisen.js TEMPO[3] (Ticks = Felder × 10 / 30); Laden und Bezahlen 600 Ticks (1,2 Stunden)
var MAX_F=8, MAX_LOG=6;
var MARKT=['planks','fieldstone','water','meal','logs','meat'];   // N12b2a: Marktware je Parkware (waren.json „spiel“)
var PR_ALT=3, ANTEIL=50, MAX_KQ=32, PR_N=1+4*NW;                 // Preise gelten 3 Spieltage; höchstens 50 % des Gruppenvorrats; Einträge je Ort in einkaufMarkt
var EK_BIT=128, AUS3=!!(root.location&&/[?&]n12b2b=0/.test(root.location.search||''));   // N12b2b: Merkmal der Einkaufskarawane in reisen.js info
var AUS4=!!(root.location&&/[?&]n12b2c=0/.test(root.location.search||''));   // N12b2c
var AUS2=!!(root.location&&/[?&]n12b2=0/.test(root.location.search||''));
var AUS=!!(root.location&&/[?&]n12b=0/.test(root.location.search||''));
function nul(){return[0,0,0,0,0,0]}
function neu(){return{tag:-1,nr:1,f:[],gek:nul(),gold:0,n:0,hin:'',log:[],zaehler:0,orte:null,pr:{},kq:[],knr:1,quit:0}}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function fahrzeit(d){return LADEN+Math.max(1,Math.ceil(d*UMWEG/10*10/TEMPO))}
function fracht(m,d){return Math.max(1,Math.ceil(m*d/FRACHT))}
function orte(z){var e=z.ek;if(!e.orte){var G=GLA();e.orte=G&&G.orteUm?G.orteUm(z,z.war.sx,z.war.sy,UMKREIS,ORTE):[]}return e.orte}   // [zelle, art, x, y, name]
function ortVon(z,zelle){var L=orte(z);for(var i=0;i<L.length;i++)if(L[i][0]===zelle)return L[i];return null}
function lagerListe(z){var W=WAR(),L=[];z.war.inv.forEach(function(i){if(i.t===1&&W.lagerOk(z,i))L.push(i)});L.sort(function(a,b){return a.id-b.id});return L}
function freiIn(z,i){var W=WAR(),s=0,w,k=W.LAGER_KAP*((z.bau.raeume.get(i.id)||{felder:0}).felder);for(w=0;w<NW;w++)s+=i.p[w]+i.e[w];return k>s?k-s:0}
// Bestand, mit dem der Verwalter rechnet: verfügbar in Lagern und Stapeln, dazu, was Karren und Träger tragen und was die Karawanen bringen.
function bestand(z){var B=nul(),w;z.war.inv.forEach(function(i){if(i.t===1||i.t===4){for(w=0;w<NW;w++)B[w]+=i.p[w]-i.r[w]}else if(i.t===2||i.t===5){for(w=0;w<NW;w++)B[w]+=i.p[w]}});
 z.ek.f.forEach(function(f){for(w=0;w<NW;w++)B[w]+=f.m[w]});return B}
// N12b2c: Bedarf des Bauherrn (NW-Liste oder null) und Soll je Ware
function bauBedarf(z){var K=KBH(z);if(AUS4||!K||!K.bauherr)return null;var r=K.bauherr(z);return r&&r.some(function(v){return v>0})?r:null}
function sollVon(H){return SOLL.map(function(s,w){return s+(H?H[w]:0)})}
function hinweis(e,h){if(e.hin!==h){e.hin=h;e.zaehler++}}
// N12b2a: Orte mit frischen Preisen (nach Abstand) und der Kauf in einem Ort: so viel, wie Platz, Ladung, Kasse und (mit Preisen) der halbe Gruppenvorrat
// hergeben; zuerst die knappste Ware (kleinster Anteil am Soll). Preis je Einheit = Grundpreis × Marktfaktor, ohne Preise PREIS. Gold ganz (aufgerundet).
function frisch(z){var e=z.ek,L=[];if(AUS2)return L;orte(z).forEach(function(o){var p=e.pr[o[0]];if(p&&p.tag>=e.tag-PR_ALT)L.push({o:o,pr:p})});return L}
function kaufPlan(B,M,cap,kasse,d,pr,S,fr){S=S||SOLL;fr=fr||fracht;var R=[],w;for(w=0;w<NW;w++)if(M[w])R.push(w);R.sort(function(a,c){return B[a]*S[c]-B[c]*S[a]||a-c});
 var K=nul(),n=0,preis=0,leer=false,used={},pg=0;
 for(var q=0;q<R.length;q++){w=R[q];var m=Math.min(M[w],cap-n),u=PREIS[w];
  if(pr){if(pr.g[w]<0||!(pr.b[w]>0)){leer=true;continue}u=pr.b[w]*pr.p[w];var g=pr.g[w],rest=Math.floor(pr.v[w]*ANTEIL/100)-(used[g]||0),mv=Math.floor(Math.max(0,rest)/RUNDEN)*RUNDEN;if(mv<m){m=mv;leer=true}}
  while(m>0&&Math.ceil(preis+m*u)+fr(n+m,d)>kasse)m-=RUNDEN;
  if(m<=0)continue;K[w]=m;n+=m;preis+=m*u;pg+=m*(pr?pr.p[w]:1);if(pr)used[pr.g[w]]=(used[pr.g[w]]||0)+m}
 return{K:K,n:n,d:d,pr:pr,leer:leer,kosten:n?Math.ceil(preis)+fr(n,d):0,pf:n?Math.round(pg*100/n):100}}
// Einmal je Spieltag: Bedarf, Ort, Preis, Gold, Karawane.
function planen(z){var e=z.ek,b=z.bau,L=lagerListe(z),w;
 if(!L.length)return hinweis(e,'no_store');
 if(e.f.length>=MAX_F)return hinweis(e,'busy');
 var B=bestand(z),M=nul(),sum=0,H=bauBedarf(z),S=sollVon(H);e.bh=H;      // N12b2c: Soll = Grundvorrat + Bedarf des Bauherrn
 var TF=TFU(z),FS=TF?TF.soll(z):0,FW=TF?TF.FLEISCH:-1;if(FS)S[FW]+=FS;      // B9: Futter-Soll für Fleisch, Kauf unter der Hälfte
 for(w=0;w<NW;w++)if(S[w]&&B[w]*100<(S[w]-SOLL[w]-(w===FW?FS:0))*100+(SOLL[w]+(w===FW?FS:0))*SCHWELLE){M[w]=Math.ceil((S[w]-B[w])/RUNDEN)*RUNDEN;sum+=M[w]}
 if(!sum)return hinweis(e,'stocked');
 var frei=0;for(var j=0;j<L.length;j++)frei+=freiIn(z,L[j]);
 var cap=Math.min(KARAWANE,frei);if(cap<RUNDEN)return hinweis(e,'no_room');
 var O=orte(z);if(!O.length)return hinweis(e,'no_town');
 var kasse=b.gold-RUECKLAGE,P=frisch(z),best=null,leer=false;
 if(!P.length){var o0=O[0];best=kaufPlan(B,M,cap,kasse,weit(z.war.sx,z.war.sy,o0[2],o0[3]),null,S);best.o=o0}
 else{var C=P.map(function(x){var h=HK(),c=kaufPlan(B,M,cap,kasse,weit(z.war.sx,z.war.sy,x.o[2],x.o[3]),h?h.preise(z,x.o[0],x.pr):x.pr,S,h?function(n,d){return h.fracht(z,x.o[0],fracht(n,d))}:null);c.o=x.o;c.pr=x.pr;if(c.leer)leer=true;return c}),bn=0;
  C.forEach(function(c){if(c.n>bn)bn=c.n});
  C.forEach(function(c){if(!c.n||c.n*2<bn)return;if(!best||c.kosten*best.n<best.kosten*c.n)best=c})}   // gleich teuer: der nähere (Liste nach Abstand)
 if(!best||!best.n)return hinweis(e,leer&&kasse>=RUNDEN*2?'sold_out':'no_gold');
 var o=best.o,K=best.K,n=best.n,d=best.d,kosten=best.kosten,pr=best.pr;
 if(pr){for(w=0;w<NW;w++)if(K[w]){if(pr.g[w]>=0)for(var u=0;u<NW;u++)if(pr.g[u]===pr.g[w])pr.v[u]=Math.max(0,pr.v[u]-K[w]);   // eigener Spiegel bis zur nächsten Antwort
   e.kq.push([e.knr++,o[0],MARKT[w],K[w]]);if(e.kq.length>MAX_KQ)e.kq.shift()}}

 b.gold-=kosten;b.zaehler++;e.gold+=kosten;
 var f={nr:e.nr++,o:o[0],ab:z.tick,an:z.tick+fahrzeit(d),m:K,k:kosten,pf:best.pf,ri:-1,rk:0,ep:0};e.f.push(f);reiseNeu(z,f);
 hinweis(e,'ordered');e.zaehler++}
// N12b2b: Knoten des Ortsnetzes zur Erdzelle eines Orts (einmal je Ort gesucht und gemerkt, nicht im Spielstand)
function knoten(z,zelle){var e=z.ek,A=z.wg&&z.wg.ans;if(!A||!A.kopf||!A.orte)return -1;if(!e.kn)e.kn={};if(e.kn[zelle]!==undefined)return e.kn[zelle];
 var n=A.kopf[0],k=-1;for(var i=0;i<n;i++)if((A.orte[i]&0xFFFFFF)===zelle){k=i;break}return e.kn[zelle]=k}
// Reise zur Fahrt anlegen: vom Ort des Kaufs zum parknächsten Ort, Abfahrt nach dem Laden; ohne Reisen, Netz oder Knoten bleibt die Fahrt geschätzt
function reiseNeu(z,f){var S=RS(),O=orte(z);if(AUS3||!S||!z.rei||!O.length||!S.netzWeltkern(z))return;var a=knoten(z,f.o),b=knoten(z,O[0][0]);if(a<0||b<0)return;
 var i=S.anlegen(z,a,b,3,z.tick+LADEN,0,false,EK_BIT);if(i<0)return;f.ri=i;f.rk=z.rei.kenn[i];f.ep=z.rei.ep}
function lebt(z,f){var g=z.rei;return f.ri>=0&&!!g&&g.ep===f.ep&&f.ri<g.hoch&&g.kenn[f.ri]===f.rk&&!!(g.info[f.ri]&EK_BIT)}
// Je Tick: Ankunft der Fahrt aus der Reise (sobald sie ihre Route hat); ist die Reise vorbei oder ausgefallen, gilt die zuletzt bekannte Ankunft
function folgen(z,f){if(f.ri<0)return false;if(lebt(z,f)){var g=z.rei;if(((g.info[f.ri]>>2)&3)>=2)f.an=g.an[f.ri];return true}f.ri=-1;f.rk=0;f.ep=0;return false}
// Letzte Meile vom parknächsten Ort bis zum Park in Ticks (wie fahrzeit ohne Laden) und Zielpunkt (Marktstand an der Weltstraße), für reisen.js
function ziel(z){return z&&z.war?[z.war.sx,z.war.sy]:null}
function letzteMeile(z,x,y){var p=ziel(z);if(!p)return 1;return Math.max(1,Math.ceil(weit(x,y,p[0],p[1])*UMWEG/TEMPO))}
// Plätze der lebenden Einkaufsreisen (für verkehr.js)
function reisen(z){var e=z&&z.ek,L=[];if(!e)return L;e.f.forEach(function(f){if(f.ri>=0&&lebt(z,f))L.push(f.ri)});return L}
// Ankunft: in die Lager buchen, Rest als Stapel neben das erste Lager.
function abladen(z,f){var e=z.ek,W=WAR(),L=lagerListe(z),w,j,sum=0;
 for(w=0;w<NW;w++){var m=f.m[w];if(!m)continue;sum+=m;e.gek[w]+=m;
  for(j=0;j<L.length&&m>0;j++){var fr=freiIn(z,L[j]),t=Math.min(fr,m);if(t>0){W.erzeugen(z,L[j],w,t);m-=t}}
  if(m>0){var x=L.length?L[0].x:z.war.sx,y=L.length?L[0].y:z.war.sy;W.stapelNeu(z,x,y,w,m)}}
 e.n++;e.log.push([z.tick,f.o,sum]);if(e.log.length>MAX_LOG)e.log.shift();hinweis(e,'arrived');e.zaehler++}
function schritt(z){var e=z.ek;if(!e||AUS||!z.war||!z.bau)return;
 if(e.hk&&HK())HK().ankommen(z);      // B10: verkaufter Überschuss kommt am Markt an
 for(var i=e.f.length-1;i>=0;i--)if(!folgen(z,e.f[i])&&e.f[i].an<=z.tick){var f=e.f[i];e.f.splice(i,1);abladen(z,f)}
 var d=Math.floor(z.tick/TAG);if(d!==e.tag){e.tag=d;var TF=TFU(z);if(TF)TF.fressen(z,e);else if(e.tf){e.tf.b=0;e.tf.g=0;e.tf.hu=0}      // B9: Tiere fressen vor dem Einkauf
 planen(z);if(HK()&&!HK().aus())HK().verkaufen(z,bauBedarf(z),TF?TF.soll(z):0,lagerListe(z),frisch(z));      // B10
 var BB=badB(z);if(BB){var bk=BB.einkauf(z);if(bk>0){e.gold+=bk;e.zaehler++}}      // N12k4c1: Badwaren
 if(z.pbt&&z.kb&&PBB()&&PBB().budenTag){var wk=PBB().budenTag(z);if(wk>0){e.gold+=wk;e.zaehler++}}}}      // B8: Ware der Buden
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v){return typeof v==='number'&&isFinite(v)&&v>=-1&&v<=1e9}
var ARTEN={einkauf:function(w){return !!w&&(w.vk!=null||w.vt!=null?!!HK()&&HK().ok(w):G(w.an,0,1))},      // B10: vk, vt
 einkaufMarkt:function(w){if(!w)return false;if(w.bu)return !!BUD()&&BUD().ok(w);      /* B8 */if(w.quit!=null)return G(w.quit,0,M31);return G(w.tag,0,M31)&&Array.isArray(w.l)&&w.l.length%PR_N===0&&w.l.length<=PR_N*ORTE&&w.l.every(Z)}};
function befehl(z,w,art){if(AUS||!z.war)return;
 if(art==='einkaufMarkt'&&w.bu){if(BUD())BUD().befehl(z,w);return}      // B8
 if(art==='einkaufMarkt'){var e=z.ek;if(!e||AUS2)return;if(w.quit!=null){e.quit=Math.max(e.quit,w.quit);while(e.kq.length&&e.kq[0][0]<=e.quit)e.kq.shift();return}
  var L=w.l;for(var i=0;i+PR_N<=L.length;i+=PR_N){var zl=L[i],o=ortVon(z,zl);if(!o)continue;var x={tag:w.tag,b:[],p:[],v:[],g:[]};
   for(var j=0;j<NW;j++){x.b.push(L[i+1+j]);x.p.push(L[i+1+NW+j]);x.v.push(L[i+1+2*NW+j]);x.g.push(L[i+1+3*NW+j])}e.pr[zl]=x}return}
 if(w.vk!=null||w.vt!=null){if(z.ek&&HK())HK().befehl(z,w,orte(z));return}      // B10
 if(w.an){if(!z.ek)z.ek=neu()}else z.ek=null}
function abdruck(e,f){var w;f(e.tag);f(e.nr);f(e.gold);f(e.n);f(e.zaehler);for(w=0;w<NW;w++)f(e.gek[w]);if(e.tf)f(-909),f(e.tf.fr),f(e.tf.fe),f(e.tf.hu),f(e.tf.b),f(e.tf.g);if(e.hk&&HK())HK().abdruck(e.hk,f);f(e.f.length);
 e.f.forEach(function(x){f(x.nr);f(x.o);f(x.ab);f(x.an);f(x.k);for(w=0;w<NW;w++)f(x.m[w]);if(x.ri>=0){f(x.ri);f(x.rk);f(x.ep)}});f(e.log.length);e.log.forEach(function(l){f(l[0]);f(l[1]);f(l[2])})}
function stand(e){return{format:STAND,tag:e.tag,nr:e.nr,gold:e.gold,n:e.n,hin:e.hin,zaehler:e.zaehler,gek:e.gek.slice(),log:e.log.map(function(l){return l.slice()}),
 f:e.f.map(function(x){return[x.nr,x.o,x.ab,x.an,x.k].concat(x.m,[x.pf,x.ri,x.rk,x.ep])}),
 pr:Object.keys(e.pr).map(function(k){var p=e.pr[k];return[+k,p.tag].concat(p.b,p.p,p.v,p.g)}),hk:e.hk&&HK()?HK().stand(e.hk):undefined,tf:e.tf?[e.tf.fr,e.tf.fe,e.tf.hu,e.tf.b,e.tf.g]:undefined}}      // B9: Futter
var HIN={'':1,no_store:1,busy:1,stocked:1,no_room:1,no_town:1,no_gold:1,ordered:1,arrived:1,sold_out:1};      // B10: sold_out fehlte, ein Stand mit leergekauften Märkten verlor beim Laden den Verwalter
function ausStand(d){if(!d||(d.format!==STAND&&d.format!==2&&d.format!==1)||!G(d.tag,-1,M31)||!G(d.nr,1,M31)||!G(d.gold,0,M31)||!G(d.n,0,M31)||!G(d.zaehler,0,4294967295)||!HIN[d.hin]||
  !Array.isArray(d.gek)||d.gek.length!==NW||!Array.isArray(d.f)||d.f.length>MAX_F||!Array.isArray(d.log)||d.log.length>MAX_LOG)return null;
 var e=neu(),i,w;e.tag=d.tag;e.nr=d.nr;e.gold=d.gold;e.n=d.n;e.hin=d.hin;e.zaehler=d.zaehler;
 for(w=0;w<NW;w++){if(!G(d.gek[w],0,M31))return null;e.gek[w]=d.gek[w]}
 var LF=d.format===1?5+NW:d.format===2?6+NW:9+NW;for(i=0;i<d.f.length;i++){var a=d.f[i];if(!Array.isArray(a)||a.length!==LF||!G(a[0],1,M31)||!G(a[1],0,M31)||!G(a[2],0,M31)||!G(a[3],0,M31)||!G(a[4],0,M31))return null;
  var m=a.slice(5,5+NW),pf=d.format===1?100:a[5+NW];for(w=0;w<NW;w++)if(!G(m[w],0,KARAWANE))return null;if(!G(pf,0,M31))return null;
  var ri=-1,rk=0,ep=0;if(d.format===STAND){ri=a[6+NW];rk=a[7+NW];ep=a[8+NW];if(!G(ri,-1,M31)||!G(rk,0,M31)||!G(ep,0,M31))return null}   // N12b2b: Platz, Kennung, Runde der Reise
  e.f.push({nr:a[0],o:a[1],ab:a[2],an:a[3],k:a[4],m:m,pf:pf,ri:ri,rk:rk,ep:ep})}
 for(i=0;i<d.log.length;i++){var l=d.log[i];if(!Array.isArray(l)||l.length!==3||!G(l[0],0,M31)||!G(l[1],0,M31)||!G(l[2],0,M31))return null;e.log.push(l.slice())}
 if(d.pr!=null){if(!Array.isArray(d.pr)||d.pr.length>ORTE*4)return null;for(i=0;i<d.pr.length;i++){var r_=d.pr[i];if(!Array.isArray(r_)||r_.length!==2+4*NW||!G(r_[0],0,M31)||!G(r_[1],-M31,M31)||!r_.slice(2).every(Z))return null;
  e.pr[r_[0]]={tag:r_[1],b:r_.slice(2,2+NW),p:r_.slice(2+NW,2+2*NW),v:r_.slice(2+2*NW,2+3*NW),g:r_.slice(2+3*NW)}}}
 if(d.tf!=null){var tf=d.tf;if(!Array.isArray(tf)||tf.length!==5||!tf.every(function(v){return G(v,0,M31)}))return null;e.tf={fr:tf[0],fe:tf[1],hu:tf[2],b:tf[3],g:tf[4]}}      // B9
 if(d.hk!=null&&HK()){var hk=HK().ausStand(d.hk);if(!hk)return null;e.hk=hk}      // B10
 return e}
// Nachricht an den Hauptkern (mit der Warenmeldung): Hinweis, Fahrten mit Ortsname und Restzeit, letzte Ankünfte, Summen.
function meld(z){var e=z.ek;if(!e)return null;function nm(o){var r=ortVon(z,o);return r?r[4]:''}
 return{an:1,tick:z.tick,hin:e.hin,gold:e.gold,n:e.n,gek:e.gek.slice(),ort:orte(z).length?orte(z)[0][4]:'',
  f:e.f.map(function(x){return{name:nm(x.o),an:x.an,rest:Math.max(0,x.an-z.tick),k:x.k,m:x.m.slice(),pf:x.pf,reise:x.ri>=0}}),
  tag:e.tag,waren:MARKT,frage:AUS2?[]:orte(z).filter(function(o){var p=e.pr[o[0]];return !p||p.tag<e.tag}).map(function(o){return o[0]}),
  bau:e.bh===undefined?(e.bh=bauBedarf(z)):e.bh,      // N12b2c: Bedarf des Bauherrn (beim Laden einmal gerechnet)
  kauf:e.kq.map(function(q){return q.slice()}),markt:markt(z),tf:TFU(z)?TFU(z).meld(z,e):null,bu:z.pbt&&z.pbt.bu&&BUD()?BUD().meld(z):null,hk:HK()?HK().meld(z,orte(z)):null,      // B9: Futter der Tiere
  log:e.log.map(function(l){return{tick:l[0],name:nm(l[1]),m:l[2]}})}}
// Kurzbericht für die Anzeige: Zahl der Orte mit frischen Preisen, günstigster (Mittel der Faktoren der gebrauchten Waren Bretter, Stein, Wasser, Mahlzeiten)
function markt(z){var P=frisch(z);if(!P.length)return null;var b=null,bp=0;P.forEach(function(x){var s=0,c=0;for(var w=0;w<4;w++)if(x.pr.g[w]>=0){s+=x.pr.p[w];c++}
  var p=c?s/c:1;if(!b||p<bp){b=x;bp=p}});return{n:P.length,name:b.o[4],p:Math.round(bp*100)/100}}
var EK={weit:weit,kaufMelden:kaufMelden,MARKT:MARKT,PR_ALT:PR_ALT,ANTEIL:ANTEIL,PR_N:PR_N,TAG:TAG,SOLL:SOLL,SCHWELLE:SCHWELLE,KARAWANE:KARAWANE,PREIS:PREIS,FRACHT:FRACHT,RUECKLAGE:RUECKLAGE,UMKREIS:UMKREIS,ORTE:ORTE,UMWEG:UMWEG,TEMPO:TEMPO,LADEN:LADEN,
 MAX_F:MAX_F,EK_BIT:EK_BIT,bauBedarf:bauBedarf,sollVon:sollVon,aus4:function(a){AUS4=!!a},ziel:ziel,letzteMeile:letzteMeile,reisen:reisen,ARTEN:ARTEN,neu:neu,befehl:befehl,schritt:schritt,planen:planen,abdruck:abdruck,stand:stand,ausStand:ausStand,meld:meld,fahrzeit:fahrzeit,fracht:fracht,
 get AUS(){return AUS},aus:function(a){AUS=!!a}};
if(typeof module!=='undefined'&&module.exports)module.exports=EK;else root.AT3EINKAUF=EK;
})(typeof self!=='undefined'?self:this);
