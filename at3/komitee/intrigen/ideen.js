// WAS DIE DATEI TUT: The White Book, der Ideenkatalog von Cassian Voss (AT3 Schritt PM12, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMIDEEN). Weltkern und Node, zeichnet nichts. Die Seite dazu ist weissbuch.js (Hauptkern).
// 60 Ideen in sechs Schubladen (prices, raids, roads, people, rivals, towns). Jede hat ein echtes Ziel aus der Welt und mindestens eine echte Sondermission: RAID, AMBUSH, NIGHT, ARENA oder CART.
//  heute(z) → bis zwölf Ideen des Tages {id, lade, titel, satz, nutzen, rede, verzicht, mission:[Art, Zahl], schritte:[{t, m, n}], tage, tisch, c}, zwei je Schublade. Fest für den Spieltag, folgt nur aus Tag und Welt, nichts davon im Spielstand.
//   Reihenfolge: ein fester Kreis aus 60 Plätzen, die Schubladen abwechselnd. Jeden Tag rücken vier nach und vier fallen heraus, jede Idee steht drei Tage und kommt nach fünfzehn wieder. Hat eine heute kein Ziel, springt die nächste derselben Reihe ein.
//  los(z, id, c, i) → {fenster:'raub'|'weg'|'nacht'|'arena'|'karren', vorwahl, tisch}: die i-te Mission der Idee (ohne i die erste), frisch geprüft; {nein:'gone'}, wenn das Ziel nicht mehr da ist. Losgeschickt wird erst im Fenster des Spiels.
//   tisch 1 = die ganze Kette geht auch als Vortrag. (Abweichung vom Fahrplan: Mehrgliedrige Ideen geben nicht nur {tisch:1}, ihre erste Mission geht immer auch allein.)
//  teil(z, ms) → rechnet am heutigen Buch höchstens ms weiter, für die Seite. Fragen und Befehle der Seite laufen über vorhandene Wege: komiteeDaten('ideen'), komiteeDaten('ideenLos', {id, i}) und der Befehl pmDa mit dem Feld idee {id, A} (Hüllen um AT3KOMITEE.daten und AT3PMBUCH.befehl).
// Auf den Tisch: Die Idee wird eine Strategie „whitebook“ in der Mappe von intrigen.js: Zettel vom Markt, drei Tage Preis, dann liegt sie als Thema bereit. Wann das Komitee entscheidet, bleibt allein seine Sache (alle fünf Tage, drei Nägel).
//  Drei Wege: ganze Kette, gekürzt, nur die Mission. Höchstens eine Idee zugleich. z.pm.wt = {i, t, c, l} wartet, z.pm.wa = {q, ok, grund, t} letzte Antwort. Die Arena steht nicht als eigenes Glied in der Kette: E24 wartet schon, bis der Spieler den Kämpfer schickt.
// Männer schlägt er nach seinen Regeln vor (gesund, frei, drei bleiben daheim, mindestens einer). Personen sind immer erwachsen, keine eigenen Städte, keine eigenen Leute (geht der Glieder).
// Kosten: nichts, solange niemand das Buch aufschlägt. Dann einmal je Spieltag in kleinen Stücken. In themen nur ein Vergleich. Zahlen sind Vorschläge (Regel 11). Texte: sprache/pm-ideen-en.json. Notausschalter ?pm12=0 (auch ?pm=0).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm(12)?=0(?![0-9])/.test(Q),TAG=12000,GW=600,TX=null,DAT={};
var NEU=4,TAGE=3,SOLL=12,VOR=8,VERSUCHE=6,ORTE=160,NAH=40,GEDULD=20,KURZ=5;      // Vorschläge: neue Ideen am Tag, Tage im Buch, Länge der Liste, so viele Plätze voraus wird Ersatz gesucht, Ziele je Idee, Orte im Verzeichnis der Betriebe, Orte für Leute und Straßen, Tage bis eine Idee vom Tisch fällt; KURZ = so lange meidet S1 eine Stadt, die ihr nicht taugt (NEIN in intrigen.js), das gilt nicht für diese Ideen
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(DAT[f])return DAT[f];if(NODE)return DAT[f]=require('../../'+f);var x=new XMLHttpRequest();x.open('GET',f+Q,false);x.send();return DAT[f]=JSON.parse(x.responseText)}
function KO(){return root.AT3KOMITEE}
function BU(){return root.AT3PMBUCH}
function KE(){return root.AT3PMKETTE}
function LG(){return root.AT3PMLAGE}
function MA(){return root.AT3PMMAENNER}
function GW5(){return root.AT3PMWORT}
function heuteTag(z){return Math.floor(z.tick/TAG)}
function texte(){return TX||(TX=json('sprache/pm-ideen-en.json'))}
function fuell(s,x){return String(s).replace(/\{(\w+)\}/g,function(m,k){return x&&x[k]!=null?x[k]:m})}
function finde(L,f){for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function saat(s,n){var h=n|0,i;for(i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return mix(h)}
function dreh(L,s){if(!L.length)return[];var n=s%L.length;return L.slice(n).concat(L.slice(0,n))}

// ══ Der Katalog ══
// k: Kette, E17:krieg = Angabe a. A = der Kampf in der Arena. f: Wer sucht das Ziel (SUCHE), o: seine Vorgaben. kurz: Glieder der gekürzten Fassung
var FELD=['wheat-farm','barley-farm','oat-farm','market-garden','olive-grove','vineyard','orchard'],ESSEN=FELD.concat(['goat-pen','fisher','sea-fishery','cattle-ranch','pig-farm','hunter']);
var KATALOG={
 prices:[
  ['somebody-elses-harvest','E1 E29','raub',{typ:[FELD,ESSEN],leicht:1}],['war-nobody-declared','E17:krieg E10 E1 E29','raub',{typ:[ESSEN],markt:'zk'},[0,2,3]],['drown-them','E1 E9 E11','raub',{typ:[null],markt:'zk'},[0,1]],
  ['ferry-is-late','E3 E29','weg',{}],['red-shoes','A E20 E29','arena',{mode:1}],['healthy-as-a-horse','E21 E1 E29','raub',{typ:[['physic-garden','apiary','saffron','lavender','mushroom-shed','orchard','goat-pen'],ESSEN],markt:'zk'},[1,2]],
  ['old-ditchwater','E22 E8 E29','karren',{},[1,2]],['they-are-desperate','E17:mangel E1 E29','raub',{typ:[['vineyard','olive-grove','orchard'],ESSEN],markt:'zk'},[1,2]],['last-barrel','E8 E3 E29','weg',{klein:1},[1,2]],['one-seller','E25 E12 E1','raub',{typ:[null],wer:'E25',markt:'zk'},[0,2]]],
 raids:[
  ['grapes-of-mild-wrath','E2 E1 E29','raub',{typ:[['vineyard'],['orchard','olive-grove'],FELD],bewacht:1},[1,2]],['coals-to-ourselves','E1 E28','raub',{typ:[['charcoal'],['woodcutter','peat-cut','sulphur-pit']],haus:1}],['twins','E1 E1 E29','raub',{typ:[null],zwei:1},[0,2]],
  ['salt-in-the-wound','E2 E1 E17:mangel','raub',{typ:[['salt-pan'],['sea-fishery','fisher','sulphur-pit']]},[1,2]],['silver-by-night','E26 E1','raub',{typ:[['silver-mine'],['gold-wash','copper-mine','tin-mine']],wer:'E26'}],['the-insolvency','E1 E28 E11','raub',{typ:[null],bewacht:1,haus:1},[0,2]],
  ['borrowed-oxen','E1','raub',{typ:[['cattle-ranch'],['sheep-farm','goat-pen','pig-farm']],tiere:1}],['the-kind-neighbour','E1 E29','raub',{typ:[null]}],['a-loan-with-teeth','E16 E1','raub',{typ:[null],haus:1}],['the-guards-night-off','E25 E1','raub',{typ:[null],bewacht:1,wer:'E25'}]],
 roads:[
  ['six-men-and-a-ditch','E3 E4','weg',{}],['safe-passage','E3 E13','weg',{}],['nobody-gets-in','E14 E3','weg',{}],['the-wrong-turning','E19 E3','weg',{}],['both-ends','E3 E4 E3','weg',{},[0,1]],['the-competitors-cart','E3 E22','weg',{}],
  ['plague-carts','E17:seuche E3','weg',{}],['somebody-elses-tax','E3 E31','weg',{zwei:1}],['the-friendly-clerk','E26 E3','weg',{wer:'E26'}],['stranded-how-sad','E3 E29','weg',{}]],
 people:[
  ['the-gift-box','E26 E7 E30 E31 E7 E32','nacht',{gl:'E7',art:'gift'},[0,1,2,3,5]],['lost-and-found','E33 E31 E7 E32','nacht',{gl:'E7',art:'lost'},[0,1,3]],['the-empty-chair','E26 E7 E34','nacht',{gl:'E7',art:'chair'},[1,2]],['two-letters','E6 E31 E32','nacht',{gl:'E6',art:'letters'},[0,1]],
  ['the-poet-governor','E6 E27','nacht',{gl:'E6',art:'poet'}],['debt-collectors-funeral','E7 E32','nacht',{gl:'E7',art:'debt'}],['the-loyal-witness','E6 E31 E27','nacht',{gl:'E6',art:'witness'},[0,2]],['a-shoulder-to-cry-on','E6 E31 E32','nacht',{gl:'E6',art:'shoulder'},[0,1]],
  ['the-last-friend','E26 E7 E7 E32','nacht',{gl:'E7',art:'last'},[1,3]],['the-helpful-heir','E25 E7 E34','nacht',{gl:'E7',art:'chair'},[1,2]]],
 rivals:[
  ['the-tired-champion','E24 A','arena',{}],['the-slow-funeral','E5 E23 E24 A','arena',{nacht:'E5'},[0,2,3]],['no-bread-no-fight','E1 E24 A','arena',{raub:1}],['their-treasurer-sleeps','E6 E24 A','arena',{nacht:'E6'}],['the-wrong-hometown','E23 E24 A','arena',{}],
  ['vacancy-at-the-top','E5 E34','arena',{nacht:'E5',stuhl:1}],['blunt-talk','E28 E24 A','arena',{schmied:1}],['he-cheered-for-us','E27 E24 A','arena',{wer:1}],['two-schools','E6 E31 E24','arena',{nacht:'E6',schuld:1},[0,1]],['fans-for-hire','E24 A E20','arena',{mode:1}]],
 towns:[
  ['two-towns','E3 E31 E23','weg',{zwei:1,ruf:1},[0,1]],['town-on-a-leash','E3 E13 E25','weg',{wer:'E25'},[0,2]],['the-saviour','E17:mangel E1 E29 E32','raub',{typ:[ESSEN],markt:'zk',chef:1},[1,2,3]],['history-of-rats','E23 E3','weg',{ruf:1}],['the-unlucky-lamp','E18:speicher E1 E29','raub',{typ:[ESSEN],markt:'zk'},[1,2]],
  ['everybodys-landlord','E16 E1 E11','raub',{typ:[null],haus:1},[0,1]],['guild-sees-reason','E25 E15:preis E3','weg',{wer:'E25'},[0,2]],['nobody-buys-theirs','E22 E3','weg',{}],['strangers-at-the-well','E18:brunnen E17:seuche E3','weg',{},[1,2]],['the-peacemaker','E3 E31 E32','weg',{zwei:1,chef:1},[0,1]]]
};
var LADEN=Object.keys(KATALOG),IDEEN=[],MAP={},ART={E1:'RAID',E3:'AMBUSH',E5:'NIGHT',E6:'NIGHT',E7:'NIGHT',A:'ARENA',E29:'CART'},MANN={RAID:6,AMBUSH:6,NIGHT:3,ARENA:1,CART:4},FENSTER={RAID:'raub',AMBUSH:'weg',NIGHT:'nacht',ARENA:'arena',CART:'karren'};
for(var kreis=0;kreis<10;kreis++)LADEN.forEach(function(l){var e=KATALOG[l][kreis],K=e[1].split(' ').map(function(x){var p=x.split(':');return[p[0],p[1]?{a:p[1]}:{}]}),I={id:e[0],lade:l,titel:e[0]+'.t',satz:e[0]+'.s',nutzen:e[0]+'.n',kette:K,suche:e[2],o:e[3],kurz:e[4]||null,mi:[]};
 K.forEach(function(g,i){if(ART[g[0]])I.mi.push(i)});var m=ART[K[I.mi[0]][0]];I.mission=[m,I.mi.filter(function(i){return ART[K[i][0]]===m}).length];I.findet=function(z,s){return sucheFuer(z,I,s)};IDEEN.push(I);MAP[I.id]=I});

// ══ Was die Welt hergibt ══
var WAREN=null;
function ware(id){if(!WAREN){WAREN={};var J=json('daten/waren.json'),b={};J.gruppen.forEach(function(g){b[g.id]=g.bilanz||g.id});J.waren.forEach(function(w){WAREN[w.id]={name:w.name,g:b[w.gruppe]||w.gruppe}})}return WAREN[id]||null}
function warenwort(id){var w=ware(id);return w?w.name.toLowerCase():'goods'}
function ortsname(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}
function eigen(z,k){return(z.heb&&z.heb.betr||[]).some(function(b){return b.k===k})}
function ring(z){var R=LG().ring(z);return R||{k:[],tage:{}}}
function nahe(z){return ring(z).k.slice(0,NAH).filter(function(k){return!eigen(z,k)})}
function dauer(z,k){var t=ring(z).tage[k];return Math.max(1,Math.ceil(2*(t==null?1:t)+.5))}
function luecken(z,g){return LG().ziele(z,heuteTag(z)).filter(function(e){return e.art==='luecke'&&(!g||e.g===g)&&!eigen(z,e.k)})}
// Eine zweite Stadt: wo die Ware fehlt, sonst eine der nächsten
function andere(z,k,g,s){var L=g?luecken(z,g).filter(function(e){return e.k!==k}):[],N;if(L.length)return L[s%Math.min(3,L.length)].k;N=nahe(z).slice(0,10).filter(function(x){return x!==k});return N.length?N[s%N.length]:null}
// Verzeichnis der Betriebe: Art → [Ort, Kennung], einmal je Welt, in Stücken
var VZ={key:''};
function vzKey(z){return(z.wg.seed>>>0)+':'+(z.wg.gen|0)+':'+(z.gla.sx|0)+':'+(z.gla.sy|0)}
function*verzeichnis(z){var key=vzKey(z),R,V,i,k;if(VZ.key===key)return;R=ring(z);V={key:key,L:[]};for(i=0;i<Math.min(ORTE,R.k.length);i++){k=R.k[i];MA().betriebe(z,{k:k}).forEach(function(b){V.L.push([k,b.id,b.typ,b.n])});if(i%6===5)yield}V.L.sort(function(a,b){return R.tage[a[0]]-R.tage[b[0]]||a[0]-b[0]||(a[1]<b[1]?-1:1)});VZ=V}
function betrieb(z,k,id){return eigen(z,k)?null:MA().betriebe(z,{k:k,betrieb:id})[0]||null}
function kurzB(B){return{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}}
function hauptware(B){var L=B.waren.concat(B.tiere).filter(function(w){return w.jetzt>0}).sort(function(a,b){return b.jetzt*(b.preis||1)-a.jetzt*(a.preis||1)});return L[0]||null}
function wachen(n){return n==null?'guards unknown':n===0?'no guards':n===1?'one guard':n+' guards'}
// Leute einer Stadt: der Erste und die Leiter der Häuser, nur Erwachsene, keine Toten (glied-wort.js baut sie wie die Stadtansicht)
var LEU={};
function leute(z,k){var key=k+':'+heuteTag(z)+':'+(z.dwi&&z.dwi.log?z.dwi.log.length:0),W,da={},R;if(LEU.key!==key.slice(key.indexOf(':'))){LEU={key:key.slice(key.indexOf(':')),m:{}}}if(LEU.m[k])return LEU.m[k];W=GW5().welt(z,k,[]);if(!W)return LEU.m[k]={chef:null,L:[],W:{gebaeude:[]}};
 function p(nr){var q=finde(W.personen,function(e){return e.nr===nr}),a=q&&(q.alter!=null?q.alter:q.p&&q.p.alter);return q&&a>=18&&!da[nr]&&!root.AT3DWI.istTot(z,k,nr)&&(da[nr]=1)?{nr:nr,name:String(q.name).split(',')[0].slice(0,30)}:null}
 R={chef:p(0),L:[],W:{gebaeude:W.gebaeude.map(function(g){return{typ:g.typ,ware:g.ware||''}})}};W.gebaeude.forEach(function(g){var q=g.leiter&&p(+String(g.leiter).slice(1));if(q){q.typ=g.typ;R.L.push(q)}});return LEU.m[k]=R}
var SPAETER={men:1,busy:1,no_cart:1};      // heute sind die Männer weg: Das Ziel bleibt trotzdem ein Ziel
// daheim heute Nacht und in den zwei Nächten danach, sonst stünde der Trupp vor einem leeren Bett
function nachts(z,k,nr,gl){var w=MA().glied(gl).geht(z,{ziel:'',k:k,person:nr,ids:[]}),N=root.AT3NACHTZIEL,n=N.nacht(z),i,h;if(w&&!SPAETER[w])return false;for(i=0;i<3;i++){h=N.haus(z,k,nr,n-1+i);if(!h||!h.raeume)return false}return true}
function sagtJa(z,k,nr,gl){return!KE().gliedVon(gl).geht(z,{ziel:'',k:k,person:nr,ids:[]})}
// Wer lässt sich kaufen oder anwerben? Höchstens vier werden gefragt, sonst der Erste der Stadt
function helfer(z,k,gl,s,nicht){var P=leute(z,k),L=dreh(P.L,s).filter(function(p){return nicht.indexOf(p.nr)<0}).slice(0,4),i;for(i=0;i<L.length;i++)if(sagtJa(z,k,L[i].nr,gl))return L[i];return null}
function maenner(z,n){var F=MA().frei(z,{ziel:''});return F.slice(0,Math.max(F.length?1:0,Math.min(n,MA().daheim(z)-3)))}

// ══ Ziele suchen ══ Jede Suche gibt {k Stadt der Hebel, w, g, zk, x Wörter für die Sätze, p Angaben je Kettenplatz, v Vorwahl je Mission, u was belegt ist, tg Tage} oder null
function neu(I){return{p:I.kette.map(function(){return{}}),v:{},x:{},u:[],tg:3}}
function setze(I,c,gl,o){I.kette.forEach(function(g,i){if(g[0]===gl)for(var f in o)c.p[i][f]=o[f]})}
function belegt(c,B){return c.u.some(function(u){return B[u]})}
// Der Verkauf: Der Raubwagen fährt gleich in die teure Stadt, ein eigener Karren kommt nur dorthin, wohin ein Karrenweg führt (fuhren.js ziele). Reicht der nicht, steht es ehrlich beim Schritt
function karrenziel(z,k){var F=hol('AT3FUHREN','fuhren.js'),L=F&&F.ziele?F.ziele(z).filter(function(e){return e.offen&&!eigen(z,e.ort)}):[];return!L.length||L.some(function(e){return e.ort===k})?k:L[0].ort}
function absatz(z,I,c,k){I.kette.forEach(function(g,i){if(g[0]!=='E29')return;var o=karrenziel(z,k);c.p[i]={w:'',zk:I.kette.some(function(e){return e[0]==='E1'})?k:o};c.v[i]={art:'bringen',ort:o,w:c.w};if(o!==k)c.v[i].statt=k})}
var SUCHE={
 raub:function(z,I,s,B){var o=I.o,t,L,i,b,c,h,zk,P,q,n,b2,j;
  for(t=0;t<o.typ.length;t++){L=VZ.L.filter(function(e){return(!o.typ[t]||o.typ[t].indexOf(e[2])>=0)&&!B['a'+e[1]]&&(!o.bewacht||e[3]>0)&&(!o.leicht||!(e[3]>2))}).slice(0,40);L=dreh(L,s);
   for(i=0,n=0;i<L.length&&n<VERSUCHE;i++){n++;b=betrieb(z,L[i][0],L[i][1]);h=b&&hauptware(b);if(!h||o.tiere&&!b.tiere.some(function(e){return e.jetzt>0}))continue;
    c=neu(I);c.w=h.w;c.g=(ware(h.w)||{g:'crops'}).g;zk=andere(z,b.k,c.g,s);if(zk==null)continue;c.zk=zk;c.k=o.markt==='zk'?zk:b.k;c.u=['a'+b.id];c.tg=dauer(z,b.k);
    c.x={site:b.name,w:warenwort(h.w),m:h.jetzt,gold:Math.round(b.waren.concat(b.tiere).reduce(function(a,e){return a+e.jetzt*(e.preis||1)},0)),guards:wachen(b.n),town:ortsname(z,zk)};
    if(o.zwei){b2=null;for(j=1;j<L.length&&j<12&&!b2;j++){q=L[(i+j)%L.length];if(q[2]===b.typ&&q[1]!==b.id)b2=betrieb(z,q[0],q[1])}if(!b2||!hauptware(b2))continue;c.x.site2=b2.name;c.u.push('a'+b2.id)}
    q=0;I.kette.forEach(function(g,j){if(g[0]==='E1'){var x=q++&&b2?b2:b;c.p[j]={k:x.k,betrieb:kurzB(x)};if(I.kette.slice(j+1).some(function(e){return e[0]==='E29'})&&!I.kette.slice(j+1).some(function(e){return e[0]==='E1'})){c.p[j].verkauf=1;c.p[j].zk=zk}c.v[j]={k:x.k,schl:x.schl}}else if(g[0]==='E2')c.p[j]={k:b.k,betrieb:b.id}});
    absatz(z,I,c,zk);if(o.markt!=='zk'&&(o.haus||o.wer))c.x.town=ortsname(z,b.k);
    if(o.haus){P=leute(z,b.k);q=finde(dreh(P.W.gebaeude,s),function(g){return!!g.ware});if(!q)continue;setze(I,c,'E28',{betrieb:q.typ});setze(I,c,'E11',{betrieb:{typ:q.typ}});setze(I,c,'E16',{betrieb:{typ:q.typ}})}
    if(o.wer){q=helfer(z,c.k,o.wer,s,[]);if(!q)continue;c.x.who=q.name;setze(I,c,o.wer,{person:q.nr})}
    if(o.chef){P=leute(z,c.k);if(!P.chef)continue;c.x.who=P.chef.name;setze(I,c,'E32',{person:0})}
    return c}}
  return null},
 weg:function(z,I,s,B){var o=I.o,L=nahe(z).filter(function(k){return!B['s'+k]}),best=null,i,k,W,c,G,P,q;if(o.klein)L=L.filter(function(k){return(z.wg.ans.orte[k]>>>24)===1}).concat(L);L=dreh(L.slice(0,16),s);
  for(i=0;i<L.length&&i<VERSUCHE;i++){k=L[i];W=strasse(z,k);if(!W||best&&W.n<=best.W.n)continue;q=null;P=null;if(o.wer){q=helfer(z,k,o.wer,s,[]);if(!q)continue}if(o.chef){P=leute(z,k);if(!P.chef)continue}best={W:W,k:k,q:q,P:P};if(W.n>=2)break}
  if(!best)return null;k=best.k;c=neu(I);c.k=k;G=luecken(z).filter(function(e){return e.k===k})[0];c.w=G?G.w:stadtware(z,k,s)||'wheat';c.g=(ware(c.w)||{g:'crops'}).g;c.zk=andere(z,k,null,s);if(c.zk==null)return null;c.u=['s'+k];c.tg=Math.max(2,dauer(z,k));
  c.x={town:ortsname(z,k),town2:ortsname(z,c.zk),w:warenwort(c.w),who:best.q?best.q.name:best.P?best.P.chef.name:''};
  I.kette.forEach(function(g,j){if(g[0]==='E3'){c.v[j]={k:k,x:best.W.x,y:best.W.y,e:best.W.e};var b=MA().betriebe(z,{k:k})[0];if(b)c.p[j]={betrieb:kurzB(b)}}else if(g[0]==='E31')c.p[j]={zk:c.zk}});
  if(o.wer)setze(I,c,o.wer,{person:best.q.nr});if(o.chef)setze(I,c,'E32',{person:0});absatz(z,I,c,c.zk);if(I.kette.some(function(g){return g[0]==='E29'}))c.x.town2=ortsname(z,c.zk);return c},
 nacht:function(z,I,s,B){var o=I.o,L=dreh(nahe(z).filter(function(k){return!B['s'+k]}).slice(0,16),s),i,k,P,M,f,c,g,h;
  for(i=0;i<L.length&&i<VERSUCHE;i++){k=L[i];P=leute(z,k);if(!P.chef||P.L.length<3)continue;M=dreh(P.L,s);f=finde(M.slice(0,5),function(p){return nachts(z,k,p.nr,o.gl)&&(o.art!=='gift'&&o.art!=='letters'||GW5().vertrauen(z,k,0,p.nr)>=50)&&(o.art!=='poet'&&o.art!=='witness'||KE().gliedVon('E27').geht(z,{ziel:'',k:k,person:p.nr,weiss:1,ids:[]})==='')});if(!f)continue;
   M=M.filter(function(p){return p!==f});g=finde(M.slice(0,5),function(p){return o.art!=='gift'&&o.art!=='lost'&&o.art!=='last'||nachts(z,k,p.nr,'E7')});if(!g)continue;h=I.kette[0][0]==='E26'||I.kette[0][0]==='E25'?helfer(z,k,I.kette[0][0],s,[f.nr,g.nr]):{nr:0,name:''};if(!h)continue;
   c=neu(I);c.k=k;c.w=stadtware(z,k,s)||'wheat';c.g=(ware(c.w)||{g:'crops'}).g;c.zk=null;c.u=['s'+k];c.tg=dauer(z,k)+1;c.x={town:ortsname(z,k),who:P.chef.name,friend:f.name,goat:g.name};
   var a=o.art,zu=a==='witness'||a==='shoulder',erst=1;I.kette.forEach(function(e,j){var id=e[0],p={};if(id==='E26'||id==='E25')p={person:h.nr};else if(id==='E7'||id==='E6'){var wer=a==='lost'||!erst?g:f;erst=0;p={person:wer.nr};c.v[j]={k:k,nr:wer.nr,name:wer.name,ort:c.x.town}}
     else if(id==='E30')p={person:0,freund:f.nr};else if(id==='E33')p={opfer:f.nr};else if(id==='E27')p={person:f.nr,weiss:1};else if(id==='E34')p={person:f.nr,mann:h.nr};
     else if(id==='E31'||id==='E32'){p=zu?{person:f.nr,suende:g.nr}:a==='letters'?{person:0,suende:f.nr}:a==='debt'||a==='last'?{person:0}:{person:0,suende:g.nr};if(p.suende!=null)p.zk=null;if(a==='gift')p.freund=f.nr;if(a==='lost')p.opfer=f.nr}c.p[j]=p});
   return c}return null},
 arena:function(z,I,s,B){var o=I.o,KR=hol('AT3KAMPFRAT','kampfrat.js'),SU=hol('AT3SCHULE','schulen.js'),AP=hol('AT3ARENAPARK','arenapark.js'),w={seed:z.wg.seed>>>0,A:z.wg.ans},h=KR&&!KR.AUS&&KR._heimat(z),A,i,a,S,c,P,own,q,g,E,j;if(!h||!SU||SU.AUS||!AP)return null;
  A=KR._arenen(z,w,h).filter(function(e){return!eigen(z,e.k)&&!B['r'+e.k]}).sort(function(x,y){return x.stufe-y.stufe||x.tage-y.tage});A=dreh(A.slice(0,3),s).concat(A.slice(3));
  for(i=0;i<A.length&&i<VERSUCHE;i++){a=A[i];S=SU.schule(w,a.k,0);if(!S)continue;c=neu(I);c.k=a.k;c.w=o.mode?'sandals':stadtware(z,a.k,s)||'wheat';if(!ware(c.w))c.w=finde(Object.keys(WAREN),function(x){return WAREN[x].g==='clothing'})||'wheat';c.g=ware(c.w).g;c.zk=andere(z,a.k,o.mode?c.g:null,s);c.u=['r'+a.k];c.tg=Math.max(1,a.heim-heuteTag(z));
   c.x={school:S.name,arena:(AP.von(w,a.k)||{name:'the arena'}).name,town:ortsname(z,a.k),w:warenwort(c.w)};P=leute(z,a.k);own=S.art==='privat'?finde(P.L,function(p){return p.nr===1}):P.chef;E=null;
   if(o.nacht){q=finde([own].concat(o.nacht==='E6'?P.L.slice(0,6):[]),function(p){return p&&nachts(z,a.k,p.nr,o.nacht)});if(!q)continue;c.x.who=q.name;setze(I,c,o.nacht,{person:q.nr});I.kette.forEach(function(g,j){if(g[0]===o.nacht)c.v[j]={k:a.k,nr:q.nr,name:q.name,ort:c.x.town}});if(o.schuld){g=finde(dreh(P.L,s),function(p){return p.nr!==q.nr});if(!g)continue;c.x.goat=g.name;setze(I,c,'E31',{person:q.nr,suende:g.nr,zk:null})}if(o.stuhl){g=finde(dreh(P.L,s),function(p){return p.nr!==q.nr});if(!g)continue;setze(I,c,'E34',{person:q.nr,mann:g.nr})}}
   if(o.wer){q=finde(dreh(P.L,s).slice(0,14),function(p){return KE().gliedVon('E27').geht(z,{ziel:'',k:a.k,person:p.nr,weiss:1,ids:[]})===''});if(!q)q=dreh(P.L,s)[0];if(!q)continue;c.x.who=q.name;setze(I,c,'E27',{person:q.nr,weiss:1})}
   if(o.schmied){q=finde(['weaponsmith','blacksmith','armourer','smelter'],function(t){return P.W.gebaeude.some(function(g){return g.typ===t})});if(!q&&i+1<Math.min(A.length,VERSUCHE))continue;setze(I,c,'E28',{betrieb:q||(finde(P.W.gebaeude,function(g){return!!g.ware})||{typ:'mill'}).typ})}
   if(o.raub){q=SUCHE.raub(z,{id:I.id,kette:[['E1',{}]],o:{typ:[ESSEN,null]}},s,B);if(!q)continue;['site','m','w','guards'].forEach(function(f){c.x[f]=q.x[f]});c.p[0]=Object.assign({w:q.w},q.p[0]);c.v[0]=q.v[0];c.u=c.u.concat(q.u);c.tg=q.tg}
   E=maenner(z,1);I.kette.forEach(function(g,j){if(g[0]==='A')c.v[j]={k:a.k,tage:a.tage,s:0,gk:a.k,sp:a.sp,seed:mix(s+heuteTag(z)),ids:E,ort:c.x.arena}});
   if(c.zk!=null)absatz(z,I,c,c.zk);else if(I.kette.some(function(g){return g[0]==='E29'}))continue;return c}return null},
 // Ein Karren kauft in der Stadt, die ihre Ware gerade verschleudert. Nur Städte, zu denen heute wirklich ein Karren fahren kann
 karren:function(z,I,s,B){var F=hol('AT3FUHREN','fuhren.js'),L=F&&F.ziele?F.ziele(z).filter(function(e){return e.offen&&!eigen(z,e.ort)&&!B['s'+e.ort]}):[],i,k,w,c,j;L=dreh(L.slice(0,8),s);for(i=0;i<L.length;i++){k=L[i].ort;w=stadtware(z,k,s);if(!w)continue;c=neu(I);c.k=k;c.w=w;c.g=ware(w).g;c.zk=(L[(i+1)%L.length]||L[i]).ort;if(c.zk===k)c.zk=andere(z,k,c.g,s);c.u=['s'+k];c.tg=Math.max(1,Math.ceil(2*L[i].t/TAG));c.x={town:ortsname(z,k),town2:ortsname(z,c.zk),w:warenwort(w)};
  j=I.mi[0];c.p[j]={w:'',zk:c.zk};c.v[j]={art:'holen',ort:k,w:w};return c}return null}
};
function stadtware(z,k,s){var G=GW5().fertig(z)?leute(z,k).W.gebaeude.filter(function(g){return g.ware&&ware(g.ware)&&['raw','crops','food','drink','clothing','household'].indexOf(ware(g.ware).g)>=0}):[];return G.length?G[s%G.length].ware:null}
// Die beste Straße an einem Ort: dieselbe Auswahl wie strassen() in glied-maenner.js, aber höchstens drei, gezählt wird ein halber Tag. Die volle Zählung kostet dort bis zu 360 ms
var STR={key:'',m:{}};
function strasse(z,k){var W=hol('AT3WEGPOSTEN','wegposten.js'),R=hol('AT3REISEN','reisen.js'),key=vzKey(z)+':'+heuteTag(z),N,j,e,f,p,u,L=[],n;if(STR.key!==key)STR={key:key,m:{}};if(k in STR.m)return STR.m[k];if(!W||!z.rei||!R.netzWeltkern(z)||eigen(z,k))return null;N=R.netz();if(!(k<N.pkt.length/2))return null;
 for(j=N.ab[k];j<N.ab[k+1]&&L.length<3;j++){e=N.ka[j];if(N.kanten[e*4+3]&8)continue;for(f=0;f<3;f++){p=W.ort(z,e,[500,350,650][f]);u=p&&W.finde(z,Math.round(p.x),Math.round(p.y));if(u&&!u.grund){n=W.passanten(z,u.e,u.f,z.tick+1,z.tick+TAG/2).filter(function(q){return q.klasse==='karren'||q.klasse==='karawane'}).length;L.push({e:u.e,x:((Math.round(u.x)%614400)+614400)%614400,y:Math.round(u.y),n:n});break}}}
 L.sort(function(a,b){return b.n-a.n||a.e-b.e});return STR.m[k]=L[0]||null}

function sucheFuer(z,I,s,B){try{var c=SUCHE[I.suche](z,I,s,B||{});return c&&I.mi.every(function(i){return!!c.v[i]})?c:null}catch(e){merke(I.id,e);return null}}
var FEHLER=[];
function merke(wo,e){FEHLER.push(wo+': '+String(e&&e.stack||e).slice(0,300));if(FEHLER.length>20)FEHLER.shift()}

// ══ Das Buch des Tages ══
var BUCH=null;
function bereit(z){if(AUS||!z||!z.gla||!z.gla.platz||!z.wg||!z.wg.ans||!LG()||LG().AUS)return false;if(!GW5().fertig(z)){GW5().bereit();return false}var N=hol('AT3NACHTZIEL','nachtziel.js'),p;if(N&&N.haus&&ring(z).k.length){p=N.haus(z,ring(z).k[0],0);if(p&&p.grund==='loading'){if(N.bereit)N.bereit().then(null,function(){});return false}}return true}
function schluessel(z){return vzKey(z)+':'+heuteTag(z)}
function platz(P){P=((P%60)+60)%60;return IDEEN[P]}
function*rechne(z,L){var d=heuteTag(z),erst=NEU*(d-TAGE+1),B={},P,I,c,da={},n,l,je={};yield*verzeichnis(z);yield;
 function*eine(P){I=platz(P);if(da[I.id])return false;c=sucheFuer(z,I,saat(I.id,Math.floor(P/60)*7919+(z.wg.seed|0)),B);if(!c)return false;da[I.id]=1;c.u.forEach(function(u){B[u]=1});je[I.lade]=(je[I.lade]|0)+1;L.push(zeig(z,I,c,Math.floor(P/NEU)));return true}
 for(P=erst;P<erst+SOLL;P++){yield*eine(P);yield}
 for(n=0;n<VOR&&L.length<SOLL;n++){yield*eine(erst+SOLL+n);yield}
 // Eine leere Schublade: erst jetzt weiter hinten suchen
 for(l=0;l<LADEN.length;l++)if(!je[LADEN[l]])for(n=VOR;n<30&&!je[LADEN[l]];n++)if(platz(erst+SOLL+n).lade===LADEN[l]){yield*eine(erst+SOLL+n);yield}
 L.sort(function(a,b){return b.seit-a.seit||LADEN.indexOf(a.lade)-LADEN.indexOf(b.lade)})}
function zeig(z,I,c,seit){var T=texte().ideen[I.id],x=c.x;return{id:I.id,lade:I.lade,titel:T.t,satz:fuell(T.s,x),nutzen:fuell(T.n,x),rede:fuell(T.q,x),verzicht:fuell(T.v,x),mission:I.mission.slice(),tage:c.tg,tisch:I.kette.length>1?1:0,seit:seit,
 schritte:I.kette.map(function(g,i){var m=ART[g[0]]||'';return{t:fuell(T.w[i],x)+(c.v[i]&&c.v[i].statt!=null?' '+fuell(texte().seite.karrenweg,{town:ortsname(z,c.v[i].ort)}):''),m:m,n:m?MANN[m]:0}}),c:{i:I.id,k:c.k,w:c.w,g:c.g,zk:c.zk,p:c.p,v:c.v,name:ortsname(z,c.k)}}}
function teil(z,ms){if(!bereit(z))return{laedt:1,L:[]};var key=schluessel(z),t0;if(!BUCH||BUCH.key!==key||BUCH.z!==z&&NODE){BUCH={key:key,z:NODE?z:null,L:[],fertig:0};BUCH.g=rechne(z,BUCH.L)}t0=Date.now();
 while(!BUCH.fertig){if(BUCH.g.next().done){BUCH.fertig=1;BUCH.g=null}if(ms!=null&&Date.now()-t0>=ms)break}return{laedt:BUCH.fertig?0:1,L:BUCH.L}}
function heute(z){var r=teil(z);return r.L.slice()}
function eintrag(z,id){return finde(heute(z),function(e){return e.id===id})}

// ══ Eine Mission allein ══ Der Betrieb kann seit heute Morgen leer sein, die Person tot: noch einmal nachsehen
function da(z,m,v){if(eigen(z,v.k!=null?v.k:v.ort))return false;if(m==='RAID'){var b=finde(MA().betriebe(z,{k:v.k}),function(e){return e.schl===v.schl});return!!b&&!!hauptware(b)}if(m==='NIGHT'){var h=root.AT3NACHTZIEL.haus(z,v.k,v.nr);return!!(h&&h.raeume)}return true}
function punkt(z,k){var R=hol('AT3REISEN','reisen.js'),P=R.netzWeltkern(z)&&R.netz().pkt;return P?[((P[k*2]%614400)+614400)%614400,P[k*2+1]]:null}
function los(z,id,c,i){if(AUS)return{nein:'off'};var I=MAP[id],e=I&&(c&&c.v?{c:c}:eintrag(z,id)),j,m,v;if(!e)return{nein:'gone'};j=i==null?I.mi[0]:i;v=e.c.v[j];if(!v)return{nein:'gone'};m=ART[I.kette[j][0]];if(!da(z,m,v))return{nein:'gone'};v=kopie(v);if(m==='NIGHT')v.punkt=punkt(z,v.k);if(m==='AMBUSH')v.ids=maenner(z,6);if(m==='ARENA')v.ids=maenner(z,1);if(m==='CART')v.ids=maenner(z,2);
 return{fenster:FENSTER[m],vorwahl:v,tisch:I.kette.length>1?1:0}}

// ══ Auf den Tisch ══
function wartet(z){return z.pm&&z.pm.wt&&MAP[z.pm.wt.i]?z.pm.wt:null}
function laeuft(z){return KO().offen(z).some(function(Z){return Z.phase==='PM'&&Z.thema==='whitebook'})}
function tischen(z,id,q,A){var e,g='',nm;if(!bereit(z))g='off';else if(laeuft(z))g='busy';else{e=eintrag(z,id);nm=z.pm.nm||{};if(!e||!e.tisch)g='gone';else if(nm[e.c.k]>heuteTag(z)+KURZ)g='town'}
 if(!g&&!(wartet(z)&&z.pm.wt.i===id)){legeAuf(z,id,e.c,e.c.name,e.nutzen,e.verzicht);zettelDazu(z,id,A)}
 z.pm.wa={q:String(q||'').slice(0,40),ok:g?0:1,grund:g,t:heuteTag(z)}}
// Eine Idee wartet: c geht so in die Mappe von intrigen.js, l sind die Angaben je Kettenplatz und zwei fertige Sätze für den Vortrag
function legeAuf(z,id,c,name,n,v){z.pm.wt={i:id,t:heuteTag(z),c:{i:id,k:c.k,w:c.w,g:c.g,zk:c.zk==null?c.k:c.zk},l:{name:name,p:c.p,x:{n:n.slice(0,80),v:v.slice(0,80)}}};if(z.pm.nm)delete z.pm.nm[c.k];if(z.pm.m)delete z.pm.m.WB}
// Vier Glieder brauchen Auskünfte, die das Auftragsbuch nicht holen darf (info, ladung). Die Seite fragt den Markt darum selbst und schickt die Antworten mit dem Befehl mit; daraus wird hier derselbe Zettel wie sonst (glied-markt.js akte)
var SELBST={E11:1,E15:1,E16:1,E19:1};
function cFuer(c,I,p,i){return Object.assign({},{i:I.id,k:c.k,w:c.w,g:c.g,zk:c.zk==null?c.k:c.zk},I.kette[i][1],p[i]||{})}
function fragen(z,id){var I=MAP[id],e=I&&eintrag(z,id);return e?fragenFuer(z,I,e.c):[]}
function fragenFuer(z,I,c){var L=[];I.kette.forEach(function(g,i){if(SELBST[g[0]])root.AT3PMMARKT.fragen(g[0],cFuer(c,I,c.p,i),{},z).forEach(function(f){L.push({i:i,n:f.n,art:f.art,d:f.d})})});return L}
function zettelDazu(z,id,A){var I=MAP[id],w=z.pm.wt,GM=root.AT3PMMARKT;if(!A||typeof A!=='object'||JSON.stringify(A).length>120000)return;w.mk={};I.kette.forEach(function(g,i){if(!SELBST[g[0]]||!A[i]||typeof A[i]!=='object')return;try{var c=cFuer(w.c,I,w.l.p,i);w.mk[GM.schluessel(g[0],c)]=GM.akte(g[0],c,A[i],z)}catch(e){merke(id+' Zettel',e)}})}
// Die drei Fassungen als Ketten für kette.js. A (Arena) fehlt dort mit Absicht: E24 wartet, bis der Spieler schickt
// Gekürzt heißt: die Vorgabe kurz, ohne die Glieder, die an diesem Ort nichts bewirken oder nicht gehen. Besteht eine Idee nur aus dem gekauften Kampf, sind die drei Fassungen die drei Angebote aus kampfkauf.js
function bau(I,p,nur){var K=[];I.kette.forEach(function(g,i){if(g[0]==='A'||nur&&nur.indexOf(i)<0)return;K.push([g[0],Object.assign({},g[1],p[i]||{})])});return K.length?K:null}
function gleich(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function namen(K){return K&&K.map(function(e){return e[0]+(e[1].a||'')})}
var WARTEN=/^(men|busy|no_cart|loading|not_ready)$|\.(frage|alt|loading)$/;
function lebend(z,M,I,L){return L.filter(function(i){var g=I.kette[i],G,w;if(g[0]==='A'||ART[g[0]]&&g[0]!=='E29')return true;G=KE().gliedVon(g[0]);if(!G)return false;w=G.geht(z,Object.assign({ziel:'',ids:[]},M.c,g[1],M.l.p[i]||{}));return!w||WARTEN.test(w)})}
function fassung(z,M,w){var I=MAP[M.c.i],p=M.l.p,G=bau(I,p),A=I.kette.map(function(g,i){return i}),n=I.mi.filter(function(i){return I.kette[i][0]!=='A'})[0],N,K;
 if(G.length===1&&G[0][0]==='E24')return[['E24',Object.assign({},G[0][1],{a:{ganz:1,kurzweg:2,nur:3}[w]})]];
 if(w==='ganz')return G;if(n==null)n=A.filter(function(i){return I.kette[i][0]==='E24'})[0];if(n==null)n=A.filter(function(i){return I.kette[i][0]!=='A'})[0];N=bau(I,p,[n]);delete N[0][1].verkauf;      // nur der Raub: aufgeladen wird vom Spieler wie sonst auch
 if(gleich(namen(N),namen(G)))return null;if(w==='nur')return N;K=bau(I,p,lebend(z,M,I,I.kurz||A));if(gleich(namen(K),namen(G))&&I.kurz)K=null;return!K||gleich(namen(K),namen(G))||gleich(namen(K),namen(N))?null:K}
function T(k,x){return fuell(texte().vortrag[k],x).slice(0,80)}
function weg(id){return{id:id,name:T(id),tage:5,kette:[['E1',{}]],bau:function(z,M){return fassung(z,M,id)}}}
function lauf(z,Z){return z.pm&&z.pm.l&&z.pm.l[Z.id]||null}
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function letzte(L){return L&&L.length?L[L.length-1]:[0,0,0]}
// Kernwirkung: die erste Mission der Kette hat geklappt (oder ihr Ersatzweg); ohne Mission das letzte Glied
function kern(z,Z){var k=kette(z,Z.id),i=-1;if(!k)return 0;k.kette.forEach(function(g,j){if(i<0&&ART[g[0]]&&g[0]!=='E29')i=j});if(i<0)i=k.kette.length-1;return k.g.some(function(e){return e.i===i&&e.st===1})?1:0}
function woerter(K){var L=[];K.forEach(function(g){var m=ART[g[0]];if(m&&m!=='CART')L.push(m.toLowerCase())});return L.filter(function(m,i){return L.indexOf(m)===i}).join(' and ')}
function vortrag(z,M,W){var I=MAP[M.c.i],X=M.l.x,d=heuteTag(z),K=texte().vortrag.kurz;return{titel:texte().ideen[I.id].t,kurz:[K[(M.k+I.kette.length)%K.length]],
 tafeln:[{d:{art:'balken',titel:T('t.titel'),einheit:'days',werte:W.map(function(e){return{k:M.c.i==='the-tired-champion'?T('e24.'+{ganz:1,kurzweg:2,nur:3}[e.W.id]):T('t.'+e.W.id),n:e.tage,ehr:'s'}})},satz:[T('t.satz')],zeig:0,rufe:[['keeneye',T('r.1')],['greasepalm',T('r.2')]]}],
 wege:W.map(function(e){var k=e.kette||e.W.bau(z,M)||[],g=[],p,v,w=woerter(k),n=e.maenner;g.push({k:e.W.id==='ganz'?X.n:T(e.W.id==='kurzweg'?'g.kurz':'g.nur'),n:0,e:'wert',ehr:'s'});if(w)g.push({k:T('g.beute'),n:0,e:'wert',ehr:'s'});
  p=[{k:T(e.preis?'p.gold':'p.nichts',{n:e.preis}),n:e.preis,e:'gold',ehr:'w'}];p.push(n?{k:T('p.men',{m:w||'escort',n:n}),n:n,e:'men',ehr:'w'}:{k:T('p.keine'),n:0,e:'wert',ehr:'w'});
  v=[{k:X.v,n:0,e:'wert',ehr:'w'},{k:T('v.stadt'),n:0,e:'wert',ehr:'w'}];if(n)v.push({k:T('v.arena',{n:n}),n:n,e:'men',ehr:'w'});return{id:e.W.id,name:k.length===1&&k[0][0]==='E24'&&M.c.i==='the-tired-champion'?T('e24.'+k[0][1].a):e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:v}})}}
function stand(z,Z,L,M){var g=KO().gebucht(z,Z.id),p=letzte(L?L.p:M&&M.p),o=L?L.k:M?M.k:0,n=String(L?L.x.name:M?M.l.name:'?').slice(0,18);return{faeden:[{art:'stadt',id:String(o),k:n},{art:'wert',id:'gold',k:T('f.gold')}],
 wirkung:[{k:T('w.preis'),vor:p[1],nach:p[1],e:'gold',ehr:'w',quelle:T('q.preis')},{k:T('w.gold'),vor:0,nach:g.ein-g.aus,e:'gold',ehr:'b',quelle:T('q.gold')}]}}
function ernte(z,Z){var k=kette(z,Z.id),g=KO().gebucht(z,Z.id),tot=0;(k&&k.c.ids||[]).forEach(function(p){var m=z.gla&&z.gla.per[p];if(!m||!m.g||m.g.dead)tot++});return{ein:g.ein,aus:g.aus,tot:tot}}
function bericht(z,Z,B){var x=B.x||{},hin=Z.wie==='hinfaellig'||B.wie==='hinfaellig';return{titel:Z.titel||T('ganz'),kurz:[T(hin?'b.hin':x.tot?'b.tot':'b.gut')],tafeln:[{d:{art:'balken',titel:T('b.titel'),einheit:'gold',werte:[{k:T('b.aus'),n:x.aus|0,ehr:'b'},{k:T('b.ein'),n:x.ein|0,ehr:'b'}]},satz:[T('b.satz')],zeig:1,rufe:[]}],wege:[]}}
// Taugt sie noch? Mindestens zwei Fassungen müssen gehen, sonst nimmt er sie vom Tisch. Fehlt nur Gold oder sind die Männer fort, wartet er
function taugt(z,M){var w=wartet(z),n=0,geduld=0;if(!w||w.i!==M.c.i)return'weg';if(w.mk)Object.assign(M.c.markt,kopie(w.mk));if(heuteTag(z)-w.t>GEDULD){delete z.pm.wt;return'alt'}
 ['ganz','kurzweg','nur'].forEach(function(id){var K=fassung(z,M,id),L=MA().frei(z,{ziel:''}),c=kopie(M.c),R;if(!K)return;c.ids=L.slice(0,Math.min(6,Math.max(0,MA().daheim(z)-3)));if(!c.ids.length)delete c.ids;R=KE().pruefe(z,K,c);if(R.ok&&R.tage<=30)n++;else if(['men','busy','no_cart'].indexOf(R.grund)>=0)geduld++;w[id]=R.ok?R.tage>30?'days':'':R.grund});
 if(n>=2||n+geduld>=2)return'';z.pm.wa={q:'',ok:0,grund:'duenn',t:heuteTag(z),i:w.i};delete z.pm.wt;return'duenn'}
var S={id:'WB',titel:'The White Book',thema:'whitebook',rang:8,wege:['ganz','kurzweg','nur'].map(weg),kern:kern,findet:function(Z,z){var w=wartet(z),N=z.pm&&z.pm.nm;if(w&&N&&N[w.c.k]<=heuteTag(z)+KURZ)delete N[w.c.k];return w?[{c:kopie(w.c),wert:100,l:kopie(w.l)}]:[]},
 zettel:function(c){var I=MAP[c.i],D={};return I.kette.filter(function(g){var n=+g[0].slice(1),k=g[0]+(g[1].a||'');if(!(n>=8&&n<=20)||SELBST[g[0]]||D[k])return false;D[k]=1;return true}).map(function(g){return[g[0],Object.assign({},g[1])]})},
 taugt:taugt,vortrag:vortrag,stand:stand,ernte:ernte,bericht:bericht,merke:function(z){delete z.pm.wt;return{}}};

// ══ Hüllen: Die Seite fragt und befiehlt über vorhandene Wege ══
function daten(z,wen){var r=teil(z,8),w=wartet(z),M=z.pm&&z.pm.m&&z.pm.m.WB;return{tag:heuteTag(z),laedt:r.laedt,L:r.laedt?[]:r.L.map(function(e){var x=Object.assign({},e);delete x.c;return x}),n:IDEEN.length,tisch:w?{id:w.i,p:M?M.p.length:0}:null,antwort:z.pm&&z.pm.wa||null}}
function huelle(){var K=KO(),B=BU(),d,b;if(K&&!K._pm12){K._pm12=1;d=K.daten;K.daten=function(z,was,wen){if(was==='ideen')return AUS||K.AUS||!z||!z.gla?null:daten(z,wen);if(was==='ideenFragen')return AUS||!z||!z.gla?null:fragen(z,String(wen));if(was==='ideenLos')return AUS||!z||!z.gla||!wen?null:los(z,wen.id,null,wen.i);return d(z,was,wen)}}
 if(B&&!B._pm12){B._pm12=1;b=B.befehl;B.befehl=function(z,art,w){if(art==='pmDa'&&w&&w.idee&&!AUS){if(z.pm&&z.pm.v&&z.ko)tischen(z,String(w.idee.id),w.q,w.idee.A);return}return b(z,art,w)}}}

var API={AUS:AUS,LADEN:LADEN,IDEEN:IDEEN,heute:heute,teil:teil,los:los,daten:daten,ART:ART,fassung:fassung,fehler:function(){return FEHLER.slice()},strategie:S,_tische:function(z,id,c){var T=texte().ideen[id];legeAuf(z,id,c,ortsname(z,c.k),fuell(T.n,c.x),fuell(T.v,c.x))},_fragen:function(z,id,c){return fragenFuer(z,MAP[id],c)},_zettel:zettelDazu};      // _tische: nur für den Test
if(!AUS){if(KE())KE().strategie(S);huelle()}
if(NODE)module.exports=API;root.AT3PMIDEEN=API;
})(typeof self!=='undefined'?self:globalThis);
