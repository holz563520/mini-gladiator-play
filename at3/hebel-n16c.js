// WAS DIE DATEI TUT: Hebel des Spielers aus N16c im Marktkern (AT3_NEUAUSRICHTUNG 9a.2): Umleiten einer Karawane, Marktgerücht (Händler meiden oder stürmen
// einen Ort), Mode (Nachfrage einer Warengruppe steigt dort, wo die Arena bekannt ist), Sabotage an Speicher und Brunnen, dazu die Vorschau des Beraters
// (Preis vorher, ohne und mit Eingriff nach einigen Tagen). Reine Rechnung auf Markt (markt.js) und Händlern (handel.js), läuft im Marktkern und in Node.
// Zahlen aus daten/hebel-n16c.json (Vorschläge, Regel 11). Überfall selbst bleibt handel.raub (N10d2b), Gebäude- und Ortssabotage bleiben N10d2b2.
// Zustand: H.gl Gerüchte flach [Ort, Wirkung 1 meiden / 2 stürmen, Gruppe (−1 alle), ab Tag, bis Tag]*, H.uml Umleitungen flach [Schlüssel, Abfahrt, von,
// altes Ziel, neues Ziel, Ankunftstag]*, M.mo Moden [{g, plus, von, bis, o: Orte}]. Haken: H.gerF(k, g) in handel.laden, M.bed(k, t) in markt.bis; beide
// nur gesetzt, solange etwas wirkt (sonst kein Aufwand). Kosten: Gerücht je Händler und Gruppe ein Blick in eine Liste von höchstens 32 Einträgen,
// Mode je Ort und Tag ein Map-Zugriff, nie abhängig von der Weltgröße. Spielstand: sichern/laden (vom Marktkern mit dem Marktstand N15b2c2).
// I16b Lügenbücher (buecher.js): buecher(…) gleicht M.mo und H.gl mit der Liste der laufenden Bücher aus dem Spielstand ab (mehrfach gerufen gleich, nie doppelt). Ein Buch
// über eine Ware ist eine Mode mit Kennung b in genau einem Ort (plus auch negativ), ein Buch über eine Stadt ein Gerücht „meiden“. Zählt nicht zu J.mode.max.
// Keine Goldpresse: Je Ort mit Buch läuft ein Schattenmarkt ohne Buch mit (M.sch). Kauft oder verkauft der Spieler dort selbst (marktkern.js hebelAn), bringt ihm das Buch gegenüber dem
// Schatten zusammen höchstens e.max Gold (M.bu, schatten, rest, verbrauche), auch noch NACH Tage nach seinem Ende.
// Notausschalter ?n16c=0 (Marktkern lädt die Datei nicht, alles wie vorher).
(function(root){
'use strict';
var GL=5, UL=6, UML_MAX=64, GW=600;

function daten(J,MD){var gi=MD.gi;
 function gr(L){if(L==='alle')return null;if(L==='wahl')return'wahl';return(L||[]).map(function(id){return gi[id]}).filter(function(g){return g!=null})}
 var A={};Object.keys(J.geruecht.arten).forEach(function(a){var x=J.geruecht.arten[a];A[a]={w:x.wirkung==='stuermen'?2:1,g:gr(x.gruppen),tage:x.tage|0,name:x.name}});
 return{J:J,MD:MD,G:MD.NG,ART:A,BR:gr(J.sabotage.brunnen.gruppen)}}

// ---------- Haken anbringen (nur solange etwas wirkt) ----------
function anH(HB,H){if(!H)return;if(!H.gl)H.gl=[];if(!H.uml)H.uml=[];H.gerF=H.gl.length?function(k,g){return gerFaktor(HB,H,k,g)}:null}
function anM(HB,M){if(!M)return;if(!M.mo)M.mo=[];index(M);M.bed=M.mo.length?function(k,t){return bedarf(HB,M,k,t)}:null}

// ---------- Gerücht ----------
// Faktor für Händler, die nach Ort k Gruppe g bringen wollen (am Tag H.ak): 0 = meiden, > 1 = stürmen (Preis und Lücke am Ziel erscheinen größer)
function gerFaktor(HB,H,k,g){var L=H.gl,d=H.ak,f=1;for(var x=0;x<L.length;x+=GL){if(L[x]!==k||d<L[x+3]||d>=L[x+4])continue;if(L[x+2]>=0&&L[x+2]!==g)continue;
  if(L[x+1]===1||L[x+1]===3)return 0;f=HB.J.geruecht.stuermen}return f}
// Gerücht art über Ort k ab Tag T streuen; g = Gruppe (Index) für Gerüchte mit Wahl. Rückgabe {art, wirkung, gruppen, von, bis} oder null
function geruecht(HB,H,k,art,g,T){var a=HB.ART[art];if(!a||!(k>=0&&k<H.n)||!(T>=0))return null;var gs=a.g;
 if(gs==='wahl'){if(!(g>=0&&g<HB.G))return null;gs=[g]}var L=[],x,mx=HB.J.geruecht.max*GL;
 for(x=0;x<H.gl.length;x+=GL)if(H.gl[x+4]>T)L.push(H.gl[x],H.gl[x+1],H.gl[x+2],H.gl[x+3],H.gl[x+4]);
 var neu=(gs?gs:[-1]).map(function(q){return[k,a.w,q,T,T+a.tage]});while(L.length+neu.length*GL>mx)L.splice(0,GL);
 neu.forEach(function(e){L.push.apply(L,e)});H.gl=L;anH(HB,H);H.st.geruecht=(H.st.geruecht|0)+1;
 return{art:art,name:a.name,wirkung:a.w===2?'stuermen':'meiden',gruppen:gs?gs.map(function(q){return HB.MD.GR[q].id}):'alle',von:T,bis:T+a.tage}}
function geruechte(H,k,T){var R=[];for(var x=0;x<(H.gl||[]).length;x+=GL)if(H.gl[x]===k&&H.gl[x+4]>T)R.push({wirkung:H.gl[x+1]===2?'stuermen':'meiden',g:H.gl[x+2],von:H.gl[x+3],bis:H.gl[x+4]});return R}

// ---------- Umleiten ----------
// Zellenabstand zweier Orte (Ost-West-Kante zusammengenäht)
function abstand(A,a,b){var i=A.orte[a]&0xffffff,j=A.orte[b]&0xffffff,dx=Math.abs(i%GW-j%GW),dy=Math.abs(Math.floor(i/GW)-Math.floor(j/GW));if(dx>GW/2)dx=GW-dx;return Math.sqrt(dx*dx+dy*dy)}
// Mögliche neue Ziele: Orte mit Markt nahe am alten Ziel (nicht Abfahrts- und altes Ziel), nach Abstand, höchstens J.umleiten.ziele
function ziele(HB,A,M,n,von,nach){var R=[],mz=HB.J.umleiten.maxZellen;for(var k=0;k<n;k++){if(k===von||k===nach||!M.hat[k])continue;var d=abstand(A,nach,k);if(d<=mz)R.push({k:k,d:d})}
 R.sort(function(a,b){return a.d-b.d||a.k-b.k});return R.slice(0,HB.J.umleiten.ziele)}
// Ladung der echten Reise s (Schlüssel wie handel.ladung: [Heimatort, Grund, Los, Rück, Abfahrt, von, nach]) geht an Ort ziel statt an das alte Ziel. Am alten Ziel
// fehlt sie (wie beim Überfall: Ladung 0, danach „weg“), am neuen kommt sie am selben Tag in den Vorrat, ohne Zoll (der bestochene Fuhrmann meidet das Zollhaus).
// Rückgabe {waren, wert (am alten Ziel), wertNeu, an, von, alt, ziel} oder null
function umleiten(HB,HA,MD,M,H,s,ziel){if(!s||s.length<7||!(ziel>=0&&ziel<H.n)||!M.hat[ziel]||ziel===s[6]||ziel===s[5])return null;
 var r0=H.st.raub|0,R=HA.raub(MD,M,H,s);if(!R)return null;H.st.raub=r0;var G=H.G,L=H.an.get(R.an);if(!L){L=[];H.an.set(R.an,L)}var wn=0;
 R.waren.forEach(function(w){L.push(ziel,w.g,w.m,0,-1,s[4],s[5]);H.unter[ziel*G+w.g]+=w.m;H.st.unterwegs+=w.m;wn+=MD.GR[w.g].basis*M.p[ziel*G+w.g]*w.m});
 H.uml.push(HA.schluessel(s[0],s[1],s[2],s[3]),s[4],s[5],s[6],ziel,R.an);while(H.uml.length>UML_MAX*UL)H.uml.splice(0,UL);H.st.uml=(H.st.uml|0)+1;
 return{waren:R.waren,wert:R.wert,wertNeu:wn,an:R.an,von:s[5],alt:s[6],ziel:ziel}}
function umgeleitet(HA,H,s){var key=HA.schluessel(s[0],s[1],s[2],s[3]),L=H.uml||[];for(var x=L.length-UL;x>=0;x-=UL)if(L[x]===key&&L[x+2]===s[5]&&L[x+3]===s[6]&&Math.abs(L[x+1]-s[4])<=3*12000)return{ziel:L[x+4],an:L[x+5]};return null}

// ---------- Mode ----------
function index(M){var I=new Map();M.mo.forEach(function(e,q){for(var i=0;i<e.o.length;i++){var k=e.o[i],l=I.get(k);if(!l)I.set(k,l=[]);l.push(q)}});M.moK=I}
var BUF=null;
// Bedarfsfaktor je Gruppe für Ort k am Tag t (klingt linear aus), null ohne laufende Mode
function bedarf(HB,M,k,t,ohneBuch){var l=M.moK&&M.moK.get(k);if(!l)return null;var b=null;
 for(var i=0;i<l.length;i++){var e=M.mo[l[i]];if(t<e.von||t>=e.bis||ohneBuch&&e.b)continue;if(!b){if(!BUF||BUF.length!==M.NG)BUF=new Float64Array(M.NG);b=BUF;b.fill(1)}b[e.g]*=1+e.plus*(1-(t-e.von)/(e.bis-e.von))}return b}
// Reichweite: Radius in Zellen um die Zelle des Parks, wächst mit dem Ruhm (Plantisch, 0–150)
function radius(HB,ruhm){var J=HB.J.mode;return Math.min(J.radiusMax,J.radiusGrund+Math.max(0,+ruhm||0)*J.radiusJeRuhm)}
function erreicht(HB,A,M,n,zelle,ruhm){var r=radius(HB,ruhm),cx=zelle%GW,cy=Math.floor(zelle/GW),L=[];
 for(var k=0;k<n;k++){if(!M.hat[k])continue;var i=A.orte[k]&0xffffff,dx=Math.abs(i%GW-cx),dy=Math.abs(Math.floor(i/GW)-cy);if(dx>GW/2)dx=GW-dx;var d=Math.sqrt(dx*dx+dy*dy);if(d<=r)L.push({k:k,d:d})}
 L.sort(function(a,b){return a.d-b.d||a.k-b.k});return{r:r,orte:L.slice(0,HB.J.mode.maxOrte).map(function(x){return x.k})}}
// Gladiatoren machen Gruppe g zur Mode: Nachfrage + plus in allen erreichten Orten ab Tag t für J.mode.tage Tage. Rückgabe {g, orte, radius, von, bis} oder null
function mode(HB,A,M,n,zelle,ruhm,g,t){if(!(g>=0&&g<HB.G)||!(zelle>=0)||!(t>=0))return null;var J=HB.J.mode,E=erreicht(HB,A,M,n,zelle,ruhm);if(!E.orte.length)return null;
 M.mo=M.mo.filter(function(e){return e.bis>t});var eig=M.mo.filter(function(e){return !e.b});while(eig.length>=J.max)M.mo.splice(M.mo.indexOf(eig.shift()),1);   // I16b: Bücher (b) zählen nicht mit

 M.mo.push({g:g,plus:J.plus,von:t,bis:t+J.tage,o:Int32Array.from(E.orte)});E.orte.forEach(function(k){M.ruh[k]=0});anM(HB,M);
 return{g:HB.MD.GR[g].id,orte:E.orte.length,radius:E.r,von:t,bis:t+J.tage}}

// ---------- I16b Lügenbücher ----------
// L = laufende Bücher aus dem Spielstand (buecher.js markt): {b: Kennung, k, g: Gruppe (Index) oder −1, plus, von, bis}; g −1 = Gerücht „meiden“ über Ort k. Was in M.mo oder H.gl
// noch als Buch steht und nicht mehr in L ist, fällt weg. max = Deckel für den Vorteil des Spielers. Rückgabe {mode, geruecht} = Zahl der neu eingetragenen
var BW=3;   // Wirkung 3 in H.gl = meiden durch ein Buch (gerFaktor behandelt es wie 1), damit der Abgleich fremde Gerüchte nie anfasst
function buecher(HB,M,H,L,T){var r={mode:0,geruecht:0},da={},R=[],x;merken(HB,M,H,L,T);L=L.filter(function(e){return e&&e.k>=0&&e.k<M.n&&e.bis>T&&e.bis>e.von});
 var soll=L.filter(function(e){return e.g>=0&&e.g<HB.G&&e.b});
 M.mo=M.mo||[];M.mo=M.mo.filter(function(e){if(!e.b)return true;var q=soll.filter(function(s){return s.b===e.b&&s.g===e.g&&s.k===e.o[0]&&s.bis===e.bis&&s.plus===e.plus})[0];if(!q){if(M.ruh)Array.prototype.forEach.call(e.o,function(k){M.ruh[k]=0});return false}da[e.b]=1;return true});
 soll.forEach(function(e){if(da[e.b])return;da[e.b]=1;M.mo.push({g:e.g,plus:e.plus,von:e.von,bis:e.bis,o:Int32Array.of(e.k),b:e.b});M.ruh[e.k]=0;r.mode++});anM(HB,M);
 if(H){var gs=L.filter(function(e){return e.g===-1}),alt={};for(x=0;x<(H.gl||[]).length;x+=GL){if(H.gl[x+1]===BW)alt[H.gl[x]+':'+H.gl[x+3]+':'+H.gl[x+4]]=1;else R.push(H.gl[x],H.gl[x+1],H.gl[x+2],H.gl[x+3],H.gl[x+4])}
  gs.forEach(function(e){R.push(e.k,BW,-1,e.von,e.bis);if(!alt[e.k+':'+e.von+':'+e.bis])r.geruecht++});H.gl=R;anH(HB,H)}
 return r}
var NACH=20;   // so lange nach seinem Ende läuft der Schattenmarkt noch mit (danach sind Preis und Vorrat wieder wie ohne Buch)
// Schattenmarkt: Für jeden Ort mit Buch läuft derselbe Ort noch einmal ohne Bücher mit (M.sch, je Spieltag ein markt.schritt mehr, höchstens eine Handvoll Orte). Zufuhr und Geschäfte des
// Spielers gehen in beide; solange Händler wegen eines Buchs ausbleiben, bekommt der Schatten die übliche Zufuhr. So steht fest, was ein Geschäft ohne Buch gebracht hätte.
function MKM(){return root.AT3MARKT||(typeof module!=='undefined'&&module.exports?require('./markt.js'):null)}
function teil(A,k,G){return Array.prototype.slice.call(A,k*G,k*G+G)}
function schattenNeu(M,H,k){var G=M.NG;return{C:{NG:G,an:teil(M.an,k,G),be:teil(M.be,k,G),v:teil(M.v,k,G),p:teil(M.p,k,G),fehl:teil(M.fehl,k,G),tag:[0]},last:teil(M.v,k,G),ein:H&&H.ein?teil(H.ein,k,G):null}}
function zugang(M,S,k){var o=k*M.NG;for(var g=0;g<M.NG;g++){S.C.v[g]=Math.max(0,S.C.v[g]+M.v[o+g]-S.last[g]);S.last[g]=M.v[o+g]}}      // was seit dem letzten Blick dazukam oder wegging
function anS(HB,M){M.scha=M.sch&&M.sch.size?{vor:function(S,k,t,ab,er){var o=k*M.NG,zu=S.ein&&M.bu.some(function(e){return e.k===k&&e.g===-1&&t>=e.von&&t<e.bis}),g;
   if(zu)for(g=0;g<M.NG;g++)S.C.v[g]+=Math.max(0,S.ein[g]-Math.max(0,M.v[o+g]-S.last[g]));zugang(M,S,k);MKM().schritt(HB.MD,S.C,0,M.f[k],ab,bedarf(HB,M,k,t,true),er)},
  nach:function(S,k){S.last=teil(M.v,k,M.NG)}}:null}
function merken(HB,M,H,L,T){var alt=M.bu||[],G=M.NG,ks={},S=M.sch||new Map();M.bu=L.filter(function(e){return e&&e.b&&e.k>=0&&e.k<M.n&&e.g>=-1&&e.g<G&&e.bis+NACH>T}).map(function(e){ks[e.k]=1;
  return alt.filter(function(q){return q.b===e.b&&q.k===e.k&&q.g===e.g})[0]||{b:e.b,k:e.k,g:e.g,max:Math.max(0,+e.max||0),ad:0,von:e.von,bis:e.bis}});
 M.sch=new Map();Object.keys(ks).forEach(function(k){k=+k;M.sch.set(k,S.get(k)||schattenNeu(M,H,k))});anS(HB,M)}
function betrifft(M,k,g){var B=M.bu||[],R=[];for(var i=0;i<B.length;i++)if(B[i].k===k&&(B[i].g===-1||B[i].g===g))R.push(B[i]);return R}
// Marktstand x = {g, p, v, …} ohne Buch, null wenn dort keines wirkt
function schatten(M,k,x){var S=x&&M.sch&&M.sch.get(k);if(!S||!betrifft(M,k,x.g).length)return null;zugang(M,S,k);var y={};for(var q in x)y[q]=x[q];y.p=S.C.p[x.g];y.v=S.C.v[x.g];return y}
// Der für den Spieler schlechtere der beiden Stände: für alles, wo ein Buch ihm gar nichts bringen darf (Betriebe, Verstecke, Überschwemmen, Hehlerware)
function ehrlich(M,k,x,kauf){var y=schatten(M,k,x);if(!y)return x;y.p=kauf?Math.max(x.p,y.p):Math.min(x.p,y.p);y.v=kauf?Math.min(x.v,y.v):Math.max(x.v,y.v);return y}
function rest(M,k,g){return betrifft(M,k,g).reduce(function(s,e){return s+Math.max(0,e.max-e.ad)},0)}
function verbrauche(M,k,g,gold){betrifft(M,k,g).forEach(function(e){var t=Math.min(Math.max(0,gold),Math.max(0,e.max-e.ad));e.ad+=t;gold-=t})}
// Nachbarorte mit Markt um Ort k, nach Abstand (höchstens max)
function nachbarn(HB,A,M,n,k,max){var R=[],mz=HB.J.umleiten.maxZellen;for(var q=0;q<n;q++){if(q===k||!M.hat[q])continue;var d=abstand(A,k,q);if(d<=mz)R.push({k:q,d:d})}R.sort(function(a,b){return a.d-b.d||a.k-b.k});return R.slice(0,max)}

// ---------- Sabotage an Speicher und Brunnen ----------
// speicher: Teil des Vorrats einer Gruppe verbrennt sofort; brunnen: Angebot von Trank und Essen auf Zeit weniger (markt.sabotage, bleibt mit dem Marktstand)
function sabotage(HB,MK,MD,M,k,art,g){if(!(k>=0&&k<M.n)||!M.hat[k])return null;var G=M.NG,o=k*G,J=HB.J.sabotage;
 if(art==='speicher'){if(!(g>=0&&g<G))return null;var m=M.v[o+g]*J.speicher.anteil,w=MK.vorratWeg(M,k,g,m);return{art:art,weg:[[MD.GR[g].id,w]],wert:w*MD.GR[g].basis*M.p[o+g]}}
 if(art==='brunnen'){var von=M.tag[k],bis=von+J.brunnen.tage,R=[];HB.BR.forEach(function(q){if(MK.sabotage(M,k,q,J.brunnen.anteil*M.an[o+q],von,bis))R.push(MD.GR[q].id)});return{art:art,gruppen:R,von:von,bis:bis}}
 return null}

// ---------- Vorschau des Beraters ----------
// Ort k allein (ohne Händlerfahrten, deren Zufuhr als Mittel im Angebot) tage Tage vorrechnen, einmal ohne und einmal mit Eingriff e. Grob, aber auf denselben Zahlen.
// e: {art:'mode', g} · {art:'speicher', g} · {art:'brunnen'} · {art:'meiden', g (−1 alle)} · {art:'stuermen', g} · {art:'liefer', g, m (± Menge)}
function kopie(MK,MD,M,H,k){var G=M.NG,o=k*G,C=MK.neu(MD,1),fa=M.f[k]||1;
 C.v.set(M.v.subarray(o,o+G));C.p.set(M.p.subarray(o,o+G));C.fehl.set(M.fehl.subarray(o,o+G));C.an.set(M.an.subarray(o,o+G));C.be.set(M.be.subarray(o,o+G));
 C.tag[0]=M.tag[k];C.ep[0]=M.ep[k];C.f[0]=fa;C.hat[0]=1;
 if(H)for(var g=0;g<G;g++)C.an[g]=Math.max(0,C.an[g]+(H.ein[o+g]-H.aus[o+g])/fa);
 C.sab=[];var S=M.sab||[];for(var x=0;x<S.length;x+=MK.SL)if(S[x]===k)C.sab.push(0,S[x+1],S[x+2],S[x+3],S[x+4]);
 C.bed=M.bed?function(_,t){return M.bed(k,t)}:null;C.ere=M.ere?function(_,t){return M.ere(k,t)}:null;return C}      // B11d: ere
function vorschau(HB,MK,MD,M,H,k,e,tage){if(!(k>=0&&k<M.n)||!M.hat[k]||!e)return null;tage=tage||HB.J.vorschauTage;var G=M.NG,o=k*G,B=kopie(MK,MD,M,H,k),C=kopie(MK,MD,M,H,k),t=C.tag[0],fa=C.f[0],
 an=function(g){return H?H.ein[o+g]:0},GS={},J=HB.J;
 if(e.art==='mode'){GS[e.g]=1;var mp=e.plus!=null?+e.plus:J.mode.plus,mt=e.dauer>0?e.dauer|0:J.mode.tage;   // I16b: ein Buch bringt Stärke und Dauer mit
  var b0=C.bed;C.bed=function(_,tt){var b=b0?b0(0,tt):null,r=new Float64Array(G);if(b)r.set(b);else r.fill(1);if(tt<t+mt)r[e.g]*=1+mp*(1-(tt-t)/mt);return r}}
 else if(e.art==='speicher'){GS[e.g]=1;MK.vorratWeg(C,0,e.g,C.v[e.g]*J.sabotage.speicher.anteil)}
 else if(e.art==='brunnen')HB.BR.forEach(function(q){GS[q]=1;MK.sabotage(C,0,q,J.sabotage.brunnen.anteil*C.an[q],t,t+J.sabotage.brunnen.tage)});
 else if(e.art==='meiden'){for(var g=0;g<G;g++)if((e.g<0||e.g===g)&&an(g)>0){GS[g]=1;MK.sabotage(C,0,g,Math.min(an(g)/fa,C.an[g]),t,t+tage)}}
 else if(e.art==='stuermen'){GS[e.g]=1;C.v[e.g]+=an(e.g)*(J.geruecht.stuermen-1)*tage+C.be[e.g]*fa*MD.MJ.sollTage*(J.geruecht.stuermen-1)*0.5}
 else if(e.art==='liefer'){GS[e.g]=1;C.v[e.g]=Math.max(0,C.v[e.g]+(+e.m||0))}
 else return null;
 var ff=function(){return fa};MK.bis(MD,B,0,t+tage,ff);MK.bis(MD,C,0,t+tage,ff);
 return{tage:tage,gruppen:Object.keys(GS).map(Number).map(function(g){return{id:MD.GR[g].id,name:MD.GR[g].name,jetzt:M.p[o+g],ohne:B.p[g],mit:C.p[g]}})}}

// ---------- Spielstand (mit dem Marktstand N15b2c2) ----------
function sichern(M,H){var o={};if(H&&H.gl&&H.gl.length)o.gl=H.gl.slice();if(H&&H.uml&&H.uml.length)o.uml=H.uml.slice();
 if(M&&M.mo&&M.mo.length)o.mo=M.mo.map(function(e){var r=[e.g,e.plus,e.von,e.bis,Array.from(e.o)];if(e.b)r.push(e.b);return r});
 if(M&&M.bu&&M.bu.length){o.bu=M.bu.map(function(e){return[e.b,e.k,e.g,e.max,e.ad,e.von,e.bis]});o.bs=[];M.sch.forEach(function(S,k){o.bs.push([k,S.C.v.slice(),S.C.p.slice(),S.last.slice(),S.ein?S.ein.slice():[]])})}return o}
function zahlen(L,n){return Array.isArray(L)&&L.length%n===0&&L.every(function(v){return typeof v==='number'&&isFinite(v)})}
function laden(HB,M,H,o){o=o||{};if(H){H.gl=zahlen(o.gl,GL)?o.gl.slice(0,HB.J.geruecht.max*GL):[];H.uml=zahlen(o.uml,UL)?o.uml.slice(-UML_MAX*UL):[];anH(HB,H)}
 if(M){M.mo=(Array.isArray(o.mo)?o.mo:[]).filter(function(e){return Array.isArray(e)&&(e.length===5||e.length===6&&typeof e[5]==='string')&&e[0]>=0&&e[0]<M.NG&&zahlen(e.slice(0,4),1)&&zahlen(e[4],1)})
  .slice(-HB.J.mode.max-3).map(function(e){var r={g:e[0]|0,plus:+e[1],von:e[2]|0,bis:e[3]|0,o:Int32Array.from(e[4].filter(function(k){return k>=0&&k<M.n}))};if(e[5])r.b=e[5];return r});anM(HB,M);
  M.bu=(Array.isArray(o.bu)?o.bu:[]).filter(function(e){return Array.isArray(e)&&e.length===7&&typeof e[0]==='string'&&zahlen(e.slice(1),1)&&e[1]>=0&&e[1]<M.n}).slice(-16).map(function(e){return{b:e[0],k:e[1]|0,g:e[2]|0,max:+e[3],ad:+e[4],von:e[5]|0,bis:e[6]|0}});
  M.sch=new Map();M.bu.forEach(function(e){if(M.sch.has(e.k))return;var S=schattenNeu(M,H,e.k),q=(Array.isArray(o.bs)?o.bs:[]).filter(function(x){return Array.isArray(x)&&x[0]===e.k&&[1,2,3].every(function(i){return zahlen(x[i],1)&&x[i].length===M.NG})})[0];
   if(q){S.C.v=q[1].slice();S.C.p=q[2].slice();S.last=q[3].slice();if(zahlen(q[4],1)&&q[4].length===M.NG)S.ein=q[4].slice()}M.sch.set(e.k,S)});anS(HB,M)}return true}

var API={daten:daten,anH:anH,anM:anM,geruecht:geruecht,geruechte:geruechte,gerFaktor:gerFaktor,abstand:abstand,ziele:ziele,umleiten:umleiten,umgeleitet:umgeleitet,
 bedarf:bedarf,radius:radius,erreicht:erreicht,mode:mode,buecher:buecher,NACH:NACH,schatten:schatten,ehrlich:ehrlich,rest:rest,verbrauche:verbrauche,nachbarn:nachbarn,sabotage:sabotage,vorschau:vorschau,sichern:sichern,laden:laden,GL:GL,UL:UL};
root.AT3HEBEL16C=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
