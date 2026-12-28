// WAS DIE DATEI TUT: Der Umsetzer des Talentscouts (AT3 Schritt TS6, TALENTSCOUT_FAHRPLAN.md, Schnittstelle Teil 4): führt Fabians Vorschläge aus, merkt sich, was von ihm stammt, lässt alles Gesperrte in Ruhe, wartet, nimmt zurück, führt Ketten mit Halt. self.AT3SCOUTTUN.
// Nur Weltkern, nichts zu sehen, kein Zufall. Schreibt nur z.ts (Felder b, warte, kette, q, u, erg, log, ja) und setzt Einstellungen ausschließlich über die vorhandenen Befehle (glaKlasse, waffeArt, glaTraining, glaSorte, rangLieb, glaKauf).
//  liste(z, wahl) → [Zeile], ändert nichts. wahl: nichts = alle Vorschläge aus AT3SCOUT.blick · {ids:[…]} = nur diese Männer · [{id, art, nach}] = genau diese Zeilen.
//   Zeile = {id, art:'klasse'|'waffe'|'training'|'zeichen'|'kauf', von, nach, geht:1|0, grund, bis, umkehrbar, wartet:1?}. geht 1 = läuft sofort. geht 0 und wartet 1 = kommt später von selbst (bis = Tag), sonst entfällt sie.
//   grund: locked (Schloss des Spielers) · goal (Ziel oder Einsatz von Quintus) · bed · away · later (Kampf heute, Morgenheilung) · same · gone · class (Waffe passt nicht zur Klasse) · bad · full · failed. nach: Klasse, Waffenart, [Bereiche], Zeichen ('' = keins), Kauf {i, tag}.
//  start(z, {q, zeilen, ziel}) → dieselbe Liste nach dem Ausführen · zurueck(z, q) → [{id, art, ok, grund}] · faellig(z) → {q, nr, pid, art, wahl, spender, schritt} | null · gehoert(z, id, was) → 'fabian' | 'spieler' | null (was: waffe, klasse, training, zeichen, lieb).
// Schlösser, die sich nie ändern: gesperrte Stücke (wk.fest), leere Plätze (wk.leer), Waffenart (wk.gm.a), Trainingsbefehl (tb), Zeichen (so) und Lieblinge (wk.gm.l), soweit sie nicht von Fabian sind.
//  Waffe: zu bei gesperrter Waffe, leerem Platz oder Waffenart des Spielers. Klasse: zu bei jedem gesperrten Stück (der Klassenwechsel im Spiel löst sonst dessen Schloss), leerem Platz oder Waffenart des Spielers.
//  Dazu eine Wache um jeden Befehl: Der Stand aller Schlösser des Manns wird davor und danach verglichen; weicht er ab, wird er zurückgeschrieben und die Zeile gilt als locked.
// Eigenes: z.ts.b[pid] = {waffe, klasse, tb, so, lieb} (so liest es auch talentscout.js). Nur das ändert oder nimmt Fabian zurück. Jeder Befehl des Spielers an derselben Stelle (kern.js ruft nach) macht sie zu seiner, auch mit gleichem Wert.
// Warten: Mann eines Ziels oder Einsatzes (AT3KOMITEE.gebunden, AT3EINSATZ.liste: Männer und Ersatzmann bis zur Heimkehr) höchstens ZIEL_TAGE, im Bett, unterwegs oder vor dem Kampf höchstens WARTE_TAGE, dann verfällt die Zeile mit einem Eintrag in log. Geprüft einmal je Spieltag.
// Reihenfolge: Klasse, Waffe, Training, Zeichen, Kauf. Scheitert eine Zeile, laufen die anderen weiter. Undo: nur die letzte Liste, nur Umkehrbares, nur was noch Fabian gehört und unverändert ist, höchstens UNDO Ticks lang; setzt Klasse,
//  Waffenart, Trainingsbefehl und Zeichen Zeichen für Zeichen auf den Stand davor und streicht die wartenden Zeilen derselben Liste. Abgelegte Ausrüstung verteilt Numerius neu.
// Kette (tsKette {q, pid, schritte:[{art, nach | wahl, spender, tage}]}), höchstens eine: klasse, waffe, training (tage = so lange üben), gear, warte, veteran (bis das Stuhlrisiko am kleinsten ist), stuhl, operation, nachnaehen,
//  annaehen, tausch. Eingriffe führt der Hauptkern aus (AT3EINGRIFF.mache), je nr genau einmal; die Kette liest das Ergebnis aus dem Befehl glaEingriff. Zwei Männer: nur mit tsSchnitt {q, pid, spender, wahl} für genau diesen Schritt.
//  Halt (kette.halt): brain (Stuhl ging schief) · crooked (schiefe Naht) · worse (Wert schlechter, Glied ab; nach dem Stuhl erst, wenn der Wert wieder geprüft ist: nie eine heimliche Zahl) · max (vier Sitzungen) · locked · failed.
//  Angehalten wird nichts mehr fällig, bis tsKetteAb {q} oder eine neue tsKette kommt. Für die Laufzeit ist der Mann Liebling (rangLieb), danach nicht mehr, außer der Spieler hat ihn inzwischen selbst dazu gemacht.
// Befehle: tsTun {q, zeilen, ziel} · tsZurueck {q der Liste} · tsKette · tsKetteAb {q der Kette} · tsSchnitt {q, pid, spender, wahl[, art]} (ohne passende Kette mit art: Einwilligung für einen einzelnen Eingriff, gilt bis zum nächsten Tag). Jedes q gilt einmal.
// Spielstand: b, warte (höchstens 20: {q, id, art, nach, ab, g}), kette, q (höchstens 32), u (Stand vor der letzten Liste), erg (letzte Liste kurz: [id, art, 'ok' | grund, bis]), log (höchstens 12: [tag, id, art, was]), ja. Kaputtes beginnt still neu.
// Kosten: nur bei einem Befehl, einmal je Spieltag die Wartenden (höchstens 20 Männer), alle 100 Ticks ein Blick auf die Kette (ein Mann). Nichts je Bild, nichts wächst mit der Welt. Kerne: Weltkern und Node.
// Notausschalter ?ts=0, ?ts6=0: alles ruht, Ketten auch; beim Laden verlieren Fabians Trainingsbefehle und Lieblinge ihre Wirkung (ruhe), der Rest von z.ts bleibt gespeichert.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,SUCH=root.location&&root.location.search||'',AUS=/[?&]ts6?=0(?![0-9])/.test(SUCH);
var V=1,TAG=12000,M31=2147483647,MAXQ=32,MAXW=20,MAXZ=40,MAXS=12,MAXLOG=12;
var WARTE_TAGE=10,ZIEL_TAGE=30,UNDO=2400,STUHL_MAX=4,JA_TAGE=1;      // Vorschläge (Regel 11)
var ORD={klasse:0,waffe:1,training:2,zeichen:3,kauf:4},SCHNITT={stuhl:1,operation:1,nachnaehen:1,annaehen:2,tausch:2},STILL={gear:1,warte:1,veteran:1},BAD={fail:'brain',crooked:'crooked',worse:'worse',ab:'worse'};
var SPAETER={away:'away',fight:'later',medicus:'later',blocked:'later'},FERN={bow:1,crossbow:1,javelin:1,throwaxe:1},WAS={waffe:'waffe',klasse:'klasse',training:'tb',tb:'tb',zeichen:'so',so:'so',lieb:'lieb'};

var LIB={};
function lib(name,datei){if(root[name])return root[name];if(NODE){if(!(name in LIB))try{LIB[name]=require('./'+datei)}catch(e){LIB[name]=null}return LIB[name]}
 if(!(name in LIB)&&typeof root.importScripts==='function'){LIB[name]=1;try{root.importScripts(datei+SUCH)}catch(e){}}return root[name]||null}
function GLA(){return lib('AT3GLAD','gladiatoren.js')} function WAF(){return lib('AT3WAFFEN','waffen.js')} function KH(){return lib('AT3KH','krankenhaus.js')} function KO(){return lib('AT3KOMITEE','komitee.js')}
function ASS(){return lib('AT3ASSESS','assessment.js')} function SC(){return lib('AT3SCOUT','talentscout.js')}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function J(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function S(x){return JSON.stringify(x==null?null:x)}
function versuch(f,sonst){try{return f()}catch(e){return sonst}}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function wort(v,n){return typeof v==='string'&&v.length>0&&v.length<=(n||24)}
function leerO(o){for(var k in o)return false;return true}

// ── Feld, Person, Eigenes ──
function feld(z,mach){var T=z&&z.ts;if(T&&typeof T==='object'&&T.gr&&T.tr)return T;if(!mach||!z||!z.gla)return null;return z.ts={v:V,t:-1,tr:{},gr:{}}}
function per(z,id){var p=z.gla&&z.gla.per&&z.gla.per[id];return p&&p.g&&!p.g.dead?p:null}
function order(p){var b=p&&p.tb&&(Array.isArray(p.tb)?p.tb:p.tb.b);return Array.isArray(b)?b:[]}
function gm(z){return z.wk&&z.wk.gm||null}
function arten(z,id){var E=gm(z);return E&&E.a&&E.a[id]||null}
function eig(T,id){return T&&T.b&&T.b[id]||null}
function merk(T,id,k,v){var B=T.b||(T.b={}),b=B[id]||{},n={};if(v==null||v===''||v===0)delete b[k];else b[k]=v;['waffe','klasse','tb','so','lieb'].forEach(function(x){if(b[x]!=null)n[x]=b[x]});      // feste Reihenfolge: derselbe Stand ist dieselbe Zeichenfolge
 if(leerO(n))delete B[id];else B[id]=n;if(leerO(B))delete T.b}
function hand(g){var e=g.enemyGear||{};return e.secondary&&!FERN[e.secondary.def]?e.secondary:e.weapon&&e.weapon.def!=='net'?e.weapon:null}
// Wem gehört die Einstellung: 'fabian' nur, wenn sie genau so dasteht, wie er sie gesetzt hat
function wem(z,T,id,k){var p=per(z,id),b=eig(T,id)||{},A,s,n=0,E;if(!p)return null;
 if(k==='waffe'){A=arten(z,id);if(!A)return null;for(s in A){n++;if(A[s]!==b.waffe)return'spieler'}return n?'fabian':null}
 if(k==='klasse')return b.klasse&&b.klasse===p.g.role?'fabian':null;
 if(k==='tb'){s=order(p);return s.length?(b.tb&&S(s)===S(b.tb)?'fabian':'spieler'):null}
 if(k==='so')return p.so?(p.so===b.so?'fabian':'spieler'):null;
 if(k==='lieb'){E=gm(z);return E&&E.l&&E.l[id]?(b.lieb?'fabian':'spieler'):null}
 return null}
function gehoert(z,id,was){var T=feld(z);if(AUS||!z||!z.gla||!WAS[was])return null;return wem(z,T,+id,WAS[was])}
// Was nicht mehr so dasteht, gehört ihm nicht mehr
function pflege(z,T){var B=T.b,id;if(!B)return;for(id in B){if(!per(z,id)){delete B[id];continue}['waffe','klasse','tb','so','lieb'].forEach(function(k){if(B[id]&&B[id][k]!=null&&wem(z,T,+id,k)!=='fabian'&&!(k==='tb'&&lage(z,id)[0]==='goal'))merk(T,id,k,null)})}}      // Quintus übt mit seinen Männern und gibt den alten Befehl danach zurück (MA6): so lange bleibt der gemerkte stehen
function logge(T,z,id,art,was){var L=T.log||(T.log=[]);L.push([tagVon(z),id,art,was]);if(L.length>MAXLOG)L.splice(0,L.length-MAXLOG)}
function qNeu(T,q){var Q=T.q||(T.q=[]);if(!wort(q)||Q.indexOf(q)>=0)return false;Q.push(q);if(Q.length>MAXQ)Q.splice(0,Q.length-MAXQ);return true}

// ── Lage: Quintus zuerst, dann Bett, Reise, Kampf ──
function lage(z,id){var p=per(z,id),d=tagVon(z),E=z.ma?lib('AT3EINSATZ','einsatz.js'):root.AT3EINSATZ,O=KO(),K=KH(),G=GLA(),L,i,b,n,zi,Z,T;id=+id;if(!p)return[null,null];      // einsatz.js (MA6) nur, wenn es Pläne gibt
 L=E&&E.liste?versuch(function(){return E.liste(z)},null):null;
 if(Array.isArray(L))for(i=0;i<L.length;i++)if(L[i]&&(Array.isArray(L[i].ids)&&L[i].ids.indexOf(id)>=0||Array.isArray(L[i].ersatz)&&L[i].ersatz.indexOf(id)>=0)){b=ganz(L[i].heim,0,M31)?L[i].heim:null;if(b==null)(L[i].teile||[]).forEach(function(t){if(t&&ganz(t.bis,0,M31)&&(b==null||t.bis>b))b=t.bis});return['goal',b]}      // auch der Ersatzmann
 zi=O&&z.ko?versuch(function(){return O.gebunden(z,id)},null):null;
 if(zi!=null){Z=versuch(function(){return z.ko.ziele.filter(function(x){return x.id===zi})[0]},null);return['goal',Z&&Z.start>=0&&Z.tage>0?Z.start+Z.tage+(Z.pause|0):null]}
 n=K?versuch(function(){return K.bettruhe(z,id)},0):0;
 if(p.ruht||n>0||K&&versuch(function(){return K.imBett(z,id)>=0},false))return['bed',n>0?d+n:null];
 if(G&&G.unterwegs&&versuch(function(){return G.unterwegs(z,id)},false))return['away',null];
 T=z.gla.ar&&z.gla.ar.termin;if(T&&Array.isArray(T.ids)&&T.ids.indexOf(id)>=0&&T.tag===d)return['later',d+1];
 return[null,null]}

// ── Schlösser ──
function zu(z,T,id,art){var wk=z.wk||{},W=WAF(),k,s,F=0,FW=0;if(art==='kauf')return 0;
 if(art==='training')return wem(z,T,id,'tb')==='spieler'?1:0;if(art==='zeichen')return wem(z,T,id,'so')==='spieler'?1:0;if(art==='lieb')return wem(z,T,id,'lieb')==='spieler'?1:0;
 for(k in wk.fest||{})if(+wk.fest[k]===+id){F=1;s=W&&versuch(function(){return W.stueck(z,k)},null);if(!s||s.kind==='weapon')FW=1}
 if(wk.leer&&wk.leer[id]&&!leerO(wk.leer[id]))return 1;
 if(wem(z,T,id,'waffe')==='spieler')return 1;
 return art==='klasse'?F:FW}
// Alles, was am Mann dem Spieler gehört, als Abschrift
function wache(z,T,id){var wk=z.wk||{},p=per(z,id),E=gm(z),F=[],k;for(k in wk.fest||{})if(+wk.fest[k]===+id)F.push(k);F.sort();
 return{F:F,leer:J(wk.leer&&wk.leer[id]||null),a:wem(z,T,id,'waffe')==='spieler'?J(arten(z,id)):null,tb:wem(z,T,id,'tb')==='spieler'?J(p.tb):null,so:wem(z,T,id,'so')==='spieler'?p.so:null,l:wem(z,T,id,'lieb')==='spieler'?1:0}}
function heile(z,id,w){var wk=z.wk,p=per(z,id),E=gm(z);if(!wk||!p)return;w.F.forEach(function(k){wk.fest[k]=+id});
 if(w.leer){(wk.leer||(wk.leer={}))[id]=w.leer}if(w.a&&E){E.a[id]=w.a}if(w.tb)p.tb=w.tb;if(w.so)p.so=w.so;if(w.l&&E)E.l[id]=1;wk.neu=1}

// ── Eine Zeile prüfen (liest nur) ──
function istJetzt(z,id,art){var p=per(z,id),h;if(art==='klasse')return p.g.role||'Soldat';if(art==='waffe'){h=hand(p.g);return h?h.def:null}if(art==='training')return order(p).slice();if(art==='zeichen')return p.so||'';return null}
function gutWaffe(pid,def){var G=GLA(),W=WAF();return typeof def==='string'&&def!=='net'&&!!W&&G.ARTEN.waffeArt({pid:pid,def:def,an:1})&&!!W.platzVon({kind:'weapon',def:def})}
function gutZeile(r){var G=GLA(),A=G&&G.ARTEN;if(!r||typeof r!=='object'||!A||ORD[r.art]==null)return false;
 if(r.art==='kauf')return !!r.nach&&typeof r.nach==='object'&&A.glaKauf({i:r.nach.i,tag:r.nach.tag});if(!ganz(r.id,1,M31))return false;
 return r.art==='klasse'?A.glaKlasse({pid:r.id,klasse:r.nach}):r.art==='waffe'?gutWaffe(r.id,r.nach):r.art==='training'?A.glaTraining({pid:r.id,bereiche:r.nach}):A.glaSorte({pid:r.id,sorte:r.nach})}
function ordne(Z){return Z.map(function(r,i){return[r,i]}).sort(function(a,b){return ORD[a[0].art]-ORD[b[0].art]||a[1]-b[1]}).map(function(x){return x[0]})}
function pruefe(z,T,r,sim){var o={id:r.id|0,art:r.art,von:null,nach:J(r.nach),geht:0,grund:null,bis:null,umkehrbar:r.art==='kauf'?0:1},p,L,A,W=WAF(),pl,d=tagVon(z);
 if(!gutZeile(r)){o.grund='bad';return o}
 if(r.art==='kauf'){o.geht=1;return o}
 p=per(z,r.id);if(!p){o.grund='gone';return o}
 o.von=istJetzt(z,r.id,r.art);
 if(r.art==='waffe'){pl=W?W.platzVon({kind:'weapon',def:r.nach}):'';A=arten(z,r.id);if(!pl){o.grund='bad';return o}if(A?A[pl]===r.nach&&Object.keys(A).length===1:o.von===r.nach){o.grund='same';return o}}
 else if(S(o.von)===S(r.nach)){o.grund='same';return o}
 if(zu(z,T,r.id,r.art)){o.grund='locked';return o}
 L=lage(z,r.id);if(L[0]){o.grund=L[0];o.wartet=1;o.bis=L[1]!=null?L[1]:d+(L[0]==='goal'?ZIEL_TAGE:WARTE_TAGE);return o}
 if(r.art==='waffe'&&!W.passt({role:sim&&sim[r.id]||p.g.role},{kind:'weapon',def:r.nach})){o.grund='class';return o}
 o.geht=1;return o}

// ── Ein Befehl an das Spiel, mit Wache. '' = erledigt, sonst der Grund ──
function tu(z,T,id,art,nach){var G=GLA(),a=z.gla,p=per(z,id),W=WAF(),n0,A,pl,k,alt=[];
 if(art==='klasse'){n0=a.klq?a.klq.n|0:0;G.befehl(z,'glaKlasse',{pid:id,klasse:nach});if(!a.klq||(a.klq.n|0)===n0||a.klq.id!==id)return'blocked';if(!a.klq.ok)return a.klq.grund||'failed';merk(T,id,'klasse',nach);if(!arten(z,id))merk(T,id,'waffe',null);return''}
 if(art==='waffe'){pl=W.platzVon({kind:'weapon',def:nach});G.befehl(z,'waffeArt',{pid:id,def:nach,an:1});A=arten(z,id);if(!A||A[pl]!==nach)return'blocked';
  for(k in A)if(k!==pl)alt.push(A[k]);alt.forEach(function(d){G.befehl(z,'waffeArt',{pid:id,def:d,an:0})});merk(T,id,'waffe',nach);return''}
 if(art==='training'){n0=a.trq?a.trq.n|0:0;G.befehl(z,'glaTraining',{pid:id,bereiche:nach.slice()});if(!a.trq||(a.trq.n|0)===n0||a.trq.id!==id)return'blocked';if(!a.trq.ok)return a.trq.grund||'failed';merk(T,id,'tb',nach.length?nach.slice():null);return''}
 if(art==='zeichen'){G.befehl(z,'glaSorte',{pid:id,sorte:nach});if((p.so||'')!==nach)return'blocked';merk(T,id,'so',nach);return''}
 if(art==='lieb'){G.befehl(z,'rangLieb',{pid:id,an:nach?1:0});k=gm(z);if(!!(k&&k.l&&k.l[id])!==!!nach)return'blocked';merk(T,id,'lieb',nach?1:null);return''}
 return'bad'}
function kaufe(z,nach){var a=z.gla,n=Object.keys(a.per).length;GLA().befehl(z,'glaKauf',{i:nach.i,tag:nach.tag});return Object.keys(a.per).length>n?'':'failed'}
// Führt eine geprüfte Zeile aus. U = Liste für Undo oder null
function mache(z,T,r,U){var id=r.id,p,b,w0,w1,vor,e,b0;if(r.art==='kauf')return kaufe(z,r.nach);
 p=per(z,id);b=eig(T,id)||{};b0=J(eig(T,id));w0=wache(z,T,id);
 vor=r.art==='klasse'?{r:p.g.role||'Soldat',a:J(arten(z,id))||0,bk:b.klasse||0,bw:b.waffe||0}:r.art==='waffe'?{a:J(arten(z,id))||0,bw:b.waffe||0}:r.art==='training'?{tb:J(p.tb)||0,bt:J(b.tb)||0}:{so:p.so||'',bs:b.so||0};
 e=versuch(function(){return tu(z,T,id,r.art,r.nach)},'failed');
 w1=wache(z,T,id);if(S(w0)!==S(w1)){heile(z,id,w0);if(b0)(T.b||(T.b={}))[id]=b0;else if(T.b)delete T.b[id];pflege(z,T);return'locked'}      // darf nie eintreten; wenn doch, gewinnt das Schloss
 if(!e&&U)U.push([id,r.art,J(r.nach),vor]);return e}

// ── Vorschläge aus dem Kaderblick ──
function rat(z,ids){var Sc=SC(),B=Sc?versuch(function(){return Sc.blick(z)},null):null,R=root.AT3SCOUTRAT||Sc&&Sc.rat&&Sc.rat(),Z=[];if(!B)return Z;      // TS9: im Weltkern hängt scoutrat.js nicht global (TS7), ohne diese Zeile käme nie ein Training
 B.leute.forEach(function(m){var p,t,b;if(ids&&ids.indexOf(m.id)<0||m.gr==='offen')return;
  if(m.neu&&m.neu.klasse)Z.push({id:m.id,art:'klasse',nach:m.neu.klasse});
  if(m.neu&&m.neu.waffe)Z.push({id:m.id,art:'waffe',nach:m.neu.waffe});else if(m.zu.indexOf('waffe')>=0&&m.bestWaffe&&m.bestWaffe!==m.waffe)Z.push({id:m.id,art:'waffe',nach:m.bestWaffe});      // steht grau da: locked
  if(m.gr==='push'&&R&&R.training){p=per(z,m.id);t=p&&versuch(function(){return R.training(p.g,m.neu&&m.neu.klasse||m.klasse,10)},null);b=t&&Array.isArray(t.bereiche)?t.bereiche.slice(0,2):[];if(b.length&&S(b)!==S(order(p)))Z.push({id:m.id,art:'training',nach:b})}
  if((m.gr==='push'||m.gr==='spend')&&m.zeichen&&m.zeichen.rat&&m.zeichen.rat!==m.zeichen.ist)Z.push({id:m.id,art:'zeichen',nach:m.zeichen.rat})});
 return Z}
function liste(z,wahl){var T,Z,sim={};if(AUS||!z||!z.gla||!GLA())return[];T=feld(z)||{};Z=Array.isArray(wahl)?wahl.slice(0,MAXZ):rat(z,wahl&&Array.isArray(wahl.ids)?wahl.ids:null);
 return ordne(Z.filter(function(r){return r&&ORD[r.art]!=null})).map(function(r){var o=pruefe(z,T,r,sim);if(r.art==='klasse'&&(o.geht||o.wartet))sim[r.id]=r.nach;return o})}

// ── Ausführen ──
function stelle(T,z,q,r,g){var W=T.warte||(T.warte=[]);if(W.length>=MAXW)return false;W.push({q:q,id:r.id,art:r.art,nach:J(r.nach),ab:tagVon(z),g:g});return true}
function start(z,w){var T,d,R=[],U=[],sim={};if(AUS||!z||!z.gla||!GLA()||!w||!Array.isArray(w.zeilen))return null;T=feld(z,1);if(!T||!qNeu(T,w.q))return null;pflege(z,T);d=tagVon(z);
 ordne(w.zeilen.slice(0,MAXZ).filter(function(r){return r&&ORD[r.art]!=null})).forEach(function(r){var o=pruefe(z,T,r,sim),e;
  if(o.geht){e=mache(z,T,r,U);if(e){o.geht=0;o.grund=SPAETER[e]||e;if(SPAETER[e]){o.wartet=1;o.bis=d+WARTE_TAGE}}}
  if(o.wartet&&!stelle(T,z,w.q,r,o.grund)){delete o.wartet;o.grund='full';o.bis=null}
  if(r.art==='klasse'&&(o.geht||o.wartet))sim[r.id]=r.nach;R.push(o)});
 if(U.length||R.some(function(o){return o.wartet}))T.u={q:w.q,tick:z.tick|0,R:U};else delete T.u;
 T.erg={q:w.q,tag:d,ziel:wort(w.ziel)?w.ziel:null,Z:R.map(function(o){return[o.id,o.art,o.geht?'ok':o.grund,o.bis]})};
 weiter(z,T);return R}

// ── Undo: rückwärts, nur Eigenes, das noch so dasteht ──
function zurueck(z,q){var T=feld(z),u,R=[],G=GLA(),a,i;if(AUS||!T||!z.gla||!G)return null;u=T.u;if(!u||u.q!==q||(z.tick|0)-u.tick>UNDO||(z.tick|0)<u.tick)return null;pflege(z,T);a=z.gla;
 for(i=u.R.length-1;i>=0;i--)(function(e){var id=e[0],art=e[1],nach=e[2],v=e[3],p=per(z,id),E=gm(z),o={id:id,art:art,ok:0,grund:null},n0;R.push(o);if(!p){o.grund='gone';return}
  if(art==='klasse'){if(wem(z,T,id,'klasse')!=='fabian'||wem(z,T,id,'waffe')==='spieler'){o.grund='yours';return}
   n0=a.klq?a.klq.n|0:0;G.befehl(z,'glaKlasse',{pid:id,klasse:v.r});if(!a.klq||(a.klq.n|0)===n0||!a.klq.ok){o.grund=a.klq&&(a.klq.n|0)!==n0&&a.klq.grund||'blocked';return}
   if(E){if(v.a)E.a[id]=J(v.a);else delete E.a[id];z.wk.neu=1}merk(T,id,'klasse',v.bk||null);merk(T,id,'waffe',v.bw||null);o.ok=1}
  else if(art==='waffe'){if(wem(z,T,id,'waffe')!=='fabian'||(eig(T,id)||{}).waffe!==nach){o.grund='yours';return}if(E){if(v.a)E.a[id]=J(v.a);else delete E.a[id];z.wk.neu=1}merk(T,id,'waffe',v.bw||null);o.ok=1}
  else if(art==='training'){if(nach.length?wem(z,T,id,'tb')!=='fabian':order(p).length>0){o.grund='yours';return}if(v.tb)p.tb=J(v.tb);else delete p.tb;a.zaehler=(a.zaehler|0)+1;merk(T,id,'tb',v.bt||null);o.ok=1}
  else if(art==='zeichen'){if(nach?wem(z,T,id,'so')!=='fabian':!!p.so){o.grund='yours';return}if(v.so)p.so=v.so;else delete p.so;a.zaehler=(a.zaehler|0)+1;merk(T,id,'so',v.bs||null);o.ok=1}})(u.R[i]);
 if(T.warte)T.warte=T.warte.filter(function(x){return x.q!==q});delete T.u;pflege(z,T);return R}

// ── Wartende, einmal je Spieltag ──
function warten(z,T){var W=T.warte,d=tagVon(z),rest=[];if(!W||!W.length||T.wt===d)return;T.wt=d;
 ordne(W).forEach(function(x){var o=pruefe(z,T,x,null),e;
  if(o.geht){e=mache(z,T,x,null);if(!e){logge(T,z,x.id,x.art,'done');return}if(!SPAETER[e]){logge(T,z,x.id,x.art,e);return}o.grund=SPAETER[e];o.wartet=1}
  if(!o.wartet){logge(T,z,x.id,x.art,o.grund==='same'?'done':o.grund);return}
  if(d>=x.ab+(o.grund==='goal'?ZIEL_TAGE:WARTE_TAGE)){logge(T,z,x.id,x.art,'expired');return}
  x.g=o.grund;rest.push(x)});
 T.warte=rest}

// ── Kette ──
function gutSchritt(s,pid){var G=GLA(),A=G&&G.ARTEN;if(!s||typeof s!=='object'||!A)return false;
 if(SCHNITT[s.art])return wort(s.wahl,20)&&(SCHNITT[s.art]===2?ganz(s.spender,1,M31)&&s.spender!==pid:s.spender==null);
 if(STILL[s.art])return s.art!=='warte'||ganz(s.tage,1,60);
 if(s.art==='klasse')return A.glaKlasse({pid:pid,klasse:s.nach});if(s.art==='waffe')return gutWaffe(pid,s.nach);
 return s.art==='training'&&A.glaTraining({pid:pid,bereiche:s.nach})&&s.nach.length>0&&(s.tage==null||ganz(s.tage,0,60))}
function reif(g){return Math.max(((g.stats&&g.stats.experience||0)-20)/60,(g.fights||0)/40)>=1}      // wie risiko() in eingriff.js: ab hier ist das Stuhlrisiko am kleinsten
function bekannt(z,id,key){var A=ASS(),u=A?versuch(function(){return A.unbekannt(z,+id)},1):0;return !u||Array.isArray(u)&&u.indexOf('stats:'+key)<0}
function halt(z,T,was){var K=T.kette;K.halt=was;K.warte=0;logge(T,z,K.pid,'kette',was)}
function ende(z,T,was){var K=T.kette;if(!K)return;if(K.lieb&&per(z,K.pid)&&wem(z,T,K.pid,'lieb')==='fabian')versuch(function(){return tu(z,T,K.pid,'lieb',0)},'');logge(T,z,K.pid,'kette',was);T.kette=null}
function vor(z,K){K.schritt++;K.warte=0;K.seit=tagVon(z);delete K.tat;delete K.ja;delete K.nein}
function weiter(z,T){var K=T.kette,n=0,p,s,o,e,d=tagVon(z);if(!K||K.halt)return;
 while(n++<=MAXS){p=per(z,K.pid);if(!p){ende(z,T,'gone');return}
  if(K.pr&&bekannt(z,K.pid,K.pr)){e=p.g.stats&&p.g.stats[K.pr];o=K.pr0;delete K.pr;delete K.pr0;if(typeof e==='number'&&e<o){halt(z,T,'worse');return}}      // der Wert vom Stuhl ist wieder geprüft: schlechter als vorher hält an
  if(K.schritt>=K.S.length){ende(z,T,'done');return}
  s=K.S[K.schritt];
  if(SCHNITT[s.art]){if(s.art==='stuhl'&&(p.g.dok|0)>=STUHL_MAX){halt(z,T,'max');return}K.warte=1;merkWert(z,T);return}
  if(s.art==='gear'){vor(z,K);continue}
  if(s.art==='warte'){if(d>=K.seit+s.tage){vor(z,K);continue}K.warte=1;return}
  if(s.art==='veteran'){if(reif(p.g)){vor(z,K);continue}K.warte=1;return}
  if(!K.tat){o=pruefe(z,T,{id:K.pid,art:s.art,nach:s.nach},null);
   if(o.grund==='same'&&(s.art==='klasse'||wem(z,T,K.pid,WAS[s.art])!=='spieler'))K.tat=d+1;
   else if(o.grund==='same'||o.grund==='locked'){halt(z,T,'locked');return}
   else if(o.wartet){K.warte=1;return}
   else if(!o.geht){halt(z,T,'failed');return}
   else{e=mache(z,T,{id:K.pid,art:s.art,nach:s.nach},null);if(e){if(SPAETER[e]){K.warte=1;return}halt(z,T,e==='locked'?'locked':'failed');return}K.tat=d+1}}
  if(s.art==='training'&&s.tage>0&&d<K.tat-1+s.tage){K.warte=1;return}
  vor(z,K)}}
function kette(z,w){var T=feld(z,1),p,K;if(!T||!qNeu(T,w.q))return;pflege(z,T);p=per(z,w.pid);
 if(T.kette&&!T.kette.halt){logge(T,z,w.pid,'kette','busy');return}if(!p){logge(T,z,w.pid,'kette','gone');return}if(T.kette)ende(z,T,'replaced');
 K=T.kette={q:w.q,pid:w.pid,S:J(w.schritte),schritt:0,warte:0,seit:tagVon(z),halt:'',lieb:0,e:0};
 if(wem(z,T,w.pid,'lieb')===null&&!versuch(function(){return tu(z,T,w.pid,'lieb',1)},'x'))K.lieb=1;
 weiter(z,T)}
function ketteAb(z,w){var T=feld(z);if(!T||!T.kette||T.kette.q!==w.q)return;pflege(z,T);ende(z,T,'stopped')}
function schnitt(z,w){var T=feld(z,1),K,s,art;if(!T||!qNeu(T,w.q))return;K=T.kette;s=K&&!K.halt&&K.S[K.schritt];
 if(s&&SCHNITT[s.art]===2&&K.pid===w.pid&&s.spender===w.spender&&s.wahl===w.wahl&&(w.art==null||w.art===s.art)){K.ja={spender:w.spender,wahl:w.wahl};return}
 if(K&&!K.halt&&K.pid===w.pid){logge(T,z,w.pid,'schnitt','bad');return}      // der Mann einer laufenden Kette: nur die Einwilligung für genau ihren Schritt zählt
 art=w.art;if(!art||!SCHNITT[art]||(SCHNITT[art]===2)!==(w.spender!=null)||!per(z,w.pid)||w.spender!=null&&!per(z,w.spender)){logge(T,z,w.pid,'schnitt','bad');return}
 T.ja={q:w.q,pid:w.pid,spender:w.spender==null?0:w.spender,wahl:w.wahl,art:art,tag:tagVon(z)}}
function frei(z,id){return !!per(z,id)&&!lage(z,id)[0]}
// Eingriffe, die nur an Geprüften gehen (eingriff.js ARTEN.bekannt, heute der Stuhl): solange er Fragezeichen hat, wird nichts fällig
function geprueft(z,id,art){var E=lib('AT3EINGRIFF','eingriff.js'),A=E&&E.ARTEN&&E.ARTEN[art],K=ASS();return !A||!A.bekannt||!K||!versuch(function(){return K.unbekannt(z,+id)},0)}
function faellig(z){var T=feld(z),K,s,p,X,d;if(AUS||!T||!z.gla)return null;K=T.kette;d=tagVon(z);
 if(K&&!K.halt&&K.warte&&K.schritt<K.S.length){s=K.S[K.schritt];p=per(z,K.pid);
  if(p&&SCHNITT[s.art]&&!(s.art==='stuhl'&&(p.g.dok|0)>=STUHL_MAX)&&(K.nein==null||K.nein<d)&&frei(z,K.pid)&&geprueft(z,K.pid,s.art)){
   if(SCHNITT[s.art]===1)return{q:K.q,nr:K.e,pid:K.pid,art:s.art,wahl:s.wahl,spender:null,schritt:K.schritt};
   X=K.ja;if(X&&X.spender===s.spender&&X.wahl===s.wahl&&frei(z,s.spender))return{q:K.q,nr:K.e,pid:K.pid,art:s.art,wahl:s.wahl,spender:s.spender,schritt:K.schritt}}}
 X=T.ja;if(X&&d<=X.tag+JA_TAGE&&frei(z,X.pid)&&geprueft(z,X.pid,X.art)&&(!X.spender||frei(z,X.spender)))return{q:X.q,nr:-1,pid:X.pid,art:X.art,wahl:X.wahl,spender:X.spender||null,schritt:-1};
 return null}
// Ergebnis eines Eingriffs (Befehl glaEingriff, schon gebucht): Quittung a.eiq aus demselben Tick
function eingriff(z,T,w){var q=z.gla&&z.gla.eiq,K=T.kette,s,X=T.ja,aus,bad,p,d=tagVon(z);if(!q||!w||q.art!==w.art||S(q.pids)!==S(w.pids))return;
 s=K&&!K.halt&&K.S[K.schritt];
 if(s&&SCHNITT[s.art]&&s.art===w.art&&w.pids[0]===K.pid&&(SCHNITT[s.art]===1||w.pids[1]===s.spender)){
  if(!q.ok){K.nein=d;return}
  K.e++;aus=w.ergebnis&&w.ergebnis.ausgang;bad=BAD[aus];p=per(z,K.pid);
  if(!bad&&s.art==='stuhl'&&K.w!=null){K.pr=s.wahl;K.pr0=K.w}delete K.w;
  if(bad){K.aus=String(aus).slice(0,20);delete K.ja;halt(z,T,bad);return}
  vor(z,K);weiter(z,T);return}
 if(X&&q.ok&&X.art===w.art&&w.pids[0]===X.pid&&(!X.spender||w.pids[1]===X.spender))delete T.ja}
// Vor einem Stuhlschritt den Wert merken (nur einen geprüften), damit „schlechter“ später ehrlich erkannt wird
function merkWert(z,T){var K=T.kette,s=K&&!K.halt&&K.S[K.schritt],p;if(!s||s.art!=='stuhl'||K.w!=null)return;p=per(z,K.pid);if(p&&bekannt(z,K.pid,s.wahl)&&p.g.stats&&typeof p.g.stats[s.wahl]==='number')K.w=p.g.stats[s.wahl]}

// ── Anschluss an kern.js ──
// nach jedem Befehl des Spielers an einer Stelle, die Fabian gehören könnte: sie gehört jetzt dem Spieler
function nach(z,art,w){var T=feld(z),id;if(AUS||!T||!w||!z.gla)return;
 if(art==='glaEingriff'){eingriff(z,T,w);return}if(!T.b)return;
 function weg(id,k){if(T.b&&T.b[id]){merk(T,id,k,null);if(k==='lieb'&&T.kette&&T.kette.pid===+id)T.kette.lieb=0}}
 if(art==='waffeArt')weg(w.pid,'waffe');else if(art==='glaTraining')weg(w.pid,'tb');else if(art==='glaSorte')weg(w.pid,'so');else if(art==='rangLieb')weg(w.pid,'lieb');else if(art==='glaKlasse'){weg(w.pid,'klasse');pflege(z,T)}
 else if(art==='numerius'){if(w.tu==='los'){for(id in J(T.b))if(!w.pid||+id===w.pid){if(!w.k||w.k==='art')weg(id,'waffe');if(!w.k||w.k==='tr')weg(id,'tb')}}
  else if(w.tu==='setz'&&Array.isArray(w.L))w.L.forEach(function(e){if(!e)return;if(e.art&&!leerO(e.art))weg(e.pid,'waffe');if(e.tr&&e.tr.length)weg(e.pid,'tb')})}}
function schritt(z){var T=feld(z);if(AUS||!T||!z.gla||!GLA())return;if(T.u&&((z.tick|0)-T.u.tick>UNDO||(z.tick|0)<T.u.tick))delete T.u;if(T.ja&&tagVon(z)>T.ja.tag+JA_TAGE)delete T.ja;
 if(T.b||T.warte&&T.warte.length||T.kette){pflege(z,T);warten(z,T);weiter(z,T);merkWert(z,T)}}
var ARTEN={
 tsTun:function(w){return !!w&&wort(w.q)&&Array.isArray(w.zeilen)&&w.zeilen.length>0&&w.zeilen.length<=MAXZ&&w.zeilen.every(gutZeile)&&(w.ziel==null||wort(w.ziel))},
 tsZurueck:function(w){return !!w&&wort(w.q)},tsKetteAb:function(w){return !!w&&wort(w.q)},
 tsKette:function(w){return !!w&&wort(w.q)&&ganz(w.pid,1,M31)&&Array.isArray(w.schritte)&&w.schritte.length>0&&w.schritte.length<=MAXS&&w.schritte.every(function(s){return gutSchritt(s,w.pid)})},
 tsSchnitt:function(w){return !!w&&wort(w.q)&&ganz(w.pid,1,M31)&&(w.spender==null||ganz(w.spender,1,M31)&&w.spender!==w.pid)&&wort(w.wahl,20)&&(w.art==null||wort(w.art,20))}};
function befehl(z,art,w){var T;if(AUS||!z||!z.gla||!GLA()||!ARTEN[art]||!ARTEN[art](w))return;
 if(art==='tsTun')start(z,w);else if(art==='tsZurueck')zurueck(z,w.q);else if(art==='tsKette')kette(z,w);else if(art==='tsKetteAb')ketteAb(z,w);else schnitt(z,w);
 T=feld(z);if(T)merkWert(z,T)}

// ── Spielstand ──
function abdruck(T,f){if(AUS||!T)return;var s=S([T.b,T.warte,T.kette,T.q,T.u,T.ja,T.wt]),h=11;if(!T.b&&!T.warte&&!T.kette&&!T.q&&!T.u&&!T.ja)return;for(var i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;f(-2176);f(h);f(s.length)}
function gutNach(art,nach){return art==='lieb'?nach===0||nach===1:gutZeile({id:1,art:art,nach:nach})}
// Prüft die eigenen Felder in z.ts und wirft Unlesbares still weg. Mit ?ts=0 gilt ruhe
function ausStand(T,z){if(!T||typeof T!=='object')return T;if(AUS){ruhe(T,z);return T}var G=GLA(),K=G&&G.KLASSEN||[],B={},id,b,n,e;
 try{
  if(T.b&&typeof T.b==='object'&&!Array.isArray(T.b))for(id in T.b){b=T.b[id];if(!b||typeof b!=='object'||!(+id>=1))continue;n={};
   if(wort(b.waffe,20))n.waffe=b.waffe;if(K.indexOf(b.klasse)>=0)n.klasse=b.klasse;if(Array.isArray(b.tb)&&b.tb.length>0&&b.tb.length<=2&&b.tb.every(function(x){return wort(x,20)}))n.tb=b.tb.slice();if(wort(b.so,10))n.so=b.so;if(b.lieb===1)n.lieb=1;if(!leerO(n))B[id]=n}
  if(leerO(B))delete T.b;else T.b=B;
  if(!Array.isArray(T.warte)||T.warte.length>MAXW||!T.warte.every(function(x){return x&&wort(x.q)&&gutZeile(x)&&x.art!=='kauf'&&ganz(x.ab,0,M31)&&wort(x.g,10)}))delete T.warte;
  if(!Array.isArray(T.q)||T.q.length>MAXQ||!T.q.every(function(x){return wort(x)}))delete T.q;
  e=T.u;if(e&&!(wort(e.q)&&ganz(e.tick,0,M31)&&Array.isArray(e.R)&&e.R.length<=MAXZ&&e.R.every(function(x){return Array.isArray(x)&&x.length===4&&ganz(x[0],1,M31)&&ORD[x[1]]<4&&gutNach(x[1],x[2])&&x[3]&&typeof x[3]==='object'&&S(x[3]).length<600})))delete T.u;
  e=T.erg;if(e&&!(wort(e.q)&&ganz(e.tag,0,M31)&&Array.isArray(e.Z)&&e.Z.length<=MAXZ&&S(e).length<3000))delete T.erg;
  if(T.log&&!(Array.isArray(T.log)&&T.log.length<=MAXLOG&&S(T.log).length<1200))delete T.log;
  if(T.wt!=null&&!ganz(T.wt,0,M31))delete T.wt;
  e=T.ja;if(e&&!(wort(e.q)&&ganz(e.pid,1,M31)&&ganz(e.spender,0,M31)&&wort(e.wahl,20)&&SCHNITT[e.art]&&ganz(e.tag,0,M31)))delete T.ja;
  e=T.kette;if(e!=null&&!(typeof e==='object'&&wort(e.q)&&ganz(e.pid,1,M31)&&Array.isArray(e.S)&&e.S.length>0&&e.S.length<=MAXS&&e.S.every(function(s){return gutSchritt(s,e.pid)})&&ganz(e.schritt,0,MAXS)&&(e.warte===0||e.warte===1)&&ganz(e.seit,0,M31)&&
   typeof e.halt==='string'&&e.halt.length<=10&&(e.lieb===0||e.lieb===1)&&ganz(e.e,0,99)&&S(e).length<2500))T.kette=null;
 }catch(x){delete T.b;delete T.warte;delete T.u;delete T.erg;delete T.log;delete T.ja;T.kette=null}
 return T}
// Abgeschaltet: Fabians Trainingsbefehle und Lieblinge gelten nicht mehr (Regel 8). Nur was noch genau so dasteht, wie er es gesetzt hat
function ruhe(T,z){var B=T&&T.b,id,p,E,b;if(!B||typeof B!=='object'||!z||!z.gla||!z.gla.per)return;E=gm(z);
 try{for(id in B){b=B[id];p=per(z,id);if(!b||!p)continue;if(Array.isArray(b.tb)&&S(order(p))===S(b.tb)){delete p.tb;delete b.tb}if(b.lieb===1&&E&&E.l&&E.l[id]){delete E.l[id];delete b.lieb}}}catch(x){}}

// ── Auskunft für den Hauptkern (weltkern.js, Frage scoutTun) und für die Seite Numerius ──
function fabian(z){var T=feld(z),R=[],id,p,L;if(AUS||!T||!T.b||!z.gla)return R;
 for(id in T.b){p=per(z,id);if(!p)continue;L=[];['waffe','klasse','tb','so','lieb'].forEach(function(k){if(T.b[id][k]!=null&&wem(z,T,+id,k)==='fabian')L.push({k:k==='tb'?'training':k==='so'?'zeichen':k,x:J(T.b[id][k])})});if(L.length)R.push({pid:+id,name:String(p.g.name||''),L:L})}
 return R.sort(function(a,b){return a.pid-b.pid})}
function auskunft(z,d){var T;if(AUS||!z||!z.gla||!d)return null;
 if(d.was==='liste')return liste(z,d.wahl);if(d.was==='faellig')return faellig(z);if(d.was==='gehoert')return gehoert(z,d.id,d.k);if(d.was==='fabian')return fabian(z);
 T=feld(z)||{};return{erg:J(T.erg)||null,warte:J(T.warte)||[],log:J(T.log)||[],kette:J(T.kette)||null,ja:J(T.ja)||null,undo:T.u?{q:T.u.q,rest:Math.max(0,UNDO-((z.tick|0)-T.u.tick))}:null}}

function heil(f,sonst){return function(){try{return f.apply(null,arguments)}catch(e){return sonst}}}
var P={V:V,ARTEN:ARTEN,WARTE_TAGE:WARTE_TAGE,ZIEL_TAGE:ZIEL_TAGE,UNDO:UNDO,STUHL_MAX:STUHL_MAX,liste:heil(liste,[]),start:start,zurueck:zurueck,faellig:heil(faellig,null),gehoert:heil(gehoert,null),befehl:befehl,nach:nach,schritt:schritt,
 abdruck:abdruck,ausStand:ausStand,ruhe:ruhe,fabian:heil(fabian,[]),auskunft:heil(auskunft,null),lage:lage,get AUS(){return AUS},aus:function(v){AUS=!!v}};
if(NODE)module.exports=P;else root.AT3SCOUTTUN=P;
})(typeof self!=='undefined'?self:this);
