// WAS DIE DATEI TUT: Rechnung für die Hunderennen (HR1, HUNDERENNEN_FAHRPLAN.md): Rennwerte aus Rasse und Seed, Liga, Lauf, schnelle Siegchance, Lernen. self.AT3RENNWERTE.
//  werte(hund)   hund = {rasse, seed, rt, ra, rk} → {tempo, ausdauer, kraft, anlage:{tempo, ausdauer, kraft, zug}, rw, kg, zug}
//                Anlage und Startwert von Schnelligkeit, Ausdauer, Kraft und das Gewicht genau wie DOG.create(rasse, seed) in hund.js (dieselben Würfe, ohne den großen Zeichner
//                zu laden; Rassenwerte aus daten/hunderassen.json). seed ist der Seed des Hunds selbst (tiertraining.js hundSeed), nicht der Auftrags-Seed des Zwingers.
//                rt, ra, rk = Rest der Lücke je Wert in Tausendsteln (1000 = ungelernt = Startwert, 0 = Anlage erreicht), getrennt vom Kampftraining.
//                zug = Zugkraft für The Dead Weight: Kraft × (Gewicht / ZUG_KG) hoch ZUG_HOCH. rw = Rennwert aus 1.0 (0,72 × Schnelligkeit + 0,28 × Ausdauer).
//  liga(werte, art)   1–5 wie classOf in 1.0; art = 'dash'|'mile'|'long'|'weight'. Bei weight zählt 0,95 × Zugkraft + 0,05 × Ausdauer.
//  STRECKE       {dash:200, mile:400, long:800, weight:150}
//  lauf(feld, art, seed)   feld = [{werte, hp, tempo:0|1 (1 = all out), macke}] → Ergebnis von AT3RENNEN.simulate (Rennrechnung aus 1.0, unverändert).
//                hp = der kleinere Wert aus Gesundheit und Frische (ohne Angabe 100). Easy (tempo 0) läuft 4 % langsamer: geht als passend kleinere Gesundheit in die alte Formel ein.
//                weight: das Höchsttempo kommt aus der Zugkraft statt aus der Schnelligkeit, der Karren kostet LAST Punkte Ausdauer.
//                Hat ein Eintrag eine macke (Daten aus rennfeld.js, HR5), legt AT3RENNFELD.wirke sie über das fertige Rennen (dazu lanes[i].zeichen); ohne rennfeld.js läuft es ohne Macken.
//  chance(werte, art, liga, {hp, runden})   → {sieg, finale, wort, skulls}. Ohne Proberennen: geschätzte Laufzeit gegen eingemessene Kurven je Rennart, Liga und Runde.
//                runden 1 = ein Rennen (Tag 3), 2 = Vorlauf und Finale (Tag 14), 3 = Vorlauf, Halbfinale, Finale (Tag 26). Angenommen: jede Runde all out, je Runde 30 Frische weniger.
//  lerne(rest, uebung)   {rt, ra, rk} vorher → nachher; uebung = 'sprint'|'distance'|'both'|'weight'|'race'|'win'
//  Dazu: gegner(liga, art, seed, n) = Gegnerfeld der Liga wie makeField in 1.0 (für Lückenfüller und zum Einmessen), zeit(werte, art, hp) = geschätzte Laufzeit in Sekunden.
// Reine Rechnung: kein Zufall außer dem Seed, kein Bildschirm, kein Spielstand. Noch von niemandem geladen (kommt mit HR2/HR3). Notausschalter ?hr=0 oder ?hr1=0: nur das Kennzeichen AUS, wer lädt, fragt es ab.
// Alle Zahlen sind Vorschläge (Regel 11). Die Kurven in KURVEN sind gemessen: node tools/hr-messen.cjs hr1 --schreiben misst neu und trägt sie hier ein, tests/at3-hr1.cjs prüft sie.
// ACHTUNG: Ändert sich die Rennrechnung, ein Rassenwert, eine Liga, ZUG_* oder LAST, neu einmessen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr1?=0(&|$)/.test(Q);
var STRECKE={dash:200,mile:400,long:800,weight:150}, ARTEN=['dash','mile','long','weight'];
var LIGEN=[[49,57],[56,64],[63,71],[70,78],[77,86]];      // Gegnerbereich je Liga, 1.0 TIERS fieldLo/fieldHi
var PREIS=[60,120,220,400,700];                            // Grundpreis je Liga, 1.0 TIERS prize[0]
var ZUG_KG=45, ZUG_HOCH=.35, LAST=30, EASY=.96, RUNDE_HP=30;      // Vorschläge (Regel 11)
var LERN={sprint:[5,1,0],distance:[1,5,0],both:[3,3,0],weight:[0,1,5],race:[4,4,4],win:[7,7,7]};      // Prozent der Lücke je Übung: Schnelligkeit, Ausdauer, Kraft
var REIHEN=[[.5,1,'His to lose'],[.3,2,'Good legs'],[.18,3,'Anybody\u2019s race'],[.07,4,'Long shot'],[0,5,'Along for the walk']];      // ab dieser Siegchance: Totenköpfe (wie schwer, nicht wie gefährlich) und Wort
// ── eingemessen (tools/hr-messen.cjs hr1 --schreiben). Je Rennart und Stufe fünf Ligen, je Liga [Bezugszeit in s, Steilheit, Abzug für Ermüdung am Ziel, Bremse oben]: Chance = 1 − (1 + e^z)^(−Bremse), z = Steilheit × ln(Bezugszeit / Laufzeit) − Abzug × Ermüdung. Stufen: e = ein Rennen gewinnen ·
//    t1 = Tag 14 Vorlauf überstehen · t2 = Tag 14 Finale gewinnen · d1 = Tag 26 Vorlauf · d2 = Halbfinale · d3 = Finale gewinnen ──
var KURVEN=/*KURVEN*/{
 dash:{e:[[15.426,25.76,14.71,0.45],[14.336,25.36,-0.06,0.45],[13.352,24.92,-2.93,0.45],[12.473,24.99,-0.93,0.45],[12.092,32.75,37.34,0.45]],
  t1:[[16.469,30.71,13.29,0.45],[15.389,31.96,13.7,0.45],[14.225,27.74,-10.37,0.45],[13.445,27.92,-0.26,0.45],[12.703,38.18,20.06,0.45]],
  t2:[[16.324,25.8,2.27,0.45],[15.144,26.12,15.91,0.45],[14.257,27.91,5.85,0.45],[13.577,32.46,4.05,0.45],[13.035,36.73,-16.52,0.45]],
  d1:[[16.706,27.08,5.52,0.7],[15.577,24.52,-7.01,0.7],[14.537,25.14,-0.21,0.7],[13.602,24.19,3.41,0.7],[12.899,26.08,2.86,0.7]],
  d2:[[18.035,28.54,6.9,0.55],[16.848,24.9,9.08,0.55],[15.673,24.53,-3.2,0.55],[14.78,28.05,16.52,0.55],[13.953,25.92,8.92,0.55]],
  d3:[[17.652,26.61,5.52,0.45],[16.367,25.11,-1.26,0.45],[15.347,28.36,6.61,0.45],[14.666,27.43,15.57,0.45],[13.694,24.68,-24.33,0.45]]},
 mile:{e:[[31.718,26.49,6.78,0.45],[29.774,26.41,9.97,0.45],[27.325,24.82,7.1,0.45],[24.991,25.41,2.54,0.45],[23.88,26.06,7.96,0.45]],
  t1:[[33.024,26.87,4.33,0.55],[30.859,27.67,6.13,0.55],[28.514,29.16,4.73,0.55],[26.103,26.48,-0.93,0.55],[25.026,28.73,3.93,0.55]],
  t2:[[34.064,24.17,5.72,0.45],[31.724,24.37,7.44,0.45],[29.686,28.48,8.86,0.45],[27.372,32.6,3.94,0.45],[25.427,29.71,-1.17,0.45]],
  d1:[[33.966,29.54,1.4,0.55],[31.806,26.82,3.51,0.55],[29.272,25.78,1.34,0.55],[27.347,25.04,1.34,0.55],[25.786,25.76,2.47,0.55]],
  d2:[[35.866,25.39,1.58,0.7],[33.836,25,3.51,0.7],[31.083,24.89,2.09,0.7],[29.032,26.73,0.26,0.7],[27.199,26.96,-0.22,0.7]],
  d3:[[37.338,25.15,6.68,0.45],[34.238,24.8,4.53,0.45],[32.209,25.88,6.47,0.45],[30.498,26.32,6.96,0.45],[28.208,28.91,5.87,0.45]]},
 long:{e:[[77.557,25.39,6.26,0.45],[71.52,23.03,6.58,0.45],[63.182,23.06,4.73,0.45],[60.303,23.49,6.43,0.45],[56.526,27.67,7.06,0.45]],
  t1:[[75.352,23.42,2.71,0.85],[70.256,22.98,3.7,0.85],[64.538,25.82,4.14,0.85],[59.419,26.59,2.99,0.85],[54.499,28.89,1.84,0.85]],
  t2:[[84.724,23.27,6.93,0.45],[74.573,24.75,5.37,0.45],[70.1,25.71,8.2,0.45],[65.214,26.15,7.95,0.45],[62.06,30.41,8.84,0.45]],
  d1:[[78.87,24.11,2.24,0.7],[72.193,24.89,2.4,0.7],[65.073,25.22,1.1,0.7],[61.318,25.68,2.19,0.7],[56.479,26.07,1.27,0.7]],
  d2:[[83.559,26.7,1.83,0.7],[77.663,23.62,2.57,0.7],[71.204,25.32,2.43,0.7],[64.582,27.25,0.72,0.7],[60.32,25.69,0.72,0.7]],
  d3:[[91.788,21.73,6.16,0.45],[83.928,23.02,6.97,0.45],[77.01,22.94,7.07,0.45],[74.523,24.88,10.8,0.45],[67.113,27.5,8.75,0.45]]},
 weight:{e:[[11.597,29.09,1.66,0.45],[11.015,29.42,3.29,0.45],[10.354,30.02,2.48,0.45],[9.829,27.92,2.29,0.45],[9.302,31.2,-0.24,0.45]],
  t1:[[12.159,28.29,1.66,0.55],[11.472,29.72,0.17,0.55],[10.819,31.3,2.75,0.55],[10.288,26.84,3.53,0.55],[9.776,31.38,0.02,0.55]],
  t2:[[12.497,25.09,0.33,0.45],[11.8,27.75,5.34,0.45],[11.193,28.23,2.07,0.45],[10.689,28.85,7.47,0.45],[9.943,26.8,2.1,0.45]],
  d1:[[12.489,26.79,3.53,0.7],[11.744,25.58,0.81,0.7],[11.031,25.96,-0.31,0.7],[10.559,25.05,4.44,0.7],[9.983,24.91,3.32,0.7]],
  d2:[[13.718,30.53,1.03,0.45],[12.952,29.63,-0.36,0.45],[12.243,29.86,-1.18,0.45],[11.6,30.98,2.63,0.45],[11.044,28.06,1.28,0.45]],
  d3:[[13.612,25.63,-1.51,0.45],[12.835,26.36,-0.16,0.45],[12.14,25.17,3.69,0.45],[11.576,25.27,3.06,0.45],[11.129,29.61,3.63,0.45]]}}/*ENDE*/;
var EICHUNG=/*EICHUNG*/'45,0.35,30,0.96,30,49,57/56,64/63,71/70,78/77,86,99,dqieyn'/*SCHLUSS*/;      // Fingerabdruck der Zahlen und Rassen, für die KURVEN gemessen wurde (eichung())
function cl(v,a,b){return Math.min(b,Math.max(a,v))}
function r10(v){return Math.round(v*10)/10}
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
// ── Rassen ──
var RAS=null,RID=null;
function rassen(){if(RAS)return RAS;var d;if(NODE)d=require('./daten/hunderassen.json');else{var x=new XMLHttpRequest();x.open('GET','daten/hunderassen.json'+Q,false);x.send();d=JSON.parse(x.responseText)}
 RAS={};RID=[];d.rassen.forEach(function(b){RAS[b.id]=b;RID.push(b.id)});return RAS}
// ── Werte genau wie DOG.create: mulberry würfelt je Wert 64-mal für die Anlage und 64-mal für den Startwert (Reihenfolge Kraft, Biss, Schnelligkeit, Ausdauer, …),
//    nach den sieben Werten Fell, Farbe, Größe (12 Würfe), Fülle. Hier wird nur nachgewürfelt, was das Rennen braucht (wie tiertraining.js beim Gewicht). ──
function wurf(seed,n){var a=(seed+Math.imul(n,0x6D2B79F5))|0,t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
function bern(seed,ab,mittel,n){var p=cl((mittel-1)/99,.01,.98),h=0;for(var i=1;i<=n;i++)if(wurf(seed,ab+i)<p)h++;return Math.round(1+99*h/n)}
var GR=new Map();
function grund(rasse,seed){var R=rassen(),B=R[rasse]||R.mastiff;seed=seed>>>0;var k=B.id+':'+seed,g=GR.get(k);if(g)return g;
 function paar(i,m){var c=bern(seed,i*128,m,64);return[c,Math.min(c,bern(seed,i*128+64,m-20,64))]}
 var kr=paar(0,B.kraft),te=paar(2,B.tempo),au=paar(3,B.ausdauer),ab=7*128+2,gr=bern(seed,ab,50,12),fu=wurf(seed,ab+13),f=cl(1+(gr-50)*.004,.88,1.12);
 g={kraft:kr,tempo:te,ausdauer:au,kg:Math.round(B.kg*Math.pow(f,2.6)*(.94+.12*fu)*(1+(kr[0]-B.kraft)*.003))};
 if(GR.size>=512)GR.clear();GR.set(k,g);return g}
function eichung(){rassen();var h=2166136261;RID.forEach(function(id){var b=RAS[id],t=id+':'+b.kg+':'+b.kraft+':'+b.tempo+':'+b.ausdauer+'|';for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}});
 return[ZUG_KG,ZUG_HOCH,LAST,EASY,RUNDE_HP,LIGEN.join('/'),RID.length,h.toString(36)].join(',')}
function heute(p,rest){return r10(p[0]-(p[0]-p[1])*cl(rest==null?1000:+rest||0,0,1000)/1000)}
function zugVon(kraft,kg){return cl(r10(kraft*Math.pow(Math.max(1,kg)/ZUG_KG,ZUG_HOCH)),1,99)}
function RW(s){return .72*s.tempo+.28*s.ausdauer}      // 1.0 API.RW
function werte(h){var g=grund(h.rasse,h.seed),w={tempo:heute(g.tempo,h.rt),ausdauer:heute(g.ausdauer,h.ra),kraft:heute(g.kraft,h.rk),
  anlage:{tempo:g.tempo[0],ausdauer:g.ausdauer[0],kraft:g.kraft[0],zug:zugVon(g.kraft[0],g.kg)},rw:0,kg:g.kg,zug:0};
 w.zug=zugVon(w.kraft,g.kg);w.rw=r10(RW(w));return w}
function zugW(w){return w.zug!=null?w.zug:+w.kraft||0}      // Werte ohne Zugkraft (rennfeld.js, HR5): dort zählt die Kraft allein
function rwArt(w,art){return art==='weight'?.95*zugW(w)+.05*w.ausdauer:RW(w)}
function liga(w,art){var v=rwArt(w,art),k=0;for(var i=0;i<LIGEN.length;i++)if(v>=LIGEN[i][0]+3)k=i;return k+1}      // 1.0 classOf
// ── Lauf: Werte für die alte Rennrechnung ──
function laeufer(w,art){return art==='weight'?{tempo:zugW(w),ausdauer:Math.max(1,w.ausdauer-LAST)}:{tempo:w.tempo,ausdauer:w.ausdauer}}
function hpVon(hp,allout){var h=cl((hp==null?100:+hp||0)/100,.3,1);if(allout===0||allout===false)h=Math.max(.3,((.72+.28*h)*EASY-.72)/.28);return h*100}
function lauf(feld,art,seed){var RN=mod('AT3RENNEN','rennen.js'),mk=0;
 var R=RN.simulate(feld.map(function(e){var d=laeufer(e.werte,art);d.hp=hpVon(e.hp,e.tempo);if(e.macke&&typeof e.macke==='object')mk=1;return d}),STRECKE[art]||STRECKE.dash,seed>>>0);
 if(!mk)return R;var RF=null;try{RF=mod('AT3RENNFELD','rennfeld.js')}catch(x){}      // HR5: Macken liegen über dem fertigen Rennen (rennfeld.js wirke); fehlt die Datei, läuft es ohne
 return RF&&RF.wirke?RF.wirke(R,feld,seed>>>0):R}
// ── Gegnerfeld der Liga wie makeField in 1.0: n Hunde, Rasse und Trainingsstand zufällig, Rennwert der Rennart im Bereich der Liga, höchstens zwei je Rasse ──
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var ERSATZ={dash:['greyhound',500],mile:['greyhound',500],long:['greyhound',500],weight:['mastiff',500]};
function gegner(lg,art,seed,n){rassen();var r=mulberry(seed>>>0),T=LIGEN[cl(lg|0,1,5)-1],F=[],je={};n=n||7;
 for(var i=0;i<n;i++){var e=null;
  for(var v=0;v<400&&!e;v++){var c={rasse:RID[Math.floor(r()*RID.length)],seed:Math.floor(r()*4294967296)>>>0,rt:0,ra:0,rk:0};c.rt=c.ra=c.rk=1000-Math.round(r()*100)*10;
   if((je[c.rasse]|0)>=2)continue;c.werte=werte(c);var x=rwArt(c.werte,art);if(x>=T[0]&&x<T[1])e=c}
  if(!e){e={rasse:ERSATZ[art][0],seed:Math.floor(r()*4294967296)>>>0,rt:ERSATZ[art][1],ra:ERSATZ[art][1],rk:ERSATZ[art][1]};e.werte=werte(e)}
  je[e.rasse]=(je[e.rasse]|0)+1;F.push(e)}
 return F}
// ── Geschätzte Laufzeit aus der alten Formel ohne Zufall: Start, Anlauf, frische Strecke, müde Strecke ──
function zeit(w,art,hp){var d=laeufer(w,art),h=cl((hp==null?100:+hp||0)/100,.3,1),D=STRECKE[art]||STRECKE.dash;
 var vmax=(7+d.tempo*.12)*(.72+.28*h),acc=1.15+d.tempo/110,s0=60+d.ausdauer*3,tire=.0012*(1-d.ausdauer/140),t=.225+1/acc;
 if(D<=s0)return t+D/vmax;var sc=s0+.45/tire,e=Math.min(D,sc);t+=s0/vmax-Math.log(1-(e-s0)*tire)/(vmax*tire);
 return D>sc?t+(D-sc)/(.55*vmax):t}
// Ermüdung am Ziel (0 = keine): wer vorn läuft und hinten nachlässt, verliert gegen gleich schnelle Hunde, weil die Verfolger im Windschatten laufen
function fade(w,art){var d=laeufer(w,art),D=STRECKE[art]||STRECKE.dash,s0=60+d.ausdauer*3;return D<=s0?0:-Math.log(cl(1-(D-s0)*.0012*(1-d.ausdauer/140),.55,1))}
function kurve(art,stufe,lg,w,hp){var K=KURVEN&&KURVEN[art]&&KURVEN[art][stufe],k=K&&K[lg-1];if(!k)return 0;
 return 1-Math.pow(1+Math.exp(k[1]*Math.log(k[0]/zeit(w,art,hp))-(k[2]||0)*fade(w,art)),-(k[3]||1))}
function chance(w,art,lg,o){o=o||{};lg=cl(lg|0,1,5);if(!STRECKE[art])art='dash';var hp=o.hp==null?100:+o.hp||0,n=cl(o.runden|0||1,1,3),sieg,fin=1;
 if(n===1)sieg=kurve(art,'e',lg,w,hp);
 else if(n===2){fin=kurve(art,'t1',lg,w,hp);sieg=fin*kurve(art,'t2',lg,w,hp-RUNDE_HP)}
 else{fin=kurve(art,'d1',lg,w,hp)*kurve(art,'d2',lg,w,hp-RUNDE_HP);sieg=fin*kurve(art,'d3',lg,w,hp-2*RUNDE_HP)}
 var R=REIHEN[REIHEN.length-1];for(var i=0;i<REIHEN.length;i++)if(sieg>=REIHEN[i][0]){R=REIHEN[i];break}
 return{sieg:sieg,finale:fin,wort:R[2],skulls:R[1]}}
// ── Lernen: Prozent der Lücke, in ganzen Tausendsteln (abgerundet, damit jede Übung etwas bringt) ──
function lerne(rest,ue){var L=LERN[ue]||[0,0,0];function x(v,p){v=cl(v==null?1000:Math.round(+v)||0,0,1000);return Math.floor(v*(100-p)/100)}
 return{rt:x(rest&&rest.rt,L[0]),ra:x(rest&&rest.ra,L[1]),rk:x(rest&&rest.rk,L[2])}}
var API={AUS:AUS,STRECKE:STRECKE,ARTEN:ARTEN,LIGEN:LIGEN,PREIS:PREIS,REIHEN:REIHEN,ZUG_KG:ZUG_KG,ZUG_HOCH:ZUG_HOCH,LAST:LAST,EASY:EASY,RUNDE_HP:RUNDE_HP,LERN:LERN,
 werte:werte,liga:liga,lauf:lauf,chance:chance,lerne:lerne,gegner:gegner,zeit:zeit,fade:fade,rwArt:rwArt,RW:RW,laeufer:laeufer,hpVon:hpVon,
 EICHUNG:EICHUNG,eichung:eichung,_kurven:function(k){if(k!==undefined)KURVEN=k;return KURVEN},_zug:function(kg,hoch,last){if(kg!=null)ZUG_KG=kg;if(hoch!=null)ZUG_HOCH=hoch;if(last!=null)LAST=last;GR.clear()}};
if(NODE)module.exports=API;else root.AT3RENNWERTE=API;
})(typeof self!=='undefined'?self:this);
