// WAS DIE DATEI TUT: Der Hahnenhof im Weltkern (AT3 Schritt HU2, HUEHNER_FAHRPLAN.md): Tagesangebot der Hühnerfrau, Kauf, Verkauf, Schlachten, Heilen über Nacht, Kampf buchen, Gefallene.
// Nur Rechnung, alles wie 1.0 (huehnerschule.js, hs-career.js, hundefang.js roosterValue); Fenster kommen mit HU6 bis HU9. Hähne würfeln und zusammenfalten macht rassen.js (AT3HAHN, HU0).
// Angebot: fest aus Welt-Seed und Spieltag, nichts gespeichert außer „weg“. Preis 8 Gold, am Tag des ersten Kaufs 1 Gold, Mitleidspreis ohne kampffähigen Hahn und ohne Gold.
// Spielstand z.gla.hu, erst mit dem ersten Kauf: {n Änderungen, t0 Tag des ersten Kaufs, tag bis wann alle geheilt sind, v [Tag, Bits der verkauften Käfige], r [{id, s schlanker Hahn,
// b geheilt bis Tag, t gekauft am, p Preis}], tot [Gefallene], buch [Kampfnummern]}. Ohne ihn ist nichts anders, keine Hahnendatei wird geladen. Kaputtes fällt einzeln weg, das Spiel lädt immer.
// Befehle: huKauf {q, i, tag?} · huVerkauf {q, id} · huSchlacht {q, id} · huErgebnis {q, k, sieg, preis, tag?, haehne:[{id, hahn (schlank, nach dem Kampf), kills}]}.
//   tag = Spieltag, den der Spieler vor sich hatte: Beim Kauf Absage „gone“, wenn die Hühnerfrau schon neue Hähne hat; beim Kampf heilen die Nächte seither nach.
//   Kämpfe, Siege und Getötete zählt nur der Hof (alter Stand + dieser Kampf), egal was im Hahn steht: 1.0 zählt im Kampf mit, hier darf nichts doppelt zählen.
// Gründe: off · gold · sold · full · gone (Hahn oder Angebot nicht mehr da) · fight (Kampf k ist schon gebucht) · invalid.
// HU6c: j = [[Tag, 'k' gekauft | 'v' verkauft, Name, Gold]], nur die letzten drei Tage, für den Tagesbericht (fuerBericht); fehlt in alten Ständen.
// Kosten: ein Vergleich je Tick; nach Mitternacht ein Hahn je Tick, bis alle geheilt sind. Notausschalter ?hu=0 oder ?hu2=0: kein Kauf, kein Kampf, der Hof im Spielstand bleibt unberührt.
// BT7 (Tiertraining): trainiert(z) = alle Hähne für tiertraining.js [{id, name, rasse, seed, kg, gesund 0–100, rest offener Teil der Lücke zur Anlage in Tausendsteln, form() schlanker, heiler Hahn für den Übungskampf}],
// lerne(z, id, {'moves:peck':0.2, …}) schreibt das im Übungskampf Gelernte gut (nie über die Anlage) und gibt den neuen rest zurück. Wunden, Bilanz und Verlauf bleiben unberührt.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]hu2?=0(?![0-9])/.test(Q),STAND=1,TAG=12000,BUCH=64,MAXS=90000,DAT=null;
function hol(g,node,f){if(root[g])return root[g];if(GEH[g])return null;if(NODE){try{var m=require(node);return root[g]||m}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;GEH[g]=1;return null}}
 if(typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function CF(){return hol('CF','../../hahn-engine.js','../hahn-engine.js')}
function BAU(){return hol('AT3BAU','../bau.js','bau.js')}
function HA(){var h=hol('AT3HAHN','./rassen.js','hahn/rassen.js');return h&&h.neu&&h.schlank?h:null}
function da(){return !!CF()&&!!CF().createRooster&&!!HA()}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/hahnhof.json');var x=new XMLHttpRequest();x.open('GET','daten/hahnhof.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}

// ── Angebot des Tages: drei Hähne, fest aus Welt-Seed und Tag ──
var ANG=null;
function angebot(z,tag){var s=weltSeed(z),k=s+':'+tag,H=HA();if(ANG&&ANG.k===k&&ANG.H===H)return ANG.L;var L=[];
 for(var i=0;i<D().angebot;i++){var e=mix(s^mix(Math.imul(tag+1,0x9e3779b1)^Math.imul(i+1,0x85ebca6b)^0x4855))||1,R=H.neu(CF(),e,{rasse:H.waehle(mix(e^0x52415353),{}),tag:tag});L.push(H.schlank(R))}
 ANG={k:k,H:H,L:L};return L}
// HU6c: was heute gekauft und verkauft wurde
function notiere(h,tag,art,name,gold){h.j=(h.j||[]).filter(function(e){return e[0]>=tag-2}).slice(-119);h.j.push([tag,art,String(name||'?').slice(0,80),gold])}
function fuerBericht(z,tag){var h=hof(z);if(!h||h.roh)return null;var R={k:[],v:[],x:h.tot.filter(function(e){return e.tag===tag}).slice(0,40).map(function(e){return e.name})};(h.j||[]).forEach(function(e){if(e[0]===tag&&R[e[1]].length<40)R[e[1]].push([e[2],e[3]])});return R.k.length||R.v.length||R.x.length?R:null}
function wegBits(h,tag){return h&&h.v[0]===tag?h.v[1]:0}

// ── Hof ──
function hof(z){return z&&z.gla&&z.gla.hu||null}
function neu(tag){return{n:0,t0:tag,tag:tag,v:[tag,0],r:[],tot:[],buch:[]}}
// Hahn eines Eintrags am Tag „tag“: die Nächte seit e.b sind geheilt. Ändert e nicht.
function heute(e,tag){var R=auf(e.s);if(tag>e.b)HA().tage(CF(),R,tag-e.b);return R}
function auf(s){return HA().voll(CF(),kopie(s))}
function heile(e,tag){if(e.b<tag){e.s=HA().schlank(heute(e,tag));e.b=tag}}
function finde(h,id){for(var i=0;h&&i<h.r.length;i++)if(h.r[i].id===id)return i;return -1}
function goldVon(z){return z.bau?z.bau.gold:BAU().START_GOLD}
function kampffaehig(h,tag){return !!h&&h.r.some(function(e){return CF().fitForFight(heute(e,tag))})}
// Wie priceOf in 1.0: am ersten Tag 1 Gold, sonst 8; ohne kampffähigen Hahn und mit weniger Gold nimmt sie, was in der Kasse ist
function preis(z,tag){var h=hof(z),g=goldVon(z),p=D().preis;if(!h||h.t0===tag)return D().ersterTag;return g<p&&!kampffaehig(h,tag)?Math.max(0,Math.floor(g)):p}
function kasse(z,g){if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1}
// Quittung des letzten Befehls: steht nicht im Spielstand und nicht im Fingerabdruck
function melde(z,art,w,grund,mehr){var a=z.gla,m={tick:z.tick,q:w.q,art:art,ok:grund?0:1,grund:grund||''};for(var k in mehr||{})m[k]=mehr[k];a.huM={z:(a.huM?a.huM.z:0)+1,m:m};if(!grund){a.hu.n++;a.zaehler++}}

var ID=48;
function okId(s){return txt(s,ID)&&!!s}
function okTag(w){return w.tag==null||ganz(w.tag,0,1e9)}
function okSchlank(s){return typeof s==='string'?!!s&&s.length<=MAXS:!!s&&typeof s==='object'&&JSON.stringify(s).length<=MAXS}
var ARTEN={
 huKauf:function(w){return obj(w)&&okId(w.q)&&ganz(w.i,0,D().angebot-1)&&okTag(w)},
 huVerkauf:function(w){return obj(w)&&okId(w.q)&&okId(w.id)},
 huSchlacht:function(w){return obj(w)&&okId(w.q)&&okId(w.id)},
 huErgebnis:function(w){return obj(w)&&okId(w.q)&&okId(w.k)&&(w.sieg===0||w.sieg===1||w.sieg===true||w.sieg===false)&&ganz(w.preis,0,D().maxPreis)&&okTag(w)&&Array.isArray(w.haehne)&&w.haehne.length>=1&&w.haehne.length<=D().jeKampf&&
  w.haehne.every(function(x,i){return obj(x)&&okId(x.id)&&okSchlank(x.hahn)&&(x.kills==null||ganz(x.kills,0,99))&&w.haehne.every(function(y,j){return j>=i||y.id!==x.id})})}};
function befehl(z,art,w){var a=z.gla;if(!a||!eigen(ARTEN,art))return;if(AUS||!a.platz||a.hu&&a.hu.roh){melde(z,art,w,'off');return}
 if(!da()){melde(z,art,w,'off');return}
 var tag=tagVon(z);
 if(art==='huKauf')kauf(z,w,tag);else if(art==='huErgebnis')ergebnis(z,w,tag);
 else{var h=hof(z),i=finde(h,w.id);if(i<0){melde(z,art,w,'gone');return}
  var R=heute(h.r[i],tag),p=art==='huVerkauf'?HA().wert(R):0;h.r.splice(i,1);if(ALB())ALB().fort(z,{klasse:'hahn',rasse:R.rasse},art==='huVerkauf'?0:1);if(art==='huVerkauf')notiere(h,tag,'v',R.name,p);if(p)kasse(z,p);melde(z,art,w,'',{id:w.id,name:R.name,preis:p})}}
function ALB(){return root.AT3TIERALBUM||(typeof module!=='undefined'&&module.exports?require('../tieralbum.js'):null)}      // CE1: Tieralbum, im Weltkern lädt es gladiatoren.js
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function kauf(z,w,tag){var h=hof(z);if(w.tag!=null&&w.tag!==tag){melde(z,'huKauf',w,'gone');return}
 if(wegBits(h,tag)>>w.i&1){melde(z,'huKauf',w,'sold');return}if(h&&h.r.length>=D().platz){melde(z,'huKauf',w,'full');return}
 var p=preis(z,tag);if(goldVon(z)<p){melde(z,'huKauf',w,'gold',{preis:p});return}
 var s=kopie(angebot(z,tag)[w.i]),R=auf(s),id=String(R.id);
 if(!h)h=z.gla.hu=neu(tag);
 for(var k=2,b=id;finde(h,id)>=0;k++)id=b+'-'+k;      // zwei gleiche Seeds im Hof: praktisch nie, dann mit Zusatz
 if(h.v[0]!==tag)h.v=[tag,0];h.v[1]|=1<<w.i;kasse(z,-p);h.r.push({id:id,s:s,b:tag,t:tag,p:p});notiere(h,tag,'k',R.name,p);melde(z,'huKauf',w,'',{id:id,name:R.name,preis:p,i:w.i});
 if(z.gla.ce&&ALB())ALB().eintragen(z,{klasse:'hahn',rasse:R.rasse})}      // CE6: Haken in „The Coop“ gleich beim Kauf
function werteOk(R){return obj(R)&&obj(R.stats)&&obj(R.moves)&&obj(R.body)&&[R.stats,R.moves].every(function(o){return Object.keys(o).every(function(k){return typeof o[k]==='number'&&o[k]>=0&&o[k]<=100})})&&R.blood>=0&&R.blood<=100}
// Verlauf, Wundenliste und Lernliste sind nur zum Lesen: Beim Buchen bleiben die neuesten (1.0: 100, 24 je Teil, 20), sonst wüchse ein alter Kämpfer auf fast 30 KB
function kuerze(R){var d=D();for(var k in R.body)if(Array.isArray(R.body[k].wounds))R.body[k].wounds=R.body[k].wounds.slice(0,d.wundenJeTeil);if(Array.isArray(R.history))R.history=R.history.slice(0,d.verlauf);if(Array.isArray(R.learning))R.learning=R.learning.slice(0,d.gelernt);return R}
function ergebnis(z,w,tag){var h=hof(z),N=[],i;if(h&&h.buch.indexOf(w.k)>=0){melde(z,'huErgebnis',w,'fight');return}
 for(i=0;i<w.haehne.length;i++){var x=w.haehne[i],j=finde(h,x.id);if(j<0){melde(z,'huErgebnis',w,'gone',{id:x.id});return}
  var alt=auf(h.r[j].s),R=null;try{R=auf(x.hahn)}catch(e){}
  if(!werteOk(R)||R.id!==alt.id||R.seed!==alt.seed||(R.rasse||'')!==(alt.rasse||'')){melde(z,'huErgebnis',w,'invalid',{id:x.id});return}
  R.fights=(alt.fights|0)+1;R.wins=(alt.wins|0)+(w.sieg?1:0);R.losses=(alt.losses|0)+(w.sieg?0:1);R.kills=(alt.kills|0)+(x.kills|0);N.push([h.r[j],R])}
 var t=w.tag!=null&&w.tag<=tag&&w.tag>=tag-30?w.tag:tag,tote=[];
 N.forEach(function(n){var e=n[0],R=n[1];if(R.dead){h.r.splice(h.r.indexOf(e),1);tote.push(e.id);if(ALB())ALB().fort(z,{klasse:'hahn',rasse:R.rasse},1);
   h.tot.push({name:String(R.name||'?').slice(0,80),rasse:String(R.rasse||''),tag:tag,ursache:String(R.cause||'').slice(0,120),toeter:String(R.killer||'').slice(0,80)});return}
  e.s=HA().schlank(kuerze(R));e.b=t;if(t<h.tag)h.tag=t});
 while(h.tot.length>D().gefallene)h.tot.shift();h.buch.push(w.k);while(h.buch.length>BUCH)h.buch.shift();
 if(w.preis)kasse(z,w.preis);melde(z,'huErgebnis',w,'',{k:w.k,preis:w.preis,tote:tote})}

// ── Tageswechsel: nach Mitternacht je Tick ein Hahn. Wer vorher gefragt oder befohlen wird, rechnet mit heute() schon geheilt. ──
function schritt(z){var h=hof(z);if(!h||AUS)return;var tag=tagVon(z);if(h.tag>=tag)return;
 for(var i=0;i<h.r.length;i++)if(h.r[i].b<tag){if(da())heile(h.r[i],tag);else h.r[i].b=tag;return}h.tag=tag}

// ── Auskunft ──
function daten(z){var h=hof(z),a=z.gla,tag=tagVon(z);if(AUS||!a||!da())return null;var b=wegBits(h,tag),p=preis(z,tag),m=D().platz;
 return kopie({tag:tag,gold:goldVon(z),angebot:angebot(z,tag).map(function(s,i){return{i:i,hahn:s,preis:p,weg:b>>i&1}}),
  haehne:h?h.r.map(function(e){var R=heute(e,tag);return{id:e.id,hahn:e.b<tag?HA().schlank(R):e.s,fit:CF().fitForFight(R)?1:0,wert:HA().wert(R),seit:e.t,preis:e.p}}):[],
  gefallen:h?h.tot:[],platz:m-(h?h.r.length:0),max:m,meld:a.huM?a.huM.m:null})}
// Kennung der Meldung at3:haehne: jede Änderung, jede Quittung, jeder neue Tag
function kennung(z){var a=z.gla;return !a||AUS&&!a.huM?'':(a.hu?a.hu.n:-1)+':'+(a.huM?a.huM.z:0)+':'+tagVon(z)+':'+z.version}
function kurz(z){var h=hof(z),a=z.gla,tag=tagVon(z);if(!a)return null;var b=wegBits(h,tag);return{tag:tag,zahl:h?h.r.length:0,gefallen:h?h.tot.length:0,weg:[0,1,2].map(function(i){return b>>i&1}),meld:a.huM?kopie(a.huM.m):null}}

// ── BT7: Training ──
var FORM=typeof WeakMap==='function'?new WeakMap():null,TR_G=['stats','moves'];
function luecke(R){var a=0,b=0;TR_G.forEach(function(g){for(var k in R.caps[g]){a+=Math.max(0,R.caps[g][k]-R[g][k]);b+=Math.max(0,R.caps[g][k]-R.initial[g][k])}});return b>0?Math.round(Math.min(1,a/b)*1e6)/1000:0}
function gemerkt(e,tag){var m=FORM&&typeof e.s==='object'?FORM.get(e.s):null;if(m&&m.tag===tag)return m;var R=heute(e,tag);m={tag:tag,name:String(R.name||'?').slice(0,80),rasse:String(R.rasse||''),seed:R.seed>>>0||1,kg:R.weight,gesund:Math.floor(CF().health(R)),rest:luecke(R)};
 if(FORM&&typeof e.s==='object')FORM.set(e.s,m);return m}
function form(e,tag){var R=heute(e,tag),s=e.s,T=s.ganz?R:HA().voll(CF(),{v:s.v,s:s.s,r:s.r,t:s.t,w:kopie(s.w)});TR_G.forEach(function(g){T[g]=kopie(R[g])});T.height=R.height;T.weight=R.weight;T.ageMonths=R.ageMonths;
 T.blood=100;T.fatigue=0;T.healing=null;T.down=false;T.history=[];T.learning=[];for(var k in T.body){var p=T.body[k];p.hp=p.max;p.pain=p.bleed=p.grade=p.chronic=0;p.wounds=[];p.marks=[]}return HA().schlank(T)}
function trainiert(z){var h=hof(z),tag=tagVon(z);if(AUS||!h||h.roh||!h.r.length||!da())return[];return h.r.map(function(e){var m=gemerkt(e,tag);return{id:e.id,name:m.name,rasse:m.rasse,seed:m.seed,kg:m.kg,gesund:m.gesund,rest:m.rest,form:function(){return form(e,tag)}}})}
function lerne(z,id,L){var h=hof(z),i=finde(h,id);if(AUS||i<0||!da())return null;var e=h.r[i],R=auf(e.s);for(var k in L||{}){var q=k.split(':'),v=L[k],G=TR_G.indexOf(q[0])>=0?R[q[0]]:null;if(G&&eigen(G,q[1])&&v>0&&v<=100)G[q[1]]=Math.max(G[q[1]],Math.min(R.caps[q[0]][q[1]],G[q[1]]+v))}
 e.s=HA().schlank(R);h.n++;return luecke(R)}

// ── Spielstand ──
function stand(h){if(h.roh)return kopie(h.roh);var S=kopie({format:STAND,n:h.n,t0:h.t0,tag:h.tag,v:h.v,r:h.r.map(function(e){return{id:e.id,s:e.s,b:e.b,t:e.t,p:e.p}}),tot:h.tot,buch:h.buch});if(h.j)S.j=kopie(h.j);return S}
function abdruck(h,f){f(hash(JSON.stringify(stand(h))))}
// Verhindert nie das Laden: Kaputtes fällt einzeln weg. Ein Stand aus einer neueren Fassung (anderes format) bleibt unangetastet liegen (roh).
function ausStand(d){if(!obj(d))return null;var o=neu(0);if(d.format!==STAND){o.roh=kopie(d);return o}
 o.n=ganz(d.n,0,1e12)?d.n:0;o.t0=ganz(d.t0,0,1e9)?d.t0:-1;o.tag=ganz(d.tag,0,1e9)?d.tag:0;o.v=Array.isArray(d.v)&&ganz(d.v[0],0,1e9)&&ganz(d.v[1],0,255)?[d.v[0],d.v[1]]:[0,0];var schon={};
 (Array.isArray(d.r)?d.r:[]).forEach(function(e){if(!obj(e)||!okId(e.id)||schon['$'+e.id]||!okSchlank(e.s)||o.r.length>=D().platz)return;
  try{if(!AUS&&da()){var R=auf(e.s);if(!werteOk(R)||e.id!==String(R.id)&&e.id.indexOf(R.id+'-')!==0)return}}catch(x){return}
  schon['$'+e.id]=1;var b=ganz(e.b,0,1e9)?e.b:o.tag;if(b<o.tag)o.tag=b;o.r.push({id:e.id,s:kopie(e.s),b:b,t:ganz(e.t,0,1e9)?e.t:b,p:ganz(e.p,0,1e9)?e.p:0})});
 o.tot=(Array.isArray(d.tot)?d.tot:[]).filter(function(e){return obj(e)&&txt(e.name,80)&&ganz(e.tag,0,1e9)}).slice(-D().gefallene).map(function(e){return{name:e.name,rasse:txt(e.rasse,40)?e.rasse:'',tag:e.tag,ursache:txt(e.ursache,120)?e.ursache:'',toeter:txt(e.toeter,80)?e.toeter:''}});
 if(Array.isArray(d.j))o.j=d.j.filter(function(e){return Array.isArray(e)&&e.length===4&&ganz(e[0],0,1e9)&&(e[1]==='k'||e[1]==='v')&&txt(e[2],80)&&ganz(e[3],0,1e9)}).slice(-120);
 o.buch=(Array.isArray(d.buch)?d.buch:[]).filter(okId).slice(-BUCH);return o}

var HO={fuerBericht:fuerBericht,trainiert:trainiert,lerne:lerne,ARTEN:ARTEN,AUS:AUS,befehl:befehl,schritt:schritt,daten:daten,kurz:kurz,kennung:kennung,stand:stand,ausStand:ausStand,abdruck:abdruck,HA:HA,_angebot:angebot,_leer:function(){ANG=null}};
if(NODE)module.exports=HO;else root.AT3HAHNHOF=HO;
})(typeof self!=='undefined'?self:this);
