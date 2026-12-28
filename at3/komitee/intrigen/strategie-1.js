// WAS DIE DATEI TUT: Cassians erste Strategie S1 „The Price of Bread“ (AT3 Schritt PM7, INTRIGENPLANER_FAHRPLAN.md). Eine Stadt, die ihren Weizen kauft, drei Wege zum Preis. Weltkern und Node, geladen von komitee/intrigen.js, meldet sich bei kette.js an.
// Wege: war = E17 Krieg → E10 verstecken → E1 Weizenhof überfallen → E29 Beute dort verkaufen · gate = E10 → E14 Sperre → E18 Speicher → E6 nachts zum Kornverwalter · ditch = E3 Kornkarren abfangen → E4 umziehen → E29 nur die Beute verkaufen.
// Kernwirkung: war und gate = der Preis lag an D.tage Tagen mindestens D.mehr über „ohne uns“ (Schattenmarkt), und der versteckte Vorrat ist freigegeben. ditch = eine Lieferung kam nicht an (oder die Angeheuerten haben zugeschlagen). Zum Preis sagt er dort ehrlich nichts zu.
// Ein Ort taugt nur, wenn die Vorschau des Marktkerns mit Reserve (D.schau) über der Schwelle liegt: versteckte Hälfte plus alles, was bis dahin nicht mehr kommt, in einem Zug entnommen.
// Wartet die Kette auf den Spieler, ruft das Komitee tag nicht. Damit der versteckte Vorrat trotzdem pünktlich bezahlt wird, gibt freigeben() ihn dann von hier aus frei, mit der nächsten Nummer des Glieds E10.
// Nie der eigene Weizen: war verkauft nur vom Raubwagen, ditch nur so viel, wie seit dem Anheften ins Lagerhaus dazukam.
// Zahlen: daten/komitee-intrigen.json s1 (Vorschläge, Regel 11). Preise überall als Gold für 100 Stück. Texte: pm.s1. in sprache/komitee-intrigen-en.json.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',TAG=12000,GW=600,P='pm.s1.',DAT=null;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(NODE)return require('../../daten/'+f+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+f+'.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(DAT)return DAT;var I=json('komitee-intrigen');DAT=Object.assign({},I.s1);DAT.jeTag=I.deckel.jeTag;DAT.rueck=I.deckel.rueck;DAT.frei=I.markt.E10.frei;DAT.anteil=json('hebel').mangel.anteil;DAT.beute=json('hebel').mangel.beuteAnteil;DAT.brand=json('hebel-n16c').sabotage.speicher.anteil;return DAT}
function KO(){return root.AT3KOMITEE}
function BU(){return root.AT3PMBUCH}
function KE(){return root.AT3PMKETTE}
function MA(){return root.AT3PMMAENNER}
function heute(z){return Math.floor(z.tick/TAG)}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function po(k,n,e,ehr){return{k:P+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr,q){return{k:P+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:P+q}}
function letzte(L){return L[L.length-1]}
// Welche Fassung eines Satzes: fest je Stadt, damit ein Vortrag beim zweiten Öffnen gleich klingt
function satz(k,M){return P+k+'.'+(1+(M.k+M.c.k)%3)}
function name(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}

// ── Die Stadt: isst Weizen, baut kaum welchen ──
function findet(Z){return Z.filter(function(e){return e.art==='luecke'&&e.w===D().ware&&e.macht<=e.isst*D().selbst}).map(function(e){return{c:{k:e.k,w:e.w,g:e.g,zk:e.k},wert:e.wert,l:{name:e.name,isst:Math.round(e.isst),macht:Math.round(e.macht),tage:e.tage}}})}
// Eigene Fragen für Tafeln und Zusage: Preis mit uns nach 2, 4 und 6 Tagen, die Nachbarn
var TAGE=[2,4,6];
function weg(A,c,t,brand){var w=A.ang&&A.ang.w&&A.ang.w[c.w],g=finde(A.ri&&A.ri.gruppen,function(e){return e.id===c.g}),v,h;if(!w||!g)return 0;v=w.v;h=Math.floor(v*D().anteil);if(brand)h+=(v-h)*D().brand;return Math.min(v,h+Math.max(0,g.ein)*t)}
var mehr={
 frag:function(c,A){if(!A.ang)return[{n:'ang',art:'angebot',d:{k:c.k,l:[c.w]}},{n:'ri',art:'rinfo',d:{k:c.k,cut:1e-9}},{n:'nb',art:'nachbarn',d:{k:c.k,max:3}}];if(A.v6||!(weg(A,c,6)>0))return[];
  return TAGE.map(function(t){return{n:'v'+t,art:'vorschau',d:{k:c.k,tage:t,e:{art:'liefer',g:c.g,m:-Math.round(weg(A,c,t))}}}}).concat({n:'b6',art:'vorschau',d:{k:c.k,tage:6,e:{art:'liefer',g:c.g,m:-Math.round(weg(A,c,6,1))}}})},
 akt:function(c,A){var w=A.ang&&A.ang.w&&A.ang.w[c.w],G=function(V){return finde(V&&V.gruppen,function(e){return e.id===c.g})},v6=G(A.v6),b6=G(A.b6),g=finde(A.ri&&A.ri.gruppen,function(e){return e.id===c.g});if(!w||!v6||!b6)return{};
  return{v:Math.round(w.v),ein:g?Math.round(g.ein):0,mit:TAGE.map(function(t){var q=G(A['v'+t])||v6;return[t,Math.round(q.mit/q.ohne*100)/100]}),q:Math.round(v6.mit/v6.ohne*100)/100,qb:Math.round(b6.mit/b6.ohne*100)/100,nb:(Array.isArray(A.nb)?A.nb:[]).map(function(e){return e.k}).slice(0,3)}}};
// Allein bewirken Gerücht und Sperre in einer Stadt mit vollen Scheunen nichts (Befund 7), erst mit der versteckten Hälfte zusammen. Darum bekommt ihr Zettel die Vorschau der ganzen Kette
function frage(id,f,M){if(f.n!=='vor'||id!=='E17'&&id!=='E14')return f;var v=M.x.v,h=v*D().anteil;if(!(v>0))return f;if(id==='E14')h+=(v-h)*D().brand;return{n:f.n,art:f.art,d:{k:f.d.k,tage:4,e:{art:'liefer',g:M.c.g,m:-Math.round(Math.min(v,h+M.x.ein*4))}}}}      // vier Tage: weiter voraus lässt die Vorschau den Preis bei vollen Scheunen von selbst fallen, der echte Markt tut das nicht
// Die Auskunft fragt, ob der Ort mit seinem heutigen Vorrat ohne Händler zu wenig hätte. Volle Scheunen: nein. Hier ist die Hälfte aber schon versteckt, und die Vorschau der Kette (q) hat gezeigt, dass es reicht
function lies(id,A,M){if(id!=='E17'&&id!=='E14'||!A.ri||!((id==='E17'?M.x.q:M.x.qb)>=D().schau))return A;var ri=Object.assign({},A.ri);ri.gruppen=(ri.gruppen||[]).map(function(g){return g.id===M.c.g?Object.assign({},g,{zMono:Math.max(g.zMono,g.p*(id==='E17'?M.x.q:M.x.qb))}):g});return Object.assign({},A,{ri:ri})}
function zettel(){return[['E17',{a:'krieg'}],['E10',{}],['E14',{}],['E18',{a:'speicher'}]]}
function taugt(z,M){var a=M.c.markt,x=M.x;if(!x.mit)return'frage';if(a.E10&&a.E10.x)return a.E10.x;if(x.q<D().schau)return'schwach';if(a['E17.krieg'].x&&(a.E14.x||a['E18.speicher'].x))return a['E17.krieg'].x;return''}

// ── Die Mission jedes Wegs ──
// Der nächste Weizenhof mit wenigen Wachen (höchstens D.wachen), sonst der nächste überhaupt. Je Prüfung höchstens D.jeMal neue Orte, der Fund bleibt in der Mappe
function hof(z,M){var c=M.c,R=root.AT3PMLAGE.ring(z),n=0,B,i;if(M.hof){B=MA().betriebe(z,{k:M.hof.k,w:c.w,betrieb:M.hof.b})[0];if(B)return M.hof;M.hof=null;M.hi=0}
 if(!R)return null;for(i=M.hi|0;i<Math.min(R.k.length,D().hoefe)&&n<D().jeMal;i++,n++){B=MA().betriebe(z,{k:R.k[i],w:c.w}).filter(function(b){return b.waren.some(function(w){return w.w===c.w&&w.jetzt>0})}).sort(function(a,b){return a.n-b.n})[0];
  if(B){var H={k:R.k[i],n:B.n,m:finde(B.waren,function(w){return w.w===c.w}).jetzt,ort:B.ort.name,b:kurz(B)};if(B.n<=D().wachen){M.hof=H;M.hi=i+1;return H}if(!M.hn)M.hn=H}}
 M.hi=i;if(M.hn&&i>=Math.min(R.k.length,D().hoefe)){M.hof=M.hn;return M.hof}return null}
// Nur, was E1 und der Ersatz „ueberfall“ davon lesen: Der ganze Datensatz wäre für die Kette zu groß
function kurz(B){return{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}}
// Der Kornverwalter: wer Speicher, Mühle, Bäckerei oder Lager leitet, sonst ein anderer Leiter mit gefüllter Truhe
var KORN=['granary','mill','bakery','warehouse','market'];
function verwalter(z,M){var c=M.c,G,W,L,i,x,E6=KE().gliedVon('E6'),E25=KE().gliedVon('E25');function geht(nr){var q={ziel:'',k:c.k,w:c.w,person:nr,ids:[]};x=E6.geht(z,q);return(!x||x==='men')&&!E25.geht(z,q)}
 if(M.wer!=null&&geht(M.wer))return M.wer;M.wer=null;W=root.AT3PMWORT.welt(z,c.k,[]);if(!W)return null;L=W.gebaeude.filter(function(g){return g.typ!=='palace'&&g.leiter}).map(function(g){var r=KORN.indexOf(g.typ);return{nr:+g.leiter.slice(1),r:r<0?9:r}}).sort(function(a,b){return a.r-b.r||a.nr-b.nr});
 for(i=0;i<L.length&&i<D().leiter;i++)if(geht(L[i].nr)){M.wer=L[i].nr;return M.wer}return null}
// Wohin mit der Beute aus dem Graben: in die Stadt selbst, wenn ein Karren dorthin fahren kann (nach Great Lionowgate führt vom Ludus nur ein Pfad), sonst in die nächste offene
function absatz(z,k){var F=hol('AT3FUHREN','fuhren.js'),L=F&&F.ziele?F.ziele(z).filter(function(e){return e.offen}):[];return L.length&&!L.some(function(e){return e.ort===k})?L[0].ort:k}
var WEGE=[
 {id:'war',name:P+'w.war',tage:14,kette:[['E17',{a:'krieg'}],['E10',{}],['E1',{}],['E29',{}]],bau:function(z,M){var H=hof(z,M);return H?[['E17',{a:'krieg'}],['E10',{}],['E1',{verkauf:1,k:H.k,zk:M.k,betrieb:H.b}],['E29',{w:''}]]:null}},      // w leer: was der Raubwagen nicht bringt, holt er nie aus deinem Lager
 {id:'gate',name:P+'w.gate',tage:14,kette:[['E10',{}],['E14',{}],['E18',{a:'speicher'}],['E6',{}]],bau:function(z,M){var p=M.x.qb>=D().schau?verwalter(z,M):null;return p!=null?[['E10',{}],['E14',{}],['E18',{a:'speicher'}],['E6',{person:p}]]:null}},
 {id:'ditch',name:P+'w.ditch',tage:14,selten:1,kette:[['E3',{}],['E4',{}],['E29',{}]],bau:function(z,M){var B=MA().betriebe(z,{k:M.k})[0],o={zk:null};if(B)o.betrieb=kurz(B);return[['E3',o],['E4',{}],['E29',{w:'',zk:absatz(z,M.k)}]]}}];

// ── Vortrag ──
// Preise zum Zeigen: heutiger Preis mal das Verhältnis mit zu ohne uns aus der Vorschau. Ihre absoluten Zahlen sinken bei vollen Scheunen von selbst, das Verhältnis trifft (tests/at3-pm7.cjs)
function preise(M){var o=letzte(M.p)[2];return{ohne:o,mit:M.x.mit.map(function(e){return[e[0],Math.round(o*e[1])]}),b:Math.round(o*M.x.qb)}}
function orte(z,M){var N=hol('AT3REISEN','reisen.js'),A=z.wg.ans,R=N&&N.netz?N.netz():null,L;L=[M.k].concat(M.x.nb||[]).map(function(k){var e={k:A.orte[k]&0xffffff,name:name(z,k)};if(R&&R.pkt&&k*2+1<R.pkt.length){e.x=Math.round(R.pkt[k*2]);e.y=Math.round(R.pkt[k*2+1])}return e});
 L.push({k:Math.floor(z.gla.sx/1024)+Math.floor(z.gla.sy/1024)*GW,name:P+'ludus',x:Math.round(z.gla.sx),y:Math.round(z.gla.sy)});return L}
function zurueck(M,preis,tage,mit){var a=M.c.markt.E10,roh=Math.floor((a.m||0)*mit/100*D().beute),c=Math.floor(preis*(D().rueck-1));return Math.min(roh,preis+Math.min(c,D().jeTag*tage))}
function vortrag(z,M,L){var x=preise(M),l=M.l,p=M.p,jetzt=letzte(p),nb=(M.x.nb||[]).length,O=orte(z,M),T=[],bis=letzte(x.mit)[1];
 T.push({d:{art:'balken',titel:P+'t1',einheit:'units',werte:[{k:P+'isst',n:l.isst,ehr:'w'},{k:P+'macht',n:l.macht,ehr:'w'}]},satz:[satz('s1',M)+(l.macht?'b':'a'),{n:l.isst,m:l.macht,ort:l.name}],zeig:1,rufe:[['keeneye',P+'r1'],['greasepalm',P+'r2']]});
 T.push({d:{art:'verlauf',titel:P+'t2',einheit:'gold',reihen:[{k:P+'bisher',p:p.map(function(e){return[e[0],e[2]]}),ehr:'w'},{k:P+'mituns',p:[[jetzt[0],jetzt[2]]].concat(x.mit.map(function(e){return[jetzt[0]+e[0],e[1]]})),ehr:'s'}]},satz:[satz('s2',M),{n:bis,m:x.ohne}],zeig:1,rufe:[['synergus',P+'r3']]});
 T.push({d:{art:'karte',titel:P+'t3',orte:O,wege:O.slice(1,1+nb).map(function(_,i){return[0,i+1]}).concat([[nb+1,0]])},satz:[satz('s3',M),{ort:l.name}],zeig:0,rufe:[['bliss',P+'r4']]});
 return{titel:P+'titel',kurz:[satz('kurz',M),{ort:l.name}],tafeln:T,wege:L.map(function(e){return karte(z,M,e)})}}
function karte(z,M,e){var x=preise(M),id=e.W.id,g,p,v=[po('v.plan',0,'wert','w')],bis=letzte(x.mit)[1];p=[po(e.preis?'p.gold':'p.nichts',e.preis,'gold','w')];
 if(id==='ditch'){g=[po('g.karren',0,'wert','s'),po('g.keinpreis',0,'wert','s')];p=[po('p.reserve',e.preis,'gold','w'),po('p.ditch',e.maenner,'men','w')];v=[po('v.arena',e.maenner,'men','w'),po('v.plan',0,'wert','w')]}
 else{var mit=id==='gate'?x.b:bis;g=[po('g.mit',mit,'gold','s'),po('g.ohne',x.ohne,'gold','s'),po('g.zurueck',zurueck(M,e.preis,e.tage,mit),'gold','s')];
  if(id==='war')g.push(po('g.beute',M.hof.m,'wert','s'));else g.push(po('g.truhe',0,'wert','s'));p.push(po('p.'+id,e.maenner,'men','w'));v.push(po('v.deckel',D().jeTag,'gold','w'))}
 return{id:id,name:e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:v}}

// ── Unterwegs ──
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function glied(k,g){return k?finde(k.g,function(e){return e.g===g}):null}
function lager(z,w){var L=hol('AT3LAGER','lagerhaus.js');return z.lag&&L&&L.frei?L.frei(z,w):0}
function ruf(z,k){var S=hol('AT3STADTRUF','stadtruf.js'),r=S&&S.antwort(z,{orte:[k]}).orte[k];return r?Math.round(r.p):0}
function merke(z,M,Z,e){return{lag:lager(z,M.c.w),ruf:ruf(z,M.k),men:e.maenner,hof:e.W.id==='war'?M.hof.k:null,isst:M.l.isst}}
// Der versteckte Vorrat wird bezahlt, auch wenn die Männer noch im Gras liegen
function freigeben(z,id){var k=kette(z,id),e=glied(k,'E10'),a;if(!e||e.st!==1||!e.s.q||e.s.fr||heute(z)-e.s.t<D().frei||e.nr>=49)return;a={kern:'markt',art:'beute',d:{k:k.c.k,von:e.s.q},nr:(e.i+1)*100+(e.e?50:0)+e.nr+1};if(BU().auf(z,id,'E10',a)){e.nr++;e.s.fr=1}}
function vorTag(z,Z,L){var k=kette(z,Z.id),e;if(!k)return;if(L.w==='ditch'&&k.kette[2]&&!((e=glied(k,'E29'))&&e.s.da)){e=Math.floor(lager(z,L.ware)-(L.x.lag||0));k.kette[2][1]=Object.assign({zk:k.kette[2][1].zk},e>0?{m:e}:{w:''})}}      // nur die Beute
function guteTage(L){return(L.p||[]).slice(1).filter(function(e){return e[1]>=e[2]*(1+D().mehr)}).length}
function kern(z,Z){var k=kette(z,Z.id),L=z.pm&&z.pm.l&&z.pm.l[Z.id],e;if(!k||!L)return 0;if(L.w==='ditch')return k.g.some(function(x){return x.i===0&&x.st===1})?1:0;
 e=glied(k,'E10');if(e&&e.st===1&&!(e.s.fr&&(e.s.ein!=null||heute(z)-e.s.t>D().frei+3)))return 0;return guteTage(L)>=D().tage?1:0}
// Verkaufte Beute, beim Besuch bei Nacht das Gold aus der Truhe
function beute(z,k,L){var e,r;if(L&&L.w==='gate'){e=k&&k.kette[3]&&k.kette[3][1];r=e&&z.gla&&z.gla.na&&z.gla.na.raub[k.c.k+'.'+e.person];return r&&r.t>=L.t0*TAG?r.g|0:0}e=glied(k,'E29');return e&&e.s&&e.s.gold|0||0}
function stand(z,Z,L,M){var g=KO().gebucht(z,Z.id),k=kette(z,Z.id),p=letzte(L&&L.p||M&&M.p||[])||[0,0,0],K='pm.s1.preis',v=Z.vor&&typeof Z.vor[K]==='number'?Z.vor[K]:p[1],r=L?ruf(z,L.k):M?ruf(z,M.k):0,o=L?L.k:M?M.k:0,F=[{art:'stadt',id:String(o),k:String(L?L.x.name:M?M.l.name:'?').slice(0,18)},{art:'ware',id:L?L.ware:M?M.c.w:'wheat',k:P+'weizen'},{art:'wert',id:'gold',k:P+'gold'}],W;
 if(L&&L.x.hof!=null&&L.x.hof!==L.k)F.push({art:'stadt',id:String(L.x.hof),k:name(z,L.x.hof).slice(0,18)});
 W=[wi('preis',v,p[1],'gold','w','q.preis'),wi('gold',0,g.ein-g.aus,'gold','b','q.gold'),wi(Z.weg==='gate'?'truhe':'beute',0,beute(z,k,L),'gold','w',Z.weg==='gate'?'q.truhe':'q.beute'),wi('ruf',L?L.x.ruf|0:r,r,'wert','w',!L||r===(L.x.ruf|0)?'q.ruf0':'q.ruf')];
 return{faeden:F,wirkung:W}}

// ── Bericht ──
function ernte(z,Z,L){var k=kette(z,Z.id),zw=0,tot=0,g=KO().gebucht(z,Z.id),hoch=[0,0,0],E=k?k.g:[],ers=E.some(function(e){return e.e===1}),e29=glied(k,'E29');E.forEach(function(e){if(e.s)zw+=e.s.zw|0});
 (k&&k.c.ids||[]).forEach(function(p){var m=z.gla&&z.gla.per[p];if(!m||!m.g||m.g.dead)tot++});L.p.slice(1).forEach(function(e){if(e[1]/e[2]>hoch[1]/(hoch[2]||1)||!hoch[1])hoch=e});
 return{zw:zw,tot:tot,ein:g.ein,aus:g.aus,hoch:hoch,gut:guteTage(L),beute:beute(z,k,L),bm:e29&&e29.s?e29.s.m|0:0,ers:ers?1:0,aus1:k?k.aus:''}}
function bericht(z,Z,B){var x=B.x||{},p=B.p||[],w=Z.weg,h=x.hoch||[0,0,0],n=(x.ein|0)-(x.aus|0),T=[],s,V=p[0]||[0,0,0],hin=Z.wie==='hinfaellig'||B.wie==='hinfaellig';
 if(p.length>=3)T.push({d:{art:'verlauf',titel:P+'b1',einheit:'gold',reihen:[{k:P+'mituns1',p:p.slice(-30).map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:P+'ohneuns',p:p.slice(-30).map(function(e){return[e[0],e[2]]}),ehr:'s'}]},satz:[P+(w==='ditch'?'bs1.ditch':'bs1'),{n:h[1],m:h[2],t:h[0],g:x.gut|0}],zeig:0,rufe:[['synergus',P+'r5']]});
 T.push({d:{art:'balken',titel:P+'b2',einheit:'gold',werte:[{k:P+'bezahlt',n:x.aus|0,ehr:'b'},{k:P+'kam',n:x.ein|0,ehr:'b'},{k:P+(w==='gate'?'truhe':'beute'),n:x.beute|0,ehr:'w'},{k:P+'mittler',n:x.zw|0,ehr:'w'}]},satz:[P+(w==='ditch'&&n+(x.beute|0)<0?'bs2.ditch':x.zw>0?'bs2.zw':n+(x.beute|0)>=0?'bs2.gut':'bs2'),{n:x.zw|0,m:Math.abs(n+(x.beute|0))}],zeig:x.zw>0?3:1,rufe:[['greasepalm',P+'r6']]});
 if(x.men)T.push({d:{art:'balken',titel:P+'b3',einheit:'men',werte:[{k:P+'los',n:x.men,ehr:'w'},{k:P+'heim',n:x.men-(x.tot|0),ehr:'w'}]},satz:[P+(x.tot?'bs3.tot':x.ers?'bs3.ers':'bs3'),{n:x.tot|0,m:x.men}],zeig:1,rufe:x.tot?[]:[['keeneye',P+'r7']]});
 s=hin?'e.hin':'e.'+w+(w==='ditch'&&x.ers?'.ers':'')+(x.tot?'.tot':'');return{titel:P+'titel',kurz:[P+s,{ort:x.name||'?',n:h[1],m:h[2],v:V[1],g:x.gut|0,t:x.tot|0}],tafeln:T,wege:[]}}

var S={id:'S1',thema:'bread',rang:4,titel:P+'titel',findet:findet,zettel:zettel,frage:frage,lies:lies,mehr:mehr,taugt:taugt,wege:WEGE,kern:kern,vortrag:vortrag,merke:merke,vorTag:vorTag,taeglich:function(z,Z){freigeben(z,Z.id)},stand:stand,ernte:ernte,bericht:bericht,
 _:{hof:hof,verwalter:verwalter,D:D,guteTage:guteTage,freigeben:freigeben}};
if(KE())KE().strategie(S);if(NODE)module.exports=S;root.AT3PMS1=S;
})(typeof self!=='undefined'?self:globalThis);
