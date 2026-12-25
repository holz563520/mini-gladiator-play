// WAS DIE DATEI TUT: Boss 10 der Geschichte „The Ten Creditors“: Malchus the Headsman (AT3 Schritt BO19, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen und Liste der Taten: daten/bossquest/scharfrichter.json · Texte: sprache/bossquest/scharfrichter-en.json · Bedienung: bossquest/ablauf.js · Prozess und Köpfe der Zeugen: bossquest/gericht.js · Papier, letzter Brief, Schluss: bossquest/schluss.js.
// Kontakt: ein sauberes Urteil an der Tür. Der stärkste Mann, der kein Unantastbarer ist und keinen Freibrief hat, sitzt ab da in Malchus' Zelle (holt:1, z.bq.fort) und wird in fünf Tagen enthauptet; Malchus selbst bleibt acht Tage in der Stadt.
//  Frei kommt er mit Tidys Schlüssel, mit jedem Kampf gegen Malchus, wie er auch ausgeht (laesstfrei: ein Schlag je Urteil), mit 350 Gold für Tidy, mit Nachgeben oder, im letzten Augenblick, über „last“ = den Richtplatz stürmen,
//  auch ohne Gefangenenzug und Prozess (geheimer Weg, ein Tag Zeit). Nur wer die letzte Frage zweimal ausschlägt, verliert ihn: „scharfrichter:left“. Höchstens ein Mann, danach ist Ruhe, auch wenn Malchus wiederkommt.
//  Ist niemand (mehr) in der Zelle, ist der Lanista selbst angeklagt (Texte …Leer).
// Pflicht auf jedem Weg: „convoy“, sein Gefangenenzug im Gebirge. Zwei Verurteilte, Buchhalter, kämpfen danach bei free und storm mit (mit:[…], bosskampf.js), sterben können sie nicht. Getötete Wachen: Malchus rasend und ein Punkt mehr.
// Wege:
//  acquittal „trial“, „riddle“ (Rätsel Wer lügt? falsch = dieser Weg ist zu). Gottesurteil: Zweikampf vor vollen Rängen, der Angeklagte selbst; kann er nicht stehen, irgendeiner. Zugabe: Freibrief (z.bq.fb), kein Boss kann ihn mehr holen.
//  free      „key“ (nachts mit Tidys Schlüssel, nur erzählt), er ist daheim. Dann kommt Malchus ans Tor: 4 gegen 4, dazu die zwei Buchhalter. Zugabe: Tidy fegt den Hof und findet 3 Gold am Tag (faden.tidy).
//  storm     gerader Weg: „trial“, dann 5 gegen 5 und je offenem Anklagepunkt ein Henkersknecht mehr. Der Angeklagte kniet unbewaffnet am Block, bis einer bei ihm ist. Zugabe: 400 Gold aus der Menge.
// Der Prozess, gericht(z): Vorgelesen wird nur, was in bq.faden.hart steht (dort trägt der Kern jede harte Tat genau dann ein, wenn sie geschah) und in „taten“ bekannt ist, die schwersten zuerst, höchstens vier.
//  Zeugen streichen je einen Punkt: Pell (faden.esel), der alte Richter (faden.richter), Crispins Bettler (mit der Krone gewonnen, also verschont). Wer nichts getan hat, hat keine Anklage und bekommt nach dem Sieg +5 Moral für alle.
// Notausschalter ?bo19=0: Malchus meldet sich nicht, ein Gefangener ist nach dem Laden wieder daheim, Tidy schweigt; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo19=0(?![0-9])/.test(Q))return;
var ID='scharfrichter',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,TAG=12000;
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../daten/bossquest/scharfrichter.json');var x=new XMLHttpRequest();x.open('GET','daten/bossquest/scharfrichter.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function hart(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}
function zugDa(z){return hart(z,'convoy')||BQ.hat(z,'convoy')}      // überfallen, gilt auch, wenn Malchus wiederkommt
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function mann(z,i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead?p:null}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){return mann(z,i)&&z.gla.per[i].g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,name){var v=String(name).split(' ')[0],n=leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length;return n>1?name:v}
function zug(z){return z.bq.r.zug||{}}
function kraft(z,i){var T=mod('AT3TOTENBUCH','totenbuch.js');try{return T.kampfwert(z.gla.per[i].g,true)||0}catch(e){return 0}}
// Kann der Angeklagte kämpfen? Er muss stehen können
function steht(z){var f=BQ.fort(z),p=f&&z.gla.per[f];return p&&!p.ruht&&(p.hp==null?100:p.hp)>=50?f:0}
// Leichte Finger zuerst, angestellte Taschendiebe ganz oben (wie rattenfaenger.js)
function finger(z){var R=mod('AT3DIEBREGELN','diebregeln.js'),P=z.td&&Array.isArray(z.td.P)?z.td.P.map(function(p){return p.pid}):[],f=BQ.fort(z);return leute(z).filter(function(i){return i!==f&&!z.gla.per[i].ruht}).map(function(i){return[P.indexOf(i)>=0?1:0,R?R.werte(z.gla.per[i].g).k:0,i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).slice(0,12).map(function(e){return e[2]})}
function alleMoral(z,n){leute(z).forEach(function(i){var p=mann(z,i),s=p.g.stats;if(!s||s.morale==null)return;s.morale=Math.max(s.morale,Math.min(p.g.caps&&p.g.caps.stats&&p.g.caps.stats.morale||100,s.morale+n));p.gv=(p.gv|0)+1});z.gla.zaehler=(z.gla.zaehler|0)+1}

// ── Das Gericht ── {alle: so viele Taten, punkte:[{k, von: Zeuge oder ''}], zeugen:[…], offen}
function gericht(z){var B=z.bq,T=D().taten.filter(function(k){return B.faden.hart.indexOf(k)>=0}),P=T.slice(0,D().punkte).map(function(k){return{k:k,von:''}}),Z=[],i;
 if(B.faden.esel)Z.push('pell');if(B.faden.richter)Z.push('judge');if(B.fertig.some(function(f){return f.id==='bettelkoenig'&&f.weg==='crown'}))Z.push('rags');
 for(i=0;i<Z.length&&i<P.length;i++)P[P.length-1-i].von=Z[i];return{alle:T.length,punkte:P,zeugen:Z,offen:Math.max(0,P.length-Z.length)}}

// ── Kampfformen ──
function wild(z){return hart(z,'convoy')}
function malchus(k){return{boss:ID,basis:D().malchus[k]}}
function knechte(n,k){var G=D().knechte;return{bande:n,stufe:G.stufe,basis:G.basis[k],namen:G.namen.slice(0,n),waffen:G.waffen.slice(0,n)}}
function buchhalter(z){return zugDa(z)?[Object.assign({bande:2},JSON.parse(JSON.stringify(D().buchhalter)))]:[]}
// k = Zahlen, o.text = Titel und Satz, o.zeile = Gegner und Zeile unter FIGHT
function form(z,k,sie,max,o){var f=BQ.fort(z),F=Object.assign({wir:{min:1,max:max,muss:[],ohne:f?[f]:[]},sie:sie.concat([malchus(k)]),art:max===1?'duell':'gruppe',zustand:{},schonen:[],basis:wild(z)&&D().rechnung[k+'Wild']||D().rechnung[k],text:k,zeile:k},o||{});if(wild(z)){F.zustand.rasend=1;F.hinweis='wild'}return F}
function duell(z){var f=BQ.fort(z),s=steht(z),o={ort:'amphitheater',raenge:1,zeile:'acquittal'};if(s){o.wir={min:1,max:1,muss:[],ohne:[]};o.nur=[s];o.name=z.gla.per[s].g.name}else o.text=f?'acquittalMatt':'acquittalLeer';return form(z,s?'acquittal':'acquittalLeer',[],1,o)}
// weg = storm oder last; mit den Buchhaltern, wenn der Zug überfallen ist
function platz(z,weg){var g=gericht(z),f=BQ.fort(z),s=steht(z),B=buchhalter(z),k='storm'+g.offen+(B.length?'':'Allein');
 return form(z,k,[knechte(D().knechte.immer+g.offen,k)],5,{ort:'amphitheater',text:weg+(s?'':f?'Matt':'Leer'),zeile:'storm'+g.offen,zustand:s?{gefesselt:[s]}:{},schonen:s?[s]:[],mit:B,dazu:[g.offen?g.offen===1?'punkt':'punkte':g.alle?'gestrichen':'rein'].concat(B.length?['buch']:[]),n:g.offen})}

var CONVOY={id:'convoy',ort:'gebirge',gemein:1,form:function(z){if(zugDa(z))return{art:'tat',schon:1};var k=D().convoy,G=D().gold;
 return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,basis:k.basis,namen:k.namen.slice(),waffen:k.waffen.slice()}],karawane:{wagen:k.wagen,ochsen:k.ochsen.slice()},strasse:1,zustand:{},schonen:[],basis:D().rechnung.convoy,wahl:[{id:'rob',gold:G.convoy},{id:'kill',hart:1,gold:G.convoyHart}]}}},
 TRIAL={id:'trial',gemein:1,form:function(z){return Object.assign({art:'prozess'},gericht(z))}};

BQ.melde({id:ID,nr:9,frist:D().frist,raetsel:'zeugen',uhr:1,laesstfrei:1,holt:1,todtat:'left',
 // post: was geschehen ist, als Brief (ludus/schuldenbuch.js) · wer = um wen es geht
 kontakt:function(z){var k={art:z.bq.r.mal>1?'knock':'verdict',dann:'knock',tage:D().tage,zug:5},u=zug(z);if(u.opfer&&u.wer&&(u.was==='tot'||u.was==='verletzt')){k.wer=String(u.wer).split(' ')[0];k.post=u.was==='tot'?'tot':'bett'}return k},
 gefahr:function(z,W,H){var g=z.bq.r.gef,L;
  if(!g){L=W.filter(function(i){return mann(z,i)}).map(function(i){return[z.gla.per[i].ruht?0:1,H&&H.daheim(i)?1:0,kraft(z,i),i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||b[2]-a[2]||a[3]-b[3]});if(!L.length)return null}
  return{pid:g?g.pid:L[0][3],was:'tot',tage:D().tage,ursache:'Enthauptung',abwehr:['key'],rettung:[
   {id:'last',gold:0,geht:function(z){return !!z.bq.r.gef&&z.bq.r.gef.st===2},tu:function(z){var B=z.bq;B.frist=z.tick+TAG;B.r.kt=0;BQ.befehl(z,'bqWeg',{q:(B.nr+1)+'.'+B.r.mal,weg:'last'})}},{id:'yield',gold:0}]}},
 wege:[
  {id:'acquittal',schritte:[CONVOY,TRIAL,{id:'riddle',raetsel:1}],kampf:duell,
   zugabe:function(z){var i=zug(z).frei;if(i&&mann(z,i)){BQ.freibrief(z,i);return{text:'acquittal',name:ruf(z,z.gla.per[i].g.name)}}return{text:'acquittal.leer'}}},
  {id:'free',schritte:[CONVOY,{id:'key',form:function(z){return BQ.fort(z)?{art:'tat',rang:finger(z)}:{art:'tat',schon:1}}}],
   kampf:function(z){var K=z.bq.r.k;return form(z,'free',[knechte(3,'free')],4,{ort:'hof',text:K&&K.ort.id!=='hof'?'freeWeg':'free',mit:buchhalter(z),dazu:['buch']})},
   zugabe:function(z){var neu=!z.bq.faden.tidy;z.bq.faden.tidy=1;return{text:neu?'free':'free.schon'}}},
  {id:'storm',gerade:1,schritte:[CONVOY,TRIAL],kampf:function(z){return platz(z,'storm')},zugabe:function(z){return{gold:gold(z,D().gold.menge),text:'storm'}}},
  // Nur über die letzte Rettung
  {id:'last',geheim:1,geht:function(z){return z.bq.r.gz===1||!!BQ.fort(z)},schritte:[],kampf:function(z){return platz(z,'last')},zugabe:function(z){return{gold:gold(z,D().gold.menge),text:'last'}}}],
 tat:function(z,t){return t!=='key'||z.bq.r.tat.indexOf('free/convoy')>=0},
 verpasst:function(z){var f=BQ.fort(z);if(f)z.bq.r.zug={opfer:0,extra:[{k:'vertagt',name:ruf(z,z.gla.per[f].g.name),gut:1}]}},
 danach:function(z,o){var B=z.bq,f=B.fort|0,E=[],R={},p,m,name;      // nicht BQ.fort: Er kann gerade gefallen sein
  if(o.was==='convoy'){if(!o.ok||zugDa(z)&&BQ.hat(z,'convoy'))return null;if(o.daten.wahl)gold(z,D().gold[o.daten.hart===1?'convoyHart':'convoy']);BQ.merke(z,'convoy');return null}
  if(o.was==='key'){if(f)BQ.heim(z);return null}
  if(o.was!=='kampf')return null;
  if(f){p=mann(z,f);m=o.leute.filter(function(x){return x.pid===f})[0];name=p?ruf(z,p.g.name):m?m.name.split(' ')[0]:'';
   if(!p){if(name)E.push({k:'tot',name:name})}else if(o.sieger===0){R.frei=f;if(B.weg!=='acquittal')E.push({k:'heim',name:name,gut:1})}else E.push({k:'schlag',name:name,gut:1})}
  if(o.sieger===0&&!gericht(z).alle){alleMoral(z,D().moral);E.push({k:'rein',n:D().moral,gut:1})}
  if(f||zug(z).was!=='verletzt')R.opfer=0;R.extra=E;return R}});
if(NODE)module.exports={id:ID,D:D,gericht:gericht,steht:steht};
})(typeof self!=='undefined'?self:globalThis);
