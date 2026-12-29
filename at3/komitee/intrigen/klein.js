// WAS DIE DATEI TUT: Cassians kleine Ziele, seine Zwischenstände und die Schlussberichte (AT3 Schritt PM10, INTRIGENPLANER_FAHRPLAN.md; self.AT3PMKLEIN). Weltkern und Node, geladen von komitee/intrigen.js, zeichnet nichts.
// 1 Small Favours: eine Strategie (id K, Thema favour) mit zehn Arten (ARTEN) zu je zwei bis drei Wegen aus ein bis drei Einzelplänen. Nur solange der Spieler arm ist (D.arm) oder schon zwei Ziele hängen. Reihum: die am längsten nicht dagewesene Art zuerst.
//   Ein Weg erscheint nur, wenn die Kette ihn annimmt, er höchstens D.preis Gold kostet und höchstens D.tage Tage braucht. Ausnahmen stehen einzeln in D.mehr und D.laenger. Mit ?pm10=0 oder ohne diese Datei bleibt alles wie nach PM7.
// 2 Zwischenstände für alle Ziele der Phase PM, nur bei Neuem: eigener Mann tot · Glied gescheitert · wichtiges Glied fertig (nicht das letzte) · Vorhersage falsch · eine Nachbarstadt spürt es. Höchstens einer am Tag, ohne Eile frühestens nach D.pause Tagen.
// 3 Schlussbericht: Einnahmen und Ausgaben auf derselben Tafel in derselben Größe, daneben gesagt gegen gekommen, zuletzt die Karte der betroffenen Städte. Fremde Berichte (S1 …) bekommen die Karte dazu und, wenn sie falsch lagen, den Satz dazu.
// Wie sich das einhängt, ohne intrigen.js zu ändern: Die Datei legt eine Hülle um die eine Anmeldung AT3KOMITEE.melde (Phase PM) und dort um themen, vortrag, stand, ende und AT3PMBUCH.antwort. Vorbild: glied-wort.js um AT3PMBUCH.loese.
// Betroffene Städte: Am Tag nach dem Anheften fragt er die vier nächsten Nachbarn (Vorschau ohne Eingriff = Vorhersage), danach zwei am Tag nach. Gezählt wird nur, was mindestens D.spuer außerhalb der Spanne zwischen Startpreis und Vorhersage liegt.
// Vorhersage falsch: Der gemessene Gewinn gegenüber „ohne uns“ weicht um mehr als D.irr des angesagten ab (mindestens D.irrMin). Zu viel ist auch falsch. Fremde Strategien nennen ihre Vorhersage als Gewinnposten …g.mit und …g.ohne (Gold für 100 Stück).
// Sätze: zieh(z, Liste) nimmt den ersten, der unter den letzten 60 nicht vorkam (z.pm.kl.u). Gezogen wird nur, wo sich der Spielstand ändern darf, darum klingt ein Vortrag beim zweiten Öffnen gleich.
// E24: Den gekauften Gegner löst der Befehl fremdKampf nur mit dem Feld kf ein. Schickt der Spieler einen Kämpfer an die gekaufte Schule, setzt kaufHuelle() es ein (AT3PMWORT.kauf), sonst wartete der Weg für immer.
// Spielstand z.pm.kl {w:{Art: Nummer}, nr, u:[Sätze], no:{Ort: Tag}, z:{Ziel: {l, z, t, a, o, s, i, f}}, b:{Ziel: {o, k, i}}}, rund 3 KB. Notausschalter ?pm=0, ?pm10=0. Zahlen: daten/komitee-intrigen.json klein. Texte: pm.klein. Nichts je Bild.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm(10)?=0(?![0-9])/.test(Q),TAG=12000,GW=600,P='pm.klein.',S1='pm.s1.',DAT=null;
var KO=root.AT3KOMITEE,BU=root.AT3PMBUCH,KE=root.AT3PMKETTE,GWO=root.AT3PMWORT,MA=root.AT3PMMAENNER;if(AUS||!KO||!BU||!KE||!GWO||!MA)return;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function D(){if(DAT)return DAT;if(NODE)return DAT=require('../../daten/komitee-intrigen.json').klein;var x=new XMLHttpRequest();x.open('GET','daten/komitee-intrigen.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText).klein}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function heute(z){return Math.floor(z.tick/TAG)}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function letzte(L){return L[L.length-1]}
function wort(s){return s==='rough-tunic'?'rough tunics':String(s||'goods').replace(/-/g,' ')}      // in den Sätzen immer Mehrzahl
function po(k,n,e,ehr){return{k:k.indexOf('pm.')===0?k:P+k,n:n,e:e,ehr:ehr}}
function name(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}
function kl(z){if(!obj(z.pm))z.pm={};var G=z.pm.kl;if(!obj(G))G=z.pm.kl={};['w','no','z','b'].forEach(function(f){if(!obj(G[f]))G[f]={}});if(!Array.isArray(G.u))G.u=[];if(!(G.nr>=0))G.nr=0;return G}
function lies(z,f,id){var G=z.pm&&z.pm.kl;return obj(G)&&obj(G[f])&&G[f][id]||null}
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function lauf(z,id){return z.pm&&z.pm.l&&z.pm.l[id]||null}
function reihe(k,n){for(var L=[],i=1;i<=n;i++)L.push(P+k+'.'+i);return L}
// Ein Satz, der unter den letzten 60 nicht vorkam, sonst der am längsten nicht gehörte
function zieh(z,L){var U=kl(z).u,b=L[0],bi=1e9;for(var i=0;i<L.length;i++){var q=U.lastIndexOf(L[i]);if(q<bi){bi=q;b=L[i]}}U.push(b);if(U.length>60)U.splice(0,U.length-60);return b}

// ══════ 1 Small Favours ══════
// Zettel vom Markt je Art, dazu die Wege: [Weg, Kette(z, M) oder null, Zettel mit der Preisvorhersage]. klein = Ware mit kleinem Lager (D.waren), nah = nächste Stadt zuerst, sonst die mit der größten Lücke
function L1(id,o){return function(){return[[id,o||{}]]}}
var ARTEN={
 dear:{preis:1,klein:1,zettel:[['E18',{a:'speicher'}],['E10',{}],['E8',{gmax:290}]],wege:[['lamp',L1('E18',{a:'speicher'}),'E18.speicher'],['hide',L1('E10'),'E10'],['shelves',L1('E8',{gmax:290}),'E8']]},
 cheap:{preis:1,klein:1,zettel:[['E15',{a:'preis'}],['E9',{gmax:240}]],wege:[['warning',L1('E22')],['guild',L1('E15',{a:'preis'})],['drown',L1('E9',{gmax:240}),'E9']]},
 want:{preis:1,klein:1,nah:1,zettel:[['E20',{}],['E12',{}]],wege:[['praise',L1('E21')],['fashion',L1('E20'),'E20'],['seller',L1('E12'),'E12']]},
 gate:{preis:1,zettel:[['E17',{a:'krieg'}],['E13',{t:5,satz:.1}]],wege:[['rats',L1('E23')],['war',L1('E17',{a:'krieg'}),'E17.krieg'],['toll',L1('E13',{t:5,satz:.1}),'E13']]},
 carts:{nah:1,zettel:[['E19',{}]],wege:[['raid',function(z,M){var B=hof(z,M),k=absatz(z,M.k);return B&&k!=null?[['E1',{w:'',verkauf:1,zk:k,betrieb:B,ersatz:['ueberfall']}],['E29',{w:'',zk:k}]]:null}],
  ['ditch',function(z,M){var B=hof(z,M),o={};if(B)o.betrieb=B;return[['E3',o],['E4',{frei:1}]]}],['carter',L1('E19',{warten:1,ersatz:['E23']})]]},
 works:{betrieb:1,zettel:[['E16',{summe:250}],['E11',{}]],wege:[['loan',function(z,M){return[['E16',{summe:D().kredit,betrieb:M.l.b[0]}]]}],['buy',function(z,M){return[['E11',{betrieb:M.l.b[0]}]]}],
  ['look',function(z,M){var B=hof(z,M);return B?[['E2',{w:''}],['E1',{w:'',betrieb:B,ersatz:['ueberfall']}]]:null}]]},
 dark:{nah:1,zettel:[],wege:[['retire',function(z,M){var a=wer(z,M,'boss');return a!=null?[['E7',{person:a,ersatz:['E25']}]]:null}],['visit',function(z,M){var a=wer(z,M,'zwei');return a!=null?[['E5',{person:a,ersatz:['E25']}]]:null}],
  ['accident',function(z,M){var i=wer(z,M,'haus');return i!=null?[['E28',{betrieb:i}]]:null}]]},
 friend:{nah:1,zettel:[],wege:[['gift',function(z,M){var a=wer(z,M,'zwei');return a!=null?[['E25',{person:a}]]:null}],['poems',function(z,M){var a=wer(z,M,'poet');return a!=null?[['E6',{person:a}],['E27',{person:a,weiss:1}]]:null}],
  ['found',function(z,M){var a=wer(z,M,'chef'),f=wer(z,M,'freund');return a!=null&&f!=null?[['E33',{person:a,opfer:f}],['E32',{person:a,opfer:f}]]:null}]]},
 chair:{nah:1,zettel:[],wege:[['name',function(z,M){var a=wer(z,M,'chef'),b=wer(z,M,'boss');return a!=null&&b!=null?[['E31',{person:a,suende:b}],['E32',{person:a,suende:b}]]:null}],
  ['seat',function(z,M){var a=wer(z,M,'mann'),b=wer(z,M,'boss');return a!=null&&b!=null?[['E26',{person:a}],['E7',{person:b,ersatz:['E25']}],['E34',{person:b,mann:a,frei:1,ersatz:[]}]]:null}],
  ['box',function(z,M){var a=wer(z,M,'mann'),b=wer(z,M,'chef'),f=wer(z,M,'freund');return a!=null&&b!=null&&f!=null?[['E26',{person:a}],['E7',{person:f,ersatz:['E25']}],['E30',{person:b,freund:f,frei:1}]]:null}]]},
 ring:{nah:1,zettel:[],wege:[['tired',L1('E24',{a:1,n:1})],['blunt',L1('E24',{a:2,n:1})],['helmet',L1('E24',{a:3,n:1})]]}
};
var RESERVE={raid:1,ditch:1,look:1,retire:1,visit:1};      // hier zahlt er nur die Angeheuerten, die einspringen
var MISSION={raid:1,ditch:1,look:1,retire:1,visit:1,poems:1,seat:1,box:1,tired:1,blunt:1,helmet:1};
function passend(z){return gold(z)<D().arm||KO.offen(z).length>=2}
function gold(z){return z.bau?z.bau.gold:0}
// Eigene Absagen sperren die Stadt nur für die kleinen Ziele, nicht für S1 und die anderen (gemeinsame Liste z.pm.nm)
function putze(z){var G=kl(z),N=z.pm.nm||{},t=heute(z),k;for(k in G.no){if(N[k]===G.no[k])delete N[k];if(!(G.no[k]>t))delete G.no[k]}}
function findet(Zl,z){if(!passend(z))return[];putze(z);var G=kl(z),N=z.pm.nm||{},T={},R=[],W=D().waren;
 Zl.forEach(function(e){if(N[e.k]!=null||G.no[e.k]!=null)return;var o=T[e.k]||(T[e.k]={k:e.k,name:e.name,tage:e.tage});if(e.art==='luecke'){if(!o.l)o.l=e}else if(!o.b||e.basis*(e.pmin<.6?.5:1)<o.b.basis*(o.b.pmin<.6?.5:1))o.b=e});
 var O=Object.keys(T).map(function(k){return T[k]}).filter(function(o){return !!o.l});
 Object.keys(ARTEN).sort(function(a,b){return(G.w[a]|0)-(G.w[b]|0)}).forEach(function(a){var A=ARTEN[a];O.filter(function(o){return !A.betrieb||o.b}).sort(function(x,y){return(A.nah?x.tage-y.tage:A.klein?x.l.isst-y.l.isst:y.l.wert-x.l.wert)||x.k-y.k}).forEach(function(o){
  var w=A.klein?W[G.nr%W.length]:[o.l.w,o.l.g],l={a:a,name:o.name,tage:o.tage,p:{}};if(A.betrieb)l.b=[o.b.typ,o.b.betrieb,o.b.n,o.b.tagwert,o.b.basis,o.b.pmin];R.push({c:{k:o.k,w:w[0],g:w[1],a10:a},wert:0,l:l})})});
 if(R.length)G.nr++;return R}
// Eine Frage vorweg, auch wenn die Art keine Zettel braucht: Dann wird erst bei der Antwort gerechnet, nie in themen
var MEHR={frag:function(c,A){return A.ang?[]:[{n:'ang',art:'angebot',d:{k:c.k,l:[c.w]}}]},akt:function(){return{}}};
function zettel(c){return ARTEN[c.a10].zettel}
// info (zu groß für das Auftragsbuch) und ladung kennt AT3PMBUCH.frage nicht. Dafür fragt er das Angebot und ergänzt unten, was er aus der Lage schon weiß
function frage(id,f,M){return f.art==='info'||f.art==='ladung'?{n:f.n,art:'angebot',d:{k:M.k,l:[M.c.w]}}:f}
// E19: Ob der nächste Wagen beladen ist, weiß vorher niemand. Fährt keiner, greift nach vier Tagen der Ersatz (das Buch gegen die Stadt)
function liesA(id,A,M){var r,x,b=M.l.b;if(id==='E19'&&A.lad){r=Object.assign({},A);r.lad=[{st:0}];return r}if(!A.info||A.info.nein)return A;r=Object.assign({},A);
 if(b)r.info={k:M.k,tag:A.info.tag,betriebe:[{typ:b[0],name:b[1],n:b[2],wert:b[3],basis:b[4],pmin:b[5]}]};else{x=A.info.w&&A.info.w[M.c.w];r.info={k:M.k,tag:A.info.tag,waren:x?[{id:M.c.w,g:M.c.g,b:x.b,p:x.p,v:x.v,an:x.an}]:[]}}return r}

// ── Wer und was in der Stadt ──
function hof(z,M){var B=MA.betriebe(z,{k:M.k})[0];return B?{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}:null}
function absatz(z,k){var F=hol('AT3FUHREN','fuhren.js'),L=F&&F.ziele?F.ziele(z).filter(function(e){return e.offen}):[];return L.length&&!L.some(function(e){return e.ort===k})?L[0].ort:k}
function geht(id,c){return function(z){var g=KE.gliedVon(id),w=g?g.geht(z,c):'x';return !w||w==='men'}}
// chef = der Erste der Stadt · freund = dem er traut (freunde aus Deal with it) · boss, zwei = Leiter eines Hauses, die billigsten der ersten D.suche (der Ersatz besticht sie) · poet = Leiter mit Geheimnis und Truhe · mann = jemand ohne Amt, den man kaufen kann · haus = Nummer eines Gebäudes für den Unfall. Einmal gewählt, bleibt es für die Mappe
function wer(z,M,was){var m=M.l.p,W,A,L,i,n,c,B=[],N=D().suche,k=M.k;if(m[was]!==undefined)return m[was];W=GWO.welt(z,k,[]);if(!W)return null;m[was]=null;function pr(id,c){return KE.gliedVon(id).preis(z,c)}
 A=W.gebaeude.filter(function(g){return g.leiter}).map(function(g){return+g.leiter.slice(1)}).filter(function(nr,i,L){return L.indexOf(nr)===i});
 if(was==='haus'){for(i=0,n=0;i<W.gebaeude.length&&n<N;i++)if(W.gebaeude[i].ware){n++;if(geht('E28',{k:k,betrieb:+W.gebaeude[i].id.slice(1)})(z))return m.haus=+W.gebaeude[i].id.slice(1)}return null}
 if(was==='chef'){c=GWO.sicht(z,k,[]);c=c&&c.ORT.chef;return m.chef=c?c.nr:null}
 if(was==='freund'){c=wer(z,M,'chef');L=c==null?[]:GWO.freunde(z,k,c).slice(0,N);for(i=0;i<L.length;i++)if(geht('E33',{k:k,opfer:L[i]})(z)&&geht('E7',{ziel:'',k:k,person:L[i],ids:[]})(z))return m.freund=L[i];return null}
 if(was==='poet'){for(i=0;i<A.length&&i<N*2;i++){c={ziel:'',k:k,person:A[i],ids:[],weiss:1};if(geht('E27',c)(z)&&geht('E6',c)(z)&&geht('E25',c)(z)&&pr('E25',c)+pr('E27',c)<=D().preis)return m.poet=A[i]}return null}
 if(was==='mann'){L=W.personen.map(function(p){return p.nr}).filter(function(nr){return A.indexOf(nr)<0&&nr!==m.freund});for(i=0;i<L.length&&i<N;i++)if(geht('E26',{k:k,person:L[i]})(z))return m.mann=L[i];return null}
 wer(z,M,'freund');A.filter(function(nr){return nr!==m.chef&&nr!==m.freund}).slice(0,N).forEach(function(nr){c={ziel:'',k:k,person:nr,ids:[]};if(geht('E7',c)(z)&&geht('E25',c)(z))B.push([pr('E25',c),nr])});B.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
 m.boss=B[0]?B[0][1]:null;m.zwei=B[1]?B[1][1]:null;return m[was]}

// ── Die Wege. Zu teuer oder zu lang: kein kleines Ziel ──
function bau(a,f,id){return function(z,M){if(M.l.a!==a)return null;var K=f(z,M),c,R;if(!K)return null;c=JSON.parse(JSON.stringify(M.c));R=KE.pruefe(z,K,c);return R.ok&&R.preis<=(D().mehr[id]||D().preis)&&R.tage<=(D().laenger[id]||D().tage)?K:null}}
var WEGE=[],WEG={};Object.keys(ARTEN).forEach(function(a){ARTEN[a].wege.forEach(function(e){var W={id:e[0],name:P+'w.'+e[0],tage:{hide:10,toll:9,loan:7}[e[0]]||(ARTEN[a].preis?6:5),kette:[],art:a,zettel:e[2]||'',bau:bau(a,e[1],e[0])};if(e[0]==='ditch')W.selten=1;WEGE.push(W);WEG[e[0]]=W})});
function taugt(z,M){var G=kl(z),n=0,g=gold(z),w='';if(!passend(z))w='reich';else{WEGE.forEach(function(W){if(W.art!==M.l.a)return;var q=M.n[W.id],K;if(W.selten){if(!q||q[0]&&q[2]<=g)n++;return}K=W.bau(z,M);if(K&&KE.pruefe(z,K,M.c).preis<=g)n++});if(n<2)w='wenig'}
 G.w[M.l.a]=Math.max(0,G.n|0)+1;G.n=G.w[M.l.a];if(w){G.no[M.k]=heute(z)+D().nein;return w}
 if(!M.l.s)M.l.s=[zieh(z,reihe('k.'+M.l.a,2)),zieh(z,reihe('v1',4)),zieh(z,reihe('v2',4))];return''}
function vorhersage(M,id){var a=M.c.markt&&M.c.markt[WEG[id].zettel],p=letzte(M.p||[]);if(!a||!a.v||!p)return null;var v=a.v;return{ohne:p[2],soll:Math.round(p[2]*v[2]/v[1]),t:v[3]}}

// ── Vortrag ──
function vortrag(z,M,L){var l=M.l,A=ARTEN[l.a],s=l.s||[P+'k.'+l.a+'.1',P+'v1.1',P+'v2.1'],par={ort:l.name,w:wort(M.c.w),b:l.b?l.b[1]:'',n:L.length},T=[],W,ip,p=letzte(M.p)||[0,0,0];
 if(A.preis&&L.some(function(e){return vorhersage(M,e.W.id)})){W=[{k:P+'jetzt',n:p[1],ehr:'w'}];L.forEach(function(e){var v=vorhersage(M,e.W.id);if(v)W.push({k:e.W.name,n:v.soll,ehr:'s'})});T.push({d:{art:'balken',titel:P+'t.preis',einheit:'gold',werte:W},satz:[s[1],par],zeig:1})}
 else{ip=0;W=L.map(function(e,i){if(e.preis>L[ip].preis)ip=i;return{k:e.W.name,n:e.preis,ehr:'w'}});T.push({d:{art:'balken',titel:P+'t.kosten',einheit:'gold',werte:[{k:P+'beutel',n:gold(z),ehr:'w'}].concat(W)},satz:[P+'v0.'+(1+(M.k%2)),{n:gold(z)}],zeig:ip+1})}
 T.push(karte(z,M.k,l.name,[],[s[2],{ort:l.name,n:Math.max(1,Math.ceil(l.tage*24))}],P+'t.ort'));
 return{titel:P+'titel.'+l.a,kurz:[s[0],par],tafeln:T,wege:L.slice(0,3).map(function(e){return wegK(z,M,e)})}}
function wegK(z,M,e){var id=e.W.id,v=vorhersage(M,id),g=[po('g.'+id,0,'wert','s')],p=[e.preis?po(RESERVE[id]?S1+'p.reserve':'p.gold',e.preis,'gold','w'):po(S1+'p.nichts',0,'gold','w')],x=[po(S1+'v.plan',0,'wert','w')];
 if(v)g.push(po('g.mit',v.soll,'gold','s'),po('g.ohne',v.ohne,'gold','s'));else if(ARTEN[M.l.a].preis)g.push(po('g.offen',0,'wert','s'));
 if(e.maenner)p.push(po(id==='look'||id==='raid'||id==='ditch'?'p.maenner':'p.nacht',e.maenner,'men','w'));else if(MISSION[id])p.push(po('p.arena',0,'wert','w'));if(e.maenner>3)x.push(po(S1+'v.arena',e.maenner,'men','w'));if(id==='hide'||id==='toll')x.push(po('v.warten',0,'wert','w'));
 return{id:id,name:e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:x}}

// ── Unterwegs ──
function ruf(z,k){var S=hol('AT3STADTRUF','stadtruf.js'),r=S&&S.antwort(z,{orte:[k]}).orte[k];return r?Math.round(r.p):0}
// Waren die Männer nicht in der Truhe, gibt es keine Briefe: Dann bleibt es bei der Bestechung
function vorTag(z,Z,L){var k=kette(z,Z.id);if(k&&L.w==='poems'&&k.g.some(function(e){return e.i===0&&e.e===1}))k.kette[1][1]=Object.assign({},k.kette[1][1],{weiss:0,frei:1})}
function merke(z,M,Z,e){var v=vorhersage(M,e.W.id);return{a:M.l.a,w:M.c.w,soll:v?v.soll:0,sohne:v?v.ohne:0,st:v?v.t:0,men:e.maenner,tage:e.tage,ruf:ruf(z,M.k)}}
// Erreicht: alle Glieder getan. Beim Preis beobachtet er noch bis D.sehen, Verstecktes und Maut werden vorher bezahlt; am vorletzten Tag ist auf jeden Fall Schluss
function kern(z,Z){var k=kette(z,Z.id),L=lauf(z,Z.id),n=(Z.n|0)+1,t=heute(z);if(!k||!L||k.i<k.kette.length)return 0;if(n>=Z.tage-1)return 1;if(L.w==='loan')return 0;if(ARTEN[L.x.a]&&ARTEN[L.x.a].preis&&n<D().sehen)return 0;
 return k.g.some(function(e){return e.st===1&&(e.g==='E10'&&e.s.q&&e.s.ein==null||e.g==='E13'&&e.s.q&&e.s.ein==null&&t-e.s.t<=7)})?0:1}
// Verkaufte Beute und das Gold aus der Truhe. Was ohne Verkauf ins Lagerhaus kommt, zählt hier nicht
function beute(z,k,t0){var s=0;if(!k)return 0;k.g.forEach(function(e){if(e.g==='E29'&&e.s)s+=e.s.gold|0});k.kette.forEach(function(e){if(e[0]!=='E6')return;var r=z.gla&&z.gla.na&&z.gla.na.raub[k.c.k+'.'+e[1].person];if(r&&r.t>=t0*TAG)s+=r.g|0});return s}
function tote(z,k){return(k&&k.c.ids||[]).filter(function(p){var m=z.gla&&z.gla.per[p];return !m||!m.g||m.g.dead}).length}
function wi(k,vor,nach,e,ehr,q){return{k:k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:q}}
function stand(z,Z,L,M){var g=KO.gebucht(z,Z.id),k=kette(z,Z.id),a=L?L.x.a:M?M.l.a:'',o=L?L.k:M?M.k:0,p=letzte(L&&L.p||M&&M.p||[])||[0,0,0],K=P+'preis',r=L||M?ruf(z,o):0,r0=L?L.x.ruf|0:r,W=[],F=[{art:'stadt',id:String(o),k:String(L?L.x.name:M?M.l.name:'?').slice(0,18)}];
 if(ARTEN[a]&&ARTEN[a].preis){F.push({art:'ware',id:L?L.ware:M.c.w,k:wort(L?L.ware:M.c.w)});W.push(wi(K,Z.vor&&typeof Z.vor[K]==='number'?Z.vor[K]:p[1],p[1],'gold','w',S1+'q.preis'))}F.push({art:'wert',id:'gold',k:S1+'gold'});
 W.push(wi(S1+'gold',0,g.ein-g.aus,'gold','b',S1+'q.gold'));if(k&&k.kette.some(function(e){return e[0]==='E29'||e[0]==='E6'}))W.push(wi(S1+'beute',0,beute(z,k,L?L.t0:0),'gold','w',P+'q.beute'));W.push(wi(S1+'ruf',r0,r,'wert','w',S1+(r===r0?'q.ruf0':'q.ruf')));
 return{faeden:F,wirkung:W}}

// ══════ Gesagt gegen gekommen ══════
// {soll, ohne, t} aus dem eigenen Lauf oder aus den Gewinnposten einer fremden Strategie
function gesagt(Z,x){if(x&&x.soll)return{soll:x.soll,ohne:x.sohne,t:x.st};var a=finde(Z.gewinn,function(p){return/\.g\.mit$/.test(p.k)&&p.e==='gold'&&p.n>0}),b=finde(Z.gewinn,function(p){return/\.g\.ohne$/.test(p.k)&&p.n>0});return a&&b?{soll:a.n,ohne:b.n,t:0}:null}
// Der stärkste Tag in die angesagte Richtung. art: '' stimmt · 'mehr' · 'weniger' · 'schein' = der Preis kam, aber zum Teil von selbst · 'gegen' = genug bewegt, doch die Stadt lief von selbst dagegen
function urteil(v,p){if(!v)return null;var s=v.soll/v.ohne-1,b=null;(p||[]).slice(1).forEach(function(e){var d=e[2]>0?e[1]/e[2]-1:0;if(!b||(s<0?d<b.d:d>b.d))b={d:d,e:e}});if(!b)return null;var u=(b.d-s)*(s<0?-1:1),T=Math.max(D().irrMin,Math.abs(s)*D().irr),w=(b.e[1]-v.soll)*(s<0?-1:1);
 return{art:u>T?(w>0?'mehr':'gegen'):u<-T?(w<0?'weniger':'schein'):'',soll:v.soll,ist:b.e[1],ohne:b.e[2],tag:b.e[0]}}

// ══════ Betroffene Städte ══════
// Nur Pläne, die einen Markt anfassen, können eine Nachbarstadt treffen. Bei den anderen fragt er nicht und behauptet nichts
var MARKT=/^E(1|3|8|9|1\d|2[0-3]|28)$/;
function beobachte(z,Z,X){var L=lauf(z,Z.id),t=heute(z),k=kette(z,Z.id),N,n=0,x;if(!L||!L.g||!k||!k.kette.some(function(e){return MARKT.test(e[0])}))return;if(!X.a){if(BU.frage(z,['kl','n',Z.id],'nachbarn',{k:L.k,max:D().nachbarn}))X.a=1;return}
 N=Object.keys(X.o||{}).sort(function(a,b){return(X.o[a][4]|0)-(X.o[b][4]|0)||a-b});for(k in N){x=X.o[N[k]];if(n>=(x[4]?2:D().nachbarn)||x[4]===t)break;if(!BU.frage(z,['kl','o',Z.id,+N[k]],'vorschau',{k:+N[k],tage:7,e:{art:'liefer',g:L.g,m:0}}))break;x[4]=t;n++}}
// o[Ort] = [Startpreis, Vorhersage in 7 Tagen, Starttag, größte Abweichung in Prozent, zuletzt gefragt]
function antwortet(z,zu,a){var X=lies(z,'z',zu[2]),L=lauf(z,zu[2]),o,g,t=heute(z),q,lo,hi,d;if(!X||!L)return;if(zu[1]==='n'){X.o={};(Array.isArray(a)?a:[]).slice(0,D().nachbarn).forEach(function(e){if(e.k!==L.k)X.o[e.k]=[0,0,0,0,0]});return}
 o=X.o&&X.o[zu[3]];g=finde(a&&a.gruppen,function(e){return e.id===L.g});if(!o||!g||!(g.jetzt>0)||!(g.ohne>0))return;if(!o[0]){o[0]=r3(g.jetzt);o[1]=r3(g.ohne);o[2]=t;return}
 q=Math.min(1,(t-o[2])/7);q=o[0]+(o[1]-o[0])*q;lo=Math.min(o[0],q);hi=Math.max(o[0],q);d=g.jetzt>hi?g.jetzt/hi-1:g.jetzt<lo?g.jetzt/lo-1:0;d=Math.round(d*100);if(Math.abs(d)>Math.abs(o[3]))o[3]=d}
function r3(x){return Math.round(x*1000)/1000}
function betroffen(X){return Object.keys(X&&X.o||{}).filter(function(k){return Math.abs(X.o[k][3])>=D().spuer*100}).map(function(k){return[+k,X.o[k][3]]}).sort(function(a,b){return Math.abs(b[1])-Math.abs(a[1])})}
function pz(n){return n?' '+(n>0?'+':'\u2212')+Math.abs(n)+'%':''}
function karte(z,k,nm,B,satz,titel,p0){var N=hol('AT3REISEN','reisen.js'),A=z.wg&&z.wg.ans,R=N&&N.netz?N.netz():null,O;function ort(k,s){var e={k:A&&A.orte?A.orte[k]&0xffffff:0,name:s.slice(0,40)};if(R&&R.pkt&&k*2+1<R.pkt.length){e.x=Math.round(R.pkt[k*2]);e.y=Math.round(R.pkt[k*2+1])}return e}
 O=[ort(k,nm+pz(p0))].concat(B.slice(0,6).map(function(b){return ort(b[0],name(z,b[0])+pz(b[1]))}));O.push({k:Math.floor(z.gla.sx/1024)+Math.floor(z.gla.sy/1024)*GW,name:S1+'ludus',x:Math.round(z.gla.sx),y:Math.round(z.gla.sy)});
 return{d:{art:'karte',titel:titel,orte:O,wege:B.slice(0,6).map(function(_,i){return[0,i+1]}).concat([[O.length-1,0]])},satz:satz,zeig:0}}
function karteB(z,k,nm,b,still){var B=b.o||[],p=B[0],T=karte(z,k,nm,B,p?[b.k||P+'ka.1',{n:B.length,ort:name(z,p[0]),p:Math.abs(p[1])}]:[b.k||P+'ka0.1',{ort:nm}],P+(p?'t.karte':'t.karte0'),b.p|0);if(still)T.rufe=[];return T}

// ══════ 2 Zwischenstände ══════
// Kleine Vorbereitungen, Heimwege und Verkäufe sind keinen Auftritt wert
var LEISE={E2:1,E4:1,E25:1,E26:1,E29:1,E32:1,E34:1,ueberfall:1};
function neues(z,Z,X){var k=kette(z,Z.id),L=lauf(z,Z.id),t=heute(z),d,E,g,u,B,eilig,s;if(!k||!L||k.r)return null;d=tote(z,k);E=k.p.filter(function(e){return e[0]>X.l});
 if(d>(X.t|0))s={w:'tot',n:d-(X.t|0)};
 else if((g=finde(E,function(e){return/^x /.test(e[2])&&e[1]!=='E2'&&e[1]!=='E29'})))s={w:E.some(function(e){return e[2]==='ersatz'})?'schief':'ohne',g:g[1]};
 eilig=!!s;if(!s&&t-X.z<D().pause)return null;      // Neues geht nicht verloren: X.l bleibt stehen, bis er davon erzählt hat
 if(!s&&k.i<k.kette.length&&(g=E.filter(function(e){return e[2]==='fertig'&&!LEISE[e[1]]}).pop()))s={w:'gut',g:g[1]};
 if(!s&&!X.i&&(u=urteil(gesagt(Z,L.x),L.p))&&(u.art==='mehr'||u.art==='weniger'&&L.x.st&&t-L.t0>L.x.st+1)){X.i=1;s={w:'irr.'+u.art}}
 if(!s&&!X.f&&(B=betroffen(X)).length){X.f=1;s={w:'fern'}}
 if(!s)return null;X.l=t;X.z=t;X.t=d;s.t=t;
 s.k=zieh(z,s.w==='gut'?[P+'z.'+s.g].concat(reihe('z.gut',4)):reihe('z.'+s.w,s.w==='tot'||s.w==='ohne'?2:3));s.p=zieh(z,reihe('zp',4));s.b=zieh(z,reihe('zg',4));B=betroffen(X);if(B.length){s.B=B.slice(0,6);s.o=zieh(z,reihe('ka',4))}return s}
function zwischen(z,Z){var X=lies(z,'z',Z.id),L=lauf(z,Z.id),k=kette(z,Z.id),s=X&&X.s,g,v,p,T=[],B,nm,still,l,W;if(!s||!L||!k)throw new Error('nichts Neues');g=KO.gebucht(z,Z.id);nm=L.x.name||'?';p=L.p||[];l=letzte(p);v=gesagt(Z,L.x);still=s.w==='tot';
 if(p.length>=3&&(v||Z.phase==='PM'&&!ARTEN[L.x.a]))T.push({d:{art:'verlauf',titel:P+'t.verlauf',einheit:'gold',reihen:[{k:S1+'mituns1',p:p.slice(-30).map(function(e){return[e[0],e[1]]}),ehr:'w'},{k:S1+'ohneuns',p:p.slice(-30).map(function(e){return[e[0],e[2]]}),ehr:'s'}]},satz:v?[s.p,{n:v.soll,m:l[1],o:l[2]}]:[P+'zp0',{m:l[1],o:l[2]}],zeig:0});
 W=[{k:S1+'bezahlt',n:g.aus,ehr:'b'},{k:S1+'kam',n:g.ein,ehr:'b'},{k:S1+'beute',n:beute(z,k,L.t0),ehr:'w'}];T.push({d:{art:'balken',titel:P+'t.gold',einheit:'gold',werte:W},satz:[s.b,{n:g.aus,m:g.ein+W[2].n}],zeig:g.ein+W[2].n>g.aus?W[2].n>g.ein?2:1:0});
 B=s.B;if(B)T.push(karteB(z,L.k,nm,{o:B,k:s.o,p:v&&l&&l[2]?Math.round((l[1]/l[2]-1)*100):0}));if(still)T.forEach(function(e){e.rufe=[]});
 return{titel:P+'t.zwischen',kurz:[s.k,{ort:nm,n:s.n|0}],tafeln:T,wege:[]}}

// ══════ 3 Schlussbericht ══════
function ernte(z,Z,L){var k=kette(z,Z.id),x={tot:tote(z,k),beute:beute(z,k,L.t0),ers:k&&k.g.some(function(e){return e.e===1})?1:0,dauer:Z.n,aus1:k?k.aus:''},u=urteil(gesagt(Z,L.x),L.p);if(u)x.u=u;return x}
function bericht(z,Z,B){var x=B.x||{},b=lies(z,'b',Z.id)||{},g=KO.gebucht(z,Z.id),ein=g.ein+(x.beute|0),T=[],u=x.u,s=b.s||[],nm=x.name||'?',W=[{k:S1+'bezahlt',n:g.aus,ehr:'b'},{k:S1+'kam',n:g.ein,ehr:'b'}],tot=x.tot|0,pr=ARTEN[x.a]&&ARTEN[x.a].preis;if(x.beute)W.push({k:S1+'beute',n:x.beute,ehr:'w'});
 // Gewinn und Verlust: dieselbe Tafel, derselbe Maßstab, der größere Balken ist der rote
 T.push({d:{art:'balken',titel:P+'t.gold',einheit:'gold',werte:W},satz:[s[1]||P+'bil.minus.1',{n:g.aus,m:ein,d:Math.abs(ein-g.aus)}],zeig:ein>g.aus?(x.beute|0)>g.ein?2:1:0});
 if(u)T.push({d:{art:'balken',titel:P+'t.gesagt',einheit:'gold',werte:[{k:S1+'ohneuns',n:u.ohne,ehr:'s'},{k:P+'gesagt',n:u.soll,ehr:'s'},{k:P+'war',n:u.ist,ehr:'w'}]},satz:[s[2]||P+'sw.recht.1',{n:u.soll,m:u.ist,o:u.ohne}],zeig:2});
 else if(x.men)T.push({d:{art:'balken',titel:P+'t.maenner',einheit:'men',werte:[{k:S1+'los',n:x.men,ehr:'w'},{k:S1+'heim',n:x.men-tot,ehr:'w'}]},satz:[s[2]||P+'m.alle.1',{n:tot,m:x.men}],zeig:1});
 else T.push({d:{art:'balken',titel:P+'t.tage',einheit:'days',werte:[{k:P+'gesagt',n:Z.tage,ehr:'s'},{k:P+'war',n:x.dauer|0,ehr:'w'}]},satz:[s[2]||P+'tg.recht.1',{n:Z.tage,m:x.dauer|0}],zeig:1});
 return{titel:P+'t.ende',kurz:[s[0]||P+'e.hin.1',{ort:nm,n:tot,w:wort(x.w)}],tafeln:T,wege:[]}}
function swL(u){return u.art==='schein'?reihe('sw.schein',3):u.art==='gegen'?reihe('sw.gegen',2):reihe('sw.'+(u.art||'recht'),4)}
// Die Sätze des Berichts, gezogen am Ende des Ziels
function saetze(z,Z,B,wie){var x=B.x,u=x.u,t=x.tot|0,g=KO.gebucht(z,Z.id),d=g.ein+(x.beute|0)-g.aus,e=t?wie==='hinfaellig'?reihe('e.hin.tot',2):reihe('e.tot',3):wie==='hinfaellig'?reihe('e.hin',4):u&&(u.art==='weniger'||u.art==='schein')?reihe('e.irr',4):x.ers?reihe('e.ers',3):reihe('e.'+x.a,2);
 return[zieh(z,e),zieh(z,d>0?reihe('bil.plus',4):d<0?reihe('bil.minus',5):reihe('bil.null',2)),zieh(z,u?swL(u):x.men?t?reihe('m.tot',2):reihe('m.alle',3):(x.dauer|0)>Z.tage?reihe('tg.spaet',2):reihe('tg.recht',3))]}

// ══════ Einhängen ══════
var S={id:'K',thema:'favour',rang:3,titel:P+'titel',findet:findet,zettel:zettel,frage:frage,lies:liesA,mehr:MEHR,taugt:taugt,wege:WEGE,kern:kern,vortrag:vortrag,merke:merke,vorTag:vorTag,stand:stand,ernte:ernte,bericht:bericht};
KE.strategie(S);
function kaufHuelle(){var F=root.AT3FREMDARENA,alt;if(!F||F._pm10||!F.befehl)return;alt=F.befehl;F._pm10=1;F.befehl=function(z,art,w){if(art==='fremdKampf'&&w&&w.kf==null&&w.hf==null&&w.s!=null){var kf=null;try{kf=GWO.kauf(z,w)}catch(e){}if(kf)w=Object.assign({},w,{kf:kf})}return alt.call(F,z,art,w)}}
function huelle(p){var alt={themen:p.themen,vortrag:p.vortrag,stand:p.stand,ende:p.ende},ba=BU.antwort,R={};Object.keys(p).forEach(function(f){R[f]=p[f]});
 BU.antwort=function(z,zu,a){if(zu&&zu[0]==='kl')antwortet(z,zu,a);else if(ba)ba(z,zu,a)};kaufHuelle();
 R.themen=function(z){var L=alt.themen(z),G,da={},id;kaufHuelle();if(!z.pm)return L;G=z.pm.kl;if(G)putze(z);
  KO.offen(z).forEach(function(Z){if(Z.phase!=='PM'||!lauf(z,Z.id))return;da[Z.id]=1;G=kl(z);var X=G.z[Z.id]||(G.z[Z.id]={l:Z.start,z:Z.start,t:0,a:0}),s;s=neues(z,Z,X);beobachte(z,Z,X);if(s){X.s=s;L.push({id:Z.thema,art:'stand',rang:2,ziel:Z.id,titel:P+'t.zwischen'})}});
  if(G)for(id in G.z)if(!da[id])delete G.z[id];return L};
 R.vortrag=function(z,t){if(t.art==='stand'){var Z=KO.ziel(z,t.ziel);if(!Z)throw new Error('Ziel fehlt: '+t.ziel);return zwischen(z,Z)}var v=alt.vortrag(z,t);return t.art==='ende'?ergaenze(z,KO.ziel(z,t.ziel),v):v};
 R.stand=function(z,Z){var s=alt.stand(z,Z);if(s.spieler&&typeof s.spieler.k!=='string')s.spieler={k:P+'dran.arena',wohin:'city:'+s.spieler.k};return s};      // E24 nennt nur die Ortsnummer
 R.ende=function(z,Z,wie){var G=kl(z),X=G.z[Z.id],L=lauf(z,Z.id),o=betroffen(X),l=L&&letzte(L.p||[]),b,B,u,k,v=L&&gesagt(Z,L.x);b={o:o.slice(0,6),p:v&&l&&l[2]?Math.round((l[1]/l[2]-1)*100):0,k:L?L.k:0};try{alt.ende(z,Z,wie)}finally{delete G.z[Z.id]}
  B=z.pm.ber&&z.pm.ber[Z.id];if(wie==='abgenommen'||!B||!L)return;b.ks=zieh(z,o.length?reihe('ka',4):reihe('ka0',3));if(Z.thema===S.thema)b.s=saetze(z,Z,B,wie);else if((u=urteil(v,B.p))&&u.art){b.u=u;b.us=zieh(z,swL(u))}
  G.b[Z.id]=b;k=Object.keys(G.b);if(k.length>4)delete G.b[k[0]]};
 return R}
// Karte und Eingeständnis für jeden Schlussbericht der Phase. Voll sind drei Tafeln: Dann weicht „alle heimgekommen“, aber nie die Tafel über Tote
function ergaenze(z,Z,v){var b=Z&&lies(z,'b',Z.id),B=Z&&z.pm.ber&&z.pm.ber[Z.id],x=B&&B.x||{},T=v&&v.tafeln,K;if(!b||!T)return v;if(b.u&&T[0]&&T[0].d.art==='verlauf')T[0].satz=[b.us,{n:b.u.soll,m:b.u.ist,o:b.u.ohne}];
 K=karteB(z,b.k,x.name||'?',{o:b.o,k:b.ks,p:b.p},x.tot>0);if(T.length<3)T.push(K);else if(!(x.tot>0))T[2]=K;if(x.tot>0)T.forEach(function(e){e.rufe=[]});return v}
var melde=KO.melde;KO.melde=function(p){if(!p||p.id!=='PM')return melde(p);KO.melde=melde;return melde(huelle(p))};

var API={AUS:AUS,ARTEN:ARTEN,MISSION:MISSION,S:S,findet:findet,urteil:urteil,gesagt:gesagt,betroffen:betroffen,passend:passend,wer:wer,_kauf:kaufHuelle};      // für Tests und Werkzeuge
if(NODE)module.exports=API;root.AT3PMKLEIN=API;
})(typeof self!=='undefined'?self:globalThis);
