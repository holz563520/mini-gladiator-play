// WAS DIE DATEI TUT: Tiertraining im Beastrium (Schritt BT2, TIERTRAINING_FAHRPLAN.md; self.AT3TIERTRAINING). Freigabe je Tier, Paare des Tages, Buchen, Lernen, Erholen. Nur Rechnung im Weltkern,
// über gladiatoren.js, Spielstand z.gla.bt (optional, entsteht mit der ersten Freigabe). Gekämpft wird mit tieruebung.js (BT1) in einem eigenen Kampfkern (Worker im Weltkern), nie im Hauptkern.
//
// Tageslauf (Ticks des Spieltags, 12000 = 24 Stunden): 0 Heilen (+15 je Nacht, bis 100) · 3000 (6 Uhr) Paare: fest aus Welt-Seed und Tag, gleiche Sorte, das leichtere wiegt mindestens 40 % des
// schwereren, beide ab 90 % · 4000 bis 10000 (8 bis 20 Uhr) ein Kampf nach dem anderen, jeder in seinem Zeitfenster: HOLEN Ticks hinführen, KAMPF Ticks kämpfen, am Ende wird genau einmal gebucht.
// Sieger rest × 0,93, Verlierer und Unentschieden rest × 0,96 (Regel des Hundes aus 1.0, writeBack); Rinder halb so viel (0,965 und 0,98), weil sie sich kaum verletzen und fast jeden Tag kämpfen. rest = offener Teil der Lücke zur Anlage in Tausendsteln, 1000 = ungelernt.
//
// Schnittstelle (fest, siehe Fahrplan):
//  stufe({stufe, rest}) → Stufe mit Gelerntem = 6 − (6 − stufe) × rest / 1000 · stufeVon(z, id) dasselbe für ein eigenes Tier (null = gibt es nicht)
//  Befehle btFrei {q, id, an 0|1}, btFreiSorte {q, sorte, an 0|1}; Quittung in der Meldung: meld {n, q, ok, grund: '' | gone | soon | off, zahl}
//  daten(z) = Frage kern.tiertraining() und Meldung at3:tiertraining (Tageswechsel, Paare, Befehl, jeder Wechsel von st; auch kern.zustand.tiertraining):
//   {tag, tiere:[{id, name, sorte, an, hp, bereitIn, stufe, gelernt, kb, grund}], paare:[{nr, a, b, namen, sorte, von, ab, bis, st, erg, aus, auftrag}], letzter:{tag, paare}|null, meld}
//   bereitIn = Tage bis zum nächsten möglichen Kampf (0 = heute) · gelernt = Prozent der Lücke · kb = [Siege, Niederlagen, Unentschieden]
//   grund: '' bereit · off nicht freigegeben · rest erholt sich · nomate heute kein Partner · harness vor dem Karren oder im Stall · pit heute in der Fighting Pit oder dort verwundet ·
//          away mit der Meute unterwegs (nur Zwingerhunde) · queue heute kein Platz mehr im Plan (höchstens PLATZ Paare, wer am längsten wartet, geht vor) · soon diese Sorte kann nicht üben (nur mit ?bt7=0: Katzen, Hähne)
//   von, ab, bis = absolute Ticks: Holen, Kampfbeginn, Ende · st: 0 wartet, 1 wird geholt, 2 kämpft, 3 fertig · erg = Ergebnis aus tieruebung.js, erst ab st 3 · aus = ausgefallen (grund, 'gone', 'error')
//   auftrag = Wunsch für tieruebung.js, ab st 1 (BT4, BT6: derselbe Kampf zum Ansehen) · letzter = Paare des letzten abgeschlossenen Trainingstags, für den Tagesbericht
// BT7: Hähne aus dem Hahnenhof (z.gla.hu, hahn/hahnhof.js trainiert und lerne) lernen je Aktion mit ihrer Rechnung aus 1.0 statt mit SIEG und SONST; das Gelernte steht im Hahn selbst, hier nur Freigabe, Gesundheit und Bilanz.
//  Ihre stufe ist 6 × Anteil der geschlossenen Lücke; nach dem Buchen steht im Paar n = [Stufe a, Stufe b]. Echte Wunden (unter 90 %) gehen vor: grund pit.
// Fighting Pit (tierkampf.js): gelerntVon(z, Tiereintrag) = Stufe mit Gelerntem, ruht(z, id) = erholt sich oder ist gerade in der Sandgrube, wartet(z) = im Training ist etwas im Gang, Kämpfe erst nach Türschluss rechnen.
// Tiere: Wildfang (z.gla.wf.tiere) und Zwingerhunde (z.dwi.zw). Ein Tier auf Reise zwischen eigenen Parks behält sein Gelerntes, verkauft oder tot ist es vergessen.
// TK8 (Tierturniere, tierstall.js): turnier(z, id, {sieg, hp, lern, wasser}) bucht einen Turnierkampf wie einen Übungskampf, nur ohne Untergrenze 50. Wer im Turnierplan ruht, reist oder kämpft, übt nicht
//  (grund rest oder away); unterwegs heilt er langsamer. Notausschalter ?tk8=0, ?tk=0.
// Speichern: Paare samt Auftrag stehen im Stand. Fehlende Ergebnisse werden nach dem Laden mit demselben Auftrag neu gerechnet, also gleich. Verhindert nie das Laden.
// Fehlt am Ende eines Kampfs noch sein Ergebnis (sehr langsames Gerät), wartet die Weltuhr darauf (vorab, wie bei marktreise.js), damit gleiche Welt immer Gleiches rechnet; nach WARTE ms fällt er aus.
// Kosten: ohne Freigabe nichts; sonst alle 20 Ticks ein Blick auf höchstens 18 Tiere, 40 Hähne und 9 Paare. Nichts wächst mit der Welt. Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?bt=0, ?bt2=0 (auch ?bt1=0, ohne Übungskampf kein Training): nichts läuft, der Stand bleibt liegen. ?bt7=0: ohne Katzen und Hähne, die Fighting Pit kämpft wie vorher. ?bt8=0: Gewicht 60 % und volles Lernen der Rinder wie bis 23.12.2026.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]bt[12]?=0(?![0-9])/.test(Q),OHNE7=/[?&]bt7=0(?![0-9])/.test(Q),OHNE8=/[?&]bt8=0(?![0-9])/.test(Q),STAND=1,TAG=12000,TAKT=20;
var MORGEN=3000,AUF=4000,ZU=10000,HOLEN=240,KAMPF=400,HEIL=15,BEREIT=90,UNTEN=50,GEWICHT=OHNE8?.6:.4,SIEG=.93,SONST=.96,LERNT=OHNE8?{}:{rind:[.965,.98]},MAX=128,PLATZ=Math.floor((ZU-AUF)/(HOLEN+KAMPF)),WARTE=30000,PAUSE=300;
var SORTE={hund:'hund',baer:'baer',stier:'rind',katze:'katze'},KANN=OHNE7?{hund:1,baer:1,rind:1}:{hund:1,baer:1,rind:1,katze:1,hahn:1},AUSF=['gone','off','harness','pit','away','rest','soon','error'];
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TI(){return mod('AT3TIERE','tiere.js')}
function HOF(){return mod('AT3HAHNHOF','hahn/hahnhof.js')}
function ALB(){return mod('AT3TIERALBUM','tieralbum.js')}
var DAT={};
function json(f){if(DAT[f])return DAT[f];if(NODE)return DAT[f]=require('./daten/'+f);var x=new XMLHttpRequest();x.open('GET','daten/'+f+Q,false);x.send();return DAT[f]=JSON.parse(x.responseText)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&!!s&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

// ── Die eigenen Tiere ──
// Gewicht genau wie create() in hund.js, baer.js, stier.js und katze.js (dort würfelt mulberry: erst alle Werte, dann Fell, Farbe, Größe, Fülle), ohne die großen Zeichner zu laden. zahl = Werte je Tierart, g = Größenschritt
var BAU={hund:{zahl:7,g:.004},baer:{zahl:8,g:.005},rind:{zahl:12,g:.005},katze:{zahl:8,g:.005}},KG={},KGN=0,HR=null;
function rasse(srt,r){if(srt!=='hund')return json('tiertraining.json')[srt][r]||null;
 if(!HR){HR={};json('hunderassen.json').rassen.forEach(function(b){HR[b.id]=[b.kg,b.kraft]})}return HR[r]||null}
function kilo(srt,r,seed){var k=srt+':'+r+':'+seed,B=rasse(srt,r),W=BAU[srt];if(eigen(KG,k))return KG[k];if(!B||!B[0])return 0;
 function wurf(n){var a=(seed+Math.imul(n,0x6D2B79F5))|0,t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 function bern(ab,mittel,n){var p=Math.max(.01,Math.min(.98,(mittel-1)/99)),h=0;for(var i=1;i<=n;i++)if(wurf(ab+i)<p)h++;return Math.round(1+99*h/n)}
 var kraft=bern(0,B[1],64),ab=W.zahl*128+2,groesse=bern(ab,50,12),fuelle=wurf(ab+13),f=Math.max(.88,Math.min(1.12,1+(groesse-50)*W.g));
 if(++KGN>256){KG={};KGN=1}return KG[k]=Math.round(B[0]*Math.pow(f,2.6)*(.94+.12*fuelle)*(1+(kraft-B[1])*.003))}
// Der Zwinger merkt sich nur den Auftrags-Seed; der Hund selbst kommt aus dem zweiten Wurf danach (kampfkern.js erzeuge mit rngOf, wie tieralbum.js hund)
function hundSeed(seed){var s=Math.imul((seed>>>0)^0x9e3779b9,0x85ebca6b)>>>0||1,r=0;for(var i=0;i<10;i++){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;r=s/4294967296}return Math.floor(r*4294967295)>>>0||1}
function zwinger(z){return z.dwi&&Array.isArray(z.dwi.zw)?z.dwi.zw:[]}
function fang(z){var w=z.gla&&z.gla.wf;return w&&Array.isArray(w.tiere)?w.tiere:[]}
function hofVon(z){var h=!OHNE7&&z.gla&&z.gla.hu;return h&&!h.roh&&Array.isArray(h.r)?h.r:[]}
// Alle Tiere mit dem, was der Übungskampf braucht: {id, name, srt (hund baer rind katze hahn), klasse, sorte, rasse, seed, stufe, t oder e = Eintrag, h = Hahn aus hahnhof.js trainiert}
function tiere(z){var L=[],A=TI().D().arten;
 fang(z).forEach(function(t){var s=A[t.wa],q=s&&s.quelle||{},srt=SORTE[t.art];if(!s||!srt)return;var o={id:t.id,name:t.name,srt:srt,klasse:srt,sorte:s.id,rasse:q.rasse||q.sorte||'',seed:t.seed>>>0||1,stufe:t.stufe|0,t:t};
  if(srt==='hund'){if(q.rasse)o.klasse='wolf';else{o.rasse=t.rasse||q.rassen&&q.rassen[(t.seed>>>0)%q.rassen.length]||'mastiff';o.sorte=o.rasse}}L.push(o)});
 zwinger(z).forEach(function(e){var h=ALB()&&ALB().hund(e[2],e[3]);if(h)L.push({id:e[0],name:e[1],srt:'hund',klasse:'hund',sorte:h.rasse,rasse:h.rasse,seed:hundSeed(e[2]),stufe:e[3]|0,e:e})});
 if(hofVon(z).length&&HOF()&&HOF().trainiert)HOF().trainiert(z).forEach(function(h){L.push({id:h.id,name:h.name,srt:'hahn',klasse:'hahn',sorte:h.rasse||'hahn',rasse:h.rasse,seed:h.seed,stufe:0,h:h})});return L}
function finde(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function gewicht(o){return o.h?o.h.kg:KANN[o.srt]?kilo(o.srt,o.rasse,o.seed):0}
// Lebt noch irgendwo beim Spieler (auch auf Reise zwischen eigenen Parks)
function lebt(z){var D={},F=z.prk&&z.prk.fr;function P(x){(x.t||[]).forEach(function(t){D['$'+t.id]=1});(x.h||[]).forEach(function(e){D['$'+e[0]]=1})}
 P({t:fang(z),h:zwinger(z)});hofVon(z).forEach(function(e){D['$'+e.id]=1});if(F){(F.zug||[]).forEach(P);for(var i in F.bei||{})P(F.bei[i])}return D}

// ── Stand ──
function neu(z){var d=tagVon(z);return{format:STAND,n:0,tag:d,pt:z.tick-d*TAG>=MORGEN?d:d-1,t:{},p:[],l:null}}
function buch(z){var a=z&&z.gla,S=a&&a.bt;return S&&!S.roh?S:null}
function leer(){return{an:0,hp:100,rest:1000,tag:-1,kb:[0,0,0]}}
function ist(S,id){return S&&eigen(S.t,id)?S.t[id]:leer()}
function stufe(t){var s=Math.max(0,Math.min(6,+t.stufe||0)),r=t.rest==null?1000:+t.rest;return 6-(6-s)*r/1000}
function stufeVon(z,id){var o=finde(tiere(z),id);return o?stufe({stufe:o.stufe,rest:AUS?1000:offenVon(buch(z),o)}):null}
function offenVon(S,o){return o.h?o.h.rest:ist(S,o.id).rest}
// ── Für die Fighting Pit (tierkampf.js) ── t = Eintrag aus dem Wildfang; ohne Training genau seine alte Stufe
function gelerntVon(z,t){var S=AUS||OHNE7?null:buch(z),s=t.stufe|0;return S&&eigen(S.t,t.id)?stufe({stufe:s,rest:S.t[t.id].rest}):Math.max(0,Math.min(6,s))}
function ruht(z,id){var S=AUS||OHNE7?null:buch(z);if(!S)return false;if(ist(S,id).hp<BEREIT)return true;return S.p.some(function(p){return offen(p)&&(p.a===id||p.b===id)&&z.tick>=p.von})}
function wartet(z){var S=AUS||OHNE7?null:buch(z);if(!S)return false;for(var id in S.t)if(S.t[id].an||S.t[id].hp<BEREIT)return true;return false}
// TK8: Turnierplan, nur gefragt, wenn es einen gibt
function TST(z){return z.tks||z.tkt||root.AT3EINSATZ?mod('AT3TIERSTALL','tierstall.js'):null}
function imPlan(z,o){var S=TST(z),id=(o.h?'t:hahn:':o.e?'h:':'t:')+o.id;if(!S||!S.fort(z,id))return '';var p=S.plan(z,id)[0];return p&&p.tag===tagVon(z)&&p.was==='rest'?'rest':'away'}
// Was hält ein Tier heute vom Training ab, außer Gesundheit und Partner?
// HR3: Rennstall (rennstall.js): wer heute im Rad läuft, unterwegs ist oder im Laufplan ruht, übt nicht. Nur gefragt, wenn es einen Rennstall, ein Rennturnier oder Einsätze gibt
function imRad(z,o){if(o.srt!=='hund'||o.h||!z.hr&&!z.hrt&&!root.AT3EINSATZ)return '';var S=mod('AT3RENNSTALL','rennstall.js');return S&&S.grund?S.grund(z,(o.e?'h:':'t:')+o.id):''}
function sperre(z,o,e){var d=tagVon(z),x;if(!KANN[o.srt])return 'soon';if(x=imPlan(z,o))return x;if(x=imRad(z,o))return x;if(!e.an)return 'off';
 if(o.srt==='rind'){x=z.ost&&z.ost.t&&z.ost.t[o.id];if(o.t.joch>0||x&&(x.k>0||x.o===1))return 'harness'}
 if(o.h)return o.h.gesund<BEREIT?'pit':'';
 if(e.pit===d||o.t&&(o.t.wund|0)>d)return 'pit';
 if(o.e&&z.gla.hz&&z.gla.hz.zug&&z.gla.hz.zug.length)return 'away';return ''}
function offen(p){return !p.e&&!p.x}
function paarVon(S,id){for(var i=0;i<S.p.length;i++)if(S.p[i].a===id||S.p[i].b===id)return S.p[i];return null}

// ── Paare: so viele wie möglich, jeden Tag anders ──
function passt(a,b){var x=Math.min(a.kg,b.kg),y=Math.max(a.kg,b.kg);return x>0&&x>=GEWICHT*y}
function greifen(L){var R=[],w=L.slice(),i;while(w.length>1){var a=w.shift();for(i=0;i<w.length;i++)if(passt(a,w[i])){R.push([a,w.splice(i,1)[0]]);break}}return R}
function paaren(L,seed){var V=L.slice().sort(function(a,b){return a.kg-b.kg||(a.id<b.id?-1:1)}),beste=[],i;
 for(i=0;i+1<V.length;i++)if(passt(V[i],V[i+1])){beste.push([V[i],V[i+1]]);i++}      // Nachbarn im Gewicht: mehr Paare gibt es nicht
 for(var k=1;k<=24;k++){var W=V.map(function(o){return[mix(seed^mix(hash(o.id)^Math.imul(k,0x9e3779b1))),o]}).sort(function(a,b){return a[0]-b[0]||(a[1].id<b[1].id?-1:1)}).map(function(x){return x[1]}),R=greifen(W);if(R.length>=beste.length)return R}
 return beste}
function seite(S,o){var w={key:o.id,klasse:o.klasse,sorte:o.sorte,seed:o.seed,stufe:stufe({stufe:o.stufe,rest:offenVon(S,o)}),hp:ist(S,o.id).hp};if(o.h){w.hp=Math.min(w.hp,o.h.gesund);w.hahn=o.h.form()}return w}
function morgens(z,S,d){var L=tiere(z),basis=mix(weltSeed(z)^mix(Math.imul(d+1,0x85ebca6b)^0x4254)),G={},P=[];S.pt=d;if(z.tick-d*TAG>=AUF)return;      // Morgen verpasst (z. B. vorher abgeschaltet): heute frei
 L.forEach(function(o){var e=ist(S,o.id);if(sperre(z,o,e)||e.hp<BEREIT||e.tag>=d)return;o.kg=gewicht(o);e.o=d;(G[o.srt]||(G[o.srt]=[])).push(o)});
 Object.keys(G).sort().forEach(function(s){paaren(G[s],mix(basis^hash(s))).forEach(function(x){P.push([mix(basis^hash(x[0].id+'|'+x[1].id)),s,x[0],x[1]])})});
 // BT7: mehr Paare, als Placida an einem Tag schafft (viele Hähne): wer am längsten nicht dran war, geht vor
 if(!OHNE7&&P.length>PLATZ){var alt=function(x){return Math.min(ist(S,x[2].id).tag,ist(S,x[3].id).tag)};P.sort(function(a,b){return alt(a)-alt(b)||a[0]-b[0]||(a[2].id<b[2].id?-1:1)});P.splice(PLATZ).forEach(function(x){ist(S,x[2].id).v=ist(S,x[3].id).v=d})}
 P.sort(function(a,b){return a[0]-b[0]||(a[2].id<b[2].id?-1:1)});if(!P.length)return;
 var fach=(ZU-AUF)/P.length,luft=fach-HOLEN-KAMPF;      // ein Fach je Paar, darin zufällig früher oder später
 S.p=P.map(function(x,i){var a=x[2],b=x[3],von=d*TAG+Math.floor((AUF+i*fach+Math.max(0,luft)*(mix(x[0]^0x51ed)%1000)/1000)/TAKT)*TAKT;delete ist(S,a.id).o;delete ist(S,b.id).o;
  return{nr:i,s:x[1],a:a.id,b:b.id,na:[a.name,b.name],von:von,bis:von+HOLEN+KAMPF,w:{seed:mix(x[0]^0x6b616d70)||1,sorte:x[1],a:seite(S,a),b:seite(S,b)},st:0,e:null,x:''}})}

// ── Rechner: ein eigener Kampfkern, nur solange Kämpfe offen sind. Ergebnisse nach dem ganzen Auftrag abgelegt, gleicher Auftrag = gleiches Ergebnis ──
var ERG={},ERGN=0,LISTE=[],KERN=null,LAUF=null,EIGEN=null,WECK=null;
function fertig(k,r){if(++ERGN>64){ERG={};ERGN=1}ERG[k]=r;if(WECK){var f=WECK;WECK=null;f()}}
function okErg(r){return !!r&&(r.sieger===0||r.sieger===1||r.sieger===-1)&&!!r.a&&!!r.b&&ganz(r.a.hp,0,100)&&ganz(r.b.hp,0,100)}
function bestellen(w){var k=JSON.stringify(w);if(eigen(ERG,k)||LAUF&&LAUF.k===k||LISTE.some(function(x){return x.k===k}))return;
 if(EIGEN){var r=null;try{r=EIGEN(kopie(w))}catch(e){}fertig(k,okErg(r)?r:{fehler:1});return}
 if(typeof root.Worker!=='function'){fertig(k,{fehler:1});return}LISTE.push({k:k,mal:0});weiter()}
function schluss(){if(KERN){try{KERN.terminate()}catch(e){}KERN=null}}
function weiter(){if(LAUF)return;var x=LISTE.shift();if(!x){schluss();return}LAUF=x;
 function aus(r,m){if(LAUF!==x)return;clearTimeout(x.uhr);LAUF=null;if(okErg(r))fertig(x.k,r);
  else{if(root.console)root.console.warn('Beast training:',m);schluss();if(++x.mal<2)LISTE.unshift(x);else fertig(x.k,{fehler:1})}
  root.setTimeout(weiter,PAUSE)}
 x.uhr=root.setTimeout(function(){aus(null,'timeout')},WARTE);
 try{if(!KERN)KERN=new root.Worker('kampfkern.js'+Q);KERN.onerror=function(e){aus(null,e&&e.message||'fight core failed')};
  KERN.onmessage=function(e){var d=e.data;if(d&&d.nr===x.k)aus(d.ergebnis,d.fehler)};KERN.postMessage({art:'tieruebung',nr:x.k,wunsch:JSON.parse(x.k)})}catch(e){aus(null,String(e&&e.message||e))}}
function ergebnis(p){var k=JSON.stringify(p.w);return eigen(ERG,k)?ERG[k]:null}
// Vor jedem Tick (weltkern.js): false = die Weltuhr wartet, bis das fällige Ergebnis da ist
function vorab(z,weck){var S=buch(z);if(AUS||!S||!S.p.length)return true;for(var i=0;i<S.p.length;i++){var p=S.p[i];if(!offen(p)||z.tick+1<p.bis)continue;
  bestellen(p.w);if(!ergebnis(p)){WECK=weck;return false}}return true}

// ── Buchen: genau einmal, am Ende der Zeit ──
// Was nach einem Kampf von der Lücke zur Anlage offen bleibt; auch für den Tagesbericht (tierbericht.js)
function offenNach(srt,sieg){return(LERNT[srt]||[SIEG,SONST])[sieg?0:1]}
function buchen(z,S,p,r){var A=S.t[p.a],B=S.t[p.b],d=Math.floor(p.von/TAG);if(!offen(p)||!A||!B||A.tag>=d||B.tag>=d){p.x=p.x||'gone';return}
 [[A,r.a.hp,0],[B,r.b.hp,1]].forEach(function(x){var e=x[0],s=r.sieger===-1?2:r.sieger===x[2]?0:1;e.hp=Math.max(UNTEN,Math.min(e.hp,x[1]));e.kb[s]++;e.tag=d;
  if(p.s==='hahn')(p.n||(p.n=[0,0]))[x[2]]=stufe({stufe:0,rest:HOF().lerne(z,x[2]?p.b:p.a,(x[2]?r.b:r.a).lern)});else e.rest=Math.round(e.rest*offenNach(p.s,s===0)*1000)/1000});
 p.e=kopie(r)}
// TK8: ein Turnierkampf, gleiche Regeln wie oben. hp null = die Wunden führt der Hahnenhof; wasser = so viel darf ein Tier zwischen zwei Runden zugelegt haben
function turnier(z,id,r){var a=z.gla,o=finde(tiere(z),id),S=buch(z),e,s=r.sieg===1?0:r.sieg===0?1:2;if(AUS||!o||a.bt&&a.bt.roh)return 0;if(!S)S=a.bt=neu(z);
 if(!eigen(S.t,id)){if(Object.keys(S.t).length>=MAX)return 0;S.t[id]=leer()}e=S.t[id];if(r.hp!=null)e.hp=Math.max(0,Math.min(e.hp+(r.wasser|0),r.hp));e.kb[s]++;e.tag=tagVon(z);
 if(o.h){if(r.lern)HOF().lerne(z,id,r.lern)}else e.rest=Math.round(e.rest*offenNach(o.srt,s===0)*1000)/1000;S.n++;a.zaehler=(a.zaehler|0)+1;return 1}
// BO17: Harl's Horn (faden.horn), eigene Hunde sind jeden Morgen ausgeruht
function horn(z){return !!(z.bq&&z.bq.faden&&z.bq.faden.horn)&&!/[?&]bo(17)?=0(?![0-9])/.test(root.location&&root.location.search||'')}
function nacht(z,S,d){var D=lebt(z);S.p.forEach(function(p){if(offen(p))p.x='error';p.st=3});if(S.p.length)S.l={tag:S.tag,p:S.p};S.p=[];
 var H={},n=Math.max(0,d-S.tag),W=TST(z);S.tag=d;if(n&&horn(z))tiere(z).forEach(function(o){if(o.srt==='hund')H[o.id]=1});for(var id in S.t){var e=S.t[id];e.hp=Math.min(100,e.hp+(W&&W.heilt(z,id,d-1)<HEIL?W.heilt(z,id,d-1)*n:H[id]?100:HEIL*n));if(e.pit!=null&&e.pit<d)delete e.pit;delete e.o;delete e.v;
  if(!D['$'+id]||!e.an&&e.hp===100&&e.rest===1000&&!(e.kb[0]+e.kb[1]+e.kb[2]))delete S.t[id]}}
// Kämpft eins der Tiere gerade in der Fighting Pit? Jede Kampfnummer zählt einmal, für den Tag, an dem ihre Tür zuging
function grube(z,S,d){var g=z.pbt&&z.pbt.kg;if(!g||!g.v)return;for(var a in g.v){var k=g.v[a];if(!k||!k.tk||!k.ti)continue;var nr=a+':'+k.nr;
  String(k.ti).split(',').forEach(function(id){var e=eigen(S.t,id)?S.t[id]:null;if(e&&e.pk!==nr){e.pk=nr;e.pit=d}})}}
function schritt(z){var a=z.gla,S=buch(z);if(AUS||!S||z.tick%TAKT)return;var d=tagVon(z),vor=S.n;
 if(d>S.tag){nacht(z,S,d);S.n++;if(!S.l&&!Object.keys(S.t).length){delete a.bt;return}}
 grube(z,S,d);if(S.pt<d&&z.tick-d*TAG>=MORGEN){morgens(z,S,d);S.n++}
 if(S.p.length){var L=null;S.p.forEach(function(p){if(!offen(p))return;var st=z.tick<p.von?0:z.tick<p.von+HOLEN?1:z.tick<p.bis?2:3;
   if(st!==p.st||st===3){if(!L)L=tiere(z);var A=finde(L,p.a),B=finde(L,p.b);
    if(!A||!B)p.x='gone';else if(p.st===0&&st>0)p.x=sperre(z,A,ist(S,p.a))||sperre(z,B,ist(S,p.b));      // ab dem Holen zählt nur noch, ob beide da sind
    if(p.x){p.st=3;S.n++;return}
    if(st===3){bestellen(p.w);var r=ergebnis(p);if(!r){if(p.st!==2){p.st=2;S.n++}return}if(r.fehler)p.x='error';else buchen(z,S,p,r)}
    p.st=st;S.n++;return}
   bestellen(p.w)})}
 if(S.n!==vor)a.zaehler=(a.zaehler|0)+1}

// ── Befehle ──
var ARTEN={btFrei:function(w){return !!w&&txt(w.q,40)&&txt(w.id,40)&&(w.an===0||w.an===1)},
 btFreiSorte:function(w){return !!w&&txt(w.q,40)&&['hund','baer','rind','katze','hahn'].indexOf(w.sorte)>=0&&(w.an===0||w.an===1)}};
function befehl(z,art,w){var a=z.gla;if(!a||!a.platz)return;var grund='',zahl=0,L;
 if(AUS||a.bt&&a.bt.roh)grund='off';else{L=tiere(z).filter(function(o){return art==='btFrei'?o.id===w.id:o.srt===w.sorte});
  if(art==='btFreiSorte'&&!KANN[w.sorte]||L.length&&!KANN[L[0].srt])grund='soon';else if(!L.length)grund='gone';
  else L.forEach(function(o){var S=buch(z);if(ist(S,o.id).an===w.an)return;if(!S)S=a.bt=neu(z);if(!eigen(S.t,o.id)){if(Object.keys(S.t).length>=MAX)return;S.t[o.id]=leer()}S.t[o.id].an=w.an;zahl++;S.n++})}
 a.btM={n:(a.btM?a.btM.n:0)+1,q:w.q,ok:grund?0:1,grund:grund,zahl:zahl};if(zahl)a.zaehler=(a.zaehler|0)+1}

// ── Auskunft ──
function zeigen(p){var o={nr:p.nr,a:p.a,b:p.b,namen:p.na,sorte:p.s,von:p.von,ab:p.von+HOLEN,bis:p.bis,st:p.st,erg:p.e,aus:p.x};if(p.n)o.n=p.n;if(p.st>=1&&(!p.x||p.e))o.auftrag=p.w;return o}
function daten(z){var a=z&&z.gla,S=buch(z);if(AUS||!a||!a.platz)return null;var d=tagVon(z),durch=!!S&&S.pt>=d;
 return kopie({tag:d,tiere:tiere(z).map(function(o){var e=ist(S,o.id),hp=o.h?Math.min(e.hp,o.h.gesund):e.hp,rest=offenVon(S,o),p=S&&paarVon(S,o.id),da=!!p&&offen(p),g=da?'':sperre(z,o,e),n=Math.max(0,Math.ceil((BEREIT-e.hp)/(o.srt==='hund'&&horn(z)?100:HEIL)));
   if(!g&&!da)g=e.hp<BEREIT?'rest':durch&&e.v===d?'queue':durch&&e.o===d?'nomate':'';
   return{id:o.id,name:o.name,sorte:o.srt,an:e.an,hp:hp,bereitIn:da?0:Math.max(durch?1:0,n),stufe:Math.round(stufe({stufe:o.stufe,rest:rest})*100)/100,gelernt:Math.round((1000-rest)/10),kb:e.kb,grund:g}}),
  paare:S?S.p.map(zeigen):[],letzter:S&&S.l?{tag:S.l.tag,paare:S.l.p.map(zeigen)}:null,meld:a.btM||null})}
// Kennung der Meldung: jede Änderung, jeder neue Tag, jede Quittung; '' = nichts zu melden
function kennung(z){var a=z&&z.gla,S=buch(z);return !a||!S&&!a.btM?'':(S?S.n:-1)+':'+(a.btM?a.btM.n:0)+':'+tagVon(z)+':'+z.version}

// ── Spielstand ──
function stand(S){if(S.roh)return kopie(S.roh);var t={};for(var id in S.t){var e=S.t[id],o=t[id]={an:e.an,hp:e.hp,rest:e.rest,tag:e.tag,kb:e.kb};['pit','pk','o','v'].forEach(function(k){if(e[k]!=null)o[k]=e[k]})}return kopie({format:STAND,n:S.n,tag:S.tag,pt:S.pt,t:t,p:S.p,l:S.l})}      // feste Reihenfolge, damit der Fingerabdruck nach dem Laden gleich ist
function abdruck(S,f){f(hash(JSON.stringify(stand(S))))}
function istTier(t){return !!t&&txt(t.key,40)&&txt(t.klasse,12)&&txt(t.sorte,40)&&ganz(t.seed,1,4294967295)&&typeof t.stufe==='number'&&t.stufe>=0&&t.stufe<=6&&ganz(t.hp,UNTEN,100)&&(t.klasse!=='hahn'||!!t.hahn&&typeof t.hahn==='object')}
function istPaar(p){return !!p&&ganz(p.nr,0,MAX)&&eigen(KANN,p.s)&&txt(p.a,40)&&txt(p.b,40)&&p.a!==p.b&&Array.isArray(p.na)&&p.na.length===2&&p.na.every(function(n){return typeof n==='string'&&n.length<=80})&&ganz(p.von,0,2147483647)&&
 ganz(p.bis,p.von,2147483647)&&ganz(p.st,0,3)&&(p.x===''||AUSF.indexOf(p.x)>=0)&&(p.e===null||okErg(p.e))&&!!p.w&&ganz(p.w.seed,1,4294967295)&&p.w.sorte===p.s&&istTier(p.w.a)&&istTier(p.w.b)&&(p.s==='hahn')===(p.w.a.klasse==='hahn')&&(p.s==='hahn')===(p.w.b.klasse==='hahn')&&(p.n==null||Array.isArray(p.n)&&p.n.length===2&&p.n.every(function(v){return v>=0&&v<=6}))}
// Verhindert nie das Laden: Kaputtes fällt einzeln weg, ein Stand aus einer neueren Fassung bleibt unangetastet liegen
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;if(d.format!==STAND||AUS)return{roh:kopie(d)};
 var S={format:STAND,n:ganz(d.n,0,1e12)?d.n:0,tag:ganz(d.tag,0,1e9)?d.tag:0,pt:ganz(d.pt,-1,1e9)?d.pt:-1,t:{},p:[],l:null},id,k=0;
 for(id in d.t||{}){var e=d.t[id];if(!txt(id,40)||!e||k>=MAX||!Array.isArray(e.kb)||e.kb.length!==3||!e.kb.every(function(v){return ganz(v,0,1e9)})||!(typeof e.rest==='number'&&e.rest>=0&&e.rest<=1000)||!ganz(e.hp,0,100))continue;
  var o=S.t[id]={an:e.an===1?1:0,hp:e.hp,rest:e.rest,tag:ganz(e.tag,-1,1e9)?e.tag:-1,kb:e.kb.slice()};if(ganz(e.pit,0,1e9))o.pit=e.pit;if(txt(e.pk,24))o.pk=e.pk;if(ganz(e.o,0,1e9))o.o=e.o;if(ganz(e.v,0,1e9))o.v=e.v;k++}
 if(Array.isArray(d.p))S.p=kopie(d.p.filter(istPaar).slice(0,MAX));if(d.l&&ganz(d.l.tag,0,1e9)&&Array.isArray(d.l.p))S.l={tag:d.l.tag,p:kopie(d.l.p.filter(istPaar).slice(0,MAX))};return S}

var BT={AUS:AUS,ARTEN:ARTEN,stufe:stufe,stufeVon:stufeVon,gelerntVon:gelerntVon,ruht:ruht,wartet:wartet,offenNach:offenNach,befehl:befehl,schritt:schritt,vorab:vorab,daten:daten,kennung:kennung,stand:stand,ausStand:ausStand,abdruck:abdruck,
 ZEIT:{MORGEN:MORGEN,AUF:AUF,ZU:ZU,HOLEN:HOLEN,KAMPF:KAMPF},rechner:function(f){EIGEN=f||null;ERG={};ERGN=0},_tiere:function(z){return tiere(z).filter(function(o){return !o.h})},_kilo:kilo,_paaren:paaren,_alle:tiere,turnier:turnier,lebt:lebt,horn:horn,KANN:KANN};
if(NODE)module.exports=BT;else root.AT3TIERTRAINING=BT;
})(typeof self!=='undefined'?self:this);
