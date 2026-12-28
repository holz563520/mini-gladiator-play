// WAS DIE DATEI TUT: Der Arztplan des Talentscouts rechnet (AT3 Schritte TS4 und TS8, TALENTSCOUT_FAHRPLAN.md): Vorhersage für Stuhl, Operation, Annähen, Nachnähen und The Exchange, dazu die Kette „The Perfect Man“. self.AT3SCOUTMED, nur Rechnung.
// Läuft im Kampfkern, nur auf Anfrage: KK.arztplan({leute:[{pid, g, u?, grund?}], best:{pid:Klasse}, spender:[pid], tag?, spital?}) → [Vorschlag], höchstens 12, bestes zuerst, ändert nichts.
//   Vorschlag = {art, pid, spender:pid|null, wahl, mass, jetzt, erwartet, von, bis, chance:{gut, gleich, schlecht, schaden}, plus, minus, tage, kosten, rat:'go'|'wait'|'no', satz:['key',{…}]}
//   mass sagt, was jetzt/erwartet/von/bis messen: 'cap' = Obergrenze des Werts (Stuhl), 'chronic' = Dauerschaden in % (Operation, Nachnähen), 'points' = Punkte Siegchance des Empfängers (Annähen, The Exchange).
//   von/bis = acht aus zehn. chance zusammen 1: besser, gleich, schlechter, Schaden (Stuhl: Hirnschaden; Operation: verpfuscht, zählt auch als schlechter; Annähen: fällt ab).
//   plus = Punkte Siegchance des Patienten, minus = die des Spenders: Erwartungswert mit eingerechnetem Risiko, in einem ausgeglichenen Kampf (50 %), ausgelernt und ausgeheilt. So zählt eine Obergrenze schon heute.
//   Annähen rechnet er nur für die besten drei nach Obergrenze (ZAHL.beste); ob ein Mann PUSH ist, weiß erst der Weltkern.
//   Leute mit u (Fragezeichen) oder grund (Bett, unterwegs …) bekommen keinen Vorschlag und spenden nicht: nie eine heimlich genaue Zahl (Regel 3).
//   satz: chair_go {key} · chair_now {key} · chair_wait {key, fights} · chair_no {key} (die Klasse gewinnt zu wenig) · chair_flat {key} (die Klasse gewinnt, der Mann im Kampf nicht) · chair_four · wounds_go {teil} · wounds_no {teil} · spare_go {wurzel} · spare_no {wurzel} · straight_go {wurzel} · straight_no {wurzel} · swap_go {wurzel, waffe} · swap_no {wurzel, waffe} (The Exchange: Das Ziel wurde in echten Kämpfen verfehlt, darum rät er immer offen ab, bis ZAHL.tauschBelegt gesetzt wird; dann ab tauschAb Punkten zu);
//   dazu immer gewinn (Stuhl: erwartete Punkte Obergrenze der besten Klasse, sonst plus).
// KK.kette({g, best:Klasse, spender:[{pid, g}], laeufe:200, gear?, ab?, roh?, stufe?}) → [{schritt, mitte, unten, oben, risiko, tage, wahl?, rat?, proben?}]: Siegchance (0–1) allein auf Stufe 5 nach jedem Schritt,
//   unten/oben = schlechtestes und bestes Zehntel aus laeufe echten Durchläufen. Schritte: heute · gear (Güte 4, oder das Stück-Set gear) · training (ausgelernt) · stuhl (als Veteran) · nachnaehen · operation · annaehen · tausch (TS8, nur wer ganz ist).
//   In Häppchen: laeufe klein und ab = Zahl der schon gerechneten Läufe; mit roh:1 kommen die Einzelwerte (proben, Promille) mit und lassen sich zusammenlegen. Wer Hirnschaden, eine schiefe Naht oder einen schlechteren
//   Wert hat, bekommt in seinem Durchlauf keinen weiteren Eingriff (die Kette hält dort an).
// KEINE ZWEITE FASSUNG EINER REGEL: Jede Chance kommt aus KK.eingriffInfo (eingriff.js), jede Größe aus echten Eingriffen über KK.eingriff an Kopien:
//   · Stuhl: Der Wurf der neuen Obergrenze wird an der echten Regel abgetastet (einmal je Talent, gemerkt): welche Zufallszahlen den Wert bewegen, welcher Wert bei wie vielen Treffern herauskommt, ab welcher
//     Zufallszahl ein Wurf trifft. Daraus folgt die genaue Verteilung. Stimmt die Probe nicht (ändert jemand die Regel), würfelt die Datei stattdessen 400-mal echt. Der Hirnschaden ist ein erzwungener echter Eingriff.
//   · Operation, Annähen, Nachnähen: 96, 32 und 1 echte Eingriffe mit festen Seeds; gewichtet wird jeder Ausgang mit seiner Chance aus eingriffInfo, nicht mit der gewürfelten Häufigkeit.
//     Die Operation wird je Höhe des Dauerschadens einmal gewürfelt und gemerkt (was aus 24 % wird, hängt in 1.0 nur an den 24 %).
//   · Klassenwert = M.scoutScore (1.0), Siegchance = kampfchance.js, Veteran = AT3EINGRIFF.risiko und STUHL.failMin. Wer Spender sein darf, sagt der Weltkern (spender); hier gilt dazu donorOk aus 1.0 und „gesund“.
// The Exchange (Art tausch, TS8): nur für die besten drei, nur an Ganzen, Spender wie beim Annähen. Welches Glied von wem: je Stück und Spender EIN echter Eingriff, der glatt anwächst (gelenkter Zufall wie beim Stuhl),
//   die besten zwei werden mit 32 echten Eingriffen durchgerechnet. Die Waffe ist die, die er trägt (wenn der Spender sie besser führt), sonst die mit dem größten Gewinn. In der Kette ist es der letzte Schritt.
//   Ist die Art abgeschaltet (AT3EINGRIFF.ARTEN.tausch.aus(), ?ts8=0), kommt sie in keinem Vorschlag und keiner Kette vor.
// Kosten: nichts je Tick und nichts je Bild. Gemessen in Node: tools/ts4-messen.cjs. Notausschalter ?ts=0, ?ts4=0: beide Aufträge geben eine leere Liste.
(function(root){
'use strict';
var AUS=/[?&]ts4?=0(?![0-9])/.test(root.location&&root.location.search||'');
function node(n){return typeof module!=='undefined'&&module.exports?require(n):null}
// Fabians Stellschrauben, alles Vorschläge (Regel 11). Keine Spielregel steht hier.
var ZAHL={stuhlAb:.3,      // Stuhl lohnt ab so vielen erwarteten Punkten Obergrenze der besten Klasse
 stuhlSofort:1,            // ab so vielen rät er auch einem Neuling sofort dazu
 sitzungen:4,              // danach steigt nur noch das Risiko
 opAb:10,                  // Operation ab so viel Dauerschaden in %
 beste:3,                  // Annähen und The Exchange nur für die besten drei
 tauschAb:3,               // The Exchange: er rät erst ab so vielen Punkten Siegchance zu (untere Grenze des Ziels aus dem Fahrplan)
 tauschFein:2,             // so viele Paare rechnet er ganz durch
 tauschBelegt:false,       // TS8, gemessen 28.12.2026: In 1.200 echten Kämpfen je Seite verliert der Empfänger rund 5 Punkte statt 3 bis 6 zu gewinnen. Solange das so ist, rät Fabian immer offen ab
 hoechstens:12,stufe:5,laeufe:200,proben:{operation:96,annaehen:32,tausch:32},wuerfe:400};
var HOCH=.999999,TIEF=0,ORD={go:2,wait:1,no:0};
function J(x){return JSON.parse(JSON.stringify(x))}
function r1(x){return Math.round(x*10)/10}
function r3(x){return Math.round(x*1000)/1000}
function saat(i){return(Math.imul(i+1,0x9e3779b1)>>>0)||1}

// ══════ der Mann, wie er einmal sein kann: ausgeheilt und ausgelernt ══════
function heil(g){for(var k in g.body){var p=g.body[k];if(p.missing)continue;p.hp=100-(p.chronic||0);p.pain=0;p.bleed=0;p.fracture=null;p.internal=null;delete p.dokUntil}g.blood=100;g.fatigue=0;return g}
function fertig(g){var c=g.caps,k,p,q;if(!c)return g;
 for(k in g.stats)if(k!=='morale'&&c.stats&&c.stats[k]!=null)g.stats[k]=Math.max(g.stats[k],c.stats[k]);
 for(k in g.moves)g.moves[k]=Math.max(g.moves[k],c.moves&&c.moves[k]||0);
 for(k in g.mastery)g.mastery[k]=Math.max(g.mastery[k],c.weapons&&c.weapons[k]||0);
 for(p in g.body)if(c.body&&c.body[p])for(q in{strength:1,agility:1,robust:1})g.body[p][q]=Math.max(g.body[p][q]||0,c.body[p][q]||0);
 return g}
function umfeld(KK,G,w){var U={KK:KK,M:G.MG,E:G.AT3EINGRIFF||node('./eingriff.js'),C:G.AT3CHANCE||node('./kampfchance.js'),tag:w.tag|0,spital:w.spital?1:0,ab:w.ab|0};
 if(!KK._ts4)KK._ts4={st:undefined,tafel:{}};U.merk=KK._ts4;return U}
function sieg(U,g,stufe){var c=U.C.schaetze([g],stufe);return c.unbekannt?null:c.sieg}
// Stärke als Abstand auf der S-Kurve; die Stufe fällt beim Abziehen heraus
function lage(U,g){var p=sieg(U,g,3);return p==null||p<=0||p>=1?null:Math.log(p/(1-p))}
function punkte(z1,z0){return z1==null||z0==null?0:100*(1/(1+Math.exp(z0-z1))-.5)}
function klasse(U,g,r){return U.M.scoutScore(g,r,true).score}
function info(U,art,gs){return U.KK.eingriffInfo({art:art,gs:gs,tag:U.tag,spital:U.spital})}
function echt(U,art,gs,wahl,seed){return U.KK.eingriff({art:art,gs:gs,wahl:wahl,tag:U.tag,spital:U.spital,seed:seed})}
// gewichtete Liste [[wert, gewicht]] → Mittel und acht aus zehn
function mass(L){L=L.slice().sort(function(a,b){return a[0]-b[0]});var s=0,m=0,c=0,von=null,bis=null,i;for(i=0;i<L.length;i++){s+=L[i][1];m+=L[i][0]*L[i][1]}
 for(i=0;i<L.length;i++){c+=L[i][1]/s;if(von==null&&c>=.1-1e-9)von=L[i][0];if(bis==null&&c>=.9-1e-9)bis=L[i][0]}return{mittel:m/s,von:von,bis:bis}}

// ══════ Stuhl: den Wurf an der echten Regel abtasten ══════
// Ohne Seed nimmt KK.eingriff das Math.random, das gerade gilt. Hier gilt für die Dauer eines Eingriffs eine vorgegebene Folge.
function gelenkt(U,g,key,f){var alt=Math.random,n=0,r;Math.random=function(){return f(n++)};try{r=echt(U,'stuhl',[g],key)}finally{Math.random=alt}return{r:r,n:n}}
function duenn(g,mehr){var o={},k;for(k in g)if(!{genes:1,smith:1,appearance:1,equipment:1,enemyGear:1}[k]&&(mehr||!{history:1,killHistory:1}[k]))o[k]=g[k];return o}      // leichter zu kopieren; was die Regel nicht anfasst, bleibt weg
// Welche Zufallszahlen bewegen den neuen Wert, und welcher Wert kommt bei k Treffern heraus? null, wenn die Regel nicht (mehr) so gebaut ist.
function struktur(U,g,key){var a=gelenkt(U,g,key,function(){return HOCH}),v0,v1=null,W=[],T,i,k,b;if(a.r.ausgang!=='ok')return null;v0=a.r.nachher.soll;
 for(i=0;i<a.n;i++){b=gelenkt(U,g,key,function(j){return j===i?TIEF:HOCH}).r;if(b.ausgang!=='ok'||b.nachher.soll===v0)continue;if(v1==null)v1=b.nachher.soll;else if(b.nachher.soll!==v1)return null;W.push(i)}
 if(!W.length)return null;
 function wert(S){var b=gelenkt(U,g,key,function(j){return S[j]?TIEF:HOCH}).r;return b.ausgang==='ok'?b.nachher.soll:null}
 function menge(von,bis){var S={};for(var j=von;j<bis;j++)S[W[j]]=1;return S}
 T=[v0];for(k=1;k<=W.length;k++){b=wert(menge(0,k));if(b==null)return null;T.push(b)}
 for(i=0;i<3;i++){k=[1,W.length>>1,W.length-1][i];if(k>0&&wert(menge(W.length-k,W.length))!==T[k])return null}      // die Reihenfolge der Treffer darf nichts ändern
 return{W:W,T:T}}
// Verteilung der neuen Obergrenze für diesen Mann: [[wert, chance]], gemerkt je Talent
function tafel(U,g,key){var id=String(g.potential),m=U.merk,d=duenn(g),S,lo=0,hi=1,i,c,p,q,L,by={},K;if(m.tafel[id])return m.tafel[id];
 if(m.st===undefined)m.st=struktur(U,d,key);S=m.st;
 if(!S){L=[];for(i=0;i<ZAHL.wuerfe;i++){c=echt(U,'stuhl',[d],key,saat(i));if(c.ausgang==='ok')L.push(c.nachher.soll)}L.forEach(function(v){by[v]=(by[v]||0)+1/L.length})}
 else{K=S.W.length;
  for(i=0;i<11;i++){c=(lo+hi)/2;q=gelenkt(U,d,key,function(j){return S.W.indexOf(j)>=0?c:HOCH}).r;if(q.ausgang==='ok'&&q.nachher.soll===S.T[K])lo=c;else hi=c}p=(lo+hi)/2;
  for(i=0,c=Math.pow(1-p,K);i<=K;i++){by[S.T[i]]=(by[S.T[i]]||0)+c;c=c*(K-i)/(i+1)*p/(1-p)}}
 return m.tafel[id]=Object.keys(by).map(function(v){return[+v,by[v]]}).sort(function(a,b){return a[0]-b[0]})}
// Operation: was aus einem Dauerschaden dieser Höhe wird, [[neuer Dauerschaden, Gewicht]] aus echten Eingriffen, gemerkt je Höhe
function optafel(U,g,teil,d,chance){var id='op:'+d+':'+U.spital,m=U.merk;return m.tafel[id]||(m.tafel[id]=proben(U,'operation',[duenn(g,1)],teil,chance,ZAHL.proben.operation).map(function(x){return[x.r.nachher.dauer,x.w]}))}
// ab wie vielen Kämpfen das Risiko am Boden ist (aus AT3EINGRIFF.risiko, nicht nachgebaut)
function veteran(U,g){var boden=U.E.STUHL.failMin+1e-9,f=g.fights|0,o={stats:g.stats,fights:f};if(U.E.risiko(o)<=boden)return{da:1,fights:f,risiko:U.E.risiko(o)};
 for(;f<1000;f++){o.fights=f;if(U.E.risiko(o)<=boden)break}return{da:0,fights:f,risiko:U.E.risiko(o)}}

var ART={
 stuhl:function(U,m){var g=m.g,I=info(U,'stuhl',[g]),r=I.chance.fail,S=U.M.classSpecs[m.r]&&U.M.classSpecs[m.r].stats||{},keys=I.werte.filter(function(x){return S[x.key]>0&&x.soll!=null}).map(function(x){return x.key});
  if(!keys.length)return null;
  var T=tafel(U,g,keys[0]),mt=mass(T),h=m.kopf,pot0=m.pot,wr=gelenkt(U,g,keys[0],function(j){return j?HOCH:TIEF}).r,potW=wr.ausgang==='fail'?klasse(U,wr.gs[0],m.r):pot0,b=null,V=veteran(U,g),lo=T[0][0],hi=T[T.length-1][0],mi=T[T.length>>1][0];
  function bei(k,v){var alt=h.caps.stats[k],e;h.caps.stats[k]=v;e=klasse(U,h,m.r);h.caps.stats[k]=alt;return e}
  function gerade(k){var a=bei(k,lo),c=bei(k,hi);return{k:k,alt:h.caps.stats[k],a:a,c:c,e:(hi>lo?a+(c-a)*(mt.mittel-lo)/(hi-lo):a)-pot0}}      // der Klassenwert hängt gerade am Wert: zwei Punkte je Wert
  function genau(k){var e=0;T.forEach(function(x){e+=x[1]*bei(k,x[0])});return{k:k,alt:h.caps.stats[k],e:e-pot0}}
  var G=keys.map(gerade).sort(function(x,y){return y.e-x.e});b=G[0];
  if(hi>lo&&Math.abs(bei(b.k,mi)-(b.a+(b.c-b.a)*(mi-lo)/(hi-lo)))>1e-6)b=keys.map(genau).sort(function(x,y){return y.e-x.e})[0];      // Probe beim besten; stimmt die Gerade nicht, alle Werte einzeln
  var gw=(1-r)*b.e+r*(potW-pot0),gv=(1-V.risiko)*b.e+V.risiko*(potW-pot0),B=m.basis,alt=B.stats[b.k],gut=0,gl=0,sl=0,pl=0,zw=wr.ausgang==='fail'?lage(U,fertig(heil(wr.gs[0]))):m.z0;
  T.forEach(function(x){if(x[0]>b.alt)gut+=x[1];else if(x[0]<b.alt)sl+=x[1];else gl+=x[1];if(x[1]>1e-5){B.stats[b.k]=x[0];pl+=x[1]*punkte(lage(U,B),m.z0)}});B.stats[b.k]=alt;      // ausgelernt steht der Wert an seiner neuen Obergrenze
  var rat,satz,p={key:b.k,gewinn:r1(gw)},pw=punkte(zw,m.z0),plus=r1((1-r)*pl+r*pw),spaeter=r1((1-V.risiko)*pl+V.risiko*pw);
  // Er rät nur zu, wenn beides stimmt: die Obergrenze der Klasse steigt genug UND der Mann gewinnt damit öfter. Sonst wäre der Rat nur eine schönere Zahl.
  if((g.dok|0)>=ZAHL.sitzungen){rat='no';satz='chair_four'}
  else if(gw>=ZAHL.stuhlAb&&plus>0&&V.da){rat='go';satz='chair_go'}
  else if(gw>=ZAHL.stuhlSofort&&plus>0){rat='go';satz='chair_now'}
  else if(!V.da&&gv>=ZAHL.stuhlAb&&spaeter>0){rat='wait';satz='chair_wait';p.fights=V.fights;p.dann=r1(gv)}
  else{rat='no';satz=Math.max(gw,gv)>=ZAHL.stuhlAb?'chair_flat':'chair_no'}
  return{art:'stuhl',pid:m.pid,spender:null,wahl:b.k,mass:'cap',jetzt:b.alt,erwartet:r1(mt.mittel),von:mt.von,bis:mt.bis,chance:{gut:r3((1-r)*gut),gleich:r3((1-r)*gl),schlecht:r3((1-r)*sl),schaden:r3(r)},
   plus:plus,minus:null,tage:I.tage,kosten:I.kosten,rat:rat,satz:[satz,p]}},
 operation:function(U,m){if(!m.dauer)return null;var I=info(U,'operation',[m.g]),t=I.teile[0];if(!t||t.dauer<ZAHL.opAb)return null;      // das schlimmste Teil
  var T=optafel(U,m.g,t.teil,t.dauer,I.chance),ms=mass(T),B=m.basis.body[t.teil],c=B.chronic,h=B.hp,pl=0;
  T.forEach(function(x){B.chronic=x[0];B.hp=100-x[0];pl+=x[1]*punkte(lage(U,m.basis),m.z0)});B.chronic=c;B.hp=h;
  return{art:'operation',pid:m.pid,spender:null,wahl:t.teil,mass:'chronic',jetzt:t.dauer,erwartet:r1(ms.mittel),von:ms.von,bis:ms.bis,chance:{gut:r3(I.chance.ok),gleich:r3(I.chance.same),schlecht:r3(I.chance.worse),schaden:r3(I.chance.worse)},
   plus:r1(pl),minus:null,tage:I.tage,kosten:I.kosten,rat:pl>0?'go':'no',satz:[pl>0?'wounds_go':'wounds_no',{teil:t.teil,gewinn:r1(pl)}]}},
 annaehen:function(U,m,D){if(!D.length||!m.fehlt||m.rang>=ZAHL.beste)return null;var I=info(U,'annaehen',[m.g].concat(D.map(function(d){return d.g}))),b=null;
  (I.stuecke||[]).forEach(function(s){s.spender.forEach(function(d){var v=d.wert.punkte*d.chance.ok;if(!b||v>b.v)b={v:v,s:s,d:d}})});if(!b)return null;      // bestes Glied mal Anwachs-Chance, beides aus der Regel
  var don=D[b.d.i-1],P=proben(U,'annaehen',[m.g,don.g],b.s.wurzel,b.d.chance,ZAHL.proben.annaehen),pl=0,mn=0,L=[];
  P.forEach(function(x){var a=punkte(lage(U,fertig(heil(x.r.gs[0]))),m.z0);L.push([r1(a),x.w]);pl+=x.w*a;mn+=x.w*punkte(lage(U,fertig(heil(x.r.gs[1]))),don.z0)});
  var ms=mass(L),rat=pl>0?'go':'no';
  return{art:'annaehen',pid:m.pid,spender:don.pid,wahl:b.s.wurzel,mass:'points',jetzt:0,erwartet:r1(pl),von:ms.von,bis:ms.bis,chance:{gut:r3(b.d.chance.ok),gleich:0,schlecht:r3(b.d.chance.crooked),schaden:r3(b.d.chance.ab)},
   plus:r1(pl),minus:r1(mn),tage:I.tage,kosten:I.kosten,rat:rat,satz:[rat==='go'?'spare_go':'spare_no',{wurzel:b.s.wurzel,gewinn:r1(pl)}]}},
 nachnaehen:function(U,m){if(!m.naht)return null;var I=info(U,'nachnaehen',[m.g]),s=(I.stuecke||[]).slice().sort(function(a,b){return b.dauer-a.dauer})[0];if(!s)return null;
  var r=echt(U,'nachnaehen',[m.g],s.wurzel,saat(U.ab)),nv=Math.max.apply(null,[0].concat(r.nachher.teile.map(function(x){return x[1]}))),pl=punkte(lage(U,fertig(heil(r.gs[0]))),m.z0);
  return{art:'nachnaehen',pid:m.pid,spender:null,wahl:s.wurzel,mass:'chronic',jetzt:s.dauer,erwartet:nv,von:nv,bis:nv,chance:{gut:r3(I.chance.fixed),gleich:r3(1-I.chance.fixed),schlecht:0,schaden:0},
   plus:r1(pl),minus:null,tage:I.tage,kosten:I.kosten,rat:pl>0?'go':'no',satz:[pl>0?'straight_go':'straight_no',{wurzel:s.wurzel,gewinn:r1(pl)}]}},
 tausch:function(U,m,D){var t=tauschWahl(U,m,D);if(!t)return null;var w=t.wahl.split(':'),rat=ZAHL.tauschBelegt&&t.plus>=ZAHL.tauschAb?'go':'no';
  return{art:'tausch',pid:m.pid,spender:t.don.pid,wahl:t.wahl,mass:'points',jetzt:0,erwartet:r1(t.plus),von:t.ms.von,bis:t.ms.bis,chance:{gut:r3(t.chance.ok),gleich:0,schlecht:r3(t.chance.crooked),schaden:r3(t.chance.ab)},
   plus:r1(t.plus),minus:r1(t.minus),tage:t.tage,kosten:t.kosten,rat:rat,satz:[rat==='go'?'swap_go':'swap_no',{wurzel:w[0],waffe:w[1]||null,gewinn:r1(t.plus)}]}}};

// ══════ The Exchange (TS8): welches Glied von wem ══════
// Die Nahkampfwaffe, die er trägt (nur zum Aussuchen; was eine Nahkampfwaffe ist, sagt die Regel)
function getragen(U,g){var e=g.enemyGear||{},N=U.E.ARTEN.tausch.nah({M:U.M},g),L=[e.secondary,e.weapon],i;for(i=0;i<2;i++)if(L[i]&&N.indexOf(L[i].def)>=0)return L[i].def;return null}
// ein echter Eingriff, der glatt anwächst: der erste Wurf (fällt ab, schief, sitzt) hoch, die Naht in der Mitte
function glatt(U,gs,wahl){var alt=Math.random,n=0,r;Math.random=function(){return n++?.5:HOCH};try{r=echt(U,'tausch',gs,wahl)}finally{Math.random=alt}return r.ausgang==='ok'?r:null}
// → {wahl, don, chance, tage, kosten, plus, minus, ms} für das beste Paar | null. m = Mann aus mann(), D = Spender {pid, g, z0?}
function tauschWahl(U,m,D){var A=U.E.ARTEN.tausch;if(!A||A.aus&&A.aus()||!D.length||m.fehlt||m.rang>=ZAHL.beste)return null;
 var I=info(U,'tausch',[m.g].concat(D.map(function(d){return d.g}))),wf=getragen(U,m.g),K=[],b=null;
 (I.stuecke||[]).forEach(function(s){s.spender.forEach(function(d){var don=D[d.i-1],wahl=s.wurzel+(wf&&d.bringt.some(function(x){return x.gr==='weapons'&&x.key===wf})?':'+wf:''),r=glatt(U,[m.g,don.g],wahl);
   if(r)K.push({v:d.chance.ok*punkte(lage(U,fertig(heil(r.gs[0]))),m.z0),wahl:wahl,don:don,chance:d.chance})})});
 K.sort(function(a,b){return b.v-a.v}).slice(0,ZAHL.tauschFein).forEach(function(k){if(k.v<=0&&b)return;var P=proben(U,'tausch',[m.g,k.don.g],k.wahl,k.chance,ZAHL.proben.tausch),pl=0,mn=0,L=[],z=k.don.z0;
  if(z==null)z=lage(U,fertig(heil(J(k.don.g))));      // Spender von außen (Kette, Werkzeug): nichts an ihm merken, die Eingabe bleibt, wie sie ist
  P.forEach(function(x){var a=punkte(lage(U,fertig(heil(x.r.gs[0]))),m.z0);L.push([r1(a),x.w]);pl+=x.w*a;mn+=x.w*punkte(lage(U,fertig(heil(x.r.gs[1]))),z)});
  if(!b||pl>b.plus)b={wahl:k.wahl,don:k.don,chance:k.chance,tage:I.tage,kosten:I.kosten,plus:pl,minus:mn,ms:mass(L)}});
 return b}

// n echte Eingriffe mit festen Seeds → [{r, w}]; w = Chance des Ausgangs aus eingriffInfo, geteilt durch die Zahl seiner Proben. Fehlt ein Ausgang noch, wird bis zu achtmal so oft gewürfelt.
function proben(U,art,gs,wahl,chance,n){var L=[],by={},i,r,k,s=0;
 function fehlt(){for(var k in chance)if(chance[k]>0&&!by[k])return true;return false}
 for(i=0;i<n||fehlt()&&i<8*n;i++){r=echt(U,art,gs,wahl,saat(U.ab+i));L.push(r);by[r.ausgang]=(by[r.ausgang]||0)+1}
 for(k in by)if(chance[k]==null){return L.map(function(r){return{r:r,w:1/L.length}})}else s+=chance[k];      // unbekannter Ausgang: dann zählt die Häufigkeit
 return L.map(function(r){return{r:r,w:chance[r.ausgang]/by[r.ausgang]/s}})}

// ══════ die Leute vorbereiten ══════
function mann(U,x,r){var g=x&&x.g,m,k,h;if(!g||g.dead||!g.stats||!g.body||!g.caps||x.u||x.grund)return null;h=J(duenn(g));      // 1.0 ergänzt beim Lesen manches am Mann: gelesen wird darum nur an Kopien
 if(!r||!U.M.classSpecs[r]){r=null;U.M.roles.forEach(function(q){var v=klasse(U,h,q);if(r==null||v>k){r=q;k=v}})}
 m={pid:x.pid,g:g,r:r,kopf:h,basis:fertig(heil(J(g))),dauer:0,fehlt:0,naht:0};m.pot=klasse(U,m.kopf,r);
 for(k in g.body){var p=g.body[k];if(p.missing)m.fehlt=1;else{if((p.chronic||0)>=ZAHL.opAb)m.dauer=1;if(p.graft)m.naht=1}}      // nur Vorfilter: wo sicher nichts ist, wird die Regel gar nicht erst gefragt
 m.z0=lage(U,m.basis);return m.z0==null?null:m}
// „gesund“ für einen Spender: nichts fehlt, nichts ist verletzt (an einer Kopie gefragt)
function gesund(U,g){for(var k in g.body)if(g.body[k].missing)return false;return !U.KK.verletzt(g)}

function arztplan(KK,G,w){if(AUS||!w||!Array.isArray(w.leute))return[];var U=umfeld(KK,G,w),best=w.best||{},erl={},L=[],V=[];(w.spender||[]).forEach(function(p){erl[p]=1});
 w.leute.forEach(function(x){var m=mann(U,x,best[x.pid]);if(m)L.push(m)});
 L.slice().sort(function(a,b){return b.pot-a.pot}).forEach(function(m,i){m.rang=i});
 var D=L.filter(function(m){return erl[m.pid]&&(m.g.age==null||m.g.age>=18)&&gesund(U,m.kopf)});
 L.forEach(function(m){for(var a in ART){var v=ART[a](U,m,D.filter(function(d){return d.pid!==m.pid}));if(v)V.push(v)}});
 return V.sort(function(a,b){return ORD[b.rat]-ORD[a.rat]||b.plus-a.plus||a.pid-b.pid}).slice(0,ZAHL.hoechstens)}

// ══════ die Kette ══════
function guete4(g,kit){var e;if(kit){g.enemyGear=J(kit);return g}e=g.enemyGear;if(!e)return g;
 function auf(i){if(!i)return;if((i.q|0)<4)i.q=4;if(i.maxDurability)i.durability=i.maxDurability}
 auf(e.weapon);auf(e.secondary);auf(e.shield);for(var k in e.armor||{})auf(e.armor[k]);return g}
function kette(KK,G,w){if(AUS||!w||!w.g||w.g.dead)return[];var U=umfeld(KK,G,w),st=w.stufe||ZAHL.stufe,n=Math.max(1,Math.min(1000,w.laeufe|0||ZAHL.laeufe)),K=[],g=J(w.g),p,x,m,v,P,i;
 function fest(s,g,tage,ris){var p=sieg(U,g,st);if(p==null)return false;K.push({schritt:s,mitte:r3(p),unten:r3(p),oben:r3(p),risiko:ris,tage:tage});return true}
 if(!fest('heute',g,0,0))return[];
 g=guete4(g,w.gear);fest('gear',g,0,0);
 g=fertig(heil(g));fest('training',g,null,null);
 P=[];for(i=0;i<n;i++)P.push({g:g,halt:0});
 // jeder Schnitt: echte Eingriffe an jedem Durchlauf, der noch nicht angehalten hat
 function schnitt(art,gs,wahl,ris,tage,extra,schlecht){var W=[];P.forEach(function(q,i){if(!q.halt){var r=echt(U,art,[q.g].concat(gs),wahl,saat(U.ab+i));q.g=fertig(heil(r.gs[0]));if(schlecht(r))q.halt=1}W.push(sieg(U,q.g,st))});
  var S=W.slice().sort(function(a,b){return a-b}),s=0,e={schritt:art,mitte:0,unten:r3(S[Math.floor((n-1)*.1)]),oben:r3(S[Math.ceil((n-1)*.9)]),risiko:r3(ris),tage:tage};W.forEach(function(v){s+=v});e.mitte=r3(s/n);
  for(var k in extra)e[k]=extra[k];if(w.roh)e.proben=W.map(function(v){return Math.round(v*1000)});K.push(e)}
 x=J(g);v=veteran(U,x);x.fights=Math.max(x.fights|0,v.fights);m=mann(U,{pid:0,g:x},w.best);
 if(m){m.rang=0;v=ART.stuhl(U,m);if(v){P.forEach(function(q){q.g=x});schnitt('stuhl',[],v.wahl,v.chance.schaden,v.tage,{wahl:v.wahl,rat:v.rat},function(r){return r.ausgang!=='ok'||r.nachher.soll<r.vorher.soll})}}
 p=info(U,'nachnaehen',[w.g]);(p.stuecke||[]).slice(0,1).forEach(function(s){schnitt('nachnaehen',[],s.wurzel,0,p.tage,{wahl:s.wurzel},function(){return false})});
 p=info(U,'operation',[w.g]);if(p.teile[0]&&p.teile[0].dauer>=ZAHL.opAb)schnitt('operation',[],p.teile[0].teil,p.chance.worse,p.tage,{wahl:p.teile[0].teil},function(r){return r.ausgang==='worse'});
 var D=(w.spender||[]).map(function(d){return d&&d.g?d:{pid:null,g:d}}).filter(function(d){return d.g&&!d.g.dead&&!d.u&&!d.grund&&(d.g.age==null||d.g.age>=18)&&gesund(U,J(d.g))}),b=null;
 if(D.length){p=info(U,'annaehen',[w.g].concat(D.map(function(d){return d.g})));(p.stuecke||[]).forEach(function(s){s.spender.forEach(function(d){var v=d.wert.punkte*d.chance.ok;if(!b||v>b.v)b={v:v,s:s,d:d}})});
  if(b)schnitt('annaehen',[D[b.d.i-1].g],b.s.wurzel,b.d.chance.ab,p.tage,{wahl:b.s.wurzel,spender:D[b.d.i-1].pid},function(r){return r.ausgang!=='ok'})}
 // The Exchange (TS8): nur wer ganz ist; gewählt wird am ausgelernten Mann mit seiner Ausrüstung
 if(D.length&&!b&&(m=mann(U,{pid:0,g:g},w.best))){m.rang=0;v=tauschWahl(U,m,D);if(v)schnitt('tausch',[v.don.g],v.wahl,v.chance.ab,v.tage,{wahl:v.wahl,spender:v.don.pid,plus:r1(v.plus),minus:r1(v.minus)},function(r){return r.ausgang!=='ok'})}
 return K}

var A={ZAHL:ZAHL,ART:ART,tauschWahl:function(KK,G,w,m,D){var U=umfeld(KK,G,w||{}),x=mann(U,m,w&&w.best);if(!x)return null;x.rang=0;return tauschWahl(U,x,D)},arztplan:arztplan,kette:kette,tafel:function(KK,G,g,key){return tafel(umfeld(KK,G,{}),g,key)},heil:heil,fertig:fertig,get AUS(){return AUS},aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;root.AT3SCOUTMED=A;
})(typeof self!=='undefined'?self:this);
