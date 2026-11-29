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
// N15b2c: Nachricht echt {buf} (flach [Heimatort, Grund, Los, Ziel, Ankunft, Abfahrt der Rückreise]* aus dem Weltkern) verlegt Rückfahrten und Ladung (handel.echt).
(function(){
'use strict';
var Q=self.location.search, eingebettet=!!self.AT3_MARKTKERN_EINGEBETTET;
var DATEIEN=[['weltgen.js','AT3WG'],['ortsnamen.js','AT3ORTSNAMEN'],['orte.js','AT3ORTE'],['aussenposten.js','AT3POSTEN'],['landwirtschaft.js','AT3LANDW'],
 ['ortswachstum.js','AT3WACHSTUM'],['markt.js','AT3MARKT']];
importScripts.apply(self,DATEIEN.filter(function(d){return !self[d[1]]}).map(function(d){return d[0]+Q}));
var G=self.AT3WG, ON=self.AT3ORTSNAMEN, O=self.AT3ORTE, AP=self.AT3POSTEN, LW=self.AT3LANDW, WA=self.AT3WACHSTUM, MK=self.AT3MARKT;
var N15B=!/[?&]n15b=0/.test(Q);var N15B2C=!/[?&]n15b2c=0/.test(Q);   // N15b2c: echte Ankunft und Rast (aus: wieder geschätzt wie N15b2a)
if(N15B)importScripts.apply(self,[['wegsuche.js','AT3WEG'],['reisen.js','AT3REISEN'],['reisegruende.js','AT3REISEGRUND'],['handel.js','AT3HANDEL']].filter(function(d){return !self[d[1]]}).map(function(d){return d[0]+Q}));
var SU=self.AT3WEG,RS=self.AT3REISEN,RG=self.AT3REISEGRUND,HA=self.AT3HANDEL;
var N7C2=!/[?&]n7c2=0/.test(Q)&&!!WA&&!WA.AUS, SCH=eingebettet?2:4;   // eingebettet im Bildkern kürzere Anteile
var A=null, seed=0, gen=-1, MD=null, PD=null, laden=null, M=null, OO=null, n=0, ZIEL=0, cur=0, timer=0, fragen=[], ST={orte:0,flussMs:0,maxOrtMs:0,tagMs:0,maxSchMs:0,runden:0};
var HD=null,H=null,RW=null,T=0,PH=0,ck=0,ANK=false;   // N15b1: Händlerzustand; T = nächster Spieltag, PH 0 vorbereiten, 1 Markttag, 2 Abfahrten
function json(f){return fetch('daten/'+f+'.json'+Q).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function daten(){if(laden)return laden;
 laden=Promise.all(['gebaeude','rezepte','kulturen','landwirtschaft','waren','stufen','markt'].concat(N15B?['handel']:[]).map(json)).then(function(r){
  PD=O.daten(r[0],r[1],r[2]);MD=MK.daten(r[6],r[4],LW.daten(r[3],r[0],r[4],r[1]),r[1],r[5]);if(N15B)HD=HA.daten(r[7],MD);return MD},function(e){laden=null;throw e});return laden}
function antwort(m){if(eingebettet){if(self.AT3_MARKTKERN_ANTWORT)self.AT3_MARKTKERN_ANTWORT(m)}else self.postMessage(m)}
// Ort vorbereiten: Ströme aus der Grundbilanz, Ortsdaten fürs Wachstum (Platz wie bildkern.js gpl)
function bereit(k){if(M.hat[k])return;var r=O.roh(seed,A,k,ON),b=O.bilanz(seed,r,PD);MK.setze(MD,M,k,MK.fluss(MD,LW,b));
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
var SCHILD_MAX=256;
function antwortSchilder(f,g){var L=[],G=M.NG;for(var i=0;i<f.schild.length&&i<SCHILD_MAX;i++){var k=f.schild[i]|0;if(k<0||k>=n)continue;if(!H)vor(k);else if(!M.hat[k])continue;
  var o=k*G,b=-1,bv=0;for(var q=0;q<G;q++){var a=M.an[o+q];if(a>bv){bv=a;b=q}}if(b<0)continue;var p=M.p[o+b];L.push(k,MD.GR[b].id,MK.ampel(MD.MJ,p),Math.round(p*100)/100)}
 antwort({art:'markt',id:f.id,gen:g,tag:H?T:ZIEL,schilder:L})}
function antwortMarkt(f,g){if(f.liste)return antwortLadung(f,g);if(f.schild)return antwortSchilder(f,g);var I=MK.info(MD,M,f.k),r=O.roh(seed,A,f.k,ON),fl=MK.fluss(MD,LW,O.bilanz(seed,r,PD));
 I.art='markt';I.id=f.id;I.gen=g;I.waren=MK.details(MD,M,f.k,fl).slice(0,12);I.stufe=fl.stufe;
 if(H){var X=HA.info(HD,MD,H,f.k);I.gruppen.forEach(function(x){var e=X.gruppen[x.id];x.ein=e?e.ein:0;x.aus=e?e.aus:0});delete X.gruppen;I.handel=X}antwort(I)}
// N15b1: Gleichschritt. Erst alle Orte vorbereiten (PH 0), dann je Spieltag T: Ankunft, Markttag aller Orte (PH 1), Abfahrten Ort für Ort (PH 2), Rückfahrten.
// Fragen werden erst nach dem Vorbereiten beantwortet (sonst hinge das Ergebnis vom Zeitpunkt der Frage ab), möglichst nach dem Aufholen bis zum heutigen Tag;
// dauert das länger als WARTE ms, zeigt die Antwort den Stand des zuletzt fertigen Tags (tag in der Antwort).
var WARTE=1500;
function laufHandel(t0,g){
 if(PH>0&&fragen.length&&(T>=ZIEL||t0-fragen[0].t>WARTE))while(fragen.length){var f=fragen.shift();if(f.liste||f.schild||(f.k>=0&&f.k<n))antwortMarkt(f,g);else antwort({art:'markt',id:f.id,gen:g,fehler:'k'})}
 while(performance.now()-t0<SCH){
  if(PH===0){if(cur<n){var t1=performance.now();bereit(cur);var dt=performance.now()-t1;ST.orte++;ST.flussMs+=dt;if(dt>ST.maxOrtMs)ST.maxOrtMs=dt;cur++;continue}PH=1;cur=0;continue}
  if(T>=ZIEL)break;
  if(PH===1){if(!ANK){HA.ankommen(H,M,T);ANK=true}if(cur<n){MK.bis(MD,M,cur,T+1,faktor,WA?WA.EPOCHE:10);cur++;continue}HA.altern(HD,H);PH=2;ck=0;continue}
  if(ck<n){HA.abfahren(HD,MD,M,H,RG,RS,RW,T,ck,ck+1);ck++;continue}
  if(!HA.rueckTeil(HD,MD,M,H,RS,T,8))continue;T++;PH=1;cur=0;ANK=false}
 var d=performance.now()-t0;ST.tagMs+=d;if(d>ST.maxSchMs)ST.maxSchMs=d;
 if(PH===0||T<ZIEL||fragen.length)weiter();else ST.runden++}
function lauf(){timer=0;if(!M)return;var t0=performance.now(),g=gen;if(H)return laufHandel(t0,g);
 while(fragen.length){var f=fragen.shift();if(f.liste){antwort({art:'markt',id:f.id,gen:g,fehler:'aus'});continue}if(f.schild){antwortSchilder(f,g);continue}if(f.k>=0&&f.k<n){vor(f.k);antwortMarkt(f,g)}else antwort({art:'markt',id:f.id,gen:g,fehler:'k'})}
 while(cur<n&&performance.now()-t0<SCH){var neu=!M.hat[cur],t1=neu?performance.now():0;vor(cur);if(neu){var dt=performance.now()-t1;ST.orte++;ST.flussMs+=dt;if(dt>ST.maxOrtMs)ST.maxOrtMs=dt}cur++}
 var d=performance.now()-t0;ST.tagMs+=d;if(d>ST.maxSchMs)ST.maxSchMs=d;
 if(cur<n||fragen.length)weiter();else ST.runden++}
// N15b1: Netz (wie im Weltkern) und Händlerzustand für die Welt; ohne Orte-Netz in der Erde bleibt es beim Ablauf ohne Händler
function handelNeu(){H=null;T=0;PH=0;ck=0;ANK=false;if(!N15B||!HD||!A||!A.kopf)return;
 try{RS.netzSetzen(SU.netzBauen(seed,A,gen),RS.netzKey({seed:seed,gen:gen,dichte:-7}));RW=RG.weltFuer(seed,A);H=HA.neu(HD,MD,seed,A,n)}catch(x){H=null}}
function nachricht(d){
 if(d.art==='welt'){if(d.gen===gen&&A&&(d.seed>>>0)===seed)return;gen=d.gen;seed=d.seed>>>0;A=d.ans||G.ansicht(d.buf.buffer);M=null;cur=0;
  daten().then(function(){if(!A)return;n=Math.min(A.orte.length,A.kopf?A.kopf[0]:A.orte.length);M=MK.neu(MD,n);OO=new Array(n);cur=0;handelNeu();weiter()},function(){})}
 else if(d.art==='spieltag'){var t=Math.max(0,d.tag|0);if(t!==ZIEL){if(t<ZIEL&&M){M.hat.fill(0);if(H)handelNeu()}ZIEL=t;cur=0;weiter()}}   // zurück in der Zeit (Probe, älterer Stand): von Tag 0 neu
 else if(d.art==='frage'){fragen.push({id:d.id,k:d.k|0,t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}
 else if(d.art==='ladung'){fragen.push({id:d.id,k:-1,liste:Array.isArray(d.liste)||ArrayBuffer.isView(d.liste)?Array.prototype.slice.call(d.liste,0,7*64):[],t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}   // N15b2a
 else if(d.art==='echt'){if(H&&N15B2C&&d.buf){HA.echt(H,d.buf,T);ST.echt=(ST.echt||0)+1}}   // N15b2c: echte Ankunft und Rast aus dem Weltkern (über den Hauptkern)
 else if(d.art==='schilder'){fragen.push({id:d.id,k:-1,schild:Array.prototype.slice.call(d.liste||[],0,SCHILD_MAX),t:performance.now()});if(M)weiter();else daten().then(weiter,function(){antwort({art:'markt',id:d.id,fehler:'daten'})})}   // N7f3
 else if(d.art==='stand')antwort({art:'marktStand',id:d.id,tag:ZIEL,n:n,fertig:!!M&&n>0&&(H?PH>0&&T>=ZIEL:cur>=n),st:ST,handel:H?{tag:T,st:H.st,wartend:H.ew.size}:null})}
self.AT3MARKTKERN={nachricht:nachricht};
if(!eingebettet)self.onmessage=function(e){nachricht(e.data)};
})();
