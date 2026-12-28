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
// Alle Zahlen sind Vorschläge (Regel 11). Die Kurven in KURVEN sind seit HR8 an den Feldern aus rennfeld.js gemessen: node tools/hr-messen.cjs hr1 fit --hr5 --schreiben misst neu und trägt sie hier ein, tests/at3-hr1.cjs prüft sie.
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
 dash:{e:[[14.158,28.84,0.7,0.45],[13.336,24.68,-3.99,0.45],[12.526,24.76,15.65,0.45],[11.857,24.49,8.04,0.45],[11.632,34.04,-1.07,0.45]],
  t1:[[14.794,28.75,9.8,0.55],[14.095,28.68,15.01,0.55],[13.128,26.44,0.4,0.55],[12.575,28.72,-1.53,0.55],[12.204,38.09,33.01,0.55]],
  t2:[[15.249,27.23,4.66,0.45],[14.517,25.6,29.87,0.45],[13.422,29.89,102.72,0.45],[13.169,34.22,-34.17,0.45],[12.704,34.21,509.03,0.45]],
  d1:[[15.498,31,12.94,0.45],[14.616,29.95,-11.34,0.45],[13.928,30.92,4.34,0.45],[13.177,27.44,5.94,0.45],[12.587,29.09,-9.05,0.45]],
  d2:[[16.761,28.12,-9.93,0.45],[15.689,28.27,-7.6,0.45],[14.935,27.67,-4.66,0.45],[14.135,29.43,-6.93,0.45],[13.58,28.82,9.92,0.45]],
  d3:[[16.634,27.3,8.39,0.45],[15.822,27.57,7.28,0.45],[14.802,30.12,25.26,0.45],[14.098,30.19,-9.72,0.45],[13.683,29.49,-19.45,0.45]]},
 mile:{e:[[30.717,25.49,6.17,0.45],[28.934,27.91,9.48,0.45],[26.675,24.86,4.66,0.45],[24.817,26.73,4.57,0.45],[23.69,31.06,8.38,0.45]],
  t1:[[31.421,28.67,2.09,0.55],[29.93,28.23,7.22,0.55],[28.037,29.17,4.81,0.55],[25.732,25.26,-0.14,0.55],[24.659,30.28,2.46,0.55]],
  t2:[[32.196,21.84,6.22,0.55],[30.307,24.94,7.52,0.55],[28.367,29.47,6.71,0.55],[25.575,28.94,-1.17,0.55],[24.898,23.94,12.9,0.55]],
  d1:[[32.71,28.78,2.29,0.55],[30.521,28.85,1.77,0.55],[28.443,25.95,-1.72,0.55],[26.396,24.44,-2.88,0.55],[25.451,25.91,3.31,0.55]],
  d2:[[34.476,28.29,0.36,0.7],[32.801,25,3.75,0.7],[30.616,26.94,3.19,0.7],[28.778,26.03,4.67,0.7],[26.805,25.76,0.57,0.7]],
  d3:[[35.838,24.43,6.27,0.45],[33.33,24.33,4.27,0.45],[31.672,28.56,7.83,0.45],[29.538,27.09,8.76,0.45],[27.843,28.39,5.57,0.45]]},
 long:{e:[[76.951,23.58,6.91,0.45],[70.432,23.74,6.65,0.45],[63.126,22.8,5.49,0.45],[60.394,23.8,10.02,0.45],[56.387,30.71,13.21,0.45]],
  t1:[[75.279,24.26,3.49,0.7],[69.882,24.75,3.77,0.7],[64.967,25.82,4.3,0.7],[58.55,26.69,3.02,0.7],[54.779,30.35,4.16,0.7]],
  t2:[[80.547,22.37,6.24,0.45],[74.198,23.09,6.22,0.45],[70.525,24.98,8.85,0.45],[64.894,28.66,10.04,0.45],[61.227,31.1,12.85,0.45]],
  d1:[[78.644,26.61,2.53,0.55],[72.784,25.85,2.79,0.55],[66.435,26.42,2.52,0.55],[61.751,26.13,3.47,0.55],[56.394,25.63,2.23,0.55]],
  d2:[[83.374,24.39,2.84,0.7],[78.389,22.88,3.58,0.7],[70.592,23.97,2.27,0.7],[63.934,27.1,0.88,0.7],[60.341,25.46,2.19,0.7]],
  d3:[[88.403,22.05,6.26,0.45],[81.039,24.38,6.11,0.45],[74.516,26.06,6.38,0.45],[71.141,22.64,9.13,0.45],[68.253,22.9,13.64,0.45]]},
 weight:{e:[[11.23,28.16,3.19,0.45],[10.588,29.03,5.16,0.45],[9.902,29.79,2.75,0.45],[9.406,29.08,6.19,0.45],[8.932,36.2,-0.94,0.45]],
  t1:[[11.842,31.26,3.64,0.45],[11.148,32.59,1.71,0.45],[10.469,32.72,0.24,0.45],[9.948,29.82,5.4,0.45],[9.487,40.87,1.14,0.45]],
  t2:[[11.909,23.84,-1.3,0.45],[11.418,32.94,6.21,0.45],[10.561,32.16,-1.12,0.45],[10.258,32.74,6.39,0.45],[9.524,28.69,-6.14,0.45]],
  d1:[[12.268,32,2.93,0.45],[11.515,31.35,-0.85,0.45],[10.814,30.04,1.04,0.45],[10.261,28.57,2.42,0.45],[9.748,24.34,4.09,0.45]],
  d2:[[13.038,28.22,0.32,0.55],[12.273,28.04,0.53,0.55],[11.553,32,1.38,0.55],[11.046,31.2,6.44,0.55],[10.407,25.91,-0.38,0.55]],
  d3:[[13.143,24.32,-0.48,0.45],[12.33,27.6,1.53,0.45],[11.59,28.16,7.32,0.45],[11.186,26.82,8.12,0.45],[10.656,28.27,5.84,0.45]]}}/*ENDE*/;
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
