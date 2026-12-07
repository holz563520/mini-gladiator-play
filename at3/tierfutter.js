// WAS DIE DATEI TUT: Futter für die gefangenen Tiere des Parks (AT3 Schritt B9 „Tiere“, AT3_GEBAEUDE.md 3.4: Zwinger und Tiergehege brauchen Fleisch).
// Zwinger (gladiatoren.js zgPlatz, hundfang.js), Tierschau (tierschau.js: Menagerie und Beastrium) und Rennbahn (rennen.js) gibt es schon; es fehlte nur, dass die
// Tiere etwas fressen. Einmal je Spieltag (einkauf.js schritt, eine kleine Stelle) frisst jedes gefangene Tier Fleisch aus den Lagern des Parks (waren.js, Ware 5):
// Hunde aus dem Zwinger (z.dwi.zw; ohne Spielstand die Startmeute, sobald der Zwinger steht), dazu Katzen und Bären aus z.tsc.tiere (gefangen: 1, Regel 24),
// sobald das Beast Catcher's Camp (Phase T) sie bringt. Fehlt Fleisch, frisst, wer zuerst kommt, die anderen hungern (Zähler, sonst noch keine Wirkung).
// Der Verwalter (einkauf.js planen) rechnet das Futter-Soll (VORRAT Tage Bedarf) zum Soll für Fleisch und kauft nach, wenn weniger als die Hälfte da ist, mit
// derselben Karawane, demselben Marktpreis und derselben Rücklage wie Bretter und Mahlzeiten. Die Jägerhütte (ketten.js) liefert weiter Fleisch dazu.
// Tiere werden nie gekauft, nur ihr Futter (Regel 24). Stiere fressen Heu (keine Parkware): bis es Heu gibt, ohne Futter.
// Zustand im Spielstand des Einkaufs (z.ek.tf, einkauf.js stand/ausStand/abdruck; fehlt in alten Ständen und in Parks ohne Tiere, dann ändert sich nichts).
// Kerne: nur Weltkern (Regel 13), Kosten je Spieltag einmal die Lager durchgehen (Regel 14). Zahlen sind Vorschläge (Regel 11).
// zeile(tf) baut im Hauptkern die Zeile der Zwingerkarte (englisch). Notausschalter ?b9=0 (kein Futter, kein Futterkauf, wie vorher).
(function(root){
'use strict';
var FLEISCH=5;
// Vorschläge (Regel 11)
var FRISST={hund:1,katze:2,baer:3,stier:0};   // Fleisch je Tier und Spieltag (Mahlzeit: 1 Fleisch reicht für 3 Leute, ein Bär frisst wie drei Hunde)
var VORRAT=6;                                  // Futter-Soll in Spieltagen; der Verwalter kauft unter der Hälfte (einkauf.js SCHWELLE)
var START_HUNDE=3;                             // Startmeute wie daten/handlungen.json hunde.spiel.start (gilt, bis der Zwinger im Spielstand steht)
var AUS=!!(root.location&&/[?&]b9=0/.test(root.location.search||''));
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function zahl(z){var n={hund:0,katze:0,baer:0,stier:0};if(!z)return n;
 if(z.dwi&&Array.isArray(z.dwi.zw))z.dwi.zw.forEach(function(e){if(Array.isArray(e)&&typeof e[0]==='string'&&e[0])n.hund++});
 else if(z.gla&&z.gla.zg)n.hund=START_HUNDE;
 var ts=z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:[];
 ts.forEach(function(t){if(t&&t.gefangen===1&&n.hasOwnProperty(t.art)&&t.art!=='hund')n[t.art]++});
 return n}
// Hat der Park überhaupt Tiere? (billig, ohne die Datei zu laden; einkauf.js fragt so, bevor es tierfutter.js holt)
function hatTiere(z){return !AUS&&!!z&&(!!(z.dwi&&Array.isArray(z.dwi.zw)&&z.dwi.zw.length)||!!(z.gla&&z.gla.zg)||!!(z.tsc&&Array.isArray(z.tsc.tiere)&&z.tsc.tiere.length))}
function bedarf(z){if(AUS)return 0;var n=zahl(z),s=0;for(var k in FRISST)s+=FRISST[k]*n[k];return s}
function soll(z){return bedarf(z)*VORRAT}
function lager(z){var W=WAR(),L=[];if(!z.war||!W)return L;z.war.inv.forEach(function(i){if(i.t===1&&W.lagerOk(z,i))L.push(i)});L.sort(function(a,b){return a.id-b.id});return L}
function vorrat(z){var s=0;lager(z).forEach(function(i){s+=i.p[FLEISCH]-i.r[FLEISCH]});return s}
function neu(){return{fr:0,fe:0,hu:0,b:0,g:0}}
// Einmal je Spieltag (einkauf.js schritt, vor planen): fressen aus den Lagern, Hunger zählen. e = z.ek
function fressen(z,e){if(AUS||!z||!e||!z.war)return 0;var b=bedarf(z);if(!b&&!e.tf)return 0;var t=e.tf||(e.tf=neu()),W=WAR(),rest=b;
 lager(z).forEach(function(i){if(rest<=0)return;var m=Math.min(rest,i.p[FLEISCH]-i.r[FLEISCH]);if(m>0&&W.verbrauchen(z,i,FLEISCH,m))rest-=m});
 t.b=b;t.g=b-rest;t.fr+=t.g;t.fe+=rest;t.hu=rest>0?Math.min(t.hu+1,9999):0;e.zaehler++;return t.g}
// Meldung an den Hauptkern (mit der Einkaufsmeldung)
function meld(z,e){if(AUS||!hatTiere(z))return null;var n=zahl(z),b=bedarf(z),v=vorrat(z),t=e&&e.tf;
 return{n:n,tiere:n.hund+n.katze+n.baer+n.stier,b:b,vor:v,tage:b?Math.floor(v/b):-1,soll:b*VORRAT,hu:t?t.hu:0,fe:t?t.fe:0,fr:t?t.fr:0}}
// Hauptkern: Zeile der Zwingerkarte (Texte englisch, schwarzer Humor nicht übertrieben)
var T={
 'satt':'Feed: {b} meat a day · {v} in store ({t} days). The manager buys more.',
 'knapp':'Feed: {b} meat a day · {v} in store. Running low, the manager is on it.',
 'hunger':'Hungry for {d} day(s): not enough meat. The keeper counts his fingers twice a day.',
 'leer':'No beasts to feed. The bowls are licked clean anyway.'};
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(tf){if(!tf)return null;if(!tf.b)return T.leer;if(tf.hu>0)return fuell(T.hunger,{d:tf.hu});
 return fuell(tf.tage*2>=VORRAT?T.satt:T.knapp,{b:tf.b,v:tf.vor,t:tf.tage})}
var TF={FRISST:FRISST,VORRAT:VORRAT,START_HUNDE:START_HUNDE,FLEISCH:FLEISCH,T:T,zahl:zahl,hatTiere:hatTiere,bedarf:bedarf,soll:soll,vorrat:vorrat,fressen:fressen,
 meld:meld,zeile:zeile,get AUS(){return AUS},aus:function(a){AUS=!!a}};
if(typeof module!=='undefined'&&module.exports)module.exports=TF;else root.AT3TIERFUTTER=TF;
})(typeof self!=='undefined'?self:this);
