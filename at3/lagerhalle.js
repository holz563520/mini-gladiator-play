// WAS DIE DATEI TUT: Auskunft der Lagerhalle „The Stockpile“ (LAGERHALLE_FAHRPLAN.md, Schritt LH1, Schnittstelle Teil 2). Weltkern und Node, self.AT3LAGERHALLE. Nichts zu sehen.
// Liest nur das eine Lager z.lag (lagerhaus.js): uebersicht (acht Gewölbe mit festen Plätzen aus daten/lagerhalle.json, dazu Unlabelled für unbekannte Kennungen), liste, ware, tage, preise.
// Eigener Spielstand z.lh (freiwillig): {v, p:[[Tag, Ort, zwölf Faktoren in Prozent]] höchstens 60, s:{zielId:[Ware, Menge]}}. p kommt mit dem Befehl lhPreise {tag, ort, p:[zwölf Faktoren]}
// (je Tag genau einmal, Reihenfolge der Gruppen = gruppen in lagerhalle.json), s setzt sperre(z, zielId, {id, m}|null). Mengen und Werte stehen nie hier.
// Kosten: nichts je Bild, nichts je Tick; eine Übersicht unter 0,1 ms (Node, 207 Sorten). Notausschalter ?lh=0 (oder ?lh1=0): keine Auskunft, kein Befehl, keine Sperre; z.lh bleibt im Spielstand.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&](lh|lh1)=0\b/.test(Q),MAXP=60,MAXS=8,MAXM=1000000,MAXZ=60,GR=12;
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function LAG(){if(root.AT3LAGER)return root.AT3LAGER;if(NODE)return require('./lagerhaus.js');if(typeof root.importScripts==='function'){try{root.importScripts('lagerhaus.js'+Q)}catch(e){}}return root.AT3LAGER||null}
function aus(){var L=LAG();return AUS||!!(L&&L.lhAus&&L.lhAus())}

// ── Daten: Gewölbe und Preisgruppen, einmal ──
var DAT=null,PLATZ=null;
function D(){if(DAT)return DAT;var d;if(NODE)d=require('./daten/lagerhalle.json');else{var x=new XMLHttpRequest();x.open('GET','daten/lagerhalle.json'+Q,false);x.send();d=JSON.parse(x.responseText)}
 PLATZ={};d.gewoelbe.forEach(function(g){g.waren.forEach(function(id){PLATZ[id]=g.id})});DAT=d;return d}
function gewVon(id){D();return PLATZ[id]||DAT.unlabelled.id}
function gruppeNr(id){var n=D().gruppeVon[id];return n==null?-1:n}
function stufe(m){var S=D().stufen,s=0;while(s<S.length&&m>=S[s])s++;return s}

// ── Spielstand z.lh ──
function neu(){return{v:1,p:[],s:{}}}
function stand(u){return{v:1,p:u.p.map(function(e){return e.slice()}),s:JSON.parse(JSON.stringify(u.s))}}
// kaputte Zeilen fallen einzeln weg
function ausStand(d){if(!d||typeof d!=='object')return null;var u=neu(),k;
 if(Array.isArray(d.p))d.p.forEach(function(e){if(Array.isArray(e)&&e.length===GR+2&&ganz(e[0],0,1e9)&&ganz(e[1],0,65535)&&e.slice(2).every(function(v){return ganz(v,1,10000)})&&(!u.p.length||e[0]>u.p[u.p.length-1][0]))u.p.push(e.slice())});
 if(u.p.length>MAXP)u.p=u.p.slice(-MAXP);
 if(d.s&&typeof d.s==='object'&&!Array.isArray(d.s)){var n=0;for(k in d.s){var e=d.s[k];if(n<MAXS&&txt(k,40)&&Array.isArray(e)&&e.length===2&&txt(e[0],40)&&ganz(e[1],1,MAXM)){u.s[k]=[e[0],e[1]];n++}}}
 return u}
var ARTEN={lhPreise:function(w){return !aus()&&!!w&&ganz(w.tag,0,1e9)&&ganz(w.ort,0,65535)&&Array.isArray(w.p)&&w.p.length===GR&&w.p.every(function(v){return typeof v==='number'&&v>0&&v<=100})}};
function befehl(z,art,w){if(!z||!ARTEN[art]||!ARTEN[art](w))return 'bad';var u=z.lh||neu(),d=Math.floor((z.tick|0)/12000),e=u.p[u.p.length-1];
 if(w.tag>d)return 'early';if(e&&e[0]>=w.tag)return 'twice';z.lh=u;
 u.p.push([w.tag,w.ort].concat(w.p.map(function(v){return Math.max(1,Math.min(10000,Math.round(v*100)))})));if(u.p.length>MAXP)u.p.splice(0,u.p.length-MAXP);return ''}
// Sperre für ein Ziel des Komitees: {id, m} setzt, null hebt auf. Die Ware bleibt im Lager, nur frei(z, id) sinkt
function sperre(z,zielId,w){if(aus()||!z||!txt(zielId,40))return false;var u=z.lh;
 if(w==null){if(u&&u.s[zielId])delete u.s[zielId];return true}
 if(typeof w!=='object'||!txt(w.id,40)||!ganz(w.m,1,MAXM))return false;u=z.lh||(z.lh=neu());if(!u.s[zielId]&&Object.keys(u.s).length>=MAXS)return false;u.s[zielId]=[w.id,w.m];return true}

// ── Auskunft ──
function leerGew(){return{n:0,stueck:0,wert:0,stufe:0,plaetze:[]}}
function uebersicht(z){var d=D(),L=z&&z.lag,W=L?L.w:{},R={sorten:0,stueck:0,wert:0,gew:{}},U=leerGew(),k;
 d.gewoelbe.forEach(function(g){var G=leerGew(),s=0;g.waren.forEach(function(id){var x=W[id],m=x?x[0]:0,st=stufe(m);if(m){G.n++;G.stueck+=m;G.wert+=x[1]}s+=st;G.plaetze.push([id,m,st])});
  var a=s/(g.waren.length*d.stufen.length),T=d.gewStufen;G.stufe=a>=T[2]?3:a>=T[1]?2:a>=T[0]?1:0;R.gew[g.id]=G;R.sorten+=G.n;R.stueck+=G.stueck;R.wert+=G.wert});
 for(k in W)if(!PLATZ[k]){var x=W[k];U.n++;U.stueck+=x[0];U.wert+=x[1];U.plaetze.push([k,x[0],stufe(x[0])])}
 U.stufe=U.n?Math.min(3,1+Math.floor(U.n/8)):0;R.gew[d.unlabelled.id]=U;R.sorten+=U.n;R.stueck+=U.stueck;R.wert+=U.wert;return R}
// Preispfeil einer Gruppe: letzter gemerkter Tag gegen den vor trend.tage Tagen
function pfeil(z,g){var P=z&&z.lh&&z.lh.p,T=D().trend;if(!P||P.length<2||g<0)return 0;var e=P[P.length-1],a=null;for(var i=P.length-2;i>=0;i--){a=P[i];if(e[0]-a[0]>=T.tage)break}
 var v=(e[2+g]-a[2+g])*100/a[2+g];return v>=T.prozent?1:v<=-T.prozent?-1:0}
function neuTag(L,id){var A=L.h&&L.h[id];return A?A[A.length-1][2]:-1}
function liste(z,o){o=o||{};var L=z&&z.lag,Lg=LAG(),Z=[],k,su=typeof o.suche==='string'?o.suche.toLowerCase().slice(0,40):'',PF={};if(!L||!Lg)return{n:0,zeilen:[]};
 for(k in L.w){var x=L.w[k];if(o.gew&&gewVon(k)!==o.gew)continue;if(su&&String(x[2]).toLowerCase().indexOf(su)<0&&k.indexOf(su)<0)continue;var g=gruppeNr(k);if(PF[g]===undefined)PF[g]=pfeil(z,g);
  Z.push({id:k,name:x[2],m:x[0],wert:x[1],pfeil:PF[g],beute:Lg.beuteVon(L,k),frei:Lg.frei(z,k),neu:o.sort==='neu'?neuTag(L,k):0})}
 var s=o.sort,f=s==='menge'?function(a,b){return b.m-a.m}:s==='steigt'?function(a,b){return b.pfeil-a.pfeil}:s==='neu'?function(a,b){return b.neu-a.neu}:s==='beute'?function(a,b){return b.beute-a.beute}:function(){return 0};
 Z.sort(function(a,b){return f(a,b)||b.wert-a.wert||(a.name<b.name?-1:a.name>b.name?1:a.id<b.id?-1:1)});
 var ab=ganz(o.ab,0,1e6)?o.ab:0,n=ganz(o.n,1,MAXZ)?o.n:MAXZ;return{n:Z.length,zeilen:Z.slice(ab,ab+n).map(function(e){delete e.neu;return e})}}
function ware(z,id){var L=z&&z.lag,Lg=LAG(),x=L&&L.w[id],g=gruppeNr(id),A=x&&L.h&&L.h[id]||[],s=0,seit=-1;
 var H=A.map(function(e){s+=e[3];if(seit<0||e[2]<seit)seit=e[2];return{art:e[0],ort:e[1],tag:e[2],m:e[3]}}),m=x?x[0]:0;
 return{id:id,name:x?x[2]:Lg?Lg.huebsch(id):id,gruppe:g<0?'':D().gruppen[g],gew:gewVon(id),m:m,frei:Lg?Lg.frei(z,id):m,wert:x?x[1]:0,beute:x&&Lg?Lg.beuteVon(L,id):0,pfeil:pfeil(z,g),her:H,unbekannt:Math.max(0,m-s),seit:seit}}
function tage(z,n){var T=z&&z.lag&&z.lag.t||[];n=ganz(n,1,MAXZ)?n:MAXZ;return T.slice(-n).map(function(e){return{tag:e[0],ein:e[1],einWert:e[2],aus:e[3],ausWert:e[4],wert:e[5]}})}
function preise(z,gruppe,n){var P=z&&z.lh&&z.lh.p||[],g=typeof gruppe==='number'?gruppe:D().gruppen.indexOf(gruppe);if(!ganz(g,0,GR-1))return[];n=ganz(n,1,MAXP)?n:MAXP;return P.slice(-n).map(function(e){return[e[0],e[2+g]/100]})}
// Frage aus dem Hauptkern: kern.lagerhalle({was:'uebersicht'|'liste'|'ware'|'tage'|'preise', …}); null mit ?lh=0
function frage(z,o){if(aus()||!z||!o)return null;var w=o.was;return w==='uebersicht'?uebersicht(z):w==='liste'?liste(z,o):w==='ware'?txt(o.id,40)?ware(z,o.id):null:w==='tage'?tage(z,o.n):w==='preise'?preise(z,o.gruppe,o.n):null}

var N={AUS:AUS,ARTEN:ARTEN,neu:neu,stand:stand,ausStand:ausStand,befehl:befehl,sperre:sperre,uebersicht:uebersicht,liste:liste,ware:ware,tage:tage,preise:preise,frage:frage,gewVon:gewVon,stufe:stufe,daten:D};
Object.defineProperty(N,'GEWOELBE',{enumerable:true,get:function(){return D().gewoelbe}});
if(NODE)module.exports=N;else root.AT3LAGERHALLE=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
