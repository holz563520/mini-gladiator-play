// WAS DIE DATEI TUT: Alle Attacken an der Haupuppe (UNTERGRUND_FAHRPLAN.md, Schritt UG3c): self.L4ATTACKEN. Ein Übender schlägt mit allen Attacken aus 1.0 abwechselnd auf die
// Puppe ein, dazwischen zufällige 2er-, 3er- und 4er-Combos. Nur fürs Auge: lernt nichts, rechnet nichts, verbraucht keinen Spielzufall.
// · Bilder: KK.uebungsbild 'att:…' und 'combo:…' (kampfkern.js, Bewegungen und Zeiten aus techniques.js und M.meleeTiming). Was er darf (Waffe, Schild, Klasse), steht im Streifen (kann).
// · neu({id, seed, bereich, platz, richtung, anlauf, ab, ort}) → {takt(dt), b, col, vor, stand, still(), weiter(), frei(), z, u, i}. Höchstens zwei Streifen je Gladiator: einer läuft,
//   der nächste lädt im Voraus (L4LEUTE.uebung, Fach 1 und 2). Nie zweimal dasselbe hintereinander, Können und „lange nicht gezeigt“ machen eine Attacke wahrscheinlicher.
// · antwort() → Feder der Puppe: kipp, druck, stoss, kopf je Attacke (Tabelle WUCHT); jeder Treffer zählt einzeln, der vorige klingt darunter aus.
// Notausschalter ?ug3c=0 (oder ?ug=0): Datei wird nicht geladen, das Musterstück schlägt wie in UG1.
(function(root){
'use strict';
function KE(){return root.L4KELLER}if(/[?&](ug|ug3c)=0\b/.test(root.location&&root.location.search||''))return;
// je Attacke: [Wucht 0–1 (Stroh, Splitter), kippen, nach unten drücken, zurückstoßen (Punkte), Kopf wackelt, Kopf darf abfallen]
var WUCHT={slash:[.6,11,0,0,11,1],overhead:[.7,3,8,0,7,1],thrust:[.4,5,0,4,5,0],spin:[1,18,0,2,17,1],kick:[.45,8,0,4,9,0],shieldBash:[.65,10,0,5,12,1],charge:[1,17,5,6,17,1],pierce:[.7,6,0,5,6,0],sand:[0,1.5,0,0,4,0],
 heartStab:[.5,6,0,4,6,0],lungStab:[.5,5,0,5,5,0],organStab:[.5,4,0,5,3,0],gutting:[.9,12,0,1,8,1],ribBreaker:[.75,10,4,3,9,1],pelvisBreaker:[.75,5,5,5,5,0],throatBlow:[.6,9,0,0,18,1],collarBreaker:[.75,5,8,0,10,1],neckBreaker:[.8,9,6,0,19,1],zug:[.2,-5,0,-2,-5,0]};
var GRUND=['slash','thrust','overhead','spin'];   // Combos wie startTechniquePreview
function wurf(seed){var z=(seed|0)||1;return function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function gewicht(koennen,alter){return Math.pow(6+koennen,1.4)*(1+.4*Math.min(12,alter))}
// Nächste Attacke: st = {letzte, runde, gezeigt:{art: Runde}}, kann = [[art, Können]], combo = Können in Combos
function waehle(rnd,st,kann,combo,anlauf){var runde=st.runde=(st.runde|0)+1,gz=st.gezeigt=st.gezeigt||{},da={};kann.forEach(function(k){da[k[0]]=k[1]});
 if(runde>2&&!st.warCombo&&rnd()<.3+.4*Math.min(100,combo||0)/100){var n=2+Math.floor(rnd()*3),c=[];
  for(var i=0;i<n;i++){var pool=GRUND.filter(function(k){return da[k]!=null&&k!==(i?c[i-1]:st.letzte)});c.push(pool[Math.floor(rnd()*pool.length)])}
  st.warCombo=true;st.letzte=c[n-1];return'combo:'+c.join('+')}
 var l=kann.filter(function(k){return k[0]!==st.letzte&&(k[0]!=='charge'||anlauf>0)}),s=0,g=l.map(function(k){var w=gewicht(k[1],runde-(gz[k[0]]||0));s+=w;return w}),r=rnd()*s,j=0;
 while(j<l.length-1&&(r-=g[j])>0)j++;
 l.forEach(function(k,i){if(runde-(gz[k[0]]||0)>2*kann.length&&(gz[k[0]]||0)<(gz[l[j][0]]||0))j=i});      // zu lange nicht gezeigt: jetzt dran, damit wirklich alle vorkommen
 var a=l.length?l[j][0]:'slash';gz[a]=runde;st.letzte=a;st.warCombo=false;return'att:'+a+(a==='charge'?':'+anlauf:'')}

function neu(o){var rnd=wurf((o.seed|0)*31+(o.id|0)*7919+(o.platz|0)*101+5),dir=o.richtung?1:0,ri=dir?-1:1,anl=o.anlauf==null?40:o.anlauf,st={},ORT=o.bereich||'dummies',
 lauf=null,naechst=null,warte=0,bz=0,tempo=1,halt=false;
 var A={b:null,col:0,vor:0,stand:0,z:'laedt',u:'',i:0,treffer:0};      // z: laedt, pause, schlag, still
 // Streifen fragen (hält ihn auch am Leben): b = da, voll = Speicher knapp, sonst lädt er noch
 function hole(x){var L=root.L4LEUTE,b=L&&L.uebung?L.uebung(o.id,x.u,dir,x.fach):null;x.voll=b===false;return x.b=b&&b.bild&&b.folge?b:null}
 function frei(x){var L=root.L4LEUTE;if(x&&L&&L.uebungFrei)L.uebungFrei(o.id,x.fach);if(x)x.b=null}
 function plane(){naechst={u:waehle(rnd,st,lauf.b.kann,lauf.b.combo,anl),fach:3-lauf.fach,b:null};hole(naechst)}
 function los(){A.z='schlag';A.i=0;A.u=lauf.u;bz=0;tempo=.93+rnd()*.16;plane()}
 function melde(art,mal){KE().treffer({bereich:ORT,platz:o.platz|0,staerke:(WUCHT[art]||WUCHT.slash)[0]*(mal||1),richtung:ri,art:art})}
 function schritt(b){var i=A.i,t=b.treffern;if(i===b.wurf&&o.ort){var q=o.ort();KE().teile.wirf({bereich:ORT,art:'sand',x:q[0]+ri*14,y:q[1]-12,boden:q[1]+1,n:18,richtung:ri,staerke:1.1})}if(i===b.zug)melde('zug');
  for(var k=0;k<t.length;k++)if(t[k].i===i){A.treffer++;melde(t[k].art,.9+rnd()*.2);if(k===t.length-1&&o.ab&&o.ab({art:t[k].art,n:t.length,kopf:!!(WUCHT[t[k].art]||WUCHT.slash)[5],uebung:A.u}))halt=true;return true}
  return i===b.wurf}
 A.still=function(){halt=true};A.weiter=function(){halt=false;if(A.z==='still'){A.z='pause';warte=.5}};
 A.frei=function(){frei(lauf);frei(naechst);lauf=naechst=null;A.b=null;A.z='laedt';A.vor=0};
 A.naechste=function(){return naechst&&naechst.u};A.kann=function(){return lauf&&lauf.b?lauf.b.kann:null};
 A.zeige=function(u){if(lauf&&lauf.b){naechst={u:u,fach:3-lauf.fach,b:null};st.letzte=u.split(':')[1].split('+').pop();hole(naechst)}};      // bestimmte Attacke als nächste (Werkzeuge, Prüfbilder)
 A.takt=function(dt){
  if(!lauf){lauf={u:'att:slash',fach:1,b:null};st.letzte='slash'}
  var b=hole(lauf);if(naechst)hole(naechst);
  if(!b){A.b=null;A.vor=0;A.col=0;A.z='laedt';return A}      // Besitzer zeigt den Grundstreifen
  A.stand=b.stand;
  if(A.z==='laedt'){if(lauf.gleich){lauf.gleich=false;los()}else{A.z='pause';warte=.4;if(!naechst)plane()}}
  if(A.z==='schlag'){A.i=Math.min(A.i,b.folge.length-1);bz+=dt*1000*tempo;
   while(bz>=b.dauer[A.i]){bz-=b.dauer[A.i];if(++A.i>=b.folge.length){A.z=halt?'still':'pause';warte=(b.treffern.length>1?1.1:.45)+rnd()*.9;break}
    if(schritt(b)){bz=0;break}}      // ein Takt überspringt nie ein Trefferbild
   if(A.z==='schlag'){A.b=b;A.col=b.folge[A.i];A.vor=b.vor[A.i];return A}}
  A.b=b;A.vor=0;if(halt)A.z='still';if(A.z==='still'){A.col=b.ruhe;return A}
  // Pause: Waffe sinken lassen, verschnaufen, wieder hoch
  warte-=dt;A.col=warte>.2&&warte<1.4?b.ruhe:b.folge[0];
  if(warte<=0&&naechst){if(naechst.b){lauf=naechst;los();b=lauf.b;A.b=b;A.col=b.folge[0];A.stand=b.stand}
   else if(naechst.voll){frei(lauf);lauf=naechst;naechst=null;lauf.gleich=true}}      // Speicher knapp: nur ein Streifen, er lädt jetzt
  return A};
 return A}

// Feder der Puppe: je Größe die letzten zwei Treffer, der ältere klingt darunter aus
function antwort(){var zeit=0,H=[null,null],R={kipp:0,druck:0,stoss:0,kopf:0};
 function aus(h,f){if(!h)return;var s=zeit-h.t,E=KE(),p=E.ausschlag;R.kipp+=f*h.r*h.w[1]*h.s*p(E.pendel('puppe'),s);R.druck+=f*h.w[2]*h.s*Math.max(-.35,p(E.pendel('brett'),s));R.stoss+=f*h.r*h.w[3]*h.s*p(E.pendel('brett'),s);R.kopf+=f*h.r*h.w[4]*h.s*p(E.pendel('kopf'),s-.04)}
 function rechne(){R.kipp=R.druck=R.stoss=R.kopf=0;aus(H[0],1);if(H[1])aus(H[1],Math.max(0,1-(H[0].t-H[1].t))*.5)}
 R.treffer=function(s,r,art){var w=WUCHT[art]||WUCHT.slash;H[1]=H[0];H[0]={t:zeit,w:w,r:r<0?-1:1,s:w[0]?Math.max(.8,Math.min(1.15,s/w[0])):1};rechne()};
 R.takt=function(dt){zeit+=dt;rechne()};return R}
root.L4ATTACKEN={neu:neu,antwort:antwort,waehle:waehle,wurf:wurf,WUCHT:WUCHT,GRUND:GRUND};
})(typeof self!=='undefined'?self:this);
