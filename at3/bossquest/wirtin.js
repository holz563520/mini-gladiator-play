// WAS DIE DATEI TUT: Boss 3 der Geschichte „The Ten Creditors“: Berta the Innkeeper (AT3 Schritt BO12, BOSSE_FAHRPLAN.md). Regeln im Weltkern, gebaut nach dem Muster zahnlos.js. Geladen von bossquest.js, sobald sie dran ist.
// Zahlen: daten/bossquest/wirtin.json · Texte: sprache/bossquest/wirtin-en.json · Bedienung: bossquest/ablauf.js · Heimkehrer und Schild auf dem Spielfeld: bossquest/schenke.js.
// Pflicht auf jedem Weg: „beer“, die Bierkarawane im Grasland. Solange das Bier fließt, steht in der Schenke niemand auf. Ausgeraubt oder getötet; getötet ist Berta rasend. Einmal geschafft, gilt es auf allen Wegen, misslungen fährt der nächste Karren.
// Wege:
//  regulars  dazu bis zu drei Stammgäste einzeln auf dem Heimweg (freiwillig, höchstens einer je Spieltag, immer nachts): tom, kegg, bert, jeder mit eigener Macke (Feld figuren). Wer abgefangen ist, fehlt in der Schlägerei.
//  barrel    „swap“: Ein Mann tauscht nachts das letzte Fass gegen Wasser. Die Gäste sind nüchtern und gehen. Danach Duell. Zugabe Berta's Barrel: alle haben einen Tag beste Laune (Moral an der Obergrenze).
//  straight  zur Tür rein. Zugabe: das Schild No Refunds am Spielfeld (fertig.weg 'straight', gemalt von schenke.js).
// Schlägerei: fünf Gäste, so viele von uns wie von ihnen (Hausregel), bloße Fäuste, danach ohne Pause Berta mit Äxten (Kampfform 'faust', bosskampf.js). Wer dabei zu Boden geht, hat Brüche: drei bis zehn Tage im Bett. Ausweg mit
//  Gold: eine Runde ausgeben (wahl.arzt), ohne Gold: unter den Tisch, also Rückzug, zählt als Niederlage. Niemand stirbt durch Fäuste.
// Betrunkene Heimkehrer: Jeden Abend um 22 Uhr, solange sie da ist, kommt einer singend heim (r.bp, r.bt) und trainiert am nächsten Tag nicht: Er trägt die Marke trt („heute schon trainiert“, training.js). Ein Unantastbarer nur, wenn
//  alle geschützt sind, und dann trainiert er trotzdem.
// Tote bleiben tot, auch wenn sie wiederkommt (bq.faden.hart „wirtin:tom“ …). Notausschalter ?bo12=0: Berta meldet sich nicht, ?bo=0 alles.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';if(/[?&]bo12=0(?![0-9])/.test(Q))return;
var ID='wirtin',BQ=root.AT3BOSSQUEST||(NODE?require('../bossquest.js'):null),DAT=null,TAG=12000,ABEND=11000,MORGEN=3000,STAMM=['tom','kegg','bert'];
function hol(f){if(NODE)return require('../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return JSON.parse(x.responseText)}
function mod(g,f){if(!root[g]){if(NODE)return require('../'+f);if(typeof root.importScripts==='function')root.importScripts(f+Q)}return root[g]||null}
function D(){return DAT||(DAT=hol('daten/bossquest/wirtin.json'))}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
function tag(z){return Math.floor(z.tick/TAG)}
function gold(z,n){if(n>0&&z.bau){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}return n}
function hart(z,k){return z.bq.faden.hart.indexOf(ID+':'+k)>=0}
function getan(z,k){return z.bq.r.tat.some(function(t){return t.slice(t.indexOf('/')+1)===k})}      // in diesem Anlauf, egal auf welchem Weg
function daheim(z,k){return z.bq.r.zu.some(function(t){return t.slice(t.indexOf('/')+1)===k})}      // an uns vorbeigekommen
function zornig(z){return['beer'].concat(STAMM).some(function(k){return hart(z,k)})}
// Wer sitzt noch in der Schenke? Nummern in daten.gaeste
function gaeste(z){return D().gaeste.map(function(g,i){return i}).filter(function(i){var k=STAMM[i];return !k||!hart(z,k)&&!getan(z,k)})}
// Je mehr Gäste, desto lauter: kraft[Kopfzahl] hebt in der Schlägerei die Werte aller (nach Bertas eigenem Grundwert ändert sich dort kaum etwas, die Fäuste entscheiden)
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will'];
function figur(f,k){f=kopie(f||{});if(k===1)return f;f.mal=f.mal||{};WERTE.forEach(function(w){f.mal[w]=Math.round((f.mal[w]||1)*k*100)/100});return f}
function bande(L,s){var G=D().gaeste,k=s==null?D().kraft[L.length]||1:1;return{bande:L.length,stufe:s==null?D().stufe:s,namen:L.map(function(i){return G[i].name}),waffen:L.map(function(i){return G[i].waffe}),figuren:L.map(function(i){return figur(G[i].figur,k)})}}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(i){var p=z.gla.per[i];return p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot)&&p.g.name}).sort(function(a,b){return a-b})}
// Vorname, bei zwei gleichen der ganze Name
function ruf(z,n){n=String(n);var v=n.split(' ')[0];return(leute(z).filter(function(i){return String(z.gla.per[i].g.name).split(' ')[0]===v}).length>1?n:v).slice(0,40)}
// Leise Füße zuerst (Nachtarbeit, NA5); wer das Assessment noch nicht hinter sich hat, steht hinten
function leise(z){var N=mod('AT3NACHTLERNEN','nachtlernen.js');return leute(z).filter(function(i){return !z.gla.per[i].ruht}).map(function(i){var k=null;try{k=N&&N.koennen(z,i)}catch(e){}return[k&&k.haus?k.haus.l:0,i]}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).slice(0,12).map(function(e){return e[1]})}
function schluessel(k,z){return k+(zornig(z)?'Zorn':'')}
function zahl(o,k){return o[k]==null?o[k.replace('Zorn','')]:o[k]}
function wirtin(k){var b=zahl(D().berta,k);return b?{boss:ID,basis:b}:{boss:ID}}
function form(z,k,sie,art,max,o){k=schluessel(k,z);return Object.assign({wir:{min:1,max:max,muss:[],ohne:[]},sie:sie.concat([wirtin(k)]),art:art,ort:'dorf',zustand:zornig(z)?{rasend:1}:{},schonen:[],basis:zahl(D().rechnung,k),text:k},o||{})}
function schlaegerei(z){var L=gaeste(z),n=L.length;return form(z,'faust'+n,[bande(L)],'faust',n,{welle:[n,1],arzt:{gold:D().runde,wen:'unten'}})}
var BEER={id:'beer',ort:'grasland',gemein:1,form:function(){var k=kopie(D().karren),G=D().gold;return{art:'gruppe',wir:{min:1,max:k.trupp,muss:[],ohne:[]},sie:[{bande:k.bande,stufe:k.stufe,namen:k.namen,waffen:k.waffen}],karawane:{wagen:k.wagen,ochsen:k.ochsen},
 zustand:{},schonen:[],strasse:1,basis:D().rechnung.karren,wahl:[{id:'rob',gold:G.karren},{id:'kill',hart:1,gold:G.karrenHart}]}}};
function gast(k,i){return{id:k,ort:D().gaeste[i].ort,frei:1,form:function(z){if(hart(z,k)||getan(z,k)||daheim(z,k))return null;if(!getan(z,'beer')||z.bq.r.bn===tag(z)+1)return{warten:1};var G=D().gold;
 return{art:'gruppe',wir:{min:1,max:D().gaeste[i].trupp,muss:[],ohne:[]},sie:[bande([i],D().gaeste[i].heim)],zustand:{},schonen:[],strasse:1,uhr:D().nacht,basis:D().rechnung[k],wahl:[{id:'rob',gold:G.gast},{id:'kill',hart:1,gold:G.gastHart}]}}}}

BQ.melde({id:ID,nr:2,frist:D().frist,
 kontakt:function(z){var L=leute(z).filter(function(i){return !z.gla.per[i].ruht}),k={art:z.bq.r.mal>1?'knock':'bill',dann:'bill',tage:D().frist,zug:7},n;if(L.length>1){n=hash(ID+z.bq.r.mal)%L.length;k.mann=ruf(z,z.gla.per[L[n]].g.name);k.zwei=ruf(z,z.gla.per[L[(n+1)%L.length]].g.name)}return k},
 stunde:function(z,u,h){var r=z.bq.r,t=tag(z),p,S,L,K,i;
  if(r.bt&&(t>r.bt||!z.gla.per[r.bp])){delete r.bt;delete r.bp;h.anders()}
  if(r.bt===t){p=z.gla.per[r.bp];if(u>=1500&&p&&p.trt!==t&&BQ.geschuetzt(z).leute.indexOf(r.bp)<0)p.trt=t;if(u===MORGEN)h.anders()}      // jede Stunde: Das Training von gestern kann die Marke spät überschreiben
  if(u!==ABEND)return;S=BQ.geschuetzt(z).leute;L=leute(z).filter(function(i){return !z.gla.per[i].ruht&&h.daheim(i)});K=L.filter(function(i){return S.indexOf(i)<0});if(!K.length)K=L;if(K.length>1&&r.bp)K=K.filter(function(i){return i!==r.bp});if(!K.length)return;
  i=K[hash(ID+':'+(z.wg?z.wg.seed>>>0:0)+':'+t)%K.length];r.bp=i;r.bt=t+1;h.anders()},
 heim:function(z){var r=z.bq.r,p=r.bt&&z.gla.per[r.bp],u=z.tick%TAG;if(!p||!p.g)return null;return{pid:r.bp,name:ruf(z,p.g.name),n:r.bt,nacht:tag(z)<r.bt||u<MORGEN?1:0,fest:BQ.geschuetzt(z).leute.indexOf(r.bp)>=0?1:0}},
 wege:[
  {id:'regulars',schritte:[BEER].concat(STAMM.map(gast)),kampf:schlaegerei,
   zugabe:function(z){var n=STAMM.filter(function(k){return z.bq.r.tat.indexOf('regulars/'+k)>=0}).length;return{text:n?n>1?'regulars':'regulars.eins':'regulars.leer',n:n}}},
  {id:'barrel',schritte:[BEER,{id:'swap',form:function(z){return{art:'tat',schon:0,rang:leise(z)}}}],
   kampf:function(z){return form(z,'duell',[],'duell',1)},
   zugabe:function(z){leute(z).forEach(function(i){var p=z.gla.per[i],s=p.g.stats,c=p.g.caps&&p.g.caps.stats&&p.g.caps.stats.morale||100;if(s&&s.morale<c){s.morale=c;p.gv=(p.gv|0)+1}});z.gla.zaehler=(z.gla.zaehler|0)+1;return{text:'barrel'}}},
  {id:'straight',gerade:1,schritte:[BEER],kampf:schlaegerei,zugabe:function(){return{text:'straight'}}}],
 tat:function(z,t){if(STAMM.indexOf(t)>=0)return getan(z,'beer')&&!hart(z,t)&&!getan(z,t)&&z.bq.r.bn!==tag(z)+1;if(t==='swap')return getan(z,'beer');return true},
 danach:function(z,o,zahle){var G=D().gold,k,L;
  if(o.was==='beer'){if(o.ok)gold(z,o.daten.hart===1?G.karrenHart:G.karren);return null}
  if(STAMM.indexOf(o.was)>=0){z.bq.r.bn=tag(z)+1;if(o.ok)gold(z,o.daten.hart===1?G.gastHart:G.gast);return null}
  if(o.was!=='kampf'||o.sieger===-1||z.bq.weg==='barrel')return null;      // Rückzug = unter den Tisch, da trifft kein Stuhl
  L=o.leute.filter(function(x){return x.unten&&!x.tot&&z.gla.per[x.pid]});if(!L.length)return null;
  if(o.wahl.arzt){zahle(D().runde);return{extra:[{k:'runde',name:ruf(z,L[0].name),n:L.length}]}}
  k=mod('AT3KH','krankenhaus.js');var B=D().bruch;return{extra:L.map(function(x){var n=B[0]+hash(ID+':'+z.bq.r.mal+':'+x.pid)%(B[1]-B[0]+1),p=z.gla.per[x.pid];p.ruht=1;p.hp=Math.max(5,Math.min(p.hp==null?100:p.hp,D().bruchHp));p.gv=(p.gv|0)+1;if(k)k.buche(z,{art:'beating',pids:[x.pid],tage:n});z.gla.zaehler=(z.gla.zaehler|0)+1;return{k:'bruch',name:ruf(z,x.name),n:n}}).slice(0,5)}}});
if(NODE)module.exports={id:ID,D:D,gaeste:gaeste,leise:leise};
})(typeof self!=='undefined'?self:globalThis);
