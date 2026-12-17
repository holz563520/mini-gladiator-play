// WAS DIE DATEI TUT: Feilschen am Markt (AT3 Schritt MV12, MARKT_FAHRPLAN.md): AT3FEILSCHEN. Reine Rechnung für jeden Stand: aus dem Schildpreis wird der bezahlte Preis und der Weg dorthin.
// handel({schild, seed, tag, kunde, stueck, art, beutel}) → {preis, ausgang, schild, gebote:[{wer:'kunde'|'haendler', gold}]}. kunde und stueck: Nummer oder Text, beutel: null = unbekannt.
// · Ausgang: von 100 Käufen 93 gewöhnlich (90 bis 110 % vom Schild), 5 miserabel (ein Drittel bis 60 %), 2 Traumgeschäfte (das Doppelte bis Dreifache). Im Schnitt kommt der Schildpreis heraus.
//   Dazu platzen 4 von 100 Gesprächen (ausgang 'geplatzt', preis 0): nichts wird gebucht, die Ware bleibt liegen.
// · Nie genau der Schildpreis. Unter 10 Gold gibt es keine ganzen 10 %, dort ist es eine Münze mehr oder weniger; aus Schild 1 wird immer 2 (verschenkt wird nichts).
// · Niemand zahlt mehr, als er hat. Wem das Doppelte fehlt, der kann kein Traumgeschäft machen; dafür gibt er beim gewöhnlichen Handel öfter nach (sonst läge der Schnitt unter dem Schild).
// · Geiz hängt fest an der Person und etwas an der Art des Kunden; er verschiebt nur die Lage zwischen 90 und 110 %.
// · Fest statt gewürfelt: alles folgt aus Seed, Tag, Kunde und Stück, kein Math.random. Das letzte Gebot ist immer der Preis; der Kunde geht nur hinauf, der Händler nur herunter
//   (beim Traumgeschäft überbietet sich der Kunde selbst). Die Worte dazu macht ludus/feilschszene.js.
// Kerne: überall verwendbar (Weltkern, Seite, Node). Kosten: wenige Rechenschritte je Kauf. Notausschalter ?mv12=0 und ?mv=0 (AUS): Stände rechnen wie vor MV12.
(function(root){
'use strict';
var AUS=/[?&]mv(12)?=0(?![0-9])/.test(root.location&&root.location.search||'');
var SCHLECHT=5,TRAUM=2,PLATZT=4,M31=2147483647,GEIZ={bauer:-.25,soeldner:0,ehemann:.3,witwe:-.1,schule:-.25,sammler:.3,lump:-.1};      // Prozent bzw. Neigung (+ zahlt eher mehr), Vorschläge (Regel 11)
function hash(h,v){v=String(v);for(var i=0;i<v.length;i++){h=Math.imul(h^v.charCodeAt(i),0x01000193);h^=h>>>15}h=Math.imul(h^0x7c,0x85ebca6b);return h^h>>>13}
function strom(L){var h=0x811c9dc5;L.forEach(function(v){h=hash(h,v)});return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ganz(r,a,b){return a+Math.floor(r()*(b-a+1))}
// Zahl von 0 bis 1 mit Neigung g (−1 bis 1): Mittel 0,5 + g/6
function neigt(r,g){var a=r(),b=r(),c=r();return c<Math.abs(g)?(g>0?Math.max(a,b):Math.min(a,b)):a}
// Preis beim gewöhnlichen Handel
function ueblich(r,s,max,geiz){var arm=max<2*s,g=arm?.84+.16*geiz:.7*geiz,x=.9+.2*neigt(r,g),a=Math.ceil(s*.9),b=Math.floor(s*1.1),p=Math.round(s*x),hoch=s*x>s||s*x===s&&r()<.5;
 if(a>=s)a=s-1;if(b<=s)b=s+1;if(s<10)hoch=r()<.5+(arm?.07:0);      // kleine Preise: eine Münze hin oder her
 if(s<10||p===s)p=s+(hoch?1:-1);p=Math.max(a,Math.min(b,p));if(p<1)p=s+1;
 if(p>max)p=max===s?s-1:max;return p}
// Gebote bis zum Preis (beim miserablen Geschäft sagt der Kunde das letzte, nach einer Lüge): Kunde streng steigend unter dem Preis, Händler streng fallend darüber, das letzte ist der Preis
function gebote(r,s,p,schlecht){if(p<2)return[{wer:'haendler',gold:Math.max(s,2)},{wer:'kunde',gold:p}];
 var w=r(),n=p<4?2+(w<.7?1:0):w<.2?2:w<.75?3:4,k1=Math.max(1,Math.min(p-1,Math.round(p*(schlecht?.35+r()*.25:.55+r()*.27)))),
  auf=Math.max(p+1,Math.round(s>p&&r()<.6?s:Math.max(s,p)*(1.04+r()*.2))),L=[{wer:'kunde',gold:k1}];
 if(schlecht)n=3;if(n===2)L.push({wer:'haendler',gold:p});else if(n===3)L.push({wer:'haendler',gold:auf},{wer:'kunde',gold:p});
 else{var k2=Math.max(k1+1,Math.min(p-1,Math.round(k1+(p-k1)*(.5+r()*.35))));L.push({wer:'haendler',gold:auf});if(k2<p)L.push({wer:'kunde',gold:k2});else return[L[0],L[1],{wer:'kunde',gold:p}];L.push({wer:'haendler',gold:p})}
 return L}
function handel(o){var s=Math.max(1,Math.floor(+o.schild||0)),max=o.beutel==null?M31:Math.max(0,Math.floor(+o.beutel||0)),r=strom([o.seed|0,o.tag|0,o.kunde,o.stueck,'mv12']),
  geiz=Math.max(-1,Math.min(1,(strom([o.seed|0,o.kunde,'geiz'])()*2-1)*.75+(GEIZ[o.art]||0))),w=r()*100,platz=r()*100<PLATZT,R={preis:0,ausgang:'geplatzt',schild:s,gebote:[]},p;
 if(max<1||s===1&&max<2&&s>=max)platz=true;      // dafür reicht nicht einmal das Feilschen
 if(platz){var k1=Math.max(1,Math.min(max||1,Math.round(s*(.3+r()*.25)))),k2=Math.min(max||1,Math.max(k1+1,Math.round(s*(.62+r()*.16)))),h2=Math.max(k2+1,Math.round(s*(.97+r()*.1))),h1=Math.max(h2+1,Math.round(s*(1.12+r()*.15)));
  R.gebote=[{wer:'kunde',gold:k1},{wer:'haendler',gold:h1}];if(k2>k1)R.gebote.push({wer:'kunde',gold:k2},{wer:'haendler',gold:h2});return R}
 if(w<TRAUM&&max>=2*s){p=ganz(r,2*s,Math.min(3*s,max));if(s===1)p=Math.min(3,max);var a=Math.max(1,Math.round(s*(1.1+r()*.25))),b=Math.max(a+1,Math.round(s*(1.5+r()*.3)));
  R.ausgang='traum';R.preis=p;R.gebote=b<p?[{wer:'kunde',gold:a},{wer:'haendler',gold:b},{wer:'kunde',gold:p}]:a<p?[{wer:'haendler',gold:a},{wer:'kunde',gold:p}]:[{wer:'haendler',gold:1},{wer:'kunde',gold:p}];return R}
 if(w>=TRAUM&&w<TRAUM+SCHLECHT&&s>1){var u=Math.ceil(s/3),v=Math.min(max,Math.floor(s*.6));if(v>=u){R.ausgang='schlecht';R.preis=ganz(r,u,v);R.gebote=gebote(r,s,R.preis,true);return R}}
 R.ausgang='normal';R.preis=ueblich(r,s,max,geiz);R.gebote=gebote(r,s,R.preis,false);return R}
// Preis eines ganzen Postens auf seine Stücke verteilen (nach ihren Schildpreisen, jede Münze genau einmal)
function teilen(preis,S){var sum=S.reduce(function(a,b){return a+b},0)||1,L=S.map(function(x){return Math.floor(preis*x/sum)}),rest=preis-L.reduce(function(a,b){return a+b},0);
 S.map(function(x,i){return[preis*x/sum-L[i],i]}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).slice(0,rest).forEach(function(e){L[e[1]]++});return L}
// Ist das ein heiles Ergebnis von handel()? (Laden)
function ok(h){var G=function(v,a){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=M31};if(!h||typeof h!=='object'||['normal','schlecht','traum','geplatzt'].indexOf(h.ausgang)<0||!G(h.preis,0)||!G(h.schild,1)||!Array.isArray(h.gebote)||h.gebote.length<2||h.gebote.length>4)return false;
 if(!h.gebote.every(function(g){return g&&(g.wer==='kunde'||g.wer==='haendler')&&G(g.gold,1)}))return false;return h.ausgang==='geplatzt'?h.preis===0:h.preis>0&&h.gebote[h.gebote.length-1].gold===h.preis}
var F={handel:handel,teilen:teilen,ok:ok,ANTEIL:{schlecht:SCHLECHT,traum:TRAUM,geplatzt:PLATZT},get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=F;else root.AT3FEILSCHEN=F;
})(typeof self!=='undefined'?self:this);
