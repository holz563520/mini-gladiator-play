// WAS DIE DATEI TUT: Ortskern von Arena Theory 3.0 (Schritt N7a2a, Thomas 24.11.2026). Eigener Hintergrundkern, der die Ortspläne der echten Orte rechnet
// (ortsbild.js wahl/planen/lage → stadtbild.js plan), damit ein langer Plan (Großstadt bis 2,7 s) den Bildkern nie aufhält. Der Bildkern fragt über einen
// MessageChannel („plan“ mit Ortsnummer), der Ortskern antwortet mit Plan, Lage in Weltfeldern und der Höhe am Ortspunkt (eine Stufe für die ganze Ortsfläche).
// Gibt es keinen zweiten Hintergrundkern, lädt der Bildkern diese Datei selbst (importScripts, eingebettet) und plant in seinen Pausen (Regel 13: geht auch mit
// nur einem Hintergrundkern). Kein Spielzufall, kein Tick, nichts gespeichert: gleicher Seed + gleicher Ort = gleicher Plan auf jedem Gerät.
// Kosten: einmal je Ort, der in das Fenster des Bildkerns kommt; nie abhängig von der Weltgröße (Regel 14). Wiederverwendet: ortsbild.js (N7a1/N7a1b),
// stadtbild.js, stadtliste.js, landwirtschaft.js, orte.js, aussenposten.js, Höhe des Ortspunkts aus weltgen.js (ein Kartenstück).
// N7a2c (Thomas 24.11.2026): Anfrage „posten“ mit Ortsnummer → alle Außenposten und Gehöfte des Orts auf einmal (ortsbild.js posten/postenLage,
// stadtbild.js postenPlan, je Posten die Höhe am Postenpunkt). Klein: höchstens 8 Posten je Ort, Plan höchstens 18 × 18 Felder, im Mittel 0,2 ms.
// N7a3c1 (Thomas 25.11.2026): Mini-Plan für die Fernstufen (ortsbild.js mini) in jeder Planantwort, Anfrage „mini“ für ferne Orte ganz hinten; ?n7a3c1=0 aus.
// N7a4a2 (Thomas 24.11.2026): Anfrage „sperre“ des Weltkerns (eigener Kanal portWelt, im Weltkern eingebettet ohne eigenen Ortskern): Sperrkarten
// (ortssperre.js) aller Orte und Posten im Fenster einer Wegsuche, höchstens 2 MB gemerkt. Sperre-Anfragen kommen vor alle anderen (die Welt wartet darauf).
// N7e2b (29.11.2026): Rast- und Handelsplätze am Weg (rastplatz.js, N7e1/N7e2a) und Fährhütten (faehre.js, N7d2b) sperren in der Wegsuche wie ein Haus: jede
// Sperre-Antwort bringt zusätzlich je Platz im Fenster eine kleine Karte (alle Felder K_GESPERRT, genau die Felder des Bilds). Lage aus Seed und Straßennetz
// (strassen.js), das der Ortskern einmal je Welt selbst rechnet (in Zeitanteilen RAST_MS vor der ersten Sperre-Antwort; eingebettet im Bildkern wird ein schon
// fertiges Netz der Erde mitbenutzt). Gleich bei 0–6 Helfern und nach Laden, nichts im Spielstand. Notausschalter ?n7e2b=0 (auch ?n7e1=0, ?n5d=0: keine Plätze).
// AP3b (16.12.2026): dazu die Arena-Parks (arenaplatz.js, dieselbe Lage wie im Bildkern) im Fenster samt Hang, je Arena eine Karte mit Grundfläche, Rand und Torfeld
// (k ab AK, nach den Rastplätzen). Ob eine Arena wegen Ludus oder Gebautem weicht, entscheidet der Weltkern je Wegauftrag. Notausschalter ?ap3b=0 (auch ?ap=0, ?ap0=0, ?ap3=0).
// SD4 (22.12.2026): Anfrage „stadtbild“ des Hauptkerns (nur mit eigenem Ortskern): die ganze Stadt als ein Bild (stadt/speicher.js). Gemerkte Bilder kommen von hier, neue malt
// ein eigener Druckkern, damit Ortspläne und Wegsuche nicht warten.
// SD5b (22.12.2026): Alle Orte (nicht die Außenposten) bekommen den Plan aus stadt/plan.js (spielplan, altes Planformat): Laufwege, Sperrkarte, Straßenanschluss, Mini-Plan und das
// gemalte Bild kommen aus demselben Plan. Liegt Wasser im Ort, steht er auf Höhe des Wassers (sdHoehe). Scheitert der neue Plan, gilt für diesen Ort der alte. Notausschalter ?sd=0.
(function(){
'use strict';
var Q=self.location.search, eingebettet=!!self.AT3_ORTSKERN_EINGEBETTET, SD=!/[?&]sd=0/.test(Q);
// N7a4a2: im Weltkern eingebettet (AT3_ORTSKERN_SCHONEN) nur laden, was dort noch fehlt (Weltgenerator, Begehbarkeit und Natur des Weltkerns bleiben dieselben)
var DATEIEN=[['at3-64.js','AT3_64'],['baubild.js','AT3BAUBILD'],['baukasten.js','AT3_BAUKASTEN'],['weltgen.js','AT3WG'],['ortsnamen.js','AT3ORTSNAMEN'],['orte.js','AT3ORTE'],
 ['aussenposten.js','AT3POSTEN'],['ortsbild.js','AT3ORTSBILD'],['stadtliste.js','AT3_STADTLISTE'],['landwirtschaft.js','AT3LANDW'],['natur.js','AT3NATUR'],['begehbar.js','AT3BEGEH'],
 ['markt.js','AT3MARKT'],['stadtbild.js','AT3_STADTBILD'],['ortssperre.js','AT3ORTSSPERRE'],['ortsanschluss.js','AT3ORTSANSCHLUSS'],['ortswachstum.js','AT3WACHSTUM']];
importScripts.apply(self,DATEIEN.filter(function(d){return !(self.AT3_ORTSKERN_SCHONEN&&self[d[1]])}).map(function(d){return d[0]+Q}));
var G=self.AT3WG, OA=self.AT3ORTSANSCHLUSS, SB=self.AT3_STADTBILD, OB=self.AT3ORTSBILD, O=self.AT3ORTE, AP=self.AT3POSTEN, ON=self.AT3ORTSNAMEN, SL=self.AT3_STADTLISTE, LW=self.AT3LANDW, OS=self.AT3ORTSSPERRE;
var D=null, laden=null, A=null, seed=0, gen=-1, puffer=null, port=null, portW=null, schlange=[], laeuft=false, spaeter=[];
// N7c2 (Thomas 28.11.2026): Größe zur Spielzeit. Jede Anfrage bringt die Epoche mit (ep, ortswachstum.js; Plan vom Bildkern, Sperre vom Weltkern aus dem
// Fälligkeitstick des Wegauftrags), darum hängt jede Antwort nur an Seed, Ort und Epoche. Platz für die nächste Größe mit den echten Posten des Orts (mit Wasser,
// postenVon), einmal je Ort gemerkt. Stand gleich dem Grundstand → alles wie vorher (sig null). Posten, Straßen, Sitze bleiben bei der Grundgröße. ?n7c2=0 aus.
var WA=self.AT3WACHSTUM, N7C2=!/[?&]n7c2=0/.test(Q)&&!!WA&&!WA.AUS, GPL=new Map();
function gPlatz(k){var v=GPL.get(k);if(v!=null)return v;var L=postenVon(k),F=AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,O):null;
 v=WA.platz(AP,O.groesse(seed,A,k),L.map(function(q){return q.p}),OB.punkt(G,seed,A,k),F);GPL.set(k,v);return v}
function zstand(k,ep){if(!N7C2||!(ep>0))return null;var o=WA.ort(O,seed,A,k,gPlatz(k)),s=WA.stand(seed,o,ep);if(s.g===o.g0&&s.einw===o.einw0)return null;s.sig=s.g+'.'+s.einw;s.gPlatz=o.gPlatz;return s}
// N7c3 (Thomas 28.11.2026): erster Spieltag des Stands, wenn er sich zu Beginn der Epoche ep geändert hat (Baustelle im Bildkern, ortsbaustelle.js), sonst null
var N7C3=N7C2&&!/[?&]n7c3=0/.test(Q);
function bauSeit(k,ep){if(!N7C3||!(ep>0))return null;var o=WA.ort(O,seed,A,k,gPlatz(k)),s=WA.stand(seed,o,ep),v=WA.stand(seed,o,ep-1);return v.g!==s.g||v.einw!==s.einw?ep*WA.EPOCHE:null}
function gMax(k,ep){var g=O.groesse(seed,A,k),z=zstand(k,ep);return z&&z.g>g?z.g:g}   // Suchradius: größere von Grund- und Zeitgröße
function json(f){return fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function daten(){if(laden)return laden;
 laden=Promise.all(['gebaeude','rezepte','kulturen','religionen','landwirtschaft','waren','stufen','markt'].map(json)).then(function(r){
  var lwd=LW.daten(r[4],r[0],r[5],r[1]);SB.setzeDaten(r[0]);SB.setzeLandw(lwd);
  D={O:O,DD:O.daten(r[0],r[1],r[2]),SL:SL,SLD:SL.daten(r[0]),REL:r[3].religionen,KK:r[2].kulturkreise,WG:wg(r[5])};
  if(self.AT3MARKT){D.MK=self.AT3MARKT;D.LW=LW;D.MD=self.AT3MARKT.daten(r[7],r[5],lwd,r[1],r[6])}   // N7f2: Handelsmenge mit den Strömen des Markts (ortsbild.js handel)
  return D});return laden}
function wg(w){var m={};((w&&w.waren)||[]).forEach(function(x){if(x.gruppe)m[x.id]=x.gruppe});return m}   // N7f1: Ware → Warengruppe für die Marktstände
// N7a4a2: Kollisionstabelle der Kartei (hohe Dinge sperren) erst mit der ersten Sperrkarte
var kolL=null;function kol(){return kolL||(kolL=fetch('kartei/kollision.json'+Q).then(function(r){if(!r.ok)throw new Error('kollision '+r.status);return r.json()}))}
// Rohe Höhe am Ortspunkt (Weltfeld x, y): das Kartenstück dort einmal rechnen
function hoehe(x,y){puffer=puffer||new Uint8Array(G.GEL_BYTES);var cx=x>>6,cy=y>>6,b=G.ausschnitt(A,cx,cy,puffer);G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});
 return new Uint16Array(b.buffer,b.byteOffset,G.FELDER)[((y&63)<<6)|(x&63)]}
// Ein Ort: Wahl, Plan (mit Ausweich-Seeds und Ersatz), Lage, Höhe. Fehler → {fehler} (der Bildkern lässt den Ort dann einfach weg)
// N7a4a2: die letzten Pläne kurz gemerkt (höchstens PLM), damit Bild und Sperrkarte desselben Orts nur einmal geplant werden
var PLM=4, PLAN=new Map();
// N7a5a1 (Thomas 24.11.2026): Wassermaske aus der Welt je Ort (ortsbild.js wasserMaske) in opt.welt, vor dem Plan; der Plan nutzt sie ab N7a5a2. Notausschalter ?n7a5a1=0.
var N7A5A1=!/[?&]n7a5a1=0/.test(Q),N7A5A2=!/[?&]n7a5a2=0/.test(Q),N7A5A3A=!/[?&]n7a5a3a=0/.test(Q),N7A5A3B=!/[?&]n7a5a3b=0/.test(Q),N7A5A3B2=!/[?&]n7a5a3b2=0/.test(Q),N7A5A3C1=!/[?&]n7a5a3c1=0/.test(Q),N7A5A3C2=!/[?&]n7a5a3c2=0/.test(Q),N11B5=!/[?&]n11b5=0/.test(Q),N11B5B=!/[?&]n11b5b=0/.test(Q), MST={n:0,ms:0,maxMs:0,stuecke:0,bytes:0};
// N7a5b1 (Thomas 25.11.2026): Maske mit Weltwegen (Schicht w), daraus je Ort einmal der Anschluss der Weltstraßen an die Ausgänge (ortsanschluss.js, p.an);
// deckt die Maske Plan + Hangring nicht, wird sie einmal größer geholt. Notausschalter ?n7a5b1=0 (kein Anschluss, Weltwege wie vorher).
var N7A5B2=!/[?&]n7a5b2=0/.test(Q);var N7A5B2B=!/[?&]n7a5b2b=0/.test(Q);var N7A5B3=!/[?&]n7a5b3=0/.test(Q);var N7A5C=!/[?&]n7a5c=0/.test(Q);   // N7a5c: Höfe und Flur natürlich (stadtbild.js opt.flurNatur)
   // N7a5b3: Stichwege zu Feldern, leere Feldwege gekappt (stadtbild.js opt.feldAnschluss)
   // N7a5b2b: geschwungene Ausfallstraßen vor dem Ort und im Flurgürtel (stadtbild.js opt.schwungAussen)
   // N7a5b2a: geschwungene Wege in Weilern und Dörfern (stadtbild.js opt.schwung)
var N7A5B1=!/[?&]n7a5b1=0/.test(Q)&&!!OA, AST={n:0,ms:0,maxMs:0,eintraege:0,fehler:0};
function anschluss(p,k,w){if(!N7A5B1||!w.opt.welt)return;var t=performance.now();
 var RH=p.H?p.H.R:RAMPE;if(p.r.P.W+2*RH>w.opt.welt.N)w.opt.welt=maske(k,w,p.r.P.W+2*RH+32);
 try{var a=OA.rechnen(w.opt.welt,p.L,p.r.P,RH,G.GW*G.ZF);if(a.fehler){AST.fehler++;return}p.an={x0:a.x0,y0:a.y0,n:a.n,liste:a.liste};p.anSt=a.st;AST.eintraege=a.liste.length>>1}catch(e){AST.fehler++;return}
 var d=performance.now()-t;AST.n++;AST.ms=d;if(d>AST.maxMs)AST.maxMs=d}
function maske(k,w,nMin){var p=OB.punkt(G,seed,A,k),M=OB.wasserMaske(G,seed,A,k,w.roh.g,hoehe(p[0],p[1]),puffer,nMin,N7A5B1);MST.n++;MST.ms=M.ms;if(M.ms>MST.maxMs)MST.maxMs=M.ms;MST.stuecke=M.stuecke;MST.bytes=M.m.length;return M}
function planRoh(k,ep){if(SD){var ps=sdPlan(k,ep);if(ps)return ps}var zs=zstand(k,ep),hf=D&&D.handelFaktor?D.handelFaktor(k)||1:1,pk=zs?k+'|'+zs.sig:k;if(hf!==1)pk=pk+'|h'+hf;var p=PLAN.get(pk);if(p){PLAN.delete(pk);PLAN.set(pk,p);return p}var w=OB.wahl(seed,A,k,D,ON,zs);if(N7A5A1)w.opt.welt=maske(k,w);if(!N7A5A2)w.opt.weltwasser=false;if(!N7A5A3A)w.opt.stadtwasser=false;if(!N7A5A3B)w.opt.meerstadt=false;if(!N7A5A3B2)w.opt.meerhafen=false;if(!N7A5A3C1)w.opt.bergWasser=false;if(!N7A5A3C2)w.opt.anpassen=false;if(!N11B5)w.opt.flussbr=false;if(!N11B5B)w.opt.flussGleich=false;if(!N7A5B2)w.opt.schwung=false;if(!N7A5B2B)w.opt.schwungAussen=false;if(!N7A5B3)w.opt.feldAnschluss=false;if(!N7A5C)w.opt.flurNatur=false;var r=OB.planen(SB,w.opt);
 // N7a5a2: um das Wasser gewachsener Plan größer als die Maske (Plan + Hangring): Maske passend neu holen und neu planen (höchstens 2-mal, dann deckt sie)
 for(var mz=0;mz<2&&r.P.weltwasser&&w.opt.welt.wasser>0&&r.P.W+2*OB.MASKE_R>w.opt.welt.N;mz++){w.opt.welt=maske(k,w,r.P.W+2*OB.MASKE_R+32);r=OB.planen(SB,w.opt);MST.neu=(MST.neu|0)+1}p={w:w,r:r,L:OB.lage(G,seed,A,k,r.P)};p.h0=hoehe(p.L.punkt[0],p.L.punkt[1]);p.H=hangR(p.L.x0,p.L.y0,r.P.W,p.h0,RAMPE);anschluss(p,k,w);   // N7a7: Hangbreite vor dem Anschluss
 p.zs=zs;PLAN.set(pk,p);while(PLAN.size>PLM)PLAN.delete(PLAN.keys().next().value);return p}
function planen(k,ep){var t=performance.now(),q=planRoh(k,ep),w=q.w,r=q.r,L=q.L;
 var m={k:k,sd:!!q.sd,g:w.roh.g,sig:q.zs?q.zs.sig:null,einw:w.bilanz.einwohner,gPlatz:N7C2?gPlatz(k):null,ep:ep|0,name:w.name,P:r.P,lage:L,h0:q.h0,R:q.H.R,RS:q.H.RS,FS:q.H.FS,ersatz:r.ersatz||null,ausweich:r.ausweich||0,an:q.an||null,bau:bauSeit(k,ep),ms:performance.now()-t};   // N7c3: bau
 if(N7A3C1)m.mini=miniAus(q);return m}
// N7a3c1 (Thomas 25.11.2026): Mini-Plan der Fernstufen (ortsbild.js mini, W² Byte) aus dem Plan; jede Planantwort bringt ihn mit, ferne Orte fragen mit „mini“
// (Warteschlange hinter Sperre, Posten und Plan; gemerkter Plan PLAN, sonst planen). Notausschalter ?n7a3c1=0.
var N7A3C1=!/[?&]n7a3c1=0/.test(Q);
function miniAus(q){var P=q.r.P;if(q.sd)return sdMini(q);return{x0:q.L.x0,y0:q.L.y0,W:P.W,m:OB.mini(P,self.AT3_BAUKASTEN,self.AT3_64,OS&&OS.weltBodenP?OS.weltBodenP(P,q.L.x0,q.L.y0):null)}}
function miniPlanen(k,ep){var t=performance.now(),q=planRoh(k,ep),o=miniAus(q);o.k=k;o.g=q.w.roh.g;o.sig=q.zs?q.zs.sig:null;o.gPlatz=N7C2?gPlatz(k):null;o.ep=ep|0;o.ms=performance.now()-t;return o}
// N7a2c: Außenposten und Gehöfte des Orts k; Kennung je Posten = PK + k * 16 + n (getrennt von den Ortsnummern), scheitert ein Posten, fällt nur er weg
var PK=1048576;
// N7a5a2b (Thomas 25.11.2026): Wassermaske je Posten (Seite POSTEN_N um den Postenpunkt, deckt Plan 18 + Hangring 8 je Seite), nasse Posten mit der Wasserseite aus
// der Maske bzw. der Suche bis rund ±96 Felder (ortsbild.js wasserSuche). Kartenstücke dafür kurz gemerkt (höchstens STM), Höhe am Postenpunkt aus demselben Merker.
// Notausschalter ?n7a5a2b=0 (Posten wie vorher). Gleiches Ergebnis für Bild und Sperrkarte (beide über postenOpt).
var N7A5A2B=!/[?&]n7a5a2b=0/.test(Q)&&N7A5A2, POSTEN_N=40, STM=12, STK=new Map(), PNASS={fisher:1,'sea-fishery':1,'reed-cutter':1,'peat-cut':1,'salt-pan':1,'gold-wash':1},
 PMST={n:0,ms:0,maxMs:0,suchen:0,stuecke:0};
function stueck(cx,cy){var key=cx*8192+cy,b=STK.get(key);if(b){STK.delete(key);STK.set(key,b);return b}b=G.ausschnitt(A,cx,cy,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:cx,cy:cy,daten:b});
 PMST.stuecke++;STK.set(key,b);while(STK.size>STM)STK.delete(STK.keys().next().value);return b}
function hoeheS(x,y){var b=stueck(x>>6,y>>6);return new Uint16Array(b.buffer,b.byteOffset,G.FELDER)[((y&63)<<6)|(x&63)]}
// N7a7 (Thomas 26.11.2026): Hang wächst mit dem Gelände. Hangbreite R je Ort bzw. Posten einmal aus der Welt: größter Höhenunterschied zu h0 auf dem Ring im
// Abstand R um die Planfläche (jedes 2. Feld, Wasser zählt nicht), daraus R = Stufen + Saum (R0/4) + 1, mindestens R0 (24 bzw. 8), höchstens RMAX, bis es passt
// (höchstens 12 Runden). Bleibt am Ende mehr als RMAX nötig, FS = Felsstufe (Bild: Fels-Boden statt glatter Wand). Kartenstücke einmal je Rechnung (eigener kurzer Merker).
// Notausschalter ?n7a7=0 (feste 24 bzw. 8 Felder wie vorher). Gleicher Wert für Bild, Sperrkarte und Straßenanschluss.
var N7A7=!/[?&]n7a7=0/.test(Q), HST={n:0,ms:0,maxMs:0,gewachsen:0,fels:0,maxR:0};
function ringMax(x0,y0,W,d,h0,C){var WXf=G.GW*G.ZF,WYf=G.GH*G.ZF,m=0,a=x0-d,b=x0+W-1+d,c=y0-d,e=y0+W-1+d;
 function f(x,y){if(y<0||y>=WYf)return;x%=WXf;if(x<0)x+=WXf;var ck=(x>>6)*8192+(y>>6),s=C.get(ck);if(!s){s=G.ausschnitt(A,x>>6,y>>6,new Uint8Array(G.GEL_BYTES));G.gelaende({seed:seed,cx:x>>6,cy:y>>6,daten:s});C.set(ck,s)}var q=((y&63)<<6)|(x&63),bi=s[G.FELDER*2+q];if(bi<2||bi===10||bi===11)return;
  var h=new Uint16Array(s.buffer,s.byteOffset,G.FELDER)[q],u=h>h0?h-h0:h0-h;if(u>m)m=u}
 for(var x=a;x<=b;x+=2){f(x,c);f(x,e)}for(var y=c;y<=e;y+=2){f(a,y);f(b,y)}return m}
function hangR(x0,y0,W,h0,R0){if(!N7A7)return{R:R0,RS:R0,FS:false};var t=performance.now(),R=R0,FS=false,s=Math.ceil(R0/4)+1,C=new Map();   // C: Kartenstücke nur für diese Rechnung (jedes höchstens einmal)
 for(var n=0;n<12;n++){var need=Math.ceil(ringMax(x0,y0,W,R,h0,C)/64)+s;if(need<=R)break;if(need>RMAX){if(R===RMAX){FS=true;break}R=RMAX;continue}R=need}
 if(R===RMAX&&!FS&&Math.ceil(ringMax(x0,y0,W,R,h0,C)/64)+s>R)FS=true;
 var d=performance.now()-t;HST.n++;HST.ms=d;if(d>HST.maxMs)HST.maxMs=d;if(R>R0)HST.gewachsen++;if(FS)HST.fels++;if(R>HST.maxR)HST.maxR=R;return{R:R,RS:R0,FS:FS}}
function postenOpt(q){if(!N7A5A2B)return q.opt;var t=performance.now(),x=q.p.x,y=q.p.y,M=OB.wasserMaskeAm(G,seed,A,x,y,POSTEN_N,hoeheS(x,y),null,stueck),o=Object.assign({},q.opt,{welt:M});
 if(PNASS[q.opt.art]){var se=M.wasser?OB.maskeWasserSeite(M):null;if(!se){var su=OB.wasserSuche(G,A,x,y,stueck);PMST.suchen++;se=su.seite}if(se)o.wasser=se}
 var d=performance.now()-t;PMST.n++;PMST.ms=d;if(d>PMST.maxMs)PMST.maxMs=d;return o}
function postenPlanen(k){var t=performance.now(),w=OB.wahl(seed,A,k,D,ON),L=OB.posten(G,seed,A,k,D,AP,w,stueck),r=[];
 L.forEach(function(q,n){try{var P=SB.postenPlan(postenOpt(q)),La=OB.postenLage(G,q.p,P);var h0=hoehe(La.punkt[0],La.punkt[1]),H=hangR(La.x0,La.y0,P.W,h0,RAMPE_P);r.push({k:PK+k*16+n,ort:k,art:q.opt.art,P:P,lage:La,h0:h0,R:H.R,RS:H.RS,FS:H.FS})}catch(x){}});
 return{k:k,liste:r,ms:performance.now()-t}}
function antwort(m){if(m.art==='sperre'){if(portW)portW.postMessage(m);else if(self.AT3_ORTSKERN_ANTWORT)self.AT3_ORTSKERN_ANTWORT(m);return}   // N7a4a2: Sperrkarten an den Weltkern
 if(port)port.postMessage(m);else if(self.AT3_ORTSKERN_ANTWORT)self.AT3_ORTSKERN_ANTWORT(m)}

// ── N7a4a2 (Thomas 24.11.2026): Sperrkarten für die Wegsuche des Weltkerns ──
// Anfrage „sperre“ mit Fenster (Kartenstück cx0, cy0 links oben, FEN × FEN Stücke wie wegsuche.js). Antwort: alle Sperrkarten (ortssperre.js maske) der Orte und
// Außenposten, die das Fenster samt Hangring berühren, [{k, x0, y0, W, m, h0, R}] (N7a4b1: h0 Höhe des Ortspunkts, R Hangring), leer erlaubt. Gemerkt höchstens SP_MAX Byte (älteste fallen heraus), Postenpunkte je Ort (klein).
// Nur aus Seed und Ortsnummer: gleiche Karte auf jedem Gerät, darum gleiches Wegergebnis, egal wann sie ankommt.
var FEN=5, ST=64, WX=64*9600, SP_MAX=2*1048576, PWEIT=2600, SP=new Map(), SPB=0, PPT=new Map(), PPT_MAX=48, SPST={karten:0,ms:0,maxMs:0,anfragen:0};
function ab(d){d%=WX;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;return d}
function beruehrt(x0,y0,W,fx0,fy0,fn){var dx=ab(x0-fx0);return dx<fn&&dx+W>0&&y0<fy0+fn&&y0+W>fy0}
function gr(e){return e.m.length+(e.an?e.an.liste.byteLength:0)}
function merke(e){SP.set(e.sig?e.k+'|'+e.sig:e.k,e);SPB+=gr(e);while(SPB>SP_MAX&&SP.size>1){var a=SP.keys().next().value;SPB-=gr(SP.get(a));SP.delete(a)}return e}
function karte(k,bau,sk){sk=sk==null?k:sk;var e=SP.get(sk);if(e){SP.delete(sk);SP.set(sk,e);return e}var t=performance.now();e=bau();e.k=k;var d=performance.now()-t;SPST.karten++;SPST.ms=d;if(d>SPST.maxMs)SPST.maxMs=d;return merke(e)}
// Postenpunkte eines Orts ohne Plan (Plan erst, wenn der Posten das Fenster berührt)
function postenVon(k){var L=PPT.get(k);if(L){PPT.delete(k);PPT.set(k,L);return L}var w=OB.wahl(seed,A,k,D,ON);L=OB.posten(G,seed,A,k,D,AP,w,stueck);PPT.set(k,L);
 while(PPT.size>PPT_MAX)PPT.delete(PPT.keys().next().value);return L}
var PMAX=9;   // halbe Fläche des größten Postenplans (18 × 18, ortsflaeche.js PMAX)
var RAMPE=24, RAMPE_P=8, RMAX=128;   // N7a7: RMAX größte Hangbreite (Vorschlag Regel 11)   // N7a4b1: Hangring wie ortsflaeche.js RAMPE/RAMPE_P (Orte 24, Posten 8 Felder), damit die Wegsuche das eingeebnete Gelände sieht
function sperre(cx0,cy0,KOL,ep){var fx0=cx0*ST,fy0=cy0*ST,fn=FEN*ST,mx=fx0+(fn>>1),my=fy0+(fn>>1),R=[],zx,zy,zx0,zx1,zy0,zy1;SPST.anfragen++;
 // Orte: Grenze aussenposten.halb (jedes Ortsbild passt seit N7a1b hinein), dann genau mit der Planbreite
 zx0=Math.floor((fx0-600)/G.ZF);zx1=Math.floor((fx0+fn+600)/G.ZF);zy0=Math.max(0,Math.floor((fy0-600)/G.ZF));zy1=Math.min(G.GH-1,Math.floor((fy0+fn+600)/G.ZF));
 for(zy=zy0;zy<=zy1;zy++)for(zx=zx0;zx<=zx1;zx++){var X=((zx%G.GW)+G.GW)%G.GW,z=zy*G.GW+X;if(!(A.ort[z]&15))continue;var k=O.ortNr(A,z);if(k==null)continue;
  var p=G.ortPunkt(seed,A,X,zy),h=AP.halb(gMax(k,ep))+2+RMAX,dx=ab(p[0]-mx),dy=p[1]-my;if(Math.abs(dx)>h+(fn>>1)||Math.abs(dy)>h+(fn>>1))continue;
  var zs=zstand(k,ep),e=karte(k,function(){var q=planRoh(k,ep);return{x0:q.L.x0,y0:q.L.y0,W:q.r.P.W,m:OS.maske(q.r.P,KOL,q.w.opt,q.L.x0,q.L.y0),h0:q.h0,R:q.H.R,RS:q.H.RS,ww:q.r.P.weltwasser?1:0,sk:q.r.P.senke||null,an:q.an||null,sig:zs?zs.sig:null}},zs?k+'|'+zs.sig:k);   // N7c2: Karte je Ort und Stand   // N7a4b1: Höhe des Ortspunkts und Hang
  if(beruehrt(e.x0-e.R,e.y0-e.R,e.W+2*e.R,fx0,fy0,fn))R.push(e)}
 // Außenposten und Gehöfte: Orte im Umkreis PWEIT, Postenpunkt nahe genug → Plan und Karte
 zx0=Math.floor((fx0-PWEIT)/G.ZF);zx1=Math.floor((fx0+fn+PWEIT)/G.ZF);zy0=Math.max(0,Math.floor((fy0-PWEIT)/G.ZF));zy1=Math.min(G.GH-1,Math.floor((fy0+fn+PWEIT)/G.ZF));
 for(zy=zy0;zy<=zy1;zy++)for(zx=zx0;zx<=zx1;zx++){var X2=((zx%G.GW)+G.GW)%G.GW,z2=zy*G.GW+X2;if(!(A.ort[z2]&15))continue;var k2=O.ortNr(A,z2);if(k2==null)continue;
  var p2=G.ortPunkt(seed,A,X2,zy);if(Math.abs(ab(p2[0]-mx))>PWEIT+(fn>>1)||Math.abs(p2[1]-my)>PWEIT+(fn>>1))continue;
  postenVon(k2).forEach(function(q,n){if(Math.abs(ab(q.p.x-mx))>PMAX+2+RMAX+(fn>>1)||Math.abs(q.p.y-my)>PMAX+2+RMAX+(fn>>1))return;
   var e2;try{e2=karte(PK+k2*16+n,function(){var o=postenOpt(q),P=SB.postenPlan(o),La=OB.postenLage(G,q.p,P);var h0=hoehe(La.punkt[0],La.punkt[1]),H=hangR(La.x0,La.y0,P.W,h0,RAMPE_P);return{x0:La.x0,y0:La.y0,W:P.W,m:OS.maske(P,KOL,o,La.x0,La.y0),h0:h0,R:H.R,RS:H.RS,ww:P.weltwasser?1:0,sk:P.senke||null}})}catch(x){return}   // scheitert ein Posten, fällt nur er weg (wie postenPlanen)
   if(beruehrt(e2.x0-e2.R,e2.y0-e2.R,e2.W+2*e2.R,fx0,fy0,fn))R.push(e2)})}
 rastSperre(fx0,fy0,fn,R);   // N7e2b: Rastplätze und Fährhütten (k ab RK, nach allen Orten und Posten)
 arenaSperre(fx0,fy0,fn,R);   // AP3b: Arena-Parks (k ab AK, nach den Rastplätzen)
 R.sort(function(a,b){return a.k-b.k});return R}
// ── N7e2b: Rastplätze und Fährhütten in der Sperrkarte ──
var N7E2B=!/[?&](n7e2b|n7e1|n5d)=0/.test(Q), RAST_MS=8, RK=1e12, RPJ=null, RPO=null, RST={netzMs:0,netzSchritte:0,plaetze:0,ms:0,maxMs:0};
function rastDateien(){if(!N7E2B)return false;try{if(!self.AT3STRASSEN)importScripts('strassen.js'+Q);if(!self.AT3HERRSCHAFT)importScripts('herrschaften.js'+Q);
  if(!self.AT3RAST)importScripts('rastplatz.js'+Q);if(!self.AT3FAEHRE)importScripts('faehre.js'+Q)}catch(x){N7E2B=false;return false}
 if(self.AT3STRASSEN.AUS){N7E2B=false;return false}return true}
// Straßennetz der Welt (strassen.js) in Zeitanteilen zu ms (null = fertig rechnen). true = fertig oder nicht gebraucht.
function rastNetz(ms){if(!N7E2B||!A||!A.kanten||!rastDateien())return true;var SN=self.AT3STRASSEN,t=performance.now();
 if(A._n5d&&A._n5d.seed===seed&&A._n5d.fertig)RPJ=A._n5d;if(!RPJ||RPJ.A!==A||RPJ.seed!==seed)RPJ=SN.start(seed,A,O,self.AT3HERRSCHAFT);
 var f=RPJ.fertig||SN.weiter(RPJ,ms);RST.netzMs+=performance.now()-t;RST.netzSchritte++;
 if(f&&!A._n5d){try{Object.defineProperty(A,'_n5d',{value:RPJ,configurable:true,writable:true})}catch(x){}}return f}
function rSicht(p){return p._s||(p._s={H:new Uint16Array(p.buffer,p.byteOffset,4096),B:new Uint8Array(p.buffer,p.byteOffset+8192,4096),W:new Uint8Array(p.buffer,p.byteOffset+12288,4096)})}
function rStufe(h){h=(h-2048)>>6;return h<0?0:h}   // wie bodenbild.js stufe
function rStueck(cx,cy){return cy<0||cy>=4800?null:stueck(((cx%9600)+9600)%9600,cy)}
function rastPlaetze(){if(!N7E2B||!rastNetz(null)||!N7E2B||!RPJ)return null;
 if(!RPO||RPO.A!==A||RPO.J!==RPJ)RPO=self.AT3RAST.neu({G:G,A:A,J:RPJ,HALT:self.AT3STRASSEN.HALT,seed:seed,sicht:rSicht,stufe:rStufe,stueck:rStueck,kartei:function(){return null},ZEICHEN:'',faehre:self.AT3FAEHRE});
 return RPO}
// Karten der Plätze, die das Fenster berühren: {k, x0, y0, W, m} mit m = W² × K_GESPERRT (Wände braucht es nicht, das ganze Feld ist zu)
function rastSperre(fx0,fy0,fn,R){var P=rastPlaetze();if(!P)return;var t=performance.now(),L=P.rechtecke(fx0,fy0,fn);
 for(var i=0;i<L.length;i++){var l=L[i];R.push({k:RK+l.y*WX+l.x,x0:l.x,y0:l.y,W:l.w,m:new Uint8Array(l.w*l.w).fill(OS.K_GESPERRT),rast:l.id})}
 RST.plaetze+=L.length;var d=performance.now()-t;RST.ms=d;if(d>RST.maxMs)RST.maxMs=d}
// ── AP3b: Arena-Parks in der Sperrkarte ── Lage je Stadt einmal (arenaplatz.js merkt sie), nur Städte, deren Erdzelle das Fenster berührt
var AP3B=!/[?&](ap|ap0|ap3[ab]?)=0(&|$)/.test(Q), AK=3e12, APL=null, APST={fenster:0,karten:0,ms:0,maxMs:0};
function arenen(){if(!AP3B||!A)return null;if(APL&&APL.A===A&&APL.seed===seed)return APL.Z;
 try{if(!self.AT3ARENAPARK)importScripts('arenapark.js'+Q);if(!self.AT3ARENAPLATZ)importScripts('arenaplatz.js'+Q)}catch(x){AP3B=false;return null}
 APL={A:A,seed:seed,Z:self.AT3ARENAPLATZ.neu({G:G,A:A,seed:seed,stufe:rStufe})};return APL.Z}
function arenaSperre(fx0,fy0,fn,R){var Z=arenen();if(!Z)return;var t=performance.now(),AP_=self.AT3ARENAPLATZ,L=Z.um(((fx0%WX)+WX)%WX,fy0,fn,AP_.RAMPE+AP_.RAND);
 for(var i=0;i<L.length;i++){var e=AP_.karte(L[i]);e.k=AK+L[i].k;R.push(e)}
 APST.fenster++;APST.karten+=L.length;var d=performance.now()-t;APST.ms+=d;if(d>APST.maxMs)APST.maxMs=d}
// Eine Anfrage nach der anderen; zwischen zwei Plänen kommen neue Nachrichten (Vergessen, neue Welt) dran
function weiter(){if(laeuft||!schlange.length)return;laeuft=true;setTimeout(function(){laeuft=false;
 // SD5b: neue Ortspläne lassen der Karte kurz den Vortritt, das Stadtbild zu bestellen; solange der Speicher gefragt wird, warten sie. Sperrkarten (die Welt wartet) nie
 var a0=schlange[0];if(SD&&!eingebettet&&a0&&!a0.s&&a0.k!=null){if(SDOFFEN>0)return;var wz=SDWARTE-(performance.now()-(a0.seit||(a0.seit=performance.now())));if(wz>0){setTimeout(weiter,wz);return}}
 var a=schlange.shift();if(!a)return;
 if(a.gen!==gen||!A){weiter();return}
 if(a.s&&!rastNetz(RAST_MS)){schlange.unshift(a);weiter();return}   // N7e2b: Straßennetz erst fertig rechnen (in Zeitanteilen), dann die Sperre
 if(a.s){Promise.all([daten(),kol()]).then(function(r){var m;try{var t=performance.now(),L=sperre(a.cx0,a.cy0,r[1],a.ep|0);m={art:'sperre',gen:a.gen,id:a.id,liste:L,ms:performance.now()-t}}
   catch(e){m={art:'sperre',gen:a.gen,id:a.id,fehler:String(e&&e.message||e)}}antwort(m);weiter()},
  function(e){antwort({art:'sperre',gen:a.gen,id:a.id,fehler:'daten: '+(e&&e.message||e)});weiter()});return}   // N7a4a2
 if(a.mini){daten().then(function(){var m;try{m=miniPlanen(a.k,a.ep|0)}catch(e){m={k:a.k,fehler:String(e&&e.message||e)}}m.art='mini';m.gen=a.gen;antwort(m);weiter()},
  function(e){antwort({art:'mini',gen:a.gen,k:a.k,fehler:'daten: '+(e&&e.message||e)});weiter()});return}   // N7a3c1
 var p=a.k<0,k=p?-a.k-1:a.k;   // N7a2c: negative Nummer = Posten des Orts
 daten().then(function(){var m;try{m=p?postenPlanen(k):a.pruef&&(function(){var z=zstand(k,a.ep|0);return(z?z.sig:null)===(a.sig||null)})()?{k:k,gleich:true}:planen(k,a.ep|0)}catch(e){m={k:k,fehler:String(e&&e.message||e)}}m.art=p?'posten':'plan';m.gen=a.gen;antwort(m);weiter()},
  function(e){antwort({art:p?'posten':'plan',gen:a.gen,k:k,fehler:'daten: '+(e&&e.message||e)});weiter()})},0)}
function nachricht(d){
 if(d.art==='welt'){if(d.gen===gen&&A&&(d.seed>>>0)===seed)return;   // N7a4a2: dieselbe Welt von Karte und Weltkern nur einmal
  gen=d.gen;seed=d.seed>>>0;A=d.ans||G.ansicht(d.buf.buffer);schlange.length=0;PLAN.clear();SP.clear();SPB=0;PPT.clear();STK.clear();GPL.clear();SDALT.clear();daten();
  var sp=spaeter;spaeter=[];sp.forEach(function(q){if(q.gen===gen)nachricht(q)})}
 else if(d.art==='sperre'){if(d.gen!==gen||!A){if(d.gen>gen||!A){spaeter.push(d);if(spaeter.length>64)spaeter.shift()}return}   // N7a4a2: Welt noch nicht da → warten
  for(var s0=0;s0<schlange.length;s0++)if(schlange[s0].s&&schlange[s0].id===d.id)return;
  var n0=0;while(n0<schlange.length&&schlange[n0].s)n0++;schlange.splice(n0,0,{s:true,id:d.id,cx0:d.cx0,cy0:d.cy0,gen:d.gen,ep:d.ep|0});weiter()}   // vor Posten und Ortspläne: die Welt wartet darauf
 else if(d.art==='portWelt'){portW=d.port;if(portW)portW.onmessage=function(e){nachricht(e.data)}}
 else if(d.art==='plan'||d.art==='posten'){if(d.gen!==gen)return;if(d.art==='plan')EPK.set(d.k,d.ep|0);   // LW6: Epoche je Ort merken
 var q=d.art==='posten'?-d.k-1:d.k;for(var i=0;i<schlange.length;i++)if(schlange[i].k===q&&!schlange[i].mini){if(q>=0){schlange[i].ep=d.ep|0;schlange[i].pruef=!!d.pruef&&schlange[i].pruef!==false;schlange[i].sig=d.sig}return}if(q<0)schlange.unshift({k:q,gen:d.gen});else{var n1=0;while(n1<schlange.length&&!schlange[n1].mini)n1++;schlange.splice(n1,0,{k:q,gen:d.gen,ep:d.ep|0,pruef:!!d.pruef,sig:d.sig})}weiter()}   // N7c2: Epoche, Prüfauftrag (gleich → kurze Antwort)   // N7a2c: Posten (winzig) vor die Ortspläne
 else if(d.art==='mini'){if(d.gen!==gen||!N7A3C1)return;for(var i2=0;i2<schlange.length;i2++)if(schlange[i2].mini&&schlange[i2].k===d.k)return;schlange.push({k:d.k,gen:d.gen,mini:true,ep:d.ep|0});weiter()}   // N7a3c1: ganz hinten
 else if(d.art==='vergiss'){var s=new Set(d.liste||[]);schlange=schlange.filter(function(a){return a.mini||!s.has(a.k)})}
 else if(d.art==='port'){port=d.port;port.onmessage=function(e){nachricht(e.data)}}
 else if(d.art==='stadtbild')stadtbild(d);else if(d.art==='stadtbildLass'){if(DRU)DRU.lass(d.id)}   // SD4
 else if(d.art==='stadtwege')stadtwege(d)}   // LW6: Stadtplan, Sperrkarte und Ziele für die Stadtbewohner (Hauptkern, stadtleben.js)
// LW6 (10.12.2026): Anfrage „stadtwege“ des Hauptkerns (nur mit eigenem Ortskern): Sperrkarte (ortssperre.js maske, dieselbe gemerkte Karte wie für die Wegsuche) und Ziele
// (stadtwege.js ziele) des Plans, den auch der Bildkern zeigt (Epoche aus der letzten Plan-Anfrage des Bildkerns für diesen Ort). Einmal je Ort und Stand. Notausschalter ?lw6=0.
var EPK=new Map(),LW6=!/[?&]lw6=0/.test(Q);
function stadtwege(d){if(!LW6||eingebettet)return;var k=d.k|0;if(!A||(d.gen!=null&&d.gen!==gen)){self.postMessage({art:'stadtwege',id:d.id,k:k,fehler:'welt'});return}
 Promise.all([daten(),kol()]).then(function(r){var m;try{var ep=EPK.has(k)?EPK.get(k):(d.ep|0),zs=zstand(k,ep),t=performance.now(),q=planRoh(k,ep);
   var e=karte(k,function(){return{x0:q.L.x0,y0:q.L.y0,W:q.r.P.W,m:OS.maske(q.r.P,r[1],q.w.opt,q.L.x0,q.L.y0),h0:q.h0,R:q.H.R,RS:q.H.RS,ww:q.r.P.weltwasser?1:0,sk:q.r.P.senke||null,an:q.an||null,sig:zs?zs.sig:null}},zs?k+'|'+zs.sig:k);
   if(!self.AT3STADTWEGE)importScripts('stadtwege.js'+Q);var Z=self.AT3STADTWEGE.ziele(q.r.P,e.m);
   m={art:'stadtwege',id:d.id,k:k,gen:gen,sig:zs?zs.sig:null,x0:e.x0,y0:e.y0,W:e.W,m:e.m.slice(),Z:Z,name:q.w.name,ms:performance.now()-t}}
  catch(x){m={art:'stadtwege',id:d.id,k:k,fehler:String(x&&x.message||x)}}self.postMessage(m,m.m?[m.m.buffer]:[])},function(x){self.postMessage({art:'stadtwege',id:d.id,k:k,fehler:String(x&&x.message||x)})})}
// ── SD4: Stadt als ein Bild ── Dateien erst bei Bedarf: hier nur, was Speicher und Plan brauchen (SDPLAN), den Rest lädt der Druckkern (alle=true: ohne ihn hier)
// Anfrage {art:'stadtbild', id, k, ep, gen, neu, rand}. Antworten {art:'stadtbild', was:'beginn'|'plan'|'bild'|'abgelegt'|'gehalten'|'fehler', id, k, …} (Kopf von stadt/speicher.js)
var DRU=null,SDOFFEN=0,SDWARTE=60,SDLANG=2500,SDDA={},SDPLAN=['rechner.js','umland.js','gewerbe.js','wege.js','plan.js','speicher.js'],SDST={n:0,ms:0,maxMs:0,fehler:0,text:''},SDALT=new Set();
function sdHole(L){L=L.filter(function(f){return !SDDA[f]});if(L.length){importScripts.apply(self,L.map(function(f){return 'stadt/'+f+Q}));L.forEach(function(f){SDDA[f]=1})}}
function stadtDateien(alle){sdHole(['grund.js']);sdHole(SDPLAN);if(alle)sdHole(self.AT3STADT.DATEIEN);return self.AT3STADT}
// Auftrag eines Orts, mit der Wassermaske der Welt (nMin: mindestens so breit). ohne = ohne Maske (Schlüssel des Speichers)
function stadtAuftrag(k,ep,nMin,ohne){var ST=stadtDateien(),zs=zstand(k,ep),w0=OB.wahl(seed,A,k,D,ON),w=zs?OB.wahl(seed,A,k,D,ON,zs):w0,z=w0.roh.zonen,b=D.DD.zon[z[0]&&z[0][0]];
 var a=ST.auftragAus(k,b==='snow'||b==='ice'?'snow':OB.biomVon(z,D.DD.zon,false),w,zs?w0:null),p=OB.punkt(G,seed,A,k);if(!ohne)a.welt=OB.wasserMaske(G,seed,A,k,w0.roh.g,hoehe(p[0],p[1]),puffer,nMin,true);
 Object.defineProperty(a,'_w',{value:w,enumerable:false});return a}
// Höhe, auf der die Stadt steht: der Ortspunkt, mit Wasser im Ort die mittlere Höhe des nächsten Wassers (Bild und Weltwasser liegen dann genau aufeinander)
function sdHoehe(k,M){var p=OB.punkt(G,seed,A,k),h=hoehe(p[0],p[1]);if(!M||!M.wasser)return h;var N=M.N,c=N>>1,L=[],q,WXf=G.GW*G.ZF,WYf=G.GH*G.ZF;
 for(q=0;q<N*N;q++)if(M.m[q]&3){var dx=q%N-c,dy=((q/N)|0)-c;L.push([dx*dx+dy*dy,q])}if(!L.length)return h;L.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
 if(Math.sqrt(L[0][0])>AP.halb(O.groesse(seed,A,k))*.7)return h;var ST_=new Set(),V=[],s=Math.max(1,Math.floor(Math.min(L.length,1600)/64));
 for(q=0;q<L.length&&q<1600;q+=s){var f=L[q][1],X=p[0]+f%N-c,Y=p[1]+((f/N)|0)-c;if(Y<0||Y>=WYf)continue;X=((X%WXf)+WXf)%WXf;var ck=(X>>6)*8192+(Y>>6);if(!ST_.has(ck)){if(ST_.size>=6)continue;ST_.add(ck)}V.push(hoeheS(X,Y))}
 if(!V.length)return h;V.sort(function(a,b){return a-b});var hw=V[V.length>>1];return Math.abs(hw-h)>64*40?h:hw}
// Der neue Plan eines Orts in der Form von planRoh ({w, r:{P}, L, h0, H, an}), dazu SP = Plan zum Malen und auf = Auftrag für den Druckkern. null = alter Plan
function sdPlan(k,ep){var zs=zstand(k,ep),pk='sd|'+k+(zs?'|'+zs.sig:''),p=PLAN.get(pk);if(p){PLAN.delete(pk);PLAN.set(pk,p);return p}if(SDALT.has(pk))return null;var t=performance.now();
 try{var ST=stadtDateien(),a=stadtAuftrag(k,ep),P=ST.planFuer(a),R=ST.spielplan(P);
  for(var n=0;n<2&&R.W+2*OB.MASKE_R>a.welt.N;n++){a=stadtAuftrag(k,ep,R.W+2*OB.MASKE_R+32);P=ST.planFuer(a);R=ST.spielplan(P)}
  var dr=sdDach(a.stil);R.bauten.forEach(function(b){b.dachR=dr});var w={roh:a._w.roh,name:a._w.name,bilanz:a._w.bilanz,opt:Object.assign({},a._w.opt,{welt:a.welt})};
  p={sd:true,w:w,r:{P:R,ersatz:null,ausweich:0},L:OB.lage(G,seed,A,k,R),SP:P,auf:a,zs:zs};p.h0=P.wasserErsatz?hoehe(p.L.punkt[0],p.L.punkt[1]):sdHoehe(k,a.welt);p.H=hangR(p.L.x0,p.L.y0,R.W,p.h0,RAMPE);
  if(!P.wasserErsatz)anschluss(p,k,w)
 }catch(x){SDALT.add(pk);SDST.fehler++;SDST.text=k+': '+(x&&x.message||x);if(typeof console!=='undefined')console.warn('Stadtplan',SDST.text);return null}
 var d=performance.now()-t;SDST.n++;SDST.ms=d;if(d>SDST.maxMs)SDST.maxMs=d;PLAN.set(pk,p);while(PLAN.size>PLM)PLAN.delete(PLAN.keys().next().value);return p}
// Dachreihe der Palette zum Baustil (Mini-Plan der Fernstufen, GK-Karte), dieselbe Farbe wie im Ersatzplan
function sdDach(stil){var C=self.AT3_64,f=self.AT3STADT.DACH[stil];if(f==null)f=30;for(var r=C.START.length-1;r>0;r--)if(C.REIHEN[r]&&C.START[r]<=f)return r;return 0}
// Mini-Plan der Fernstufen aus dem neuen Plan: Umland (u) zeigt die Welt
function sdMini(q){var P=q.r.P,W=P.W,m=OB.mini(P,self.AT3_BAUKASTEN,self.AT3_64,null);for(var i=0;i<W*W;i++){var c=P.zellen.charAt(i);if((c==='u'||c==='g'||c==='x'&&P.weltwasser)&&m[i]>127)m[i]=255}return{x0:q.L.x0,y0:q.L.y0,W:W,m:m}}
function stadtbild(d){var k=d.k|0,nr=d.id,SDbegonnen=false;
 function s(m,t){if((m.art==='plan'||m.art==='bild'&&m.quelle!=='alt'||m.art==='gehalten'||m.art==='fehler')&&SDbegonnen)frei();m.was=m.art;m.art='stadtbild';m.id=nr;m.k=k;m.gen=d.gen;if(eingebettet){if(self.AT3_ORTSKERN_ANTWORT)self.AT3_ORTSKERN_ANTWORT(m,t)}else self.postMessage(m,t||[])}
 function f(x){s({art:'fehler',text:String(x&&x.message||x)})}
 if(!SD||!A||(d.gen!=null&&d.gen!==gen)){if(SD)s({art:'fehler',text:'welt'});return}
 // Ortspläne warten, bis die Stadt zu sehen ist (gemerktes Bild oder Ersatzplan), höchstens SDLANG: erst sehen, dann laufen
 SDOFFEN++;SDbegonnen=true;var los=false;setTimeout(frei,SDLANG);function frei(){if(!los){los=true;SDOFFEN--;weiter()}}
 daten().then(function(){var ST=stadtDateien(),ep=d.ep!=null?d.ep|0:EPK.get(k)|0,zs=zstand(k,ep),p=OB.punkt(G,seed,A,k),g0=gen;
  if(!DRU)DRU=ST.druckerei('stadt/speicher.js'+Q,function(){stadtDateien(true)});
  // Nicht im Speicher: Der Druckkern plant und malt, dieser Kern rechnet gleichzeitig denselben Plan für die Laufwege
  return DRU.frage(stadtAuftrag(k,ep,0,true),seed,nr,s,!!d.neu,{kopf:{x:p[0],y:p[1],sig:zs?zs.sig:null},rand:!!d.rand,
   genau:function(breite){if(g0!==gen)throw new Error('welt');var a=stadtAuftrag(k,ep,breite);return{o:a,mit:{stufe:Math.max(0,(sdHoehe(k,a.welt)-2048)>>6)}}}})}).catch(f)}
self.AT3ORTSKERN={SD:SD,sdPlan:sdPlan,sdHoehe:sdHoehe,sdStand:function(){return SDST},stadtDateien:stadtDateien,stadtAuftrag:stadtAuftrag,nachricht:nachricht,planRoh:planRoh,planen:planen,miniPlanen:miniPlanen,postenPlanen:postenPlanen,postenOpt:postenOpt,PK:PK,daten:daten,sperre:sperre,kol:kol,stand:function(){return{karten:SP.size,bytes:SPB,ms:SPST.ms,maxMs:SPST.maxMs,gebaut:SPST.karten,anfragen:SPST.anfragen,masken:MST.n,maskeMs:MST.ms,maskeMaxMs:MST.maxMs,maskeStuecke:MST.stuecke,maskeBytes:MST.bytes,anschluss:AST.n,anschlussMs:AST.ms,anschlussMaxMs:AST.maxMs,anschlussFehler:AST.fehler,postenMasken:PMST.n,postenMaskeMs:PMST.ms,postenMaskeMaxMs:PMST.maxMs,postenSuchen:PMST.suchen,postenStuecke:PMST.stuecke,hang:HST.n,hangMs:HST.ms,hangMaxMs:HST.maxMs,hangGewachsen:HST.gewachsen,hangFels:HST.fels,hangMaxR:HST.maxR,rast:N7E2B?{plaetze:RST.plaetze,ms:RST.ms,maxMs:RST.maxMs,netzMs:RST.netzMs,netzSchritte:RST.netzSchritte,netz:!!(RPJ&&RPJ.fertig)}:null,arena:AP3B?APST:null}},rastPlaetze:rastPlaetze,RK:RK,AK:AK,hangR:hangR,RMAX:RMAX};
if(!eingebettet)self.onmessage=function(e){nachricht(e.data)};
})();
