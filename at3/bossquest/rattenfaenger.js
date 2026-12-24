// WAS DIE DATEI TUT: Boss 5 der Geschichte „The Ten Creditors“: Wim the Ratcatcher (AT3 Schritt BO14, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/rattenfaenger.json · Texte: sprache/bossquest/rattenfaenger-en.json · Bedienung: bossquest/ablauf.js.
// Vorlauf: drei Tage Ratten im Lager (nur eine Zeile im Tagesbericht). Dann pfeift es nachts, Wim stellt sich vor.
// Die Nacht: Ein Mann mit schwachem Willen summt (gefahr, steht einen ganzen Tag vorher im Buch, nie ein Unantastbarer). „chain“ = anketten, kostet ihn einen Trainingstag · „pay“ = 80 Gold · nichts tun: Er geht mit (schlag 'weg').
//  Weggelockt wird höchstens einer. Er lebt, ist fort (z.bq.fort, bossquest.js verschleppe) und kommt mit dem Sieg heim, egal auf welchem Weg. Sind alle geschützt, läuft er gegen das Tor (Verletzung, Regel des Kerns).
//  Solange die Nacht offen ist, fährt der Käfigkarren nicht. Wer gleich ankettet, hat ihn sofort.
// Wege, vor jedem Pflicht: „cart“, der Käfigkarren der Pipers im Wald. Einmal erledigt, gilt er für alle drei Wege. Ausgeraubt humpeln die Pipers beim Boss, getötet fehlen sie, Wim ist rasend, und auch wir sind einer weniger.
//  flute     „theft“ (nachts die Flöte holen, nur erzählt), „tune“ (Rätsel Melodie, rückwärts; falsch = morgen wieder). Unser Mann wacht auf und hält sich heraus, die Ratten gehen auf Wim los: 2 gegen 2, Wim angebissen.
//            Zugabe: der Geweckte +3 Wille; war niemand fort, bringt die Flöte 60 Gold.
//  queen     braucht einen Hund. „queen“: ein Mann und der Hund in die alte Zinnmine, gegen ihren Wärter; Her Majesty erledigt der Hund (nur erzählt, Regel 4). Danach Wim rasend, 2 gegen 2; unser Mann steht verwirrt mitten unter
//            ihnen (gefesselt aus bosskampf.js) und hilft, sobald ihn einer von uns erreicht. Sterben kann er dabei nicht. Zugabe Rat Crown, 120 Gold.
//  straight  3 gegen 4: Wim, zwei Pipers und der eigene Mann. Vorher wählen: spare (Don't kill him) · kill · buy (80 Gold, er geht heim, ein Fremder steht da). War niemand fort, steht von Anfang an ein Fremder da.
// Tot bleibt tot, auch wenn Wim wiederkommt: bq.faden.hart „rattenfaenger:cart“, „:queen“, dazu „:own“ (eigenen Mann getötet), daraus liest später auch Malchus vor.
// Notausschalter ?bo14=0: Wim meldet sich nicht, ein Weggelockter ist nach dem Laden wieder daheim; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo14=0(?![0-9])/.test(Q))return;
var ID='rattenfaenger',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,HL=null,TAG=12000,WEGE=['flute','queen','straight'];
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/rattenfaenger.json'))}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hart(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}      // was tot ist, bleibt tot
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function nacht(z){return !!z.bq.r.gef}      // die Nacht steht noch bevor
function karren(z){return z.bq.r.tat.some(function(t){return/\/cart$/.test(t)})}
function wille(z,i){var s=z.gla.per[i].g.stats;return s&&+s.will||0}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead&&p.g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,name){var v=String(name).split(' ')[0],n=leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length;return n>1?name:v}
// Hunde im Zwinger; bis zur ersten Hatz stehen die Starthunde nur als Rechnung aus dem Seed da (wie zahnlos.js)
function hund(z){var DW;if(z.dwi&&Array.isArray(z.dwi.zw))return z.dwi.zw.length>0;DW=mod('AT3DWI','dealwithit.js');if(!z.gla||!z.gla.zg||!z.wg||!DW||!DW.zwinger)return false;HL=HL||hol('daten/handlungen.json').hunde.spiel;return DW.zwinger(null,HL,z.wg.seed>>>0).length>0}
// Leichte Finger zuerst, angestellte Taschendiebe ganz oben (wie bettelkoenig.js)
function finger(z){var R=mod('AT3DIEBREGELN','diebregeln.js'),P=z.td&&Array.isArray(z.td.P)?z.td.P.map(function(p){return p.pid}):[],f=BQ.fort(z);return leute(z).filter(function(i){return i!==f&&!z.gla.per[i].ruht}).map(function(i){return[P.indexOf(i)>=0?1:0,R?R.werte(z.gla.per[i].g).k:0,i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).slice(0,12).map(function(e){return e[2]})}

// ── Kampfformen ──
function pfeifer(n,weg){var P=kopie(D().pfeifer);P.bande=n;P.stufe=P.stufe[weg];return P}
function wim(k){return{boss:ID,basis:D().wim[k]}}
// ch = Weg, Ohne = Pipers tot, Fremd = niemand von uns ist drüben
function form(z,ch,sie,max,o){var tot=hart(z,'cart'),f=BQ.fort(z),k=ch+(tot?'Ohne':''),t=k+(ch!=='flute'&&!f?'Fremd':''),Z=o&&o.zustand||{};if(tot)Z.rasend=1;
 var biss=(Z.angebissen||[]).concat(tot?[]:sie.length&&sie[0].bande===2?['b0','b1']:['b0']);if(biss.length)Z.angebissen=biss;var F=Object.assign({wir:{min:1,max:max,muss:[],ohne:f?[f]:[]},sie:sie.concat([wim(t)]),art:max===1&&!sie.length?'duell':'gruppe',ort:'sumpf',schonen:[],basis:D().rechnung[t],text:t},o||{});F.zustand=Z;return F}
function geht(z){return nacht(z)?'nacht':true}
var CART={id:'cart',ort:'wald',wieder:1,form:function(z){if(nacht(z))return{art:'warte'};if(hart(z,'cart'))return{art:'tat',schon:1};var k=kopie(D().karren),G=D().gold;
 return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,namen:k.namen,waffen:k.waffen}],karawane:{wagen:k.wagen,ochsen:k.ochsen},zustand:{},schonen:[],strasse:1,basis:D().rechnung.karren,wahl:[{id:'rob',gold:G.karren},{id:'kill',hart:1,gold:G.karrenHart}]}}};

BQ.melde({id:ID,nr:4,frist:D().frist,raetsel:'melodie',vorlauf:D().vorlauf,vorbote:1,
 // post: Was die Nacht gebracht hat, als Brief (ludus/schuldenbuch.js) · wer = um wen es ging
 kontakt:function(z){var k={art:'night',dann:'night',tage:D().frist,zug:3},u=z.bq.r.zug||{},f=BQ.fort(z),p=u.opfer&&z.gla.per[u.opfer];if(p){k.wer=ruf(z,p.g.name);k.post=u.was==='verletzt'?'bett':'weg'}else if(u.nacht){k.wer=u.wer;k.post=u.nacht}else if(f&&z.gla.per[f])k.wer=ruf(z,z.gla.per[f].g.name);return k},
 // Der schwächste Wille unter denen, die er nehmen darf. Nur gleich zu Beginn: Wer später dazukommt, summt nicht
 gefahr:function(z,W){var B=z.bq;if(!B.r.gef&&(B.weg||B.r.tat.length||BQ.fort(z)))return null;var L=W.filter(function(i){return z.gla.per[i]&&z.gla.per[i].g});if(!L.length)return null;
  L.sort(function(a,b){return(z.gla.per[a].ruht?1:0)-(z.gla.per[b].ruht?1:0)||wille(z,a)-wille(z,b)||a-b});
  function merke(z,i,was){z.bq.r.zug=Object.assign({},z.bq.r.zug||{},{nacht:was,wer:ruf(z,z.gla.per[i].g.name)})}
  return{pid:L[0],was:'weg',tage:D().nacht,ursache:'Walked into a gate',abwehr:[],rettung:[
   {id:'chain',gold:0,tu:function(z,i){var p=z.gla.per[i],t=Math.floor(z.tick/TAG);if(!p)return;p.fut=Math.max(p.fut|0,p.trt>=t?t+1:t);p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1;merke(z,i,'kette')}},
   {id:'pay',gold:D().gold.frei,tu:function(z,i){if(z.gla.per[i])merke(z,i,'frei')}}]}},
 schlag:function(z,pid){BQ.verschleppe(z,pid)},
 wege:[
  {id:'flute',geht:geht,schritte:[CART,{id:'theft',form:function(z){return{art:'tat',schon:0,rang:finger(z)}}},{id:'tune',raetsel:1,neu:1}],
   kampf:function(z){return form(z,'flute',hart(z,'cart')?[]:[pfeifer(1,'flute')],hart(z,'cart')?1:2,{zustand:{angebissen:['boss:'+ID]}})},
   zugabe:function(z){return z.bq.r.zug&&z.bq.r.zug.geweckt?{text:'flute'}:{gold:gold(z,D().gold.floete),text:'flute.leer'}}},
  {id:'queen',geht:function(z){return nacht(z)?'nacht':hart(z,'queen')||hund(z)?true:'kein.hund'},schritte:[CART,{id:'queen',ort:'tin-mine',hart:1,form:function(z){if(hart(z,'queen'))return{art:'tat',schon:1};
    return{art:'gruppe',wir:{min:1,max:1,muss:[],ohne:[]},sie:[kopie(D().waerter)],zustand:{},schonen:[],basis:D().rechnung.waerter}}}],
   kampf:function(z){var f=BQ.fort(z),t=hart(z,'cart');return form(z,'queen',t?[]:[pfeifer(1,'queen')],t?1:2,{zustand:Object.assign({rasend:1},f?{gefesselt:[f]}:{}),schonen:f?[f]:[]})},
   zugabe:function(z){return{gold:gold(z,D().gold.krone)}}},
  {id:'straight',gerade:1,schritte:[CART],
   kampf:function(z){var f=BQ.fort(z),t=hart(z,'cart'),P=t?[]:[pfeifer(2,'straight')],fremd=kopie(D().fremd),o={},F;if(!f)return form(z,'straight',P.concat([fremd]),t?2:3,o);
    F=form(z,'straight',P.concat([{eigen:f}]),t?2:3,o);F.wahl=[{id:'spare',schonen:[f]},{id:'kill'},{id:'buy',gold:D().gold.frei,sie:P.concat([fremd,wim(F.text+'Fremd')])}];return F},
   zugabe:function(){return{text:'straight'}}}],
 tat:function(z,t){if(t==='cart')return !nacht(z)&&!karren(z);if(t==='theft'||t==='queen')return karren(z);return true},
 verpasst:function(z){var f=BQ.fort(z);if(f)z.bq.r.zug={opfer:0,extra:[{k:'bleibt',name:ruf(z,z.gla.per[f].g.name)}]}},
 danach:function(z,o,zahle){var B=z.bq,f=B.fort|0;      // nicht BQ.fort: Er kann gerade gefallen sein
 
  if(o.was==='cart'){if(!o.ok)return null;if(!hart(z,'cart'))gold(z,o.daten.hart===1?D().gold.karrenHart:D().gold.karren);WEGE.forEach(function(w){if(w!==B.weg)B.r.tat.push(w+'/cart')});return null}      // der Kutscher hat geredet, das gilt für jeden Weg
  if(o.was!=='kampf')return null;var weg=(B.r.zug||{}).was!=='verletzt'?{opfer:0}:{};if(!f)return weg;
  var m=o.leute.filter(function(x){return x.pid===f})[0],p=z.gla.per[f],E=[],name=p?ruf(z,p.g.name):m?m.name:'?';
  if(!p||m&&m.tot){B.fort=0;if(!hart(z,'own'))B.faden.hart.push(ID+':own');E.push({k:'tot',name:name})}
  else if(o.wahl.wahl==='buy'&&B.weg==='straight'){zahle(D().gold.frei);BQ.heim(z);E.push({k:'frei',name:name,gold:D().gold.frei})}
  else if(o.sieger===0){BQ.heim(z);if(B.weg==='flute'){p.g.stats.will=Math.max(wille(z,f),Math.min(99,wille(z,f)+D().wille));p.gv=(p.gv|0)+1;weg.geweckt=1;E.push({k:'wille',name:name,n:D().wille})}else E.push({k:'heim',name:name})}
  else E.push({k:'bleibt',name:name});
  weg.extra=E;return weg}});
if(NODE)module.exports={id:ID,D:D,finger:finger,hund:hund};
})(typeof self!=='undefined'?self:globalThis);
