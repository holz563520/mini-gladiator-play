// WAS DIE DATEI TUT: Silvius’ drei große Finanzziele und sein Zwischenstand (AT3 Schritt FI9, FINANZEN_FAHRPLAN.md „Strategische Finanzziele“). Phase FI, meldet sich bei AT3KOMITEE an (komitee.js, Schnittstelle Teil 1). Weltkern, nichts zu sehen.
// · Lock It Away (lock, 10 Tage): third = jeden Abend ein Drittel des Tagesgewinns weg, above = alles über 2.000 weg, none = nichts tun. Umgebucht mit AT3KASSENBUCH.reserve, nie ausgegeben, steht darum in keiner Zeile des Buchs.
//   Umgebucht wird in pflege(), gleich nach komitee.js schritt und befehl: tag und start schreiben nur in ziel.d.l, wie viel heute dran ist. Regel: Läuft kein Lock It Away, ist die Rücklage null. So kommt sie bei Take it down,
//   am Ende, nach einem kaputten Komitee-Feld, mit ?fi9=0 und mit ?ko=0 (dann über gewichte) auf das Goldstück zurück; mit ?fi=0 macht das kassenbuch.js beim Laden.
// · The Price of Everything (price, 15 Tage): dear = Schild +20 %, cheap = Schild −15 % (Stelle stand.schild, Hülle um AT3MASSNAHMEN.hebel). Wer am Stand war, erzählt es daheim (Ruf seines Orts), und nach und nach
//   brechen weniger oder mehr Käufer auf (Tagesplan z.mr.plan). Silvius’ Einfälle Dearer und Cheaper sind solange zu.
// · Tell the World (tell, 15 Tage): rich = Ausrufer in einer reichen Stadt, near = in den Dörfern ringsum. Gewichte beim Aufbruch (marktgerede.js gewichte, die eine Stelle) und ein paar Käufer mehr im Tagesplan. Kosten über buche.
// · Zwischenstand ohne Wahl (kasse): höchstens alle sieben Tage und nur, wenn sich etwas bewegt hat (neuer bester Verdiener, Rekord, mehr aus als ein, Prognose klar verfehlt). Auf den Tisch kommt er seit KO10b ohne Ziel.
// Stempel: BOOKED nur die Kosten von Tell the World (buche). Die Rücklage ist MEASURED: reserve ist keine Buchung des Ziels. Geschätztes kommt aus der Messung (ERF, tools/fi9-messen.cjs, 15 Tage, drei Spielweisen).
// ziel.d: lock {l:[Tag, Gold heute]} · price {o:[Orte], r: Summe der Urteile, k: Tag der letzten Zählung, n: Käufer, t: gezählte Tage} · tell {o:[Orte], v: Besucher von dort, t: gezählte Tage}
// Kosten: ein paar Vergleiche alle 100 Ticks, einmal am Tag zählen. Notausschalter ?fi=0, ?fi9=0 (Themen weg, laufende Ziele ruhen, Hebel aus, Rücklage zurück).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',KO=root.AT3KOMITEE,AUS=/[?&]fi9?=0(?![0-9])/.test(SUCH);if(!KO||root.AT3FINANZZIEL&&root.AT3FINANZZIEL.KO===KO)return;
var TAG=12000,STD=500,ID='FI',ZAEHL=22*STD;
// Vorschläge (Regel 11)
var LOCK={tage:10,teil:3,ab:2000,min:300,ziel:3000},PRICE={tage:15,mal:{dear:1.2,cheap:.85},urteil:{dear:-1,cheap:1},je:15,max:2},TELL={tage:15,preis:{rich:20,near:15},stadt:12,rest:.5,dorf:3,fern:.25,mehr:{rich:4,near:3},beutel:{rich:400,near:60},min:200},ALLE=7;
var ERF={dear:24,cheap:-2,rich:25,near:25};      // gemessen, Mittel aus neun Läufen gegen denselben Lauf ohne Ziel: dear und cheap = Prozent am Waffenstand, rich und near = Gold je Tag am ganzen Markt (vor den Kosten)
var MARKT=['stand','kram','koepfe','maler','musik','tote','diebe'],ART={rich:[1,4,5,2],near:[0,1,2,4]},NAMEN=['bauer','soeldner','ehemann','witwe','schule','sammler'];      // Arten wie in marktreise.js: Bauer 0, Söldner 1, Ehemann 2, Schule 4, Sammler 5
function hol(g,f){return root[g]||(NODE?require('../'+f):null)}
function KB(){var k=hol('AT3KASSENBUCH','kassenbuch.js');return k&&!k.AUS?k:null}
function RAT(){var r=hol('AT3FINANZRAT','finanzrat.js');if(!r&&typeof root.importScripts==='function')try{root.importScripts('finanzrat.js'+SUCH);r=root.AT3FINANZRAT}catch(e){}return r}
function MR(){return hol('AT3MARKTREISE','marktreise.js')}
function MG(){return hol('AT3MARKTGEREDE','marktgerede.js')}
function RG(){return hol('AT3REISEGRUND','reisegruende.js')}
function RS(){return hol('AT3REISEN','reisen.js')}
function heute(z){return Math.floor(z.tick/TAG)}
function gold(z){return z.bau?z.bau.gold:0}
function rund(x,n){var f=Math.pow(10,n||0);return Math.round(x*f)/f}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function po(k,n,e,ehr){return{k:'fi.'+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr,q){return{k:'fi.'+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:'fi.'+q}}
// Das laufende Ziel selbst (keine Kopie), nur für pflege, zaehle und die Hebel. Mit ?ko=0 oder ?fi9=0 läuft keins
function laeuft(z,thema){var L=!AUS&&!KO.AUS&&z&&z.ko&&z.ko.ziele,i;if(L)for(i=0;i<L.length;i++)if(L[i].phase===ID&&L[i].thema===thema)return L[i];return null}

// ── Aus dem Kassenbuch, nur volle Tage ──
function buch(z,n){var k=KB();return k&&z.fi?k.tage(z,n+1).slice(0,-1):[]}
function netto(d){var s=0,q;for(q in d.q)s+=d.q[q][0]-d.q[q][1];return s}
function mittel(L,f){return L.length?L.reduce(function(s,d){return s+f(d)},0)/L.length:0}
function von(q,i){return function(d){return d.q[q]?d.q[q][i|0]:0}}
function markt(d){return MARKT.reduce(function(s,q){return s+(d.q[q]?d.q[q][0]:0)},0)}
// Mittel je Tag: vor der Wahl die letzten sieben vollen Tage, im Ziel die vollen Tage seit dem Start
function jeTag(z,Z,f,vorher){var L=buch(z,Z.d&&!vorher?Math.min(59,Math.max(1,heute(z)-Z.start)):ALLE);if(Z.d&&!vorher)L=L.filter(function(d){return d.tag>Z.start});return L.length?rund(mittel(L,f),1):null}
function vorNach(z,Z,k,f,e,q){var v=typeof Z.vor['fi.'+k]==='number'?Z.vor['fi.'+k]:jeTag(z,Z,f,1)||0,n=Z.d?jeTag(z,Z,f):v;return wi(k,v,n==null?v:n,e,'w',q)}

// ══════ Lock It Away ══════
function offenHeute(z,Z){var l=Z.d&&Z.d.l;return l&&l[0]===heute(z)&&l[1]>0&&z.fi&&z.fi.rq.indexOf(Z.id+':'+l[0])<0?l[1]:0}
function weg(z,Z){return (Z.d&&KB()?KB().kasse(z).reserve:0)+offenHeute(z,Z)}
function gestern(z){var L=buch(z,1),d=L[0];return d&&d.tag===heute(z)-1?netto(d):0}
function anteil(z,w){var g=gold(z);return w==='above'?Math.max(0,g-LOCK.ab):Math.max(0,Math.min(g,Math.floor(gestern(z)/LOCK.teil)))}
// Umbuchen, außerhalb der Aufrufe des Komitees. Läuft kein Lock It Away, liegt nichts in der Rücklage
function pflege(z){var k=KB(),F=z&&z.fi,Z,n;if(!k||!F||!z.bau)return;Z=laeuft(z,'lock');
 if(!Z||!Z.d){if(F.r>0&&k.reserve(z,'auf'+z.tick+':'+(z.bau.zaehler|0),-F.r)&&z.ko&&!KO.AUS)z.ko.n++;return}
 n=offenHeute(z,Z);if(n&&k.reserve(z,Z.id+':'+Z.d.l[0],Math.min(n,gold(z))))z.ko.n++}
function waffen(z,ab,bis){var n=0;function f(s){if(s&&s.src==='forge'&&s.forgedDay>=ab&&s.forgedDay<=bis)n++}((z.wk&&z.wk.teile)||[]).forEach(f);((z.wv&&z.wv.teile)||[]).forEach(function(p){f(p.s)});return rund(n/Math.max(1,bis-ab+1),1)}
function schaetzLock(z){var L=buch(z,ALLE),p=mittel(L,function(d){return Math.max(0,netto(d))}),s=mittel(L,netto),g=gold(z),t=LOCK.tage-1,c=Math.max(0,Math.round(g+s*t));
 var d=Math.round(p*t/LOCK.teil),o=Math.max(0,c-LOCK.ab);return{third:[d,Math.max(0,c-d)],above:[o,c-o],jeTag:p/LOCK.teil,plus:Math.max(0,s)}}
function tempo(z,Z){var S=schaetzLock(z);return Z.d&&Z.n?weg(z,Z)/Z.n:Z.weg==='above'?S.above[0]/(LOCK.tage-1):S.jeTag}      // Gold je Tag in den Käfig, bisher oder geschätzt
function tageBis(z,Z){return Math.min(99,Math.max(0,Math.ceil((LOCK.ziel-weg(z,Z))/Math.max(.1,tempo(z,Z)))))}
// Ehrlich beim Verzicht: Groms Tagesgrenze hängt an der Kasse (schmied.js grenze: Teil von allem über 500, je Helfer mehr). Liegt sie auch danach über dem, was er wirklich ausgibt, merkt er nichts, und Silvius sagt es
function gromMerkt(z,kasse){var h=z.smi&&z.smi.n9&&z.smi.n9.helfer?z.smi.n9.helfer.length:0;return (kasse-500)*(10+5*h)/100<mittel(buch(z,ALLE),von('grom',1))}
function wahlLock(z){var S=schaetzLock(z),L=buch(z,14),G=L.map(function(d){return[d.tag,d.kasse]}).concat([[heute(z),gold(z)]]),T=[];
 if(G.length>=3)T.push({d:{art:'verlauf',titel:'fi.lock.t1',einheit:'gold',reihen:[{k:'fi.lock.kasse',p:G,ehr:'w'}]},satz:['fi.lock.s1',{}],zeig:0,rufe:[['synergus','fi.lock.r1']]});
 T.push({d:{art:'vergleich',titel:'fi.lock.t2',einheit:'gold',namen:['fi.lock.w.third','fi.lock.w.above'],paare:[{k:'fi.lock.weg',vor:S.third[0],nach:S.above[0],ehr:'s'},{k:'fi.lock.kasse',vor:S.third[1],nach:S.above[1],ehr:'s'}]},satz:['fi.lock.s2',{}],zeig:0,rufe:[['keeneye','fi.lock.r2']]});
 return{titel:'fi.lock.titel',kurz:['fi.lock.kurz',{n:gold(z)}],tafeln:T,wege:[
  {id:'third',name:'fi.lock.w.third',tage:LOCK.tage,gewinn:[po('lock.g.third',S.third[0],'gold','s')],preis:[po('lock.p.third',Math.round(S.jeTag),'gold','s')],verzicht:[po('lock.v.third'+(gromMerkt(z,S.third[1])?'':'.frei'),0,'wert','s')]},
  {id:'above',name:'fi.lock.w.above',tage:LOCK.tage,gewinn:[po('lock.g.above',S.above[0],'gold','s')],preis:[po('lock.p.above',LOCK.ab,'gold','w')],verzicht:[po('lock.v.above'+(gromMerkt(z,S.above[1])?'':'.frei'),0,'wert','s')]},
  {id:'none',name:'fi.lock.w.none',tage:LOCK.tage,gewinn:[po('lock.g.none',gold(z),'gold','w')],preis:[po('lock.p.none',0,'gold','w')],verzicht:[po('lock.v.none',LOCK.tage,'days','w')]}]}}
function standLock(z,Z){var h=heute(z),kv='fi.lock.waffen',wv=typeof Z.vor[kv]==='number'?Z.vor[kv]:waffen(z,h-7,h-1),t=Math.round(tempo(z,Z)*30),r=Math.max(0,Z.tage-Z.n);
 return{teil:Z.n/Z.tage,schritt:!Z.n?['fi.lock.n.start.'+(Z.weg==='above'?'above':'third'),{}]:r<=1?['fi.lock.n.letzt',{}]:weg(z,Z)<LOCK.ziel?['fi.lock.n.mitte',{n:r,t:tageBis(z,Z)}]:['fi.lock.n.voll',{n:r}],spieler:null,faeden:[{art:'wert',id:'gold',k:'fi.lock.weg'},{art:'ware',id:'iron-bars',k:'Iron for Grom'}],
  wirkung:[wi('lock.weg',0,weg(z,Z),'gold','w','lock.q.weg'),vorNach(z,Z,'lock.grom',von('grom',1),'gold','lock.q.grom'),wi('lock.waffen',wv,Z.d&&h>Z.start+1?waffen(z,Z.start+1,h-1):wv,'wert','w','lock.q.waffen'),wi('lock.monat',0,t,'gold','s','lock.q.monat')]}}

// ══════ The Price of Everything ══════
function MN(){var M=root.AT3MASSNAHMEN||(NODE?require('../massnahmen.js'):null);if(!M&&!MN.v&&typeof root.importScripts==='function'){MN.v=1;try{root.importScripts('massnahmen.js'+SUCH)}catch(e){}M=root.AT3MASSNAHMEN}if(!M||M.AUS)return null;
 if(!M.fi9){var h=M.hebel,b=M.befehl,l=M.liste;M.fi9={};M.hebel=function(z,s,w){w=h(z,s,w);if(s!=='stand.schild')return w;var f=root.AT3FINANZZIEL;return f?f.schild(z,w):w};
  // Der Verzicht ist echt: Solange der Preis Komiteesache ist, gehen Dearer und Cheaper nicht
  M.befehl=function(z,art,w){return art==='fiMassnahme'&&w&&(w.id==='teurer'||w.id==='billiger')&&root.AT3FINANZZIEL&&root.AT3FINANZZIEL.laeuft(z,'price')?0:b.apply(this,arguments)};if(b.fi)M.befehl.fi=1;
  M.liste=function(z){var L=l.apply(this,arguments);if(root.AT3FINANZZIEL&&root.AT3FINANZZIEL.laeuft(z,'price'))L.forEach(function(e){if(e.quelle==='stand')e.geht='running'});return L}}
 return M}
function schild(z,w){var Z=laeuft(z,'price'),m=Z&&Z.d&&PRICE.mal[Z.weg];return m&&typeof w==='number'?Math.max(1,Math.round(w*m)):w}
function frei(z){var M=MN();return !!M&&!!z.wv&&!!MG()&&!MG().AUS&&!M.laufend(z).some(function(e){return e.quelle==='stand'&&e.phase==='laeuft'})}
function kaeufer(z,ab,bis){var S={},n=0;((z.wv&&z.wv.log)||[]).forEach(function(e){if(e.tag<ab||e.tag>bis)return;var k=e.tag+':'+e.heim+':'+e.pid+':'+e.um;if(!S[k]){S[k]=1;n++}});return rund(n/Math.max(1,bis-ab+1),1)}
// Erst fragen, wenn marktreise.js seine Daten hat: nah() merkt sich sonst eine leere Liste, und niemand käme mehr zum Markt (gefunden im Browser, at3-fi9-browser)
function orte(z){var M=MR(),N=M&&(!M.daten||M.daten())&&z.mr&&z.wg&&z.wg.ans&&(!M.daten||z.rei&&z.rei.gr)?M.nah(z):null;return N&&N.L?N.L:[]}
function drei(z){return orte(z).slice().sort(function(a,b){return b[2]-a[2]||a[0]-b[0]}).slice(0,3).map(function(e){return e[0]})}
function name(z,k){var o=MR().ortVon(z,k);return String(o&&o.name||'?').slice(0,40)}
function ruf(z,L){return L.length?rund(L.reduce(function(s,k){return s+MG().rufVon(z,k)},0)/L.length,1):0}
function gedraengt(d){return Math.max(-PRICE.max,Math.min(PRICE.max,Math.trunc((d.r||0)/PRICE.je)))}
// Gegen 22:00 Uhr: Wer heute am Stand war, trägt den Preis heim. Der Ruf läuft in der vorhandenen Karte z.mg.ruf und verblasst wie immer
function zaehle(z){if(z.tick%TAG<ZAEHL)return;var Z=laeuft(z,'price'),d=Z&&Z.d,G=MG(),t=heute(z),u,R,max;if(!d||d.k===t||!z.mg||!z.wv)return;d.k=t;d.t++;u=PRICE.urteil[Z.weg];R=z.mg.ruf;max=G.Z.ruf.max;
 (z.wv.kunden||[]).forEach(function(k){if(k.kam!==1||k.heim==null||k.best)return;var w=Math.max(-max,Math.min(max,G.eff(R[k.heim],t)+u));if(w)R[k.heim]=[w,t];else delete R[k.heim];d.r+=u});z.ko.n++}
// Käufer mehr oder weniger im Plan des neuen Tags (marktreise.js tagesplan, noch bricht niemand auf). Fans, Gönner und der Lumpensammler bleiben unberührt
function plan(z,n,A){var m=z.mr,t=heute(z),i,h;if(!m||m.tag!==t||!Array.isArray(m.plan))return 0;var vor=m.plan.length;
 for(i=0;i<n;i++){h=mix((z.wg?z.wg.seed:0)^Math.imul(t+1,0x9e3779b1)^Math.imul(i+1+A.length*16,0x85ebca6b));m.plan.push([t*TAG+4*STD+h%(9*STD),A[(h>>>16)%A.length]])}
 for(i=m.plan.length-1;i>=0&&n<0;i--)if(m.plan[i][1]<6&&m.plan.length>1){m.plan.splice(i,1);n++}
 m.plan.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});return m.plan.length-vor}
// Die Ausrufer rufen aus, was wirklich am Stand liegt: nur Arten, die dort heute etwas fänden (waffenstand.js passt). Liegt nichts Passendes da, kommen alle Arten zum Schauen
function rufen(z,w){var S=hol('AT3STAND','waffenstand.js'),A=ART[w],L=S&&S.passt&&z.wv&&z.wv.teile.length?A.filter(function(i){try{return S.passt(z.wv,{art:NAMEN[i],pct:45,max:1,bud:0,sp:0,beutel:TELL.beutel[w]},z)}catch(e){return false}}):[];return L.length?L:A}
function wahlPrice(z){var L=buch(z,14),G=L.map(function(d){return[d.tag,von('stand')(d)]}),j=rund(mittel(L.slice(-ALLE),von('stand'))),T=[];
 if(G.length>=3)T.push({d:{art:'verlauf',titel:'fi.price.t1',einheit:'gold',reihen:[{k:'fi.price.ein',p:G,ehr:'w'}]},satz:['fi.price.s1',{}],zeig:0,rufe:[['voss','fi.price.r1']]});
 T.push({d:{art:'vergleich',titel:'fi.price.t2',einheit:'pct',namen:['fi.price.w.dear','fi.price.w.cheap'],paare:[{k:'fi.price.schild',vor:20,nach:-15,ehr:'w'},{k:'fi.price.proz',vor:ERF.dear,nach:ERF.cheap,ehr:'s'}]},satz:['fi.price.s2',{}],zeig:1,rufe:[['bliss','fi.price.r2']]});
 return{titel:'fi.price.titel',kurz:['fi.price.kurz',{n:j}],tafeln:T,wege:[
  {id:'dear',name:'fi.price.w.dear',tage:PRICE.tage,gewinn:[po('price.g.dear',20,'pct','w')],preis:[po('price.p.dear',PRICE.max,'men','s')],verzicht:[po('price.v.dear',PRICE.tage,'days','w')]},
  {id:'cheap',name:'fi.price.w.cheap',tage:PRICE.tage,gewinn:[po('price.g.cheap',PRICE.max,'men','s')],preis:[po('price.p.cheap',15,'pct','w')],verzicht:[po('price.v.cheap',PRICE.tage,'days','w')]},
  {id:'none',name:'fi.price.w.none',tage:PRICE.tage,gewinn:[po('price.g.none',0,'wert','w')],preis:[po('price.p.none',0,'gold','w')],verzicht:[po('price.v.none',PRICE.tage,'days','w')]}]}}
function standPrice(z,Z){var d=Z.d,h=heute(z),O=d?d.o:drei(z),r=Math.max(0,Z.tage-Z.n),kk='fi.price.kaeufer',kr='fi.price.ruf',kz='fi.price.zug',kv=typeof Z.vor[kk]==='number'?Z.vor[kk]:kaeufer(z,h-7,h-1),rv=typeof Z.vor[kr]==='number'?Z.vor[kr]:ruf(z,O);
 return{teil:Z.n/Z.tage,schritt:!Z.n?['fi.price.n.start',{}]:r<=1?['fi.price.n.letzt',{}]:['fi.price.n.'+(Z.weg==='cheap'?'cheap':'dear'),{n:r}],spieler:null,faeden:[{art:'wert',id:'gold',k:'fi.price.ein'}].concat(O.map(function(k){return{art:'stadt',id:String(k),k:name(z,k).slice(0,14)}})),
  wirkung:[vorNach(z,Z,'price.ein',von('stand'),'gold','price.q.ein'),wi('price.kaeufer',kv,d&&h>Z.start+1?kaeufer(z,Z.start+1,h-1):kv,'men','w','price.q.kaeufer'),wi('price.ruf',rv,ruf(z,O),'wert','w','price.q.ruf'),wi('price.zug',0,d?gedraengt(d):0,'men','w','price.q.zug')]}}

// ══════ Tell the World ══════
var ZM={L:null,z:null};function ziele(z){var L=orte(z);if(ZM.L!==L)ZM={L:L,z:sucheZiele(z,L)};return ZM.z}      // marktreise.js behält die Liste je Welt und Platz
function sucheZiele(z,L){var W,G,g,s=null,D;if(L.length<4||!RG())return null;W=RG().weltFuer(z.wg.seed>>>0,z.wg.ans);G=L.map(function(e){return{k:e[0],t:e[1],w:e[2],g:RG().groesse(W,e[0])}});
 G.forEach(function(e){if(!s||e.g>s.g||e.g===s.g&&e.w>s.w)s=e});for(g=2;g<=3;g++){D=G.filter(function(e){return e!==s&&e.g<=g&&e.g<s.g});if(D.length>=2)break}
 return D.length>=2?{stadt:s.k,dorf:D.sort(function(a,b){return a.t-b.t||a.k-b.k}).slice(0,12).map(function(e){return e.k})}:null}
function besucher(z,O,ab,bis){var S={},n=0;O.forEach(function(k){S[k]=1});function f(da){for(var i in da||{})if(da[i]>=ab&&da[i]<=bis&&S[i.slice(0,i.indexOf(':'))])n++}f(z.mr&&z.mr.da);f(z.mr&&z.mr.sw&&z.mr.sw.da);return n}
function gewichte(z,L){if(KO.AUS||AUS){pflege(z);return L}var Z=laeuft(z,'tell'),d=Z&&Z.d;if(!d||!d.o)return L;var S={};d.o.forEach(function(k){S[k]=1});var a=Z.weg==='rich'?TELL.stadt:TELL.dorf,b=Z.weg==='rich'?TELL.rest:TELL.fern;return L.map(function(e){return[e[0],e[1],e[2]*(S[e[0]]?a:b)]})}
function wahlTell(z){var O=ziele(z),P,A,o,T=[],m=rund(mittel(buch(z,ALLE),markt)),t=TELL.tage,h=heute(z);if(!O)throw new Error('keine Orte');P=RS()&&RS().netz();A=z.wg.ans;
 o=[O.stadt].concat(O.dorf.slice(0,5)).map(function(k){var e={k:A.orte[k]&0xFFFFFF,name:name(z,k)};if(P&&k<P.nO){e.x=P.pkt[k*2];e.y=P.pkt[k*2+1]}return e});
 T.push({d:{art:'karte',titel:'fi.tell.t1',orte:o,wege:o.slice(1).map(function(_,i){return[0,i+1]})},satz:['fi.tell.s1',{}],zeig:0,rufe:[['keeneye','fi.tell.r1']]});
 T.push({d:{art:'balken',titel:'fi.tell.t2',einheit:'gold',werte:[{k:'fi.tell.heute',n:m,ehr:'w'},{k:'fi.tell.krich',n:TELL.preis.rich,ehr:'w'},{k:'fi.tell.grich',n:Math.max(0,ERF.rich),ehr:'s'},{k:'fi.tell.knear',n:TELL.preis.near,ehr:'w'},{k:'fi.tell.gnear',n:Math.max(0,ERF.near),ehr:'s'}]},satz:['fi.tell.s2',{}],zeig:2,rufe:[['voss','fi.tell.r2']]});
 return{titel:'fi.tell.titel',kurz:['fi.tell.kurz',{ort:o[0].name}],tafeln:T,wege:[
  {id:'rich',name:'fi.tell.w.rich',tage:t,gewinn:[po('tell.g.rich',ERF.rich,'gold','s')],preis:[po('tell.p.rich',TELL.preis.rich*t,'gold','w')],verzicht:[po('tell.v.rich',50,'pct','w')]},
  {id:'near',name:'fi.tell.w.near',tage:t,gewinn:[po('tell.g.near',TELL.mehr.near,'men','s')],preis:[po('tell.p.near',TELL.preis.near*t,'gold','w')],verzicht:[po('tell.v.near',75,'pct','w')]},
  {id:'none',name:'fi.tell.w.none',tage:t,gewinn:[po('tell.g.none',0,'gold','w')],preis:[po('tell.p.none',0,'gold','w')],verzicht:[po('tell.v.none',t,'days','w')]}]}}
function standTell(z,Z){var d=Z.d,h=heute(z),g=KO.gebucht(z,Z.id),q=d?null:ziele(z),O=d?d.o:q?Z.weg==='rich'?[q.stadt]:q.dorf:[],r=Math.max(0,Z.tage-Z.n),kv='fi.tell.besucher',v=typeof Z.vor[kv]==='number'?Z.vor[kv]:rund(besucher(z,O,h-4,h-1)/4,1),m=vorNach(z,Z,'tell.markt',markt,'gold','tell.q.markt'),rest=d&&Z.n?Math.round(m.nach-m.vor-TELL.preis[Z.weg]):0;
 return{teil:Z.n/Z.tage,schritt:!Z.n?['fi.tell.n.start',{}]:r<=1?['fi.tell.n.letzt',{}]:['fi.tell.n.'+(Z.weg==='near'?'near':'rich'),{n:r}],spieler:null,faeden:[{art:'wert',id:'gold',k:'fi.tell.markt'}].concat(O.slice(0,Z.weg==='rich'?1:3).map(function(k){return{art:'stadt',id:String(k),k:name(z,k).slice(0,14)}})),
  wirkung:[wi('tell.besucher',v,d&&d.t?rund(d.v/d.t,1):v,'men','w','tell.q.besucher'),m,wi('tell.kosten',0,g.ein-g.aus,'gold','b','tell.q.kosten'),wi('tell.rest',0,rest,'gold','s','tell.q.rest')]}}

// ══════ Zwischenstand ohne Wahl ══════
function anlass(z,immer){var k=KB(),R=RAT(),T,n,B,V,P,ist,m;if(!k||!R||!z.fi)return null;T=k.tage(z,60);n=T.length-1;if(n<2*ALLE)return null;      // zwei volle Wochen, sonst gibt es nichts zu vergleichen
 var voll=T.slice(0,-1),neu=voll.slice(-ALLE),alt=voll.slice(-2*ALLE,-ALLE);B=R.bild(voll,k.kasse(z),{tage:7});V=R.bild(voll.slice(0,-ALLE),voll[n-ALLE-1].kasse,{tage:7});
 function hoch(L){return L.reduce(function(m,d){return Math.max(m,d.kasse)},0)}P=V.prognose;ist=voll[n-1].kasse;m=hoch(voll.slice(0,-ALLE));
 var a=B.aus>B.ein?'minus':B.best&&V.best&&B.best!==V.best?'best':hoch(neu)>m*1.25?'rekord':P&&(ist>P.gold+2*P.plus||ist<P.gold-2*P.minus)?'daneben':null;if(!a&&immer)a='ruhig';
 return a?{a:a,B:B,V:V,T:voll,neu:neu,alt:alt,n:a==='minus'?B.aus-B.ein:a==='rekord'?hoch(neu):a==='daneben'?Math.abs(ist-P.gold):a==='ruhig'?ist:B.quellen[0].ein,q:B.best}:null}
function bericht0(z){var A=anlass(z,1);if(!A)throw new Error('kein Anlass');var Q=A.B.quellen.filter(function(q){return q.ein>0}),f=Q.slice(0,5),rest=Q.slice(5).reduce(function(s,q){return s+q.ein},0),W=f.map(function(q){return{k:'fi.q.'+q.id,n:q.ein,ehr:'w'}});if(rest)W.push({k:'fi.q.rest',n:rest,ehr:'w'});
 var T=[{d:{art:'verlauf',titel:'fi.kasse.t1',einheit:'gold',reihen:[{k:'fi.kasse.gold',p:A.T.slice(-30).map(function(d){return[d.tag,d.kasse]}),ehr:'w'}]},satz:['fi.kasse.s1',{n:Math.min(30,A.T.length)}],zeig:0,rufe:[['synergus','fi.kasse.r1']]}];
 if(W.length)T.push({d:{art:'balken',titel:'fi.kasse.t2',einheit:'gold',werte:W},satz:['fi.kasse.s2',{}],zeig:0});
 if(f.length)T.push({d:{art:'vergleich',titel:'fi.kasse.t3',einheit:'gold',paare:f.map(function(q){return{k:'fi.q.'+q.id,vor:rund(A.alt.reduce(function(s,d){return s+von(q.id)(d)},0)),nach:q.ein,ehr:'w'}})},satz:['fi.kasse.s3',{}],zeig:0});
 return{titel:'fi.kasse.titel',kurz:['fi.kasse.kurz.'+A.a,{n:A.n}],tafeln:T,wege:[]}}

// ══════ Anschluss ans Komitee ══════
var TH={lock:{H:5,ok:function(z,B){return gold(z)>=LOCK.min&&B.length>=2},wahl:wahlLock,stand:standLock},price:{H:7,ok:function(z,B){return frei(z)&&z.wv.teile.length>0&&B.some(function(d){return von('stand')(d)>0})&&orte(z).length>=3},wahl:wahlPrice,stand:standPrice},
 tell:{H:7,ok:function(z,B){return !!z.wv&&gold(z)>=TELL.min&&B.length>=2&&!!MG()&&!MG().AUS&&!!ziele(z)},wahl:wahlTell,stand:standTell}},REIHE=['lock','price','tell'];
function themen(z){var L=[],t=heute(z),B=buch(z,ALLE),dran=Math.floor(t/5)%3;KO.offen(z).forEach(function(Z){var T=Z.phase===ID&&TH[Z.thema];if(T&&Z.n===T.H)L.push({id:Z.thema,art:'stand',rang:1,ziel:Z.id,titel:'fi.'+Z.thema+'.titel'})});
 REIHE.forEach(function(k,i){if(TH[k].ok(z,B))L.push({id:k,art:'wahl',rang:i===dran?3:2,titel:'fi.'+k+'.titel'})});      // reihum, damit nicht immer dasselbe Thema vorn liegt
 if(t%ALLE===0&&anlass(z))L.push({id:'kasse',art:'stand',rang:1,titel:'fi.kasse.titel'});return L}
function bericht(z,Z,ende){var p='fi.'+Z.thema+'.',s=ende&&Z.stand?Z.stand:TH[Z.thema].stand(z,Z),w=s.wirkung,g=w.filter(function(x){return x.e==='gold'}),h=w[0],par={n:Math.max(0,Z.tage-Z.n),a:Math.abs(h.nach),b:Math.abs(rund(h.nach-h.vor,1)),k:Math.abs(w[2].nach),r:Math.abs(w[3].nach)},T=[{d:{art:'vergleich',titel:p+'b1',einheit:'gold',paare:g.map(function(x){return{k:x.k,vor:x.vor,nach:x.nach,ehr:x.ehr}})},satz:[p+'bs1',{}],zeig:0}];
 if(Z.lauf&&Z.lauf.p.length>=3)T.push({d:{art:'verlauf',titel:p+'b2',einheit:h.e,reihen:[{k:Z.lauf.k,p:Z.lauf.p,ehr:Z.lauf.ehr}]},satz:[p+'bs2',{}],zeig:0});
 var u=Z.thema==='lock'?'':Z.thema==='tell'?w[3].nach>=0?'.gut':'.schlecht':h.nach>=h.vor?'.gut':'.schlecht';return{titel:p+'titel',kurz:[p+(ende?'e':'h')+u,par],tafeln:T,wege:[]}}
function vortrag(z,t){if(t.id==='kasse')return bericht0(z);if(t.art==='wahl')return TH[t.id].wahl(z);var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return bericht(z,Z,t.art==='ende')}
function start(z,w,Z){var q;if(w==='none')return{ok:1,ohne:1};
 if(Z.thema==='lock'){if(!KB()||!z.fi)return{ok:0,grund:'no'};Z.d={l:w==='above'?[heute(z),anteil(z,w)]:[-1,0]};return{ok:1}}
 if(Z.thema==='price'){if(!frei(z))return{ok:0,grund:'no'};Z.d={o:drei(z),r:0,k:heute(z),t:0};return{ok:1}}      // der angebrochene Tag zählt nicht
 q=ziele(z);if(!q||!KO.buche(z,Z.id,'tag0',-TELL.preis[w],'fi.tell.q.ruf'))return{ok:0,grund:'no'};Z.d={o:w==='rich'?[q.stadt]:q.dorf,v:0,t:0};return{ok:1}}
function tag(z,Z){var d=Z.d,h=heute(z);if(!d)return'hinfaellig';
 if(Z.thema==='lock'){d.l=[h,anteil(z,Z.weg)];return}
 if(Z.thema==='price'){if(!z.wv)return'hinfaellig';if(Z.n+1<Z.tage)plan(z,gedraengt(d),ART.near);return}
 if(h-1>Z.start){d.v+=besucher(z,d.o,h-1,h-1);d.t++}
 if(Z.n+1<Z.tage){if(!KO.buche(z,Z.id,'tag'+(Z.n+1),-TELL.preis[Z.weg],'fi.tell.q.ruf'))return'hinfaellig';plan(z,TELL.mehr[Z.weg],rufen(z,Z.weg))}}      // kein Geld für die Ausrufer: Sie gehen heim, mehr geschieht nicht
function stand(z,Z){return TH[Z.thema].stand(z,Z)}
function ende(){}      // die Rücklage gibt pflege zurück, sobald das Ziel weg ist; Hebel und Gewichte gelten nur, solange es läuft

// Hüllen: gleich nach dem Komitee umbuchen und zählen
['schritt','befehl'].forEach(function(f){var alt=KO[f];KO[f]=function(z){var r=alt.apply(this,arguments);try{pflege(z);if(f==='schritt')zaehle(z)}catch(x){if(root.console)root.console.warn('FI9:',x)}return r};if(alt.fi)KO[f].fi=1});
var P={KO:KO,AUS:AUS,LOCK:LOCK,PRICE:PRICE,TELL:TELL,ERF:ERF,laeuft:laeuft,schild:schild,gewichte:gewichte,pflege:pflege,anlass:anlass,ziele:ziele};if(NODE)module.exports=P;root.AT3FINANZZIEL=P;
if(!AUS){KO.melde({id:ID,themen:themen,vortrag:vortrag,start:start,tag:tag,stand:stand,ende:ende});MN()}
})(typeof self!=='undefined'?self:globalThis);
