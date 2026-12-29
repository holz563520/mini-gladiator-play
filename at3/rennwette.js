// WAS DIE DATEI TUT: Die Wette auf den eigenen Hund bei Lucky Septimus im Weltkern (Schritt HR9, HUNDERENNEN_FAHRPLAN.md; self.AT3RENNWETTE): schätzt die Siegchance aus dem, was Septimus sieht, und macht daraus die Quote. Nur Rechnung.
// Gebucht wird in rennturnier.js (Befehl hrWette, Feld wette in z.hrt): Einsatz weg beim Setzen, Gewinn mit der Heimkehr, je genau einmal. Oberfläche: rennen/wettstand.js.
// Was Septimus weiß: Rasse, die letzten drei Läufe aus dem Buch (der beste zählt, absichtlich verlieren hilft also nicht), dazu was jeder am Start sieht: die Liga auf dem Halsband und wie frisch der Hund ist.
// Was er nicht weiß: Seed, Anlagen, Lauftraining. Wer einen Hund heimlich vorbereitet, bekommt darum beim ersten Mal eine zu gute Quote (gewollt, klein durch Einsatz und Höchstquote).
// Quote = Auszahlung samt Einsatz je Gold = 0,85 / geschätzte Chance, höchstens 5. Liegt die Chance unter 17 %, müsste die Quote über 5 gehen, damit das Haus nur 15 % behält: dann nimmt er keine Wette an (long),
//  ebenso wenn die Quote unter 1,1 fiele (sure). So stimmt der Satz „On average you lose 15 %“ bei jeder Wette, die es gibt.
// KAL gleicht die Schätzung an echte Turniere an, gemessen und eingetragen mit node tools/hr9-messen.cjs fit --schreiben: je Form und Rennart [ohne Buch, mit Buch], je [b, a Liga 1 … a Liga 5] in ln(p/(1−p)) = a + b · ln(p0/(1−p0)). Unter p0 = AB nimmt er nie an.
// Schnittstelle: angebot({hunde:[{rasse, hp, liga, rennen}], art, form, liga}) → {ok:1, quote, chance, verlust:15, max, stufen} | {ok:0, grund:'long'|'sure', chance, max} · roh(hund, art, form, liga) → Schätzung vor KAL · zahlt(gold, quote) → Auszahlung
//  Zwei eigene Hunde: eine Wette darauf, dass einer von beiden gewinnt. Notausschalter ?hr9=0 (und ?hr=0): keine Wette, eine laufende kommt zurück. Alle Zahlen sind Vorschläge (Regel 11). Kosten: unter 0,5 ms je Frage, nichts wächst mit der Welt.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr9?=0(?![0-9])/.test(Q),MAX=[10,20,40,70,120],STUFEN=[[3,6,10],[5,10,20],[10,20,40],[20,40,70],[30,60,120]],HAUS=.15,HOCH=5,TIEF=1.1,LAEUFE=3,RUNDEN={einzel:1,tag:2,gross:3},PROBEN=24,AB=.09;
var KAL=/*KAL*/{"einzel:dash":[[0.685,-0.755,-0.392,-0.019,-0.08,-0.309],[0.848,-0.942,-0.483,-0.398,-0.474,-1.553]],"einzel:weight":[[1.129,-0.256,-0.086,-0.171,-0.171,-0.171],[0.446,-2.008,-1.58,-1.801,-1.598,-1.329]],"tag:mile":[[1,0,0,0,0,0],[0.386,-2.025,-1.823,-1.74,-1.882,-2.121]],"tag:long":[[1,0,0,0,0,0],[0.496,-2.064,-1.72,-1.719,-2.096,-2.728]],"gross:long":[[1,0,0,0,0,0],[0.342,-2.088,-1.76,-1.813,-2.117,-2.144]],"gross:mile":[[1,0,0,0,0,0],[0.358,-2.018,-1.886,-1.611,-1.763,-2.273]]}/*ENDE*/;
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function RW(){return mod('AT3RENNWERTE','rennwerte.js')}
function cl(v,a,b){return Math.min(b,Math.max(a,v))}
// So sieht ein untrainierter Hund dieser Rasse im Mittel aus: 24 feste Probehunde
var TYP={};
function typisch(rasse){if(TYP[rasse])return TYP[rasse];var W=RW(),s={tempo:0,ausdauer:0,kraft:0,zug:0},i,w,k;for(i=0;i<PROBEN;i++){w=W.werte({rasse:rasse,seed:(i+1)*2654435761>>>0,rt:1000,ra:1000,rk:1000});for(k in s)s[k]+=w[k]/PROBEN}return TYP[rasse]=s}
function plus(w,d){var o={};for(var k in w)o[k]=cl(w[k]+d,1,99);return o}
// Liga auf dem Halsband: Rennwert, den Hunde dieser Liga haben (Grenzen wie AT3RENNWERTE.liga)
function band(l){var L=RW().LIGEN;return[l>1?L[l-1][0]+3:0,l<5?L[l][0]+3:99]}
function ausZeit(w,r){var W=RW(),a=-60,b=60,m,i;for(i=0;i<14;i++){m=(a+b)/2;if(W.zeit(plus(w,m),r.art,100)>r.zeit)a=m;else b=m}return(a+b)/2}
function roh(h,art,form,liga){var W=RW(),w=typisch(h.rasse),B=band(h.liga),v=W.rwArt(w,art),R=(h.rennen||[]).filter(function(r){return r&&r.zeit>0&&W.STRECKE[r.art]}).slice(-LAEUFE),d,best=-99;
 if(R.length){R.forEach(function(r){best=Math.max(best,ausZeit(w,r))});d=cl(v+best,B[0]+.5,B[1]-.5)-v}else d=cl(v,B[0]+2,B[1]-2)-v;
 return cl(W.chance(plus(w,d),art,liga,{hp:h.hp==null?100:h.hp,runden:RUNDEN[form]||1}).sieg,.0005,.995)}
function chance(h,art,form,liga){var p=roh(h,art,form,liga),K=KAL[form+':'+art],k=K&&K[(h.rennen||[]).length?1:0];return p<AB?p*.5:k?1/(1+Math.exp(-k[cl(liga|0,1,5)]-k[0]*Math.log(p/(1-p)))):p}
function angebot(o){var l=cl(o.liga|0,1,5),nein=1,p,q;o.hunde.forEach(function(h){nein*=1-chance(h,o.art,o.form,l)});p=1-nein;q=Math.round(100*(1-HAUS)/p)/100;
 if(q>HOCH)return{ok:0,grund:'long',chance:Math.round(p*100),max:MAX[l-1]};if(q<TIEF)return{ok:0,grund:'sure',chance:Math.round(p*100),max:MAX[l-1]};
 return{ok:1,quote:q,chance:Math.round(p*100),verlust:Math.round(HAUS*100),max:MAX[l-1],stufen:STUFEN[l-1].slice()}}
function zahlt(gold,quote){return Math.round(gold*quote)}
var API={AUS:AUS,MAX:MAX,STUFEN:STUFEN,HAUS:HAUS,HOCH:HOCH,AB:AB,typisch:typisch,roh:roh,chance:chance,angebot:angebot,zahlt:zahlt,_kal:function(k){if(k)KAL=k;return KAL}};
if(NODE)module.exports=API;else root.AT3RENNWETTE=API;
})(typeof self!=='undefined'?self:this);
