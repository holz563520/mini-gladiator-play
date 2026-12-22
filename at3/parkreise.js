// WAS DIE DATEI TUT: Gladiatoren reisen zwischen den eigenen Arena-Parks (AT3 Schritt N18c2a, AT3_NEUAUSRICHTUNG.md 3.1 „Gladiatoren reisen echt über die Straßen“).
// Befehl parkReise {von, nach, ids}: bis zu MAXT eigene Gladiatoren verlassen ihren Park als ein Zug. Aus dem ersten Park (Park 0, dort wohnen und arbeiten die Gladiatoren
// als Personen, personen.js) gehen sie mit ihrer Person fort: Person raus (getragene Ware wird abgelegt wie beim Tod), Datensatz aus z.gla.per in den Zug (Daten aus 1.0,
// Herkunft, Gesundheit, Ausrüstung im 1.0-Feld g.enemyGear reist mit; der Eintrag der Waffenkammer z.gla.rue.per wird gelöscht, damit nichts doppelt eingelagert wird),
// dazu die Fähigkeiten der Person (Felder KEEP). Unterwegs fehlen sie überall: keine Arbeit, keine Arena, kein Angriff, kein Fang.
// Reise: erste Meile vom Park zum nächsten Ort (Luftlinie × UMWEG zu Fuß wie angriffzug.js), echte Reise zu Fuß durch das Ortsnetz (reisen.js anlegen, Art 0, ohne
// Merkmal, wie die Einkaufskarawane über Platz, Kennung, Epoche verfolgt; sie erscheint im „Traffic“, verkehr.js info fragt hier nach), letzte Meile vom Zielort zum Park.
// Ohne Reisen, Netz oder Knoten (oder beide Parks am selben Ort) gilt die geschätzte Zeit wie in angriffzug.js. Ankunft: in Park 0 wieder Personen am Marktstand
// (gleiche Kennung, Fähigkeiten zurück), sonst wohnen sie im Zielpark (z.prk.gr.bei[Park]) und können von dort weiterreisen oder heimkehren. Kämpfen im Zielpark: N18c2b.
// Spielstand z.prk.gr (parks.js stand/ausStand), Fingerabdruck. Kerne: nur Weltkern (Regel 13). Kosten: je Sekunde ein Blick auf höchstens MAXZ Züge, Knotensuche
// einmal je Park (gemerkt, nicht im Spielstand); nichts hängt von der Zahl der Parks oder der Weltgröße ab (Regel 14). Zahlen sind Vorschläge (Regel 11): MAXZ, MAXT, UMWEG.
// Notausschalter ?n18c2=0 (Befehl tut nichts, kein Knopf). Wiederverwendet: Reise und Verkehr aus N13 (reisen.js, verkehr.js), Reisezeit aus angriffzug.js (N10b2),
// Knotensuche wie einkauf.js (N12b2b), Ortsliste aus gladiatoren.js orteUm, Person anlegen und entfernen aus personen.js (dazu, weg).
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var STAND=1, TAG=12000, WX=614400, MAX=8, MAXZ=8, MAXT=8, MAX_BEI=4096, UMWEG=13, TEMPO=20, MIN_T=200, M31=2147483647;
var A_ARENA=11, A_FORT=14;
var KEEP=['darf','f0','f1','f2','f3','f4','f5','f6','e0','e1','e2','e3','e4','e5','e6','n0','n1','n2','n3','n4','n5','n6'];      // Fähigkeiten und Erfahrung der Person
var AUS=!!(root.location&&/[?&](n18c2|n18a)=0/.test(root.location.search||''));
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function PERS(){return lade('AT3PERS','personen.js')}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function TU(){return lade('AT3PARKTURNIER','parkturnier.js')}      // N18c4
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}      // nur, wenn die Reisen schon laufen
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function meile(d){return Math.max(1,Math.ceil(d*UMWEG/TEMPO))}

// ── Zustand ──
function neu(){return{nr:1,zug:[],bei:{},meld:''}}
function gr(z){var P=z.prk;return P.gr||(P.gr=neu())}
function park(z,i){var P=z.prk;return P&&P.n[i]||null}
function imZug(R,id){for(var k=0;k<R.zug.length;k++)if(R.zug[k].L.some(function(e){return e.id===id}))return true;return false}
// Darf dieser Gladiator aus Park 0 fort? Lebt, nicht schwer verletzt, nicht zur Arena gerufen, auf keinem Angriff, keinem Fang, nicht im Termin
function frei0(z,id){var a=z.gla,P=PERS(),r=a&&a.per[id],c=z.per&&P.finde(z.per,id);if(SMH(z,id)||!r||!c||!r.g||r.g.dead||(r.zustand&&r.zustand.tot)||r.ruht)return false;
 if(c.auf===A_ARENA||c.auf===A_FORT)return false;var T=a.ar&&a.ar.termin;if(T&&T.ids.indexOf(id)>=0)return false;
 var A=a.ang;if(A&&A.zug.some(function(t){return t.ids.indexOf(id)>=0}))return false;
 if(a.fa&&root.AT3FREMDARENA&&root.AT3FREMDARENA.weg(z,id))return false;      // N18c5a: unterwegs zur fremden Arena
 if(z.prk&&z.prk.tu&&TU()&&TU().weg(z,id))return false;      // N18c4: im Turnier oder auf Gastspiel
 return true}
function melden(z,m){gr(z).meld=m}

// ── Knoten des Ortsnetzes nächst einem Park (einmal je Park gesucht, gemerkt; nicht im Spielstand) ──
var KN={};
function knoten(z,i){var p=park(z,i),A=z.wg&&z.wg.ans;if(!p||!A||!A.kopf||!A.orte)return null;var key=(z.wg.seed>>>0)+':'+(z.wg.gen|0)+':'+i+':'+p.x+':'+p.y;if(KN[key])return KN[key];
 var O=GLA()&&GLA().orteUm?GLA().orteUm(z,p.x,p.y,6,1):[];if(!O.length)return null;var o=O[0],n=A.kopf[0],k=-1;for(var j=0;j<n;j++)if((A.orte[j]&0xFFFFFF)===o[0]){k=j;break}
 if(k<0)return null;return KN[key]={k:k,x:o[2],y:o[3],name:o[4]}}

// ── Befehl ──
var ARTEN={parkReise:function(w){return!!w&&typeof w==='object'&&G(w.von,0,MAX-1)&&G(w.nach,0,MAX-1)&&w.von!==w.nach&&Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=MAXT&&
 w.ids.every(function(i){return G(i,1,M31)})&&w.ids.every(function(i,k){return w.ids.indexOf(i)===k})}};
function befehl(z,art,w){if(AUS||art!=='parkReise'||!z.prk)return;var P=z.prk,R=gr(z);if(w.von>=P.n.length||w.nach>=P.n.length)return melden(z,'invalid');
 if(R.zug.length>=MAXZ)return melden(z,'busy');
 var L=[],i,id;
 if(w.von===0){if(!z.gla||!z.per)return melden(z,'nobody');for(i=0;i<w.ids.length;i++)if(!frei0(z,w.ids[i]))return melden(z,'nobody')}
 else{var B=R.bei[w.von]||[];for(i=0;i<w.ids.length;i++){id=w.ids[i];if(!B.some(function(e){return e.id===id}))return melden(z,'nobody')}}
 // fort: aus Park 0 als Person und Datensatz, sonst aus der Liste des Parks
 if(w.von===0){var Pe=PERS(),a=z.gla;for(i=0;i<w.ids.length;i++){id=w.ids[i];var c=Pe.finde(z.per,id),k={};KEEP.forEach(function(f){k[f]=c[f]|0});
   Pe.weg(z,id);var r=a.per[id];delete a.per[id];if(a.rue&&a.rue.per)delete a.rue.per[id];L.push({id:id,r:r,k:k})}a.zaehler++}
 else{var B2=R.bei[w.von];w.ids.forEach(function(id){for(var j=0;j<B2.length;j++)if(B2[j].id===id){L.push(B2.splice(j,1)[0]);break}});if(!B2.length)delete R.bei[w.von]}
 var t=plan(z,w.von,w.nach);t.nr=R.nr++;t.von=w.von;t.nach=w.nach;t.L=L;t.ab=z.tick;R.zug.push(t);melden(z,'sent')}
// Weg und Zeit: erste Meile, Reise im Ortsnetz (oder geschätzt), letzte Meile
function plan(z,von,nach){var p=park(z,von),q=park(z,nach),a=knoten(z,von),b=knoten(z,nach),S=RS(),t={ri:-1,rk:0,ep:0,m2:0,an:0};
 var schaetz=z.tick+Math.max(MIN_T,meile(weit(p.x,p.y,q.x,q.y)));
 if(a&&b&&a.k!==b.k&&S&&z.rei&&S.netzWeltkern(z)){var m1=meile(weit(p.x,p.y,a.x,a.y));t.m2=meile(weit(b.x,b.y,q.x,q.y));
  var ri=S.anlegen(z,a.k,b.k,0,z.tick+m1,0,false,0);if(ri>=0){t.ri=ri;t.rk=z.rei.kenn[ri];t.ep=z.rei.ep;t.an=Math.max(schaetz,z.tick+m1+t.m2+1);return t}}
 t.an=schaetz;return t}
function lebt(z,t){var g=z.rei;return t.ri>=0&&!!g&&g.ep===t.ep&&t.ri<g.hoch&&g.kenn[t.ri]===t.rk&&((g.info[t.ri]>>2)&3)!==0&&!(g.info[t.ri]&0xF0)}
// Je Sekunde: Ankunft aus der Reise (sobald sie ihre Route hat) plus letzte Meile; ist die Reise vorbei oder ausgefallen, gilt die zuletzt bekannte Ankunft
function folgen(z,t){if(t.ri<0)return;if(lebt(z,t)){var g=z.rei;if(((g.info[t.ri]>>2)&3)>=2)t.an=g.an[t.ri]+t.m2;return}t.ri=-1;t.rk=0;t.ep=0}
function schritt(z){var R=z.prk&&z.prk.gr;if(AUS||!R||!R.zug.length||z.tick%20)return;
 for(var i=0;i<R.zug.length;i++){var t=R.zug[i];folgen(z,t);if(t.ri<0&&z.tick>=t.an){R.zug.splice(i,1);i--;ankommen(z,t)}}}
function ankommen(z,t){var R=gr(z);
 if(t.nach===0){var Pe=PERS(),a=z.gla,rest=[];if(!a||!z.per){a=null;rest=t.L}var x=a?(a.platz?a.mx:a.sx):0,y=a?(a.platz?a.my:a.sy):0;
  if(a)t.L.forEach(function(e){if(z.per.p.length>=Pe.MAX_P){rest.push(e);return}var nid=Pe.dazu(z,x,y),c=Pe.finde(z.per,nid);c.id=e.id;KEEP.forEach(function(f){if(e.k&&e.k[f]!=null)c[f]=e.k[f]});
   a.per[e.id]=e.r});
  if(a)a.zaehler++;if(rest.length)(R.bei[t.von]||(R.bei[t.von]=[])).push.apply(R.bei[t.von],rest)}      // kein Platz mehr (MAX_P): zurück in den Herkunftspark
 else{var B=R.bei[t.nach]||(R.bei[t.nach]=[]);t.L.forEach(function(e){if(B.length<MAX_BEI)B.push(e)})}
 R.letzt={von:t.von,nach:t.nach,n:t.L.length,tick:z.tick};melden(z,'arrived')}

// ── Frage (parks.js kurz): Züge und Bewohner, nur Namen und Gesundheit ──
function kurzE(e){var g=e.r&&e.r.g||{},s=g.stats||{},w=0;for(var k in s)if(typeof s[k]==='number'&&isFinite(s[k]))w+=s[k];      // N18c4: Summe der Werte, damit die Oberfläche den Stärksten vorauswählt
 return{id:e.id,name:String(g.name||'?').slice(0,60),hp:e.r&&e.r.hp!=null?e.r.hp:100,ruht:e.r&&e.r.ruht|0,werte:{sum:Math.round(w)}}}
// KH2: Ungeprüfte zählen bei der Vorauswahl nicht, sonst verriete der Vorschlag den Stärksten
function kurz(z){var R=z.prk&&z.prk.gr,ASx=root.AT3ASSESS,kE=function(e){var x=kurzE(e);if(ASx&&ASx.unbekannt(z,e.id))x.werte={sum:0};return x};if(AUS)return{aus:true};var r={maxt:MAXT,maxz:MAXZ,zug:[],bei:{},meld:R?R.meld:'',letzt:R&&R.letzt||null,frei:[]};
 if(z.gla&&z.per){var P=PERS();for(var i=0;i<z.per.p.length;i++){var id=z.per.p[i].id;if(frei0(z,id))r.frei.push(id)}}
 if(!R)return r;R.zug.forEach(function(t){r.zug.push({nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,L:t.L.map(kE)})});
 for(var k in R.bei)r.bei[k]=R.bei[k].map(kE);return r}
// Bewohner eines Parks (für N18c2b/N18c4), Datensätze wie z.gla.per
function bei(z,i){var R=z.prk&&z.prk.gr;return R&&R.bei[i]?R.bei[i]:[]}
function pName(p){return !p?'':p.name||(p.id===0?'your first arena':'the arena of '+(p.ort||'nowhere'))}      // wie parks-ui.js parkName
// verkehr.js info: ist Platz i mit Kennung kenn ein Gladiatorenzug? Dann Auskunft
function verkehr(z,i,kenn){var R=z.prk&&z.prk.gr;if(AUS||!z.prk)return null;if(!R)return z.prk.tu&&TU()?TU().verkehr(z,i,kenn):null;      // N18c4
 for(var k=0;k<R.zug.length;k++){var t=R.zug[k];if(t.ri===i&&t.rk===kenn&&lebt(z,t)){
  var a=park(z,t.von),b=park(z,t.nach);return{von:t.von,nach:t.nach,vonName:pName(a),nachName:pName(b),ankunft:t.an,namen:t.L.map(function(e){return kurzE(e).name})}}}return z.prk.tu&&TU()?TU().verkehr(z,i,kenn):null}      // N18c4: Turnier- und Gastspielreisen

// ── Fingerabdruck und Spielstand ──
function abdruck(R,f){if(!R)return;f(-1832);f(R.nr);f(R.zug.length);R.zug.forEach(function(t){f(t.nr);f(t.von);f(t.nach);f(t.ab);f(t.an);f(t.ri);f(t.m2);f(t.L.length);t.L.forEach(function(e){f(e.id);f(e.r&&e.r.gv|0)})});
 Object.keys(R.bei).sort().forEach(function(k){f(+k);f(R.bei[k].length);R.bei[k].forEach(function(e){f(e.id)})})}
function eS(e){var k=KEEP.map(function(f){return e.k?e.k[f]|0:0});return{id:e.id,r:e.r,k:k}}
function stand(R){if(!R)return undefined;var b={};for(var k in R.bei)b[k]=R.bei[k].map(eS);
 return{format:STAND,nr:R.nr,zug:R.zug.map(function(t){return{nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,rk:t.rk,ep:t.ep,m2:t.m2,L:t.L.map(eS)}}),bei:b,letzt:R.letzt||null}}
function eA(d){if(!d||!G(d.id,1,M31)||!d.r||typeof d.r!=='object'||!GLA()||!GLA().istG(d.r.g)||!Array.isArray(d.k)||d.k.length!==KEEP.length||!d.k.every(function(v){return G(v,-M31,M31)}))return null;
 var k={};KEEP.forEach(function(f,j){k[f]=d.k[j]});return{id:d.id,r:d.r,k:k}}
// undefined = fehlt (älterer Stand), null = kaputt
function ausStand(d,n){if(d==null)return undefined;if(!d||d.format!==STAND||!G(d.nr,1,M31)||!Array.isArray(d.zug)||d.zug.length>MAXZ||!d.bei||typeof d.bei!=='object')return null;
 var R={nr:d.nr,zug:[],bei:{},meld:'',letzt:d.letzt&&typeof d.letzt==='object'?{von:d.letzt.von|0,nach:d.letzt.nach|0,n:d.letzt.n|0,tick:d.letzt.tick|0}:null},i,j;
 for(i=0;i<d.zug.length;i++){var t=d.zug[i];if(!t||!G(t.nr,0,M31)||!G(t.von,0,n-1)||!G(t.nach,0,n-1)||!G(t.ab,0,M31)||!G(t.an,0,M31)||!G(t.ri,-1,M31)||!G(t.rk,-M31,M31)||!G(t.ep,0,M31)||!G(t.m2,0,M31)||!Array.isArray(t.L)||!t.L.length||t.L.length>MAXT)return null;
  var L=[];for(j=0;j<t.L.length;j++){var e=eA(t.L[j]);if(!e)return null;L.push(e)}R.zug.push({nr:t.nr,von:t.von,nach:t.nach,ab:t.ab,an:t.an,ri:t.ri,rk:t.rk,ep:t.ep,m2:t.m2,L:L})}
 for(var k in d.bei){if(!G(+k,1,n-1)||!Array.isArray(d.bei[k])||d.bei[k].length>MAX_BEI)return null;var B=[];for(j=0;j<d.bei[k].length;j++){var e2=eA(d.bei[k][j]);if(!e2)return null;B.push(e2)}if(B.length)R.bei[k]=B}
 return R}

var PR={STAND:STAND,MAXZ:MAXZ,MAXT:MAXT,UMWEG:UMWEG,KEEP:KEEP,ARTEN:ARTEN,befehl:befehl,schritt:schritt,kurz:kurz,bei:bei,verkehr:verkehr,abdruck:abdruck,stand:stand,ausStand:ausStand,frei0:frei0,meile:meile,
 knoten:knoten,lebt:lebt,plan:plan,      // N18c4: plan für Turnier und Gastspiel (parkturnier.js)
      // N18c3: auch für die Frachtzüge (parkfracht.js)
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=PR;else root.AT3PARKREISE=PR;
})(typeof self!=='undefined'?self:this);
