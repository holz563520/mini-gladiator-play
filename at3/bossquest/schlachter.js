// WAS DIE DATEI TUT: Boss 9 der Geschichte „The Ten Creditors“: Gorb the Butcher (AT3 Schritt BO18, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/schlachter.json · Texte: sprache/bossquest/schlachter-en.json · Bedienung: bossquest/ablauf.js · die immer sichtbare Frist: bossquest/gift-uhr.js.
// Kontakt: ein Korb Würste, in einer steckt der Ring des letzten Gefallenen (Totenbuch); gibt es keinen, der eines Bettlers.
// Die Gefahr hat zwei Stufen:
//  1 „weg“: Ab der zweiten Nacht, 22 Uhr, holen seine Gesellen einen Verletzten aus dem Medicus (wer dort liegt, nie ein Unantastbarer; steht einen ganzen Tag vorher im Buch). Steht er vorher auf, ist er sicher, dann droht es dem Nächsten.
//    Bis zu drei Wachen vorher einteilen, oder in der Nacht zwei Mann wecken: Kampf im eigenen Hof (wache, Kern bqWache und bqNacht). Gewonnen = Sie kommen nie wieder. Drei Schweine (200 Gold) gehen auch.
//  2 „tot“: Der Verschwundene lebt noch drei Tage (z.bq.fort, uhr:1). Frei kommt er mit jedem Kampf gegen Gorb, wie er auch ausgeht (laesstfrei), mit drei Schweinen, mit Nachgeben oder „storm“ = den Keller stürmen, auch ohne Rätsel
//    (geheimer Weg, 4 gegen 5, ein Tag Zeit). Nur wer die letzte Frage zweimal ausschlägt, bekommt ihn geliefert: „schlachter:left“.
//  Höchstens ein Mann, danach ist Ruhe, auch wenn Gorb wiederkommt. Sind alle geschützt, droht nur Bettruhe (Regel des Kerns).
// Wege, vor jedem Pflicht: „ranch“, der Rinderhof der Zunft. Einmal geschafft, gilt er für alle Wege und bis zum Ende von Gorb.
//  cellar   „book“ (Rätsel Lieferbuch; falsch = Gorb ist gewarnt, ein Mann mehr bei ihm, morgen ein neues Buch). 4 gegen 4, der Verschwundene kämpft mit, wenn er stehen kann (gefesselt aus bosskampf.js), sterben kann er dort nicht.
//           Zugabe: der Befreite +4 Schmerz; war niemand fort, bringt das Lieferbuch 90 Gold.
//  duchess  „sow“ (nachts die Sau holen, nur erzählt), dann Duell. Vorher wählen: keep (faden.duchess, frisst die Küchenabfälle, 2 Gold am Tag) oder back (100 Gold).
//  guild    gerader Weg: 4 gegen 5, Gorb, Brisket, Tripe, Mince und ein Geselle. Freiwillig vorher jeden Meister einzeln überfallen, je einer weniger, je 70 Gold (getötet 120).
// Wer jemanden tötet (Hof oder Meister), macht Gorb rasend. Tot bleibt tot: bq.faden.hart „schlachter:ranch“, „:brisket“, „:tripe“, „:mince“, dazu „:left“, daraus liest später auch Malchus vor.
// Notausschalter ?bo18=0: Gorb meldet sich nicht, ein Verschwundener ist nach dem Laden wieder daheim, Duchess schweigt; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo18=0(?![0-9])/.test(Q))return;
var ID='schlachter',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,TAG=12000,ZUNFT=['brisket','tripe','mince'];
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/bossquest/schlachter.json');var x=new XMLHttpRequest();x.open('GET','daten/bossquest/schlachter.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hart(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}
function erl(z,k){return hart(z,k)||BQ.hat(z,k)}      // gilt auch, wenn Gorb wiederkommt
function wild(z){return ['ranch'].concat(ZUNFT).some(function(k){return hart(z,k)})}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function mann(z,i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead?p:null}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){return mann(z,i)&&z.gla.per[i].g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,name){var v=String(name).split(' ')[0],n=leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length;return n>1?name:v}
function zug(z){return z.bq.r.zug||{}}
// Liegt er im Medicus? Wie dort (krankenhaus.js); ohne Medicus, wer schwer verletzt ist
function liegt(z,i){var p=mann(z,i),K=mod('AT3KH','krankenhaus.js');if(!p||z.bq.fort===i)return false;return !!p.ruht||(p.hp==null?100:p.hp)<50||!!K&&K.imBett(z,i)>=0}
function hp(z,i){var p=z.gla.per[i];return p.hp==null?100:p.hp}
// Kann der Verschwundene mitkämpfen? Er muss stehen können
function steht(z){var f=BQ.fort(z);return f&&!z.gla.per[f].ruht&&hp(z,f)>=50?f:0}
// Leichte Finger zuerst, angestellte Taschendiebe ganz oben (wie rattenfaenger.js)
function finger(z){var R=mod('AT3DIEBREGELN','diebregeln.js'),P=z.td&&Array.isArray(z.td.P)?z.td.P.map(function(p){return p.pid}):[],f=BQ.fort(z);return leute(z).filter(function(i){return i!==f&&!z.gla.per[i].ruht}).map(function(i){return[P.indexOf(i)>=0?1:0,R?R.werte(z.gla.per[i].g).k:0,i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).slice(0,12).map(function(e){return e[2]})}
// Der letzte Gefallene, dessen Ring in der Wurst steckt
function ring(z){var t=z.tb&&z.tb.t||[],i;for(i=t.length-1;i>=0;i--)if(t[i]&&t[i].n&&t[i].n!=='?')return String(t[i].n).slice(0,60);return''}
// Die nächste 22 Uhr, die mindestens einen ganzen Tag entfernt ist
function nacht(z){var u=D().uhr,b=Math.floor(z.tick/TAG)*TAG+u;while(b<z.tick+TAG)b+=TAG;return b}

// ── Kampfformen ──
function gesellen(n,k,ab){var G=D().gesellen,a=ab||0;return{bande:n,stufe:G.stufe[k]||G.stufe.sonst,basis:G.basis[k],namen:G.namen.slice(a,a+n),waffen:G.waffen.slice(a,a+n)}}
function meister(L,k){var M=D().meister,w=function(a){return L.map(function(m){return a[ZUNFT.indexOf(m)]})};return{bande:L.length,stufe:M.stufe[k],basis:M.basis[k],namen:w(M.namen),waffen:w(M.waffen),figuren:kopie(w(M.figuren))}}
function gorb(z,k){return{boss:ID,basis:D().gorb[k]+(wild(z)?D().wild:0)}}
// k = Zahlen, text = Titel und Satz, zeile = Gegner und Zeile unter FIGHT
function form(z,k,sie,max,o){var f=BQ.fort(z),F=Object.assign({wir:{min:1,max:max,muss:[],ohne:f?[f]:[]},sie:sie.concat([gorb(z,k)]),art:max===1?'duell':'gruppe',ort:'friedhof',zustand:{},schonen:[],basis:wild(z)&&D().rechnung[k+'Wild']||D().rechnung[k],text:k,zeile:k},o||{});if(wild(z)){F.zustand.rasend=1;F.hinweis='wild'}return F}
// Im Keller: n Gesellen und Gorb, der Verschwundene mitten unter ihnen
function keller(z,k,n,text){var f=BQ.fort(z),s=steht(z);return form(z,s?k+'Mit':k,[gesellen(n,s?k+'Mit':k)],4,{text:text+(s?'':f?'Matt':'Leer'),zeile:k,zustand:s?{gefesselt:[s]}:{},schonen:s?[s]:[]})}
function da(z){return ZUNFT.filter(function(m){return !erl(z,m)&&z.bq.r.tat.indexOf('guild/'+m)<0})}

var RANCH={id:'ranch',ort:'cattle-ranch',gemein:1,form:function(z){if(erl(z,'ranch'))return{art:'tat',schon:1};var h=D().hof,G=D().gold;
 return{art:'gruppe',wir:{min:1,max:h.trupp,muss:[],ohne:[]},sie:[{bande:h.bande,stufe:h.stufe,basis:h.basis,namen:h.namen.slice(),waffen:h.waffen.slice()}],zustand:{},schonen:[],basis:D().rechnung.hof,wahl:[{id:'rob',gold:G.hof},{id:'kill',hart:1,gold:G.hofHart}]}}};
function ueberfall(m){return{id:m,ort:D().ueberfall[m].ort,frei:1,form:function(z){if(erl(z,m))return null;var u=D().ueberfall[m],G=D().gold,M=meister([m],'guild4');
 return{art:'gruppe',wir:{min:1,max:u.trupp,muss:[],ohne:[]},sie:[{bande:2,stufe:u.stufe,basis:u.basis,namen:[M.namen[0],u.geselle],waffen:[M.waffen[0],'club'],figuren:[M.figuren[0]]}],zustand:{},schonen:[],basis:D().rechnung[m],wahl:[{id:'rob',gold:G.meister},{id:'kill',hart:1,gold:G.meisterHart}]}}}}

BQ.melde({id:ID,nr:8,frist:D().frist,raetsel:'lieferbuch',uhr:1,laesstfrei:1,todtat:'left',
 wache:{was:'weg',max:D().wache,spaet:D().spaet,ort:'hof',uhr:D().uhr,form:function(z,n){n=Math.max(1,Math.min(3,n));return{art:'gruppe',sie:[gesellen(n,'nacht'+n)],zustand:{},schonen:[],basis:D().rechnung['nacht'+n]}}},
 // post: was geschehen ist, als Brief (ludus/schuldenbuch.js) · wer = um wen es geht
 kontakt:function(z){var k={art:z.bq.r.mal>1?'knock':'basket',dann:'knock',tage:D().frist,zug:12},u=zug(z),f=BQ.fort(z),t=ring(z);if(t)k.tote=t;else k.bettler='one of Crispin\'s beggars';
  if(f){k.wer=ruf(z,z.gla.per[f].g.name);k.post='weg'}else if(u.opfer&&u.wer&&(u.was==='tot'||u.was==='verletzt')){k.wer=String(u.wer).split(' ')[0];k.post=u.was==='tot'?'tot':'bett'}return k},
 gefahr:function(z,W){var B=z.bq,g=B.r.gef,f=BQ.fort(z),L;
  if(g?g.was==='tot':f)return W.indexOf(f)<0?null:{pid:f,was:'tot',tage:D().tage,ursache:'Delivered by Gorb',abwehr:[],rettung:[
   {id:'storm',gold:0,geht:function(z){return leute(z).some(function(i){return i!==f&&!z.gla.per[i].ruht})},tu:function(z){var B=z.bq;B.frist=z.tick+TAG;B.r.kt=0;BQ.befehl(z,'bqWeg',{q:(B.nr+1)+'.'+B.r.mal,weg:'storm'})}},{id:'yield',gold:0}]};
  L=W.filter(function(i){return liegt(z,i)}).sort(function(a,b){return hp(z,a)-hp(z,b)||a-b});if(!L.length)return null;
  return{pid:L[0],was:'weg',bis:nacht(z),ursache:'Night at the infirmary',abwehr:[],rettung:[{id:'guard',gold:0,wache:1}]}},
 // Jede Stunde: Wer aufgestanden ist oder inzwischen zu den Unantastbaren zählt, ist nicht mehr in Gefahr; der Kern sucht gleich den Nächsten, mit neuer Frist
 stunde:function(z){var B=z.bq,g=B.r.gef;if(!g||g.was!=='weg'||g.st!==1||g.mild)return;if(mann(z,g.pid)&&liegt(z,g.pid)&&BQ.geschuetzt(z).leute.indexOf(g.pid)<0)return;B.r.gef=null;B.opfer=0;delete B.r.wa},
 schlag:function(z,pid){if(BQ.verschleppe(z,pid))z.bq.r.gz=0},
 wege:[
  {id:'cellar',schritte:[RANCH,{id:'book',raetsel:1,neu:1}],
   kampf:function(z){var w=z.bq.r.rv?1:0,F=keller(z,w?'cellarPlus':'cellar',w?4:3,'cellar');if(w)F.hinweis=F.hinweis?'beides':'gewarnt';return F},
   zugabe:function(z){return zug(z).befreit?{text:'cellar'}:{gold:gold(z,D().gold.buch),text:'cellar.leer'}}},
  {id:'duchess',schritte:[RANCH,{id:'sow',form:function(z){return{art:'tat',rang:finger(z)}}}],
   kampf:function(z){return form(z,'duchess',[],1,{ort:'sheep-farm',wahl:[{id:'keep'},{id:'back',gold:D().gold.sau}]})},
   zugabe:function(z){if(zug(z).sau==='back')return{gold:gold(z,D().gold.sau),text:'duchess.back'};z.bq.faden.duchess=1;return{text:'duchess'}}},
  {id:'guild',gerade:1,schritte:[RANCH].concat(ZUNFT.map(ueberfall)),
   kampf:function(z){var L=da(z),k='guild'+(L.length+1);return form(z,k,(L.length?[meister(L,k)]:[]).concat([gesellen(1,k)]),4)},
   zugabe:function(z){return{text:da(z).length===3?'guild.ganz':'guild'}}},
  // Nur über die letzte Rettung: den Keller stürmen, ohne das Buch gelesen zu haben
  {id:'storm',geheim:1,geht:function(z){return !!BQ.fort(z)},schritte:[],kampf:function(z){return keller(z,'storm',4,'storm')},zugabe:function(){return{text:'storm'}}}],
 tat:function(z,t){if(t==='ranch')return true;if(t==='sow')return z.bq.r.tat.indexOf('duchess/ranch')>=0;return !erl(z,t)},
 verpasst:function(z){var f=BQ.fort(z);if(f)z.bq.r.zug={opfer:0,extra:[{k:'gelangweilt',name:ruf(z,z.gla.per[f].g.name)}]}},
 danach:function(z,o){var B=z.bq,f=B.fort|0,p,m,E=[],R={},name,s;      // nicht BQ.fort: Er kann gerade gefallen sein
  if(o.was==='ranch'||ZUNFT.indexOf(o.was)>=0){if(!o.ok||erl(z,o.was))return null;s=o.was==='ranch'?'hof':'meister';gold(z,D().gold[o.daten.hart===1?s+'Hart':s]);BQ.merke(z,o.was);return null}
  if(o.was!=='kampf')return null;if(o.sieger===0&&B.weg==='duchess')R.sau=o.wahl.wahl==='back'?'back':'keep';
  if(!f){if(zug(z).was!=='verletzt')R.opfer=0;R.extra=E;return R}
  R.opfer=0;p=mann(z,f);m=o.leute.filter(function(x){return x.pid===f})[0];name=p?ruf(z,p.g.name):m?m.name.split(' ')[0]:'';if(!p){if(name)E.push({k:'tot',name:name})}
  else if(o.sieger===0){if(B.weg==='cellar'){s=p.g.stats;s.pain=Math.max(+s.pain||0,Math.min(99,(+s.pain||0)+D().schmerz));p.gv=(p.gv|0)+1;R.befreit=1;E.push({k:'schmerz',name:name,n:D().schmerz,gut:1})}else E.push({k:'heim',name:name,gut:1})}
  else E.push({k:'rutsche',name:name});
  R.extra=E;return R}});
if(NODE)module.exports={id:ID,D:D,ZUNFT:ZUNFT,liegt:liegt,ring:ring};
})(typeof self!=='undefined'?self:globalThis);
