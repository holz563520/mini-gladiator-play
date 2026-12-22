// WAS DIE DATEI TUT: Die Rechnung der Taschendiebe (AT3 Schritt TD0, TASCHENDIEB_FAHRPLAN.md): Können „Light Fingers“, Chance, Beute, Gegenstände, Prügel und Lernen als reine Rechnung (Weltkern, Seite, Node).
// Einheiten: Das Können allein (g.dieb, start, lerne, stufe) steht in Zehnteln, 10 bis 1000. In werte(g) steht alles in Punkten, 1 bis 100.
//   start(g) → Können ohne g.dieb: ein Viertel aus Geschicklichkeit plus Beweglichkeit, höchstens 25 Punkte · werte(g) → {k, hand, lauf, zaeh}, hand = 0,6 × Können + 0,4 × Geschicklichkeit, lauf = Mittel aus Reflexen, Beweglichkeit, Ausdauer
//   wach(besucher, lage) → Wachsamkeit 20 bis 60, fest je Person; lage = '' oder womit sie abgelenkt ist (barde, feilschen, maler, kopf): 15 weniger · nimmt(besucher, wie) → darf er sie angehen? (easy: nur bis 40, ohne Ablenkung gezählt)
//   chance(werte, wach, wie[, lage]) → {p, leer, entwischt, erwischt, flucht, grund}. p ist genau die gewürfelte Zahl; leer, entwischt und erwischt teilen sich den Rest (mit Bruchteilen), flucht = Chance beim Weglaufen, alles in Prozent.
//     grund = [[Schlüssel, Punkte]…]: grund, hand, wach, abgelenkt, gierig; die Summe ergibt p (vor den Grenzen 5 und 95). abgelenkt steht nur da, wenn lage mitkommt; wach ist immer das Ergebnis von wach() mit derselben lage.
//   griff({werte, besucher, lage, wie, seed}) → {was: ok|leer|entwischt|erwischt, gold, ding, chance, tage} oder null, wenn er die Person nicht angeht. ding = Schlüssel eines Gegenstands oder null, tage = Bettruhe 1 bis 3, nur bei erwischt.
//   lerne(k, was, geschick[, u]) → neues Können; was auch 'mantel' (üben). u = Wurf 0 bis 1 für den Bruchteil eines Zehntels (im Mittel geht nichts verloren); ohne u bleibt der Bruchteil stehen.
//   uebt(g, was) → neue Geschicklichkeit: ein kleines Stück mehr, nie über die Obergrenze aus 1.0 (g.caps.stats), ohne Obergrenze unverändert. g selbst ändert hier niemand.
//   stufe(k) → 0 bis 5 (Verkleidung) · dinge(besucher) → 1 bis 3 Schlüssel, was die Person bei diesem Besuch in den Taschen hat · ding(id) → {id, wert} oder null · DINGE() → alle Schlüssel
// besucher = Eintrag aus AT3MARKTREISE.marktBesucher oder schaulustige (TD9; gebraucht: nr, ort, pid, art, beruf, haus, gn, beutel = was er jetzt noch hat). Taschen und Wachsamkeit hängen nicht am Gold: Kaufen ändert sie nicht.
// Regeln: Chance = 60 + 0,6 × (Hand − Wachsamkeit), 5 bis 95. Von den Fehlgriffen wird ein Viertel bemerkt, dann Weglaufen 50 + 0,6 × (lauf − 30), 10 bis 90. Beute 5 bis 15 % (wächst mit dem Können), mindestens 1, höchstens 12 Gold,
//   easy × 0,6, big × 1,8 bei 15 mehr Wachsamkeit. In einem von drei Fällen dazu ein Gegenstand; wer gar kein Gold hat, verliert immer einen: ein gelungener Griff bringt immer etwas.
// Neu laden hilft nicht: Der Ausgang hängt nur an Seed und Angaben. Kosten: nur je Griff, nie je Tick oder Bild (Regel 14). Zahlen in daten/diebe.json sind Vorschläge (Regel 11). Texte: sprache/diebe-en.json, Abschnitt td0.
// Wiederverwendet: Werte und Lernbremse aus 1.0, Würfel aus nachtregeln.js, Hochrechnen ohne Math.pow aus maler.js. Notausschalter ?td=0 oder ?td0=0 (AUS; die Rechnung selbst bleibt aufrufbar, die Aufrufer fragen AUS).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',DAT=null,AUS=/[?&]td0?=0(?![0-9])/.test(Q),SIP=null,WERT=null;
function D(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/diebe.json');var x=new XMLHttpRequest();x.open('GET','daten/diebe.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function klemme(v,a,b){return v<a?a:v>b?b:v}
function zahl(v,s){v=v==null?NaN:Number(v);return isFinite(v)?v:s}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// n-ter Wurf zu einem Seed, 0 bis unter 1 (gleiche Rechnung wie in nachtregeln.js)
function wurf(sd,n){var a=mix((sd>>>0)^Math.imul(n+1,0x9e3779b1));a=Math.imul((a+0x6D2B79F5)|0,0x2545f491);a^=a>>>15;return(a>>>0)/4294967296}
// x hoch e nur mit Malnehmen und Wurzeln: auf jedem Gerät Bit für Bit gleich
function hoch(x,e){var r=1,n=Math.floor(e),f=e-n,w=x;while(n-->0)r*=x;for(var i=0;i<30&&f>0;i++){w=Math.sqrt(w);f*=2;if(f>=1){r*=w;f-=1}}return r}
function art(wie){var A=D().wie;return Object.prototype.hasOwnProperty.call(A,wie)?A[wie]:A.anyone}

// ── Können ──
function wert(g,k){return klemme(zahl(g&&g.stats&&g.stats[k],10),0,100)}
function start(g){var S=D().start;return klemme(Math.round((wert(g,'dexterity')+wert(g,'agility'))*10/S.teil),10,S.max*10)}
function koennen(g){var d=zahl(g&&g.dieb,0);return d>=10?Math.min(d,1000):start(g)}
function werte(g){var H=D().hand,k=koennen(g)/10;return{k:k,hand:H.koennen*k+H.geschick*wert(g,'dexterity'),lauf:(wert(g,'reflex')+wert(g,'agility')+wert(g,'stamina'))/3,zaeh:wert(g,'toughness')}}
function stufe(k){var S=D().stufen,i=0;while(i<S.length&&k>=S[i]*10)i++;return i}
function lerne(k,was,geschick,u){var L=D().lernen;k=klemme(zahl(k,10),10,1000);if(!(L[was]>0)||was==='grund'||was==='hoch'||was==='geschick')return k;
 var x=10*L[was]*(L.grund+klemme(zahl(geschick,10),0,100)/100)*hoch(1-k/1000,L.hoch);if(u==null)return Math.min(1000,k+x);var e=Math.floor(x);if(u<x-e)e++;return Math.min(1000,k+e)}
function uebt(g,was){var L=D().lernen,v=zahl(g&&g.stats&&g.stats.dexterity,10),c=zahl(g&&g.caps&&g.caps.stats&&g.caps.stats.dexterity,0);
 if(!(v<c)||['ok','leer','entwischt','erwischt','mantel'].indexOf(was)<0)return v;return Math.min(c,v+L.geschick*L[was]*hoch((c-v)/c,L.hoch))}

// ── Der Besucher ──
function person(b){return mix(Math.imul(b.ort|0,0x9e3779b1)^Math.imul(b.pid|0,0x85ebca6b)^0x54443057)}
function wachsam(b){var W=D().wach;return W.von+Math.floor(wurf(person(b),0)*(W.bis-W.von+1))}
function wach(b,lage){return wachsam(b)-(lage?D().wach.abgelenkt:0)}
function nimmt(b,wie){return wachsam(b)<=art(wie).bis}
// Wer ist er? Kundenart, dazu die Berufsgruppe
function gruppen(b){var d=D(),L=[b.art],s;if(!SIP){SIP={};for(s in d.sippe)d.sippe[s].forEach(function(t){SIP[t]=s})}
 s=d.halbHaus.indexOf(b.haus)>=0?'halb':Object.prototype.hasOwnProperty.call(SIP,b.beruf)?SIP[b.beruf]:'';if(s)L.push(s);if(b.gn||b.art==='goenner'||b.art==='sammler')L.push('reich');return L}
function dinge(b){var T=D().tasche,G=gruppen(b),sd=mix(person(b)^Math.imul((b.nr|0)+1,0xc2b2ae35)),n=T.von+Math.floor(wurf(sd,0)*(T.bis-T.von+1)),L=[],summe=0,aus=[];
 D().dinge.forEach(function(x){var w=x[2].some(function(s){return G.indexOf(s)>=0})?T.passt:x[2].indexOf('alle')>=0?T.alle:0;if(w){L.push([x[0],w]);summe+=w}});
 for(var i=0;i<n&&L.length;i++){var u=wurf(sd,i+1)*summe,j=0;while(j<L.length-1&&u>=L[j][1]){u-=L[j][1];j++}aus.push(L[j][0]);summe-=L[j][1];L.splice(j,1)}return aus}
function ding(id){if(!WERT){WERT={};D().dinge.forEach(function(x){WERT[x[0]]=x[1]})}return Object.prototype.hasOwnProperty.call(WERT,id)?{id:id,wert:WERT[id]}:null}

// ── Der Griff ──
function chance(w,wa,wie,lage){var d=D(),C=d.chance,F=d.flucht,A=art(wie),ab=lage?C.jePunkt*d.wach.abgelenkt:0,gi=C.jePunkt*A.wach,h=C.jePunkt*w.hand,e=-C.jePunkt*wa-ab,
 p=klemme(Math.round(C.grund+h+e+ab-gi),C.min,C.max),fl=klemme(Math.round(F.grund+F.jePunkt*(w.lauf-F.mitte)),F.min,F.max),be=(100-p)*d.bemerkt,G=[['grund',C.grund],['hand',Math.round(h)],['wach',0]];
 if(ab)G.push(['abgelenkt',Math.round(ab)]);if(gi)G.push(['gierig',-Math.round(gi)]);
 var roh=Math.round(C.grund+h+e+ab-gi),s=0;G.forEach(function(x){s+=x[1]});G[2][1]=roh-s;      // Rundungsrest steckt in der Wachsamkeit, damit die Summe stimmt
 return{p:p,leer:100-p-be,entwischt:be*fl/100,erwischt:be*(100-fl)/100,flucht:fl,grund:G}}
function gold(k,beutel,wie){var B=D().beute,n=art(wie).nimmt,b=Math.max(0,Math.floor(zahl(beutel,0)));return b?Math.max(1,Math.min(Math.floor(B.max*n),Math.round(b*(B.von+B.dazu*k/100)/100*n))):0}
function griff(a){var b=a.besucher,w=a.werte,d=D(),B=d.bett;if(!b||!w||!nimmt(b,a.wie))return null;var c=chance(w,wach(b,a.lage),a.wie,a.lage),o={was:'ok',gold:0,ding:null,chance:c.p,tage:0},sd=a.seed>>>0,L;
 if(wurf(sd,0)*100<c.p){o.gold=gold(w.k,b.beutel,a.wie);if(!o.gold||wurf(sd,1)<d.beute.ding){L=dinge(b);o.ding=L[Math.floor(wurf(sd,2)*L.length)]}return o}
 if(wurf(sd,3)>=d.bemerkt)o.was='leer';else if(wurf(sd,4)*100<c.flucht)o.was='entwischt';
 else{o.was='erwischt';o.tage=klemme(B.von+Math.floor(wurf(sd,5)*(B.bis-B.von+1)+klemme((B.zaeh-w.zaeh)/B.zaeh,-1,1)),B.von,B.bis)}return o}

var API={AUS:AUS,D:D,start:start,werte:werte,wach:wach,nimmt:nimmt,chance:chance,griff:griff,lerne:lerne,uebt:uebt,stufe:stufe,dinge:dinge,ding:ding,DINGE:function(){return D().dinge.map(function(x){return x[0]})}};
if(NODE)module.exports=API;else root.AT3DIEBREGELN=API;
})(typeof self!=='undefined'?self:globalThis);
