// WAS DIE DATEI TUT: Vice Tent im Arena-Park und Mutmacher für eigene Gladiatoren (AT3 Schritt N15e4c, AT3_NEUAUSRICHTUNG.md 9b „Süchtig machen“). Nur Weltkern.
// (1) Zelt (Bude „vice-tent“, 4 × 4, Theke am Weg): Parkgäste kaufen dort die Rezepturen der Apotheke (verkauf, aus parkbetrieb.js, je Gast höchstens einmal) zum vollen
// Läufergewinn. Ein Teil bleibt hängen: der Gast geht als Stammkunde in einen der nächsten Orte heim (apotheke.js z.apo.ku, dieselben Stammkunden wie bei den Gratisproben aus
// N15e4a, mit deren Obergrenze, Schwund und Druck an den Marktkern: Abhängige, Problemwert, Bann, Statistik). Je mehr Stammkunden, desto mehr Gäste kommen am Zelt vorbei.
// Zähler z.apo.vz = [Dosen, Gold, Hängengebliebene] im Spielstand der Apotheke (alte Stände ohne vz laden).
// (2) Mutmacher (Befehl glaMut {pid, d, t}): NUR auf Befehl des Spielers, nie von selbst; nur für einen Kämpfer des offenen Kampftermins, einmal je Kampf, nicht mehr, sobald der Kampf fällig ist (das Kampffenster hat die Werte schon), nicht für Schwerverletzte.
// Wirkung nur im Arenakampf: kampfG gibt dem Kampffenster eine Kopie der 1.0-Daten mit höheren Werten, zurueck rechnet sie nach dem Kampf wieder heraus (Gelerntes und Verlorenes
// aus dem Kampf bleibt, die Werte im Spielstand ändern sich durch die Droge nie). Danach Entzug: einige Tage schlechtere Werte in jedem Arenakampf. Mit jedem Mal wird der
// Griff der Droge stärker und der Mut kleiner (Gewöhnung). Wer nichts mehr bekommt, wird nach dem Entzug von selbst wieder clean.
// Zustand p.vz am Gladiator (gladiatoren.js per, geht mit in den Spielstand): d Droge, st Griff am Tag tg, seit, n Mutmacher bisher, ft Kampf des letzten Mutmachers, bis = letzter Entzugstag.
// Stärke und Entzug sind reine Funktionen des Tags: keine Arbeit je Tick, nichts wächst mit der Welt (Regel 14). Alle Zahlen Vorschläge (Regel 11). Notausschalter ?n15e4c=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n15e4c=0/.test(root.location.search||'')), TAG=12000, M31=2147483647, ID='vice-tent';
var P_NEU=10, P_STAMM=20, STAMM_JE=5;                 // % der Gäste, die ins Zelt gehen; je 5 Stammkunden 1 % mehr, höchstens 20 %
var HAKEN=.3;                                         // Stammkunden je Dosis × Abhängigkeit/3 (Gratisproben 0,4, Elendsviertel 0,15)
var ABH=[3,1,1,2], KAP=[0,10,25,60,150];              // wie apotheke.js
var WARE=['opium','hashish','henbane','mandrake'], NAME=['Opium','Hashish','Henbane','Mandrake'];
var PREIS=[30,12,10,20];                              // Mutmacher in Gold (wie „Get them hooked“, N10d4)
var GRIFF=[30,12,15,22];                              // Griff je Mutmacher (0–100)
// Mut im Kampf: Punkte auf die 1.0-Werte; auch die Nebenwirkung wirkt schon im Kampf
var MUT=[{morale:15,pain:20,reflex:-6},{morale:18,tactics:-6},{morale:12,aggression:18,precision:-8},{morale:20,pain:12,balance:-6}];
var MUT_MIN=.35;                                      // bei vollem Griff bleibt noch 35 % der guten Wirkung (Gewöhnung), die Nebenwirkung bleibt ganz
var ENTZUG={morale:-14,will:-10,reflex:-8,stamina:-8,precision:-6}, ENT_MIN=.5;   // Entzug: bei kleinem Griff die Hälfte, bei 100 alles
var ENT_TAGE=2, ENT_JE=20, CLEAN=5;                   // Entzug 2 Tage + 1 je 20 Griff; danach verliert die Droge 5 Griff je sauberem Tag
function APO(){return root.AT3APOTHEKE||(typeof module!=='undefined'&&module.exports?require('./apotheke.js'):null)}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function h32(){var h=2166136261;for(var i=0;i<arguments.length;i++){var v=arguments[i]>>>0;for(var j=0;j<4;j++){h^=(v>>>(j*8))&255;h=Math.imul(h,16777619)}}return h>>>0}
function heute(z){return Math.floor(z.tick/TAG)}
// Zelt im Park: 2 fertig, 1 im Bau, 0 keins
function zelt(z){var k=z&&z.kb,r=0;if(AUS||!k||!k.bauten)return 0;for(var i=0;i<k.bauten.length;i++){var b=k.bauten[i];if(b.id===ID){if(b.fertig)return 2;r=1}}return r}
// ── (1) Parkgäste ──
function stamm(a){var s=0;if(a.ku)for(var k in a.ku)for(var i=0;i<8;i++)s+=a.ku[k][i];return s}
function chance(z){return P_NEU+Math.min(P_STAMM,Math.floor(stamm(z.apo)/STAMM_JE))}
// Gast gid am Zelt (parkbetrieb.js fragt je Gast einmal): Gold für die Parkkasse oder 0
function verkauf(z,gid){var A=APO(),a=z.apo;if(AUS||!A||A.aus()||!a||zelt(z)<2)return 0;var R=a.rez.filter(function(r){return r.an});if(!R.length)return 0;var seed=z.wg&&z.wg.seed>>>0||0;
 var r=R[h32(seed,gid,94)%R.length],P=A.preisVon(a,-1,r,a.tag),g=Math.max(1,Math.round(P.vk-P.k)),v=a.vz||(a.vz=[0,0,0]);
 r.m++;r.g=Math.min(M31,r.g+g);a.gold=Math.min(M31,a.gold+g);a.n++;v[0]=Math.min(M31,v[0]+1);v[1]=Math.min(M31,v[1]+g);
 var O=A.e4()?A.orte(z):[];if(O.length){var o=O[h32(seed,gid,95)%O.length],K=a.ku[o[0]]||[0,0,0,0,0,0,0,0],f=HAKEN*ABH[r.d]/3,platz=(KAP[o[1]]||0)-K[r.d]-K[4+r.d];      // heim in einen der nächsten Orte
  f=Math.round(Math.max(0,Math.min(f,platz))*1000)/1000;if(f>0){K[r.d]=Math.round((K[r.d]+f)*1000)/1000;a.ku[o[0]]=K;v[2]=Math.round((v[2]+f)*1000)/1000}}
 return g}
function vzOk(v){return Array.isArray(v)&&v.length===3&&G(v[0],0,M31)&&G(v[1],0,M31)&&typeof v[2]==='number'&&v[2]>=0&&v[2]<=M31}
// ── (2) Mutmacher ──
function ok(v){return !!v&&typeof v==='object'&&G(v.d,0,3)&&G(v.st,0,100)&&G(v.tg,0,M31)&&G(v.seit,0,M31)&&G(v.n,0,M31)&&typeof v.ft==='string'&&v.ft.length<=40&&G(v.bis,-1,M31)}
function von(p){return !AUS&&p&&ok(p.vz)?p.vz:null}
function tage(st){return ENT_TAGE+Math.floor(st/ENT_JE)}
// Griff am Tag d: bleibt bis zum Ende des Entzugs, danach CLEAN je Tag weniger
function griff(v,d){return Math.max(0,v.st-Math.max(0,d-Math.max(v.tg,v.bis))*CLEAN)}
function termin(z){return z.gla&&z.gla.ar&&z.gla.ar.termin||null}
function dosiert(z,v){var t=termin(z);return !!t&&!!v.ft&&v.ft===t.id}                        // hat seinen Mutmacher für den offenen Kampf schon bekommen
function entzug(z,v){return !dosiert(z,v)&&heute(z)<=v.bis&&griff(v,heute(z))>0}
// Wirkung auf die Kampfwerte jetzt: {Wert: Punkte} oder null
function wirkung(z,p){var v=von(p);if(!v)return null;var g=griff(v,heute(z)),M,f,r={};
 if(dosiert(z,v)){M=MUT[v.d];f=1-(1-MUT_MIN)*Math.max(0,g-GRIFF[v.d])/100;for(var k in M)r[k]=M[k]>0?Math.round(M[k]*f):M[k];return r}
 if(entzug(z,v)){f=ENT_MIN+(1-ENT_MIN)*g/100;for(k in ENTZUG)r[k]=Math.round(ENTZUG[k]*f);return r}return null}
function plus(a,b){return Math.max(1,a+b)}
// Kopie der 1.0-Daten für den Arenakampf; ohne Wirkung die Daten selbst (arena.js daten kopiert ohnehin)
function kampfG(z,p){var w=wirkung(z,p);if(!w)return p.g;var g=JSON.parse(JSON.stringify(p.g)),c=g.caps&&g.caps.stats;
 for(var k in w){if(typeof g.stats[k]!=='number')continue;g.stats[k]=plus(g.stats[k],w[k]);if(w[k]>0&&c&&typeof c[k]==='number')c[k]+=w[k]}return g}
// Nach dem Kampf, vor dem Zurückschreiben: gE = Daten aus dem Kampf. Nur was der Kampf selbst geändert hat, bleibt; Grenzen (caps) wie vorher
function zurueck(z,p,gE){var w=p&&p.g&&gE&&gE.stats?wirkung(z,p):null;if(!w)return gE;var g=JSON.parse(JSON.stringify(gE)),c0=p.g.caps&&p.g.caps.stats,c=g.caps&&g.caps.stats;
 for(var k in w){var v0=p.g.stats[k];if(typeof v0!=='number'||typeof g.stats[k]!=='number')continue;g.stats[k]=Math.max(1,v0+(g.stats[k]-plus(v0,w[k])));
  if(c0&&c&&typeof c0[k]==='number'){c[k]=c0[k];if(g.stats[k]>c0[k])g.stats[k]=Math.max(v0,c0[k])}}return g}
// Kampf vorbei oder abgesagt: wer für ihn etwas bekommen hat, geht in den Entzug (ab heute). Vor r.termin=null aufrufen
function ende(z,t){var a=z.gla;if(AUS||!a||!t)return;t.ids.forEach(function(id){var p=a.per[id],v=von(p);if(!v||v.ft!==t.id)return;var d=heute(z);v.ft='';v.tg=d;v.bis=d+tage(v.st)})}
function grund(z,pid,d,tid){var t=termin(z),p=z.gla&&z.gla.per[pid],v=von(p);if(AUS||zelt(z)<2)return'zelt';if(!p||!p.g||p.g.dead)return'weg';if(!t||(tid!=null&&t.id!==tid)||t.ids.indexOf(pid)<0)return'kampf';
 if(t.zu>=2)return'spaet';if(p.ruht)return'ruht';if(v&&v.ft===t.id)return'schon';if(!z.bau||z.bau.gold<PREIS[d])return'gold';return''}
var ARTEN={glaMut:function(w){return !AUS&&!!w&&G(w.pid,1,M31)&&G(w.d,0,3)&&typeof w.t==='string'&&w.t.length>=1&&w.t.length<=40}};
function befehl(z,art,w){if(art!=='glaMut'||grund(z,w.pid,w.d,w.t))return;var p=z.gla.per[w.pid],d=heute(z),v=von(p),g=v?griff(v,d):0;
 z.bau.gold-=PREIS[w.d];z.bau.zaehler++;
 p.vz={d:w.d,st:Math.min(100,g+GRIFF[w.d]),tg:d,seit:v&&g>0?v.seit:d,n:(v?v.n:0)+1,ft:w.t,bis:-1};z.gla.zaehler++}
// Meldung je Gladiator (gladiatoren.js kurz): sucht (Profil aus N15e5), mut = Mutmacher für den offenen Kampf schon bekommen
function kurz(z,p,k){var v=von(p);if(!v)return k;var d=heute(z),g=griff(v,d);if(!(g>0))return k;
 k.sucht={v:-1,ware:WARE[v.d],name:NAME[v.d],staerke:g,tageHer:Math.max(0,d-v.seit),entzug:entzug(z,v),lieferant:'spieler',n:v.n,noch:entzug(z,v)?v.bis-d+1:0};if(dosiert(z,v))k.mut=1;return k}
// Meldung des Zelts (apotheke.js meld)
function meld(z){var a=z.apo,v=a&&a.vz||[0,0,0];return AUS?null:{zelt:zelt(z),n:v[0],g:v[1],k:Math.floor(v[2]),stamm:a?Math.round(stamm(a)):0,ch:a?chance(z):P_NEU,preis:PREIS,namen:NAME}}
function abdruck(p,f){var v=p&&ok(p.vz)?p.vz:null;if(!v)return;f(-154);f(v.d);f(v.st);f(v.tg);f(v.seit);f(v.n);f(v.bis);f(v.ft.length)}
var API={ID:ID,PREIS:PREIS,GRIFF:GRIFF,MUT:MUT,ENTZUG:ENTZUG,CLEAN:CLEAN,ARTEN:ARTEN,zelt:zelt,chance:chance,verkauf:verkauf,vzOk:vzOk,griff:griff,tage:tage,wirkung:wirkung,kampfG:kampfG,zurueck:zurueck,ende:ende,grund:grund,
 befehl:befehl,kurz:kurz,meld:meld,abdruck:abdruck,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3VICEZELT=API;
})(typeof self!=='undefined'?self:this);
