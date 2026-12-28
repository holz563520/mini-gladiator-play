// WAS DIE DATEI TUT: Nachrichten aus der Welt (AT3 Schritt MV8, MARKT_FAHRPLAN.md): self.AT3MARKTGEREDE. Reisende am Markt erzählen, was bei ihnen daheim los ist, lassen Bestellungen da und tragen den Ruf des Ludus heim.
// Zwei Hälften in einer Datei:
// · Weltkern (kern.js, einmal je Spielstunde nach dem Waffenstand): Bestellungen und Ruf, Spielstand z.mg (optional). Wer ankommt, bestellt vielleicht (fest aus Seed und Besuch, nie mehr, als er hat):
//   – am Stand: eine Waffe seiner Art (Bauer Keule oder Axt, Söldner Klinge, Ehemann Dolch, Schule Schild oder Helm). Er kommt am vereinbarten Tag wirklich wieder (marktreise.js wiederkommen, echte
//     Reise derselben Person) und nimmt das billigste passende Stück vom Stand zum vereinbarten Preis, ohne Feilschen (waffenstand.js k.best). Liegt keins da, geht er leer heim.
//   – per Karren: Ware nach seinem Heimatort bis zu einem Tag. Kommt ein eigener Karren (fuhren.js, Art bringen) rechtzeitig mit genug davon an, nimmt er sie zum vereinbarten Preis (liefern), der Rest geht wie
//     immer an den Markt dort.
//   Ruf: Wer geht, nimmt sein Urteil heim (gekauft, Schnäppchen, übers Ohr gehauen, nichts gefunden, Bestellung erfüllt oder verpasst) und ändert den Ruf des Ludus in seinem Ort (z.mg.ruf, verblasst mit der
//   Zeit). Guter Ruf schickt mehr Leute aus diesem Ort, schlechter weniger (gewichte, in marktreise.js aufbruch). Ohne Ruf ändert sich nichts an der Rechnung von MV1.
//   gerede(z, nr): echte Lage aus dem Weltkern für einen Besucher: Fehden seines Reichs (gleiche Rechnung wie handel.js), eigene Gladiatoren, nächste Arena, Karawanen von morgen (reisegruende.js erzeuge),
//   der reichste Leiter daheim (stadtleute.js, Gold nach den Käufen am Markt), Feiertag der Pilger (alle zehn Tage), Ruf, offene Bestellungen.
// · Hauptkern (spiel.js lädt die Datei, ludus/marktgast.js ruft karte): Abschnitt „News from …“ auf der Karte des Besuchers. Preise und Ereignisse kommen frisch vom Marktkern seines Orts (KARTE.markt),
//   alles andere aus gerede. Wahres wird nur aus diesen Daten erzählt; Gerüchte stehen mit dem Zeichen „Rumour“ da und sagen nie etwas als Tatsache. Ein Tipp führt mit einem Knopf auf der Weltkarte
//   genau zum Ort oder Haus, „Back to the market“ zurück (marktgast.js zeigeOrt, heim). Texte sprache/marktgerede-en.json (rede ist reine Rechnung, Test at3-mv8).
//   Der Abschnitt beginnt zugeklappt: sonst verdeckt die Karte am Handy das ganze Feld und den Besucher selbst.
// Kosten: Weltkern ein Blick je Spielstunde über die Besucher (höchstens 48) und Bestellungen (höchstens 60); gerede nur beim Antippen (rund 60 Personen, ein paar Wege). Hauptkern nichts je Bild.
// Zahlen in Z (Vorschläge, Regel 11). Notausschalter ?mv8=0 (auch ?mv=0): niemand bestellt, kein Ruf, keine Nachrichten; z.mg bleibt gespeichert, offene Bestellungen ruhen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]mv8?=0\b/.test(Q);
var GEH={};function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function STD(){return mod('AT3STAND','waffenstand.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function RS(){return root.AT3REISEN||(NODE?require('./reisen.js'):null)}
function RG(){return root.AT3REISEGRUND||(NODE?require('./reisegruende.js'):null)}
function LEU(){return root.AT3LEUTE||(NODE?require('./stadtleute.js'):null)}
function HER(){return root.AT3HERRSCHER||(NODE?require('./herrscher.js'):null)}
function DWI(){return root.AT3DWI||(NODE?require('./dealwithit.js'):null)}

var STAND=1,TAG=12000,STUNDE=500,M31=2147483647,MAX_B=60,MAX_ZU=30;
// Zahlen (Vorschläge, Regel 11). bestellt = so viele von 100 Besuchern bestellen; offen = höchstens so viele offene Bestellungen; stand: wieder da nach [von, bis] Tagen, Preis in % der Schätzung
// am Stand, wartet so viele Tage auf eine Reise; karren: Frist [von, bis] Tage, Preis in % des Grundpreises, Wert der Ladung [von, bis] Gold; ruf: höchstens ±max, verblasst um 1 je halt Tage,
// zug = so viel Ruf verdoppelt (bzw. halbiert nicht ganz) die Besucher eines Orts; urteil = Ruf je Heimkehr.
var Z={bestellt:30,offen:12,stand:{tage:[3,7],auf:[130,160],warte:2},karren:{tage:[6,12],auf:[150,200],wert:[40,240]},ruf:{max:60,halt:5,zug:100},
 urteil:{kauf:3,schnaeppchen:4,traum:-2,geplatzt:-2,nichts:-2,leer:-1,erfuellt:8,verpasst:-3}};
// Was die Arten bestellen: stand = % der Bestellungen am Stand (Rest Karren), def = [Sorte, Art] wie in waffen.js, ware = [Ware, Name, Grundpreis] wie in daten/waren.json (Test vergleicht)
var ARTEN={
 bauer:{stand:50,def:[['weapon','club'],['weapon','axe']],ware:[['wheat','Wheat',2],['flour','Flour',4],['salt','Salt',2],['rope','Rope',4],['iron-bars','Iron bars',10],['leather','Leather',5],['beer','Beer',3],['cheese','Cheese',6]]},
 soeldner:{stand:60,def:[['weapon','gladius'],['weapon','short'],['weapon','long'],['weapon','dagger']],ware:[['salted-rations','Salted rations',3],['wine','Wine',10],['leather','Leather',5],['bandages','Bandages',2],['salves','Salves',8],['iron-bars','Iron bars',10]]},
 ehemann:{stand:50,def:[['weapon','dagger']],ware:[['olive-oil','Olive oil',8],['wine','Wine',10],['honey-cakes','Honey cakes',4],['perfume','Perfume',28],['cloth','Cloth',6],['soap','Soap',5]]},
 witwe:{stand:0,def:[],ware:[['candles','Candles',2],['incense','Incense',4],['oil-lamps','Oil lamps',3],['linen','Linen',6],['honey','Honey',4],['bread','Bread',3]]},
 schule:{stand:50,def:[['shield','smallshield'],['shield','roundshield'],['shield','scutum'],['armor','helm']],ware:[['bandages','Bandages',2],['salves','Salves',8],['training-dummies','Training dummies',7],['arena-sand','Arena sand',2],['salted-rations','Salted rations',3],['iron-bars','Iron bars',10]]},
 sammler:{stand:0,def:[],ware:[['fine-wine','Fine wine',142],['jewellery','Jewellery',15],['statues','Statues',30],['busts','Busts',15],['gladiator-portraits','Gladiator portraits',12],['glassware','Glassware',6]]}};

function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h>>>0}
function tagVon(z){return Math.floor(z.tick/TAG)}
function seedVon(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}
function neu(){return{nr:1,B:[],ruf:{},g:{},zahl:{best:0,erf:0,verp:0,gold:0}}}
function offen(o){return o.st===0||o.st===3}
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ══════ Ruf ══════
// r = [Wert, Tag der letzten Änderung]; verblasst zur Null hin
function eff(r,tag){if(!r)return 0;var a=Math.abs(r[0])-Math.floor(Math.max(0,tag-r[1])/Z.ruf.halt);return a>0?(r[0]<0?-a:a):0}
// TD1 (diebe.js): Wer einen Taschendieb bemerkt, erzählt es daheim. Eigener Anteil z.td.ruf, gleiche Form und gleiches Verblassen. Er zählt beim angezeigten Ruf und dafür, woher Schaulustige kommen. Käufer brechen
// ohne ihn auf (gewichte ohne alle): Diebe sollen den eigenen Ständen nichts wegnehmen.
function klemm(w){return Math.max(-Z.ruf.max,Math.min(Z.ruf.max,w))}
function rufVon(z,k){if(!z)return 0;var t=tagVon(z),r=z.mg?eff(z.mg.ruf[k],t):0;return z.td&&z.td.ruf?klemm(r+eff(z.td.ruf[k],t)):r}
function rufDieb(z,k,v){var R=z.td.ruf,t=tagVon(z),w=klemm(eff(R[k],t)+v);if(w)R[k]=[w,t];else delete R[k]}
function rufDazu(z,k,v){var m=z.mg,t=tagVon(z),w=Math.max(-Z.ruf.max,Math.min(Z.ruf.max,eff(m.ruf[k],t)+v));if(w)m.ruf[k]=[w,t];else delete m.ruf[k]}
// marktreise.js aufbruch: Gewichte der Orte ringsum. Ohne Ruf dieselbe Liste wie vorher
function gewichte(z,L,alle){var FZ=z&&(z.ko||z.fi&&z.fi.r)&&mod('AT3FINANZZIEL','komitee/finanzen.js');if(FZ&&FZ.gewichte)L=FZ.gewichte(z,L);      // FI9 (Tell the World): die eine Stelle; ohne Ziel dieselbe Liste
 var D=alle&&z.td&&z.td.ruf;if(AUS||!z.mg&&!D)return L.slice();var R=z.mg?z.mg.ruf:{},t=tagVon(z),n=0,k;for(k in R)n++;if(D)for(k in D)n++;if(!n)return L.slice();
 return L.map(function(e){var r=D?rufVon(z,e[0]):eff(R[e[0]],t);return r?[e[0],e[1],e[2]*Math.max(.2,1+r/Z.ruf.zug)]:e})}

// ══════ Bestellungen ══════
function probe(kind,def){var s={id:'probe',kind:kind,def:def,q:0,durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0},src:'loot'};if(kind==='armor')s.material='metal';return s}
function bestellen(z,e){var m=z.mg,A=ARTEN[e.art],S=STD(),h=mix(zz(seedVon(z)^0x8b8e1d,e.k,e.pid)^Math.imul(e.nr,0x2545f491));if(!A||h%100>=Z.bestellt)return null;
 var n=0;for(var i=0;i<m.B.length;i++){var x=m.B[i];if(!offen(x))continue;n++;if(x.k===e.k&&x.pid===e.pid)return null}if(n>=Z.offen)return null;
 var stand=A.def.length&&(!A.ware.length||(h>>>8)%100<A.stand),tag=tagVon(z),o={id:m.nr,art:stand?'stand':'karren',k:e.k,pid:e.pid,los:e.los,name:e.name,ort:e.ort,tag:tag,st:0,von:e.nr,mr:0,gold:0,bis:0};
 if(stand){if(!S)return null;var d=A.def[(h>>>12)%A.def.length],T=Z.stand.tage,P=Z.stand.auf,tage=T[0]+(h>>>16)%(T[1]-T[0]+1),g=Math.round(S.schaetzung(probe(d[0],d[1]))*(P[0]+(h>>>20)%(P[1]-P[0]+1))/100);
  g=Math.min(g,e.beutel|0);if(g<3)return null;o.kind=d[0];o.def=d[1];o.gold=g;o.ab=(tag+tage)*TAG+(5+(h>>>24)%5)*STUNDE;o.bis=tag+tage+Z.stand.warte}
 else{var w=A.ware[(h>>>12)%A.ware.length],K=Z.karren,wert=K.wert[0]+(h>>>16)%(K.wert[1]-K.wert[0]+1),mm=Math.max(2,Math.min(40,Math.round(wert/w[2]))),au=K.auf[0]+(h>>>22)%(K.auf[1]-K.auf[0]+1),
   tg=K.tage[0]+(h>>>4)%(K.tage[1]-K.tage[0]+1),gk=Math.round(w[2]*mm*au/100);if(gk>(e.beutel|0)){mm=Math.floor((e.beutel|0)*100/(w[2]*au));gk=Math.round(w[2]*mm*au/100)}if(mm<1||gk<5)return null;
  o.w=w[0];o.wn=w[1];o.m=mm;o.gold=gk;o.bis=tag+tg}
 m.nr++;m.B.push(o);m.zahl.best++;return o}
function schliessen(z,o,st,gold){o.st=st;o.zu=tagVon(z);var m=z.mg;if(st===1){m.zahl.erf++;m.zahl.gold+=gold|0;o.bez=gold|0}else m.zahl.verp++;rufDazu(z,o.k,st===1?Z.urteil.erfuellt:Z.urteil.verpasst)}
function aufraeumen(m){var zu=m.B.filter(function(o){return !offen(o)});if(zu.length>MAX_ZU){var weg=new Set(zu.slice(0,zu.length-MAX_ZU));m.B=m.B.filter(function(o){return !weg.has(o)})}while(m.B.length>MAX_B)m.B.shift()}

// fuhren.js ankommen: Karren am Ziel, Art bringen. Nimmt, was bestellt ist, zum vereinbarten Preis; der Rest bleibt für den Markt. → Gold
function liefern(z,f){if(AUS||!z.mg||!f||!Array.isArray(f.w))return 0;var tag=tagVon(z),g=0;
 z.mg.B.forEach(function(o){if(o.art!=='karren'||o.st!==0||o.k!==f.k||tag>o.bis)return;var hat=0;f.w.forEach(function(x){if(x[0]===o.w)hat+=x[1]});if(hat<o.m)return;var rest=o.m;
  f.w.forEach(function(x){if(x[0]!==o.w||!rest||!x[1])return;var n=Math.min(rest,x[1]);x[2]-=n===x[1]?x[2]:Math.round(x[2]*n/x[1]);x[1]-=n;rest-=n});schliessen(z,o,1,o.gold);g+=o.gold});
 if(!g)return 0;f.w=f.w.filter(function(x){return x[1]>0});if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=g;z.bau.zaehler++}f.gold=(f.gold|0)+g;if(z.fu)z.fu.z++;return g}

// ══════ Einmal je Spielstunde (kern.js, nach dem Waffenstand) ══════
function kundeVon(z,nr){var L=z.wv&&z.wv.kunden||[];for(var i=0;i<L.length;i++)if(L[i].mr===nr)return L[i];return null}
function bestVon(z,id){var B=z.mg.B;for(var i=0;i<B.length;i++)if(B[i].id===id)return B[i];return null}
// Urteil über den Besuch, als Ruf daheim
function urteil(z,K){var U=Z.urteil;if(K.best){var o=bestVon(z,K.best.id);if(o&&o.st===3){if(K.kauft.length)schliessen(z,o,1,K.gold|0);else schliessen(z,o,2)}return 0}      // Ruf steckt schon in der Bestellung
 if(!K.kam)return U.leer;if(K.kauft.length){var a=K.handel&&K.handel.ausgang;return a==='schlecht'?U.schnaeppchen:a==='traum'?U.traum:U.kauf}return K.handel&&K.handel.ausgang==='geplatzt'?U.geplatzt:U.nichts}
function schritt(z){if(AUS||!z.mr||!MR())return;var L=z.mr.L,m=z.mg;if(!m){if(!L.length)return;m=z.mg=neu()}var tag=tagVon(z),da={},M=MR();
 L.forEach(function(e){var s=M.standVon(z,e),g=m.g[e.nr];da[e.nr]=1;
  if(!g&&s===1){g=m.g[e.nr]={v:null,r:0};if(!e.bst)bestellen(z,e)}if(!g)return;
  if(g.v==null){var K=kundeVon(z,e.nr);if(K&&K.kam>=0)g.v=urteil(z,K);else if(s===2){g.v=Z.urteil.leer;if(e.bst){var o=bestVon(z,e.bst.id);if(o&&o.st===3){schliessen(z,o,2);g.v=0}}}}
  if(s===2&&g.v!=null&&!g.r){g.r=1;if(g.v)rufDazu(z,e.k,g.v)}});
 for(var nr in m.g)if(!da[nr])delete m.g[nr];
 m.B.forEach(function(o){if(o.st===0&&o.art==='stand'&&z.tick>=o.ab){var n=M.wiederkommen?M.wiederkommen(z,o):0;if(n){o.st=3;o.mr=n}else if(tag>o.bis)schliessen(z,o,2)}
  else if(o.st===0&&o.art==='karren'&&tag>o.bis)schliessen(z,o,2);
  else if(o.st===3&&!L.some(function(e){return e.nr===o.mr}))schliessen(z,o,2)});      // Reise ausgefallen
 aufraeumen(m)}

// ══════ Auskunft für die Karte (Weltkern, nur beim Antippen) ══════
function punkt(k){var N=RS()&&RS().netz();return N&&k>=0&&k<N.nO?[N.pkt[k*2],N.pkt[k*2+1]]:null}
function ortName(z,k,C){if(C[k]!=null)return C[k];var O=MR().ortVon(z,k);return C[k]=O?O.name:'?'}
function bestKurz(o){var x={id:o.id,art:o.art,name:o.name,ort:o.ort,k:o.k,pid:o.pid,tag:o.tag,bis:o.bis,gold:o.gold,st:o.st};if(o.art==='stand'){x.kind=o.kind;x.def=o.def;x.ab=o.ab}else{x.w=o.w;x.wn=o.wn;x.m=o.m}if(o.bez!=null)x.bez=o.bez;return x}
function gerede(z,nr){if(AUS||!z||!z.mr||!MR()||!MR().daten())return null;var e=null,L=z.mr.L;for(var i=0;i<L.length;i++)if(L[i].nr===nr)e=L[i];if(!e)return null;
 var M=MR(),N=M.nah(z),tag=tagVon(z),C={},k=e.k,F={nr:nr,k:k,pid:e.pid,name:e.name,ort:e.ort,tag:tag,tick:z.tick,punkt:punkt(k),ruf:rufVon(z,k),fehde:[],glad:[],arena:null,karawane:[],reich:null,fest:null,best:[],alle:[],orte:[]};
 if(N&&N.L){var R=new Set();N.L.forEach(function(t){var o=t[0];if(o===k||F.fehde.length>=2)return;if(F.orte.length<8)F.orte.push(ortName(z,o,C));if(M.fehde(z,k,o,tag)){var r=M.reich?M.reich(z,o):o;if(R.has(r))return;R.add(r);F.fehde.push({k:o,ort:ortName(z,o,C),punkt:punkt(o)})}});
  // nächste Stadt mit Arena (Größe ab 5) unter den Orten ringsum, vom Heimatort aus gemessen
  var W=RG().weltFuer(seedVon(z),z.wg.ans),best=null;N.L.forEach(function(t){var o=t[0];if(RG().groesse(W,o)<5)return;var d=o===k?{t:0}:RS().dauer(k,o,0);if(d&&(!best||d.t<best.t))best={k:o,t:d.t}});
  if(best)F.arena={k:best.k,ort:ortName(z,best.k,C),punkt:punkt(best.k),h:Math.round(best.t/STUNDE)};
  // Karawanen von morgen (Handel, wie reisegruende.js sie anlegt)
  var Z_=new Set();RG().erzeuge(W,k,tag+1,function(gi,ziel){if(gi===0&&Z_.size<3&&ziel!==k)Z_.add(ziel)});Z_.forEach(function(o){F.karawane.push({k:o,ort:ortName(z,o,C)})});
  var GR=RG().GR&&RG().GR[4];if(GR&&GR.fest)F.fest={alle:GR.fest,in:(GR.fest-tag%GR.fest)%GR.fest}}
 // eigene Gladiatoren: wer daheim Gesprächsstoff ist
 var P=z.gla&&z.gla.per||{};Object.keys(P).forEach(function(id){var g=P[id]&&P[id].g;if(g&&!g.dead&&(g.fights|0)>0)F.glad.push({id:+id,name:g.name,wins:g.wins|0,kills:g.kills|0,fights:g.fights|0})});
 F.glad.sort(function(a,b){return b.wins-a.wins||b.kills-a.kills||a.id-b.id});F.glad=F.glad.slice(0,3);
 // der reichste Leiter daheim, der noch lebt und nicht verreist ist (Gold nach den Käufen am Markt)
 var O=M.ortVon(z,k);if(O&&LEU()){var AB=RG().abwesend(z,O),T=z.dwi&&DWI(),bp=null;for(var q=1;q<Math.min(O.n,O.nf||60,60);q++){if(q===e.pid||AB.has(q)||T&&T.istTot(z,k,q))continue;var p=LEU().person(O,q,null);if(!p)continue;M.an(z,p);if(!bp||p.gold>bp.gold)bp=p}
  if(bp&&bp.gold>=50)F.reich={pid:bp.nr,name:HER().name(bp),gold:bp.gold|0,beruf:bp.t||(bp.geb>=0?O.geb[bp.geb].id:''),stand:bp.stand}}
 if(z.mg)z.mg.B.forEach(function(o){if(o.k===k&&o.pid===e.pid)F.best.push(bestKurz(o));if(offen(o))F.alle.push(bestKurz(o))});
 if(e.bst)F.zurueck=e.bst.id;return F}
// Alle Bestellungen (offen und zuletzt erledigt), für Tests und Ansicht
function bestellungen(z){return z&&z.mg?z.mg.B.map(bestKurz):[]}

// ══════ Fingerabdruck und Spielstand ══════
function txt(f,s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)}
function abdruck(m,f){f(-7708);f(m.nr);f(m.B.length);m.B.forEach(function(o){f(o.id);f(o.st);f(o.k);f(o.pid);f(o.gold);f(o.bis);f(o.mr);txt(f,o.art+(o.def||o.w||''))});
 Object.keys(m.ruf).sort().forEach(function(k){f(+k);f(m.ruf[k][0]);f(m.ruf[k][1])});Object.keys(m.g).sort().forEach(function(n){var g=m.g[n];f(+n);f(g.v==null?-99:g.v);f(g.r)});f(m.zahl.best);f(m.zahl.erf);f(m.zahl.verp)}
function stand(m){var d=kopie(m);d.format=STAND;return d}
// Kaputte Einträge fallen einzeln weg; unlesbar = null (beginnt leer)
function ausStand(d){if(!d||d.format!==STAND||!G(d.nr,1,M31)||!Array.isArray(d.B))return null;var m=neu();m.nr=d.nr;
 d.B.slice(-MAX_B).forEach(function(o){if(!o||!G(o.id,1,d.nr-1)||(o.art!=='stand'&&o.art!=='karren')||!G(o.k,0,32767)||!G(o.pid,1,M31)||!G(o.los,0,8191)||!G(o.tag,0,M31)||!G(o.bis,0,M31)||!G(o.st,0,3)||!G(o.gold,1,M31)||!G(o.mr,0,M31))return;
  var x={id:o.id,art:o.art,k:o.k,pid:o.pid,los:o.los,name:String(o.name||'?').slice(0,80),ort:String(o.ort||'?').slice(0,80),tag:o.tag,st:o.st,von:G(o.von,0,M31)?o.von:0,mr:o.mr,gold:o.gold,bis:o.bis};
  if(o.art==='stand'){if(['weapon','shield','armor'].indexOf(o.kind)<0||typeof o.def!=='string'||!G(o.ab,0,M31))return;x.kind=o.kind;x.def=o.def.slice(0,30);x.ab=o.ab}
  else{if(typeof o.w!=='string'||!G(o.m,1,999))return;x.w=o.w.slice(0,40);x.wn=String(o.wn||o.w).slice(0,40);x.m=o.m}
  if(G(o.zu,0,M31))x.zu=o.zu;if(G(o.bez,0,M31))x.bez=o.bez;m.B.push(x)});
 if(d.ruf&&typeof d.ruf==='object')for(var k in d.ruf){var r=d.ruf[k];if(/^\d+$/.test(k)&&Array.isArray(r)&&G(r[0],-Z.ruf.max,Z.ruf.max)&&r[0]&&G(r[1],0,M31))m.ruf[k]=[r[0],r[1]]}
 if(d.g&&typeof d.g==='object')for(var n in d.g){var g=d.g[n];if(/^\d+$/.test(n)&&g&&(g.v===null||G(g.v,-99,99))&&G(g.r,0,1))m.g[n]={v:g.v,r:g.r}}
 if(d.zahl)for(var q in m.zahl)if(G(d.zahl[q],0,M31))m.zahl[q]=d.zahl[q];return m}

// ══════ Was er erzählt (reine Rechnung, auch für Node) ══════
// F = gerede(), Mk = Antwort des Marktkerns für seinen Ort (oder null), TX = sprache/marktgerede-en.json. → [{art, text, wahr, geruecht, tipp:{art:'ort'|'haus', k, pid, punkt}}]
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(a,n){return w&&w[n]!=null?w[n]:a})}
function wahl(L,h){return L&&L.length?L[h%L.length]:''}
function rede(F,Mk,TX){if(!F||!TX)return[];var h=mix(hash('mv8:'+F.k+':'+F.pid)^Math.imul(F.nr,0x9e3779b1)),X=[],n=0,S=TX.satz||{};
 function sag(art,key,w,tipp,wahr){var L=S[key];if(!L||!L.length)return;X.push({art:art,key:key,text:fuell(wahl(L,mix(h+(++n)*0x632be5ab)),w),wahr:wahr!==false,geruecht:wahr===false,tipp:tipp||null})}
 var heim={art:'ort',k:F.k,punkt:F.punkt,name:F.ort},K=[];
 if(Mk&&Array.isArray(Mk.gruppen)){var D_=Mk.gruppen.filter(function(x){return x.ampel==='dear'}).sort(function(a,b){return b.p-a.p||(a.id<b.id?-1:1)}),
   B_=Mk.gruppen.filter(function(x){return x.ampel==='cheap'}).sort(function(a,b){return a.p-b.p||(a.id<b.id?-1:1)});
  var G_=Mk.gruppen.slice().sort(function(a,b){return b.p-a.p||(a.id<b.id?-1:1)});      // ohne Ampel: nur „am teuersten“ und „am billigsten“, das stimmt immer
  if(D_.length)K.push(['preis','preis.teuer',{ware:D_[0].name.toLowerCase(),Ware:D_[0].name,ort:F.ort,g:D_[0].id},heim]);else if(G_.length>1)K.push(['preis','preis.oben',{ware:G_[0].name.toLowerCase(),Ware:G_[0].name,ort:F.ort,g:G_[0].id},heim]);
  if(B_.length)K.push(['preis','preis.billig',{ware:B_[0].name.toLowerCase(),Ware:B_[0].name,ort:F.ort,g:B_[0].id},heim]);else if(G_.length>1)K.push(['preis','preis.unten',{ware:G_[G_.length-1].name.toLowerCase(),Ware:G_[G_.length-1].name,ort:F.ort,g:G_[G_.length-1].id},heim])}
 if(Mk&&Mk.er&&S['ereignis.'+Mk.er.id])K.push(['ereignis','ereignis.'+Mk.er.id,{ort:F.ort,t:Mk.er.rest},heim]);
 if(F.fest)K.push(['fest',F.fest.in===0?'fest.heute':'fest.bald',{tage:F.fest.in,ort:F.ort},null]);
 F.fehde.forEach(function(x){K.push(['fehde','fehde',{m:x.ort,ort:F.ort},{art:'ort',k:x.k,punkt:x.punkt,name:x.ort}])});
 if(F.glad.length){var g=F.glad[0];K.push(['glad',g.wins?'glad.sieg':'glad.neu',{glad:g.name,n:g.wins,k:g.kills,f:g.fights,ort:F.ort},null])}
 if(F.arena)K.push(['arena',F.arena.k===F.k?'arena.daheim':'arena',{arena:F.arena.ort,h:F.arena.h,ort:F.ort},{art:'ort',k:F.arena.k,punkt:F.arena.punkt,name:F.arena.ort}]);
 if(F.karawane.length)K.push(['karawane','karawane',{zu:F.karawane[0].ort,n:F.karawane.length,ort:F.ort},heim]);
 if(F.reich)K.push(['reich','reich',{wer:F.reich.name,gold:F.reich.gold,ort:F.ort},{art:'haus',k:F.k,pid:F.reich.pid,name:F.reich.name}]);
 // vier wahre Dinge: Preis und Ereignis zuerst, der Rest nach dem Los des Besuchs
 var vorn=K.filter(function(x){return x[0]==='preis'||x[0]==='ereignis'}).slice(0,2),rest=K.filter(function(x){return vorn.indexOf(x)<0});
 for(var i=rest.length-1;i>0;i--){var j=mix(h^(i*0x85ebca6b))%(i+1),t=rest[i];rest[i]=rest[j];rest[j]=t}
 vorn.concat(rest).slice(0,4).forEach(function(x){sag(x[0],x[1],x[2],x[3])});
 var r=F.ruf;sag('ruf',r>=10?'ruf.gut':r<=-10?'ruf.schlecht':'ruf.mittel',{ort:F.ort});
 // ein Gerücht, mit Zeichen: nie als Tatsache
 if(h%100<70){var o=F.orte.length?F.orte[(h>>>9)%F.orte.length]:F.ort,gl=F.glad.length?F.glad[(h>>>13)%F.glad.length].name:'your best man';sag('geruecht','geruecht',{ort:o,heim:F.ort,glad:gl},null,false)}
 return X}
// Bestellung als Satz: [Schlüssel, Werte]
function bestSatz(o,tag,stueck){var w={ort:o.ort,name:o.name,gold:o.gold,bis:o.bis+1,tage:Math.max(0,o.bis-tag),was:o.art==='stand'?stueck(o):o.m+' '+o.wn.toLowerCase()};
 return[o.st===1?'best.erfuellt':o.st===2?'best.verpasst':o.st===3?'best.unterwegs':o.art==='stand'?'best.stand':'best.karren',w]}

var RE={Z:Z,ARTEN:ARTEN,neu:neu,schritt:schritt,bestellen:bestellen,liefern:liefern,gewichte:gewichte,rufVon:rufVon,rufDieb:rufDieb,eff:eff,gerede:gerede,bestellungen:bestellungen,abdruck:abdruck,stand:stand,ausStand:ausStand,
 rede:rede,bestSatz:bestSatz,hash:hash,probe:probe,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE){module.exports=RE;return}
if(!root.document){root.AT3MARKTGEREDE=RE;return}      // Weltkern: nur die Rechnung

// ══════ Hauptkern: Abschnitt auf der Karte des Besuchers ══════
var D=root.document,O=null,TX=null,TP=null,NR=0,LETZT=null;
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){return TX&&TX.ui&&TX.ui[k]!=null?fuell(TX.ui[k],w):''}
function texte(){return TP||(TP=O.json('sprache/marktgerede-en.json').then(function(j){TX=j},function(e){TP=null;throw e}))}
function frage(nr){return O.kern().leute({frage:'gerede',nr:nr}).then(function(a){return a&&a.gerede||null})}
function stueck(o){var K=root.AT3KUNDEN,X=K&&K.texte&&K.texte();return X&&X.stueck&&X.stueck[o.def]||o.def}
function bestHtml(o,tag){var s=bestSatz(o,tag,stueck);return '<p class="mg8B mg8St'+o.st+'">'+ESC(fuell((TX.satz[s[0]]||[''])[0],s[1]))+'</p>'}
// el = Karte (marktgast.js), w = {nr, k, pid, name}, b = Eintrag aus marktBesucher. Füllt .mgGerede, sobald alles da ist
function karte(el,w,b){var ziel=el&&el.querySelector('.mgGerede');if(AUS||!O||!ziel||w.nr==null)return Promise.resolve(false);stil();var nr=++NR;
 return Promise.all([texte(),frage(w.nr)]).then(function(r){var F=r[1];if(nr!==NR||!F)return false;
   return Promise.resolve(O.markt?O.markt(F.k):null).then(null,function(){return null}).then(function(Mk){if(nr!==NR||!ziel.isConnected)return false;
    var X=rede(F,Mk,TX);LETZT={F:F,X:X,w:w};var h='<details class="mg8"><summary>'+ESC(t('kopf',{ort:F.ort}))+'</summary>';
    if(F.zurueck){var o0=F.best.filter(function(o){return o.id===F.zurueck})[0];if(o0)h+='<p class="mg8B">'+ESC(t('zurueck',{was:stueck(o0),gold:o0.gold,tag:o0.tag+1}))+'</p>'}
    X.forEach(function(x,i){h+='<p class="mg8N'+(x.geruecht?' mg8G':'')+'">'+(x.geruecht?'<span class="mg8Z">'+ESC(t('geruecht'))+'</span> ':'')+ESC(x.text)+
     (x.tipp?' <button type="button" class="knopf klein" data-mg8="tipp" data-i="'+i+'">'+ESC(t(x.tipp.art==='haus'?'tipp.haus':'tipp.ort',{ort:x.tipp.name||''}))+'</button>':'')+'</p>'});
    F.best.filter(function(o){return o.id!==F.zurueck||o.st!==3}).forEach(function(o){h+=bestHtml(o,F.tag)});
    var andere=F.alle.filter(function(o){return o.pid!==F.pid||o.k!==F.k});
    if(andere.length){h+='<details><summary>'+ESC(t('alle',{n:andere.length}))+'</summary>';andere.forEach(function(o){h+=bestHtml(o,F.tag)});h+='</details>'}
    ziel.innerHTML=h+'</details>';return true})}).catch(function(e){if(root.console)console.warn('MV8:',e);return false})}
// Knopf „Show on map“ / „Show the house“: über marktgast.js, damit „Back to the market“ genau zu ihm zurückführt
D.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-mg8]'):null;if(!b||!LETZT)return;var x=LETZT.X[+b.dataset.i],G_=root.AT3MARKTGAST;if(!x||!x.tipp||!G_)return;
 var T=x.tipp,w=Object.assign({},LETZT.w,{kunde:root.AT3KUNDEN&&root.AT3KUNDEN.kunde?root.AT3KUNDEN.kunde(LETZT.w.nr):null});
 if(T.art==='haus')G_.person(T.k,T.pid).then(function(p){G_.zeigeHaus(p,w)},function(){G_.zeigeOrt(LETZT.F.punkt,t('leiste.ort',{ort:LETZT.F.ort}),w)});
 else G_.zeigeOrt(T.punkt,t('leiste.ort',{ort:T.name||''}),w)});
function stil(){if(D.getElementById('mg8Stil'))return;var s=D.createElement('style');s.id='mg8Stil';
 s.textContent='.mg8{margin:6px 0;border-top:2px dashed var(--rand)}.mg8 p{margin:6px 0}.mg8G{font-style:italic;color:var(--tinte2)}.mg8Z{background:var(--tinte2);color:var(--papier);padding:0 6px;font-style:normal}'+
  '.mg8B{border-left:4px solid var(--blut);padding-left:6px}.mg8St1{border-left-color:#4a6a2a}.mg8St2{border-left-color:#777;color:var(--tinte2)}.mg8 button{min-height:44px;margin-left:4px}';D.head.appendChild(s)}
// o (spiel.js): kern(), json(datei), markt(k) → Antwort des Marktkerns für Ort k
function start(o){O=o;if(!AUS)texte().catch(function(e){if(root.console)console.warn('MV8 texts:',e)})}
root.AT3MARKTGEREDE=Object.assign({start:start,karte:karte,zustand:function(){return LETZT&&{n:LETZT.X.length,ort:LETZT.F.ort,X:LETZT.X,best:LETZT.F.best,alle:LETZT.F.alle}}},RE);
})(typeof self!=='undefined'?self:this);
