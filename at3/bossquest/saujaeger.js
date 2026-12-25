// WAS DIE DATEI TUT: Boss 8 der Geschichte „The Ten Creditors“: Harl the Boar Hunter (AT3 Schritt BO17, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald er dran ist.
// Zahlen: daten/bossquest/saujaeger.json · Texte: sprache/bossquest/saujaeger-en.json · Bedienung: bossquest/ablauf.js · Tiere: bosstier.js (kein Tier stirbt im Kampf, geschützte Bestien nie).
// Das Schild IN SEASON: Der beste Mann, der kein Unantastbarer ist, trägt es (gefahr 'jagd', drei Tage). Weg ist die Gefahr mit: Mother tot · Schild umgehängt („bait“) · Strafgeld 200 (dazu drei Tage mehr) · Sieg oder Niederlage gegen Harl.
//  Läuft die Frist ab, steht die letzte Frage: „rescue“ = zwei Mann gehen hinterher, er kann nicht sterben · „pay“ · nichts tun = er läuft allein. Beides stellt den geheimen Weg „alone“ ein: er allein gegen Harl und zwei Hunde.
//  Wer ihn allein laufen ließ, wird nach der Hälfte des Kampfs noch einmal gefragt (bosstier.js rettung). Nur zweimal Nein und verloren heißt tot. Nie ein Geschützter, nie unter drei Leuten. Verstreicht der Kampftag, kommt er verletzt heim.
//  Sind alle geschützt, droht nur eine Verletzung (Regel des Kerns).
// Wege:
//  hunt    „trail“ (Rätsel vier Fährten; falsch = Fallgrube, morgen neu; Molar streicht eine falsche), freiwillig „pack“: bis zu drei eigene Hunde gegen Sit, Stay und Fetch. Gewonnen = Duell, sonst stehen zwei Hunde neben ihm und wir sind zu zweit.
//          Zugabe Harl's Horn (faden.horn): eigene Hunde sind jeden Morgen ausgeruht (tiertraining.js).
//  lodge   gerader Weg: Harl, zwei Beaters und zwei Hunde gegen drei. Freiwillig vorher „lodge“: die Jagdhütte überfallen. Ausgeraubt oder getötet, danach fehlen die Beaters und ein Hund, 2 gegen 2; getötet ist Harl rasend.
//  mother  „sow“: ein Mann gegen ihre zwei Hunde; ihr Ende wird nur erzählt (Regel 4). Harl vergisst die Jagd und kommt allein, rasend. Zugabe Sunday Roast.
//  decoy   „bait“: einem anderen, nicht geschützten Mann das Schild umhängen. Er beginnt mitten zwischen Harl und drei Beaters, zwei Mann kommen dazu. Nach dem Überfall auf die Hütte steht nur noch ein Neffe neben Harl, dafür ist nur einer von uns dabei.
// Tot bleibt tot, auch wenn Harl wiederkommt: bq.faden.hart „saujaeger:lodge“, „:sow“ (Mother), „:decoy“, dazu „:left“ (im Wald gelassen), daraus liest später auch Malchus vor.
// Notausschalter ?bo17=0: Harl meldet sich nicht, das Horn schweigt; ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo17=0(?![0-9])/.test(Q))return;
var ID='saujaeger',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,HL=null,TAG=12000;
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/saujaeger.json'))}
function BT(){var B=mod('AT3BOSSTIER','bosstier.js');if(B)B.welt(BQ);return B}      // muss vor dem ersten Tierkampf im Weltkern liegen, sonst wird kein Tier gebucht
BT();
function hart(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function mann(z,i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead?p:null}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){return mann(z,i)&&z.gla.per[i].g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,name){var v=String(name).split(' ')[0],n=leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length;return n>1?name:v}
function kraft(z,i){var T=mod('AT3TOTENBUCH','totenbuch.js');try{return T.kampfwert(z.gla.per[i].g,true)||0}catch(e){return 0}}
function beste(z,L){return L.map(function(i){return[z.gla.per[i].ruht?0:1,kraft(z,i),i]}).sort(function(a,b){return b[0]-a[0]||b[1]-a[1]||a[2]-b[2]}).map(function(e){return e[2]})}
// Hunde: bis zur ersten Hatz stehen die Starthunde nur als Rechnung aus dem Seed da (wie zahnlos.js)
function start(z){var DW=mod('AT3DWI','dealwithit.js');if(!z.gla||!z.gla.zg||!z.wg||!DW||!DW.zwinger)return null;HL=HL||hol('daten/handlungen.json').hunde.spiel;return DW.zwinger(null,HL,z.wg.seed>>>0).map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),d.seed>>>0||1,Math.max(0,Math.min(6,d.stufe|0)),0,0]})}
function hunde(z){var B=BT(),w=z,s;if(!B)return[];if(!(z.dwi&&Array.isArray(z.dwi.zw))&&(s=start(z)))w=Object.assign({},z,{dwi:Object.assign({},z.dwi||{},{zw:s})});return B.tiere(w).hunde}
function molar(z){return !!z.bq.faden.molar&&!!z.dwi&&Array.isArray(z.dwi.zw)&&z.dwi.zw.some(function(e){return e[0]==='bq-molar'})}

// ── Wer trägt das Schild ──
function zug(z){return z.bq.r.zug||{}}
function gejagt(z){var u=zug(z),i=u.jagd||(u.was==='jagd'?u.opfer:0);return i&&mann(z,i)?i:0}      // die einsame Jagd läuft
function koeder(z){var i=zug(z).koeder;return i&&mann(z,i)?i:0}
function schuetzt(z){return BQ.geschuetzt(z).leute}
function freie(z){var S=schuetzt(z),g=z.bq.r.gef;return leute(z).filter(function(i){return S.indexOf(i)<0&&!z.gla.per[i].ruht&&!(g&&g.pid===i)})}
function ruhig(z){return !z.bq.r.gz&&!hart(z,'sow')}      // hängt noch ein Schild oder käme eins?
function traeger(z){var g=z.bq.r.gef,L;if(g)return g.pid;if(!ruhig(z)||z.bq.st!==1)return 0;L=leute(z);var S=schuetzt(z),F=L.filter(function(i){return S.indexOf(i)<0});return beste(z,F.length?F:L)[0]||0}
// Die einsame Jagd: mit = zwei Mann gehen von Anfang an hinterher. Die Frist reicht genau einen Tag, der Kampf ist sofort fällig
function einsam(z,i,mit){var B=z.bq;B.r.zug=Object.assign({},B.r.zug||{},{jagd:i,mit:mit?1:0});B.frist=z.tick+TAG;B.r.kt=0;BQ.befehl(z,'bqWeg',{q:(B.nr+1)+'.'+B.r.mal,weg:'alone'})}
// Der Rettungstrupp: die zwei Besten, die keine Unantastbaren sind (die lässt man nachts nicht vor die Tür), sonst eben die
function helfer(z,i){var S=schuetzt(z),L=beste(z,leute(z).filter(function(p){return p!==i&&!z.gla.per[p].ruht}));return L.filter(function(p){return S.indexOf(p)<0}).concat(L.filter(function(p){return S.indexOf(p)>=0})).slice(0,2)}

// ── Kampfformen ──
function ueberfallen(z){return hart(z,'lodge')||z.bq.r.tat.indexOf('lodge/lodge')>=0}
function wild(z){return hart(z,'lodge')||hart(z,'sow')}
function harl(k,w){var H=D().harl;return{boss:ID,basis:w&&H[k+'Wild']||H[k]}}
function rudel(n,k){return{tier:'harl',n:n,stufe:D().meute[k||'boss']}}
function neffe(){var N=D().neffe;return{bande:1,stufe:N.stufe,namen:N.namen,waffen:N.waffen}}
function treiber(n,k){var T=D().treiber;return{bande:n,stufe:T.stufe[k],namen:T.namen,waffen:T.waffen}}
function form(z,k,sie,max,o){var w=wild(z)||k==='mother',R=D().rechnung,F=Object.assign({wir:{min:1,max:max,muss:[],ohne:[]},sie:sie.concat([harl(k,w)]),art:max===1&&!sie.length?'duell':'gruppe',ort:'wald2',zustand:{},schonen:[],basis:k==='mother'?R.motherBoss:w&&R[k+'Wild']||R[k],text:k},o||{});
 if(w){F.zustand.rasend=1;if(k!=='mother')F.hinweis='wild'}return F}
function geht(z){return gejagt(z)?'jagd':true}

BQ.melde({id:ID,nr:7,frist:D().frist,raetsel:'faehrten',
 // schild:1 = über dem Gesicht des Bedrohten hängt IN SEASON (ludus/schuldenbuch.js)
 kontakt:function(z){var i=traeger(z),k={art:i?'sign':'knock',dann:'knock',tage:D().frist,zug:4};if(i){k.wer=ruf(z,z.gla.per[i].g.name);k.schild=1}if(molar(z))k.molar='Molar';return k},
 hinweise:function(z){return molar(z)?1:0},
 // Ein guter Mann, nie ein Geschützter. Nur gleich zu Beginn: Wer später dazukommt, trägt keins
 gefahr:function(z,W){var B=z.bq,L;if(hart(z,'sow')||!B.r.gef&&(B.weg||B.r.tat.length))return null;L=W.filter(function(i){return mann(z,i)});if(!L.length)return null;
  return{pid:beste(z,L)[0],was:'jagd',tage:D().frist,ursache:'Stuffed',abwehr:['sow','bait'],rettung:[
   {id:'rescue',gold:0,geht:function(z){return !!z.bq.r.gef&&z.bq.r.gef.st===2},tu:function(z,i){einsam(z,i,1)}},
   {id:'pay',gold:D().gold.straf,tu:function(z){z.bq.frist=Math.max(z.bq.frist,z.tick)+D().mehr*TAG}}]}},
 schlag:function(z,i){einsam(z,i,0)},
 wege:[
  {id:'hunt',geht:geht,schritte:[{id:'trail',raetsel:1,neu:1},{id:'pack',ort:'charcoal',frei:1,form:function(z){var H=hunde(z),n=ueberfallen(z)?1:D().meute.pack.n;if(!H.length)return null;
    return{art:'hunde',max:3,sie:[{tier:'harl',n:n,stufe:D().meute.pack.stufe}],hunde:H.map(function(h){return{id:h.id,name:h.name,hp:h.hp,geht:h.geht,grund:h.grund,klasse:h.klasse,sorte:h.sorte,seed:h.seed,stufe:h.stufe}})}}}],
   kampf:function(z){if(z.bq.r.tat.indexOf('hunt/pack')>=0)return form(z,'hunt',[],1);return ueberfallen(z)?form(z,'huntHalb',[rudel(1,'halb')],2):form(z,'huntPack',[rudel(2)],2)},
   zugabe:function(z){var neu=!z.bq.faden.horn;z.bq.faden.horn=1;return{text:neu?'hunt':'hunt.schon'}}},
  {id:'lodge',gerade:1,schritte:[{id:'lodge',ort:'hunter',frei:1,form:function(z){if(ueberfallen(z))return null;var h=D().huette,T=D().treiber,G=D().gold;return{art:'gruppe',wir:{min:1,max:h.trupp,muss:[],ohne:[]},sie:[{bande:h.bande,stufe:h.stufe,namen:T.namen,waffen:T.waffen}],zustand:{},schonen:[],basis:D().rechnung.huette,wahl:[{id:'rob',gold:G.huette},{id:'kill',hart:1,gold:G.huetteHart}]}}}],
   kampf:function(z){return ueberfallen(z)?form(z,'lodge',[rudel(1,'halb')],2):form(z,'straight',[treiber(2,'straight'),rudel(2)],3)},
   zugabe:function(z){return ueberfallen(z)?{text:hart(z,'lodge')?'lodge.leer':'lodge.raub'}:{gold:gold(z,D().gold.felle)}}},
  {id:'mother',geht:geht,schritte:[{id:'sow',ort:'trapper',hart:1,form:function(z){if(hart(z,'sow'))return{art:'tat',schon:1};return{art:'duell',wir:{min:1,max:1,muss:[],ohne:[]},sie:[{tier:'mother',stufe:D().meute.mother}],zustand:{},schonen:[],basis:D().rechnung.mother}}}],
   kampf:function(z){return form(z,'mother',[],1,{ort:'heim'})},
   zugabe:function(z){leute(z).forEach(function(i){moral(z,i,D().braten)});return{n:D().braten}}},
  {id:'decoy',hart:1,geht:function(z){return gejagt(z)?'jagd':koeder(z)||freie(z).length?true:'kein.mann'},schritte:[{id:'bait',form:function(z){return{art:'tat',nur:freie(z)}}}],
   kampf:function(z){var k=koeder(z),o=ueberfallen(z),F=form(z,o?'decoyOhne':'decoy',[o?neffe():treiber(3,'decoy')],(o?1:2)+(k?0:1));if(k){F.zustand.mitten=[k];F.wir.ohne=[k];F.name=z.gla.per[k].g.name}else F.text+='Leer';return F},
   zugabe:function(z){return{gold:gold(z,D().gold.koeder)}}},
  // Nur über die letzte Frage. mit = Sie sind schon unterwegs, dann fragt niemand mehr
  {id:'alone',geheim:1,geht:function(z){return !!gejagt(z)},schritte:[],
   kampf:function(z){var i=gejagt(z),H=i?helfer(z,i):[],mit=zug(z).mit;return form(z,'alone',[rudel(2,'alone')],1,Object.assign({nur:i?[i]:[],helfer:H,rettung:mit?'ja':'',schonen:i&&(mit||!H.length)?[i]:[],name:i?z.gla.per[i].g.name:''},mit?{text:'aloneMit',basis:D().rechnung.aloneMit}:{}))},
   zugabe:function(){return{text:'alone'}}}],
 tat:function(z,t,d){var DW,s;if(t==='lodge')return !ueberfallen(z);if(t==='bait')return freie(z).indexOf(d.pid)>=0;
  if(t==='pack'&&!(z.dwi&&Array.isArray(z.dwi.zw))&&(s=start(z))){DW=mod('AT3DWI','dealwithit.js');if(!z.dwi)z.dwi=DW.neu();z.dwi.zw=s;z.gla.zaehler=(z.gla.zaehler|0)+1}return true},
 // Falsche Fährte, Fallgrube. pay = Leiter kaufen, sonst (auch wer die Frage offen lässt) klettert er selbst heraus. Kein Bett, nur Beulen
 falsch:function(z,o,zahle){var p=mann(z,o.pid);if(!p)return true;if(o.wahl==='pay'){zahle(D().gold.leiter);return true}if(o.wahl!=='climb'&&o.wahl!=='run')return false;
  p.hp=Math.max(5,Math.min(p.hp==null?100:p.hp,D().grube));p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1;return true},
 // Der Tag der einsamen Jagd ist um, ohne dass jemand hingesehen hat: Er lebt
 verpasst:function(z){var i=gejagt(z);if(!i)return;var n=ruf(z,z.gla.per[i].g.name);BQ.verletze(z,i);z.bq.r.zug={opfer:0,extra:[{k:'gelaufen',name:n}]}},
 danach:function(z,o){var B=z.bq,E=[],i,n,m;
  if(o.was==='lodge'){if(o.ok)gold(z,o.daten.hart===1?D().gold.huetteHart:D().gold.huette);return null}
  if(o.was==='bait')return{koeder:o.daten.pid};
  if(o.was!=='kampf')return null;
  if(B.weg==='decoy'&&(i=zug(z).koeder)){m=o.leute.filter(function(x){return x.pid===i})[0];n=mann(z,i)?ruf(z,z.gla.per[i].g.name):m?m.name.split(' ')[0]:'';if(n)E.push({k:mann(z,i)?'stumm':'koederTot',name:n})}
  if(B.weg==='alone'){i=zug(z).jagd||zug(z).opfer;m=o.leute.filter(function(x){return x.pid===i})[0];n=mann(z,i)?ruf(z,z.gla.per[i].g.name):m?m.name.split(' ')[0]:'';
   if(!mann(z,i)){if(n){E.push({k:'kamin',name:n});tat(z)}}
   else if(o.sieger===0){moral(z,i,D().legende);E.push({k:'legende',name:n,n:D().legende})}
   else if(o.sieger===-1){BQ.verletze(z,i);E.push({k:'gelaufen',name:n})}
   else if(o.wahl.rettung==='nein'&&schuetzt(z).indexOf(i)<0&&leute(z).length>=3){BQ.begrabe(z,i,'Stuffed',B.r.k?B.r.k.ort.id:'The woods','Harl the Boar Hunter');E.push({k:'kamin',name:n});tat(z)}
   else E.push({k:'gerettet',name:n})}
  return{opfer:0,extra:E}}});
function tat(z){if(!hart(z,'left'))z.bq.faden.hart.push(ID+':left')}
function moral(z,i,n){var p=mann(z,i),s=p&&p.g.stats;if(!s||s.morale==null)return;s.morale=Math.max(s.morale,Math.min(p.g.caps&&p.g.caps.stats&&p.g.caps.stats.morale||100,s.morale+n));p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1}
if(NODE)module.exports={id:ID,D:D,hunde:hunde,start:start,freie:freie,helfer:helfer};
})(typeof self!=='undefined'?self:globalThis);
