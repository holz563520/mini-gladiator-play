// WAS DIE DATEI TUT: Boss 7 der Geschichte „The Ten Creditors“: Corvo Hook-Hand (AT3 Schritt BO16, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/haken.json · Texte: sprache/bossquest/haken-en.json · Schmuggler, Richter, Affe, Kampf 3 gegen 4: bossquest/ablauf.js · die Wette: bossquest/wettisch.js.
// Kontakt: Die beste Waffe der Kammer ist weg (nur beim ersten Besuch, nur wenn mindestens „rest“ andere da sind, nie vom Mann, der gerade unterwegs ist). Sie liegt als z.bq.pf beim Quest-Kern und kommt bei jedem Ausgang zurück.
// Wege, vor jedem Pflicht: „beach“, die Schmuggler am Strand. Einmal erledigt, gilt es für alle Wege und auch bei seiner Rückkehr. Ausgeraubt 100 Gold; getötet 180 Gold, dafür ist Corvo rasend und Malchus liest es vor.
//  judge     „judge“: Der alte Richter sieht zu. Corvo schummelt nicht, und verloren kostet 300 Gold statt der Hand. Braucht einen Hahn oder einen Hund. Zugabe: Der Richter merkt sich den Namen (faden.richter, für Malchus).
//  pickles   „pickles“: der Affe ist gefangen, Runde 1 gehört uns. Zugabe: Pickles bleibt (faden.pickles, bossquest.js affe). Verlieren wir, läuft er zurück und muss noch einmal gefangen werden.
//  straight  Corvo schummelt: Eines seiner Tiere (fest aus Seed und Anlauf) ist stärker (Hahn zwei Stufen, Hund eine). Zugabe 200 Gold.
//            Nach einer verlorenen Wette, oder wenn wir weder Hahn noch Hund haben, stattdessen 3 gegen 4 (getötet: 2 gegen 2, Corvo rasend). So gibt es nie eine Sackgasse.
// Die Wette: Hahn, Hund, Mann, zwei Siege reichen. Niemand stirbt daran, auch der Mann nicht. Der Mann der dritten Runde ist der Einsatz.
// Verloren (danach, wahl aus wettisch.js {mann, was}): mit Richter, bei Geschützten, ohne Hand oder mit weniger als zwei gesunden Männern daneben immer 300 Gold (fehlendes wird angeschrieben). Sonst: 'duell' gewonnen = nichts,
//  'hand' = die Waffenhand ist für immer ab, alles andere = 300 Gold. Die Hand geht also nur, wenn man es ausdrücklich will.
// Notausschalter ?bo16=0: Corvo meldet sich nicht, eine gestohlene Waffe hängt nach einer Spielstunde wieder da, Pickles stiehlt nichts; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo16=0(?![0-9])/.test(Q))return;
var ID='haken',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,HL=null,WEGE=['judge','pickles','straight'];
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/haken.json'))}
function BT(){return mod('AT3BOSSTIER','bosstier.js')}
BT();      // bucht die eigenen Tiere nach der Wette (bosstier.js welt)
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function tot(z){return z.bq.faden.hart.indexOf(ID+':beach')>=0}
function strand(z){return tot(z)||BQ.hat(z,'beach')}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead&&p.g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,name){var v=String(name).split(' ')[0],n=leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length;return n>1?name:v}
// Leichte Finger zuerst, angestellte Taschendiebe ganz oben (wie bettelkoenig.js)
function finger(z){var R=mod('AT3DIEBREGELN','diebregeln.js'),P=z.td&&Array.isArray(z.td.P)?z.td.P.map(function(p){return p.pid}):[];return leute(z).filter(function(i){return !z.gla.per[i].ruht}).map(function(i){return[P.indexOf(i)>=0?1:0,R?R.werte(z.gla.per[i].g).k:0,i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).slice(0,12).map(function(e){return e[2]})}

// ── Die gestohlene Waffe ──
function waffenname(W,s){var a=s.story&&s.story.name||(W.schild(s)||[])[0],N=D().namen;return a?String(a):'your '+N.guete[s.q]+' '+(N.art[s.def]||s.def)}
function stiehl(z){var W=mod('AT3WAFFEN','waffen.js'),T,L,i;if(!W||W.AUS||!z.wk||z.bq.r.mal>1)return;T=W.traeger(z);
 L=z.wk.teile.filter(function(s){return s.kind==='weapon'&&s.def!=='net'&&s.durability>0});if(L.length<=D().rest)return;
 L=L.filter(function(s){var t=T[s.id];return !W.ruht(z,s.id)&&!(t&&W.gesperrt(z,t[0]))}).sort(function(a,b){return W.wert(b)-W.wert(a)||(a.id<b.id?-1:1)});for(i=0;i<L.length&&i<5;i++)if(BQ.pfand(z,L[i].id,waffenname(W,L[i])))return}

// ── Eigene Tiere, die antreten können ── Bis zur ersten Hatz stehen die Starthunde nur als Rechnung aus dem Seed da (wie zahnlos.js)
function start(z){var DW=mod('AT3DWI','dealwithit.js');if(!z.gla||!z.gla.zg||!z.wg||!DW||!DW.zwinger)return null;HL=HL||hol('daten/handlungen.json').hunde.spiel;return DW.zwinger(null,HL,z.wg.seed>>>0).map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),0,0]})}
function tiere(z){var B=BT(),w=z,s,T;if(!B)return{tag:0,hunde:[],haehne:[]};if(!(z.dwi&&Array.isArray(z.dwi.zw))&&(s=start(z)))w=Object.assign({},z,{dwi:Object.assign({},z.dwi||{},{zw:s})});T=B.tiere(w);
 function vorn(L,f){return L.sort(function(a,b){return b.geht-a.geht||f(b)-f(a)||(a.id<b.id?-1:1)}).slice(0,12)}var H=mod('AT3HAHN','hahn/rassen.js');
 function wert(h){try{return H.wert(H.voll(null,h.hahn))}catch(e){return 0}}
 return{tag:T.tag,hunde:vorn(T.hunde,function(h){return +h.stufe||0}).map(function(h){return{id:h.id,name:h.name,hp:h.hp,geht:h.geht,grund:h.grund,klasse:h.klasse,sorte:h.sorte,seed:h.seed,stufe:h.stufe}}),haehne:vorn(T.haehne,wert)}}
function da(L){return L.some(function(x){return x.geht})}

// ── Kampfformen ──
function corvo(k){return{boss:ID,basis:D().corvo[k]}}
function wette(z,weg,T){var t=tot(z),k=weg+(t?'Ohne':''),W=D().wette,s=hash(ID+':'+(z.wg?z.wg.seed>>>0:0)+':'+z.bq.r.mal),mehr=weg==='straight'?s%2?'hahn':'hund':'',F={art:'wette',wir:{min:1,max:1,muss:[],ohne:[]},
  sie:[{hahn:{name:W.hahn.name,stufe:W.hahn.stufe+(mehr==='hahn'?W.mehr.hahn:0),seed:s%100000+7}},{tier:'hund',name:W.hund.name,stufe:W.hund.stufe+(mehr==='hund'?W.mehr.hund:0)},corvo(k)],
  ort:'pit',zustand:t?{rasend:1}:{},schonen:[],basis:D().rechnung[k],text:weg,tiere:T,gold:D().gold.hand,einsatz:weg==='judge'?'gold':'hand',duell:corvo('duell'+(t?'Ohne':'')),duellBasis:D().rechnung['duell'+(t?'Ohne':'')]};if(weg==='pickles')F.geschenkt=['hahn'];return F}
function gruppe(z){var t=tot(z),k=t?'gruppeOhne':'gruppe',P=kopie(D().finger);P.bande=t?1:3;P.stufe=P.stufe[t?1:0];return{art:'gruppe',wir:{min:1,max:t?2:3,muss:[],ohne:[]},sie:[P,corvo(k)],ort:'sea-fishery',zustand:t?{rasend:1}:{angebissen:['b0']},schonen:[],basis:D().rechnung[k],text:BQ.hat(z,'lost')?k:k+'Leer'}}

var BEACH={id:'beach',ort:function(z){return strand(z)?'':'strand'},wieder:1,form:function(z){if(strand(z))return{art:'tat',schon:1};var k=kopie(D().strand),G=D().gold;
 return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,namen:k.namen,waffen:k.waffen}],zustand:{},schonen:[],basis:D().rechnung.strand,wahl:[{id:'rob',gold:G.strand},{id:'kill',hart:1,gold:G.strandHart}]}}};

BQ.melde({id:ID,nr:6,frist:D().frist,anfang:stiehl,
 // Beim ersten Mal hängt ein Zettel am leeren Haken, danach steht er am Tor. wer = wem die Waffe gehört, sonst fallen die Sätze weg
 kontakt:function(z){var P=z.bq.pf,k={art:z.bq.r.mal>1?'knock':'hook',dann:z.bq.r.mal>1?'knock':'night',tage:D().frist,zug:9},p=P&&z.gla.per[P.pid];if(P&&P.name)k.waffe=P.name;else k.nichts='nothing';if(p&&p.g&&!p.g.dead)k.wer=ruf(z,p.g.name);if(BQ.hat(z,'lost'))k.verloren='the bet';return k},
 wege:[
  {id:'judge',geht:function(z){var T=tiere(z);return da(T.hunde)||da(T.haehne)?true:'kein.tier'},schritte:[BEACH,{id:'judge',form:function(z){return{art:'tat',schon:BQ.hat(z,'judge')?1:0,szene:'knock'}}}],
   kampf:function(z){return wette(z,'judge',tiere(z))},
   zugabe:function(z){z.bq.faden.richter=1;return{text:'judge'}}},
  {id:'pickles',schritte:[BEACH,{id:'pickles',form:function(z){return{art:'tat',schon:0,rang:finger(z)}}}],
   kampf:function(z){return wette(z,'pickles',tiere(z))},
   zugabe:function(z){z.bq.faden.pickles=1;return{text:'pickles'}}},
  {id:'straight',gerade:1,schritte:[BEACH],
   kampf:function(z){var T=tiere(z);return BQ.hat(z,'lost')||!da(T.hunde)&&!da(T.haehne)?gruppe(z):wette(z,'straight',T)},
   zugabe:function(z){return{gold:gold(z,D().gold.tisch)}}}],
 tat:function(z,t){return t==='beach'||z.bq.r.tat.some(function(x){return/\/beach$/.test(x)})},
 danach:function(z,o,zahle){var B=z.bq;
  if(o.was==='beach'){if(!o.ok)return null;if(!strand(z)){gold(z,o.daten.hart===1?D().gold.strandHart:D().gold.strand);BQ.merke(z,'beach')}WEGE.forEach(function(w){if(w!==B.weg)B.r.tat.push(w+'/beach')});return null}
  if(o.was==='judge'){BQ.merke(z,'judge');return null}
  if(o.was!=='kampf'||o.sieger===0||!o.wahl.mann)return null;
  // Die Wette ist verloren
  BQ.merke(z,'lost');var i=o.wahl.mann|0,p=z.gla.per[i],n=D().gold.hand,k,name=p&&p.g?ruf(z,p.g.name):'?',H=p&&p.g?hand(p.g):'';
  if(B.weg==='judge')k='richter';else if(!p||!p.g||!H)k='gold';else if(BQ.geschuetzt(z).leute.indexOf(i)>=0)k='schoen';else if(daneben(z,i)<D().daneben)k='wenig';else k=o.wahl.was==='duell'?'duell':o.wahl.was==='hand'?'hand':'gold';
  if(k==='hand'){ab(z,i,H);if(H==='lh')k='handlinks'}else if(k!=='duell')zahle(n);return{extra:[{k:k,name:name,gold:n}]}}});
// Die Waffenhand: rechts, und wer rechts keine mehr hat, links
function hand(g){var b=g.body||{};return b.rh&&!b.rh.missing?'rh':b.lh&&!b.lh.missing?'lh':''}
function daneben(z,i){return leute(z).filter(function(x){return x!==i&&!z.gla.per[x].ruht}).length}
// Für immer: gleiche Felder wie ein im Kampf verlorenes Glied (sim.js sever), schon verbunden, zehn Tage Bett
function ab(z,i,H){var p=z.gla.per[i],g=p.g,b=g.body[H],t=Math.floor(z.tick/12000);Object.assign(b,{missing:true,hp:0,bleed:0,pain:0,grade:5,injury:'Abgetrennt'});if(!Array.isArray(g.scars))g.scars=[];if(!g.scars.some(function(x){return x.part===H&&x.reason==='Amputation'}))g.scars.push({part:H,day:t,reason:'Amputation'});BQ.verletze(z,i)}
if(NODE)module.exports={id:ID,D:D,tiere:tiere,hand:hand,gruppe:gruppe,wette:wette,finger:finger,waffenname:waffenname};
})(typeof self!=='undefined'?self:globalThis);
