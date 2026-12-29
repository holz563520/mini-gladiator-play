// WAS DIE DATEI TUT: Cassians Strategien um wichtige Leute (AT3 Schritt PM14, INTRIGENPLANER_FAHRPLAN.md): S6 „The Puppet Council“, S9 „The Gift Box“, S10 „Lost and Found“. Weltkern und Node, geladen von komitee/intrigen.js.
// S6: zwei Amtsträger schulden uns einen Gefallen, einer arbeitet für uns. chair = E26 → E7 → E34 → E25 → E25 · letters = E26 → E6 → E27 → E25 · name = E26 → E31 → E7 → E34 → E32 → E25.
// S9: ein Mächtiger verliert durch uns einen Freund und dankt uns für die Rache. night = E26 → E7 → E30 → E31 → E7 → E32 · raid = E26 → E7 → E30 → E31 → E1 → E32.
// S10: sein Freund verschwindet, wir „finden“ ihn, der Sündenbock geht. night = E26 → E33 → E31 → E7 → E32 · raid = E26 → E33 → E31 → E1 → fort → E32 (E26 auch hier: ohne Spitzel weiß Cassian nicht, wer der Freund ist).
// Zwei eigene Glieder ohne Männer: stille = Ersatz für E7 (bezahlte Leute tun, was der Trupp nicht geschafft hat; ohne ihn gäbe es nach einer schlechten Nacht keine Schachtel) · fort = der Mächtige setzt den Sündenbock vor die Tür, sein Amt bekommt ein Neuer.
// Kernwirkung: S6 = zwei lebende Amtsträger mit laufendem Gefallen und unser Mann im Amt · S9 = großer Gefallen des Mächtigen (AT3PMWORT.grosserGefallen), der Freund ist tot · S10 = großer Gefallen, der Sündenbock ist tot oder aus dem Amt.
// Freund: nur aus AT3PMWORT.freunde (mindestens 50 Vertrauen laut Deal with it), nie geraten. Im Vortrag nennt er ihn nicht, das weiß er erst durch den Spitzel. Sündenbock: Leiter eines Hauses, am liebsten einer, der uns am wenigsten mag.
// Kein Verdacht: huelleTote gibt jedem Toten und Entführten dieser Ziele den Vermerk bez [Nr, Nr, −100], stadtruf.js zählt sie dann nicht uns. Auch das Opfer in S10 mag uns danach nicht weniger (huelleFund). Einziger, der es besser weiß: der Erpresste in S6.
// Großer Gefallen: halbe Preise für E12 bis E15 über Cassian in diesem Ort (Hülle halb um preis), solange er läuft, auch für S2, S5, die kleinen Ziele und das White Book.
// Nichts zu sehen als Zahlen und Worte: Die Schachtel steht im Text, ihr Inhalt nie. Nur Erwachsene (D.alter), nie eigene Leute, nie ein Ort mit eigenem Betrieb.
// Er bereitet immer nur eine der drei vor (dran). Orte: gebiet aus strategie-3.js. Zahlen: daten/komitee-intrigen.json s4 (Vorschläge, Regel 11). Texte pm.s4.
// Kosten: Leute eines Orts einmal je Vorbereitung und nur, wenn eine Antwort des Markts eintrifft; je Spieltag wenige Vergleiche. Notausschalter ?pm=0, ?pm14=0 (keine neuen Vorträge, keine halben Preise, laufende Ziele laufen weiter).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',AUS=/[?&]pm14=0(?![0-9])/.test(Q),TAG=12000,P='pm.s4.',FREMD=-100,DAT=null;
function hol(g,f){if(root[g])return root[g];if(NODE)return root[g]=require('../../'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function json(f){if(NODE)return require('../../daten/'+f+'.json');var x=new XMLHttpRequest();x.open('GET','daten/'+f+'.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){if(DAT)return DAT;var I=json('komitee-intrigen');return DAT=Object.assign({},I.s4,{arm:I.s3.arm,alter:I.wort.alter,flagge:I.wort.flagge})}
function KO(){return root.AT3KOMITEE}
function KE(){return root.AT3PMKETTE}
function MA(){return root.AT3PMMAENNER}
function WO(){return root.AT3PMWORT}
function DW(){return hol('AT3DWI','dealwithit.js')}
function heute(z){return Math.floor(z.tick/TAG)}
function finde(L,f){L=L||[];for(var i=0;i<L.length;i++)if(f(L[i]))return L[i];return null}
function po(k,n,e,ehr){return{k:P+k,n:n,e:e,ehr:ehr}}
function wi(k,vor,nach,e,ehr,q){return{k:P+k,vor:vor,nach:nach,e:e,ehr:ehr,quelle:P+q}}
function satz(k,M,n){return P+k+'.'+(1+(M.k*7+(M.l.t0|0))%(n||2))}      // fest je Vorbereitung, damit ein Vortrag beim zweiten Öffnen gleich klingt
function name(z,k){var N=hol('AT3ORTSNAMEN','ortsnamen.js'),W=z.wg;try{return N.name(W.seed,W.ans.orte[k]&0xffffff,W.ans.orte[k]>>>24,W.ans.vk)}catch(e){return'?'}}
function kurz(s){return String(s||'?').slice(0,18)}
function nenn(p){return String(p&&p.name||'?').split(',')[0].slice(0,30)}
function eigen(z,k){return (z.heb&&z.heb.betr||[]).some(function(b){return b.k===k})}
function ruf(z,k){var S=hol('AT3STADTRUF','stadtruf.js'),r=S&&S.antwort(z,{orte:[k]}).orte[k];return r?Math.round(r.p):0}
function kette(z,id){return z.pm&&z.pm.k&&z.pm.k[id]||null}
function akten(z,k){return z.dwi&&z.dwi.o&&z.dwi.o[String(k)]||{}}
function tot(z,k,nr){return DW().istTot(z,k,nr)}
function lauf(z,Z){return z.pm&&z.pm.l&&z.pm.l[Z.id]||null}
function gefallen(z,k,nr){var g=akten(z,k).gef;g=g&&g[nr];return g&&g[1]>heute(z)&&!tot(z,k,nr)?g[0]:0}
function gefallenBis(z,k,nr){var g=akten(z,k).gef;g=g&&g[nr];return g?Math.max(0,g[1]-heute(z)):0}
function haltung(z,L){var p=akten(z,L.k).per;return p&&p[0]?p[0][1]:L.x.hal|0}
function bestand(k){return !!k&&k.i>=k.kette.length}
function leer(k,a,nr){return{k:k|0,h:'geruecht',a:a,q:'',ziel:{art:'person',id:'p'+nr},preis:0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[]}}

// ── Zwei eigene Glieder ──
function eigenes(id,o){return{id:id,system:'dwi',maenner:0,ersatz:null,
 geht:function(z,c){if(!WO().fertig(z)){WO().bereit();return'pm.wort.nein.loading'}if(eigen(z,c.k))return'pm.wort.nein.own';var p=finde((WO().welt(z,c.k,[c.person])||{}).personen,function(e){return e.nr===c.person});return !p?tot(z,c.k,c.person)?'':'pm.wort.nein.nobody':!(p.p.alter>=D().alter)?'pm.wort.nein.child':''},
 preis:function(){return D()[id]},tage:function(){return 1},
 an:function(z,c,s){var p,w;s.t=heute(z);s.ort=name(z,c.k).slice(0,40);if(!WO().fertig(z)){WO().bereit();s.w=1;return[]}if(eigen(z,c.k))return null;if(o.da(z,c)){s.ok=1;return[]}p=finde(WO().welt(z,c.k,[c.person]).personen,function(e){return e.nr===c.person});if(!p||!(p.p.alter>=D().alter))return null;s.wer=nenn(p);w=leer(c.k,'pm-'+id,c.person);o.tu(w,c.person);return[{kern:'welt',art:'dwi',d:w}]},
 antwort:function(z,c,s,a){var e=a&&a.antwort||{};if(e.ok===0)s.f=1;else s.ok=1},
 tag:function(z,c,s){if(s.w){if(!WO().fertig(z)){WO().bereit();return'laeuft'}return'gescheitert'}if(s.f)return'gescheitert';return s.ok&&o.da(z,c)&&heute(z)-s.t>=1?'fertig':heute(z)-s.t>3?'gescheitert':'laeuft'},
 zeile:function(z,c,s){return{satz:[P+id+'.'+(s.f?'schief':s.ok?'fertig':'laeuft'),{wer:s.wer||'',ort:s.ort||''}],spieler:null}},ab:function(){}}}
var STILLE=eigenes('stille',{da:function(z,c){return tot(z,c.k,c.person)},tu:function(w,nr){w.tot=[nr];w.nf=[[nr,-1]]}}),
 FORT=eigenes('fort',{da:function(z,c){return ausDemAmt(z,c.k,c.person)},tu:function(w,nr){w.nf=[[nr,-1]]}});
function ausDemAmt(z,k,nr){return tot(z,k,nr)||DW().platz(z,k,nr)==null}

// ── Kein Verdacht auf uns ──
// Wer durch einen Auftrag eines dieser drei Ziele stirbt oder verschwindet (auch Wachen in derselben Nacht), bekommt den Vermerk im selben Befehl. Das Ziel steht in der Kennung (pmko3.E7.…), auch bei der Nachtarbeit (nachtzug.js)
function huelleTote(){var X=DW(),alt;if(!X||!X.befehl||X._pm14)return;alt=X.befehl;X._pm14=1;X.befehl=function(z,art,w,LEU){var m=art==='dwi'&&w&&(w.tot&&w.tot.length||w.weg&&w.weg.length)&&/^pm(ko\d+)\./.exec(w.q),L=m&&z.pm&&z.pm.l&&z.pm.l[m[1]];
 if(L&&ALLE.some(function(S){return S.id===L.s}))w=Object.assign({},w,{bez:(w.bez||[]).concat((w.tot||[]).concat((w.weg||[]).map(function(e){return e[0]})).map(function(nr){return[nr,nr,FREMD]}))});return alt.call(X,z,art,w,LEU)}}

// ── Halbe Preise, solange der große Gefallen läuft ──
var HALB=['E12','E13','E14','E15'],NAME={E12:'mono',E13:'maut',E14:'sperre',E15:'gilde'};
function halb(){if(AUS)return;HALB.forEach(function(id){var G=KE().gliedVon(id),alt;if(!G||G._pm14)return;alt=G.preis;G._pm14=1;G.preis=function(z,c){var p=alt.call(G,z,c);return p>0&&c&&WO().grosserGefallen(z,c.k)?Math.ceil(p*D().halb):p}})}

// ── Wer in S10 verschwindet, hat uns nie gesehen: Die Handlung „Entführen“ senkt sonst seine Haltung zu uns. Nur an Kettenplätzen mit ahnungslos:1, sonst bleibt E33 wie im Menü ──
function huelleFund(){var G=KE().gliedVon('E33'),alt;if(!G||G._pm14)return;alt=G.an;G._pm14=1;G.an=function(z,c,s){var L=alt.call(G,z,c,s),p;if(!L||!c.ahnungslos)return L;p=finde(WO().welt(z,c.k,[c.opfer]).personen,function(e){return e.nr===c.opfer});L.forEach(function(a){if(p&&a.d&&a.d.per)a.d.per=a.d.per.map(function(e){return e[0]===c.opfer?[e[0],e[1],p.haltung|0]:e})});return L}}

// ── Immer nur eine der drei, abwechselnd mit den anderen Strategien ──
var ALLE=[],RANG=2;
// Das Komitee nimmt den höchsten Rang (PM9 7 oder 3, PM8 4, White Book 8). War unter den letzten beiden Vorträgen keiner von hier, gehen sie vor PM8, sonst stehen sie hinten an. Einmal je Spieltag gerechnet
var RT=-1;
function rangZeit(z){var K=z.ko,a=null,b=null;if(!K||RT===z.tick)return;RT=z.tick;function sieh(e){if(e.phase!=='PM'||e.art!=='wahl')return;if(!a||e.tag>=a.tag){b=a;a=e}else if(!b||e.tag>=b.tag)b=e}(K.archiv||[]).forEach(sieh);(K.stapel||[]).forEach(sieh);RANG=[a,b].some(function(e){return e&&ALLE.some(function(S){return S.thema===e.thema})})?2:6}
function merk(z,f){if(!z.pm||typeof z.pm!=='object')z.pm={};if(!z.pm[f]||typeof z.pm[f]!=='object')z.pm[f]={};return z.pm[f]}
function dran(z,S){var p=z.pm||{},m=p.m||{},t=heute(z),B=p.s4dran||{},N=p.s4nein||{},K=z.ko,i,X,b=null;rangZeit(z);if(AUS||!K||(z.bau?z.bau.gold:0)<D().arm||p.wt||N[S.id]&&N[S.id][0]>t)return false;
 function zu(X){return K.zu&&K.zu['PM:'+X.thema]>t||K.ziele.some(function(Z){return Z.thema===X.thema&&Z.phase==='PM'})}
 if(zu(S))return false;for(i=0;i<ALLE.length;i++){X=ALLE[i];if(m[X.id]){if(X!==S&&t-(m[X.id].l.t0|0)<D().geduld&&!zu(X))return false;continue}if(N[X.id]&&N[X.id][0]>t||zu(X))continue;if(!b||(B[X.id]|0)<(B[b.id]|0))b=X}return b===S}
function absage(z,S,grund){var N=merk(z,'s4nein'),e;if(!grund){delete N[S.id];return grund}e=N[S.id]||(N[S.id]=[0,0]);if(++e[1]>=3)N[S.id]=[heute(z)+D().pause,0];return grund}
function zuWenig(z,M){var n=0,m=0,id;if(!M.st||!(M.tb<heute(z)))return false;for(id in M.n){if(M.n[id][0])n++;else if(M.n[id][1]==='men')m++}return n+m<2}
function staedte(S,gross){return function(_,z){if(!dran(z,S))return[];var G=root.AT3PMS3&&root.AT3PMS3._.gebiet(z),p=z.pm||{},N=p.nm||{},da={},id;if(!G)return[];
 for(id in p.m||{})da[p.m[id].k]=1;for(id in p.k||{}){da[p.k[id].c.k]=1;if(p.k[id].c.zk!=null)da[p.k[id].c.zk]=1}
 // nur der beste Ort, in einem Gang: Das läuft im Tageswechsel
 var x=null,w=-1e9,i,o,v;for(i=0;i<G.L.length;i++){o=G.L[i];if(o.gr<gross)continue;v=50+5*Math.min(gross+1,o.gr)-20*o.tage;if(v<w||v===w&&o.k>x.k||N[o.k]!=null||da[o.k]||eigen(z,o.k)||WO().grosserGefallen(z,o.k))continue;w=v;x=o}
 if(!x){merk(z,'s4nein')[S.id]=[heute(z)+D().pause,0];return[]}merk(z,'s4dran')[S.id]=heute(z);return[{c:{k:x.k,w:'wheat',g:'crops'},wert:w,l:{t0:heute(z),name:name(z,x.k),tage:x.tage}}]}}

// ── Wer ist wer: aus denselben Leuten wie die Stadtansicht. Der Fund bleibt in der Mappe (M.l.p), solange er noch passt ──
function geht(z,id,c){var r=KE().gliedVon(id).geht(z,c);return !r||r==='men'||r==='away'}
function nachts(z,k,nr,id){return geht(z,id||'E7',{ziel:'',k:k,person:nr,ids:[]})}
function kaeuflich(z,k,nr,id){return !KE().gliedVon(id).geht(z,{k:k,person:nr})}
function leiter(z,k){var W=WO().welt(z,k,[]),da={},R=[];if(!W)return R;W.gebaeude.forEach(function(g){var p=g.leiter&&!da[g.leiter]?finde(W.personen,function(e){return e.id===g.leiter}):null;if(!p||p.nr===0||!(p.p.alter>=D().alter))return;da[g.leiter]=1;R.push({nr:p.nr,name:nenn(p),hal:p.haltung|0,typ:g.name})});R.chef=finde(W.personen,function(e){return e.nr===0});return R}
// Der billigste, den man kaufen kann, unter den ersten D.leiter
function helfer(z,k,L){var b=null,n=0;L.forEach(function(p){if(n>=D().leiter||!kaeuflich(z,k,p.nr,'E26'))return;n++;var g=KE().gliedVon('E26').preis(z,{k:k,person:p.nr});if(!b||g<b[0])b=[g,p]});return b&&b[1]}
function kurzB(B){return{id:B.id,typ:B.typ,name:String(B.name).slice(0,40),x:B.x,y:B.y,posten:B.posten}}      // nur, was E1 und der Ersatz „ueberfall“ lesen
// Der Mächtige (0), einer, dem er laut Spielstand vertraut (S9: den man nachts besuchen kann, S10: der sich entführen lässt), der Sündenbock samt einem Betrieb seiner Art und der Spitzel
function runde(z,M,fund){var k=M.k,p=M.l.p,F,L,B,i,j,b,g,h,f=null,V={};function gut(nr){return fund?!KE().gliedVon('E33').geht(z,{k:k,opfer:nr}):nachts(z,k,nr)}
 if(p&&p.tb===heute(z))return p.f==null?null:p;
 if(p&&p.f!=null&&gut(p.f)&&nachts(z,k,p.g)&&kaeuflich(z,k,p.h,'E26')&&WO().vertrauen(z,k,0,p.f)>=D().flagge.freund){p.tb=heute(z);return p}
 M.l.p={tb:heute(z)};L=leiter(z,k);if(!L.chef||!(L.chef.p.alter>=D().alter)||L.length<3)return null;F=WO().freunde(z,k,0);F.forEach(function(nr){V[nr]=1});
 B=MA().betriebe(z,{k:k}).filter(function(e){return e.waren.some(function(w){return w.jetzt>0})}).sort(function(a,c){return a.n-c.n});
 for(i=0;i<B.length&&!g;i++){h=L.filter(function(e){return e.typ===B[i].typ}).sort(function(a,c){return a.hal-c.hal||a.nr-c.nr});for(j=0;j<h.length&&j<3&&!g;j++)if(nachts(z,k,h[j].nr)){g=h[j];b=B[i]}}
 if(!g)return null;for(i=0,j=0;i<L.length&&j<D().leiter&&!f;i++)if(V[L[i].nr]&&L[i]!==g){j++;if(gut(L[i].nr))f=L[i]}
 h=f&&helfer(z,k,L.filter(function(e){return e!==g&&e!==f}));if(!h)return null;j=b.waren.filter(function(e){return e.jetzt>0}).sort(function(a,c){return c.jetzt*(c.preis||1)-a.jetzt*(a.preis||1)})[0];
 M.l.wer=nenn(L.chef);M.l.hal=L.chef.haltung|0;M.l.nf=F.length;return M.l.p={tb:heute(z),f:f.nr,fn:f.name,g:g.nr,gn:g.name,h:h.nr,hn:h.name,b:kurzB(b),w:j.w,wa:b.n|0}}
// S6: x = dessen Stuhl frei wird (oder der selbst für uns arbeitet), y und v = Amtsträger, die uns bald etwas schulden, m = unser Mann ohne Amt, b = einer mit Truhe und Geheimnis. Nur Leiter von D.aemter, dazu der Mächtige
function rat(z,M){var k=M.k,p=M.l.p,L,A,x,y,v,m,b=null,i;
 if(p&&p.tb===heute(z))return p.x==null?null:p;
 if(p&&p.x!=null&&nachts(z,k,p.x)&&kaeuflich(z,k,p.x,'E26')&&kaeuflich(z,k,p.m,'E26')&&kaeuflich(z,k,p.y,'E25')&&kaeuflich(z,k,p.v,'E25')&&(p.b==null||nachts(z,k,p.b,'E6'))){p.tb=heute(z);return p}
 M.l.p={tb:heute(z)};L=leiter(z,k);if(!L.chef||!(L.chef.p.alter>=D().alter))return null;A=L.filter(function(e){return D().aemter.indexOf(e.typ)>=0});if(A.length<2)return null;function preis(e){return KE().gliedVon('E25').preis(z,{k:k,person:e.nr})}
 v={nr:0,name:nenn(L.chef)};y=A.slice(0,D().amt).filter(function(e){return kaeuflich(z,k,e.nr,'E25')&&!!(e.pr=preis(e))}).sort(function(a,c){return a.pr-c.pr||a.nr-c.nr});if(!kaeuflich(z,k,0,'E25'))v=null;
 x=finde(y.slice().reverse(),function(e){return nachts(z,k,e.nr)&&kaeuflich(z,k,e.nr,'E26')});y=y.filter(function(e){return e!==x});if(!v)v=y[1];if(!x||!y[0]||!v)return null;
 for(i=0;i<y.length&&!b;i++)if(y[i]!==v&&nachts(z,k,y[i].nr,'E6')&&!KE().gliedVon('E27').geht(z,{k:k,person:y[i].nr,weiss:1}))b=y[i];
 m=helfer(z,k,L.filter(function(e){return A.indexOf(e)<0}));if(!m)return null;M.l.wer=nenn(L.chef);M.l.hal=L.chef.haltung|0;M.l.na=A.length+1;
 return M.l.p={tb:heute(z),x:x.nr,xn:x.name,xt:x.typ,y:y[0].nr,yn:y[0].name,v:v.nr,vn:v.name,m:m.nr,mn:m.name,b:b?b.nr:null,bn:b?b.name:''}}

// ── Vortrag: gemeinsame Teile ──
function tafel(d,s,p,zeig,rufe){return{d:d,satz:[s,p],zeig:zeig,rufe:rufe.map(function(r){return[r[0],P+r[1]]})}}
// Wie die Nacht selbst ausgeht, sagt die Vorschau der Nachtarbeit (nachtregeln.js, wie im Buch der Nacht): in Prozent, null = heute nicht zu sagen
function aussicht(z,k,nr,id){var T=hol('AT3NACHTZIEL','nachtziel.js'),N=hol('AT3NACHTREGELN','nachtregeln.js'),ids,h,v;try{ids=MA().trupp(z,{ziel:'',k:k,person:nr,ids:[]},id);h=T.haus(z,k,nr);if(!ids.length||!h||!h.raeume)return null;v=N.vorschau(h,ids.map(function(p){return{id:p,w:N.werte(z.gla.per[p].g)}}),id==='E6'?'gierig':'ziel');return v?Math.max(5,Math.min(95,Math.round((id==='E6'?v.truhen*100:v.ziel)/5)*5)):null}catch(e){return null}}
function nachtPosten(z,k,nr,id){var n=aussicht(z,k,nr,id);return n==null?[]:[po('g.nacht',n,'pct','s')]}
function karte(S,e,g,mission,v){var p=[po('p.gold',e.preis,'gold','w')];if(e.maenner)p.push(po('p.'+mission,e.maenner,'men','w'));return{id:e.W.id,name:e.W.name,tage:e.tage,gewinn:g,preis:p,verzicht:[po('v.plan',0,'wert','w')].concat(v||[])}}
// Was Maut, Sperre und Monopol dort heute kosten: [[Name, Preis]], aus den Zetteln des Markts, vor jedem Nachlass. Was niemand bezahlen kann (über D.zeig, etwa das Monopol einer Großstadt), zählt nicht als Vorteil
function siegel(M){return HALB.map(function(id){var a=M.c.markt[id];return a&&a.au>0&&a.au<=D().zeig?[NAME[id],a.au]:null}).filter(Boolean)}
function siegelTafel(titel,L,s,p,ehr,rufe){var b=0;L.forEach(function(e,i){if(e[1]>L[b][1])b=i});return tafel({art:'vergleich',titel:P+titel,einheit:'gold',namen:[P+'allen',P+'uns'],paare:L.map(function(e){return{k:P+'siegel.'+e[0],vor:e[1],nach:Math.ceil(e[1]*D().halb),ehr:ehr}})},s,Object.assign({n:L[b][1],m:Math.ceil(L[b][1]*D().halb)},p),b,rufe)}
// Der Ablauf in Tagen, aus denselben Gliedern, die danach laufen
function ablauf(z,M,K,titel,s,zeig,rufe,worte){return tafel({art:'balken',titel:P+titel,einheit:'days',werte:K.map(function(e,i){return{k:P+'tag.'+worte[i],n:KE().gliedVon(e[0]).tage(z,Object.assign({},M.c,{ziel:'',ids:[]},e[1])),ehr:'s'}})},s,{ort:M.l.name,wer:M.l.wer},zeig,rufe)}

// ── Bericht: gemeinsame Teile ──
function abrechnung(z,Z,L){var k=kette(z,Z.id),g=KO().gebucht(z,Z.id),t=0,n=0;(k&&k.c.ids||[]).forEach(function(p){var m=z.gla&&z.gla.per[p];if(!m||!m.g||m.g.dead)t++});(k?k.g:[]).forEach(function(e){if(e.e===1)n++});return{tot:t,ein:g.ein,aus:g.aus,ers:n,aus1:k?k.aus:''}}
function hin(Z,B){return Z.wie==='hinfaellig'||B.wie==='hinfaellig'}
function goldTafel(id,x){var d=(x.aus|0)-(x.ein|0);return tafel({art:'balken',titel:P+'bg',einheit:'gold',werte:[{k:P+'bezahlt',n:x.aus|0,ehr:'b'},{k:P+'kam',n:x.ein|0,ehr:'b'}]},P+'bgs.'+id,{n:d},0,[['greasepalm','bgr.'+id]])}
function mannTafel(x){return tafel({art:'balken',titel:P+'bm',einheit:'men',werte:[{k:P+'los',n:x.men,ehr:'w'},{k:P+'heim',n:x.men-(x.tot|0),ehr:'w'}]},P+(x.tot?'bms.tot':x.ers?'bms.ers':'bms'),{n:x.tot|0,m:x.men},1,x.tot?[]:[['keeneye','bmr']])}
function faeden(L,M,was){return[{art:'stadt',id:String(L?L.k:M?M.k:0),k:kurz(L?L.x.name:M?M.l.name:'?')},{art:'wert',id:'gefallen',k:P+'faden.'+was},{art:'wert',id:'gold',k:P+'gold'}]}
function rufZeile(z,L,k){var r=ruf(z,k),a=L?L.x.ruf|0:r;return wi('ruf',a,r,'wert','w',r===a?'q.ruf0':'q.ruf')}
function goldZeile(z,Z){var g=KO().gebucht(z,Z.id);return wi('gold',0,g.ein-g.aus,'gold','b','q.gold')}
// Kein Preis zu beobachten: Mit dem Weizen dieser Stadt hat der Plan nichts zu tun. intrigen.js verlangt vor dem Vortrag drei Beobachtungen und fragt jeden Tag zweimal den Markt; das Buch fasst aber nur zwölf Fragen für alle Strategien.
// Darum trägt fertig drei leere Tage ein, und L.pt = morgen lässt die tägliche Frage des laufenden Ziels aus. L.p leer: kein Weizenpreis in den Zwischenständen
function fertig(z,M,grund){if(!grund)while(M.p.length<3)M.p.push([heute(z),0,0]);return grund}
function taeglich(z,Z,L){L.p=[];L.pt=heute(z)+1}

// ══ S9 The Gift Box und S10 Lost and Found: derselbe Mächtige, zwei Arten von Leid ══
function E7(nr,ers){return['E7',{person:nr,nachts:1,ersatz:[ers||'stille']}]}
function flagge(id,thema,kz,fund,bau,worte){var wo=fund?'opfer':'freund',K=kz+'.',S={id:id,thema:thema,get rang(){return RANG},titel:P+K+'titel',
 zettel:function(){return[['E13',{t:D().maut[0],satz:D().maut[1]}],['E14',{}],['E12',{}]]},
 taugt:function(z,M){return fertig(z,M,absage(z,S,zuWenig(z,M)?'wege':eigen(z,M.k)?'eigen':!siegel(M).length?'handel':!runde(z,M,fund)?'leute':''))},
 wege:['night','raid'].map(function(w){return{id:w,name:P+K+'w.'+w,tage:fund?D().tage.lost:D().tage.gift,kette:bau({},w),bau:function(z,M){var p=runde(z,M,fund);return p?bau(p,w):null}}}),
 vortrag:function(z,M,L){var p=runde(z,M,fund)||M.l.p,l=M.l,T=[],F=D().flagge,W={ort:l.name,wer:l.wer},A=siegel(M);
  T.push(siegelTafel(K+'t1',A,satz(K+'s1',M),W,'s',[['greasepalm',K+'r1'],['synergus',K+'r2']]));
  T.push(fund?tafel({art:'vergleich',titel:P+K+'t2',paare:[{k:P+'mag',vor:l.hal,nach:Math.min(100,l.hal+F.haltung),ehr:'s'},{k:P+'schuldet',vor:0,nach:F.dank,ehr:'s'}]},satz(K+'s2',M),Object.assign({n:l.nf},W),1,[['bliss',K+'r3']])
   :tafel({art:'vergleich',titel:P+K+'t2',paare:[{k:P+'traut',vor:l.tr||60,nach:Math.max(0,(l.tr||60)+F.trauen),ehr:'s'},{k:P+'schuldet',vor:0,nach:F.dank,ehr:'s'}]},satz(K+'s2',M),Object.assign({n:l.nf},W),0,[['bliss',K+'r3']]));
  T.push(ablauf(z,M,bau(p,'night'),K+'t3',satz(K+'s3',M),fund?1:2,[['keeneye',K+'r4']],worte));
  return{titel:P+K+'titel',kurz:[satz(K+'kurz',M,3),W],tafeln:T,wege:L.map(function(e){var w=e.W.id;return karte(S,e,[po('g.gefallen',F.dankTage,'days','s'),po('g.halb',Math.round(D().halb*100),'pct','w'),po(K+'g.'+w,0,'wert','s')].concat(!fund||w==='night'?nachtPosten(z,M.k,fund?p.g:p.f,'E7'):[]),K+w,[po(K+'v.'+w,0,'wert','w')])})}},
 merke:function(z,M,Z,e){var p=M.l.p,x={wer:M.l.wer,f:p.f,fn:p.fn,g:p.g,gn:p.gn,hal:M.l.hal,tr:WO().vertrauen(z,M.k,0,p.f),nf:M.l.nf,pr:siegel(M),ruf:ruf(z,M.k),men:e.maenner};return x},
 taeglich:taeglich,
 kern:function(z,Z){var k=kette(z,Z.id),L=lauf(z,Z),G;if(!L||!bestand(k))return 0;G=WO().grosserGefallen(z,L.k);return G&&gefallen(z,L.k,0)>=D().flagge.gross&&(fund?ausDemAmt(z,L.k,L.x.g):tot(z,L.k,L.x.f))?1:0},
 stand:function(z,Z,L,M){var k=L?L.k:M?M.k:0,g=gefallen(z,k,0),b=akten(z,k).bez||{},v=L?L.x.tr:60,n=v,q;for(q in b)if(/>0$/.test(q)&&L&&b[q]>=0&&q!=='0>0')n=Math.min(n,b[q]);
  return{faeden:faeden(L,M,kz),wirkung:[wi('schuldet',0,g,'wert','w',g?'q.dank':'q.nochnicht'),fund?wi('mag',L?L.x.hal|0:0,L?haltung(z,L):0,'wert','w','q.mag'):wi('traut',v,n,'wert','w','q.traut'),goldZeile(z,Z),rufZeile(z,L,k)]}},
 ernte:function(z,Z,L){return Object.assign(abrechnung(z,Z,L),{gef:gefallen(z,L.k,0),bis:gefallenBis(z,L.k,0),ruf1:ruf(z,L.k)})},
 bericht:function(z,Z,B){var x=B.x||{},T=[],W={ort:x.name||'?',wer:x.wer||'?',freund:x.fn||'?',bock:x.gn||'?'},gut=x.gef>=D().flagge.gross;
  if(gut&&(x.pr||[]).length)T.push(siegelTafel(K+'b1',x.pr,P+K+'bs1',Object.assign({t:x.bis|0},W),'w',[['synergus',K+'r5']]));else T.push(tafel({art:'balken',titel:P+K+'b0',werte:[{k:P+'schuldet',n:x.gef|0,ehr:'w'}]},P+K+'bs0',W,0,[]));
  T.push(goldTafel(kz,x));if(x.men)T.push(mannTafel(x));return{titel:P+K+'titel',kurz:[P+K+'e.'+(hin(Z,B)?'hin':Z.weg+(x.ers?'.ers':'')),W],tafeln:T,wege:[]}}};
 S.findet=staedte(S,D().gross[id]);return S}
function kettenBock(p,wo){var o={person:0,suende:p.g};o[wo]=p.f;return o}
function raub(p){return['E1',{betrieb:p.b,w:p.w,ersatz:['ueberfall']}]}
// warten 2: Der Mächtige schweigt einen Tag über der Schachtel, so lange, bis Cassian davon erzählt hat (Zwischenstände kommen höchstens alle zwei Tage)
function kGift(p,w){return[['E26',{person:p.h}],E7(p.f),['E30',{person:0,freund:p.f,warten:2}],['E31',kettenBock(p,'freund')],w==='night'?E7(p.g):raub(p),['E32',kettenBock(p,'freund')]]}
function kLost(p,w){return[['E26',{person:p.h}],['E33',{opfer:p.f,ahnungslos:1}],['E31',kettenBock(p,'opfer')]].concat(w==='night'?[E7(p.g)]:[raub(p),['fort',{person:p.g}]],[['E32',kettenBock(p,'opfer')]])}

// ══ S6 The Puppet Council ══
function kRat(p,w){var m=['E26',{person:p.m}],s=['E34',{person:p.x,mann:p.m,ersatz:[]}];return w==='chair'?[m,E7(p.x),s,['E25',{person:p.y}],['E25',{person:p.v}]]:w==='letters'?[['E26',{person:p.x}],['E6',{person:p.b,nachts:1,ersatz:['E25']}],['E27',{person:p.b,weiss:1,frei:1}],['E25',{person:p.v}]]:
 [m,['E31',{person:0,suende:p.x}],E7(p.x),s,['E32',{person:0,suende:p.x}],['E25',{person:p.y}]]}
// Lebende Amtsträger mit laufendem Gefallen, und ob unser Mann im Amt sitzt
function sitzt(z,k,nr){var h=tot(z,k,nr)?DW().inhaber(z,k,nr):null;return h?h[0]:nr}      // stirbt einer, zählt sein Nachfolger
function schulden(z,L){return L.x.am.filter(function(nr){return gefallen(z,L.k,sitzt(z,L.k,nr))>0}).length}
function unserImAmt(z,L){var O=akten(z,L.k),h,p=O.pat||{};function u(nr){return !!(p[nr]&&p[nr][1]>heute(z))&&!tot(z,L.k,nr)}if(L.w==='letters')return u(L.x.x)?1:0;h=DW().inhaber(z,L.k,L.x.x);return h&&h[0]===L.x.m&&u(L.x.m)?1:0}
var S6={id:'S6',thema:'council',get rang(){return RANG},titel:P+'c.titel',zettel:function(){return[]},
 mehr:{frag:function(c,A){return A.ri?[]:[{n:'ri',art:'rinfo',d:{k:c.k,cut:1e-9}}]},akt:function(){return{}}},      // eine Frage, damit erst mit der Antwort gerechnet wird und nicht im Tageswechsel
 taugt:function(z,M){return fertig(z,M,absage(z,S6,zuWenig(z,M)?'wege':eigen(z,M.k)?'eigen':!rat(z,M)?'leute':''))},
 wege:['chair','letters','name'].map(function(w){return{id:w,name:P+'c.w.'+w,tage:D().tage.council,kette:kRat({},w),bau:function(z,M){var p=rat(z,M);return p&&(w!=='letters'||p.b!=null)?kRat(p,w):null}}}),
 vortrag:function(z,M,L){var p=rat(z,M)||M.l.p,l=M.l,W={ort:l.name,wer:l.wer},T=[],F=D().flagge,g=KE().gliedVon('E25'),q=[[l.wer,0],[p.yn,p.y],[p.xn,p.x]].map(function(e){return{k:e[0],n:g.geht(z,{k:M.k,person:e[1]})?0:g.preis(z,{k:M.k,person:e[1]}),ehr:'w'}}).filter(function(e){return e.n>0}),b=0;q.forEach(function(e,i){if(e.n>q[b].n)b=i});
  T.push(tafel({art:'vergleich',titel:P+'c.t1',paare:[{k:P+'c.schulden',vor:0,nach:2,ehr:'s'},{k:P+'c.unser',vor:0,nach:1,ehr:'s'}]},satz('c.s1',M),Object.assign({n:l.na},W),0,[['synergus','c.r1'],['bliss','c.r2']]));
  if(q.length)T.push(tafel({art:'balken',titel:P+'c.t2',einheit:'gold',werte:q},satz('c.s2',M),Object.assign({n:q[b].n,am:q[b].k},W),b,[['greasepalm','c.r3']]));
  T.push(ablauf(z,M,kRat(p,'chair'),'c.t3',satz('c.s3',M),1,[['keeneye','c.r4']],['ohr','stuhl','platz','gabe','gabe2']));
  return{titel:P+'c.titel',kurz:[satz('c.kurz',M,3),W],tafeln:T,wege:L.map(function(e){var w=e.W.id,g=[po('c.g.zwei',2,'wert','s'),po('c.g.'+w,0,'wert','s')];if(w==='name')g.push(po('g.halb',Math.round(D().halb*100),'pct','w'));return karte(S6,e,g.concat(nachtPosten(z,M.k,w==='letters'?p.b:p.x,w==='letters'?'E6':'E7')),'c.'+w,[po('c.v.'+w,0,'wert','w')])})}},
 merke:function(z,M,Z,e){var p=M.l.p,w=e.W.id;return{wer:M.l.wer,x:p.x,xn:p.xn,m:p.m,mn:w==='letters'?p.xn:p.mn,am:w==='chair'?[p.y,p.v]:w==='letters'?[p.b,p.v]:[0,p.y],ruf:ruf(z,M.k),men:e.maenner}},
 taeglich:taeglich,
 // Weg über die Truhe: Wurde stattdessen bestochen (E25), gibt es keine Briefe zum Vorlesen, dann bleibt es dabei. Hat der Besitzer die Nacht nicht überlebt, bekommt sein Nachfolger das Geld, das für den Ersatz schon bezahlt ist
 vorTag:function(z,Z,L){var k=kette(z,Z.id),b;if(!k||L.w!=='letters'||k.i>2||k.kette[2][0]!=='E27')return;b=k.kette[2][1].person;if(k.g.some(function(e){return e.i===1&&e.e===1}))k.kette[2][1]=Object.assign({},k.kette[2][1],{weiss:0});else if(tot(z,L.k,b)&&!k.g.some(function(e){return e.i===2}))k.kette[2]=['E25',{person:b}]},
 kern:function(z,Z){var k=kette(z,Z.id),L=lauf(z,Z);return L&&bestand(k)&&schulden(z,L)>=2&&unserImAmt(z,L)?1:0},
 stand:function(z,Z,L,M){return{faeden:faeden(L,M,'c'),wirkung:[wi('c.schulden',0,L?schulden(z,L):0,'wert','w','q.rat'),wi('c.unser',0,L?unserImAmt(z,L):0,'wert','w','q.stuhl'),goldZeile(z,Z),rufZeile(z,L,L?L.k:M?M.k:0)]}},
 ernte:function(z,Z,L){return Object.assign(abrechnung(z,Z,L),{sch:schulden(z,L),un:unserImAmt(z,L)})},
 bericht:function(z,Z,B){var x=B.x||{},W={ort:x.name||'?',wer:x.wer||'?',mann:x.mn||'?',alt:x.xn||'?'},T=[tafel({art:'vergleich',titel:P+'c.b1',paare:[{k:P+'c.schulden',vor:0,nach:x.sch|0,ehr:'w'},{k:P+'c.unser',vor:0,nach:x.un|0,ehr:'w'}]},P+(x.sch>=2&&x.un?'c.bs1':'c.bs0'),Object.assign({n:x.sch|0},W),0,[['bliss','c.r5']]),goldTafel('c',x)];
  if(x.men)T.push(mannTafel(x));return{titel:P+'c.titel',kurz:[P+'c.e.'+(hin(Z,B)?'hin':Z.weg+(x.ers?'.ers':'')),W],tafeln:T,wege:[]}}};

// Reihum fragen: Das Buch fasst zwölf offene Fragen, und intrigen.js bedient die Strategien jeden Tag in der Reihenfolge ihrer Anmeldung. Die letzten kamen darum nie dran (60 Tage gemessen: kein einziger Vortrag von hier, wenige aus PM9).
// Jetzt beginnt jeden Tag eine andere, wie in der Notiz zu PM9 vorgeschlagen. Den Tag sagt der tägliche Aufruf schritt. Wer vortragen darf, entscheidet weiter der Rang
function huelleReihe(){var K=KE(),alt=K.strategien,sch=K.schritt,t=0;if(K._pm14)return;K._pm14=1;K.schritt=function(z){t=heute(z);return sch.call(K,z)};K.strategien=function(){var L=alt.call(K),n=L.length?t%L.length:0;return L.slice(n).concat(L.slice(0,n))}}

var S9,S10;
if(KE()&&WO()&&MA()){S6.findet=staedte(S6,D().gross.S6);S9=flagge('S9','giftbox','g',0,kGift,['ohr','besuch','box','karte','rache','blumen']);S10=flagge('S10','lost','l',1,kLost,['ohr','fund','karte','rache','blumen']);
 KE().glied(STILLE);KE().glied(FORT);ALLE=[S9,S6,S10];ALLE.forEach(function(S){KE().strategie(S)});halb();huelleFund();huelleTote();huelleReihe()}
var API={AUS:AUS,S6:S6,S9:S9,S10:S10,_:{D:D,runde:runde,rat:rat,leiter:leiter,ausDemAmt:ausDemAmt,siegel:siegel,STILLE:STILLE,FORT:FORT}};
if(NODE)module.exports=API;root.AT3PMS4=API;
})(typeof self!=='undefined'?self:globalThis);
