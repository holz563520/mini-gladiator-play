// WAS DIE DATEI TUT: Boss 6 der Geschichte „The Ten Creditors“: Nella the Poisoner (AT3 Schritt BO15, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald sie dran ist.
// Zahlen: daten/bossquest/giftmischerin.json · Texte: sprache/bossquest/giftmischerin-en.json · Bedienung: bossquest/ablauf.js · die immer sichtbare Frist: bossquest/gift-uhr.js.
// Wege:
//  drink     „dinner“: Ein Mann geht hin und trinkt (Rätsel Vier Becher). Richtig: Duell, sie wischt den Dolch vorher ab. Zugabe Nella's Antidote. Falsch: Er ist vergiftet, das Essen ist vorbei (Weg zu).
//            Trinken darf nie ein Unantastbarer (darf), außer alle sind es; dann droht nur das Bett (Regel des Quest-Kerns). Ist eine Schwester tot, lädt sie nicht mehr ein.
//  sisters   Rue, Tansy und Wormwood überfallen, jede an einem anderen Ort, jede hat eine Zutat. Danach Duell mit giftigem Dolch. Zugabe Gegengift, die 90 Gold kommen je Schwester. Getötet: mehr Gold, Nella rasend, steht im Buch der Taten.
//  straight  3 gegen 4: Nella und die Schwestern, alle Klingen giftig. Tote Schwestern fehlen, Nella ist rasend, und auch von uns gehen weniger (2 gegen 3, 2 gegen 2, 1 gegen 1); ausgeraubte humpeln. Zugabe Kochbuch, 150 Gold.
// Vergiftet (r.gef, was 'tot'): drei Tage, je geholter Zutat einer mehr (auch vorher geholte zählen), die dritte heilt ihn, ebenso das Gegengift beim Medicus (150 Gold), Nachgeben und jeder Ausgang des Kampfs mit Nella: Gewinnt sie, gibt sie ihm den Löffel.
//  Jeden Tag sinkt seine Gesundheit (zehrt), über Nacht heilt er nicht. Vor dem Ende kommt die letzte Frage wie bei jedem Boss. Höchstens ein Mann je Boss: Wer danach falsch trinkt, hat nur Bauchweh.
// r.zug: gift = pid des Vergifteten · fall 'gift' | 'frei' (alle Zutaten schon da) | 'matt', sagt der Oberfläche, was der falsche Becher getan hat · opfer, was, wer nach einem Todesfall.
// Tot bleibt tot, auch wenn Nella wiederkommt: bq.faden.hart „giftmischerin:rue“, „:tansy“, „:wormwood“. Notausschalter ?bo15=0: Nella meldet sich nicht; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo15=0(?![0-9])/.test(Q))return;
var ID='giftmischerin',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,TAG=12000,SIS=['rue','tansy','wormwood'];
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/bossquest/giftmischerin.json');var x=new XMLHttpRequest();x.open('GET','daten/bossquest/giftmischerin.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function tot(z,s){return z.bq.faden.hart.indexOf(ID+':'+s)>=0}
function geholt(z,s){return z.bq.r.tat.indexOf('sisters/'+s)>=0}
function lebende(z){return SIS.filter(function(s){return !tot(z,s)})}
function ruf(z,i){var p=z.gla.per[i],n=String(p&&p.g&&p.g.name||'?').slice(0,60),v=n.split(' ')[0],k,m=0;for(k in z.gla.per)if(String(z.gla.per[k].g&&z.gla.per[k].g.name||'').split(' ')[0]===v)m++;return m>1?n:v}
function satt(z,pid,hp){var p=z.gla.per[pid],a;if(!p)return;a=p.hp==null?100:p.hp;if(a<=hp)return;p.hp=hp;p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1}
// Unter dem Siegel: wer nicht trinken darf. Sind alle geschützt, darf jeder (dann droht nur das Bett)
function siegel(z){var S=BQ.geschuetzt(z).leute.concat(z.bq.r.schutz),frei=false,k,p;for(k in z.gla.per){p=z.gla.per[k];if(p.g&&!p.g.dead&&S.indexOf(+k)<0)frei=true}return frei?S.filter(function(x,i){return S.indexOf(x)===i}):[]}

function nella(k){return{boss:ID,basis:D().nella[k]}}
function form(z,text,sie,max,Z,o){if(lebende(z).length<3)Z.rasend=1;return Object.assign({wir:{min:1,max:max,muss:[],ohne:[]},sie:sie,art:sie.length===1&&max===1?'duell':'gruppe',ort:'busch',zustand:Z,schonen:[],basis:D().rechnung[text],text:text},o||{})}
function schwester(id){return{id:id,ort:D().ueberfall[id].ort,wieder:1,form:function(z){if(tot(z,id))return{art:'tat',schon:1};var u=D().ueberfall[id],G=D().gold,f=kopie(D().schwestern.figuren[SIS.indexOf(id)]);
 return{art:'gruppe',wir:{min:1,max:u.trupp,muss:[],ohne:[]},sie:[{bande:u.namen.length,stufe:u.stufe,namen:u.namen.slice(),waffen:u.waffen.slice(),figuren:[f]}],zustand:{},schonen:[],basis:D().rechnung[id],wahl:[{id:'rob',gold:G.rob},{id:'kill',hart:1,gold:G.kill}]}}}}

BQ.melde({id:ID,nr:5,frist:D().frist,raetsel:'becher',uhr:1,
 kontakt:function(z){var k={art:z.bq.r.mal>1?'knock':'letter',dann:'knock',tage:D().frist,zug:12},u=z.bq.r.zug||{},g=z.bq.r.gef;if(g&&z.gla.per[g.pid])k.wer=ruf(z,g.pid);else if(u.opfer&&u.wer){k.wer=String(u.wer).split(' ')[0];k.post=u.was==='tot'?'tot':'bett'}return k},
 darf:function(z,pid){return siegel(z).indexOf(pid)<0},
 // Nur wer aus dem falschen Becher getrunken hat, und nur, solange noch Zutaten fehlen
 gefahr:function(z,W){var u=z.bq.r.zug||{};if(!u.gift||u.fall!=='gift'||W.indexOf(u.gift)<0)return null;
  return{pid:u.gift,was:'tot',tage:D().gift+SIS.filter(function(s){return geholt(z,s)}).length,ursache:'Dinner with Nella',abwehr:[],rettung:[{id:'antidote',gold:D().gold.gegengift}]}},
 falsch:function(z,o){var n=SIS.filter(function(s){return geholt(z,s)}).length,B=z.bq,fall=B.r.gz?'matt':n===3?'frei':'gift';B.r.zug=Object.assign({},B.r.zug||{},{gift:o.pid,fall:fall});if(fall==='matt'){B.r.zug.hp=D().matt;satt(z,o.pid,D().matt)}if(fall==='gift')satt(z,o.pid,D().zehrt[0]);return true},
 zehrt:function(z,g){var H=D().zehrt,r=g.rest;satt(z,g.pid,r>2*TAG?H[0]:r>TAG?H[1]:r>0?H[2]:H[3])},
 wege:[
  {id:'drink',geht:function(z){return lebende(z).length===3?true:'trauer'},schritte:[{id:'dinner',raetsel:1,form:function(z){return{siegel:siegel(z)}}}],
   kampf:function(z){return form(z,'drink',[nella('drink')],1,{})},
   zugabe:function(z){z.bq.faden.gegengift=1;return{text:'drink'}}},
  {id:'sisters',schritte:SIS.map(schwester),
   kampf:function(z){var k=lebende(z).length<3?'sistersHart':'sisters';return form(z,k,[nella(k)],1,{gift:1})},
   zugabe:function(z){z.bq.faden.gegengift=1;return{text:'sisters'}}},
  {id:'straight',gerade:1,schritte:[],
   kampf:function(z){var L=lebende(z),n=L.length,S=D().schwestern,m=L.filter(function(s){return geholt(z,s)}),k='straight'+(n<3?n:''),I=L.map(function(s){return SIS.indexOf(s)}),Z={gift:'alle'},w=function(a){return I.map(function(i){return a[i]})};
    var q=m.length===3?'straightMatt':k;if(m.length)Z.angebissen=m.map(function(s){return'b'+L.indexOf(s)});
    return form(z,k,(n?[{bande:n,stufe:S.stufe[q],basis:S.basis[q],namen:w(S.namen),waffen:w(S.waffen),figuren:kopie(w(S.figuren))}]:[]).concat([nella(q)]),n===3?3:n?2:1,Z,{basis:D().rechnung[q]})},
   zugabe:function(z){return{text:'straight',gold:gold(z,D().gold.kochbuch)}}}],
 danach:function(z,o){var B=z.bq,g=B.r.gef,n;
  if(o.was==='kampf'){if(!g||!z.gla.per[g.pid])return null;B.r.gz=1;return{extra:[{k:o.sieger===0?'geheilt':'loeffel',name:ruf(z,g.pid)}]}}      // Wie es auch ausgeht: Danach ist er das Gift los
  if(SIS.indexOf(o.was)<0||!o.ok)return null;if(!tot(z,o.was))gold(z,o.daten.hart===1?D().gold.kill:D().gold.rob);
  if(!g||g.st===3)return null;n=SIS.filter(function(s){return s!==o.was&&geholt(z,s)}).length+1;
  if(n===3){g.abw=[o.was];return null}      // der Quest-Kern nimmt die Gefahr damit gleich für immer weg
  g.bis=Math.max(g.bis,z.tick)+TAG;B.frist=Math.max(B.frist,g.bis);g.st=1;return null}});
if(NODE)module.exports={id:ID,D:D,SIS:SIS};
})(typeof self!=='undefined'?self:globalThis);
