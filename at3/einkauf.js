// WAS DIE DATEI TUT: Einkauf des Parks auf den Märkten der nächsten Orte (AT3 Schritt N12b1, Neuausrichtung 3.3 „Waren“, E26 kein eigenes Dorf).
// Der Verwalter des Parks schaut einmal je Spieltag in die Lager: Was unter die Hälfte des Sollbestands fällt (Bretter, Stein, Wasser, Mahlzeiten; Stämme und
// Fleisch kommen nur aus den Ketten), kauft er bis zum Soll im nächsten Ort (gladiatoren.js orteUm, Umkreis 6 Erdzellen) und bezahlt aus der Parkkasse (bau.js
// gold, Rücklage bleibt). Eine Karawane bringt die Ware über die Straße: Fahrzeit aus der Luftlinie mal Umweg und Karawanentempo wie reisen.js, bei der Ankunft
// wird sie in die fertigen Lager gebucht (waren.js erzeugen), was nicht passt, als Stapel neben das erste Lager (die Träger räumen ihn ein). Gekauftes zählt
// waren.js als erzeugt (Summe aller Ware + verbraucht − erzeugt = Startvorrat bleibt wahr), der eigene Zähler gek sagt, wie viel davon gekauft war.
// Grenze bis N12b2: Preis noch der Grundpreis (waren.json preis = 1) statt des Marktpreises des Orts, der Kauf senkt den Vorrat des Orts im Marktkern noch nicht,
// die Karawane ist noch keine echte Reise im Verkehr (N13d). Alle Zahlen sind Vorschläge (Regel 11).
// Einschalten: Befehl „einkauf {an:1}“ (über waren.js, das Spiel schickt ihn nach „wirtschaft“). Zustand z.ek im Spielstand und Fingerabdruck.
// Kerne: nur Weltkern (Regel 13). Kosten: je Tick ein Blick auf höchstens MAX_F Fahrten, je Spieltag einmal die Lager durchzählen und einmal (gemerkt) die Orte
// im Umkreis suchen; nichts hängt von der Weltgröße ab (Regel 14). Notausschalter ?n12b=0 (Befehl tut nichts, kein Einkauf).
// Wiederverwendet: Lager, Bestände, erzeugen und Stapel aus G7 (waren.js), Ortsliste mit Namen aus G9c1 (gladiatoren.js orteUm), Karawanentempo aus N13a.
(function(root){
'use strict';
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
var TAG=12000, STAND=1, NW=6, M31=2147483647, WX=614400;
// Vorschläge (Regel 11)
var SOLL=[100,100,50,30,0,0];        // Sollbestand je Ware wie ketten.js SOLL, dazu Stein 100 (wird im Park nicht erzeugt); Stämme und Fleisch nie gekauft
var SCHWELLE=50;                     // % des Solls: darunter kauft der Verwalter bis zum Soll nach
var RUNDEN=10;                       // Menge auf volle 10 aufrunden
var KARAWANE=240;                    // Ladung einer Karawane (wie handel.json Karawane)
var PREIS=[1,1,1,1,1,1];             // Gold je Einheit (Grundpreis aus waren.json, bis N12b2 der Marktpreis des Orts kommt)
var FRACHT=10240;                    // Fracht: 1 Gold je 10 Einheiten und Erdzelle (1.024 Felder) Weg, mindestens 1
var RUECKLAGE=200;                   // so viel Gold lässt der Verwalter immer in der Kasse (zum Bauen)
var UMKREIS=6, ORTE=3;               // Orte im Umkreis von 6 Erdzellen, die 3 nächsten
var UMWEG=13, TEMPO=30, LADEN=600;   // Straße 1,3 × Luftlinie; Karawane wie reisen.js TEMPO[3] (Ticks = Felder × 10 / 30); Laden und Bezahlen 600 Ticks (1,2 Stunden)
var MAX_F=8, MAX_LOG=6;
var AUS=!!(root.location&&/[?&]n12b=0/.test(root.location.search||''));
function nul(){return[0,0,0,0,0,0]}
function neu(){return{tag:-1,nr:1,f:[],gek:nul(),gold:0,n:0,hin:'',log:[],zaehler:0,orte:null}}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function fahrzeit(d){return LADEN+Math.max(1,Math.ceil(d*UMWEG/10*10/TEMPO))}
function fracht(m,d){return Math.max(1,Math.ceil(m*d/FRACHT))}
function orte(z){var e=z.ek;if(!e.orte){var G=GLA();e.orte=G&&G.orteUm?G.orteUm(z,z.war.sx,z.war.sy,UMKREIS,ORTE):[]}return e.orte}   // [zelle, art, x, y, name]
function ortVon(z,zelle){var L=orte(z);for(var i=0;i<L.length;i++)if(L[i][0]===zelle)return L[i];return null}
function lagerListe(z){var W=WAR(),L=[];z.war.inv.forEach(function(i){if(i.t===1&&W.lagerOk(z,i))L.push(i)});L.sort(function(a,b){return a.id-b.id});return L}
function freiIn(z,i){var W=WAR(),s=0,w,k=W.LAGER_KAP*((z.bau.raeume.get(i.id)||{felder:0}).felder);for(w=0;w<NW;w++)s+=i.p[w]+i.e[w];return k>s?k-s:0}
// Bestand, mit dem der Verwalter rechnet: verfügbar in Lagern und Stapeln, dazu, was Karren und Träger tragen und was die Karawanen bringen.
function bestand(z){var B=nul(),w;z.war.inv.forEach(function(i){if(i.t===1||i.t===4){for(w=0;w<NW;w++)B[w]+=i.p[w]-i.r[w]}else if(i.t===2||i.t===5){for(w=0;w<NW;w++)B[w]+=i.p[w]}});
 z.ek.f.forEach(function(f){for(w=0;w<NW;w++)B[w]+=f.m[w]});return B}
function hinweis(e,h){if(e.hin!==h){e.hin=h;e.zaehler++}}
// Einmal je Spieltag: Bedarf, Ort, Preis, Gold, Karawane.
function planen(z){var e=z.ek,b=z.bau,L=lagerListe(z),w;
 if(!L.length)return hinweis(e,'no_store');
 if(e.f.length>=MAX_F)return hinweis(e,'busy');
 var B=bestand(z),M=nul(),sum=0;
 for(w=0;w<NW;w++)if(SOLL[w]&&B[w]*100<SOLL[w]*SCHWELLE){M[w]=Math.ceil((SOLL[w]-B[w])/RUNDEN)*RUNDEN;sum+=M[w]}
 if(!sum)return hinweis(e,'stocked');
 var frei=0;for(var j=0;j<L.length;j++)frei+=freiIn(z,L[j]);
 var cap=Math.min(KARAWANE,frei);if(cap<RUNDEN)return hinweis(e,'no_room');
 var O=orte(z);if(!O.length)return hinweis(e,'no_town');
 var o=O[0],d=weit(z.war.sx,z.war.sy,o[2],o[3]);
 var kasse=b.gold-RUECKLAGE;
 // so viel, wie Platz, Ladung und Kasse hergeben; zuerst die knappste Ware (kleinster Anteil am Soll)
 var R=[];for(w=0;w<NW;w++)if(M[w])R.push(w);R.sort(function(a,c){return B[a]*SOLL[c]-B[c]*SOLL[a]||a-c});
 var K=nul(),n=0,preis=0;
 for(var q=0;q<R.length;q++){w=R[q];var m=Math.min(M[w],cap-n);
  while(m>0&&preis+m*PREIS[w]+fracht(n+m,d)>kasse)m-=RUNDEN;
  if(m<=0)continue;K[w]=m;n+=m;preis+=m*PREIS[w]}
 if(!n)return hinweis(e,'no_gold');
 var kosten=preis+fracht(n,d);
 b.gold-=kosten;b.zaehler++;e.gold+=kosten;
 e.f.push({nr:e.nr++,o:o[0],ab:z.tick,an:z.tick+fahrzeit(d),m:K,k:kosten});
 hinweis(e,'ordered');e.zaehler++}
// Ankunft: in die Lager buchen, Rest als Stapel neben das erste Lager.
function abladen(z,f){var e=z.ek,W=WAR(),L=lagerListe(z),w,j,sum=0;
 for(w=0;w<NW;w++){var m=f.m[w];if(!m)continue;sum+=m;e.gek[w]+=m;
  for(j=0;j<L.length&&m>0;j++){var fr=freiIn(z,L[j]),t=Math.min(fr,m);if(t>0){W.erzeugen(z,L[j],w,t);m-=t}}
  if(m>0){var x=L.length?L[0].x:z.war.sx,y=L.length?L[0].y:z.war.sy;W.stapelNeu(z,x,y,w,m)}}
 e.n++;e.log.push([z.tick,f.o,sum]);if(e.log.length>MAX_LOG)e.log.shift();hinweis(e,'arrived');e.zaehler++}
function schritt(z){var e=z.ek;if(!e||AUS||!z.war||!z.bau)return;
 for(var i=e.f.length-1;i>=0;i--)if(e.f[i].an<=z.tick){var f=e.f[i];e.f.splice(i,1);abladen(z,f)}
 var d=Math.floor(z.tick/TAG);if(d!==e.tag){e.tag=d;planen(z)}}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
var ARTEN={einkauf:function(w){return !!w&&G(w.an,0,1)}};
function befehl(z,w){if(AUS||!z.war)return;if(w.an){if(!z.ek)z.ek=neu()}else z.ek=null}
function abdruck(e,f){var w;f(e.tag);f(e.nr);f(e.gold);f(e.n);f(e.zaehler);for(w=0;w<NW;w++)f(e.gek[w]);f(e.f.length);
 e.f.forEach(function(x){f(x.nr);f(x.o);f(x.ab);f(x.an);f(x.k);for(w=0;w<NW;w++)f(x.m[w])});f(e.log.length);e.log.forEach(function(l){f(l[0]);f(l[1]);f(l[2])})}
function stand(e){return{format:STAND,tag:e.tag,nr:e.nr,gold:e.gold,n:e.n,hin:e.hin,zaehler:e.zaehler,gek:e.gek.slice(),log:e.log.map(function(l){return l.slice()}),
 f:e.f.map(function(x){return[x.nr,x.o,x.ab,x.an,x.k].concat(x.m)})}}
var HIN={'':1,no_store:1,busy:1,stocked:1,no_room:1,no_town:1,no_gold:1,ordered:1,arrived:1};
function ausStand(d){if(!d||d.format!==STAND||!G(d.tag,-1,M31)||!G(d.nr,1,M31)||!G(d.gold,0,M31)||!G(d.n,0,M31)||!G(d.zaehler,0,4294967295)||!HIN[d.hin]||
  !Array.isArray(d.gek)||d.gek.length!==NW||!Array.isArray(d.f)||d.f.length>MAX_F||!Array.isArray(d.log)||d.log.length>MAX_LOG)return null;
 var e=neu(),i,w;e.tag=d.tag;e.nr=d.nr;e.gold=d.gold;e.n=d.n;e.hin=d.hin;e.zaehler=d.zaehler;
 for(w=0;w<NW;w++){if(!G(d.gek[w],0,M31))return null;e.gek[w]=d.gek[w]}
 for(i=0;i<d.f.length;i++){var a=d.f[i];if(!Array.isArray(a)||a.length!==5+NW||!G(a[0],1,M31)||!G(a[1],0,M31)||!G(a[2],0,M31)||!G(a[3],0,M31)||!G(a[4],0,M31))return null;
  var m=a.slice(5);for(w=0;w<NW;w++)if(!G(m[w],0,KARAWANE))return null;e.f.push({nr:a[0],o:a[1],ab:a[2],an:a[3],k:a[4],m:m})}
 for(i=0;i<d.log.length;i++){var l=d.log[i];if(!Array.isArray(l)||l.length!==3||!G(l[0],0,M31)||!G(l[1],0,M31)||!G(l[2],0,M31))return null;e.log.push(l.slice())}
 return e}
// Nachricht an den Hauptkern (mit der Warenmeldung): Hinweis, Fahrten mit Ortsname und Restzeit, letzte Ankünfte, Summen.
function meld(z){var e=z.ek;if(!e)return null;function nm(o){var r=ortVon(z,o);return r?r[4]:''}
 return{an:1,tick:z.tick,hin:e.hin,gold:e.gold,n:e.n,gek:e.gek.slice(),ort:orte(z).length?orte(z)[0][4]:'',
  f:e.f.map(function(x){return{name:nm(x.o),an:x.an,rest:Math.max(0,x.an-z.tick),k:x.k,m:x.m.slice()}}),
  log:e.log.map(function(l){return{tick:l[0],name:nm(l[1]),m:l[2]}})}}
var EK={TAG:TAG,SOLL:SOLL,SCHWELLE:SCHWELLE,KARAWANE:KARAWANE,PREIS:PREIS,FRACHT:FRACHT,RUECKLAGE:RUECKLAGE,UMKREIS:UMKREIS,ORTE:ORTE,UMWEG:UMWEG,TEMPO:TEMPO,LADEN:LADEN,
 MAX_F:MAX_F,ARTEN:ARTEN,neu:neu,befehl:befehl,schritt:schritt,planen:planen,abdruck:abdruck,stand:stand,ausStand:ausStand,meld:meld,fahrzeit:fahrzeit,fracht:fracht,
 get AUS(){return AUS},aus:function(a){AUS=!!a}};
if(typeof module!=='undefined'&&module.exports)module.exports=EK;else root.AT3EINKAUF=EK;
})(typeof self!=='undefined'?self:this);
