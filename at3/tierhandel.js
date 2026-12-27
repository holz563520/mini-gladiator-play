// WAS DIE DATEI TUT: Tiere als Handelsware und Geschenk (AT3 Schritt T6c, Teil von T6 „Tiere im Spiel“; Regel 24: Tiere nur fangen und verkaufen, nie kaufen).
// Gefangene Tiere aus der Tierschau (wildfang.js, z.gla.wf.tiere = z.tsc.tiere) gehen an einen der nahen Orte (gladiatoren.js a.orte, die 8 nächsten Orte am Park):
// verkauft (Preis aus Zwingerpreis, Biom des Orts: heimisch oder exotisch, Prachttiere, Ortsart, Sättigung der Menagerie, Gunst) oder geschenkt (Gunst je Ort steigt,
// Prachttiere zählen viel, je Ort Abklingzeit; dazu ein Eingriff „stimmung“ in die Ortsbilanz von dealwithit.js, sichtbar in der Stadtansicht, wenn die Welt ein
// Ortsnetz hat). Das Tier verlässt die Tierschau sofort und reist als Lieferung (Dauer wie parkfracht.js: Abstand × Umweg / Tempo der Karawane mit Tieren); bei
// Ankunft zahlt der Ort (Preis beim Befehl fest) bzw. wirkt das Geschenk, und der Ort merkt sich das Tier in seiner kleinen Menagerie (gedeckelt). Orte nehmen
// Tiere nur an, es gibt keinen Befehl zum Kaufen. Verwalter (z.ek) verkauft nur, wenn eingeschaltet (thAuto) und die Käfige voll sind, das billigste Tier.
// Zwei Teile: 1) Weltkern (kern.js, Befehle tierVerkauf {id, ort}, tierGeschenk {id, ort}, thAuto {an}; Spielstand z.thd, Fingerabdruck; Frage „tierhandel“ über
// weltkern.js). 2) Hauptkern: Fenster an der Zwingerkarte (Knopf aus spiel.js), Ortswahl sortiert nach Preis bzw. Gunst, Lieferungen, Menagerien, Bericht.
// Kerne: Rechnung nur im Weltkern (Regel 13). Kosten: Befehl und Frage fest (höchstens 8 Orte × Käfigplätze), je Tick nur ein Blick alle 20 Ticks auf höchstens
// maxZug Lieferungen; nichts hängt von der Weltgröße ab (Regel 14). Zahlen: daten/tierhandel.json (Vorschläge, Regel 11). Texte: sprache/tierhandel-en.json.
// Notausschalter ?t6c=0: Befehle ungültig, Frage meldet aus, kein Knopf. Wiederverwendet (Regel 17): Tierschau und Zwingerpreis aus wildfang.js (T3a), Orte am
// Park aus gladiatoren.js (orteUm), Arten und Biome aus tiere.js/tierkatalog.js, Lieferdauer wie parkfracht.js (N18c3), Ortsbilanz-Eingriff wie dealwithit.js (N10a2),
// Ortsnummer aus orte.js ortNr.
(function(root){
'use strict';
var STAND=1, TAG=12000, WX=614400, M31=2147483647, MAXLOG=20, NZELLE=180000;
var AUS=!!(root.location&&/[?&]t6c=0/.test(root.location.search||''));
var DAT=null;
function datenLaden(){if(typeof module!=='undefined'&&module.exports)return require('./daten/tierhandel.json');
 var x=new XMLHttpRequest();x.open('GET','daten/tierhandel.json'+(root.location&&root.location.search||''),false);x.send();return JSON.parse(x.responseText)}
function D(){if(!DAT)DAT=datenLaden();return DAT}
function setzeDaten(j){DAT=j;return DAT}
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function WF(){return lade('AT3WILDFANG','wildfang.js')}
function TI(){return lade('AT3TIERE','tiere.js')}
function ORT(){return lade('AT3ORTE','orte.js')}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>=1&&s.length<=n}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ── 1) Weltkern ──
function neu(){return{nr:1,zug:[],o:{},auto:0,at:-1,n:0,vk:0,gs:0,gold:0,log:[]}}
function TH(z){return z.thd||(z.thd=neu())}
function arten(){var T=TI();return T?T.D().arten:[]}
function tiere(z){var a=z.gla;return a&&a.wf?a.wf.tiere:null}
function orte(z){var a=z.gla;return a&&Array.isArray(a.orte)?a.orte:[]}
function ortVon(z,i){var L=orte(z);for(var k=0;k<L.length;k++)if(L[k][0]===i)return L[k];return null}
function heim(z){var a=z.gla;if(a&&a.zg)return a.zg;if(a&&a.sx!=null)return[a.sx,a.sy];if(z.war)return[z.war.sx,z.war.sy];return null}
function biomVon(z,i){var A=z.wg&&z.wg.ans;return A&&A.bio?A.bio[i]|0:0}
function pracht(s){return !!s&&(s.lebend|0)>=D().prachtAb}
function heimisch(s,bio){return !bio||!s||!!(s.mask&(1<<bio))}
// Ortseintrag: g Gunst, gt Tag der Gunst, ab Tag des letzten Geschenks (-1 keins), m Menagerie [Artnummer, Stufe, Name, Tag, 1 gekauft | 2 geschenkt]
function ortNeu(){return{g:0,gt:0,ab:-1,m:[]}}
function gunst(O,tag){if(!O)return 0;var v=D().verfall|0||1,w=O.g-Math.floor(Math.max(0,tag-O.gt)/v);return w>0?w:0}
function gunstSetzen(O,tag,w){O.g=Math.max(0,Math.min(D().gunstMax|0,w));O.gt=tag}
function warte(O,tag){if(!O||O.ab<0)return 0;var r=(D().abkling|0)-(tag-O.ab);return r>0?r:0}
// Preis am Ort: alles in Prozent, ganze Zahlen
function preisAm(z,t,o){var d=D(),A=arten(),s=A[t.wa],W=WF(),basis=W?W.preis(t,A):((s?s.lebend|0:1)*5+(t.stufe|0)*5),bio=biomVon(z,o[0]),O=z.thd&&z.thd.o[o[0]],tag=tagVon(z);
 var hm=heimisch(s,bio),p=basis*(hm?d.biom.heimisch:d.biom.exotisch)/100;if(pracht(s))p=p*d.pracht/100;p=p*(d.ortArt[o[1]]||100)/100;
 var gl=0;if(O)O.m.forEach(function(e){if(e[0]===t.wa)gl++});p=p*Math.max(d.sattMin,100-gl*d.satt)/100;
 var roh=Math.floor(p);p=p*(100+Math.floor(gunst(O,tag)/(d.gunstTeiler||4)))/100;
 return{preis:Math.max(1,Math.floor(p)),roh:Math.max(1,roh),heim:hm?1:0,pracht:pracht(s)?1:0,basis:basis}}
function punkte(z,t,o){var d=D(),P=preisAm(z,t,o),p=Math.max(1,Math.min(d.geschenkMax,Math.floor(P.roh/d.geschenkGold)));return p+(P.pracht?d.prachtGunst:0)}
function dauer(z,o){var h=heim(z),d=D();if(!h)return d.minT;var w=Math.max(ab(h[0],o[2]),Math.abs(h[1]-o[3]));return Math.max(d.minT,Math.ceil(w*d.umweg/d.tempo))}
function log(R,m){R.log.push(m);if(R.log.length>MAXLOG)R.log.splice(0,R.log.length-MAXLOG);R.n++}
function ALB(){return root.AT3TIERALBUM||(typeof module!=='undefined'&&module.exports?require('./tieralbum.js'):null)}      // CE1: Tieralbum, im Weltkern lädt es gladiatoren.js
// TK8: im Turnierplan verplant oder heute schon geübt? Ohne Plan nie gefragt, im Weltkern lädt es kern.js
function TKD(z,id){var S=z.tks||z.tkt||root.AT3EINSATZ?root.AT3TIERSTALL||(typeof module!=='undefined'&&module.exports?require('./tierstall.js'):null):null;return !!(S&&S.dran(z,id))}
function finde(L,id){for(var j=0;j<L.length;j++)if(L[j].id===id)return j;return -1}

var ARTEN={
 tierVerkauf:function(w){return !AUS&&!!w&&typeof w==='object'&&txt(w.id,40)&&G(w.ort,0,NZELLE-1)},
 tierGeschenk:function(w){return !AUS&&!!w&&typeof w==='object'&&txt(w.id,40)&&G(w.ort,0,NZELLE-1)},
 thAuto:function(w){return !AUS&&!!w&&(w.an===0||w.an===1)}};
function befehl(z,art,w){if(AUS)return;var R=TH(z),tag=tagVon(z);
 if(art==='thAuto'){R.auto=w.an;return}
 var g=art==='tierGeschenk'?1:0,m={tag:tag,was:g?'gs':'vk',ok:0,id:w.id};
 senden(z,R,w.id,w.ort,g,m)}
// gemeinsamer Weg für Befehl und Verwalter; m = Berichtszeile
function senden(z,R,id,ort,g,m){var L=tiere(z),o=ortVon(z,ort),tag=tagVon(z),d=D();
 if(!L||finde(L,id)<0){m.grund='gone';return log(R,m)}
 if(TKD(z,'t:'+id)){m.grund='away';return log(R,m)}
 if(!o){m.grund='no_town';return log(R,m)}m.ort=o[4]||'';
 if(R.zug.length>=d.maxZug){m.grund='busy';return log(R,m)}
 var O=R.o[ort];if(!O&&Object.keys(R.o).length>=d.maxOrte){m.grund='full';return log(R,m)}
 if(g&&warte(O,tag)){m.grund='too_soon';return log(R,m)}
 var t=L[finde(L,id)],P=preisAm(z,t,o),pk=g?punkte(z,t,o):0;
 L.splice(finde(L,id),1);if(ALB())ALB().fort(z,t);if(z.gla)z.gla.zaehler++;      // an Ort und Stelle, die Verknüpfung mit z.tsc.tiere bleibt
 if(!O)O=R.o[ort]=ortNeu();if(g)O.ab=tag;
 var e={nr:R.nr++,t:kopie(t),ort:ort,g:g,preis:g?0:P.preis,p:pk,ab:z.tick,an:z.tick+dauer(z,o)};R.zug.push(e);
 m.ok=1;m.name=t.name;m.preis=e.preis;m.p=pk;log(R,m)}
function schritt(z){var R=z.thd;if(AUS||!R||z.tick%20)return;
 for(var i=0;i<R.zug.length;i++){var e=R.zug[i];if(z.tick>=e.an){R.zug.splice(i,1);i--;ankommen(z,R,e)}}
 var tag=tagVon(z);if(R.auto&&z.ek&&R.at!==tag){R.at=tag;automatik(z,R)}}
function ankommen(z,R,e){var tag=tagVon(z),d=D(),O=R.o[e.ort]||(R.o[e.ort]=ortNeu()),o=ortVon(z,e.ort),t=e.t;
 O.m.push([t.wa,t.stufe|0,String(t.name||'?').slice(0,40),tag,e.g?2:1]);if(O.m.length>d.maxMenagerie)O.m.splice(0,O.m.length-d.maxMenagerie);
 var m={tag:tag,was:'an',ok:1,g:e.g,name:t.name,ort:o?o[4]||'':'',preis:e.preis,p:e.p};
 if(e.g){gunstSetzen(O,tag,gunst(O,tag)+e.p);R.gs++;stimmung(z,e.ort,e.p,tag)}
 else{if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=e.preis;z.bau.zaehler=(z.bau.zaehler|0)+1}R.vk++;R.gold+=e.preis}
 log(R,m)}
// Ortsbilanz (dealwithit.js): Eingriff „stimmung“ auf Zeit, nur wenn die Welt ein Ortsnetz hat (Ortsnummer über orte.js ortNr)
function stimmung(z,zelle,p,tag){var d=D(),A=z.wg&&z.wg.ans,Or=A&&A.orte?ORT():null,k=Or&&Or.ortNr?Or.ortNr(A,zelle):null;if(k==null)return;
 var v=Math.min(d.stimmungMax,Math.max(1,Math.floor(p/d.stimmungTeiler)));
 if(!z.dwi){var DW=lade('AT3DWI','dealwithit.js');z.dwi=DW&&DW.neu?DW.neu():{format:1,o:{},log:[],n:0}}
 var key=String(k),Q=z.dwi.o[key];if(!Q){if(Object.keys(z.dwi.o).length>=4000)return;Q=z.dwi.o[key]={per:{},gef:{},ein:[],ger:[],bez:{},pat:{},tot:{}}}
 if(Q.ein.length<64)Q.ein.push(['stimmung',v,tag+d.stimmungTage,'tierhandel'])}
// Verwalter: nur bei Platznot (Käfige voll) das Tier mit dem kleinsten Zwingerpreis an den Ort, der am meisten zahlt
function automatik(z,R){var L=tiere(z),W=WF(),O=orte(z);if(!L||!W||!O.length||L.length<(W.D().maxGefangen|0)||R.zug.length>=D().maxZug)return;
 var A=arten(),t=null,pt=0;L.forEach(function(x){if(TKD(z,'t:'+x.id))return;var p=W.preis(x,A);if(!t||p<pt){t=x;pt=p}});if(!t)return;
 var best=null,bp=-1;O.forEach(function(o){var p=preisAm(z,t,o).preis;if(p>bp){bp=p;best=o}});
 var m={tag:tagVon(z),was:'auto',ok:0,id:t.id};senden(z,R,t.id,best[0],0,m)}

// ── Frage fürs Fenster (nur auf Nachfrage; höchstens Käfigplätze × 8 Orte) ──
var ON=['','dorf','stadt','hafen','hafen'];
function daten(z){if(AUS)return{aus:true};var R=z.thd,L=tiere(z)||[],O=orte(z),A=arten(),W=WF(),tag=tagVon(z),r={aus:false,tick:z.tick,tag:tag,auto:R?R.auto:0,ek:!!z.ek,tiere:[],orte:[],zug:[],log:[]};
 O.forEach(function(o){var E=R&&R.o[o[0]];r.orte.push({i:o[0],name:o[4]||'?',art:ON[o[1]]||'dorf',gunst:gunst(E,tag),warte:warte(E,tag),men:E?E.m.map(function(e){return A[e[0]]?A[e[0]].name:'?'}):[]})});
 L.forEach(function(t){var x={id:t.id,name:t.name,waName:A[t.wa]?A[t.wa].name:'?',stufe:t.stufe|0,zw:W?W.ankauf(t,A):0,ang:[]};
  O.forEach(function(o){var P=preisAm(z,t,o);x.ang.push({i:o[0],preis:P.preis,heim:P.heim,pracht:P.pracht,p:punkte(z,t,o),m:Math.ceil(dauer(z,o)/1200)})});r.tiere.push(x)});
 if(R){R.zug.forEach(function(e){var o=ortVon(z,e.ort);r.zug.push({name:e.t.name,ort:o?o[4]:'?',g:e.g,preis:e.preis,m:Math.max(1,Math.ceil((e.an-z.tick)/1200))})});r.log=kopie(R.log.slice(-6))}
 return r}
// Menagerie eines Orts (für spätere Anzeigen in der Stadtansicht)
function menagerie(z,zelle){var R=z.thd,E=R&&R.o[zelle];if(AUS||!E)return null;var A=arten();return{gunst:gunst(E,tagVon(z)),tiere:E.m.map(function(e){return{art:A[e[0]]?A[e[0]].name:'?',stufe:e[1],name:e[2],tag:e[3],geschenk:e[4]===2}})}}

// ── Fingerabdruck und Spielstand ──
function abdruck(R,f){if(!R)return;f(-1836);f(R.nr);f(R.auto);f(R.at);f(R.n);f(R.vk);f(R.gs);f(R.gold);f(R.zug.length);
 R.zug.forEach(function(e){f(e.nr);f(e.ort);f(e.g);f(e.preis);f(e.p);f(e.ab);f(e.an);f(e.t.seed);f(e.t.wa);f(e.t.stufe)});
 Object.keys(R.o).sort().forEach(function(k){var O=R.o[k];f(+k);f(O.g);f(O.gt);f(O.ab);f(O.m.length);O.m.forEach(function(e){f(e[0]);f(e[1]);f(e[3]);f(e[4])})})}
function stand(R){return R?kopie({format:STAND,nr:R.nr,zug:R.zug,o:R.o,auto:R.auto,at:R.at,n:R.n,vk:R.vk,gs:R.gs,gold:R.gold,log:R.log}):undefined}
function istT(t){return !!t&&typeof t==='object'&&txt(t.id,40)&&txt(t.art,12)&&G(t.wa,0,63)&&typeof t.name==='string'&&t.name.length<=40&&G(t.seed,1,4294967295)&&G(t.stufe,0,6)&&t.gefangen===1}
function istM(e){return Array.isArray(e)&&e.length===5&&G(e[0],0,63)&&G(e[1],0,6)&&typeof e[2]==='string'&&e[2].length<=40&&G(e[3],0,M31)&&(e[4]===1||e[4]===2)}
// null = kaputt (ein fehlender Eintrag in älteren Ständen kommt hier gar nicht an)
function ausStand(d){var dd=D();if(!d||d.format!==STAND||!G(d.nr,1,M31)||!Array.isArray(d.zug)||d.zug.length>dd.maxZug||!d.o||typeof d.o!=='object'||(d.auto!==0&&d.auto!==1)||!G(d.at,-1,M31)||
  !G(d.n,0,M31)||!G(d.vk,0,M31)||!G(d.gs,0,M31)||!G(d.gold,0,M31)||!Array.isArray(d.log)||d.log.length>MAXLOG)return null;
 for(var i=0;i<d.zug.length;i++){var e=d.zug[i];if(!e||!G(e.nr,1,M31)||!G(e.ort,0,NZELLE-1)||(e.g!==0&&e.g!==1)||!G(e.preis,0,M31)||!G(e.p,0,1000)||!G(e.ab,0,M31)||!G(e.an,0,M31)||!istT(e.t))return null}
 var ks=Object.keys(d.o);if(ks.length>dd.maxOrte)return null;
 for(i=0;i<ks.length;i++){var O=d.o[ks[i]];if(!/^\d+$/.test(ks[i])||+ks[i]>=NZELLE||!O||!G(O.g,0,1000)||!G(O.gt,0,M31)||!G(O.ab,-1,M31)||!Array.isArray(O.m)||O.m.length>dd.maxMenagerie||!O.m.every(istM))return null}
 var R=kopie({nr:d.nr,zug:d.zug,o:d.o,auto:d.auto,at:d.at,n:d.n,vk:d.vk,gs:d.gs,gold:d.gold,log:d.log.filter(function(m){return m&&typeof m==='object'})});return R}

// ── 2) Hauptkern: Fenster an der Zwingerkarte ──
var UI={T:null,L:null,D:null,sel:null,arm:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/tierhandel-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}
function zeile(m){var w={name:m.name||'?',ort:m.ort||'?',preis:m.preis|0,p:m.p|0};
 if(!m.ok)return tx('th.grund.'+m.grund,w);if(m.was==='an')return tx(m.g?'th.log.an.gs':'th.log.an.vk',w);if(m.was==='auto')return tx('th.log.auto',w);return tx(m.was==='gs'?'th.log.gs':'th.log.vk',w)}
// o = {el, kern (leute, befehl), esc, sprich, info, zurueck(), angetippt(t)}
function fenster(o){if(AUS)return Promise.resolve(false);o.angetippt('tierhandel');
 return laden(o.json).then(function(){return o.kern.leute({frage:'tierhandel'})}).then(function(r){if(o.angetippt()!=='tierhandel')return false;var D0=r&&r.tierhandel;
  if(!D0||D0.aus){o.el.textContent=tx('th.fehler');return false}UI.D=D0;if(UI.sel&&!D0.tiere.some(function(t){return t.id===UI.sel.id}))UI.sel=null;malen(o);return true})}
function malen(o){var e=o.el,esc=o.esc,D0=UI.D,h='<b>'+esc(tx('th.titel'))+'</b><br><span class="leise">'+esc(tx('th.gruss'))+'</span><br>',ON2={};
 D0.orte.forEach(function(q){ON2[q.i]=q});
 if(!D0.orte.length)h+='<span class="leise">'+esc(tx('th.keinort'))+'</span><br>';
 if(!D0.tiere.length)h+='<span class="leise">'+esc(tx('th.keine'))+'</span><br>';
 D0.tiere.forEach(function(t){h+=esc(tx('th.tier',{name:t.name,art:t.waName,stufe:t.stufe,zw:t.zw}))+'<br>';
  if(!D0.orte.length)return;var S=UI.sel&&UI.sel.id===t.id?UI.sel:null;
  if(!S){h+='<button class="knopf klein" data-th-vk="'+esc(t.id)+'">'+esc(tx('th.verkaufen'))+'</button> <button class="knopf klein" data-th-gs="'+esc(t.id)+'">'+esc(tx('th.schenken'))+'</button><br>';return}
  var g=S.g,L=t.ang.slice().sort(function(a,b){return g?(b.p-a.p||b.preis-a.preis):(b.preis-a.preis||a.m-b.m)});
  h+='<span class="leise">'+esc(tx(g?'th.wahl.gs':'th.wahl.vk',{name:t.name}))+'</span><br>';
  L.forEach(function(a){var q=ON2[a.i]||{name:'?',art:'dorf',warte:0},was=g?tx('th.punkte',{p:a.p}):tx('th.preis',{preis:a.preis}),arm=UI.arm===t.id+':'+a.i;
   h+='• <b>'+esc(q.name)+'</b> <span class="leise">('+esc(tx('th.ort.'+q.art))+', '+esc(tx(a.heim?'th.heimisch':'th.exotisch'))+(a.pracht?', '+esc(tx('th.pracht')):'')+', ~'+a.m+' min)</span> ';
   if(g&&q.warte)h+='<span class="schlecht">'+esc(tx('th.warte',{t:q.warte}))+'</span><br>';
   else h+='<button class="knopf klein'+(arm?' an':'')+'" data-th-ort="'+a.i+'" data-th-id="'+esc(t.id)+'">'+esc(arm?tx('th.wirklich',{was:was}):was)+'</button><br>'});
  h+='<button class="knopf klein" data-th-ab="1">'+esc(tx('th.abbrechen'))+'</button><br>'});
 if(D0.zug.length){h+='<b>'+esc(tx('th.unterwegs'))+'</b><br>';D0.zug.forEach(function(z){h+=esc(tx(z.g?'th.zug.gs':'th.zug.vk',{name:z.name,ort:z.ort,preis:z.preis,m:z.m}))+'<br>'})}
 var mit=D0.orte.filter(function(q){return q.gunst||q.men.length});
 if(mit.length){h+='<b>'+esc(tx('th.orte'))+'</b><br>';mit.forEach(function(q){h+=esc(tx('th.ortzeile',{ort:q.name,g:q.gunst}))+', <span class="leise">'+esc(q.men.length?tx('th.menagerie',{liste:q.men.join(', ')}):tx('th.leer'))+'</span><br>'})}
 h+='<button class="knopf klein'+(D0.auto?' an':'')+'" id="thAuto">'+esc(tx(D0.auto?'th.auto.an':'th.auto.aus'))+'</button>'+(D0.ek?'':' <span class="leise">'+esc(tx('th.auto.ohne'))+'</span>')+'<br>';
 if(D0.log.length){h+='<b>'+esc(tx('th.bericht'))+'</b><br>';D0.log.slice().reverse().forEach(function(m){h+='<span class="'+(m.ok?'leise':'schlecht')+'">'+esc(tx('th.tag',{t:m.tag+1})+' '+zeile(m))+'</span><br>'})}
 h+='<span class="leise">'+esc(tx('th.regel'))+'</span><br><button class="knopf klein" id="thZu">'+esc(tx('th.zurueck'))+'</button>';e.innerHTML=h;
 var neu=function(){setTimeout(function(){if(o.angetippt()==='tierhandel')fenster(o)},250)};
 function alle(s,f){Array.prototype.forEach.call(e.querySelectorAll(s),function(b){b.onclick=function(){f(b)}})}
 alle('[data-th-vk]',function(b){UI.sel={id:b.getAttribute('data-th-vk'),g:0};UI.arm='';malen(o)});
 alle('[data-th-gs]',function(b){UI.sel={id:b.getAttribute('data-th-gs'),g:1};UI.arm='';malen(o)});
 alle('[data-th-ab]',function(){UI.sel=null;UI.arm='';malen(o)});
 alle('[data-th-ort]',function(b){var id=b.getAttribute('data-th-id'),i=+b.getAttribute('data-th-ort'),k=id+':'+i;if(UI.arm!==k){UI.arm=k;malen(o);return}
  var g=UI.sel&&UI.sel.g;UI.arm='';UI.sel=null;o.kern.befehl(g?'tierGeschenk':'tierVerkauf',{id:id,ort:i});o.info(tx('th.gesendet'));neu()});
 e.querySelector('#thAuto').onclick=function(){o.kern.befehl('thAuto',{an:D0.auto?0:1});neu()};
 e.querySelector('#thZu').onclick=function(){UI.sel=null;UI.arm='';o.zurueck()}}

var THD={AUS:AUS,STAND:STAND,ARTEN:ARTEN,neu:neu,befehl:befehl,schritt:schritt,daten:daten,menagerie:menagerie,preisAm:preisAm,punkte:punkte,gunst:gunst,dauer:dauer,
 abdruck:abdruck,stand:stand,ausStand:ausStand,D:D,setzeDaten:setzeDaten,laden:laden,tx:tx,zeile:zeile,fenster:fenster,_ui:UI,
 aus:function(v){if(v!=null)AUS=!!v;THD.AUS=AUS;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=THD;else root.AT3TIERHANDEL=THD;
})(typeof self!=='undefined'?self:this);
