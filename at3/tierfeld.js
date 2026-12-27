// WAS DIE DATEI TUT: Die Konkurrenz der Tierturniere (Schritt TK3, TIERTURNIER_FAHRPLAN.md; self.AT3TIERFELD): 25 bekannte fremde Tiere mit Besitzern und Handtuchgrenze, ihre Erben, Lückenfüller und die Lieblingsart je Arena.
// Schnittstelle (fest, siehe Fahrplan):
//  feld(z, termin, sorte, kg, n) → [{id|null, name, besitzer, klasse, sorte, seed, stufe, kg, tuch}], n Gegner mit 85 bis 115 % von kg, nie einer doppelt, fest aus Welt-Seed, Termin, Sorte und kg. Leer, wenn es diese Sorte nicht gibt.
//   sorte = hund | katze | baer | rind | hahn · termin = {id, tag, k, stufe} (mehr wird nicht gelesen) · klasse, sorte, seed, stufe wie tieruebung.js · tuch 45 | 35 | 25 | 15 | 0 (nie), beim Rind immer 0 (ohne Bedeutung)
//  liebling(w, k) → Lieblingsart der Arena k ('' ohne Arena), w = {seed, A} wie arenapark.js
// Dazu, für die Schritte danach:
//  wer(id) → {id, stamm, name, besitzer, …} zu einer Kennung aus feld (für Bilanz und Bite Book); Texte: sprache/tierfremd-en.json gegner.<stamm>.satz und .macke
//  hahn(CF, f) → schlanker Hahn aus hahn/rassen.js auf der Stufe f.stufe, für das Feld hahn im Auftrag von tieruebung.js
//  gefallen(z, id) → ein bekanntes Tier ist gegen den Spieler gestorben; ab dann kommt der Erbe („Mild Concern II“). Zählt in z.tks.erben {id: Anzahl}, das Feld gehört dem Tierstall (TK8), der einmalige Aufruf dem Turnier (TK10).
// Bekannte: Passt das eigene Gewicht, kommt das bekannte Tier selbst. Sonst bringt derselbe Besitzer sein leichteres oder schwereres mit (Minor Offence statt Prior Offence). Dafür sind die Gewichte in Bänder von 20 % geteilt,
// je Band ist es immer dasselbe Tier (Kennung offence:7): Man trifft mit einem Terrier genauso alte Bekannte wieder wie mit einem Mastiff. Bekannte Tiere sind in jeder Welt gleich, nur Auswahl und Lückenfüller hängen am Seed.
// Wie viele: 7 Gegner → 4 Bekannte, 15 → alle 5, dazwischen 2, Einzelkampf → meist einer (im Ring der Lieblingsart immer), und zwar der, der im großen Ring desselben Termins fehlt.
// Macke: die Handtuchgrenze. Rinder haben kein Handtuch und beim Hahn zählt nur „nie“ (TK6), darum haben ihre Besitzer dazu eine andere Stufe (Feld stufe) oder ein volles Gewicht (schwer1).
// Kosten: nichts, bis jemand fragt; ein bekanntes Tier wird je Band einmal gesucht und gemerkt. Kein Math.random, nichts wächst mit der Welt. Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?tk3=0 und ?tk=0 (feld leer, liebling '').
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk3?=0(?![0-9])/.test(Q),VON=.85,BIS=1.15,BAND=1.2,ARTEN=['hund','katze','baer','rind','hahn'],AB={hund:12,katze:12,baer:12,rind:12,hahn:.2},TUECHER=[45,35,35,35,25,25,15,15,0],MERK=400;
var GEH={},DAT={};
function mod(g,f){if(root[g])return root[g];if(NODE){var m=require('./'+f);return root[g]||m}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TT(){return mod('AT3TIERTRAINING','tiertraining.js')}
function HA(){return mod('AT3HAHN','hahn/rassen.js')}
function CF(){return mod('CF','../hahn-engine.js')}
function AP(){return mod('AT3ARENAPARK','arenapark.js')}
function json(f){if(DAT[f])return DAT[f];if(NODE)return DAT[f]=require('./daten/'+f);var x=new XMLHttpRequest();x.open('GET','daten/'+f+Q,false);x.send();return DAT[f]=JSON.parse(x.responseText)}
function D(){return json('tiere-fremd.json')}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return mix(h)}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}

// ── Rassen und Gewicht ── je Sorte [{klasse, sorte, rasse, kg0}]: genau die, die der Spieler auch haben kann
var RL={};
function rassen(srt){if(RL[srt])return RL[srt];var L=[],F=D().fangbar,T=srt==='hund'||srt==='hahn'?null:json('tiertraining.json')[srt];
 if(srt==='hahn')HA().RASSEN.forEach(function(r){L.push({klasse:'hahn',sorte:r.id,rasse:r.id,kg0:r.kg})});
 else if(srt==='hund'){var W={};F.wolf.forEach(function(x){W[x[1]]=x[0]});json('hunderassen.json').rassen.forEach(function(r){L.push(eigen(W,r.id)?{klasse:'wolf',sorte:W[r.id],rasse:r.id,kg0:r.kg}:{klasse:'hund',sorte:r.id,rasse:r.id,kg0:r.kg})})}
 else F[srt].forEach(function(x){L.push({klasse:srt,sorte:x[0],rasse:x[1],kg0:T[x[1]][0]})});return RL[srt]=L}
// echtes Gewicht dieses einen Tiers, wie es auch im Kampf wiegt
function kilo(srt,rasse,seed){return srt==='hahn'?HA().neu(CF(),seed,{rasse:rasse,tag:1}).weight:TT()._kilo(srt,rasse,seed)}
// Ein Tier zwischen a und b Kilo: Rassen mit passendem Grundgewicht ab einer Stelle der Reihe nach, je Rasse einige Seeds. weg = Rassen, die nur im Notfall drankommen
function suche(srt,a,b,h,weg){var m=(a+b)/2,L=rassen(srt),P,w,i,j,s,k;
 for(w=1.18;w<4;w*=1.35){P=L.filter(function(r){return r.kg0<=m*w&&r.kg0*w>=m});if(!P.length)continue;P=P.map(function(r){return[(weg&&weg[r.rasse]?1:0),hash(h+r.rasse),r]}).sort(function(x,y){return x[0]-y[0]||x[1]-y[1]}).map(function(x){return x[2]});
  for(i=0;i<P.length&&i<12;i++)for(j=0;j<(srt==='hahn'?12:40);j++){s=mix(hash(h+P[i].rasse)+Math.imul(j+1,0x9e3779b1))||1;k=kilo(srt,P[i].rasse,s);if(k>=a&&k<=b)return{r:P[i],seed:s,kg:k}}}
 // ganz am Rand (der schwerste Hund, der leichteste Zwerghahn): in der letzten Auswahl länger suchen
 for(j=40;P&&P.length&&j<(srt==='hahn'?1500:3000);j++){i=j%P.length;s=mix(hash(h+P[i].rasse)+Math.imul(j+1,0x9e3779b1))||1;k=kilo(srt,P[i].rasse,s);if(k>=a&&k<=b)return{r:P[i],seed:s,kg:k}}return null}

// ── Die 25 Bekannten ──
var NR=null;
function stamm(id){if(!NR){NR={};ARTEN.forEach(function(s){D().tiere[s].forEach(function(t,i){NR[t.id]={t:t,srt:s,i:i}})})}var k=String(id).split(':')[0];return eigen(NR,k)?NR[k]:null}
function roemisch(n){var s='',W=[[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];W.forEach(function(w){while(n>=w[0]){s+=w[1];n-=w[0]}});return s}
// Gewichtsband: jedes Tier darin darf gegen alle Gegner dieses Bands. Kleine wiegen ganze Kilo, da ist jedes Kilo ein Band
function band(srt,kg){if(srt!=='hahn'&&kg<AB[srt])return{n:Math.round(kg)+'k',a:kg,b:kg,klein:1};var i=Math.floor(Math.log(kg/AB[srt])/Math.log(BAND)+1e-9),u=AB[srt]*Math.pow(BAND,i);return{n:i,a:u,b:u*BAND}}
var GM={},GMN=0;
function merke(k,f){if(eigen(GM,k))return GM[k];if(++GMN>MERK){GM={};GMN=1}return GM[k]=f()}
function original(t,srt,tote){return merke(t.id+'#'+tote,function(){var s,j=0,k,g=grund(srt,t.rasse);do{s=mix(hash('tk3:'+t.id+':'+tote)+j)||1;k=kilo(srt,t.rasse,s)}while(Math.abs(k/g-1)>.08&&++j<200);return{r:{klasse:t.klasse,sorte:t.sorte,rasse:t.rasse},seed:s,kg:k}})}
function grund(srt,r){return rassen(srt).filter(function(x){return x.rasse===r})[0].kg0}
function tote(z,id){var e=z.tks&&z.tks.erben;return e&&eigen(e,id)&&e[id]>0?e[id]|0:0}
// Die fünf Begleiter eines Bands, der Reihe nach gesucht, damit sie möglichst verschiedene Rassen haben. n > 0: der Erbe eines Gefallenen, einzeln
function einer(srt,B,i,n,weg){var t=D().tiere[srt][i],a=VON*B.b,b=BIS*B.a;if(t.schwer1)a=Math.max(a,b*(B.klein||srt==='hahn'?.8:.94));return suche(srt,a,b,'tk3:'+t.id+':'+B.n+':'+n+':',weg)}
function begleiter(srt,B,i,n){if(n)return merke(srt+B.n+':'+i+'#'+n,function(){return einer(srt,B,i,n,null)});
 return merke(srt+B.n,function(){var weg={};return[0,1,2,3,4].map(function(j){var r=einer(srt,B,j,0,weg);if(r)weg[r.r.rasse]=1;return r})})[i]}
function bekannt(z,srt,i,kg){var t=D().tiere[srt][i],n=tote(z,t.id),o=original(t,srt,n),id=t.id,name=t.name;
 if(!(o.kg>=VON*kg&&o.kg<=BIS*kg&&(!t.schwer1||o.kg>=kg))){var B=band(srt,kg),leicht=B.a<original(t,srt,0).kg;id=t.id+':'+(leicht?'l':'s')+B.n;name=leicht?t.leicht:t.schwer;n=tote(z,id);o=begleiter(srt,B,i,n);if(!o)return null}
 return{id:id,name:name+(n?' '+roemisch(n+1):''),besitzer:t.besitzer,r:o.r,seed:o.seed,kg:o.kg,tuch:t.tuch,plus:t.stufe||0}}
function wer(id){var s=stamm(id);if(!s)return null;var a=String(id).split(':')[1]||'',t=s.t;return{id:id,stamm:t.id,art:s.srt,name:a?a.charAt(0)==='l'?t.leicht:t.schwer:t.name,besitzer:t.besitzer,tuch:t.tuch,stufe:t.stufe||0,klasse:t.klasse,sorte:t.sorte,rasse:t.rasse,seed:original(t,s.srt,0).seed,kg:original(t,s.srt,0).kg}}
function gefallen(z,id){if(!z.tks||typeof z.tks!=='object'||!stamm(id))return 0;var e=z.tks.erben||(z.tks.erben={});return e[id]=(eigen(e,id)?e[id]|0:0)+1}

// ── Das Feld ──
function runden(x){return Math.round(Math.max(0,Math.min(6,x))*100)/100}
function feld(z,termin,srt,kg,n){kg=+kg;n=Math.floor(+n)||0;if(AUS||ARTEN.indexOf(srt)<0||!(kg>0)||n<1)return[];n=Math.min(15,n);
 var seed=weltSeed(z),tag=termin.tag|0,h='tk3:'+seed+':'+(termin.id||tag)+':'+srt+':'+kg+':',st=D().stufen[Math.max(1,Math.min(5,termin.stufe|0||1))],F=[],weg={},da={},i,x;
 var lieb=z.wg&&z.wg.ans&&termin.k!=null?liebling({seed:seed,A:z.wg.ans},termin.k)===srt:!!termin.liebling;
 // Welcher Bekannte im großen Ring fehlt, wandert je Termin um einen weiter; im Einzelkampf daneben steht genau der
 var fehlt=(hash(seed+':'+srt)+Math.floor(tag/30)*2+(tag%30>=28?1:0))%5,soll=n>=15?5:n>=7?4:n>1?2:lieb||hash(h+'eins')%10<7?1:0,V=n===1?[fehlt]:[0,1,2,3,4].map(function(j){return(fehlt+1+j)%5});
 if(n>1&&n<7)V=V.slice(0,4);
 for(i=0;i<V.length&&F.length<soll;i++){x=bekannt(z,srt,V[i],kg);if(!x||da[x.r.rasse+x.seed])continue;da[x.r.rasse+x.seed]=da[x.name]=1;weg[x.r.rasse]=1;F.push(x)}
 var L=D().luecke,N=L.namen,B=L.besitzer,hn=hash(h+'name'),hb=hash(h+'besitzer');
 for(i=0;F.length<n&&i<200;i++){x=suche(srt,VON*kg,BIS*kg,h+i+':',weg);if(!x)break;if(da[x.r.rasse+x.seed])continue;da[x.r.rasse+x.seed]=1;weg[x.r.rasse]=1;var u=hash(h+i+'w');
  F.push({id:null,name:N[(hn+i*7)%N.length],besitzer:B[(hb+i*5)%B.length],r:x.r,seed:x.seed,kg:x.kg,tuch:TUECHER[u%TUECHER.length],plus:((u>>>8)%101-50)/100})}
 return F.map(function(x,j){return[hash(h+'platz'+j),x]}).sort(function(a,b){return a[0]-b[0]}).map(function(y){var x=y[1];
  return{id:x.id,name:x.name,besitzer:x.besitzer,klasse:x.r.klasse,sorte:x.r.sorte,seed:x.seed,stufe:runden(st+x.plus),kg:x.kg,tuch:srt==='rind'?0:x.tuch}})}
// Hahn für den Kampf: Stufe 0 = frisch gewürfelt, 6 = volle Anlage (wie tiertraining.js zählt)
function hahn(cf,f){var R=HA().neu(cf||CF(),f.seed,{rasse:f.sorte,tag:1}),s=Math.max(0,Math.min(6,+f.stufe||0))/6;['stats','moves'].forEach(function(g){for(var k in R[g])if(R.caps[g][k]>R[g][k])R[g][k]=Math.round((R[g][k]+(R.caps[g][k]-R[g][k])*s)*10)/10});return HA().schlank(R,cf||CF())}

// ── Lieblingsart je Arena ── zu 40 % aus der Kultur der Gegend, zu 10 % aus dem Rang des Besitzers, sonst aus dem Ort selbst
// Je Welt sind die 24 Kulturen gemischt und reihum auf die fünf Arten verteilt, damit keine Art zu kurz kommt
var KU=null;
function kultur(seed,c){if(!KU||KU.seed!==seed){var L=[],i;for(i=1;i<=24;i++)L.push([hash('kultur:'+seed+':'+i),i]);L.sort(function(a,b){return a[0]-b[0]});KU={seed:seed,o:{}};L.forEach(function(x,j){KU.o[x[1]]=j%5})}return KU.o[c]|0}
var RANG={reich:'katze',fuerst:'baer',graf:'hund'};
function liebling(w,k){var P=AUS?null:AP(),A=P&&P.von(w,k);if(!A)return '';var o=w.A.orte[k]&0xffffff,h=hash('tk3l:'+(w.seed>>>0)+':'+o),p=h%100,b=A.besitzer,c=b&&b.person&&b.person.kultur|0;
 if(p<40&&c)return ARTEN[kultur(w.seed>>>0,c)];if(p<50&&b&&RANG[b.art])return RANG[b.art];return ARTEN[mix(h)%5]}

var T={AUS:AUS,ARTEN:ARTEN,VON:VON,BIS:BIS,feld:feld,liebling:liebling,wer:wer,hahn:hahn,gefallen:gefallen,_rassen:rassen,_kilo:kilo};
if(NODE)module.exports=T;else root.AT3TIERFELD=T;
})(typeof self!=='undefined'?self:globalThis);
