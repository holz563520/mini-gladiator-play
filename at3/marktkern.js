// WAS DIE DATEI TUT: Marktkern von Arena Theory 3.0 (Schritt N15a). Eigener Hintergrundkern, der die Märkte aller Orte reihum Tag für Tag rechnet (markt.js)
// und beim Antippen eines Orts dessen Markt meldet. Bekommt von der Karte (weltkarte.js) die Erde (eigene Kopie wie der Ortskern) und den Spieltag; ohne zweiten
// Hintergrundkern lädt der Bildkern diese Datei eingebettet und rechnet in seinen Pausen (Regel 13). Nachrichten: welt {gen, seed, buf}, spieltag {tag},
// frage {id, k} → markt {id, k, tag, gruppen, waren}. Arbeit in Zeitanteilen von SCH ms: je Ort einmal die Ströme (Ortsbilanz, Landwirtschaft, Platz wie im
// Bildkern, rund 0,4 ms), danach je Spieltag und Ort rund 0,3 µs. Einwohner zur Spielzeit wie im Bildkern (ortswachstum.js mit dem Platz aus aussenposten.js).
// Kein Spielzufall, nichts gespeichert: gleicher Seed + gleicher Spieltag = gleicher Markt auf jedem Gerät; nach dem Laden wird reihum aufgeholt.
// Notausschalter ?n15a=0 (Karte startet ihn nicht, keine Marktzeile); ?n7c2=0 rechnet ohne Wachstum (Faktor 1).
// N15b1 Händler (handel.js): alle Orte gehen im Gleichschritt Tag für Tag (Ankunft, Markttag, Abfahrten der Handels- und Versorgungsreisen aus N13b, Rückfahrten),
// zuerst werden alle Orte einmal vorbereitet. Netz und Fahrten wie im Weltkern (wegsuche.netzBauen, reisen.dauer, reisegruende.fahrten). Antwort „markt“ trägt
// je Gruppe ein/aus und handel {zoll, satz, …}. Notausschalter ?n15b=0: alter Ablauf ohne Händler (jeder Ort für sich, wie N15a).
// N15b2a: Frage ladung {id, liste} (flach [Heimatort, Grund, Los, Rück, Abfahrt, von, nach]* der echten Reisen aus dem Weltkern) → markt {id, tag, ladung: [… je Reise
// null oder {st, von, nach, vonName, nachName, waren, menge, zoll}]}; beantwortet wie frage erst nach dem Aufholen (höchstens WARTE ms Wartezeit).
// N15b2c2: Marktstand im Spielstand. sichern {id} → markt {id, sicher: Stand oder null}: rechnet den angefangenen Spieltag zu Ende (Tagesgrenze) und packt Markt
// (markt.sichern) und Händler (handel.sichern); laden {stand}: Stand merken, nach dem Vorbereiten aller Orte einsetzen (statt von Tag 0 aufzuholen), dann ab dem
// gespeicherten Tag weiter. Passt der Stand nicht (anderer Seed, andere Ortszahl, kaputt), wird wie bisher von Tag 0 aufgeholt. Notausschalter ?n15b2c2=0.
// N12b2a: Einkauf des Parks. einkauf {id, zellen, waren} → markt {id, tag, preise: [{zelle, k, b, p, v, g}]} (Orte über ihre Erdzelle, nur vorbereitete;
// fehlt ein Ort, steht er nicht in der Liste); ekKauf {l: [zelle, Ware, Menge]*} senkt den Vorrat (markt.ekKauf). Notausschalter ?n12b2=0 (keine Antwort).
// N10d2b: raub {id, schl} (Schlüssel einer echten Reise wie bei ladung) → markt {id, tag, raub: {waren, wert, an} oder null}; die Ladung kommt am Ziel nicht an.
// N10d2b2: sabotage {id, k, l} → markt {id, tag, sab: {n, weg, wert} oder null} (sabotageAn).
// N15c: Stadtrechnung (stadtrechnung.js) am Haken M.nach: Antwort „markt“ trägt stadt {staende, laune, arbeit, elend, vices}, Spielstand mit dem Marktstand (o.s). ?n15c=0 aus.
// N16b: hebel mit op rinfo, mono, maut, sperre, gpreis, gmenge, gziel, einzug (hebel-n16b.js): Monopol, Zoll und Sperre, Gilde; Aufkaufen mit Gildenrabatt. ?n16b=0 aus.
// N16a: hebel {id, op, k, kid (Kennung von Betrieb oder Versteck), …} → markt {id, tag, heb} (hebelAn): Wirtschaft manipulieren (aufkaufen, verkaufen, überschwemmen, Betriebe, künstlicher Mangel). ?n16a=0 aus.
// N16c: hebel {id, h, …} → markt {id, tag, hebel} (hebel-n16c.js): h vorschau {k, e, tage} · sabotage {k, a speicher|brunnen, g} · mode {zelle, ruhm, g} ·
// buecher {l} · nachbarn {k} (I16b Lügenbücher) · geruecht {k, a, g} · geruechte {k} · ziele {schl} · umleiten {schl, ziel} · umgeleitet {schl}; Zustand mit dem Marktstand (o.hb). Notausschalter ?n16c=0.
// PM2 (Intrigenplaner): hebel {…, pm: Kennung, pz: {z Ziel, ab, n, je, c, bis}, orte} → markt {id, tag, pm: Antwort} (pmAn): ein Auftrag von Cassian Voss, je Kennung genau einmal; die letzten 64 Kennungen samt Antwort liegen
// im Marktstand (o.pm). pm null = noch nicht so weit, noch einmal fragen; {nein:1} = abgelehnt. An jedem betroffenen Ort läuft der Schattenmarkt aus I16b ohne seinen Eingriff mit, ein Topf je Ziel deckelt den Vorteil des Spielers. Ohne pm alles wie bisher.
// N15d2: Preisverlauf je Ort und Spieltag (preise.js, Ring der letzten 30 Tage, nur mit Händlern); Antwort „markt“ trägt verlauf, Schildart „preis:<Gruppe>“. ?n15d2=0 aus.
// N15b2c: Nachricht echt {buf} (flach [Heimatort, Grund, Los, Ziel, Ankunft, Abfahrt der Rückreise]* aus dem Weltkern) verlegt Rückfahrten und Ladung (handel.echt).
// B11d: Ereignisse (ortsereignisse.js, daten/ortsereignisse.json) am Haken M.ere; Antworten „markt“ tragen er {id, wo, rest}. ?b11=0 aus.
// T6d: ferne Tierbestände (tierbestand.js): Tierereignisse in den Ortsbilanzen, Rudel an NPC-Karawanen (H.rudel), Antworten „markt“ tragen tb [Stufe je Gruppe]. ?t6d=0 aus.
(function(){
'use strict';
var Q=self.location.search, eingebettet=!!self.AT3_MARKTKERN_EINGEBETTET;
var DATEIEN=[['weltgen.js','AT3WG'],['ortsnamen.js','AT3ORTSNAMEN'],['orte.js','AT3ORTE'],['aussenposten.js','AT3POSTEN'],['landwirtschaft.js','AT3LANDW'],
 ['ortswachstum.js','AT3WACHSTUM'],['markt.js','AT3MARKT']];
importScripts.apply(self,DATEIEN.filter(function(d){return !self[d[1]]}).map(function(d){return d[0]+Q}));
var G=self.AT3WG, ON=self.AT3ORTSNAMEN, O=self.AT3ORTE, AP=self.AT3POSTEN, LW=self.AT3LANDW, WA=self.AT3WACHSTUM, MK=self.AT3MARKT;
var N15B=!/[?&]n15b=0/.test(Q);var N15B2C=!/[?&]n15b2c=0/.test(Q);var N15B2C2=!/[?&]n15b2c2=0/.test(Q),LADE=null,SFORM=1;   // N15b2c: echte Ankunft und Rast (aus: wieder geschätzt wie N15b2a)
if(N15B)importScripts.apply(self,[['wegsuche.js','AT3WEG'],['reisen.js','AT3REISEN'],['reisegruende.js','AT3REISEGRUND'],['handel.js','AT3HANDEL']].filter(function(d){return !self[d[1]]}).map(function(d){return d[0]+Q}));
var N15E4=!/[?&]n15e4=0/.test(Q);   // N15e4a
var N15C=!/[?&]n15c=0/.test(Q);if(N15C&&!self.AT3STADTR)importScripts('stadtrechnung.js'+Q);var SR=N15C?self.AT3STADTR:null,SD=null,S=null;
var N15E2=N15C&&!/[?&]n15e2=0/.test(Q);if(N15E2&&!self.AT3VERBOTE)importScripts('verbote.js'+Q);var VBM=N15E2?self.AT3VERBOTE:null;   // N15e2a: Verbote je Stadt (verbote.js), ?n15e2=0 aus   // N15c: Stufen, Elendsviertel, Vices (stadtrechnung.js)
var N16C=!/[?&]n16c=0/.test(Q);if(N16C&&!self.AT3HEBEL16C)importScripts('hebel-n16c.js'+Q);var HBM=N16C?self.AT3HEBEL16C:null,HB=null;   // N16c: Hebel des Spielers
var SU=self.AT3WEG,RS=self.AT3REISEN,RG=self.AT3REISEGRUND,HA=self.AT3HANDEL;
var N15D1=N15B&&!/[?&]n15d1=0/.test(Q),HW=null,PXY=null;if(N15D1){try{if(!self.AT3HWEGE)importScripts('handelswege.js'+Q);HW=self.AT3HWEGE}catch(x){HW=null}}   // N15d1: Handelswege (handelswege.js)
var N15D2=N15B&&!/[?&]n15d2=0/.test(Q),PR=null,VL=null;if(N15D2){try{if(!self.AT3PREISE)importScripts('preise.js'+Q);PR=self.AT3PREISE}catch(x){PR=null}}   // N15d2: Preisverlauf und Preisschilder (preise.js)
function pkt(k){if(!PXY||PXY.length!==2*n)PXY=new Float64Array(2*n).fill(NaN);if(PXY[2*k]!==PXY[2*k]){var z=A.orte[k]&0xffffff,p=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0);PXY[2*k]=p[0];PXY[2*k+1]=p[1]}return PXY}
var N7C2=!/[?&]n7c2=0/.test(Q)&&!!WA&&!WA.AUS, SCH=eingebettet?2:4;   // eingebettet im Bildkern kürzere Anteile
var B11=!/[?&]b11=0/.test(Q);if(B11&&!self.AT3EREIGNIS)importScripts('ortsereignisse.js'+Q);var OE=B11?self.AT3EREIGNIS:null,OED=null,OEZ=null;   // B11d: Ereignisse in den Ortsbilanzen (ortsereignisse.js)
var T6D=!/[?&]t6d=0/.test(Q);if(T6D&&!self.AT3TIERBESTAND){try{importScripts('tierbestand.js'+Q)}catch(x){T6D=false}}var TB=T6D?self.AT3TIERBESTAND||null:null,TBJ=null,TBD=null,TBZ=null;   // T6d: ferne Tierbestände
var A=null, seed=0, gen=-1, MD=null, PD=null, laden=null, M=null, OO=null, n=0, ZIEL=0, cur=0, timer=0, fragen=[], ST={orte:0,flussMs:0,maxOrtMs:0,tagMs:0,maxSchMs:0,runden:0};
var HD=null,H=null,RW=null,T=0,PH=0,ck=0,ANK=false;   // N15b1: Händlerzustand; T = nächster Spieltag, PH 0 vorbereiten, 1 Markttag, 2 Abfahrten
function json(f){return fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function daten(){if(laden)return laden;
 laden=Promise.all(['gebaeude','rezepte','kulturen','landwirtschaft','waren','stufen','markt'].concat(N15B?['handel']:[]).map(json)).then(function(r){
  PD=O.daten(r[0],r[1],r[2]);MD=MK.daten(r[6],r[4],LW.daten(r[3],r[0],r[4],r[1]),r[1],r[5]);if(N15B)HD=HA.daten(r[7],MD);
  if(SR)return Promise.all(['stadtrechnung','vices'].concat(VBM?['verbote']:[]).map(json)).then(function(q){SD=SR.daten(q[0],q[1],MD,r[1]);if(VBM&&q[2]){SD.VB=VBM.daten(q[2],SD.V);SD.VB.f=VBM}return MD},function(){SD=null;return MD});return MD},function(e){laden=null;throw e});
 if(HBM)laden=laden.then(function(md){return json('hebel-n16c').then(function(j){HB=HBM.daten(j,MD);return md},function(){HB=null;return md})});
 if(TB)laden=laden.then(function(md){return Promise.all(['tierbestand','tiere','tierkatalog'].map(json)).then(function(q){TBJ=q[0];TBD=TB.daten(q[0],TB.arten(q[1],q[2],/[?&]t4=0/.test(Q)));return md},function(){TBJ=TBD=null;return md})});   // T6d
 if(OE)laden=laden.then(function(md){return json('ortsereignisse').then(function(j){OED=OE.daten(j,MD,TBJ);return md},function(){OED=null;return md})});return laden}
function ereNeu(){OEZ=null;TBZ=TBD&&A&&A.bio?TB.neu(TBD,seed,A,G.GW):null;if(!OE||!OED||!M)return;OEZ=OE.neu(OED,seed,A,n,M,function(k){var r=O.roh(seed,A,k,ON);return{g:r.g,leit:O.bilanz(seed,r,PD).leit.map(function(l){return l.id})}},G.GW);M.ere=function(k,t){return OE.wirkung(OEZ,k,t)};if(TBZ)TB.anOE(TBZ,OEZ)}   // B11d, T6d
function stadtNeu(){S=null;if(!SR||!SD||!M)return;S=SR.neu(SD,n);M.nach=function(k){SR.bis(SD,S,M,k)}}   // N15c: Stadtrechnung hängt am Markttag (markt.bis)
function antwort(m){if(eingebettet){if(self.AT3_MARKTKERN_ANTWORT)self.AT3_MARKTKERN_ANTWORT(m)}else self.postMessage(m)}
// Ort vorbereiten: Ströme aus der Grundbilanz, Ortsdaten fürs Wachstum (Platz wie bildkern.js gpl)
function bereit(k){if(M.hat[k])return;var r=O.roh(seed,A,k,ON),b=O.bilanz(seed,r,PD),fl=MK.fluss(MD,LW,b);MK.setze(MD,M,k,fl);if(S){SR.setze(SD,S,k,b,fl);if(SD.VB)VBM.vorab(SD.VB,S,k,SD.NV,VBM.herrschaft(A,k),seed)}   // N15e2a: Bann von vornherein
 if(!N7C2){OO[k]=null;return}
 var gP;try{var z=A.orte[k]&0xffffff,P0=G.ortPunkt(seed,A,z%G.GW,(z/G.GW)|0),F2=AP.fremde?AP.fremde(seed,A,k,G.ortPunkt,O):null;
  gP=WA.platz(AP,r.g,AP.posten(seed,b,AP.umgebung(seed,A,k),PD,P0,F2),P0,F2)}catch(x){gP=r.g}
 OO[k]=WA.ort(O,seed,A,k,gP)}
function faktor(k,ep){var o=OO[k];if(!o||!(ep>0))return 1;return WA.stand(seed,o,ep).einw/o.einw0}
function vor(k){bereit(k);MK.bis(MD,M,k,ZIEL,faktor,WA?WA.EPOCHE:10)}
// Reihum: jeder Ort bis zum heutigen Spieltag, in Zeitanteilen; Fragen gehen vor
function weiter(){if(timer||!M)return;timer=setTimeout(lauf,0)}
function nameVon(k){try{return O.roh(seed,A,k,ON).name}catch(x){return '?'}}
function antwortLadung(f,g){if(!H)return antwort({art:'markt',id:f.id,gen:g,fehler:'aus'});var L=HA.ladung(HD,MD,M,H,RS,T,f.liste||[]),nm={};
 L.forEach(function(e){if(!e)return;e.vonName=nm[e.von]||(nm[e.von]=nameVon(e.von));e.nachName=nm[e.nach]||(nm[e.nach]=nameVon(e.nach))});
 antwort({art:'markt',id:f.id,gen:g,tag:T,ladung:L})}
// N7f3: Schilder der Weltkarte (Knopf „Markets“): je Ort der Liste die Hauptware (Gruppe mit dem größten Angebot heute) und ihre Preis-Ampel, eine Sammelfrage
// für alle Orte im Bild. Antwort schilder: [k, Gruppe, Ampel, Preisfaktor]* flach; Orte ohne Angebot fehlen. Ohne Händler (?n15b=0) wird jeder Ort zuerst nachgerechnet.
var SCHILD_MAX=256,N15E2B=!/[?&]n15e2b=0/.test(Q);   // N15e2b: Notausschalter Bann-Siegel auf den Marktschildern
function antwortSchilder(f,g){if(f.sart==='sucht')return schilderSucht(f,g);if(PR&&typeof f.sart==='string'&&f.sart.indexOf('preis:')===0)return schilderPreis(f,g);var L=[],G=M.NG,BN=N15E2B&&S&&SD&&SD.VB&&S.ban?[]:null;for(var i=0;i<f.schild.length&&i<SCHILD_MAX;i++){var k=f.schild[i]|0;if(k<0||k>=n)continue;if(!H)vor(k);else if(!M.hat[k])continue;
  var o=k*G,b=-1,bv=0;for(var q=0;q<G;q++){var a=M.an[o+q];if(a>bv){bv=a;b=q}}if(b<0)continue;var p=M.p[o+b];L.push(k,MD.GR[b].id,MK.ampel(MD.MJ,p),Math.round(p*100)/100);
  if(BN){var nb=0;for(var v=0,vo=k*SD.NV;v<SD.NV;v++)if(S.ban[vo+v])nb++;if(nb)BN.push(k,nb)}}   // N15e2b: Banne je Ort (Zahl der gebannten Vices)
 antwort({art:'markt',id:f.id,gen:g,tag:H?T:ZIEL,schilder:L,bann:BN})}
// N15d2: Schildart „preis:<Gruppe>“: Preisfaktor, Ampel und Trend der gewählten Gruppe je Ort
function schilderPreis(f,g){var L=[],q=MD.gi[f.sart.slice(6)];if(q!=null)for(var i=0;i<f.schild.length&&i<SCHILD_MAX;i++){var k=f.schild[i]|0;if(k<0||k>=n)continue;if(!H)vor(k);else if(!M.hat[k])continue;
  var x=PR.schild(VL,MK,MD,M,k,q);L.push(k,x[0],x[1],x[2])}
 antwort({art:'markt',id:f.id,gen:g,tag:H?T:ZIEL,schilder:L})}
// N10d2b2: Sabotage-Folgen im Marktkern. l = Einträge {w: Ware | g: Gruppe | geb: Gebäudeart, a: Anteil in % (negativ), t: Tage} oder {weg: [[Ware, Menge]]} (Überfall am Außenposten).
// Ware: der Anteil ihres heutigen Angebots im Ort; Gruppe: der Anteil des Gruppenangebots; Gebäudeart: der Anteil dessen, was ein Gebäude dieser Art je Tag macht. Ab dem
// laufenden Spieltag des Orts für t Tage (markt.sabotage); bleibt mit dem Marktstand (N15b2c2). Rückgabe {n: Einträge, weg: [[Ware, Menge]], wert}.
function sabotageAn(k,l){var r={n:0,weg:[],wert:0},G=M.NG,o=k*G,von=M.tag[k],fl=null;
 l.forEach(function(e){if(!e||typeof e!=='object')return;var a=-(+e.a||0)/100,t=Math.max(0,Math.min(60,e.t|0));
  if(Array.isArray(e.weg)){e.weg.slice(0,8).forEach(function(x){var g=MD.wg[x[0]];if(g==null)return;var m=MK.vorratWeg(M,k,g,+x[1]||0);if(m>0){r.weg.push([x[0],m]);r.wert+=m*((MD.W[x[0]]&&MD.W[x[0]].preis)||1)*M.p[o+g]}});return}
  if(!(a>0)||!t)return;if(a>1)a=1;
  if(e.w!=null){if(!fl)fl=MK.fluss(MD,LW,O.bilanz(seed,O.roh(seed,A,k,ON),PD));var x=fl.waren[e.w],g=MD.wg[e.w];if(x&&g!=null&&MK.sabotage(M,k,g,a*x.an,von,von+t))r.n++}
  else if(e.g!=null){var q=MD.gi[e.g];if(q!=null&&MK.sabotage(M,k,q,a*M.an[o+q],von,von+t))r.n++}
  else if(e.geb!=null){var B=MK.gebAus(MD,String(e.geb)),S={};Object.keys(B).forEach(function(w){var g=MD.wg[w];S[g]=(S[g]||0)+B[w]});Object.keys(S).forEach(function(g){if(MK.sabotage(M,k,+g,a*S[g],von,von+t))r.n++})}});
 ST.sab=(ST.sab|0)+r.n;return r}
// N16a Wirtschaft manipulieren. Preise wie der Einkauf (Grundpreis der Ware × Faktor ihrer Gruppe); große Mengen bewegen den Preis: Kauf zum Mittel aus heutigem Preis und
// dem Zielpreis nach dem Kauf (höchstens teurer), Verkauf zum Mittel mit dem Zielpreis danach (höchstens billiger). Betriebe = Leitgebäude der Ortsbilanz (rezepte.json).
// Rechnet nur auf Anfrage für einen Ort (eine Handvoll Gruppen und Gebäude), nichts je Tag außer den kleinen Listen in markt.js.
var N16A=!/[?&]n16a=0/.test(Q);
var N16B=N16A&&!/[?&]n16b=0/.test(Q);if(N16B&&!self.AT3HEBEL16B)importScripts('hebel-n16b.js'+Q);var HB16=N16B?self.AT3HEBEL16B:null;   // N16b: Monopol, Zoll und Sperre, Gilde (hebel-n16b.js)
function fl16(k){return MK.fluss(MD,LW,O.bilanz(seed,O.roh(seed,A,k,ON),PD))}

function wPreis(k,w){var g=MD.wg[w],W=MD.W[w];if(g==null||!W)return null;var o=k*M.NG+g,f=M.f[k];return{g:g,b:W.preis||1,p:M.p[o],v:M.v[o],an:M.an[o]*f,be:M.be[o]*f}}
// I16b: Handelt der Spieler selbst, wo eines seiner Lügenbücher den Preis verschoben hat, zählt der schlechtere Preis; nur Kauf und Verkauf geben bis zum Deckel des Buchs etwas ab
function wEhrlich(k,w,kauf){var x=wPreis(k,w);return x&&HBM?HBM.ehrlich(M,k,x,kauf):x}
function zielNach(x,dv){return MK.ziel(MD.MJ,Math.max(0,x.v+dv),x.an,x.be)}
function hebelInfo(k){var r=O.roh(seed,A,k,ON),b=O.bilanz(seed,r,PD),fl=MK.fluss(MD,LW,b),t=M.tag[k],W=[],B=[];
 Object.keys(fl.waren).forEach(function(w){var x=wPreis(k,w);if(!x)return;var e=fl.waren[w];W.push({id:w,name:MD.W[w].name,g:MD.GR[x.g].id,b:x.b,p:Math.round(x.p*1000)/1000,v:Math.floor(x.v),an:e.an*M.f[k],be:e.be*M.f[k],
  zKauf:Math.round(zielNach(x,-x.v)*1000)/1000,zFlut:Math.round(zielNach(x,x.be*10)*1000)/1000})});
 W.sort(function(a,c){return(c.be+c.an)-(a.be+a.an)||(a.id<c.id?-1:1)});
 (b.leit||[]).forEach(function(l){var R=MK.gebAus(MD,l.id),aus=[],wert=0,basis=0,pm=9;Object.keys(R).forEach(function(w){var x=wEhrlich(k,w,true);if(!x)return;aus.push([w,R[w]]);wert+=R[w]*x.b*x.p;basis+=R[w]*x.b;if(x.p<pm)pm=x.p});
  if(aus.length)B.push({typ:l.id,name:l.name,n:l.n|0,aus:aus,wert:wert,basis:basis,pmin:Math.round(pm*1000)/1000})});
 return{k:k,tag:t,name:r.name,waren:W.slice(0,16),betriebe:B.slice(0,12),verstecke:MK.verstecke(M,k).map(function(v){var p=pEhrlich(k,v.g);return{id:v.id,g:MD.GR[v.g].id,m:v.m,bis:v.bis,p0:v.p0,p:p,gewinn:Math.floor(v.m*MD.GR[v.g].basis*Math.max(0,p-v.p0))}}),
  flut:gid(MK.zufuhrAktiv(M,k,t)),sab:gid(MK.sabAktiv(M,k,t))}}
function pEhrlich(k,g){var o=k*M.NG+g,x={g:g,p:M.p[o],v:M.v[o]};return HBM?HBM.ehrlich(M,k,x,false).p:x.p}
function gid(o){var r={};Object.keys(o).forEach(function(g){r[MD.GR[+g].id]=o[g]});return r}
var PM13=/[?&]pm13=1\b/.test(Q);   // PM13: Reisezeit der Karren mit Hebelware (hebel.js), Tempo 1 wie fuhren.js
function hebelAn(d){var k=d.k|0,op=d.op;if(!M||k<0||k>=n)return null;if(!H)vor(k);if(!M.hat[k]||(H&&PH===0))return null;
 if(op==='info')return hebelInfo(k);
 if(op==='weg'){if(!PM13)return null;var WG={};(Array.isArray(d.von)?d.von.slice(0,16):[]).forEach(function(v){v=v|0;if(v<0||v>=n)return;var dw=H&&RS&&v!==k?RS.dauer(v,k,1):null;WG[v]={t:dw?dw.t:-1,name:nameVon(v)}});return{k:k,w:WG}}
 if(op==='angebot'){var AG={k:k,tag:M.tag[k],mj:{sollTage:MD.MJ.sollTage,elast:MD.MJ.elast,pMin:MD.MJ.pMin,pMax:MD.MJ.pMax},w:{}};(Array.isArray(d.l)?d.l.slice(0,16):[]).forEach(function(w){var y=wEhrlich(k,String(w),false);if(y)AG.w[String(w)]=y});return AG}   // RZ7 (raubmarkt.js): was op verkauf heute zahlen würde, ändert nichts
 if(HB16&&HB16.OPS[op]){if(H)H.r16M=M;return HB16.an({M:M,MK:MK,MD:MD,H:H,HA:HA,A:A,n:n,wPreis:function(k,w){return wEhrlich(k,w,true)},fluss:fl16,name:nameVon},d)}   // N16b
 var x=d.w!=null?wPreis(k,String(d.w)):null,bu=x&&HBM&&M.bu&&M.bu.length>0,br=bu?HBM.rest(M,k,x.g):0,m=Math.max(0,+d.m||0),t=M.tag[k];
 if(op==='kauf'){if(!x||!(m>0))return null;var mm=Math.min(m,Math.max(0,Math.floor(x.v)));if(!(mm>0))return{m:0,gold:0};var rb=HB16?HB16.rabatt(M,k,x.g):0,rbE=M.pmz&&rb>0?pmRabatt(k,x.g):rb,kostV=function(x,q,e){return Math.ceil(q*x.b*(x.p+Math.max(x.p,zielNach(x,-q)))/2*(1-(e?rbE:rb)))},xe=bu&&HBM.schatten(M,k,x)||x,kost=function(q){var c=kostV(x,q);return xe===x?c:Math.max(c,Math.ceil(kostV(xe,q,1)-br))};   // N16b: bestochene Gilde verkauft billiger
 
  var gm=d.gmax!=null?Math.max(0,+d.gmax||0):Infinity;if(kost(mm)>gm){var lo=0,hi=mm;for(var it=0;it<24&&hi-lo>1;it++){var mi=Math.floor((lo+hi)/2);if(kost(mi)<=gm)lo=mi;else hi=mi}mm=lo;if(!(mm>0))return{m:0,gold:0,arm:1}}   // gmax: höchstens so viel Gold
  if(xe!==x)HBM.verbrauche(M,k,x.g,kostV(xe,mm,1)-kost(mm));var z=Math.max(x.p,zielNach(x,-mm));MK.vorratWeg(M,k,x.g,mm);return{m:mm,gold:kost(mm),p:x.p,ziel:z,rabatt:rb}}
 if(op==='verkauf'||op==='dazu'){if(!x||!(m>0))return null;var z2=Math.min(x.p,zielNach(x,m)),vg=Math.floor(m*x.b*(x.p+z2)/2);
  if(bu&&op==='verkauf'){var xv=HBM.schatten(M,k,x);if(xv){var ve=Math.floor(m*x.b*(xv.p+Math.min(xv.p,zielNach(xv,m)))/2);vg=Math.min(vg,Math.floor(ve+br));HBM.verbrauche(M,k,x.g,vg-ve)}}
  MK.vorratDazu(M,k,x.g,m);return{m:m,gold:op==='dazu'?0:vg,p:x.p,ziel:z2}}
 if(op==='flut'){var tg=Math.max(1,Math.min(30,d.t|0));if(!x||!(m>0))return null;if(!MK.zufuhr(M,k,x.g,m/tg,t,t+tg))return null;var dump=Math.max(0.1,Math.min(1,+d.dump||0.5));
  return{m:m,bis:t+tg,gold:Math.floor(m*x.b*(bu?HBM.ehrlich(M,k,x,false).p:x.p)*dump),p:x.p,ziel:zielNach(x,x.be*tg)}}
 if(op==='halten'){var L=[];(Array.isArray(d.l)?d.l.slice(0,6):[]).forEach(function(e){var g=MD.wg[String(e[0])];if(g!=null&&+e[1]>0)L.push([g,+e[1]])});MK.halten(M,k,d.kid|0,L);return{ok:1,n:L.length}}
 if(op==='mangel'){if(!x)return null;var a=Math.max(0,Math.min(0.9,+d.anteil||0)),tg2=Math.max(1,Math.min(30,d.t|0)),mv=Math.floor(x.v*a);if(!(mv>0))return{m:0};
  var gm=MK.verstecken(M,k,x.g,mv,t+tg2,d.kid|0);return{m:gm,bis:t+tg2,p:x.p,ziel:zielNach(x,-gm),wert:Math.floor(gm*x.b*x.p)}}
 if(op==='beute'){var V=MK.versteckHolen(M,d.kid|0);if(!V)return null;var gr=MD.GR[V.g],p=pEhrlich(V.k,V.g);MK.vorratDazu(M,V.k,V.g,V.m);   // freigegeben: Ware zum heutigen Preis auf den Markt, Spieler bekommt (Anteil vom) Aufschlag
  return{m:V.m,g:gr.id,gold:Math.floor(V.m*gr.basis*Math.max(0,p-V.p0)),p:p,p0:V.p0}}
 return null}
// N15e5: Weltkarten-Schalter „Addiction“: Schilder mit Abhängigen in % und häufigstem Vice (Ampel cheap < 2 %, fair < 8 %, dear ab 8 %; Vorschlag); Statistik je Herrschaft und Welt
function schilderSucht(f,g){var L=[];if(S)for(var i=0;i<f.schild.length&&i<SCHILD_MAX;i++){var k=f.schild[i]|0;if(k<0||k>=n)continue;if(!H)vor(k);else if(!M.hat[k])continue;
  var x=SR.schild(SD,S,M,k);if(!x||x.v<0||x.p<0.05)continue;L.push(k,x.name+' '+(x.p<10?Math.round(x.p*10)/10:Math.round(x.p))+'%',x.p<2?'cheap':x.p<8?'fair':'dear',Math.round(x.p*10)/10)}
 antwort({art:'markt',id:f.id,gen:g,tag:H?T:ZIEL,schilder:L})}
function antwortSuchtStat(d){var st=null;if(M&&S&&SR.stat){var t0=performance.now();st=SR.stat(SD,S,M,d.welt?null:Array.prototype.slice.call(d.ks||[],0,20000),nameVon);st.ms=performance.now()-t0;ST.suchtStat=(ST.suchtStat|0)+1}
 antwort({art:'markt',id:d.id,gen:gen,tag:H?T:ZIEL,stat:st})}
// N17a Einflusskarte (einfluss.js): Liste je Stufe einmal je Spieltag (und je Plätze bei „You“), Seite sortiert, Namen nur für die Seite. Einwohner zur Spielzeit
// wie das Wachstum (ortswachstum.js), Reichtum = Warenvorrat × Grundpreis × Marktpreis, Truppen = Garnisonen. Notausschalter ?n17a=0.
var EIL=null;
function antwortEinfluss(d){var r=null;try{if(A&&!/[?&]n17a=0/.test(Q)){if(!self.AT3EINFLUSS)importScripts('einfluss.js'+Q);if(!self.AT3HERRSCHAFT)importScripts('herrschaften.js'+Q);
 var EF=self.AT3EINFLUSS,HRm=self.AT3HERRSCHAFT,s=d.s|0,tag=H?T:ZIEL,pl=Array.isArray(d.plaetze)?d.plaetze.slice(0,64):[],key=gen+'|'+s+'|'+tag+'|'+JSON.stringify(pl),t0=performance.now();
 if(!EIL||EIL.key!==key){var si=O.sitze(A),NG=M?M.NG:0;
  var Li=EF.liste(A,s,{plaetze:pl,sitze:si,HR:HRm,groesse:function(k){return O.groesse(seed,A,k)},
   leute:function(k){var o=OO&&OO[k];if(o)return M&&M.ep[k]>0?WA.stand(seed,o,M.ep[k]).einw:o.einw0;return O.grundEinw(seed,A.orte[k]&0xffffff,O.groesse(seed,A,k))},
   reich:function(k){if(!M||!M.hat[k]||!MD)return 0;var w=0;for(var g=0;g<NG;g++)w+=M.v[k*NG+g]*MD.GR[g].basis*M.p[k*NG+g];return w}});
  EIL=Li?{key:key,Li:Li,sum:EF.summe(Li),ms:performance.now()-t0}:null}
 if(EIL){var hs=A.hs,nm=function(c){return ON.name(seed,c&0xffffff,c>>>24,A.vk)},P=EF.seite(EIL.Li,d.sort,d.seite,d.gross,!!d.ab);
  var ein=function(e){var x={id:e.id,fl:e.fl,orte:e.orte,leute:e.leute,reich:e.reich,truppen:e.truppen,sitz:e.sitz,k:e.k,p:e.p};
   if(e.u>=0){x.e=HRm.einheit(hs,A.vk,e.u);x.e.sitzName=e.sitz>=0&&e.sitz<n?nm(A.orte[e.sitz]):''}else if(e.k>=0)x.name=nm(A.orte[e.k]);
   if(e.sitz>=0&&e.sitz<n){var c=A.orte[e.sitz]&0xffffff;x.x=(c%G.GW+.5)*1024;x.y=(Math.floor(c/G.GW)+.5)*1024}return x};
  r={s:s,tag:tag,seed:seed,n:P.n,seite:P.seite,seiten:P.seiten,sort:P.sort,rang0:P.rang0,E:P.E.map(ein),sum:EIL.sum,msListe:EIL.ms};
  var wu=d.wahlU==null?-1:d.wahlU|0;if(d.wahl>0||wu>=0){var e0=null;for(var i=0;i<EIL.Li.E.length;i++){var ee=EIL.Li.E[i];if(d.wahl>0?ee.id===(d.wahl|0):ee.u===wu||ee.k===(d.wahlK==null?-2:d.wahlK|0)){e0=ee;break}}
   if(e0){var W=ein(e0),u0=e0.u>=0?e0.u:e0.k>=0&&hs.ort[e0.k]?hs.ort[e0.k]-1:-1;W.rang=EF.rang(EIL.Li,e0.id,d.sort);
    if(u0>=0){W.kette=HRm.info(hs,A.vk,A.orte,u0,seed,ON);if(e0.u>=0)W.kette.shift()}else W.kette=[];
    if(e0.u>=0){var T=hs.tab,K=[];for(var u=0;u<hs.zahl[0];u++)if(T[u*4]-1===e0.u){var ke=HRm.einheit(hs,A.vk,u);ke.sitzName=nm(A.orte[T[u*4+1]]);K.push(ke)}W.kinder=K.slice(0,40);W.kinderN=K.length}
    r.wahl=W}}}}}catch(x){ST.einflussFehler=String(x&&x.message||x);r=null}
 if(r)ST.einfluss=(ST.einfluss|0)+1;antwort({art:'markt',id:d.id,gen:gen,einfluss:r})}
var EKA=!/[?&]n12b2=0/.test(Q),ZK=null;
function kVon(z){if(!ZK){ZK=new Map();for(var i=0;i<n;i++)ZK.set(A.orte[i]&0xffffff,i)}var k=ZK.get(z);return k==null?-1:k}
// N15e3a: Problemwert je Ware (stadtrechnung.js, 0–100) für die Apotheke; ohne Stadtrechnung oder keine Vice-Ware 0
function pwVon(k,W){return W.map(function(w){if(!S||!SD||!S.pw)return 0;for(var v=0;v<SD.NV;v++)if(SD.V[v].ware===w)return Math.round(S.pw[k*SD.NV+v])|0;return 0})}
// N15e3a: Bann je Ware aus N15e2a (stadtrechnung.js S.ban: 1 Problem, 2 von vornherein), 0 = frei; die Apotheke verkauft Medizin dann teurer
function bnVon(k,W){return W.map(function(w){if(!S||!SD||!S.ban||!SD.VB)return 0;for(var v=0;v<SD.NV;v++)if(SD.V[v].ware===w)return S.ban[k*SD.NV+v]|0;return 0})}
// B8: zahlungskräftige Einwohner aus der laufenden Ortsbilanz (mit Wachstum), die Ärmsten zählen halb; -1 ohne Stadtrechnung
function ewVon(k){if(!S||!S.ini[k])return -1;var o=k*6,s=0;for(var i=0;i<6;i++)s+=Math.max(0,S.je[o+i]*(i?1:.5));return Math.round(s*M.f[k])}
function antwortEinkauf(f,g){var L=[];f.zellen.forEach(function(z){var k=kVon(z);if(k<0)return;if(!H)vor(k);else if(!M.hat[k])return;var I=MK.ekInfo(MD,M,k,f.waren);I.zelle=z;I.k=k;I.pw=pwVon(k,f.waren);I.bn=bnVon(k,f.waren);I.ew=ewVon(k);if(OEZ){I.er=OE.info(OEZ,k,H?T:ZIEL);if(I.er)I.name=nameVon(k)}L.push(I)});
 antwort({art:'markt',id:f.id,gen:g,tag:H?T:ZIEL,preise:L})}
function kaufen(l){if(!M||!Array.isArray(l))return;for(var i=0;i+2<l.length;i+=3){var k=kVon(l[i]|0);if(k<0)continue;if(!H)vor(k);if(+l[i+2]<0){var vg=MD.wg[String(l[i+1])];if(vg!=null)MK.vorratDazu(M,k,vg,-l[i+2])}else ST.ekKauf=(ST.ekKauf||0)+MK.ekKauf(MD,M,k,String(l[i+1]),+l[i+2])}}
function antwortMarkt(f,g){if(f.ek)return antwortEinkauf(f,g);if(f.liste)return antwortLadung(f,g);if(f.schild)return antwortSchilder(f,g);var I=MK.info(MD,M,f.k),r=O.roh(seed,A,f.k,ON),fl=MK.fluss(MD,LW,O.bilanz(seed,r,PD));
 I.art='markt';I.id=f.id;I.gen=g;if(OEZ)I.er=OE.info(OEZ,f.k,M.tag[f.k]);if(TBZ)I.tb=TB.info(TBZ,f.k,M.tag[f.k]);if(S)I.stadt=SR.info(SD,S,M,f.k);I.waren=MK.details(MD,M,f.k,fl).slice(0,12);I.stufe=fl.stufe;if(VL)I.verlauf=PR.verlauf(VL,MD,f.k);   // N15d2: Preiskurve
 if(H){var X=HA.info(HD,MD,H,f.k);I.gruppen.forEach(function(x){var e=X.gruppen[x.id];x.ein=e?e.ein:0;x.aus=e?e.aus:0});delete X.gruppen;I.handel=X}antwort(I)}
// N15b1: Gleichschritt. Erst alle Orte vorbereiten (PH 0), dann je Spieltag T: Ankunft, Markttag aller Orte (PH 1), Abfahrten Ort für Ort (PH 2), Rückfahrten.
// Fragen werden erst nach dem Vorbereiten beantwortet (sonst hinge das Ergebnis vom Zeitpunkt der Frage ab), möglichst nach dem Aufholen bis zum heutigen Tag;
// dauert das länger als WARTE ms, zeigt die Antwort den Stand des zuletzt fertigen Tags (tag in der Antwort).
var WARTE=1500;
// Ein kleiner Arbeitsschritt des Gleichschritts; false = nichts zu tun (heute schon gerechnet). An jeder Tagesgrenze wird ein geladener Stand eingesetzt (N15b2c2).
function sauber(){return PH===1&&cur===0&&!ANK}
function einSchritt(){
 if(LADE&&sauber())einsetzen();
 if(PH===0){if(cur<n){var t1=performance.now();bereit(cur);var dt=performance.now()-t1;ST.orte++;ST.flussMs+=dt;if(dt>ST.maxOrtMs)ST.maxOrtMs=dt;cur++;return true}PH=1;cur=0;return true}
 if(T>=ZIEL)return false;
 if(PH===1){if(!ANK){HA.ankommen(H,M,T);ANK=true}if(cur<n){MK.bis(MD,M,cur,T+1,faktor,WA?WA.EPOCHE:10);if(VL)PR.merk(VL,M,cur,T);cur++;return true}HA.altern(HD,H);PH=2;ck=0;return true}
 if(ck<n){HA.abfahren(HD,MD,M,H,RG,RS,RW,T,ck,ck+1);ck++;return true}
 if(!HA.rueckTeil(HD,MD,M,H,RS,T,8))return true;T++;PH=1;cur=0;ANK=false;return true}
// N15b2c2: Stand packen (angefangenen Tag zuerst zu Ende rechnen, dann alles kopieren; Komprimieren danach ohne Eile). Noch nicht eingesetzter geladener
// Stand: unverändert zurück (Speichern gleich nach dem Laden verliert nichts). Text: {form, seed, n, T, z ('deflate' oder ''), kopf (JSON mit Platzhaltern
// {$: Nr} für die Byte-Felder), lang (Längen), d (Base64 der Bytes, komprimiert, wo der Browser CompressionStream hat)}.
var PK={packen:MK.packen,auspacken:MK.auspacken},LADEP=null;
function b64(u8){var s='',C=0x8000;for(var i=0;i<u8.length;i+=C)s+=String.fromCharCode.apply(null,u8.subarray(i,i+C));return btoa(s)}
function unb64(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
function strom(u8,art,richtung){var C=richtung?self.CompressionStream:self.DecompressionStream;return new Response(new Blob([u8]).stream().pipeThrough(new C(art))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function zuText(o){var T_=[],kopf=JSON.stringify(o,function(k,v){if(v instanceof Uint8Array){T_.push(v);return{$:T_.length-1}}return v}),n_=0,i;
 T_.forEach(function(u){n_+=u.length});var B=new Uint8Array(n_),p=0;for(i=0;i<T_.length;i++){B.set(T_[i],p);p+=T_[i].length}
 var z=typeof self.CompressionStream==='function'&&typeof Response==='function'?'deflate':'';
 return(z?strom(B,z,1).catch(function(){z='';return B}):Promise.resolve(B)).then(function(D_){return{form:SFORM,seed:o.seed,n:o.n,T:o.T,z:z,kopf:kopf,lang:T_.map(function(u){return u.length}),d:b64(D_)}})}
function ausText(t){if(!t||t.form!==SFORM||typeof t.kopf!=='string'||typeof t.d!=='string'||!Array.isArray(t.lang))return Promise.reject(new Error('form'));
 var u=unb64(t.d);return(t.z?strom(u,t.z,0):Promise.resolve(u)).then(function(B){var T_=[],p=0;t.lang.forEach(function(l){T_.push(B.slice(p,p+l));p+=l});if(p!==B.length)throw new Error('lang');
  var o=JSON.parse(t.kopf,function(k,v){return v&&typeof v==='object'&&typeof v.$==='number'&&Object.keys(v).length===1?T_[v.$]:v});
  if(!o||o.seed!==t.seed||o.n!==t.n||o.T!==t.T)throw new Error('kopf');return o})}
function sichern(){if(!N15B2C2)return Promise.resolve(null);if(LADEP)return Promise.resolve(LADEP);if(!H||!M||PH===0)return Promise.resolve(null);var t0=performance.now();
 while(!sauber()&&einSchritt()){}if(!sauber())return Promise.resolve(null);
 var o={seed:seed,n:n,T:T,m:MK.sichern(M),h:HA.standSichern(H,PK)};if(S)o.s=SR.sichern(S,PK);if(HB){o.hb=HBM.sichern(pmOhne(),H);var pmo=pmSichern();if(pmo)o.pm=pmo}ST.sichernMs=performance.now()-t0;ST.sichern=(ST.sichern||0)+1;
 return zuText(o).then(function(x){ST.sichernText=x.d.length;ST.packMs=performance.now()-t0;return x})}
function einsetzen(){var o=LADE;LADE=null;LADEP=null;if(!o||(o.seed>>>0)!==seed||o.n!==n||!(o.T>=0)){ST.ladenFehler='passt nicht';return}
 var t0=performance.now();if(!MK.laden(M,o.m)){ST.ladenFehler='markt';return}
 if(!HA.standLaden(H,o.h,PK)){ST.ladenFehler='handel';if(HB)pmLaden(o.pm?{k:o.pm.k}:null);M.hat.fill(0);cur=0;handelNeu();return}   // Markt schon überschrieben: sauber von Tag 0 neu
 if(S&&!(o.s&&SR.laden(S,o.s,PK)))SR.abHeute(S,M);
 if(HB){HBM.laden(HB,M,H,o.hb);pmLaden(o.pm)}   // N16c: Gerüchte, Umleitungen, Moden (alte Stände ohne: leer)   // N15c: alter Stand ohne Stadtrechnung: ab heute frisch
 T=o.T|0;PH=1;cur=0;ANK=false;ck=0;if(VL)PR.leeren(VL);ST.geladen=T;ST.ladenMs=performance.now()-t0}
function laufHandel(t0,g){
 if(PH>0&&fragen.length&&(T>=ZIEL||t0-fragen[0].t>WARTE))while(fragen.length){var f=fragen.shift();if(f.ek||f.liste||f.schild||(f.k>=0&&f.k<n))antwortMarkt(f,g);else antwort({art:'markt',id:f.id,gen:g,fehler:'k'})}
 while(performance.now()-t0<SCH){if(!einSchritt())break}
 var d=performance.now()-t0;ST.tagMs+=d;if(d>ST.maxSchMs)ST.maxSchMs=d;
 if(PH===0||T<ZIEL||fragen.length)weiter();else ST.runden++}
function lauf(){timer=0;if(!M)return;var t0=performance.now(),g=gen;if(H)return laufHandel(t0,g);
 while(fragen.length){var f=fragen.shift();if(f.ek){antwortEinkauf(f,g);continue}if(f.liste){antwort({art:'markt',id:f.id,gen:g,fehler:'aus'});continue}if(f.schild){antwortSchilder(f,g);continue}if(f.k>=0&&f.k<n){vor(f.k);antwortMarkt(f,g)}else antwort({art:'markt',id:f.id,gen:g,fehler:'k'})}
 while(cur<n&&performance.now()-t0<SCH){var neu=!M.hat[cur],t1=neu?performance.now():0;vor(cur);if(neu){var dt=performance.now()-t1;ST.orte++;ST.flussMs+=dt;if(dt>ST.maxOrtMs)ST.maxOrtMs=dt}cur++}
 var d=performance.now()-t0;ST.tagMs+=d;if(d>ST.maxSchMs)ST.maxSchMs=d;
 if(cur<n||fragen.length)weiter();else ST.runden++}
// N15b1: Netz (wie im Weltkern) und Händlerzustand für die Welt; ohne Orte-Netz in der Erde bleibt es beim Ablauf ohne Händler
function handelNeu(){H=null;T=0;PH=0;ck=0;ANK=false;if(!N15B||!HD||!A||!A.kopf)return;
 try{RS.netzSetzen(SU.netzBauen(seed,A,gen),RS.netzKey({seed:seed,gen:gen,dichte:-7}));RW=RG.weltFuer(seed,A);H=HA.neu(HD,MD,seed,A,n);if(TBZ)H.rudel=function(k,key,abT,tage){return TB.rudelTrifft(TBZ,k,key,abT,tage)};if(HB)HBM.anH(HB,H)}catch(x){H=null}VL=H&&PR?PR.verlaufNeu(n,MD.NG):null}   // N15d2: Verlauf neu mit dem Händlerzustand
// N16c: Hebel des Spielers (hebel-n16c.js). Gruppen kommen als Kennung (food, drink …), Orte als Nummer k, Reisen als Schlüssel wie bei ladung
function hebel(d){if(!HB||!M)return null;var k=d.k|0,R=null,gi=function(id){var q=MD.gi[id];return q==null?-1:q},s=Array.isArray(d.schl)?d.schl.map(Number):null,h=d.h;
 if(h==='vorschau'){if(k>=0&&k<n){if(!H)vor(k);var e=d.e&&typeof d.e==='object'?Object.assign({},d.e,{g:d.e.g==null||d.e.g===-1?-1:gi(d.e.g)}):null;R=HBM.vorschau(HB,MK,MD,M,H,k,e,Math.min(60,d.tage|0))}}
 else if(h==='sabotage'){if(k>=0&&k<n){if(!H)vor(k);R=HBM.sabotage(HB,MK,MD,M,k,d.a,gi(d.g))}}
 else if(h==='mode'){if(!H||PH>0)R=HBM.mode(HB,A,M,n,d.zelle|0,+d.ruhm||0,gi(d.g),H?T:ZIEL)}
 else if(h==='nachbarn'){if(k>=0&&k<n)R=HBM.nachbarn(HB,A,M,n,k,Math.min(8,d.max|0||5)).map(function(x){return{k:x.k,d:Math.round(x.d*10)/10,name:nameVon(x.k)}})}
 else if(h==='buecher'){if(!H||PH>0)R=pmBuecher((Array.isArray(d.l)?d.l.slice(-16):[]).map(function(e){return{b:String(e.b||'').slice(0,40),k:e.k|0,g:e.g==null?-1:gi(e.g)<0?-2:gi(e.g),plus:Math.max(-0.9,Math.min(2,+e.plus||0)),von:e.von|0,bis:e.bis|0,max:+e.max||0}}),H?T:ZIEL)}   // I16b: Abgleich mit dem Spielstand
 else if(H&&PH>0){if(h==='geruecht'&&k>=0&&k<n)R=HBM.geruecht(HB,H,k,d.a,gi(d.g),T);else if(h==='geruechte')R=HBM.geruechte(H,k,T);
  else if(h==='ziele'&&s)R=HBM.ziele(HB,A,M,n,s[5],s[6]).map(function(x){return{k:x.k,d:x.d,name:nameVon(x.k)}});
  else if(h==='umleiten'&&s){R=HBM.umleiten(HB,HA,MD,M,H,s,d.ziel|0);if(R)R.zielName=nameVon(R.ziel)}
  else if(h==='umgeleitet'&&s)R=HBM.umgeleitet(HA,H,s)}
 ST.hebel=(ST.hebel|0)+(R?1:0);return R}
// PM2 Aufträge des Intrigenplaners (komitee/intrigen/buch.js im Weltkern, bote.js im Hauptkern). M.pm = [[Kennung, Antwort als Text]] (Ring), M.pmz = es gibt Orte mit Topf. Je Ziel und Ort steht ein Eintrag
// {b:'PM:'+Ziel, k, g:-1 (alle Gruppen), max, ad, von, bis, ab, n, je, c} in M.bu; damit rechnen schatten, rest und verbrauche aus hebel-n16c.js wie bei einem Lügenbuch. Alle Einträge eines Ziels teilen sich einen Topf (pmTopf):
// je Tag Laufzeit je Gold, weniger c (so viel Gewinn darf das Auftragsbuch selbst zurückbuchen). Cassians eigene Geschäfte rechnen mit dem echten Preis und gehen nie in den Schatten. Seine Verstecke und Rechte haben Kennungen unter 0.
var PMRING=64,PMORTE=48,PMMODE=24,PMO={kauf:1,verkauf:1,flut:1,mangel:1,beute:1,mono:1,maut:1,sperre:1,gpreis:1,gmenge:1,gziel:1,einzug:1},PMH={geruecht:1,sabotage:1,mode:1,umleiten:1},PMKID={mangel:1,beute:1,mono:1,maut:1,sperre:1,gpreis:1,gmenge:1,gziel:1,einzug:1};
function pmE(e){return typeof e.b==='string'&&e.b.slice(0,3)==='PM:'}
function pmHeute(){return H?T:ZIEL}
function pmRabatt(k,g){var R=M.r16||[],r=0;for(var x=0;x<R.length;x+=7)if(R[x]===4&&R[x+1]===k&&R[x+2]===g&&R[x+5]>=0&&M.tag[k]<R[x+4]&&R[x+3]>r)r=R[x+3];return r>0.9?0.9:r}
// Topf je Ziel: an jedem Ort gleich viel verbraucht, Obergrenze wächst mit den Tagen
function pmTopf(){if(!M||!M.pmz)return;var A={},t=pmHeute();M.bu.forEach(function(e){if(pmE(e))A[e.b]=Math.max(A[e.b]||0,e.ad)});M.bu.forEach(function(e){if(pmE(e)){e.ad=A[e.b];e.max=Math.max(0,e.je*Math.max(0,Math.min(e.n,t-e.ab+1))-e.c)}})}
// Schatten für neue Orte anlegen, abgelaufene fallen weg (hebel-n16c.js buecher; Moden und Gerüchte bleiben unberührt)
function pmSchatten(neu){var mo=M.mo||[];M.mo=[];HBM.buecher(HB,M,{ein:H?H.ein:null,gl:[]},(M.bu||[]).concat(neu),pmHeute());M.mo=mo;HBM.anM(HB,M);M.pmz=M.bu.some(pmE)?1:0;pmHaken()}
// Was Cassian am Angebot dreht (M.pms) und was aus seinen Verstecken von selbst zurückkommt (M.pmv), sieht der Schatten nicht
function pmHaken(){var s=M.scha;if(!M.pmz||!s||s.pm)return;M.scha={pm:1,nach:s.nach,vor:function(S,k,t,ab,er){var L=M.pms||[],V=M.pmv||[],a=ab,x;
  if(ab)for(x=0;x<L.length;x+=5)if(L[x]===k&&t>=L[x+3]&&t<L[x+4]){if(a===ab)a=Float64Array.from(ab);a[L[x+1]]-=L[x+2]}
  for(x=V.length-1;x>=0;x--)if(V[x][0]===k&&V[x][4]<=t){S.last[V[x][1]]+=V[x][2];V.splice(x,1)}
  s.vor(S,k,t,a,er)}}}
function pmBuecher(L,t){var B=M.pmz?M.bu.filter(pmE):[],mo=(M.mo||[]).filter(pmE);if(!B.length&&!mo.length)return HBM.buecher(HB,M,H,L,t);
 var sch=M.sch;M.mo=M.mo.filter(function(e){return !pmE(e)});var R=HBM.buecher(HB,M,H,L,t);M.bu=M.bu.concat(B);B.forEach(function(e){if(!M.sch.has(e.k))M.sch.set(e.k,sch.get(e.k))});M.mo=M.mo.concat(mo);pmSchatten([]);return R}
function pmAn(d){var q=d.pm,k=d.k|0,L,i;if(!M||!HB||!N16A||typeof q!=='string'||!/^pm[A-Za-z0-9_.-]{1,38}$/.test(q)||k<0||k>=n)return null;
 if(!H)vor(k);else if(PH===0||LADE||LADEP||T<ZIEL)return null;if(!M.hat[k])return null;      // vorbereiten, laden, aufholen: später noch einmal fragen, sonst ginge die Wirkung mit dem alten Stand verloren
 L=M.pm||(M.pm=[]);for(i=0;i<L.length;i++)if(L[i][0]===q){var e=L.splice(i,1)[0];L.push(e);return JSON.parse(e[1])}
 var a=null;try{a=pmTu(d,k)}catch(x){ST.pmFehler=String(x&&x.message||x)}a=JSON.stringify(a||{nein:1});L.push([q,a]);if(L.length>PMRING)L.splice(0,L.length-PMRING);ST.pm=(ST.pm|0)+1;return JSON.parse(a)}
function pmTu(d,k){var P=d.pz||{},id='PM:'+String(P.z||''),t=pmHeute(),op=d.op,h=d.h,O=[k],hat={},alt=0,G=M.NG,B24=null,s=null,g=null,a=null;
 if(h!=null?!eigenPM(PMH,h):!eigenPM(PMO,op))return null;if(h==null&&PMKID[op]&&!(d.kid<0))return null;if(!P.z||!(P.bis>t))return null;
 if(op==='beute'){var v=null;(M.pmv||[]).forEach(function(e){if(e[3]===d.kid)v=e});if(!v)return null;O=[v[0]]}
 if(op==='mono'&&HB16)O=O.concat(HB16.gebiet(A,n,k).orte);
 if(h==='umleiten'){s=Array.isArray(d.schl)?d.schl.map(Number):[];O.push(d.ziel|0,s[6]|0)}
 if(h==='mode'){var J=Object.assign({},HB.J.mode,{maxOrte:PMMODE,max:99});B24=Object.assign({},HB,{J:Object.assign({},HB.J,{mode:J})});g=MD.gi[d.g];if(g==null)return null;O=O.concat(HBM.erreicht(B24,A,M,n,d.zelle|0,+d.ruhm||0).orte)}
 if(Array.isArray(d.orte))O=O.concat(d.orte.slice(0,8).map(function(x){return x|0}));
 (M.bu||[]).forEach(function(e){if(pmE(e)&&e.bis+HBM.NACH>t){alt++;if(e.b===id)hat[e.k]=1}});
 O=O.filter(function(x){if(hat[x]||!(x>=0&&x<n)||!M.hat[x])return false;hat[x]=1;return true});if(alt+O.length>PMORTE)return{nein:1,grund:'orte'};
 pmSchatten(O.map(function(x){return{b:id,k:x,g:-1,max:0,von:t,bis:P.bis|0}}));
 M.bu.forEach(function(e){if(e.b===id){e.ab=P.ab|0;e.n=Math.max(0,Math.min(60,P.n|0));e.je=Math.max(0,Math.min(60,+P.je||0));e.c=Math.max(0,+P.c||0);e.bis=Math.max(e.bis,P.bis|0)}});pmTopf();
 M.sch.forEach(function(S,x){HBM.schatten(M,x,{g:0})});      // was der Spieler bis eben gehandelt hat, gehört noch in beide Märkte
 var bu=M.bu,sab=M.sab||[],mo=(M.mo||[]).length,ne;M.bu=[];M.sab=[];
 try{if(h==='mode'){a=HBM.mode(B24,A,M,n,d.zelle|0,+d.ruhm||0,g,t);if(a)M.mo[M.mo.length-1].b=id}else a=h!=null?hebel(d):hebelAn(d)}
 finally{M.bu=bu;ne=M.sab;M.sab=sab.concat(ne);if(M.sab.length>1280)M.sab.splice(0,M.sab.length-1280);M.pms=(M.pms||[]).concat(ne);for(var x=0;x<M.pms.length;)if(M.pms[x+4]<=M.tag[M.pms[x]])M.pms.splice(x,5);else x+=5;
  M.sch.forEach(function(S,x){S.last=Array.prototype.slice.call(M.v,x*G,x*G+G)})}
 if(a&&op==='mangel'&&a.m>0){var V=M.vst,y=V.length-6;(M.pmv=M.pmv||[]).push([V[y],V[y+1],V[y+2],V[y+4],V[y+3]])}
 if(a&&op==='beute')M.pmv=M.pmv.filter(function(e){return e[3]!==d.kid});
 return a}
function eigenPM(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
// Marktstand: eigenes Feld o.pm {k Ring, b Einträge, s Schatten, m Moden, v Verstecke, a Angebot}; alte Stände ohne, ohne Aufträge fehlt es
function pmOhne(){if(!M.pmz&&!(M.mo||[]).some(pmE))return M;var V=Object.create(M),da={};V.bu=(M.bu||[]).filter(function(e){return !pmE(e)});V.mo=(M.mo||[]).filter(function(e){return !pmE(e)});V.bu.forEach(function(e){da[e.k]=1});V.sch=new Map();(M.sch||new Map()).forEach(function(S,k){if(da[k])V.sch.set(k,S)});return V}
function pmSichern(){var o={},B=(M.bu||[]).filter(pmE),da={},mo=(M.mo||[]).filter(pmE);if(M.pm&&M.pm.length)o.k=M.pm.map(function(e){return e.slice()});
 if(B.length){o.b=B.map(function(e){da[e.k]=1;return[e.b,e.k,e.max,e.ad,e.von,e.bis,e.ab,e.n,e.je,e.c]});o.s=[];M.sch.forEach(function(S,k){if(da[k])o.s.push([k,Array.from(S.C.v),Array.from(S.C.p),Array.from(S.last),S.ein?Array.from(S.ein):[]])})}
 if(mo.length)o.m=mo.map(function(e){return[e.g,e.plus,e.von,e.bis,Array.from(e.o),e.b]});if(M.pmv&&M.pmv.length)o.v=M.pmv.map(function(e){return e.slice()});if(M.pms&&M.pms.length)o.a=M.pms.slice();return Object.keys(o).length?o:null}
function pmLaden(o){o=o&&typeof o==='object'?o:{};var Z=function(L,l){return Array.isArray(L)&&(l==null||L.length===l)&&L.every(function(v){return typeof v==='number'&&isFinite(v)})},LI=function(L){return Array.isArray(L)?L:[]},ortOk=function(k){return k===Math.floor(k)&&k>=0&&k<n};
 M.pm=LI(o.k).filter(function(e){if(!Array.isArray(e)||typeof e[0]!=='string'||typeof e[1]!=='string')return false;try{return !!JSON.parse(e[1])}catch(x){return false}}).slice(-PMRING);
 M.pms=Z(o.a)&&o.a.length%5===0?o.a.slice(0,1280):[];M.pmv=LI(o.v).filter(function(e){return Z(e,5)});M.pmz=0;
 var mo=LI(o.m).filter(function(e){return Array.isArray(e)&&e.length===6&&Z(e.slice(0,4),4)&&e[0]>=0&&e[0]<M.NG&&Z(e[4])&&pmE({b:e[5]})}).slice(-16);
 if(mo.length){M.mo=(M.mo||[]).concat(mo.map(function(e){return{g:e[0],plus:e[1],von:e[2],bis:e[3],o:Int32Array.from(e[4].filter(ortOk)),b:e[5]}}));HBM.anM(HB,M)}
 var B=LI(o.b).filter(function(e){return Array.isArray(e)&&e.length===10&&pmE({b:e[0]})&&Z(e.slice(1),9)&&ortOk(e[1])}).slice(0,PMORTE);if(!B.length)return;
 var eig={};(M.bu||[]).forEach(function(e){eig[e.k]=1});M.bu=(M.bu||[]).concat(B.map(function(e){return{b:e[0],k:e[1],g:-1,max:e[2],ad:e[3],von:e[4],bis:e[5],ab:e[6],n:e[7],je:e[8],c:e[9]}}));pmSchatten([]);
 LI(o.s).forEach(function(e){if(!Array.isArray(e)||eig[e[0]]||!Z(e[1],M.NG)||!Z(e[2],M.NG)||!Z(e[3],M.NG))return;var S=M.sch.get(e[0]);if(!S)return;S.C.v=e[1].slice();S.C.p=e[2].slice();S.last=e[3].slice();if(Z(e[4],M.NG))S.ein=e[4].slice()})}
function nachricht(d){
 if(d.art==='welt'){if(d.gen===gen&&A&&(d.seed>>>0)===seed)return;gen=d.gen;seed=d.seed>>>0;PXY=null;A=d.ans||G.ansicht(d.buf.buffer);M=null;cur=0;ZK=null;
  daten().then(function(){if(!A)return;n=Math.min(A.orte.length,A.kopf?A.kopf[0]:A.orte.length);M=MK.neu(MD,n);if(HB)HBM.anM(HB,M);stadtNeu();ereNeu();OO=new Array(n);cur=0;handelNeu();weiter()},function(){})}
 else if(d.art==='spieltag'){var t=Math.max(0,d.tag|0);if(t!==ZIEL){if(t<ZIEL&&M){M.hat.fill(0);if(H)handelNeu()}ZIEL=t;if(M&&M.pmz&&HB&&M.bu.some(function(e){return pmE(e)&&e.bis+HBM.NACH<=pmHeute()}))pmSchatten([]);cur=0;weiter()}}   // zurück in der Zeit (Probe, älterer Stand): von Tag 0 neu
 else if(d.art==='frage'){fragen.push({id:d.id,k:d.k|0,t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}
 else if(d.art==='ladung'){fragen.push({id:d.id,k:-1,liste:Array.isArray(d.liste)||ArrayBuffer.isView(d.liste)?Array.prototype.slice.call(d.liste,0,7*64):[],t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}   // N15b2a
 else if(d.art==='raub'){var R=null;if(H&&M&&PH>0&&Array.isArray(d.schl)){R=HA.raub(MD,M,H,d.schl.map(Number));ST.raub=(ST.raub|0)+(R?1:0)}antwort({art:'markt',id:d.id,gen:gen,tag:T,raub:R})}   // N10d2b: Überfall, Ladung weg (handel.raub)
 else if(d.art==='sabotage'){var SR=null;if(M&&d.k>=0&&d.k<n&&Array.isArray(d.l)){if(!H)vor(d.k|0);if(M.hat[d.k|0])SR=sabotageAn(d.k|0,d.l.slice(0,8))}antwort({art:'markt',id:d.id,gen:gen,tag:H?T:ZIEL,sab:SR})}   // N10d2b2: Sabotage-Folgen (Angebot weniger auf Zeit, Vorrat weg)
 else if(d.art==='hebel'&&d.pm!=null)antwort({art:'markt',id:d.id,gen:gen,tag:H?T:ZIEL,pm:pmAn(d)});   // PM2: Auftrag mit Kennung, genau einmal
 else if(d.art==='hebel'&&d.h!=null){var RH=null;try{RH=hebel(d)}catch(x){ST.hebelFehler=String(x&&x.message||x)}antwort({art:'markt',id:d.id,gen:gen,tag:H?T:ZIEL,hebel:RH})}   // N16c: Hebel mit Feld h (hebel-n16c.js); ohne h weiter N16a/N16b (op)
 else if(d.art==='hebel'){var HR=null;if(N16A&&(!H||PH>0)){pmTopf();try{HR=d.op==='beute'&&d.kid<0?null:hebelAn(d)}catch(x){ST.hebFehler=String(x&&x.message||x)}pmTopf();if(HR)ST.heb=(ST.heb|0)+1}antwort({art:'markt',id:d.id,gen:gen,tag:H?T:ZIEL,heb:HR})}   // N16a
 else if(d.art==='echt'){if(H&&N15B2C&&d.buf){HA.echt(H,d.buf,T);ST.echt=(ST.echt||0)+1}}   // N15b2c: echte Ankunft und Rast aus dem Weltkern (über den Hauptkern)
 else if(d.art==='sichern'){var g0=gen;sichern().then(function(x){antwort({art:'markt',id:d.id,gen:g0,sicher:x})},function(x){ST.sichernFehler=String(x&&x.message||x);antwort({art:'markt',id:d.id,gen:g0,sicher:null})})}   // N15b2c2
 else if(d.art==='laden'){if(N15B2C2&&N15B&&d.stand&&typeof d.stand==='object'){var P=d.stand;LADEP=P;ausText(P).then(function(o){if(LADEP!==P)return;LADE=o;if(M)weiter()},function(x){if(LADEP===P)LADEP=null;ST.ladenFehler='text '+(x&&x.message||x)})}}   // N15b2c2: entpackt, eingesetzt an der nächsten Tagesgrenze nach dem Vorbereiten
 else if(d.art==='einkauf'&&EKA){fragen.push({id:d.id,k:-1,ek:1,zellen:Array.prototype.slice.call(d.zellen||[],0,16),waren:Array.prototype.slice.call(d.waren||[],0,8).map(String),t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}   // N12b2a
 else if(d.art==='ekKauf'&&EKA){if(M&&(!H||PH>0))kaufen(d.l)}   // N12b2a: Kauf des Parks senkt den Vorrat
 else if(d.art==='suchtstat')antwortSuchtStat(d);   // N15e5
 else if(d.art==='anfix'){var SRA=self.AT3STADTR;if(N15E4&&N15C&&M&&S&&SRA&&SRA.anfix&&Array.isArray(d.l)&&Array.isArray(d.waren)){var AL=d.l.slice(0,4*64),c=0;for(var ai=0;ai+3<AL.length;ai+=4){var ak=kVon(AL[ai]);if(ak<0)continue;if(!H)vor(ak);else if(!M.hat[ak])continue;var aw=String(d.waren[AL[ai+1]|0]||''),av=-1;for(var vv=0;vv<SD.NV;vv++)if(SD.V[vv].ware===aw)av=vv;if(SRA.anfix(SD,S,ak,av,AL[ai+2],AL[ai+3]))c++}ST.anfix=(ST.anfix|0)+c;if(SRA.kippen&&Array.isArray(d.kip)){var KL=d.kip.slice(0,4*64);for(ai=0;ai+3<KL.length;ai+=4){ak=kVon(KL[ai]);if(ak<0)continue;if(!H)vor(ak);else if(!M.hat[ak])continue;aw=String(d.waren[KL[ai+1]|0]||'');av=-1;for(vv=0;vv<SD.NV;vv++)if(SD.V[vv].ware===aw)av=vv;if(SRA.kippen(SD,S,ak,av,KL[ai+2],KL[ai+3]))ST.kippen=(ST.kippen|0)+1}}}}   // N15e4a, N16d: gekippte Banne: Stammkunden der Apotheke werden Abhängige im Ort
 else if(d.art==='einfluss')antwortEinfluss(d);   // N17a
 else if(d.art==='schilder'){fragen.push({id:d.id,k:-1,schild:Array.prototype.slice.call(d.liste||[],0,SCHILD_MAX),sart:d.sart,t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}   // N7f3
 else if(d.art==='routen'||d.art==='route'){var RR=null;if(HW&&H&&M&&PH>0){var t0=performance.now();if(d.art==='routen'&&Array.isArray(d.box)&&d.box.length===4)RR=HW.routen(H,MD,pkt,d.box.map(Number),G.GW*G.ZF,d.max|0);   // N15d1: Handelswege im Ausschnitt, Händler einer Strecke
   else if(d.art==='route'&&d.von>=0&&d.nach>=0&&d.von<n&&d.nach<n){RR=HW.route(H,MD,d.von|0,d.nach|0,T);RR.vonName=nameVon(d.von|0);RR.nachName=nameVon(d.nach|0)}ST.hwegeMs=performance.now()-t0}antwort({art:'markt',id:d.id,gen:gen,tag:T,routen:RR})}
 else if(d.art==='stand')antwort({art:'marktStand',id:d.id,tag:ZIEL,n:n,fertig:!!M&&n>0&&(H?PH>0&&T>=ZIEL:cur>=n),st:ST,handel:H?{tag:T,st:H.st,wartend:H.ew.size}:null})}
self.AT3MARKTKERN={nachricht:nachricht};
if(!eingebettet)self.onmessage=function(e){nachricht(e.data)};
})();
