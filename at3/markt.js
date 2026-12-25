// WAS DIE DATEI TUT: Markt und Preis je Ort von Arena Theory 3.0 (Schritt N15a, AT3_NEUAUSRICHTUNG.md 9a.1). Jeder Ort hat je Warengruppe (12 Gruppen der
// Ortsbilanz aus waren.json) einen Vorrat, ein Angebot, eine Nachfrage und einen Preis. Angebot = Ernte des Umlands (landwirtschaft.js, 4.3a) + Waren der
// Leitgebäude (rezepte.json); Nachfrage = Nahrungskorb und Eingänge der Leitgebäude (landwirtschaft.js) + übrige Eingänge der Leitgebäude + Verbrauch der
// Stände (stufen.json, Grund- und Zusatzwaren je Kopf). Was im Biom nicht wächst, bleibt als Fehlmenge übrig: die Nachfrage, die Händler decken müssen (N15b).
// Tagesrechnung je Gruppe: Vorrat + Angebot − Verbrauch, Verderb über dem Sollvorrat, Lager höchstens kapTage; Zielpreis aus der Deckung
// (Vorrat + Angebot × sollTage) / (2 × Bedarf × sollTage) hoch −elast, begrenzt pMin … pMax; Preisdämpfung: je Tag nur daempf des Wegs, höchstens maxSchritt.
// Preis ist ein Faktor auf den Grundpreis (waren.json preis); im Gleichgewicht 1. Zahlen aus daten/markt.json, alle Vorschläge (Regel 11).
// Ströme je Ort einmal aus der Grundbilanz (orte.js bilanz), zur Spielzeit mit den Einwohnern aus ortswachstum.js skaliert (Faktor je Epoche).
// Reine Rechnung ohne Bildschirm: läuft im Marktkern (marktkern.js, eigener Hintergrundkern oder eingebettet im Bildkern) und in Node (tests/at3-n15a.cjs).
// Kosten: fluss() rund 40 µs je Ort (einmal), ein Spieltag je Ort 12 Gruppen ≈ 0,1 µs; Speicher je Ort rund 0,4 KB. Ohne Eingriffe ist der Markt eine reine
// Folge aus Seed und Spieltag (gleich auf jedem Gerät, nach dem Laden wird aufgeholt); Spielstand erst mit N15b, wenn Händler und Eingriffe ihn ändern.
(function(root){
'use strict';
var NAH=['crops','animals'];
var AUS_B3=!!(root.location&&/[?&]b3=0/.test(root.location.search||''));   // B3: Notausschalter Handwerk der Orte
var AUS_B6=!!(root.location&&/[?&]b6=0/.test(root.location.search||''));   // B6: Notausschalter Schmieden der Orte (und Ausrüstung im Park)
var AUS_B7=!!(root.location&&/[?&]b7=0/.test(root.location.search||''));   // B7: Notausschalter Getränke, Hausrat und Luxus der Orte
var AUS_E1=!!(root.location&&/[?&]n15e1=0/.test(root.location.search||''));   // N15e1a: Notausschalter Vice-Nachfrage und Drogenanbau   // deckt der Nahrungskorb (landwirtschaft.js), nicht noch einmal je Stand

// Daten: MJ = markt.json, waren, LWD = landwirtschaft.js daten(), rez = rezepte.json, stufen = stufen.json
function daten(MJ,waren,LWD,rez,stufen){
 var GR=[],gi={},wg={},W={},i;
 (waren.gruppen||[]).forEach(function(g){var b=g.bilanz||g.id;if(gi[b]==null){gi[b]=GR.length;GR.push({id:b,name:g.name,de:g.de,basis:0,n:0,halt:0})}
  if(g.id===b){GR[gi[b]].name=g.name;GR[gi[b]].de=g.de}});
 var gb={};(waren.gruppen||[]).forEach(function(g){gb[g.id]=g.bilanz||g.id});
 (waren.waren||[]).forEach(function(w){var b=gb[w.gruppe];if(b==null||gi[b]==null)return;var x=GR[gi[b]];wg[w.id]=gi[b];W[w.id]=w;x.basis+=w.preis||1;x.halt+=w.haltbar||365;x.n++});
 GR.forEach(function(x){x.basis=x.n?x.basis/x.n:1;x.halt=x.n?x.halt/x.n:365;x.rate=Math.min(1,(MJ.verderbJeHaltbar||0)/x.halt)});
 var tag=rez.tag_sek||600,rezGeb={};(rez.rezepte||[]).forEach(function(r){(rezGeb[r.geb]||(rezGeb[r.geb]=[])).push(r)});
 // N15e1a: Drogenwaren (waren.json droge.kultur → Feldart aus landwirtschaft.json mit Biomen) und Vice-Waren, auf die sich die Nachfrage der Stände verteilt
 var DR=[],VW=[];if(!AUS_E1){(waren.waren||[]).forEach(function(w){if(!w.droge||wg[w.id]==null)return;var K=null;(LWD&&LWD.K||[]).forEach(function(x){if(x.id===w.droge.kultur)K=x});
   if(K)DR.push({w:w.id,biome:K.biome||[],selten:!!(K.k&&K.k.selten)})});
  (MJ.viceWaren||[]).forEach(function(id){if(wg[id]!=null)VW.push(id)})}
 return{MJ:MJ,GR:GR,NG:GR.length,gi:gi,wg:wg,W:W,LWD:LWD,tag:tag,rezGeb:rezGeb,stufen:(stufen&&stufen.stufen)||[],DR:DR,VW:VW}}
// N15e1a: fester Zufall 0…1 aus der Ortszelle (gleich auf jedem Gerät und Kern)
function zu01(z,s){var h=Math.imul((z>>>0)^Math.imul(s,0x9e3779b1),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;return((h^(h>>>16))>>>0)/4294967296}

// Hat landwirtschaft.js diesen Eingang schon im Bedarf (wächst irgendwo oder lässt sich bis zur Feldware zurückverfolgen)?
function lwHat(LWD,L){for(var i=0;i<L.length;i++)if(LWD.kw[L[i]])return true;return !!LWD.halb[L[0]]}

// Ströme eines Orts je Spieltag aus der Ortsbilanz b (orte.js bilanz). LW = landwirtschaft.js. Rückgabe {an, be (je Gruppe), waren {id: {an, be}}}
// ohneHw: ohne Handwerk der Orte (B3), für das Ortsbild (ortsbild.js: Marktstände bleiben wie vor B3)
function fluss(MD,LW,b,ohneHw){var an=new Float64Array(MD.NG),be=new Float64Array(MD.NG),WA={};
 function dazu(w,a,n){if(!(n>0))return;var g=MD.wg[w];if(g==null)return;var x=WA[w]||(WA[w]={an:0,be:0});if(a){an[g]+=n;x.an+=n}else{be[g]+=n;x.be+=n}}
 var o=LW.ausBilanz(MD.LWD,b);
 o.zeilen.forEach(function(z){dazu(z.ware,0,z.bedarf);dazu(z.ware,1,z.ernte)});
 (b.leit||[]).forEach(function(l){(MD.rezGeb[l.id]||[]).forEach(function(r){var t=MD.tag/(r.sek||MD.tag)*(l.n||1);
  (r.aus||[]).forEach(function(a){dazu(a.w,1,t*(a.n||1))});
  (r.ein||[]).forEach(function(e){if(e.opt)return;var L=e.oder||[e.w];if(lwHat(MD.LWD,L))return;dazu(L[0],0,t*(e.n||1))})})});
 var MJ=MD.MJ;MD.stufen.forEach(function(s,i){var leute=(b.stufen&&b.stufen[i])||0;if(!leute)return;
  [['grund',MJ.kopfGrund],['zusatz',MJ.kopfZusatz]].forEach(function(q){(s[q[0]]||[]).forEach(function(x){var w=x.w||(x.oder&&x.oder[0]);if(!w||!MD.W[w])return;
   if(NAH.indexOf(MD.W[w].gruppe)>=0)return;dazu(w,0,leute*q[1])})})});
 // N15e1a: Nachfrage der Stände nach Vices (gleich auf die Vice-Waren verteilt) und Drogenanbau abgelegener Orte (eine Droge je Ort, Verarbeitung abstrakt in einem Schritt)
 var VK=MJ.vice&&MJ.vice.kopf;if(VK&&MD.VW&&MD.VW.length){var vt=0;for(var i=0;i<VK.length;i++)vt+=VK[i]*((b.stufen&&b.stufen[i])||0);MD.VW.forEach(function(w){dazu(w,0,vt/MD.VW.length)})}
 var DJ=MJ.drogen,r=b.roh||{};if(DJ&&MD.DR&&MD.DR.length&&(r.g|0)<=DJ.bisG&&r.zonen&&r.zonen.length&&zu01(r.zelle,1)<DJ.anteil){var bi=MD.LWD.zon[r.zonen[0][0]],L=[];
  MD.DR.forEach(function(d){if(d.biome.indexOf(bi)>=0&&(!d.selten||zu01(r.zelle,3)<DJ.selten))L.push(d)});
  if(L.length)dazu(L[Math.floor(zu01(r.zelle,2)*L.length)].w,1,(b.einwohner||0)*DJ.jeKopf)}
 if(!ohneHw){if(!AUS_B3)handwerk(MD,b,o,WA,dazu,MJ.handwerk);if(!AUS_B7)handwerk(MD,b,o,WA,dazu,MJ.luxus);schmieden(MD,b,dazu)}
 return{an:an,be:be,waren:WA,stufe:o.stufe.id,fehlLW:o.fehl}}
// B3: Handwerk der Orte (Neuausrichtung 5.4, markt.json handwerk). Mühle, Bäckerei, Metzgerei, Weberei und Gerberei stehen in jedem Biom, sind darum nie Leitgebäude
// (orte.js daten) und fehlten im Angebot. Sie arbeiten für den Bedarf der Stände an den Waren „fuer“; wie viel sie schaffen, folgt aus der Deckung des Umlands mit
// ihrem Rohstoff (roh = crops oder animals): Anteil = boden + spanne × Deckung, über 1 ist Überschuss für Händler und Park. Ihre Feldwaren stehen schon im
// Nahrungskorb bzw. Überschuss des Umlands und werden nicht noch einmal nachgefragt. Verarbeitung abstrakt in einem Schritt (wie die Drogen, N15e1a).
// B7 (markt.json luxus): dieselbe Rechnung für Brauerei, Kelterei, Met, Ölpresse, Töpferei, Seife, Möbel, Glas, Schreiber, Goldschmied, Parfum, Spiegel und Bildhauer; erst ab Ortsgröße „ab“, ohne
// Rohstoff aus dem Umland mit festem Zufall je Ort (Spezialitäten, darum lohnt der Handel), mehr mit passendem Leitgebäude (Lehmgrube, Goldwäsche, Marmorbruch …).
function handwerk(MD,b,o,WA,dazu,H){if(!H)return;var D={},r=b.roh||{};
 function anteil(x,i){var a=x.roh?H.boden+H.spanne*deckung(x.roh):x.anteil+x.streu*zu01(r.zelle,40+i);return x.plus&&(b.leit||[]).some(function(l){return x.leit.indexOf(l.id)>=0})?a+x.plus:a}
 function deckung(gr){if(D[gr]!=null)return D[gr];var e=0,n=0;o.zeilen.forEach(function(z){var w=MD.W[z.ware];if(!w||w.gruppe!==gr||!(z.bedarf>0))return;n+=z.bedarf;e+=Math.min(z.ernte,z.bedarf)});return D[gr]=n>0?e/n:0}
 var L=[];H.werke.forEach(function(x,i){var n=0;if((x.ab&&(r.g|0)<x.ab)||(x.biome&&x.biome.indexOf(r.zonen&&r.zonen.length?MD.LWD.zon[r.zonen[0][0]]:'')<0)){L.push(0);return}x.fuer.forEach(function(w){if(WA[w])n+=WA[w].be});L.push(n*anteil(x,i))});
 H.werke.forEach(function(x,i){dazu(x.w,1,L[i])})}

// B6: Schmieden der Orte (markt.json schmieden). Schmelze, Schmied, Waffen- und Rüstungsschmied, Bogner und Apotheke stehen in jedem Biom, sind darum wie das Handwerk (B3)
// nie Leitgebäude; die Gruppe „arms“ war in keinem Ort der Welt zu haben. Bedarf je Kopf (Wachen, Jäger, Reisende), Angebot daraus mit boden, Zuschlag für Städte und für Orte
// mit Erzmine: über 1 ist Überschuss für Händler und Park. Erz und Kohle werden nicht zusätzlich nachgefragt (abstrakt in einem Schritt wie B3).
function schmieden(MD,b,dazu){var S=MD.MJ.schmieden,r=b.roh||{};if(AUS_B6||!S)return;var m=(b.leit||[]).some(function(l){return S.minen.indexOf(l.id)>=0});
 S.werke.forEach(function(x){var n=(b.einwohner||0)*x.kopf/x.waren.length,a=n*(x.boden+((r.g|0)>=S.abG?x.stadt:0)+(m?x.erz:0));x.waren.forEach(function(w){dazu(w,0,n);dazu(w,1,a)})})}

// Speicher für n Orte (alles flache Zahlenfelder, nichts je Ort als Objekt)
function neu(MD,n){var G=MD.NG;return{n:n,NG:G,v:new Float64Array(n*G),p:new Float64Array(n*G),fehl:new Float32Array(n*G),an:new Float32Array(n*G),be:new Float32Array(n*G),
 hat:new Uint8Array(n),tag:new Int32Array(n),ep:new Int32Array(n).fill(-1),ruh:new Uint8Array(n),f:new Float64Array(n).fill(1)}}
// Ströme setzen und Markt auf Tag 0 stellen (Vorrat = Soll, Preis 1)
function setze(MD,M,k,fl){var G=M.NG,o=k*G,S=MD.MJ.sollTage;for(var g=0;g<G;g++){M.an[o+g]=fl.an[g];M.be[o+g]=fl.be[g];M.v[o+g]=fl.be[g]*S;M.p[o+g]=1;M.fehl[o+g]=0}
 M.hat[k]=1;M.tag[k]=0;M.ep[k]=-1;M.ruh[k]=0;M.f[k]=1}

// Zielpreis aus Vorrat v, Angebot a, Bedarf b
function ziel(MJ,v,a,b){if(!(b>0))return a>0?MJ.pMin:1;var S=MJ.sollTage,r=(v+a*S)/(2*b*S),f=r>0?Math.pow(r,-MJ.elast):MJ.pMax;return f<MJ.pMin?MJ.pMin:f>MJ.pMax?MJ.pMax:f}
// Ein Spieltag für Ort k, Faktor fa (Einwohner zur Spielzeit / Grundeinwohner). Rückgabe: größte Änderung (relativ), daran erkennt bis() die Ruhe
function schritt(MD,M,k,fa,ab,mb,er){var MJ=MD.MJ,G=M.NG,o=k*G,S=MJ.sollTage,K=MJ.kapTage,D=MJ.daempf,MS=MJ.maxSchritt,mx=0;
 for(var g=0;g<G;g++){var v0=M.v[o+g];var i=o+g,a=M.an[i]*fa,b=M.be[i]*fa*(mb?mb[g]:1);if(er){a*=er.a[g];b*=er.b[g]}if(ab&&ab[g]){a-=ab[g]*fa;if(a<0)a=0}var v=M.v[i]+a,u=b<v?b:v;v-=u;M.fehl[i]=b-u;
  var so=b*S;if(v>so)v-=(v-so)*MD.GR[g].rate;var cap=K*(a>b?a:b);if(v>cap)v=cap;M.v[i]=v;
  var p=M.p[i],z=ziel(MJ,v,a,b),d=(z-p)*D,m=p*MS;if(d>m)d=m;else if(d<-m)d=-m;M.p[i]=p+d;
  var dv=Math.abs(v-v0)/(v0+1),dp=Math.abs(d)/p;if(dv>mx)mx=dv;if(dp>mx)mx=dp}
 M.tag[k]++;return mx}
// Ort k bis zum Spieltag zt vorrechnen. faktor(k, ep) liefert den Einwohnerfaktor der Epoche (wird je Epoche einmal gefragt). Ruhe: ändert ein Tag nichts
// mehr (alle Gruppen unter RUHE), bleibt der Ort stehen, bis sich der Einwohnerfaktor ändert (gleich, ob Tag für Tag oder in einem Zug aufgeholt). Rückgabe: gerechnete Tage
var RUHE=1e-6;
function bis(MD,M,k,zt,faktor,EPOCHE){var n=0;EPOCHE=EPOCHE||10;while(M.tag[k]<zt){var t=M.tag[k],e=t>0?Math.floor(t/EPOCHE):0;
  if(e!==M.ep[k]){M.ep[k]=e;var f=faktor?faktor(k,e):1;if(f!==M.f[k])M.ruh[k]=0;M.f[k]=f}
  if(M.vst&&M.vst.length&&vstFaellig(M,k,t))M.ruh[k]=0;   // N16a: versteckte Vorräte (künstlicher Mangel) kommen am Ende zurück, bis dahin keine Ruhe
  var ab=(M.sab&&M.sab.length)||(M.hb&&M.hb.length)?abzug(M,k,t):null;if(ab)M.ruh[k]=0;   // N10d2b2 (N16a: auch Überschwemmen und zurückgehaltene Betriebsware): Sabotage drückt das Angebot, solange sie wirkt (keine Ruhe)
  var mb=M.bed?M.bed(k,t):null;if(mb)M.ruh[k]=0;   // N16c: Mode hebt die Nachfrage (hebel-n16c.js), solange sie wirkt (keine Ruhe)
  var er=M.ere?M.ere(k,t):null;if(er)M.ruh[k]=0;   // B11d: Missernte, Seuche, Fest … (ortsereignisse.js), beginnt und endet nur an Epochengrenzen
  var sh=M.scha?M.sch.get(k):null;if(sh)M.ruh[k]=0;   // I16b: Schattenmarkt ohne Lügenbücher (hebel-n16c.js), nur an Orten mit Buch
  if(M.ruh[k]){M.tag[k]=Math.min(zt,(e+1)*EPOCHE);if(M.nach)M.nach(k);continue}
  if(sh){M.scha.vor(sh,k,t,ab,er);mb=M.bed?M.bed(k,t):null}
  if(schritt(MD,M,k,M.f[k],ab,mb,er)<RUHE&&!er)M.ruh[k]=1;if(sh)M.scha.nach(sh,k);n++;if(M.nach)M.nach(k)}return n}   // N15c: M.nach(k) holt die Stadtrechnung nach (stadtrechnung.js)
// N10d2b2: Sabotage-Folgen im Markt. M.sab = flache Liste [k, Gruppe, Menge je Tag (ohne Einwohnerfaktor), ab Tag, bis Tag]*; höchstens SABMAX Einträge.
// Kosten nur für Orte mit Eintrag (eine kurze Liste), sonst ein Längenvergleich je Ort und Tag. Abgelaufenes fällt beim nächsten Eintrag weg. Kommt mit dem Marktstand (N15b2c2).
var SABMAX=256,SL=5;
// Waren eines einzelnen Gebäudes je Spieltag (wie fluss für ein Leitgebäude mit n = 1): {Ware: Menge}
function gebAus(MD,typ){var R={};(MD.rezGeb[typ]||[]).forEach(function(r){var t=MD.tag/(r.sek||MD.tag);(r.aus||[]).forEach(function(a){if(MD.wg[a.w]!=null)R[a.w]=(R[a.w]||0)+t*(a.n||1)})});return R}
function abzug(M,k,t){var S=M.sab||[],ab=null;for(var x=0;x<S.length;x+=SL)if(S[x]===k&&t>=S[x+3]&&t<S[x+4]){if(!ab)ab=new Float64Array(M.NG);ab[S[x+1]]+=S[x+2]}
 var B=M.hb||[];for(x=0;x<B.length;x+=HL)if(B[x]===k){if(!ab)ab=new Float64Array(M.NG);ab[B[x+1]]+=B[x+2]}return ab}   // N16a: negative Menge = Zufuhr (Überschwemmen); M.hb = zurückgehaltene Ware gekaufter Betriebe
function sabotage(M,k,g,menge,von,bis){if(!(menge>0)||!(bis>von)||g<0||g>=M.NG||k<0||k>=M.n)return false;var S=M.sab||(M.sab=[]),L=[];
 for(var x=0;x<S.length;x+=SL)if(S[x+4]>von)L.push(S[x],S[x+1],S[x+2],S[x+3],S[x+4]);if(L.length>=SABMAX*SL)L.splice(0,SL);L.push(k,g,menge,von,bis);M.sab=L;M.ruh[k]=0;return true}
// Vorrat einer Gruppe senken (Überfall am Außenposten); Rückgabe: tatsächlich genommene Menge
function vorratWeg(M,k,g,m){if(!(m>0)||g<0||g>=M.NG||k<0||k>=M.n||!M.hat[k])return 0;var i=k*M.NG+g,t=Math.min(m,Math.max(0,M.v[i]));M.v[i]-=t;M.ruh[k]=0;return t}
function sabAktiv(M,k,t){var S=M.sab||[],r={};for(var x=0;x<S.length;x+=SL)if(S[x]===k&&S[x+2]>0&&t>=S[x+3]&&t<S[x+4])r[S[x+1]]=Math.max(r[S[x+1]]|0,S[x+4]);return r}

// N16a Wirtschaft manipulieren (AT3_NEUAUSRICHTUNG.md 9a.2): kleine eigene Bausteine für hebel.js/wirtschaftshebel.js über den Marktkern.
// Überschwemmen: Zufuhr = negativer Eintrag in M.sab (gleiche Liste, gleicher Spielstand). Betriebe: M.hb flach [k, Gruppe, Menge je Tag, Kennung]*, höchstens HBMAX;
// künstlicher Mangel: M.vst flach [k, Gruppe, Menge, bis Tag, Kennung, Preisfaktor beim Verstecken]*, höchstens VSTMAX; was bis dahin nicht freigegeben ist, liegt danach wieder im Vorrat.
var HL=4,HBMAX=64,VL=6,VSTMAX=48;
function zufuhr(M,k,g,menge,von,bis){if(!(menge>0)||!(bis>von)||g<0||g>=M.NG||k<0||k>=M.n)return false;var S=M.sab||(M.sab=[]),L=[];
 for(var x=0;x<S.length;x+=SL)if(S[x+4]>von)L.push(S[x],S[x+1],S[x+2],S[x+3],S[x+4]);if(L.length>=SABMAX*SL)L.splice(0,SL);L.push(k,g,-menge,von,bis);M.sab=L;M.ruh[k]=0;return true}
function zufuhrAktiv(M,k,t){var S=M.sab||[],r={};for(var x=0;x<S.length;x+=SL)if(S[x]===k&&S[x+2]<0&&t>=S[x+3]&&t<S[x+4])r[S[x+1]]=Math.max(r[S[x+1]]|0,S[x+4]);return r}
// Zurückgehaltene Ware eines Betriebs (Kennung id) ersetzen: L = [[Gruppe, Menge je Tag]]; leer = alles geht wieder auf den Markt
function halten(M,k,id,L){var B=M.hb||[],N=[];for(var x=0;x<B.length;x+=HL)if(B[x+3]!==id)N.push(B[x],B[x+1],B[x+2],B[x+3]);
 (L||[]).forEach(function(e){var g=e[0]|0,m=+e[1];if(m>0&&g>=0&&g<M.NG&&k>=0&&k<M.n&&N.length<HBMAX*HL)N.push(k,g,m,id)});M.hb=N;if(k>=0&&k<M.n)M.ruh[k]=0;return true}
function vorratDazu(M,k,g,m){if(!(m>0)||g<0||g>=M.NG||k<0||k>=M.n||!M.hat[k])return 0;M.v[k*M.NG+g]+=m;M.ruh[k]=0;return m}
function verstecken(M,k,g,menge,bis,id){if(!(menge>0)||g<0||g>=M.NG||k<0||k>=M.n||!M.hat[k])return 0;var V=M.vst||(M.vst=[]);if(V.length>=VSTMAX*VL)return 0;
 var p0=M.p[k*M.NG+g],t=vorratWeg(M,k,g,menge);if(t>0)V.push(k,g,t,bis,id,p0);return t}
function versteckHolen(M,id){var V=M.vst||[];for(var x=0;x<V.length;x+=VL)if(V[x+4]===id){var r={k:V[x],g:V[x+1],m:V[x+2],bis:V[x+3],p0:V[x+5]};V.splice(x,VL);return r}return null}
function vstFaellig(M,k,t){var V=M.vst,da=false;for(var x=0;x<V.length;){if(V[x]===k){if(V[x+3]<=t){M.v[k*M.NG+V[x+1]]+=V[x+2];V.splice(x,VL);continue}da=true}x+=VL}return da}
function verstecke(M,k){var V=M.vst||[],R=[];for(var x=0;x<V.length;x+=VL)if(V[x]===k)R.push({g:V[x+1],m:V[x+2],bis:V[x+3],id:V[x+4],p0:V[x+5]});return R}

function ampel(MJ,p){return p<MJ.billig?'cheap':p>MJ.teuer?'dear':'fair'}
// Auskunft für Ort k: je Gruppe Preis (Faktor und Geld), Vorrat, Angebot, Bedarf, Fehlmenge (heute, mit Faktor)
function info(MD,M,k){var G=M.NG,o=k*G,fa=M.f[k],L=[],ab=(M.sab&&M.sab.length)||(M.hb&&M.hb.length)?abzug(M,k,M.tag[k]):null,SB=ab?sabAktiv(M,k,M.tag[k]):null,ZU=ab?zufuhrAktiv(M,k,M.tag[k]):null,er=M.ere?M.ere(k,M.tag[k]):null;
 for(var g=0;g<G;g++){var i=o+g,a=M.an[i]*fa*(er?er.a[g]:1),b=M.be[i]*fa*(er?er.b[g]:1);if(!(a>0)&&!(b>0))continue;var x=MD.GR[g];if(ab&&ab[g])a=Math.max(0,a-ab[g]*fa);   // N10d2b2: Angebot nach Sabotage
  var e={id:x.id,name:x.name,p:M.p[i],preis:x.basis*M.p[i],v:M.v[i],an:a,be:b,fehl:M.fehl[i],ampel:ampel(MD.MJ,M.p[i])};if(SB&&SB[g])e.sab=SB[g];if(ZU&&ZU[g])e.flut=ZU[g];L.push(e)}
 return{k:k,tag:M.tag[k],faktor:fa,gruppen:L}}
// Einzelne Waren eines Orts (Details): aus den Strömen fl, Preis = Grundpreis der Ware × Faktor ihrer Gruppe
function details(MD,M,k,fl){var G=M.NG,o=k*G,fa=M.f[k],L=[];
 Object.keys(fl.waren).forEach(function(w){var x=fl.waren[w],g=MD.wg[w];L.push({id:w,name:MD.W[w].name,gruppe:MD.GR[g].id,an:x.an*fa,be:x.be*fa,preis:(MD.W[w].preis||1)*M.p[o+g]})});
 L.sort(function(a,b){return(b.be-b.an)-(a.be-a.an)||(a.id<b.id?-1:1)});return L}

// N15b2c2: Marktstand im Spielstand. Zahlenfelder als Bytes (Uint8Array, der Marktkern packt alles in einen Block, komprimiert und als Text), dünn besetzte
// Felder (meist Grundwert d, z. B. Vorrat 0, Preis 1) nur mit den abweichenden Stellen: {d, l, i: Stellen (Uint32), w: Werte}, sonst {l, b}.
// Gleiche Bytes zurück, daher rechnet ein geladener Markt genau so weiter wie ohne Speichern.
function kopie(A){return new Uint8Array(A.buffer.slice(A.byteOffset,A.byteOffset+A.byteLength))}
function packen(A,d){d=d||0;var n=0,i;for(i=0;i<A.length;i++)if(A[i]!==d)n++;
 if(n*(4+A.BYTES_PER_ELEMENT)<A.length*A.BYTES_PER_ELEMENT){var I=new Uint32Array(n),W=new A.constructor(n),j=0;for(i=0;i<A.length;i++)if(A[i]!==d){I[j]=i;W[j++]=A[i]}
  return{d:d,l:A.length,i:new Uint8Array(I.buffer),w:new Uint8Array(W.buffer)}}
 return{l:A.length,b:kopie(A)}}
// Zurück in das vorhandene Feld A (gleiche Art und Länge), sonst false
function auspacken(P,A){if(!P||P.l!==A.length)return false;var C=A.constructor,E=A.BYTES_PER_ELEMENT,ok=function(u){return u instanceof Uint8Array};
 if(P.b!=null){if(!ok(P.b)||P.b.length!==A.length*E)return false;A.set(new C(kopie(P.b).buffer));return true}
 if(!ok(P.i)||!ok(P.w)||P.i.length%4||P.w.length!==P.i.length/4*E)return false;var I=new Uint32Array(kopie(P.i).buffer),W=new C(kopie(P.w).buffer);
 for(var i=0;i<I.length;i++)if(I[i]>=A.length)return false;A.fill(P.d||0);for(i=0;i<I.length;i++)A[I[i]]=W[i];return true}
var FELDER=[['v',0],['p',1],['fehl',0],['tag',0],['ep',-1],['ruh',0],['f',1]];   // an, be, hat kommen beim Vorbereiten wieder aus Seed und Ortsbilanz
function sichern(M){var o={n:M.n,NG:M.NG};if(!AUS_B3)o.hw=1;if(!AUS_B6)o.sm=1;if(!AUS_B7)o.lx=1;FELDER.forEach(function(x){o[x[0]]=packen(M[x[0]],x[1])});if(M.sab&&M.sab.length)o.sab=M.sab.slice();if(M.hb&&M.hb.length)o.hb=M.hb.slice();if(M.vst&&M.vst.length)o.vst=M.vst.slice();if(M.r16&&M.r16.length)o.r16=M.r16.slice();return o}   // N16a: Betriebe, Verstecke   // N10d2b2: laufende Sabotage mit
// Geladenen Stand in den vorbereiteten Markt M (alle Orte hat=1). Prüft zuerst alles, ändert nur bei Erfolg. Rückgabe true/false
function laden(M,o){if(!o||o.n!==M.n||o.NG!==M.NG)return false;var T={};
 for(var i=0;i<FELDER.length;i++){var f=FELDER[i][0],A=new M[f].constructor(M[f].length);if(!auspacken(o[f],A))return false;T[f]=A}
 var sab=Array.isArray(o.sab)&&o.sab.length%SL===0&&o.sab.length<=SABMAX*SL&&o.sab.every(function(v){return typeof v==='number'&&isFinite(v)})?o.sab.slice():[];   // N10d2b2: alte Stände ohne sab
 function flach(x,l,mx){return Array.isArray(x)&&x.length%l===0&&x.length<=mx*l&&x.every(function(v){return typeof v==='number'&&isFinite(v)})?x.slice():[]}   // N16a: alte Stände ohne hb/vst
 for(var f in T)M[f].set(T[f]);if(!!o.hw===AUS_B3||!!o.sm===AUS_B6||!!o.lx===AUS_B7)M.ruh.fill(0);   // B3: Stand ohne Handwerk (oder Schalter geändert): ruhende Orte wecken, die Preise ziehen von selbst nach
 M.sab=sab;M.hb=flach(o.hb,HL,HBMAX);M.vst=flach(o.vst,VL,VSTMAX);M.r16=flach(o.r16,7,128);M.r16v=(M.r16v|0)+1;return true}   // N16b: Rechte des Spielers (hebel-n16b.js), alte Stände ohne

// N12b2a: Einkauf des Parks (einkauf.js im Weltkern, über den Hauptkern). ekInfo: je Ware der Liste ids (waren.json-Kennungen) Grundpreis, Preisfaktor
// und Vorrat ihrer Gruppe sowie die Gruppe (Waren derselben Gruppe teilen sich den Vorrat). ekKauf: der Kauf senkt den Vorrat der Gruppe (nie unter 0)
// und weckt den Ort aus der Ruhe, damit der Preis nachzieht. Rückgabe: tatsächlich abgezogene Menge.
function ekInfo(MD,M,k,ids){var G=M.NG,o=k*G,b=[],p=[],v=[],g=[];ids.forEach(function(id){var q=MD.wg[id],w=MD.W[id];
  if(q==null){b.push(0);p.push(0);v.push(0);g.push(-1);return}b.push(w&&w.preis||1);p.push(Math.round(M.p[o+q]*1000)/1000);v.push(Math.max(0,Math.floor(M.v[o+q])));g.push(q)});
 return{b:b,p:p,v:v,g:g}}
function ekKauf(MD,M,k,id,m){var q=MD.wg[id];if(q==null||!(m>0)||!M.hat[k])return 0;var i=k*M.NG+q,t=Math.min(m,Math.max(0,M.v[i]));M.v[i]-=t;M.ruh[k]=0;return t}

var API={zufuhr:zufuhr,zufuhrAktiv:zufuhrAktiv,halten:halten,vorratDazu:vorratDazu,verstecken:verstecken,versteckHolen:versteckHolen,verstecke:verstecke,HBMAX:HBMAX,VSTMAX:VSTMAX,gebAus:gebAus,sabotage:sabotage,vorratWeg:vorratWeg,sabAktiv:sabAktiv,abzug:abzug,SL:SL,ekInfo:ekInfo,ekKauf:ekKauf,daten:daten,fluss:fluss,neu:neu,setze:setze,ziel:ziel,schritt:schritt,bis:bis,ampel:ampel,info:info,details:details,sichern:sichern,laden:laden,packen:packen,auspacken:auspacken};
root.AT3MARKT=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
