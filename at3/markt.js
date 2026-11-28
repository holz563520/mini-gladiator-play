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
var NAH=['crops','animals'];   // deckt der Nahrungskorb (landwirtschaft.js), nicht noch einmal je Stand

// Daten: MJ = markt.json, waren, LWD = landwirtschaft.js daten(), rez = rezepte.json, stufen = stufen.json
function daten(MJ,waren,LWD,rez,stufen){
 var GR=[],gi={},wg={},W={},i;
 (waren.gruppen||[]).forEach(function(g){var b=g.bilanz||g.id;if(gi[b]==null){gi[b]=GR.length;GR.push({id:b,name:g.name,de:g.de,basis:0,n:0,halt:0})}
  if(g.id===b){GR[gi[b]].name=g.name;GR[gi[b]].de=g.de}});
 var gb={};(waren.gruppen||[]).forEach(function(g){gb[g.id]=g.bilanz||g.id});
 (waren.waren||[]).forEach(function(w){var b=gb[w.gruppe];if(b==null||gi[b]==null)return;var x=GR[gi[b]];wg[w.id]=gi[b];W[w.id]=w;x.basis+=w.preis||1;x.halt+=w.haltbar||365;x.n++});
 GR.forEach(function(x){x.basis=x.n?x.basis/x.n:1;x.halt=x.n?x.halt/x.n:365;x.rate=Math.min(1,(MJ.verderbJeHaltbar||0)/x.halt)});
 var tag=rez.tag_sek||600,rezGeb={};(rez.rezepte||[]).forEach(function(r){(rezGeb[r.geb]||(rezGeb[r.geb]=[])).push(r)});
 return{MJ:MJ,GR:GR,NG:GR.length,gi:gi,wg:wg,W:W,LWD:LWD,tag:tag,rezGeb:rezGeb,stufen:(stufen&&stufen.stufen)||[]}}

// Hat landwirtschaft.js diesen Eingang schon im Bedarf (wächst irgendwo oder lässt sich bis zur Feldware zurückverfolgen)?
function lwHat(LWD,L){for(var i=0;i<L.length;i++)if(LWD.kw[L[i]])return true;return !!LWD.halb[L[0]]}

// Ströme eines Orts je Spieltag aus der Ortsbilanz b (orte.js bilanz). LW = landwirtschaft.js. Rückgabe {an, be (je Gruppe), waren {id: {an, be}}}
function fluss(MD,LW,b){var an=new Float64Array(MD.NG),be=new Float64Array(MD.NG),WA={};
 function dazu(w,a,n){if(!(n>0))return;var g=MD.wg[w];if(g==null)return;var x=WA[w]||(WA[w]={an:0,be:0});if(a){an[g]+=n;x.an+=n}else{be[g]+=n;x.be+=n}}
 var o=LW.ausBilanz(MD.LWD,b);
 o.zeilen.forEach(function(z){dazu(z.ware,0,z.bedarf);dazu(z.ware,1,z.ernte)});
 (b.leit||[]).forEach(function(l){(MD.rezGeb[l.id]||[]).forEach(function(r){var t=MD.tag/(r.sek||MD.tag)*(l.n||1);
  (r.aus||[]).forEach(function(a){dazu(a.w,1,t*(a.n||1))});
  (r.ein||[]).forEach(function(e){if(e.opt)return;var L=e.oder||[e.w];if(lwHat(MD.LWD,L))return;dazu(L[0],0,t*(e.n||1))})})});
 var MJ=MD.MJ;MD.stufen.forEach(function(s,i){var leute=(b.stufen&&b.stufen[i])||0;if(!leute)return;
  [['grund',MJ.kopfGrund],['zusatz',MJ.kopfZusatz]].forEach(function(q){(s[q[0]]||[]).forEach(function(x){var w=x.w||(x.oder&&x.oder[0]);if(!w||!MD.W[w])return;
   if(NAH.indexOf(MD.W[w].gruppe)>=0)return;dazu(w,0,leute*q[1])})})});
 return{an:an,be:be,waren:WA,stufe:o.stufe.id,fehlLW:o.fehl}}

// Speicher für n Orte (alles flache Zahlenfelder, nichts je Ort als Objekt)
function neu(MD,n){var G=MD.NG;return{n:n,NG:G,v:new Float64Array(n*G),p:new Float64Array(n*G),fehl:new Float32Array(n*G),an:new Float32Array(n*G),be:new Float32Array(n*G),
 hat:new Uint8Array(n),tag:new Int32Array(n),ep:new Int32Array(n).fill(-1),ruh:new Uint8Array(n),f:new Float64Array(n).fill(1)}}
// Ströme setzen und Markt auf Tag 0 stellen (Vorrat = Soll, Preis 1)
function setze(MD,M,k,fl){var G=M.NG,o=k*G,S=MD.MJ.sollTage;for(var g=0;g<G;g++){M.an[o+g]=fl.an[g];M.be[o+g]=fl.be[g];M.v[o+g]=fl.be[g]*S;M.p[o+g]=1;M.fehl[o+g]=0}
 M.hat[k]=1;M.tag[k]=0;M.ep[k]=-1;M.ruh[k]=0;M.f[k]=1}

// Zielpreis aus Vorrat v, Angebot a, Bedarf b
function ziel(MJ,v,a,b){if(!(b>0))return a>0?MJ.pMin:1;var S=MJ.sollTage,r=(v+a*S)/(2*b*S),f=r>0?Math.pow(r,-MJ.elast):MJ.pMax;return f<MJ.pMin?MJ.pMin:f>MJ.pMax?MJ.pMax:f}
// Ein Spieltag für Ort k, Faktor fa (Einwohner zur Spielzeit / Grundeinwohner). Rückgabe: größte Änderung (relativ), daran erkennt bis() die Ruhe
function schritt(MD,M,k,fa){var MJ=MD.MJ,G=M.NG,o=k*G,S=MJ.sollTage,K=MJ.kapTage,D=MJ.daempf,MS=MJ.maxSchritt,mx=0;
 for(var g=0;g<G;g++){var v0=M.v[o+g];var i=o+g,a=M.an[i]*fa,b=M.be[i]*fa,v=M.v[i]+a,u=b<v?b:v;v-=u;M.fehl[i]=b-u;
  var so=b*S;if(v>so)v-=(v-so)*MD.GR[g].rate;var cap=K*(a>b?a:b);if(v>cap)v=cap;M.v[i]=v;
  var p=M.p[i],z=ziel(MJ,v,a,b),d=(z-p)*D,m=p*MS;if(d>m)d=m;else if(d<-m)d=-m;M.p[i]=p+d;
  var dv=Math.abs(v-v0)/(v0+1),dp=Math.abs(d)/p;if(dv>mx)mx=dv;if(dp>mx)mx=dp}
 M.tag[k]++;return mx}
// Ort k bis zum Spieltag zt vorrechnen. faktor(k, ep) liefert den Einwohnerfaktor der Epoche (wird je Epoche einmal gefragt). Ruhe: ändert ein Tag nichts
// mehr (alle Gruppen unter RUHE), bleibt der Ort stehen, bis sich der Einwohnerfaktor ändert (gleich, ob Tag für Tag oder in einem Zug aufgeholt). Rückgabe: gerechnete Tage
var RUHE=1e-6;
function bis(MD,M,k,zt,faktor,EPOCHE){var n=0;EPOCHE=EPOCHE||10;while(M.tag[k]<zt){var t=M.tag[k],e=t>0?Math.floor(t/EPOCHE):0;
  if(e!==M.ep[k]){M.ep[k]=e;var f=faktor?faktor(k,e):1;if(f!==M.f[k])M.ruh[k]=0;M.f[k]=f}
  if(M.ruh[k]){M.tag[k]=Math.min(zt,(e+1)*EPOCHE);continue}
  if(schritt(MD,M,k,M.f[k])<RUHE)M.ruh[k]=1;n++}return n}

function ampel(MJ,p){return p<MJ.billig?'cheap':p>MJ.teuer?'dear':'fair'}
// Auskunft für Ort k: je Gruppe Preis (Faktor und Geld), Vorrat, Angebot, Bedarf, Fehlmenge (heute, mit Faktor)
function info(MD,M,k){var G=M.NG,o=k*G,fa=M.f[k],L=[];
 for(var g=0;g<G;g++){var i=o+g,a=M.an[i]*fa,b=M.be[i]*fa;if(!(a>0)&&!(b>0))continue;var x=MD.GR[g];
  L.push({id:x.id,name:x.name,p:M.p[i],preis:x.basis*M.p[i],v:M.v[i],an:a,be:b,fehl:M.fehl[i],ampel:ampel(MD.MJ,M.p[i])})}
 return{k:k,tag:M.tag[k],faktor:fa,gruppen:L}}
// Einzelne Waren eines Orts (Details): aus den Strömen fl, Preis = Grundpreis der Ware × Faktor ihrer Gruppe
function details(MD,M,k,fl){var G=M.NG,o=k*G,fa=M.f[k],L=[];
 Object.keys(fl.waren).forEach(function(w){var x=fl.waren[w],g=MD.wg[w];L.push({id:w,name:MD.W[w].name,gruppe:MD.GR[g].id,an:x.an*fa,be:x.be*fa,preis:(MD.W[w].preis||1)*M.p[o+g]})});
 L.sort(function(a,b){return(b.be-b.an)-(a.be-a.an)||(a.id<b.id?-1:1)});return L}

var API={daten:daten,fluss:fluss,neu:neu,setze:setze,ziel:ziel,schritt:schritt,bis:bis,ampel:ampel,info:info,details:details};
root.AT3MARKT=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
