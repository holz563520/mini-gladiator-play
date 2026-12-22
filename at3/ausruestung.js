// WAS DIE DATEI TUT: Waffen und Rüstung der eigenen Gladiatoren (AT3 Schritt B6, Neuausrichtung 3.1 „Waren“, E26 kein eigenes Dorf). Bis B6 kämpften die eigenen
// Gladiatoren mit bloßen Fäusten (equipment aus 1.0 leer). Erzmine, Köhlerei, Schmelze, Waffen-, Rüstungsschmied und Bogner stehen in den Orten und rechnen dort als
// Zahlen (markt.js schmieden, Warengruppe „arms“). Der Verwalter (einkauf.js) kauft ihre Ware einmal je Spieltag auf dem Markt der nächsten Orte, sobald eine Arena steht.
// Ablauf: Bedarf aus den fehlenden Plätzen der Gladiatoren minus Waffenkammer minus unterwegs → günstigster Ort nach Marktpreis und Fracht, höchstens die Hälfte des
// Vorrats der Gruppe (ist alles ausverkauft, fertigt der nächste Schmied Waffen auf Bestellung, teurer und später) → Fahrzeit wie die Karawane des Verwalters → Waffenkammer → Ausgabe einmal je Spielstunde. Wer zur Aufstellung gehört, ist zuerst dran.
// Aus 1.0 übernommen (unverändert, nur die Zahlen): Gegenstände (makeItem), Güteklassen und ihr Preisverhältnis (gearPrices), Reparaturpreis (repairCost), Ankauf zu 42 %
// (sellItem), Klassenregeln (classArmor, allowedMelee, allowedRanged). Die Stücke liegen im 1.0-Feld g.enemyGear: damit reisen sie mit den Gladiatordaten in jeden Kampf
// (Kampffenster, „nur Ergebnis“, Angriffe) und kommen abgenutzt zurück, ohne eine Änderung an der Kampfrechnung.
// Güte: Befehl ruestStufe {s}: 0 nichts kaufen, 1 Improvised, 2 Simple, 3 Solid. Dörfer verkaufen nur die unterste Güte, Städte alle drei. Bessere Stücke ersetzen schlechtere,
// die alten gehen in die Waffenkammer (für Neue); was dort zu viel liegt, wird verkauft. Unter 60 % Zustand repariert der Schmied des nächsten Orts zum Preis aus 1.0.
// Tote: Ihre Stücke kommen mit halbem Zustand in die Waffenkammer zurück.
// Zustand z.gla.rue (gladiatoren.js: Schritt, Befehl, Meldung, Spielstand, Fingerabdruck). Kerne: nur Weltkern (Regel 13). Kosten: je Tick ein Vergleich, je Spielstunde einmal
// über die eigenen Gladiatoren, je Spieltag höchstens 3 Orte; nichts hängt an der Weltgröße (Regel 14). Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?b6=0.
(function(root){
'use strict';
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));      // NG5: keine neuen Arsenal-Stücke
function EK(){return root.AT3EINKAUF||(typeof module!=='undefined'&&module.exports?require('./einkauf.js'):null)}
function GLA(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function ANG(){var a=root.AT3ANGRIFFZUG||(typeof module!=='undefined'&&module.exports?require('./angriffzug.js'):null);return a&&!a.AUS?a:null}
var AUS=!!(root.location&&/[?&]b6=0/.test(root.location.search||''));
var STAND=1, TAG=12000, STUNDE=500, M31=2147483647, WX=614400;
// Marktwaren (waren.json, Gruppe arms) und Grundpreis; daraus die 1.0-Stücke [Platz, Art, Kennung]
var WAREN=['gladius','spear','trident','shields','helmets','greaves','nets','bows-arrows'], PREIS=[17,10,29,29,27,12,9,12], NW=8, PR_N=1+4*NW;
var TEILE=[[['secondary','weapon','gladius']],[['secondary','weapon','spear']],[['secondary','weapon','trident']],[['shield','shield','roundshield']],
 [['helm','armor','helm']],[['leftleg','armor','leftleg'],['rightleg','armor','rightleg']],[['weapon','weapon','net']],[['weapon','weapon','bow']]];
var MAT={'Fernkämpfer':'leather','Assassine':'medium','Soldat':'metal'};      // 1.0 classArmor
var GP=[35,100,300];                 // 1.0 gearPrices der drei untersten Güteklassen: Preis = Marktpreis × GP[q] / GP[0]
// Vorschläge (Regel 11)
var STUFE=1;                         // Güte am Anfang
var ANTEIL=25;                       // % des Golds über der Rücklage des Verwalters, die ein Einkauf höchstens kostet
var VORRAT=50;                       // % des Marktvorrats der Gruppe, die der Verwalter höchstens kauft
var KAPUTT=60, ALT=50, ANKAUF=42;    // unter 60 % Zustand zum Schmied; Stücke der Toten mit 50 %; Ankauf wie 1.0
var AUFTRAG=5, AUF_PREIS=2, KAMMER=40, LADUNG=24, MAX_F=4, MAX_LOG=6, PR_ALT=3, ORTE=3, MAX_KQ=32;
var MORGEN=1200, VOR_KAMPF=600, WARTE=2000;      // keine Ausgabe in den ersten Stunden (Heilung läuft) und kurz vor dem Kampf (Daten sind schon im Kampffenster)

function neu(){return{s:STUFE,tag:-1,nr:1,ka:[],f:[],per:{},gold:0,n:0,rep:0,erl:0,hin:'',log:[],pr:{},kq:[],knr:1,quit:0,orte:null,seit:0}}
function tag(z){return Math.floor(z.tick/TAG)}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(z,o){return Math.max(ab(z.war.sx,o[2]),Math.abs(z.war.sy-o[3]))}
// Die nächsten Orte des Verwalters; ist keine Stadt dabei, statt des dritten die nächste Stadt im Umkreis (dort arbeiten die guten Schmiede)
function orte(z,r){if(r.orte)return r.orte;var A=GLA().orteUm(z,z.war.sx,z.war.sy,EK().UMKREIS,256),L=A.slice(0,ORTE);if(!L.some(function(o){return qMax(o)>0})){var s=A.filter(function(o){return qMax(o)>0})[0];if(s){if(L.length>=ORTE)L.pop();L.push(s)}}return r.orte=L}
function ortVon(z,r,zl){var L=orte(z,r);for(var i=0;i<L.length;i++)if(L[i][0]===zl)return L[i];return null}
function qMax(o){return o[1]===2||o[1]===4?2:0}                                       // Stadt und Hafenstadt alle Güteklassen, Dörfer nur Improvised
function item(r,t,q,mat){var m=100+q*10,i={id:'at3r'+r.nr++,kind:t[1],def:t[2],q:q,durability:m,maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0}};
 if(t[1]==='armor')i.material=mat;return i}
// Welche Waren trägt dieser Gladiator? Nahkampfwaffe nach seinem größten Talent (1.0 caps.weapons), Dreizack mit Netz statt Schild wie ein Retiarius.
function satz(g){var R=g.role,c=g.caps&&g.caps.weapons||{},w=0;if(R==='Fernkämpfer')return[7,4,5];
 if(R==='Assassine')return[0,3,4,5];var b=-1;[0,1,2].forEach(function(k){var v=+c[WAREN[k]]||0;if(v>b){b=v;w=k}});
 return w===2?[2,6,4,5]:[w,3,4,5]}
function hat(g,w){var e=g.enemyGear;if(!e)return null;var t=TEILE[w][0],i=t[1]==='armor'?e.armor&&e.armor[t[0]]:e[t[0]];return i||null}
function stuecke(g){var e=g.enemyGear,L=[];if(!e)return L;['weapon','secondary','shield'].forEach(function(k){if(e[k])L.push(e[k])});for(var k in e.armor||{})if(e.armor[k])L.push(e.armor[k]);return L}
function anlegen(r,g,w,k){var e=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}}),mat=MAT[g.role]||'metal';if(!e.armor)e.armor={};
 TEILE[w].forEach(function(t){var i=item(r,t,k[1],mat);i.durability=Math.round(i.maxDurability*k[2]/100);if(t[1]==='armor')e.armor[t[0]]=i;else e[t[0]]=i})}
function zustand(i){return Math.max(0,Math.min(100,Math.round(i.durability*100/(i.maxDurability||100))))}
// Waffenkammer: Liste [Ware, Güte, Zustand %]; die besten vorn
function einlagern(r,k){r.ka.push(k);r.ka.sort(function(a,b){return a[0]-b[0]||b[1]-a[1]||b[2]-a[2]})}
function verkaufswert(k){return Math.floor(PREIS[k[0]]*GP[k[1]]*ANKAUF*k[2]/(GP[0]*10000))}
// Reihenfolge: gebuchter Kampf, gespeicherte Aufstellung, dann nach Kennung. Tote und Leute auf einem Angriff fallen weg.
function leute(z,a){var T=a.ar&&a.ar.termin,ids=T?T.ids:[],auf={};((a.ar&&a.ar.auf&&a.ar.auf.lineup)||[]).forEach(function(x){auf[String(x.id)]=1});var A=ANG(),L=[];
 Object.keys(a.per).forEach(function(id){var p=a.per[id];if(!p||!p.g||p.g.dead||(A&&A.weg(z,+id)))return;L.push({id:+id,p:p,v:ids.indexOf(+id)>=0?0:auf[String(p.g.id)]?1:2})});
 L.sort(function(x,y){return x.v-y.v||x.id-y.id});return L}
// Einmal je Spielstunde: Stücke der Toten zurück, dann aus der Waffenkammer ausgeben (leere Plätze und bessere Güte)
function ausgeben(z,a,r){var id,neuG=false,T=a.ar&&a.ar.termin,sperr=T&&z.tick>=T.tag*TAG+TAG/2-VOR_KAMPF?T.ids:[];
 for(id in r.per)if(!a.per[id]){r.per[id].forEach(function(e){einlagern(r,[e[0],e[1],ALT])});delete r.per[id];neuG=true}
 if(r.bo&&bogAus(z,a,r,sperr))neuG=true;      // SL3: Bögen und Armbrüste vom Bogner zuerst
 if(z.tick%TAG>=MORGEN&&r.ka.length)leute(z,a).forEach(function(l){if(sperr.indexOf(l.id)>=0||!r.ka.length)return;var g=l.p.g,ge=false;
  satz(g).forEach(function(w){for(var j=0;j<r.ka.length;j++){var k=r.ka[j];if(k[0]!==w)continue;var h=hat(g,w);if(h&&h.q>=k[1])return;
   r.ka.splice(j,1);if(h){if(istBog(h))bogZurueck(r,h);else einlagern(r,[w,h.q,zustand(h)])}anlegen(r,g,w,k);ge=true;return}});
  if(ge){l.p.gv=(l.p.gv|0)+1;neuG=true}});
 for(id in a.per){var g2=a.per[id]&&a.per[id].g;if(!g2||!g2.enemyGear)continue;r.per[id]=tragend(g2)}
 if(r.bo)bogMerk(a,r);
 while(r.ka.length>KAMMER){var s=r.ka.pop(),v=verkaufswert(s);z.bau.gold+=v;z.bau.zaehler++;r.erl+=v;neuG=true}
 if(neuG)a.zaehler++}
function tragend(g){var L=[];for(var w=0;w<NW;w++){var h=hat(g,w);if(h&&h.def===TEILE[w][0][2]&&!istBog(h))L.push([w,h.q])}return L}
// UG5a Klassenwechsel (UNTERGRUND_FAHRPLAN.md): Tragregeln wie 1.0 data.js (allowedRanged, allowedMelee, allowedShield, allowedArmor; die Wurfwaffenhand prüft 1.0 nur bei Fernwaffen).
var FERN=['bow','crossbow','javelin','throwaxe','net'],DARF_FERN={'Fernkämpfer':['bow','crossbow'],Soldat:['net'],Assassine:['javelin','throwaxe']},DARF_NAH={'Fernkämpfer':['dagger'],Assassine:['short','gladius','axe']};
function passt(R,platz,i){if(!i)return true;if(platz==='weapon')return FERN.indexOf(i.def)<0||(DARF_FERN[R]||[]).indexOf(i.def)>=0;if(platz==='secondary')return !DARF_NAH[R]||DARF_NAH[R].indexOf(i.def)>=0;
 if(platz==='shield')return R!=='Fernkämpfer';return !MAT[R]||(i.material||'leather')===MAT[R]}
// Nimmt ab, was zur Klasse R nicht passt, und legt es in die Waffenkammer (Bogner-Stücke in ihren Vorrat). Gibt die Zahl der Waren zurück, -1 = kein Platz dafür (dann ändert
// sich nichts). Beinschienen zählen als ein Paar wie beim Anlegen. Die Merklisten für Tote werden gleich nachgeführt, sonst käme beim Tod etwas doppelt zurück.
function ablegen(z,a,id,R){var g=a.per[id].g,e=g.enemyGear,r=a.rue,weg=[],L=[],w,t;if(!e)return 0;
 ['weapon','secondary','shield'].forEach(function(p){if(!passt(R,p,e[p]))weg.push([e,p])});for(t in e.armor||{})if(!passt(R,t,e.armor[t]))weg.push([e.armor,t]);
 if(!weg.length)return 0;if(AUS||!r)return -1;if(wsAn()&&z.wk&&!z.wk.alt)return wsAn().klasse(z,id,R);      // WS0: als einzelne Stücke
 for(var n=0;n<weg.length;n++){var i=weg[n][0][weg[n][1]];if(istBog(i)){L.push(i);continue}
  for(w=0;w<NW;w++)if(TEILE[w].some(function(x){return x[0]===weg[n][1]&&x[2]===i.def}))break;if(w===NW||!G(i.q,0,2))return -1;
  if(!L.some(function(k){return k[0]===w}))L.push([w,i.q,zustand(i)])}
 weg.forEach(function(x){if(x[0]===e)e[x[1]]=null;else delete x[0][x[1]]});L.forEach(function(k){if(Array.isArray(k))einlagern(r,k);else bogZurueck(r,k)});
 r.per[id]=tragend(g);if(r.bo)bogMerk(a,r);return L.length}
// Bedarf je Ware: [fehlt, verbesserbar]; gibt die Einkaufsliste in der Reihenfolge der Wichtigkeit zurück (erst Waffen für alle, dann Schild, Helm …)
function bedarf(z,a,r,q){var L=[],frei=r.ka.map(function(k){return k.slice()}).concat((r.bo||[]).map(function(k){return[7,k[1],k[3]]})),P=leute(z,a);r.f.forEach(function(f){f.l.forEach(function(k){frei.push(k.slice())})});
 P.forEach(function(l){satz(l.p.g).forEach(function(w,rang){var h=hat(l.p.g,w);if(h&&h.q>=q)return;
   for(var j=0;j<frei.length;j++)if(frei[j][0]===w&&(!h||frei[j][1]>h.q)){frei.splice(j,1);return}
   L.push({w:w,r:(h?10:0)+rang,v:l.v,i:L.length,alt:h?h.q:-1})})});
 L.sort(function(x,y){return x.r-y.r||x.v-y.v||x.i-y.i});return L}
function frisch(z,r){return orte(z,r).filter(function(o){var p=r.pr[o[0]];return p&&p.tag>=r.tag-PR_ALT})}
function kaufPlan(z,r,o,L,q,geld){var p=r.pr[o[0]],fr=p&&p.tag>=r.tag-PR_ALT?p:null,qq=Math.min(q,qMax(o)),K=[],s=0,voll={},E=EK(),d=weit(z,o),leer=false;
 for(var i=0;i<L.length&&K.length<LADUNG;i++){var w=L[i].w;if(L[i].alt>=qq)continue;var u=PREIS[w];
  if(fr){if(fr.g[w]<0||!(fr.b[w]>0)){leer=true;continue}var gr=fr.g[w];if((voll[gr]|0)+1>fr.v[w]*VORRAT/100){leer=true;continue}u=fr.b[w]*fr.p[w]}
  u=u*GP[qq]/GP[0];if(Math.ceil(s+u)+E.fracht(K.length+1,d)>geld)continue;
  s+=u;K.push([w,qq,100]);if(fr)voll[fr.g[w]]=(voll[fr.g[w]]|0)+1}
 return{o:o,l:K,k:K.length?Math.ceil(s)+E.fracht(K.length,d):0,d:d,leer:leer,fr:!!fr}}
// Nirgends Vorrat: Der Schmied des nächsten Orts macht bis zu AUFTRAG Waffen für Unbewaffnete (nur Improvised) zum doppelten Grundpreis, einen Spieltag länger
function auftrag(z,o,L,geld){var K=[],s=0,d=weit(z,o),E=EK();L.forEach(function(x){if(x.alt>=0||x.w>2||K.length>=AUFTRAG)return;var u=PREIS[x.w]*AUF_PREIS;if(s+u+E.fracht(K.length+1,d)>geld)return;s+=u;K.push([x.w,0,100])});
 return K.length?{o:o,l:K,k:s+E.fracht(K.length,d),d:d,fr:false,au:1}:null}
function schmied(z,a,r){var geld=z.bau.gold-EK().RUECKLAGE,s=0,n=0;leute(z,a).forEach(function(l){var ge=false;stuecke(l.p.g).forEach(function(i){if(zustand(i)>=KAPUTT)return;
   var k=Math.max(1,Math.ceil((i.maxDurability-i.durability)*(.3+i.q*.6)*.25));if(s+k>geld)return;s+=k;n++;i.durability=i.maxDurability;ge=true});if(ge)l.p.gv=(l.p.gv|0)+1});      // Preis wie 1.0 repairCost
 if(n){z.bau.gold-=s;z.bau.zaehler++;r.gold+=s;r.rep+=n;a.zaehler++}}
// Einmal je Spieltag (nach den Morgenstunden, wenn Preise und Heilung da sind)
function planen(z,a,r){function hin(h){if(r.hin!==h){r.hin=h;a.zaehler++}}
 if(!r.s)return hin('off');var O=orte(z,r);if(!O.length)return hin('no_town');schmied(z,a,r);
 var q=r.s-1,L=bedarf(z,a,r,q);if(!L.length)return hin('armed');if(r.f.length>=MAX_F)return hin('busy');
 var geld=Math.floor((z.bau.gold-EK().RUECKLAGE)*ANTEIL/100);if(geld<=0)return hin('no_gold');
 var F=frisch(z,r),C=(F.length?F:O.slice(0,1)).map(function(o){return kaufPlan(z,r,o,L,q,geld)}),b=null,leer=false;
 // meiste Güte × Stück, bei Gleichstand billiger, dann näher (Liste nach Abstand)
 C.forEach(function(c){if(c.leer)leer=true;if(!c.l.length)return;c.w=c.l.length*(1+c.l[0][1]);if(!b||c.w>b.w||(c.w===b.w&&c.k<b.k))b=c});
 if(!b&&leer)b=auftrag(z,O[0],L,geld);
 if(!b){if(leer)return hin('sold_out');return hin(O.every(function(o){return qMax(o)<q})&&L.every(function(x){return x.alt>=0})?'no_smith':'no_gold')}
 z.bau.gold-=b.k;z.bau.zaehler++;r.gold+=b.k;r.n+=b.l.length;
 if(b.fr){var m={};b.l.forEach(function(k){m[k[0]]=(m[k[0]]|0)+1});Object.keys(m).forEach(function(w){r.kq.push([r.knr++,b.o[0],WAREN[w],m[w]]);var p=r.pr[b.o[0]];for(var u=0;u<NW;u++)if(p.g[u]===p.g[w])p.v[u]=Math.max(0,p.v[u]-m[w])});while(r.kq.length>MAX_KQ)r.kq.shift()}
 r.f.push({o:b.o[0],an:z.tick+EK().fahrzeit(b.d)+(b.au?TAG:0),k:b.k,l:b.l});r.hin=b.au?'commission':'ordered';a.zaehler++}
// WS0 (WAFFEN_FAHRPLAN.md): Jedes Stück liegt einzeln in waffen.js (z.wk). Dann kauft der Verwalter nicht mehr auf Märkten, die Kammer r.ka und Orontes' Vorrat r.bo bleiben leer;
// schon bezahlte Ware kommt noch an, repariert wird wie bisher. r.per und r.bt laufen mit, damit ?ws=0 nahtlos weiterrechnet. Ohne Park und ohne Verwalter.
function WAF(){if(!root.AT3WAFFEN&&typeof module!=='undefined'&&module.exports)return require('./waffen.js');if(!root.AT3WAFFEN&&typeof root.importScripts==='function'){try{root.importScripts('waffen.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3WAFFEN||null}
function wsAn(){var W=WAF();return W&&!W.AUS?W:null}
function wsSchritt(z,a,W){if(z.tick%STUNDE)return;var r=a.rue,id;if(!r){r=a.rue=neu();r.seit=z.tick;a.zaehler++}r.hin='ws';W.schritt(z,a,EK()?EK().RUECKLAGE:0);
 for(var i=r.f.length-1;i>=0;i--)if(r.f[i].an<=z.tick){var f=r.f.splice(i,1)[0];f.l.forEach(function(k){W.ausWare(z,k,'old')});r.log.push([z.tick,f.o,f.l.length]);if(r.log.length>MAX_LOG)r.log.shift();a.zaehler++}
 r.per={};for(id in a.per){var g=a.per[id]&&a.per[id].g;if(g&&g.enemyGear)r.per[id]=tragend(g)}bogMerk(a,r)}
function schritt(z,a){if(AUS)return;var W=wsAn();if(W)return wsSchritt(z,a,W);if(z.wk){z.wk.alt=1;if(!z.ek||!a.ar||!a.ar.platz)return}
 if(!z.war||!z.bau||!EK())return;var r=a.rue;
 if(!r){if(!z.ek||!a.ar||!a.ar.platz||z.tick%STUNDE)return;r=a.rue=neu();r.seit=z.tick;a.zaehler++}
 if(z.tick%STUNDE)return;
 for(var i=r.f.length-1;i>=0;i--)if(r.f[i].an<=z.tick){var f=r.f.splice(i,1)[0];f.l.forEach(function(k){einlagern(r,k)});r.log.push([z.tick,f.o,f.l.length]);if(r.log.length>MAX_LOG)r.log.shift();a.zaehler++}
 var d=tag(z);if(r.tag!==d&&z.tick%TAG<MORGEN&&r.frage!==d){r.frage=d;a.zaehler++}      // neuer Tag: Preisfrage melden
 if(r.tag!==d&&z.tick%TAG>=MORGEN&&z.ek&&(z.tick-r.seit>=WARTE||frisch(z,r).length)){r.tag=d;planen(z,a,r)}      // ganz am Anfang erst auf die Marktpreise warten
 ausgeben(z,a,r)}

// ── SL3 Bogner-Laden (SPIELFELD2_FAHRPLAN.md; Laden und Preise in ludus/bogner-laden.js, Kauf im Weltkern, Befehl bognerKauf) ──
// Gekaufte Bögen und Armbrüste liegen als eigener Vorrat r.bo neben der Waffenkammer (dort gibt es nur Güte 0–2 und keine Pfundzahl):
// [Art 0 Bogen/1 Armbrust, Güte 0–6, Pfund, Zustand %, Wurf ‰ (1.0 rolls.damage ±10 %, ohne das Modell)[, Modell (NG1)]], die besten vorn. Ausgabe mit den anderen Waren einmal je Spielstunde:
// ein Fernkämpfer nimmt das beste Stück, wenn es besser ist als seine Waffe (bei gleicher Güte das Bogner-Stück). Das Stück ist ein 1.0-Gegenstand mit lb und rolls
// (wie makeItem), darum rechnet der unveränderte 1.0-Kampf im Kampfkern mit der Pfundzahl (drawWeight, drawDamage, drawAim, drawReload, drawRange).
// Abgelöste Bogner-Stücke gehen zurück in r.bo, die der Toten mit halbem Zustand (r.bt merkt, wer welches trägt). Gespeichert nur, wenn vorhanden. Zahlen: Vorschläge (Regel 11).
var BOG=['bow','crossbow'], BOG_MAX=64;
function istBog(i){return !!i&&i.lb!=null&&BOG.indexOf(i.def)>=0}
function bogRein(r,k){(r.bo||(r.bo=[])).push(k);r.bo.sort(function(x,y){return y[1]-x[1]||y[3]-x[3]||x[0]-y[0]||y[2]-x[2]})}
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG1
function bogWurf(h){var v=h.rolls&&h.rolls.damage||1,e=h.modell&&ARS()?ARS().eintrag(h.modell):null;v=Math.round((e?v/e.rolls.damage:v)*1000);return h.modell?Math.max(900,Math.min(1100,v)):v}
function mitM(k,m){if(m)k.push(m);return k}
function bogZurueck(r,h){bogRein(r,mitM([BOG.indexOf(h.def),h.q,h.lb,zustand(h),bogWurf(h)],h.modell))}
function bogItem(r,k){var m=100+k[1]*10,s={id:'at3b'+r.nr++,kind:'weapon',def:BOG[k[0]],q:k[1],lb:k[2],rolls:{damage:k[4]/1000},durability:Math.round(m*k[3]/100),maxDurability:m,up:{sharp:0,durable:0,balance:0,penetration:0}};return k[5]&&ARS()?ARS().setze(s,k[5]):s}
// NG5: Manchmal liegt statt des bestellten Bogens ein Modell aus dem Arsenal da (gleiche Art und Güte, gleicher Preis), gewürfelt aus Welt-Seed, Befehlsnummer und Tick. ?ng5=0, ?ng=0 aus.
function bogModell(z,w,nr){var A=AUS5?null:ARS();return A?A.wuerfle({id:'o'+nr+'.'+z.tick,kind:'weapon',def:w.art,q:w.q},(z.wg?z.wg.seed:z.seed)|0,'orontes'):''}
// Kauf (nur Weltkern): Preis kommt aus bogner-laden.js, Wurf aus Befehlsnummer und Tick (kein Spielzufall). Rückgabe '' oder Grund; Quittung r.bq für die Ladenansicht.
function bogKauf(z,a,w,p,roll,nr){var r=a&&a.rue,W=wsAn();if(AUS)return 'b6=0';if(!r||!z.bau)return 'no_armoury';if(!r.bo)r.bo=[];
 var g=!(p>0)?'bad':(W&&z.wk?z.wk.teile.length>=W.MAX:(r.bo||[]).length>=BOG_MAX)?'full':z.bau.gold<p?'no_gold':'';
 r.bq={nr:nr,ok:g?0:1,grund:g,art:w.art,q:w.q,lb:w.lb,p:p,roll:roll};a.zaehler++;if(g)return g;
 z.bau.gold-=p;z.bau.zaehler++;var k=mitM([BOG.indexOf(w.art),w.q,w.lb,100,roll],bogModell(z,w,nr));if(W)W.ausBogen(z,k,'bowyer','Orontes Arrowhead',tag(z));else bogRein(r,k);return ''}
function bogAus(z,a,r,sperr){var neuG=false,id;if(!r.bt)r.bt={};
 for(id in r.bt)if(!a.per[id]){var e=r.bt[id];bogRein(r,mitM([e[0],e[1],e[2],ALT,e[3]],e[4]));delete r.bt[id];neuG=true}
 if(z.tick%TAG>=MORGEN&&r.bo.length)leute(z,a).forEach(function(l){if(sperr.indexOf(l.id)>=0||!r.bo.length)return;var g=l.p.g;if(satz(g)[0]!==7)return;
  var h=hat(g,7),k=r.bo[0];if(h&&(h.q>k[1]||(h.q===k[1]&&istBog(h))))return;
  r.bo.shift();if(h){if(istBog(h))bogZurueck(r,h);else if(h.def==='bow'&&h.q<=2)einlagern(r,[7,h.q,zustand(h)])}
  var e2=g.enemyGear||(g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}});e2.weapon=bogItem(r,k);l.p.gv=(l.p.gv|0)+1;neuG=true});
 return neuG}
function bogMerk(a,r){r.bt={};for(var id in a.per){var g=a.per[id]&&a.per[id].g,h=g&&g.enemyGear&&g.enemyGear.weapon;if(istBog(h))r.bt[id]=mitM([BOG.indexOf(h.def),h.q,h.lb,bogWurf(h)],h.modell)}}
function okB(k){return Array.isArray(k)&&(k.length===5||k.length===6&&typeof k[5]==='string'&&/^nw\d{3}$/.test(k[5]))&&G(k[0],0,1)&&G(k[1],0,6)&&G(k[2],30,400)&&G(k[3],0,100)&&G(k[4],900,1100)}
function bogStand(d,r){if(Array.isArray(d.bo)&&d.bo.length<=4096&&d.bo.every(okB))r.bo=d.bo.map(function(k){return k.slice()});      // kaputt: nur dieser Vorrat fällt weg
 if(d.bt&&typeof d.bt==='object'){r.bt={};for(var id in d.bt){var e=d.bt[id];if(Array.isArray(e)&&(e.length===4||e.length===5)&&okB(mitM([e[0],e[1],e[2],100,e[3]],e[4])))r.bt[id]=e.slice()}}}

function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v){return typeof v==='number'&&isFinite(v)&&v>=-1&&v<=1e9}
var ARTEN={ruestStufe:function(w){return !!w&&G(w.s,0,3)},
 ruestMarkt:function(w){if(!w)return false;if(w.quit!=null)return G(w.quit,0,M31);return G(w.tag,0,M31)&&Array.isArray(w.l)&&w.l.length%PR_N===0&&w.l.length<=PR_N*ORTE&&w.l.every(Z)}};
function befehl(z,a,art,w){var r=a.rue;if(AUS||!r)return;
 if(art==='ruestStufe'){if(r.s!==w.s){r.s=w.s;r.hin=w.s?'':'off';r.tag=-1;a.zaehler++}return}      // neue Güte: noch heute neu planen
 if(w.quit!=null){r.quit=Math.max(r.quit,w.quit);while(r.kq.length&&r.kq[0][0]<=r.quit)r.kq.shift();return}
 for(var i=0;i+PR_N<=w.l.length;i+=PR_N){var o=ortVon(z,r,w.l[i]);if(!o)continue;var S=function(k){return w.l.slice(i+1+k*NW,i+1+(k+1)*NW)};r.pr[o[0]]={tag:w.tag,b:S(0),p:S(1),v:S(2),g:S(3)}}}
// Kurz für die Karte des Gladiators: [Ware, Güte, Zustand %]
function kurz(g){if(AUS||!g||!g.enemyGear)return null;var L=[];for(var w=0;w<NW;w++){var h=hat(g,w);if(h&&h.def===TEILE[w][0][2])L.push([w,h.q,zustand(h)])}return L}
// Kartenfiguren tragen bei der Arbeit keine Waffen: Gladiator ohne Ausrüstung (Figurenblätter bleiben, wie sie sind)
function ohne(g){if(!g||!g.enemyGear)return g;var k=Object.assign({},g);delete k.enemyGear;return k}
function meld(z,a){var r=a.rue,W=wsAn(),F=W?W.alteForm(z,true):null;if(AUS||!r)return null;var d=tag(z),nm=function(o){var x=ortVon(z,r,o);return x?x[4]:''},V=0,N=0;
 for(var id in a.per){var g=a.per[id]&&a.per[id].g;if(!g||g.dead)continue;N++;if(satz(g).every(function(w){return hat(g,w)}))V++}
 return{s:r.s,hin:r.hin,voll:V,leute:N,tag:d,gold:r.gold,n:r.n,rep:r.rep,erl:r.erl,ws:W?1:0,kz:F?F.kz:null,ka:F?[]:r.ka.map(function(k){return k.slice()}),f:r.f.map(function(f){return{name:nm(f.o),an:f.an,k:f.k,n:f.l.length}}),
  stadt:orte(z,r).some(function(o){return qMax(o)>0})?1:0,waren:WAREN,frage:r.s&&!W?orte(z,r).filter(function(o){var p=r.pr[o[0]];return !p||p.tag<d}).map(function(o){return o[0]}):[],kauf:r.kq.map(function(q){return q.slice()}),bo:F?F.bo:r.bo?r.bo.map(function(k){return k.slice()}):[],bq:r.bq||null}}

function abdruck(r,f){f(r.s);f(r.tag);f(r.nr);f(r.gold);f(r.n);f(r.rep);f(r.erl);f(r.ka.length);r.ka.forEach(function(k){f(k[0]);f(k[1]);f(k[2])});f(r.f.length);r.f.forEach(function(x){f(x.o);f(x.an);f(x.k);f(x.l.length)});if(r.bo&&r.bo.length){f(r.bo.length);r.bo.forEach(function(k){k.forEach(function(v){f(typeof v==='string'?+v.slice(2):v)})})}}
function stand(r){return JSON.parse(JSON.stringify({format:STAND,seit:r.seit,s:r.s,tag:r.tag,nr:r.nr,ka:r.ka,f:r.f,per:r.per,gold:r.gold,n:r.n,rep:r.rep,erl:r.erl,hin:r.hin,log:r.log,pr:r.pr,kq:r.kq,knr:r.knr,bo:r.bo&&r.bo.length?r.bo:undefined,bt:r.bt&&Object.keys(r.bt).length?r.bt:undefined}))}
function okK(k){return Array.isArray(k)&&k.length===3&&G(k[0],0,NW-1)&&G(k[1],0,2)&&G(k[2],0,100)}
// Kaputter Abschnitt: verworfen (die Waffenkammer beginnt leer, das Spiel lädt; was die Gladiatoren tragen, steht in ihren Daten)
function ausStand(d){if(!d||d.format!==STAND||!G(d.s,0,3)||!G(d.tag,-1,M31)||!G(d.nr,1,M31)||!Array.isArray(d.ka)||d.ka.length>4096||!d.ka.every(okK)||!Array.isArray(d.f)||d.f.length>MAX_F||
  !d.f.every(function(x){return !!x&&G(x.o,0,M31)&&G(x.an,0,M31)&&G(x.k,0,M31)&&Array.isArray(x.l)&&x.l.length<=LADUNG&&x.l.every(okK)})||!G(d.gold,0,M31)||!G(d.n,0,M31)||!G(d.rep,0,M31)||!G(d.erl,0,M31))return null;
 var r=neu(),id,k;['s','tag','nr','gold','n','rep','erl'].forEach(function(x){r[x]=d[x]});r.ka=d.ka.map(function(x){return x.slice()});r.f=JSON.parse(JSON.stringify(d.f));r.hin=typeof d.hin==='string'?d.hin.slice(0,20):'';
 for(id in d.per||{})if(Array.isArray(d.per[id])&&d.per[id].every(function(e){return Array.isArray(e)&&G(e[0],0,NW-1)&&G(e[1],0,2)}))r.per[id]=d.per[id].map(function(e){return e.slice()});
 r.seit=G(d.seit,0,M31)?d.seit:0;if(Array.isArray(d.log))r.log=d.log.slice(-MAX_LOG);
 for(k in d.pr||{}){var p=d.pr[k];if(p&&G(p.tag,0,M31)&&['b','p','v','g'].every(function(x){return Array.isArray(p[x])&&p[x].length===NW&&p[x].every(Z)}))r.pr[k]=JSON.parse(JSON.stringify(p))}
 if(Array.isArray(d.kq)&&G(d.knr,1,M31)){r.knr=d.knr;r.kq=d.kq.slice(-MAX_KQ).filter(function(q){return Array.isArray(q)&&q.length===4})}
 bogStand(d,r);
 return r}
var RU={WAREN:WAREN,PREIS:PREIS,GP:GP,PR_N:PR_N,NW:NW,ANTEIL:ANTEIL,KAMMER:KAMMER,ARTEN:ARTEN,neu:neu,schritt:schritt,BOG:BOG,BOG_MAX:BOG_MAX,bogKauf:bogKauf,bogAus:bogAus,bogMerk:bogMerk,istBog:istBog,befehl:befehl,satz:satz,hat:hat,passt:passt,ablegen:ablegen,stuecke:stuecke,leute:leute,bedarf:bedarf,planen:planen,kurz:kurz,ohne:ohne,meld:meld,abdruck:abdruck,stand:stand,ausStand:ausStand,
 get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=RU;else root.AT3RUEST=RU;
})(typeof self!=='undefined'?self:this);
