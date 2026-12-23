// WAS DIE DATEI TUT: Boss 1 der Geschichte „The Ten Creditors“: Odo the Toothless (AT3 Schritt BO10, BOSSE_FAHRPLAN.md). Regeln im Weltkern, MUSTER für BO11 bis BO19. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/zahnlos.json · Texte: sprache/bossquest/zahnlos-en.json · Bedienung (Aufstellung, Kampf, Zahnarzt): bossquest/ablauf.js, für alle Bosse gleich.
// Wege:
//  fair      Schritt „dogfight“: eigener Hund gegen Molar (bosstier.js, niemand stirbt). Gewonnen = Duell, nach dem Sieg zieht Molar ein. Verloren = Weg zu.
//  cruel     Schritt „molar“: Ein Mann tötet sie nachts (nur erzählt, Regel 4). Danach Duell, Odo rasend. Zugabe Jar of Teeth, gleich verkauft.
//  straight  sofort: Odo, zwei Gap Teeth und Molar gegen höchstens drei. Freiwillig vorher „cart“: The Denture Run in der Steppe. Ausgeraubt oder getötet, die Gap Teeth fehlen danach; getötet ist Odo rasend.
// Wer tot ist, bleibt tot, auch wenn Odo nach einer Niederlage wiederkommt: Das steht in bq.faden.hart („zahnlos:molar“, „zahnlos:cart“), daraus liest später auch Malchus vor.
// Zähne: Wer gegen Odo zu Boden geht, verliert 1 bis 3 der acht sichtbaren (1.0-Feld g.teeth, malt face-shots.js und gesicht.js), für immer. Nicht beim Rückzug (Mund zu) und nicht mit Zahnarzt (wahl.arzt).
//  Keine Werte ändern sich, darum gilt es auch für die Unantastbaren. Welche Zähne, folgt fest aus Anlauf und Mann.
// Hunde: Bis zur ersten Hatz stehen die drei Starthunde nur als Rechnung aus dem Seed im Zwinger (dealwithit.js). Hier zählen sie mit; beim ersten Hundekampf kommen sie genauso in den Spielstand wie beim Hundefang.
// Notausschalter ?bo10=0: Die Geschichte beginnt nicht (oder steht still), ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo10=0(?![0-9])/.test(Q))return;
var ID='zahnlos',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,HL=null;
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/zahnlos.json'))}
function BT(){var B=mod('AT3BOSSTIER','bosstier.js');if(B)B.welt(BQ);return B}      // muss vor dem ersten Hundekampf im Weltkern liegen, sonst wird kein Tier gebucht
BT();
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function tat(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}
function molarTot(z){return tat(z,'molar')}
function luecken(z){return !tat(z,'cart')&&z.bq.r.tat.indexOf('straight/cart')<0}      // stehen sie noch da?
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,x){var v=x.name.split(' ')[0],n=0,i;for(i in z.gla.per)if(z.gla.per[i].g&&String(z.gla.per[i].g.name||'').split(' ')[0]===v)n++;return n>1?x.name:v}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
// Starthunde wie auf der Zwingerkarte, als Einträge für den Spielstand
function start(z){var DW=mod('AT3DWI','dealwithit.js');if(!z.gla||!z.gla.zg||!z.wg||!DW||!DW.zwinger)return null;HL=HL||hol('daten/handlungen.json').hunde.spiel;return DW.zwinger(null,HL,z.wg.seed>>>0).map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),0,0]})}
function hunde(z){var B=BT(),w=z,s;if(!B)return[];if(!(z.dwi&&Array.isArray(z.dwi.zw))&&(s=start(z)))w=Object.assign({},z,{dwi:Object.assign({},z.dwi||{},{zw:s})});return B.tiere(w).hunde}
function zwingerVoll(z){var n=z.dwi&&Array.isArray(z.dwi.zw)?z.dwi.zw.length:0;return n>=6&&!z.dwi.zw.some(function(e){return e[0]==='bq-molar'})}
function boss(art){var b=D().odo[art];return b?{boss:ID,basis:b}:{boss:ID}}
function molar(){var f=BT().fest('molar'),m={tier:'molar',stufe:D().molar.stufe};if(f)m.seed=f.seed;return m}
var ARZT=function(){return{gold:D().arzt,wen:'unten'}};
function form(sie,art,max,ch,o){return Object.assign({wir:{min:1,max:max,muss:[],ohne:[]},sie:sie,art:art,ort:'quarry',zustand:{},schonen:[],arzt:ARZT(),basis:D().rechnung[ch],text:ch},o||{})}

BQ.melde({id:ID,nr:0,frist:D().frist,
 // Beim ersten Mal kommt zuerst Clawbacks Brief, danach klopft Odo; später klopft er gleich. mann = der, dem er in den Mund schaut
 kontakt:function(z){var L=Object.keys(z.gla.per).map(Number).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead&&!p.ruht&&p.g.name&&!(p.g.teeth&&p.g.teeth.missing&&p.g.teeth.missing.length)}).sort(function(a,b){return a-b}),k={art:z.bq.r.mal>1?'knock':'letter',dann:'knock',tage:D().frist,zug:6};if(L.length)k.mann=String(z.gla.per[L[hash(ID+z.bq.r.mal)%L.length]].g.name).split(' ')[0].slice(0,20);if(molarTot(z))k.allein=1;else k.molar='Molar';return k},
 wege:[
  {id:'fair',geht:function(z){if(molarTot(z))return'molar.tot';var H=hunde(z);return !H.length?'kein.hund':H.some(function(h){return h.geht})?true:'hund.ruht'},
   schritte:[{id:'dogfight',ort:'sheep-farm',form:function(z){return{art:'hunde',sie:[molar()],hunde:hunde(z).map(function(h){return{id:h.id,name:h.name,hp:h.hp,geht:h.geht,grund:h.grund,klasse:h.klasse,sorte:h.sorte,seed:h.seed,stufe:h.stufe}})}}}],
   kampf:function(z){return form([boss('duell')],'duell',1,'duell',{hinweis:zwingerVoll(z)?'voll':'',lohn:'molar'})},
   zugabe:function(z){var g=BT().einziehen(z,'molar',start(z)||[]);if(g)return{text:'fair.voll'};z.bq.faden.molar=1;return{tier:'molar'}}},
  {id:'cruel',schritte:[{id:'molar',hart:1,form:function(z){return{art:'tat',schon:molarTot(z)?1:0}}}],
   kampf:function(){return form([boss('rasend')],'duell',1,'rasend',{zustand:{rasend:1}})},
   zugabe:function(z){return{gold:gold(z,D().gold.glas)}}},
  {id:'straight',gerade:1,schritte:[{id:'cart',ort:'steppe',frei:1,form:function(z){if(tat(z,'cart'))return null;var k=kopie(D().karren),G=D().gold;return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,namen:k.namen,waffen:k.waffen}],karawane:{wagen:k.wagen,ochsen:k.ochsen},zustand:{},schonen:[],strasse:1,basis:D().rechnung.karren,wahl:[{id:'rob',gold:G.karren},{id:'kill',hart:1,gold:G.karrenHart}]}}}],
   kampf:function(z){var S=[boss('gruppe')],n=1,l=luecken(z),m=!molarTot(z);if(l){S.push(kopie(D().luecken));n+=2}if(m){S.push(molar());n++}
    return form(S,'gruppe',Math.min(3,n+1),l?'gruppe':'ohneLuecken',{zustand:tat(z,'cart')||!m?{rasend:1}:{},text:l?m?'gruppe':'ohneMolar':m?'ohneLuecken':'allein'})},
   zugabe:function(z){return tat(z,'cart')?{text:'straight.leer'}:z.bq.r.tat.indexOf('straight/cart')>=0?{gold:gold(z,D().gold.luecken),text:'straight.socken'}:{gold:gold(z,D().gold.luecken)}}}],
 // Nach dem ersten Hundekampf stehen die Starthunde fest im Spielstand (gleiche Einträge wie hundfang.js)
 tat:function(z,t){var DW,s;if(t==='cart'&&tat(z,'cart'))return false;if(t==='dogfight'&&!(z.dwi&&Array.isArray(z.dwi.zw))&&(s=start(z))){DW=mod('AT3DWI','dealwithit.js');if(!z.dwi)z.dwi=DW.neu();z.dwi.zw=s;z.gla.zaehler=(z.gla.zaehler|0)+1}return true},
 danach:function(z,o,zahle){
  if(o.was==='cart'){if(o.ok)gold(z,o.daten.hart===1?D().gold.karrenHart:D().gold.karren);return null}
  if(o.was!=='kampf'||o.sieger===-1)return null;      // Rückzug: Mund zu, alle Zähne bleiben
  var L=o.leute.filter(function(x){return x.unten&&!x.tot&&z.gla.per[x.pid]}),W=D().zaehne;if(!L.length)return null;if(o.wahl.arzt){zahle(D().arzt);return{extra:[{k:'arzt',name:ruf(z,L[0]),n:L.length,gold:D().arzt}]}}
  var E=L.map(function(x){var g=z.gla.per[x.pid].g,T=g.teeth&&typeof g.teeth==='object'?g.teeth:(g.teeth={missing:[],gold:[]}),h=hash(ID+':'+z.bq.nr+'.'+z.bq.r.mal+':'+x.pid),n=W[0]+h%(W[1]-W[0]+1),i=0,da;T.missing=Array.isArray(T.missing)?T.missing:[];T.gold=Array.isArray(T.gold)?T.gold:[];
   for(;i<n;i++){da=[2,3,4,5,1,6,0,7].filter(function(q){return T.missing.indexOf(q)<0});if(!da.length)break;var q=da[hash(h+':'+i)%Math.min(4,da.length)];T.missing.push(q);T.gold=T.gold.filter(function(y){return y!==q});if(Array.isArray(T.pending))T.pending=T.pending.filter(function(y){return y.i!==q})}
   z.gla.per[x.pid].gv=(z.gla.per[x.pid].gv|0)+1;return{k:i?i===1?'zahn':'zaehne':'leer',name:ruf(z,x),pid:x.pid,n:i}});
  z.gla.zaehler=(z.gla.zaehler|0)+1;return{extra:E.slice(0,4)}}});
if(NODE)module.exports={id:ID,D:D,hunde:hunde,start:start};
})(typeof self!=='undefined'?self:globalThis);
