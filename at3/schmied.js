// WAS DIE DATEI TUT: Der Schmied des Ludus rechnet wie in 1.0 (AT3 Schritt WS2, WAFFEN_FAHRPLAN.md): Können je Sorte mit Obergrenze, zehn Stücke am Tag, zehn Tage Auslage,
// Anfangsbestand, Arbeitsqualität −10 bis +10 %, Kauf, Ablehnen, Reparatur, Verfeinern, Rezepte aus Beute. Spielstand z.smi, Stücke nach der Schnittstelle im Fahrplan.
// Aus 1.0 übernommen (Zahlen unverändert): forge.js DAILY, SHELF, quality, progress, forgeOne, stockUp, dailyWork, offerPrice, refineCost, enemyItem (10 %), encounter (30 %);
// data.js smithPotential, makeItem, itemPrice (über waffen.js preis), repairCost; bogner.js noSmithBows (Bögen und Armbrüste nur bei Orontes).
// Anders als 1.0 (Fahrplan): kein Einstellen und keine Gebühr, er steht schon da (Grom Ironeye, ludus/grom.js). Aus Beute lernt er Güte für Güte, nie zwei Stufen auf einmal.
// Verfeinern nur Geschmiedetes. Volle Waffenkammer: kein Kauf (sonst ginge das neue Stück gleich wieder für 42 % weg).
// Zufall: nur aus Welt-Seed, Tag und Stücknummer, kein Spielzufall, kein Math.random. Gauß-Gewichte als ganzzahlige Tabelle, nur mit Grundrechenarten gerechnet (jedes Gerät gleich).
// WS9a (Thomas 21.12.2026): Grom verkauft nichts mehr. Er schmiedet jeden Tag von selbst zwei Stücke (selbst), Sorte zufällig in der besten bekannten Güte, sofort in die Waffenkammer. Bezahlt wird
// nur das Material: 75 % vom Listenpreis in echten Waren, zuerst aus dem Lagerhaus (lagerhaus.js abgang), der Rest für Gold, höchstens 10 % des Golds über der Rücklage am Tag. Reparieren und
// Verfeinern kosten nichts, verfeinert wird höchstens eines am Tag. Spielstand z.smi.n9 (optional) = {feuer, fein, kalt, frisch}. ?ws9=0: Laden, Kauf und Preise wie nach WS5.
// WS9b (Thomas 21.12.2026): bis zu drei eigene Gladiatoren helfen Grom (Befehl schmiedHelfer {pid, an}): je Helfer ein Stück und 5 % Tagesgeld mehr, ab dem nächsten Spieltag. Nach zehn Tagen am
// Feuer steigt Groms Obergrenze je Sorte auf die des Helfers (1.0 forge.js day, Schmiedetalent g.smith), ohne die tödliche Prüfung. Wer hilft, kämpft, reist und trainiert nicht: alle Stellen
// fragen hilft (jetzt) oder hilfAm (Training, tagesgenau). z.smi.n9.helfer = [{p, ab (Tag), t (Tage am Feuer)}], am Mann smh (Tage) und smt [von, bis] nach dem Zurückholen. ?ws9b=0: keine Helfer.
// NG5: Was Grom in die Kammer legt, ist manchmal ein Modell aus dem Arsenal (arsenal.js, Quelle grom: gleiche Stufe und bis 3+, nie 4+ und höher). Gewürfelt aus Welt-Seed und Stück, sein eigener Zufall
// läuft unverändert weiter. Preis und Material wie bisher. GU9: auch 3 % seiner Gürtel bis Güte 3 (0+ bis 3+), Notausschalter ?gu9=0. Nicht im alten Laden (?ws9=0). Notausschalter ?ng5=0, ?ng=0.
// Kerne: nur Weltkern. Kosten: ein Vergleich je Spielstunde, Arbeit einmal je Spieltag, höchstens 100 Stücke in der Auslage. Notausschalter ?ws2=0, ?ws=0 (ruht, Stand bleibt).
(function(root){
'use strict';
function mod(g,f){return root[g]||(typeof module!=='undefined'&&module.exports?require('./'+f):null)}
function WAF(){var w=mod('AT3WAFFEN','waffen.js');return w&&!w.AUS?w:null}
function ARS(){if(!root.AT3ARSENAL&&typeof module!=='undefined'&&module.exports)return require('./arsenal.js');if(!root.AT3ARSENAL&&typeof root.importScripts==='function'){try{root.importScripts('arsenal.js'+(root.location&&root.location.search||''))}catch(e){}}return root.AT3ARSENAL||null}      // NG5
function BAU(){return mod('AT3BAU','bau.js')}
var AUS=!!(root.location&&/[?&](ws[02]?=0|park=1)\b/.test(root.location.search||''));
var AUS9=!!(root.location&&/[?&]ws9a?=0(?![0-9])/.test(root.location.search||''));
var AUS9B=!!(root.location&&/[?&]ws9b=0(?![0-9])/.test(root.location.search||''));
var AUSGU=!!(root.location&&/[?&]gu=0(?![0-9])/.test(root.location.search||''));      // GU4: keine neuen Gürtel
var AUS5=!!(root.location&&/[?&]ng5?=0(?![0-9])/.test(root.location.search||''));      // NG5: keine neuen Arsenal-Stücke
var STAND=1,TAG=12000,M31=2147483647,DAILY=10,SHELF=10,MAX_AUS=400,NAME='Grom Ironeye';
var MAT=['leather','medium','metal'];
var SORTEN=['dagger','short','gladius','long','axe','doubleaxe','club','mace','hammer','spear','trident','halberd','greatsword','javelin','throwaxe','net'].map(function(d){return 'weapon/'+d})
 .concat(['helm','chestplate','leftarm','rightarm','leftleg','rightleg','leftshoulder','rightshoulder'].map(function(d){return 'armor/'+d}),['buckler','smallshield','roundshield','scutum','tower'].map(function(d){return 'shield/'+d}),['armor/belt']);      // GU1: der Gürtel steht am Ende, sonst verschöbe sich Groms gewürfeltes Können
// GU4: Grom schmiedet Gürtel wie jede andere Rüstung (einer von neun Plätzen). Mit ?gu=0 keine, dann sind seine Stücke genau die von vor GU4
function schmiedet(k){return !AUSGU||k!=='armor/belt'}
// Alle Rezepte, Kennung wie 1.0 recipeId: Art/Sorte/Güte, bei Rüstung dazu das Material
var REZ=Object.create(null);SORTEN.forEach(function(k){var t=k.split('/');for(var q=0;q<7;q++)(t[0]==='armor'?MAT:['']).forEach(function(m){REZ[k+'/'+q+(m?'/'+m:'')]={kind:t[0],def:t[1],q:q,m:m,sorte:k}})});

function kopie(x){return JSON.parse(JSON.stringify(x))}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function Z(v,a,b){return typeof v==='number'&&isFinite(v)&&v>=a&&v<=b}
function tagVon(z){return Math.floor(z.tick/TAG)}
function sorte(s){return s.kind+'/'+s.def}
function rezId(s,q){return sorte(s)+'/'+q+(s.kind==='armor'?'/'+(s.material||'metal'):'')}

// ── Zufall: eigener Strom je Stück aus Welt-Seed, Tag und Nummer ──
function strom(z,tag,n){var h=0x811c9dc5;[(z.wg?z.wg.seed:z.seed)|0,tag|0,n|0,0x5d1ed].forEach(function(v){h=Math.imul(h^v,0x01000193);h=Math.imul(h^h>>>15,0x85ebca6b);h^=h>>>13});
 return function(){h=h+0x6D2B79F5|0;var t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 1.0 sample: fester Wurf je Stück
function wurf(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);h^=h>>>16;return(h>>>0)/4294967296}

// ── 1.0 quality: 21 Ergebnisse (−10 … +10 %), Gewicht 0,012 + Gauß um −9 + 18·Können/100, Breite 3. Je Können (halbe Punkte) eine Zeile ganzer Zahlen ──
function hochMinus(x){var y=x/64,s=1,t=1;for(var i=1;i<12;i++){t*=-y/i;s+=t}for(i=0;i<6;i++)s*=s;return s}      // e^−x nur mit Grundrechenarten
var ZEILE=[];
function zeile(k){if(ZEILE[k])return ZEILE[k];var L=[],S=0;for(var n=0;n<21;n++){var d=(100*(n-1)-9*k)/300,w=Math.round((.012+hochMinus(d*d/2))*1e9);L.push(w);S+=w}return ZEILE[k]={L:L,S:S}}
// Arbeitsqualität in ganzen Prozent, u = Wurf 0 bis unter 1
function guete(koennen,u){var T=zeile(Math.max(0,Math.min(200,Math.round(koennen*2)))),r=u*T.S;for(var n=0;n<21;n++){r-=T.L[n];if(r<=0)return n-10}return 10}

// ── Preise (1.0 offerPrice, repairCost, refineCost) ──
function grundpreis(s){return mod('AT3WAFFEN','waffen.js').preis(s)}
function preis(s){return Math.max(1,Math.round(grundpreis(s)*.9*(1+(s.forgeQuality||0))))}
function repPreis(s){return Math.max(0,Math.ceil((s.maxDurability-s.durability)*(.3+s.q*.6)*.25))}
function verfeinernPreis(s){return Math.round(30+grundpreis(s)*.04)}

// ── Arbeit ──
function neu(z){var m={name:NAME,koennen:{},rezepte:[],verfeinern:[],auslage:[],tag:-1,gemacht:0,nr:1,z:0},r=strom(z,-1,0);
 SORTEN.forEach(function(k){var n=0;for(var i=0;i<24;i++)if(r()<.58)n++;m.koennen[k]=[0,Math.round(20+80*n/24)]});      // 1.0 smithPotential
 for(var id in REZ)if(REZ[id].q===0)m.rezepte.push(id);return m}
function schmieden(z,m,gruppe,tag,n,ueben){var L=m.rezepte.filter(function(id){return(REZ[id].kind==='weapon')===(gruppe==='weapon')&&schmiedet(REZ[id].sorte)});if(!L.length)return false;
 var r=strom(z,tag,n),R=REZ[L[Math.floor(r()*L.length)]],K=m.koennen[R.sorte],h=100+R.q*10;
 var s={id:'f'+m.nr++,kind:R.kind,def:R.def,q:R.q,durability:h,maxDurability:h,up:{sharp:0,durable:0,balance:0,penetration:0},forgeQuality:guete(K[0],r())/100,src:'forge',maker:m.name,forgedDay:tag};if(R.m)s.material=R.m;
 m.auslage.push({stueck:s,preis:preis(s),bis:tag+SHELF});
 if(ueben){K[0]=Math.max(K[0],Math.min(K[1],K[0]<50?Math.min(50,K[0]+1):K[0]+.5));m.gemacht++}return true}      // 1.0 progress
function zehn(z,m,tag,ueben){for(var n=0;n<DAILY;n++)if(!schmieden(z,m,n%2?'armor':'weapon',tag,n,ueben))schmieden(z,m,n%2?'weapon':'armor',tag,n,ueben)}
// Tagesware: was zehn Tage lag, schmilzt er ein, dann zehn neue Stücke. Je Spieltag genau einmal.
function tag(z){var m=z.smi,d=tagVon(z);if(!m||m.tag===d)return false;m.auslage=m.auslage.filter(function(o){return o.bis>d});m.tag=d;zehn(z,m,d,true);m.z++;return true}
// Einmal je Spielstunde (kern.js). Beim ersten Mal liegt schon die Ware der neun Vortage da; sie übt ihn nicht (1.0 stockUp).
function schritt(z){if(AUS||!WAF()||!z.wk||!z.gla||!z.gla.platz)return;var frisch=!z.smi;if(frisch){var m=z.smi=neu(z),d=tagVon(z);for(var b=SHELF-1;b>=1;b--)zehn(z,m,d-b,false)}
 if(AUS9){tag(z);return}if(!z.smi.n9)uebernehmen(z,z.smi,frisch);tagSelbst(z,z.smi)}

// ── WS9a: Grom schmiedet selbst ──
var HELFER=3,LEHRE=10,JE_HELFER=5;      // WS9b, Vorschläge (Regel 11)
var STUECKE=2,ANTEIL=10,MATERIAL=75,RUECKLAGE=500,GESCHENK=10,MAX_FRISCH=100;      // Vorschläge (Regel 11). RUECKLAGE: WS10, vorher 200 wie einkauf.js; mit drei Helfern fiel die Kasse sonst in 60 Tagen bis auf 240 (tools/at3-waffen-messen.cjs)
var WARE={'iron-bars':10,charcoal:3,leather:5,planks:1,rope:4,linen:6,bronze:7,'silver-bars':18,'gold-bars':32};      // Preise aus daten/waren.json
var KLINGE=[['iron-bars',70],['charcoal',20],['leather',10]],HOLZ=[['iron-bars',60],['charcoal',25],['planks',15]],MISCH={shield:[['iron-bars',40],['leather',30],['planks',30]],
 leather:[['leather',70],['linen',30]],medium:[['leather',55],['iron-bars',45]],metal:[['iron-bars',75],['charcoal',25]],net:[['rope',80],['iron-bars',20]],spear:HOLZ,trident:HOLZ,halberd:HOLZ,javelin:HOLZ,club:HOLZ};      // Anteile am Wert
function LAGER(){var L=mod('AT3LAGER','lagerhaus.js');return L&&!L.AUS?L:null}      // liegt etwas im Lagerhaus, hat kern.js die Datei schon geladen
// Was ein Stück an Material braucht: {summe, teile: [[Ware, Menge]]}. Vom Hauptstoff (steht vorn) mindestens eins. Der Rest beim Runden geht in die Holzkohle, die letzten 0 bis 2 Gold sind Kleingeld.
function material(s){var M=Math.round(grundpreis(s)*MATERIAL/100),A=(s.kind==='armor'?MISCH[s.material||'metal']:s.kind==='shield'?MISCH.shield:MISCH[s.def]||KLINGE).slice(),S=0,rest=M,T=[],k=null;
 if(s.q>=3)A.push(['bronze',15],['silver-bars',15]);if(s.q>=5)A.push(['gold-bars',40]);A.forEach(function(a){S+=a[1]});
 A.forEach(function(a,i){var n=Math.min(Math.max(i?0:1,Math.floor(M*a[1]/S/WARE[a[0]])),Math.floor(rest/WARE[a[0]]));rest-=n*WARE[a[0]];if(a[0]==='charcoal')T.push(k=[a[0],n]);else if(n)T.push([a[0],n])});
 var c=Math.floor(rest/WARE.charcoal);if(c){if(!k)T.push(k=['charcoal',0]);k[1]+=c}return{summe:M,teile:T.filter(function(t){return t[1]>0})}}
// Mit dem Lagerhaus verrechnet: mat = [[Ware, Menge, davon aus dem Lagerhaus]], gold = was er dafür noch ausgeben muss
function rechnung(z,s){var m=material(s),L=z.lag&&LAGER(),g=m.summe;return{mat:m.teile.map(function(t){var x=L&&z.lag.w[t[0]],n=x?Math.min(t[1],L.frei?L.frei(z,t[0]):x[0]):0;g-=n*WARE[t[0]];return[t[0],t[1],n]}),gold:g}}
function neun(){return{feuer:1,fein:-1,kalt:3,frisch:[],helfer:[],lehre:null}}      // feuer 1 = an · fein = Tag der letzten Verfeinerung · kalt: heute nichts, weil 1 Feuer aus, 2 kein Gold, 3 erster Tag
function grenze(z,n){var g=Math.max(0,Math.floor(((z.bau?z.bau.gold:BAU().START_GOLD)-RUECKLAGE)*(ANTEIL+JE_HELFER*(n|0))/100));return (typeof AT3MASSNAHMEN!=='undefined'?AT3MASSNAHMEN.hebel(z,'grom.grenze',g):g)}      // n = Helfer
function maenner(z){var L=[];for(var p in z.gla.per){var g=z.gla.per[p]&&z.gla.per[p].g;if(g&&!g.dead)L.push(g)}return L}

// ── WS9b: Helfer ──
// Nur wer noch lebt und im Ludus ist, zählt: ein Verkauf oder Tod gibt den Platz sofort frei
function helfer(z){var N=z.smi&&z.smi.n9;if(AUS||AUS9||AUS9B||!N||!z.gla)return[];return N.helfer.filter(function(e){var r=z.gla.per[e.p];return !!r&&!!r.g&&!r.g.dead})}
function MAL(z){return z&&z.ml?mod('AT3MALER','maler.js'):null}      // ML1: Wer malt, ist genauso vergeben. hilft und hilfAm fragen ihn mit, hilftGrom meint nur den Amboss
function DIE(z){return z&&z.td?mod('AT3DIEBE','diebe.js'):null}      // TD1: Taschendiebe sind ebenso vergeben
function hilft(z,pid){var M=MAL(z),T=DIE(z);return !!M&&M.malt(z,pid)||!!T&&T.stiehlt(z,pid)||hilftGrom(z,pid)}
function hilftGrom(z,pid){var N=z.smi&&z.smi.n9;if(!N||!N.helfer.length)return false;pid=+pid;return helfer(z).some(function(e){return e.p===pid})}
// Stand er am Spieltag d am Amboss? (training.js rechnet den Vortag nach)
function hilfAm(z,pid,d){var M=MAL(z),T=DIE(z);if(M&&M.maltAm(z,pid,d)||T&&T.stiehltAm(z,pid,d))return true;if(AUS||AUS9||AUS9B||!z.gla)return false;pid=+pid;var r=z.gla.per[pid],t=r&&r.smt;return !!t&&d>=t[0]&&d<=t[1]||helfer(z).some(function(e){return e.p===pid&&e.ab<=d})}
function liegt(z,pid){var r=z.gla.per[pid],k=mod('AT3KH','krankenhaus.js');return !!r.ruht||!!k&&k.bettruhe(z,pid)>0}
function amFeuer(z){return helfer(z).filter(function(e){return !liegt(z,e.p)})}
// Warum kann er nicht helfen? '' = er kann. 11 und 14 = A_ARENA und A_FORT aus personen.js
function hindert(z,pid){var r=z.gla.per[pid],T=z.gla.ar&&z.gla.ar.termin,P=mod('AT3PERS','personen.js'),G=mod('AT3GLAD','gladiatoren.js'),c=z.per&&P?P.finde(z.per,pid):null;
 if(!r||!r.g||r.g.dead||r.zustand&&r.zustand.tot)return 'gone';if(hilftGrom(z,pid))return 'helping';if(liegt(z,pid))return 'hurt';if(T&&T.ids.indexOf(pid)>=0||c&&c.auf===11)return 'fight';
 return c&&c.auf===14||G&&G.unterwegs(z,pid)?'away':DIE(z)&&DIE(z).stiehlt(z,pid)?'stealing':hilft(z,pid)?'painting':''}
// Sorten, in denen seine Obergrenze über der von Grom liegt (1.0 g.smith)
function lehrt(m,g){var T=g.smith||{};return SORTEN.filter(function(k){return T[k]&&T[k].potential>m.koennen[k][1]})}
function helferBefehl(z,m,w){var N=m.n9,d=tagVon(z),e,r=z.gla.per[w.pid];if(AUS9||AUS9B)return 'gone';N.helfer=helfer(z);
 if(w.an){e=hindert(z,w.pid);if(e)return e;if(N.helfer.length>=HELFER)return 'crowded';N.helfer.push({p:w.pid,ab:d,t:G(r.smh,0,M31)?r.smh:0});z.gla.zaehler++;return ''}
 e=N.helfer.filter(function(x){return x.p===w.pid})[0];if(!e)return 'not_helping';N.helfer.splice(N.helfer.indexOf(e),1);r.smh=e.t;r.smt=[r.smt&&r.smt[1]>=e.ab?r.smt[0]:e.ab,d];z.gla.zaehler++;return ''}
// Einmal je Tag bei brennendem Feuer: wer seit gestern hilft, zählt. Mit dem zehnten Tag lernt Grom von ihm, genau einmal. Rückgabe: Zahl der Helfer heute
function helferTag(z,m,d){var n=0;amFeuer(z).forEach(function(e){if(e.ab>=d)return;n++;if(++e.t!==LEHRE)return;var g=z.gla.per[e.p].g,L=lehrt(m,g);L.forEach(function(k){m.koennen[k][1]=Math.min(100,g.smith[k].potential)});m.n9.lehre={pid:e.p,name:String(g.name||'').slice(0,80),tag:d,n:L.length}});return n}
// Befehle, die selbst nicht nachsehen (Arena, Überfall): ja = hier abgelehnt
function sperrt(z,art,w){if(art!=='arenaTermin'&&art!=='angriff'||!w.ids.some(function(id){return hilft(z,id)}))return false;var a=z.gla,x={tick:z.tick,ok:0,grund:'nobody'};
 if(art==='angriff'){x.ang=1;x.q=w.q}else x.arena=1;if(!a.meld)a.meld=[];a.meld.push(x);if(a.meld.length>8)a.meld.shift();a.zaehler++;return true}

function tragbar(L,s){return s.kind!=='armor'||!L.length||L.some(function(g){return WAF().passt(g,s)})}
// In die Kammer, genau einmal: eine belegte Kennung wird übersprungen, und eine volle Kammer gibt ein altes Stück her, nie das neue (waffen.js rein schützt Festgehaltenes)
function einraeumen(z,m,s){var W=WAF(),F=z.wk.fest,H=[];if(!s.id||W.stueck(z,s.id)){while(W.stueck(z,'f'+m.nr))m.nr++;s.id='f'+m.nr++}
 var A=AUS5?null:ARS(),nr=A?A.wuerfle(s,(z.wg?z.wg.seed:z.seed)|0,'grom'):'';if(nr)A.setze(s,nr);      // NG5
 function halt(id){if(!F[id]){F[id]=1;H.push(id)}}halt(s.id);m.n9.frisch.forEach(function(e){if(e.tag===tagVon(z)&&W.stueck(z,e.id))halt(e.id)});      // auch die anderen Stücke von heute
 var id=W.rein(z,s);H.forEach(function(x){delete F[x]});return id}
function merken(m,s,o){var e={id:s.id,tag:o.tag,kind:s.kind,def:s.def,q:s.q,f:s.forgeQuality,mat:o.mat||[],gold:o.gold||0};if(s.material)e.material=s.material;if(s.modell)e.modell=s.modell;if(o.g)e.g=1;m.n9.frisch.push(e)}
// Ein Stück: Sorte zufällig, Rüstung im Stoff eines zufälligen Mannes, beste bekannte Güte, die ins Tagesgeld passt. Rückgabe: Gold oder −1 (für nichts reicht es)
function selbst(z,m,d,n,geld){var r=strom(z,d,1000+n),da={},L=maenner(z),W=WAF(),erst=m.gemacht%2;m.rezepte.forEach(function(id){da[id]=1});
 for(var i=0;i<2;i++){var waffe=(erst+i)%2===0,K=SORTEN.filter(function(k){return(k.indexOf('weapon/')===0)===waffe&&schmiedet(k)});
  while(K.length){var k=K.splice(Math.floor(r()*K.length),1)[0],t=k.split('/'),stoff='';
   if(t[0]==='armor'){var g=L.length?L[Math.floor(r()*L.length)]:null,M=MAT.filter(function(x){return !g||W.passt(g,{kind:t[0],def:t[1],material:x})});stoff=M[Math.floor(r()*M.length)]}
   for(var q=6;q>=0;q--){if(!da[k+'/'+q+(stoff?'/'+stoff:'')])continue;var h=100+q*10,s={kind:t[0],def:t[1],q:q,durability:h,maxDurability:h,up:{sharp:0,durable:0,balance:0,penetration:0},forgeQuality:0,src:'forge',maker:m.name,forgedDay:d};if(stoff)s.material=stoff;
    var R=rechnung(z,s);if(R.gold>geld)continue;
    var C=m.koennen[k];s.forgeQuality=guete(C[0],r())/100;R.mat.forEach(function(x){if(x[2])LAGER().abgang(z,x[0],x[2])});if(R.gold){z.bau.gold-=R.gold;z.bau.zaehler++}
    einraeumen(z,m,s);merken(m,s,{tag:d,mat:R.mat,gold:R.gold});C[0]=Math.max(C[0],Math.min(C[1],C[0]<50?Math.min(50,C[0]+5):C[0]+2.5));m.gemacht++;return R.gold}}}
 return -1}
// Einmal je Spielstand: aus der Auslage (neues Spiel: aus dem Anfangsbestand) die zehn stärksten Stücke umsonst in die Kammer, höchstens eines je Sorte; der Rest wird eingeschmolzen. Geschmiedet wird ab morgen.
function uebernehmen(z,m,frisch){var W=WAF(),d=tagVon(z),da={},L=frisch?maenner(z):[];m.n9=neun();
 m.auslage.map(function(o){var s=o.stueck;return{s:s,w:W.wert(s)/W.wert({kind:s.kind,def:s.def,q:1,durability:1,maxDurability:1})}}).filter(function(e){return tragbar(L,e.s)}).sort(function(a,b){return b.w-a.w||(a.s.id<b.s.id?-1:1)})
  .forEach(function(e){var k=sorte(e.s);if(da[k]||m.n9.frisch.length>=GESCHENK)return;da[k]=1;einraeumen(z,m,e.s);merken(m,e.s,{tag:d,g:1})});
 m.auslage=[];m.tag=d;m.z++}
function tagSelbst(z,m){var d=tagVon(z),N=m.n9;if(m.auslage.length){m.auslage=[];m.z++}if(m.tag===d)return false;m.tag=d;m.z++;N.frisch=N.frisch.filter(function(e){return e.tag>d-SHELF});if(!AUS9B)N.helfer=helfer(z);
 if(!N.feuer){N.kalt=1;return true}if(!z.bau)z.bau=BAU().neu();
 var H=helferTag(z,m,d);for(var n=0,geld=grenze(z,H),g;n<STUECKE+H;n++){g=selbst(z,m,d,n,geld);if(g<0)break;geld-=g}N.kalt=n?0:2;return true}

// ── Rezepte aus Beute ──
function kennt(z,kind,def,q,material){return !!z.smi&&z.smi.rezepte.indexOf(rezId({kind:kind,def:def,material:material},q))>=0}
// Ein erbeutetes Stück ansehen: die nächste fehlende Güte bis zu seiner eigenen. Dazu wie in 1.0 selten das Verfeinerungsrezept der Sorte. Rückgabe: neue Rezepte.
function lerne(z,s){var m=z.smi,neuR=[];if(s&&s.modell&&s.q===6)return neuR;      // NG6: aus Einmaligem lernt er nichts
 if(AUS||!m||!s||SORTEN.indexOf(sorte(s))<0||!G(s.q,0,6))return neuR;
 for(var q=0;q<=s.q;q++){var id=rezId(s,q);if(!REZ[id])break;if(m.rezepte.indexOf(id)<0){m.rezepte.push(id);neuR.push(id);break}}
 var k=sorte(s);if(s.def!=='net'&&m.verfeinern.indexOf(k)<0&&(s.refinement||wurf(s.id+'refine')<.1)&&wurf(s.id+'refinement')<.3)m.verfeinern.push(k);
 m.z++;return neuR}

// ── Befehle ──
function okId(w){return !!w&&typeof w.id==='string'&&w.id.length>0&&w.id.length<=60}
var ARTEN={schmiedKauf:okId,schmiedNein:okId,schmiedRep:okId,schmiedVerfeinern:okId,schmiedFeuer:function(w){return !!w&&(w.an===0||w.an===1)},
 schmiedHelfer:function(w){return !!w&&G(w.pid,1,M31)&&(w.an===0||w.an===1)}};      // WS9b
// Trägt es jemand, muss er da sein. waffen.js gib sagt das: bekommt einer, was er schon trägt, ändert sich nichts, nur die Sperre (unterwegs, kurz vor dem Kampf) wird geprüft.
function traeger(z,id){var T=z.wk.trag;for(var p in T)for(var k in T[p])if(T[p][k]===id)return +p;return 0}
// Änderung an einem Stück der Waffenkammer, gleich auch an der Abschrift am Mann
function aendern(z,s,pid,feld,wert){s[feld]=wert;var p=pid&&z.gla.per[pid];if(!p)return;mod('AT3RUEST','ausruestung.js').stuecke(p.g).forEach(function(i){if(i.id===s.id)i[feld]=kopie(wert)});p.gv=(p.gv|0)+1;z.gla.zaehler++}
var QNR=0;      // Quittung z.smi.q = {n, art, id, ok, grund, gold}, nicht im Spielstand
function ausfuehren(z,m,W,art,id,w){var i,o,s,pid,g;function zahle(k){if(z.bau.gold<k)return false;z.bau.gold-=k;z.bau.zaehler++;return true}
 if(art==='schmiedKauf'||art==='schmiedNein'){for(i=0;i<m.auslage.length&&m.auslage[i].stueck.id!==id;)i++;o=m.auslage[i];if(!o)return 'gone';
  if(art==='schmiedKauf'){if(z.wk.teile.length>=W.MAX)return 'full';if(!zahle(o.preis))return 'no_gold';W.rein(z,o.stueck)}
  m.auslage.splice(i,1);return ''}
 if(art==='schmiedFeuer'){if(AUS9)return 'gone';m.n9.feuer=w.an;return ''}
 if(art==='schmiedHelfer')return helferBefehl(z,m,w);
 s=W.stueck(z,id);if(!s)return 'gone';pid=traeger(z,id);g=pid?W.gib(z,pid,id):'';if(g==='away'||g==='nobody')return 'away';
 if(art==='schmiedRep'){if(!(s.durability<s.maxDurability))return 'intact';if(AUS9&&!zahle(repPreis(s)))return 'no_gold';aendern(z,s,pid,'durability',s.maxDurability);return ''}
 if(s.src!=='forge')return 'not_forged';if(s.refinement)return 'refined';if(m.verfeinern.indexOf(sorte(s))<0)return 'no_recipe';if(AUS9){if(!zahle(verfeinernPreis(s)))return 'no_gold'}else{if(m.n9.fein===tagVon(z))return 'one_a_day';m.n9.fein=tagVon(z)}
 aendern(z,s,pid,'refinement',{recipe:sorte(s),bonus:.1,day:tagVon(z)});return ''}
function befehl(z,art,w){var m=z.smi,W=WAF();if(AUS||!W||!m||!z.wk||!z.gla)return;if(!z.bau)z.bau=BAU().neu();if(!AUS9&&!m.n9)uebernehmen(z,m);var vor=z.bau.gold,e=ausfuehren(z,m,W,art,w.id,w);
 m.q={n:++QNR,art:art,id:w.id||(w.pid?String(w.pid):''),ok:e?0:1,grund:e,gold:vor-z.bau.gold};m.z++}

// ── An das Spiel: kurze Meldung bei Änderung, der ganze Laden nur auf Nachfrage ──
function meld(z){var m=z.smi;if(AUS||!WAF()||!m)return null;var r={z:m.z,name:m.name,tag:m.tag,n:m.auslage.length,gemacht:m.gemacht,rezepte:m.rezepte.length,q:m.q||null};if(!AUS9){r.ws9=1;if(!AUS9B)r.ws9b=1}return r}
function daten(z){var r=meld(z),m=z.smi;if(!r)return null;r.koennen=m.koennen;r.rezepte=m.rezepte;r.verfeinern=m.verfeinern;r.auslage=m.auslage;r.gold=z.bau?z.bau.gold:BAU().START_GOLD;if(!AUS9)ansicht9(z,m.n9||neun(),r);return kopie(r)}
// WS9a: Schalter, Tagesgeld, die frischen Stücke (wo: kammer, mann, stand, fort) und je Sorte das stärkste getragene Stück
function ansicht9(z,N,r){var W=WAF(),T={},ST={},best={},p,k;function wer(pid){var x=W.person(z,pid);return x&&x.g&&x.g.name||''}
 function kurz(s){return{q:s.q,f:s.forgeQuality||0,zustand:Math.round(W.zustand(s)*100),sharp:s.up&&s.up.sharp||0,fein:s.refinement?1:0}}
 for(p in z.wk.trag)for(k in z.wk.trag[p]){var s=W.stueck(z,z.wk.trag[p][k]);if(!s)continue;T[s.id]=+p;var w=W.wert(s),b=best[s.def];if(!b||w>b.w)best[s.def]=Object.assign(kurz(s),{w:w,id:s.id,wer:wer(p)})}
 (z.wv&&z.wv.teile||[]).forEach(function(o){ST[o.s.id]=1});
 r.feuer=N.feuer;r.kalt=N.kalt;r.grenze=grenze(z,amFeuer(z).length);if(!AUS9B)ansichtHelfer(z,N,r);r.feinFrei=N.fein===tagVon(z)?0:1;r.best=best;
 r.frisch=N.frisch.map(function(e){var s=W.stueck(z,e.id),o=Object.assign({},e,s?kurz(s):{});o.wo=s?T[e.id]?'mann':'kammer':ST[e.id]?'stand':'fort';if(T[e.id])o.wer=wer(T[e.id]);if(s&&s.modell){o.modell=s.modell;o.ng=W.schild(s);var KM=root.AT3KAMMER,ro=s.rolls||{};if(KM&&o.ng){o.pw=KM.power(s);o.wf=ro[s.kind==='weapon'?'damage':'protection']||1}}else if(!s&&e.modell)o.ng=W.schild(e);return o})}      // ng (NG8): Name, Stufe, Satz

// WS9b: Helfer, was sie morgen bringen, und alle Männer mit Grund, warum einer nicht kann. kann = Sorten, in denen er Grom etwas zeigen könnte (null: noch nicht untersucht oder schon gelehrt)
function ansichtHelfer(z,N,r){var m=z.smi,A=mod('AT3ASSESS','assessment.js'),H=helfer(z),n=amFeuer(z).length,p;r.helferMax=HELFER;r.lehrzeit=LEHRE;r.stuecke=STUECKE+n;r.anteil=ANTEIL+JE_HELFER*n;r.lehre=N.lehre;r.leute=[];
 function einer(pid,t){var e=z.gla.per[pid],neuer=A&&A.bekannt&&!A.bekannt(pid,'smith',z);return{pid:+pid,name:e.g.name||'',hp:e.hp==null?100:e.hp,tage:t,kann:neuer||t>=LEHRE?null:lehrt(m,e.g).length}}
 r.helfer=H.map(function(e){var x=einer(e.p,e.t);x.neu=e.ab>=tagVon(z)?1:0;x.liegt=liegt(z,e.p)?1:0;return x});
 for(p in z.gla.per){var g=hindert(z,+p);if(g==='gone'||g==='helping')continue;var x=einer(p,z.gla.per[p].smh|0);x.grund=g;r.leute.push(x)}
 r.leute.sort(function(a,b){return(a.grund?1:0)-(b.grund?1:0)||(b.kann|0)-(a.kann|0)||a.pid-b.pid})}

// ── Fingerabdruck und Spielstand ──
function abdruck(m,f){function t(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}f(-5502);f(m.tag);f(m.nr);f(m.gemacht);SORTEN.forEach(function(k){f(m.koennen[k][0]*2);f(m.koennen[k][1]*2)});
 f(m.rezepte.length);m.rezepte.forEach(t);f(m.verfeinern.length);m.verfeinern.forEach(t);f(m.auslage.length);m.auslage.forEach(function(o){t(o.stueck.id+sorte(o.stueck));f(o.stueck.q);f(Math.round(o.stueck.forgeQuality*100));f(o.preis);f(o.bis)});
 var N=m.n9;if(N){f(-5503);f(N.feuer);f(N.fein);f(N.kalt);f(N.frisch.length);N.frisch.forEach(function(e){t(e.id+sorte(e));f(e.tag);f(e.q);f(e.gold);if(e.modell)t(e.modell)});if(N.helfer.length){f(-5504);N.helfer.forEach(function(e){f(e.p);f(e.ab);f(e.t)})}}}
function stand(m){return kopie({n9:m.n9,format:STAND,name:m.name,koennen:m.koennen,rezepte:m.rezepte,verfeinern:m.verfeinern,auslage:m.auslage,tag:m.tag,gemacht:m.gemacht,nr:m.nr})}
// Kaputte Einträge fallen einzeln weg, das Spiel lädt immer; ein unlesbarer Abschnitt beginnt neu
function okS(s){return !!s&&typeof s==='object'&&okId(s)&&SORTEN.indexOf(sorte(s))>=0&&G(s.q,0,6)&&Z(s.forgeQuality,-.1,.1)&&Z(s.maxDurability,1,1000)&&Z(s.durability,0,s.maxDurability)&&!!s.up&&(s.kind!=='armor'||MAT.indexOf(s.material)>=0)}
function okFrisch(e){return !!e&&typeof e==='object'&&okId(e)&&SORTEN.indexOf(sorte(e))>=0&&G(e.q,0,6)&&G(e.tag,-M31,M31)&&Z(e.f,-.1,.1)&&G(e.gold,0,M31)&&(e.modell==null||typeof e.modell==='string'&&/^n[wsrb]\d{3}$/.test(e.modell))&&(e.kind!=='armor'||MAT.indexOf(e.material)>=0)&&Array.isArray(e.mat)&&e.mat.length<=12&&
 e.mat.every(function(x){return Array.isArray(x)&&Object.prototype.hasOwnProperty.call(WARE,x[0])&&G(x[1],0,M31)&&G(x[2],0,x[1])})}
function neunAus(d){var N=neun();if(!d||typeof d!=='object')return N;if(d.feuer===0)N.feuer=0;if(G(d.fein,-1,M31))N.fein=d.fein;if(G(d.kalt,0,3))N.kalt=d.kalt;if(Array.isArray(d.frisch))d.frisch.slice(-MAX_FRISCH).forEach(function(e){if(okFrisch(e))N.frisch.push(kopie(e))});
 if(Array.isArray(d.helfer))d.helfer.forEach(function(e){if(e&&G(e.p,1,M31)&&G(e.ab,-M31,M31)&&G(e.t,0,M31)&&N.helfer.length<HELFER&&!N.helfer.some(function(x){return x.p===e.p}))N.helfer.push({p:e.p,ab:e.ab,t:e.t})});
 var L=d.lehre;if(L&&G(L.pid,1,M31)&&typeof L.name==='string'&&G(L.tag,0,M31)&&G(L.n,0,99))N.lehre={pid:L.pid,name:L.name.slice(0,80),tag:L.tag,n:L.n};return N}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.auslage)||d.auslage.length>MAX_AUS||!Array.isArray(d.rezepte)||!G(d.tag,-1,M31)||!G(d.nr,1,M31))return null;
 var m={name:NAME,koennen:{},rezepte:[],verfeinern:[],auslage:[],tag:d.tag,gemacht:G(d.gemacht,0,M31)?d.gemacht:0,nr:d.nr,z:0},da=Object.create(null);
 SORTEN.forEach(function(k){var v=d.koennen&&d.koennen[k];m.koennen[k]=Array.isArray(v)&&Z(v[0],0,100)&&Z(v[1],0,100)?[v[0],v[1]]:[0,66]});      // 66 = Mittel der Obergrenze
 d.rezepte.forEach(function(id){if(typeof id==='string'&&REZ[id]&&m.rezepte.indexOf(id)<0)m.rezepte.push(id)});
 MAT.forEach(function(x){var id='armor/belt/0/'+x;if(m.rezepte.indexOf(id)<0)m.rezepte.push(id)});      // GU1: Anfangsrezept für Spielstände von vorher
 (Array.isArray(d.verfeinern)?d.verfeinern:[]).forEach(function(k){if(SORTEN.indexOf(k)>=0&&m.verfeinern.indexOf(k)<0)m.verfeinern.push(k)});
 d.auslage.forEach(function(o){if(o&&okS(o.stueck)&&G(o.preis,1,M31)&&G(o.bis,-M31,M31)&&!da[o.stueck.id]){da[o.stueck.id]=1;m.auslage.push({stueck:kopie(o.stueck),preis:o.preis,bis:o.bis})}});if(d.n9!==undefined)m.n9=neunAus(d.n9);return m}

var S={NAME:NAME,DAILY:DAILY,SHELF:SHELF,SORTEN:SORTEN,ARTEN:ARTEN,guete:guete,preis:preis,repPreis:repPreis,verfeinernPreis:verfeinernPreis,tag:tag,schritt:schritt,kennt:kennt,lerne:lerne,befehl:befehl,meld:meld,daten:daten,
 STUECKE:STUECKE,WARE:WARE,RUECKLAGE:RUECKLAGE,material:material,abdruck:abdruck,stand:stand,ausStand:ausStand,get AUS(){return AUS},aus:function(v){AUS=!!v},get AUS9(){return AUS9},aus9:function(v){AUS9=!!v},aus9b:function(v){AUS9B=!!v},HELFER:HELFER,LEHRE:LEHRE,hilft:hilft,hilftGrom:hilftGrom,hindert:hindert,hilfAm:hilfAm,sperrt:sperrt};
if(typeof module!=='undefined'&&module.exports)module.exports=S;else root.AT3SCHMIED=S;
})(typeof self!=='undefined'?self:this);
