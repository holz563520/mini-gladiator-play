// WAS DIE DATEI TUT: Der Einsatzplaner von Quintus im Weltkern (AT3 Schritt MA6, MANAGER_FAHRPLAN.md, Schnittstelle Teil 2). Ein Ja genügt: üben, anmelden, losschicken, heimkehren, Ersatzmann, Akte und Treffer. Keine Oberfläche. self.AT3EINSATZ.
//  wer(z, termin) → {ok:1, ids, ersatz} | {ok:0, grund:'nomen'|…}   wen Quintus nähme: die besten Freien nach Chance, der nächste ist der Ersatzmann. Ändert nichts.
//  plan(z, termin, ids, ersatz) → {ok:1, teile:[{art:'train'|'rest'|'road'|'fight'|'home', von, bis, k}], chance, ab, heim, ids, ersatz} | {ok:0, grund, wer, bis}   Vorschau, ändert nichts. Ohne ids nimmt er wer().
//   chance = Chance nach dem Plan {sieg, tod, wort, skulls, heute:{…}} oder {unbekannt:1}. ab = Tag, an dem er losschickt, heim = Tag der Heimkehr.
//   grund: 'aus' · 'gone' (Termin fehlt) · 'late' · 'einlass' · 'count' · 'form' · 'nomen' (niemand frei) · 'voll' (schon zwei Aufträge oder acht Pläne) · 'skulls' (auch nach dem Üben fünf Totenköpfe) · 'hurt'|'away'|'busy'|'unfit' mit wer und bis
//  start(z, {q, termin, ids, ersatz, ziel}) → wie plan, dazu plan:q. Legt den Plan in z.ma.plaene, hält die Männer (AT3TERMINE.halte) und gibt den Übungsbefehl (glaTraining). Je q genau einmal. ziel = Kennung im Komitee oder null (Auftrag des Spielers).
//  ab(z, q) → {ok:1} | {ok:0, grund:'gone'|'weg'}   Call it off: bis zur Abreise, kostet nichts. Danach kommt der Mann normal heim (kein Rückruf).
//  liste(z) → [{q, termin, ph, tag, ids, ersatz, ziel, karte, zu:'vor'|'weg', ab, heim, teile, chance, rot:''|'skulls'|'moved', wartet:''|'zuege'|'eigen'|'turnier'|'early'|…, zeile:{k, tag, a}}]
//  akte(z, zielId) → {kaempfe, siege, gesagt, gold, ruhmVor, tot, schwer, n, gew}   n = Einsätze, gew = gewonnene Einsätze, gesagt = Summe der genannten Siegchancen (je Einsatz)
//  treffer(z) → {m:[5 × [gesagt, gewonnen, Einsätze]], t:[ebenso]}   je Totenkopf 1 bis 5, Männer und Tiere getrennt. Zählt, was Quintus beim Losschicken sagte, gegen das, was herauskam; auch wenn er schlecht ist.
//  zeilen(z) → die letzten acht Zeilen beendeter Pläne [{q, k, tag, a}] · schritt(z) → einmal je 100 Ticks vom Kern · befehl(z, art, w) · ARTEN · schluessel(z), meld(z) für die Meldung 'manager' ({tag, karten, plaene, warnung})
// Befehle: maPlan {q, termin, ids, ersatz[, ziel]} = start · maAb {q, plan} = ab · maStill {q, an} (Schalter „Just tell me how it went“, nur gemerkt) · maSchick {q, karte}: merkt für den Zug q, was Quintus auf der Karte des
//  Tageszettels sagte (aus AT3KAMPFRAT.rat im Weltkern neu gerechnet), damit das Ergebnis in die Trefferliste kommt. Losgeschickt wird der Zug weiter mit dem vorhandenen Befehl fremdKampf und demselben q; maSchick muss vor ihm kommen.
// Ablauf eines Plans (st 0 = Vorbereitung, 1 = fort): Üben bis zum Abreisetag → anmelden und losschicken über AT3TERMINE.meldeAn (die Phase führt Reise, Ablauf und Heimweg) → Ergebnis genau einmal buchen → daheim endet der Plan.
//  Abreisetag = letzter Losschicktag minus PUFFER, nie vor der Ansage (dem Schild) und nie vor heute. Sind die Züge voll, läuft ein anderes Turnier oder hängt das Schild noch nicht, wartet er bis zum letzten Losschicktag; danach fällt der Termin aus.
//  Keine Ruhebank: gemessen am 28.12.2026 (60 Trainingstage, echte Übungskämpfe) kämpft, wer auf Befehl auf der Bank sitzt, seinen Übungskampf trotzdem und bekommt dieselben blauen Flecken (4,7 gegen 5,2 Gesundheit). Die Bank schont nicht,
//  darum gibt es keinen Abschnitt „rest“ vor der Abreise. 'rest' steht nur, solange ein Mann im Bett liegt (dann übt er ohnehin nicht). Blaue Flecken heilen über Nacht und gehen nie unter 75.
//  Der Spieler hat immer Vorrang: Gibt er einem Mann einen eigenen Übungsbefehl oder schickt ihn selbst los, tritt Quintus vom ganzen Plan zurück (Zeile ein.player). Der alte Übungsbefehl kommt immer zurück:
//  beim Losschicken, beim Absagen, beim Ausfall, beim Ersatz und beim Notausschalter, immer über den vorhandenen Befehl glaTraining. Hat der Spieler inzwischen selbst etwas befohlen, bleibt das stehen.
//  Höchstens MAX_SPIELER Aufträge des Spielers, MAX_PLAENE Pläne, und Quintus hat nie mehr als MAX_EIGEN Züge unterwegs. Nichts kostet Gold, nichts ist eine Strafe.
// Zeilen (Texte kommen mit MA7): ein.start · ein.zuege · ein.eigen · ein.turnier · ein.early · ein.missed · ein.rest · ein.ersatz {a, b} · ein.ohne {a} · ein.nobody · ein.skulls · ein.dead.ersatz {a, b} · ein.dead.aus · ein.moved ·
//  ein.moved.ask · ein.player {a} · ein.off · ein.road · ein.home · ein.gone · ein.lost. a und b sind Kennungen ('m:3'). Zeilen mit ein.dead sind schlicht (am Todestag kein Witz).
// Spielstand z.ma (freiwillig, Besitzer MA6): {v, n, plaene:[höchstens 8], akte:{Ziel: Summen}, treffer:[10 × [gesagt, gewonnen, Einsätze]], still, zeilen:[höchstens 8], q:[höchstens 32]}; richtung, saison, buch, blaetter gehören MA12 und
//  bleiben unberührt. Höchstens MAX_BYTES; ein kaputtes Feld beginnt still neu, ein kaputter Plan fällt allein weg (er hält dann niemanden). Laden mitten im Plan läuft gleich weiter, im Speicher steht nichts.
// Notausschalter ?ma=0, ?ma6=0: Befehle tun nichts, Pläne in Vorbereitung ruhen (Männer frei, alter Übungsbefehl gilt wieder); wer schon fort ist, kommt normal heim. Ohne Schalter laufen ruhende Pläne weiter, wenn es noch geht.
// Kerne: Weltkern oder Node, kein Zufall, nichts je Bild, nichts wächst mit der Welt. Kosten je Schritt: je Plan ein Termin und je Mann eine Frage frei; die Chance einmal je Spieltag und bei echter Änderung.
// Gewöhnliche Kämpfe ohne Termin (MA6b, 28.12.2026): start(z, {q, termin:null, karte:{k, stufe, mal, spieltag, ids}, los, ids, ersatz, ziel}), so ruft sie saison.js. Kein Übungsbefehl (wer daheim ist, übt wie immer), Abreise genau an los,
//  höchstens WARTE_KAMPF Tag später (Züge voll, noch nicht daheim), danach fällt der Kampf aus. Den Befehl fremdKampf baut der Weltkern selbst (befehlKampf, Vorbild termine-tr.js, Gegner ist die Hausschule wie in kampfrat.js, das Tor kennt nur der Bildkern).
//  Reise, Kampf, Heimkehr: fremdarena.js. Stand und Ergebnis: AT3TERMINE.stand und .ergebnis (Phase TR findet jeden Zug über sein q; ohne sie lehnt start mit 'aus' ab). KARTE===1 sagt dem Komitee, dass das geht (The Season, MA8a).
//  Mit dem Feld los (nur Gesamtplan) sind Plätze weich: gehalten wird jeder erst ab dem Tag, an dem er wieder frei ist, der Ersatzmann gar nicht (er steht oft selbst in einem anderen Zug) und erst geprüft, wenn er gebraucht wird.
//  Züge einer laufenden Saison (p.s) zählen nicht als Aufträge des Spielers, fallen weg, sobald die Saison sie nicht mehr führt, und bleiben, wenn jemand starb, nach der Heimkehr stehen (p.da, ids nur noch die Toten, nicht in liste), bis die Saison sie gebucht hat:
//  AT3TERMINE.ergebnis kennt die Toten nur, solange der Plan steht. Wer unter WUND Leben hat, wird nicht losgeschickt.
// Vorschläge (Regel 11): WARTE_KAMPF 1 Tag, WUND 50 (wie saison.js), PUFFER 1, MAX_SPIELER 2, MAX_PLAENE 8, MAX_EIGEN 2, WEG_MEHR 1 Tag, VERLOREN 2 Tage.
(function(root){
'use strict';
var SUCH=(root.location&&root.location.search)||'', NODE=typeof module!=='undefined'&&!!module.exports, AUS=/[?&]ma6?=0(&|$)/.test(SUCH);
var TAG=12000, SLOT=375, PUFFER=1, MAX_SPIELER=2, MAX_PLAENE=8, MAX_EIGEN=2, MAX_Q=32, MAX_ZEILEN=8, MAX_BYTES=20000, WEG_MEHR=TAG, VERLOREN=2, MAX_AKTEN=24, WARTE_KAMPF=1, WUND=50, WX=614400;
var MOD={};
function lade(g,f){if(root[g])return root[g];if(NODE){try{return MOD[g]||(MOD[g]=require('./'+f))}catch(e){return null}}if(typeof root.importScripts==='function'){try{root.importScripts(f+SUCH)}catch(e){}}return root[g]||null}
function T(){return lade('AT3TERMINE','termine.js')}
function GLA(){return root.AT3GLAD||(NODE?lade('AT3GLAD','gladiatoren.js'):null)}
function KPL(){return root.L4KPLAN||(NODE?lade('L4KPLAN','ludus/kellerplan.js'):null)}
function KR(){return lade('AT3KAMPFRAT','kampfrat.js')}
function heute(z){return Math.floor(((z&&z.tick)||0)/TAG)}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function AP(){return lade('AT3ARENAPARK','arenapark.js')}
function SU(){return lade('AT3SCHULE','schulen.js')}
function KAL(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function WG(){return root.AT3WG||(NODE?lade('AT3WG','weltgen.js'):null)}
function ASSESS(){return root.AT3ASSESS||(NODE?lade('AT3ASSESS','assessment.js'):null)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function wOk(w){return typeof w==='string'&&/^[mht]:\d{1,10}$/.test(w)}
function wListe(L,max){return Array.isArray(L)&&L.length<=max&&L.every(function(w,i){return wOk(w)&&L.indexOf(w)===i})}
function pidVon(w){var m=/^m:(\d+)$/.exec(String(w));return m?+m[1]:null}
function mann(z,w){var pid=pidVon(w),p=pid==null?null:z.gla&&z.gla.per&&z.gla.per[pid];return p&&p.g&&!p.g.dead&&!(p.zustand&&p.zustand.tot)?p:null}
function kopie(x){return JSON.parse(JSON.stringify(x))}

// ── Spielstand ──
function leer(){var t=[];for(var i=0;i<10;i++)t.push([0,0,0]);return{v:1,n:0,plaene:[],akte:{},treffer:t,still:0,zeilen:[],q:[]}}
// MA12 (saison.js) legt das Feld notfalls als {v:1} an: was MA6 gehört und fehlt, kommt dazu, alles andere bleibt
function fuelle(m){var L=leer(),k;for(k in L)if(m[k]===undefined)m[k]=L[k];return m}
function feld(z){return fuelle(z.ma||(z.ma={v:1}))}
function karteOk(k){return !!k&&typeof k==='object'&&!Array.isArray(k)&&ganz(k.k,0,16777215)&&ganz(k.stufe,1,5)&&(k.mal===1||k.mal===2)&&(k.spieltag==null||ganz(k.spieltag,0,1e9))}
function planOk(p){return !!p&&typeof p==='object'&&txt(p.q,40)&&(p.karte===1||karteOk(p.karte)&&ganz(p.los0,0,1e9)&&ganz(p.weg,0,4e9)||p.karte==null&&txt(p.termin,40))&&wListe(p.ids,8)&&p.ids.length>=1&&wListe(p.ersatz||[],4)&&(p.st===0||p.st===1)&&ganz(p.tag,0,1e9)&&ganz(p.ab,0,1e9)&&ganz(p.heim,0,1e9)&&ganz(p.seit,0,1e9)&&
 (p.ziel==null||txt(p.ziel,40))&&(p.tote==null||wListe(p.tote,8)&&p.tote.length>=1)&&(p.halt==null||Array.isArray(p.halt)&&p.halt.length<=8)&&(p.alt==null||typeof p.alt==='object'&&!Array.isArray(p.alt))&&(p.teile==null||Array.isArray(p.teile)&&p.teile.length<=8)}
function zahl3(a){return Array.isArray(a)&&a.length===3&&a.every(function(v){return typeof v==='number'&&v>=0&&v<1e9})}
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;var m;try{if(JSON.stringify(d).length>MAX_BYTES)return null;m=kopie(d)}catch(e){return null}
 fuelle(m);if(m.v!==1||!Array.isArray(m.plaene)||!Array.isArray(m.q)||!m.q.every(function(q){return txt(q,44)})||!Array.isArray(m.treffer)||m.treffer.length!==10||!m.treffer.every(zahl3)||!m.akte||typeof m.akte!=='object'||Array.isArray(m.akte))return null;
 m.plaene=m.plaene.filter(planOk).slice(0,MAX_PLAENE);m.q=m.q.slice(-MAX_Q);m.zeilen=Array.isArray(m.zeilen)?m.zeilen.filter(function(e){return e&&txt(e.k,40)&&ganz(e.tag,0,1e9)}).slice(-MAX_ZEILEN):[];m.still=m.still?1:0;m.n=ganz(m.n,0,2e9)?m.n:0;
 for(var k in m.akte){var a=m.akte[k];if(!a||typeof a!=='object'||!['kaempfe','siege','gesagt','gold','tot','schwer','n','gew'].every(function(f){return typeof a[f]==='number'&&a[f]>=0&&a[f]<1e12}))delete m.akte[k]}return m}
function stand(m){return m?kopie(m):undefined}
function abdruck(m,f){if(!m||!Array.isArray(m.plaene)||!m.plaene.length)return;var s=JSON.stringify([m.plaene,m.akte,m.treffer,m.q]),h=11;for(var i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;f(-6006);f(h);f(s.length)}
function einmal(z,q){var m=feld(z);if(m.q.indexOf(q)>=0)return false;m.q.push(q);if(m.q.length>MAX_Q)m.q.splice(0,m.q.length-MAX_Q);return true}
function zeile(z,p,k,a){var d=heute(z),m=feld(z),e={k:k,tag:d};if(a)e.a=a;if(p&&p.zeile&&p.zeile.k===k&&JSON.stringify(p.zeile.a||null)===JSON.stringify(a||null))return;if(p)p.zeile=e;m.n++}
function finde(z,q){var L=z.ma&&z.ma.plaene||[];for(var i=0;i<L.length;i++)if(L[i].q===q)return L[i];return null}

// ── Übungsbefehl: nur über glaTraining, der alte kommt immer zurück ──
function gilt(tb){return !tb?[]:Array.isArray(tb)?tb:Array.isArray(tb.b)?tb.b:[]}      // der jüngste Befehl (gilt ab dem nächsten Abschnitt)
function befiehl(z,pid,B){var G=GLA(),w={pid:pid,bereiche:B};if(!G||!G.ARTEN.glaTraining(w))return false;try{G.befehl(z,'glaTraining',w)}catch(e){return false}var q=z.gla.trq;return !!q&&q.id===pid&&q.ok===1}
function uebe(z,p,t,w){if(t.karte)return;var pid=pidVon(w),m=mann(z,w),u;if(!m||pid==null)return;try{u=T().ueben(z,t,w)}catch(e){}if(!u||(p.alt&&p.alt[pid]))return;var alt=gilt(m.tb).slice();
 if(alt.join()===u.bereiche.join()){(p.alt||(p.alt={}))[pid]={a:alt,m:alt.join(),k:u.satz};return}if(befiehl(z,pid,u.bereiche.slice()))(p.alt||(p.alt={}))[pid]={a:alt,m:gilt(m.tb).join(),k:u.satz}}
function zurueck(z,p,nur){var A=p.alt,K=KPL(),pid;if(!A)return;for(pid in A){if(nur!=null&&+pid!==nur)continue;var m=mann(z,'m:'+pid),e=A[pid];
  if(m&&e&&Array.isArray(e.a)&&gilt(m.tb).join()===e.m&&e.a.join()!==e.m){var B=e.a.filter(function(b){return typeof b==='string'});if(K&&B.some(function(b){return K.ZU[b]}))B=[];if(!befiehl(z,+pid,B)&&B.length)befiehl(z,+pid,[])}delete A[pid]}
 if(!Object.keys(A).length)delete p.alt}
function eigenerBefehl(z,p){var A=p.alt,pid;for(pid in A||{}){var m=mann(z,'m:'+pid);if(m&&gilt(m.tb).join()!==A[pid].m)return +pid}return null}

// ── Rechnen: Abreisetag, Heimkehr, Abschnitte, Chance ──
function basis(t){return Math.min(t.los,Math.max(t.ansage,t.los-PUFFER))}
function abTag(t,d){return Math.max(d,basis(t))}
function heimTag(t){return t.heim!=null?t.heim:t.tag+t.tage-1+Math.ceil(t.weg/TAG)}
function gebunden(z,p,w){var KO=root.AT3KOMITEE,pid=pidVon(w);try{return !!(p&&p.ziel&&KO&&KO.gebunden&&pid!=null&&KO.gebunden(z,pid)===p.ziel)}catch(e){return false}}
// frei für den Plan p (eigene Plätze zählen nicht; wer an das Ziel dieses Plans gebunden ist, gilt als frei)
function frei(z,w,von,bis,p){var f=T().frei(z,w,von,bis,p);return !f.ok&&f.grund==='busy'&&f.bis==null&&gebunden(z,p,w)?{ok:1}:f}
function bett(z,w,ab){var f=T().frei(z,w,heute(z),heute(z));return !f.ok&&f.grund==='hurt'&&f.bis!=null&&f.bis<=ab?f.bis:0}      // liegt, ist aber rechtzeitig gesund: Tag, ab dem er wieder kann
// ── Gewöhnlicher Kampf: sieht für den Rest der Datei aus wie ein Termin (ansage = Wunschtag, los = letzter Tag). Tage wie kampfrat.js arenen, bei späterer Abreise neu ──
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}
function kampfT(z,p){var d=heute(z),L=Math.max(p.los0,d),tage=p.weg/TAG,an=Math.max(L,Math.floor((L===d?z.tick/TAG:L)+tage+.1)),sp=p.karte.spieltag,A=AP(),w;
 if(sp!=null&&sp<an){sp=null;w=welt(z);if(w&&A&&A.naechster){sp=A.naechster(w,p.karte.k,an);if(!(sp>=0&&sp-an<=1))sp=null}}      // Spiele verpasst: die nächsten, wenn sie gleich folgen, sonst einfaches Preisgeld
 var heim=L+Math.max(1,Math.ceil(2*tage+(sp!=null?sp-an:0)));return{id:null,ph:'TR',name:'ein.kampf',karte:1,k:p.karte.k,stufe:p.karte.stufe,tag:Math.min(heim,Math.max(an,sp==null?0:sp)),tage:1,weg:p.weg,los:p.los0+WARTE_KAMPF,ansage:p.los0,fest:1,min:1,max:3,zug:1,einlass:null,heim:heim,sp:sp}}
function holeT(z,p){return p.karte?kampfT(z,p):T().termin(z,p.termin)}
function chanceVon(z,t,ids,plus){if(!t.karte)return T().chance(z,t,ids,plus);var K=KR(),A=ASSESS(),L=[],i,m;for(i=0;i<ids.length;i++){m=mann(z,ids[i]);if(!m||(A&&A.bekannt&&!A.bekannt(pidVon(ids[i]),'kampfwert',z)))return{unbekannt:1};L.push(m.g)}
 var c=K&&L.length?K.chance(L,t.stufe,plus):null;return c&&!c.unbekannt&&ganz(c.skulls,1,5)?c:{unbekannt:1}}
function uebenVon(z,t,w){return t.karte?null:T().ueben(z,t,w)}
// Zug eines anderen Plans von Quintus, in dem der Mann gerade steckt (dann hat ihn nicht der Spieler geschickt)
function eigenerZug(z,w,p){var pid=pidVon(w),Z=z.gla.fa&&z.gla.fa.zug||[];return pid!=null&&Z.some(function(t){return t&&Array.isArray(t.ids)&&t.ids.indexOf(pid)>=0&&t.q!==p.q&&feld(z).plaene.some(function(x){return x.q===t.q&&x.karte!==1})})}
// weiche Plätze: erster Tag bis zur Abreise ab, an dem ihn kein anderer Plan mehr hält und er daheim ist
function freiAb(z,w,ab,p){var d=heute(z),n,f;for(n=0;n<MAX_PLAENE&&d<ab;n++){f=frei(z,w,d,ab,p);if(f.ok||f.bis==null)return f.ok?d:ab;d=Math.max(d,f.grund==='hurt'?f.bis-1:f.bis)+1}return Math.min(d,ab)}
function halteAlle(z,p,d){if(!p.w)return halte(z,p,p.ids.concat(p.ersatz),d,p.heim);for(var i=0,h;i<p.ids.length;i++){h=halte(z,p,[p.ids[i]],p.karte?Math.max(d,p.ab):freiAb(z,p.ids[i],Math.max(d,p.ab),p),p.heim);if(!h.ok)return h}return{ok:1}}
function rechne(z,t,ids,d,p,fest){var ab=Math.max(abTag(t,d),fest|0),heim=heimTag(t),gesund=d,ueb=null,i,u,b,teile=[];
 for(i=0;i<ids.length;i++){b=bett(z,ids[i],ab);if(b>gesund)gesund=b;u=null;try{u=uebenVon(z,t,ids[i])}catch(e){}if(u&&!ueb)ueb=u.satz}
 if(t.karte){ueb='ein.teil.keller';for(i=0;i<ids.length;i++)gesund=Math.max(gesund,freiAb(z,ids[i],ab,p||null))}      // kein Befehl von Quintus: er übt daheim wie immer
 if(p&&p.alt)for(i in p.alt)if(!ueb)ueb=p.alt[i].k||'ueben';
 var tage=ueb?Math.max(0,ab-gesund):0,c=chanceVon(z,t,ids,tage),h=tage?chanceVon(z,t,ids,0):c,liegt=ids.some(function(w){return bett(z,w,ab)>d});
 if(gesund>d&&(!t.karte||liegt))teile.push({art:'rest',von:d,bis:Math.min(gesund,ab)-1,k:'ein.teil.bed'});if(tage)teile.push({art:'train',von:gesund,bis:ab-1,k:ueb});
 teile.push({art:'road',von:ab,bis:Math.max(ab,t.tag-1),k:'ein.teil.road'},{art:'fight',von:t.tag,bis:t.tag+t.tage-1,k:t.name},{art:'home',von:Math.min(heim,t.tag+t.tage),bis:heim,k:'ein.teil.home'});
 teile=teile.filter(function(e){return e.bis>=e.von});
 return{ab:ab,heim:heim,teile:teile,chance:c.unbekannt?{unbekannt:1}:{sieg:c.sieg,tod:c.tod,wort:c.wort,skulls:c.skulls,heute:h.unbekannt?{unbekannt:1}:{sieg:h.sieg,tod:h.tod,wort:h.wort,skulls:h.skulls}}}}
function holTermin(z,termin){var id=typeof termin==='string'?termin:termin&&termin.id;return txt(id,40)?T().termin(z,id):null}
function spielerPlaene(m){return m.plaene.filter(function(p){return p.ziel==null&&p.karte!==1&&!p.s}).length}
function wer(z,termin){var C=T();if(AUS||!C||C.AUS||!z||!z.gla)return{ok:0,grund:'aus'};var t=holTermin(z,termin),d=heute(z);if(!t)return{ok:0,grund:'gone'};if(d>t.los)return{ok:0,grund:'late'};if(t.einlass)return{ok:0,grund:'einlass',key:t.einlass};
 var ab=abTag(t,d),heim=heimTag(t),L=C.wesen(z,t).filter(function(e){return wOk(e.id)&&frei(z,e.id,ab,heim,null).ok}).map(function(e){var c=C.chance(z,t,[e.id],0);return{id:e.id,s:c.unbekannt?-1:c.sieg}}).filter(function(e){return e.s>=0});
 L.sort(function(a,b){return b.s-a.s||(a.id<b.id?-1:1)});if(L.length<t.min)return{ok:0,grund:'nomen'};var n=Math.min(L.length,Math.max(t.min,1));return{ok:1,ids:L.slice(0,n).map(function(e){return e.id}),ersatz:L.slice(n,n+1).map(function(e){return e.id})}}
// neuer Zug zu einem gewöhnlichen Kampf (noch kein Plan): Weg und Stufe rechnet der Weltkern selbst, Zahlen von außen glaubt er nicht
function neuKampf(z,karte,los){var d=heute(z),w=welt(z),K=KR(),A=KAL(),h=w&&K&&K._heimat?K._heimat(z):null,L,i;if(!karteOk(karte)||!ganz(los,0,1e9))return null;if(!h||!A||!A.umkreis)return null;L=A.umkreis(w,h,K.WEIT||2);
 for(i=0;i<L.length;i++)if(L[i].k===karte.k)return{los0:Math.max(d,los),weg:Math.max(0,Math.round(L[i].t)),karte:{k:karte.k,stufe:L[i].stufe,mal:karte.mal,spieltag:karte.spieltag==null?null:karte.spieltag}};return null}
function trDa(){var C=T();try{return C.lage().some(function(e){return e.id==='TR'&&e.da})}catch(e){return false}}
// o (nur start) = {w:1 weiche Plätze, s:1 Zug der Saison, kampf:neuKampf()}
function vorschau(z,termin,ids,ersatz,ziel,o){var C=T();if(AUS||!C||C.AUS||!z||!z.gla)return{ok:0,grund:'aus'};o=o||{};var t=o.kampf?kampfT(z,o.kampf):holTermin(z,termin),d=heute(z),i,f;if(!t)return{ok:0,grund:'gone'};
 if(ids==null){var W=wer(z,t);if(!W.ok)return W;ids=W.ids;if(ersatz==null)ersatz=W.ersatz}ersatz=ersatz==null?[]:ersatz;
 if(!wListe(ids,8)||!wListe(ersatz,4)||ersatz.some(function(w){return ids.indexOf(w)>=0}))return{ok:0,grund:'form'};if(d>t.los)return{ok:0,grund:'late'};if(t.einlass)return{ok:0,grund:'einlass',key:t.einlass};
 if(ids.length<t.min||ids.length>t.max)return{ok:0,grund:'count'};var m=z.ma,ab=abTag(t,d),heim=heimTag(t),P={ziel:ziel==null?null:ziel};
 if(m&&Array.isArray(m.plaene)&&(m.plaene.length>=MAX_PLAENE||ziel==null&&!o.s&&spielerPlaene(m)>=MAX_SPIELER))return{ok:0,grund:'voll'};
 for(i=0;i<ids.length;i++){f=frei(z,ids[i],ab,heim,P);if(!f.ok)return{ok:0,grund:f.grund,wer:ids[i],bis:f.bis}}
 if(!o.w)for(i=0;i<ersatz.length;i++){f=frei(z,ersatz[i],ab,heim,P);if(!f.ok)return{ok:0,grund:f.grund,wer:ersatz[i],bis:f.bis}}
 var r=rechne(z,t,ids,d,null);if(!r.chance.unbekannt&&r.chance.skulls===5)return{ok:0,grund:'skulls',chance:r.chance};
 return{ok:1,termin:t,teile:r.teile,chance:r.chance,ab:r.ab,heim:r.heim,ids:ids.slice(),ersatz:ersatz.slice()}}
function plan(z,termin,ids,ersatz){var r=vorschau(z,termin,ids,ersatz,null);if(r.ok)delete r.termin;return r}

// ── Plätze halten (Ziel-Pläne: wer an das Ziel gebunden ist, wird selbst eingetragen, weil AT3TERMINE.halte ihn als 'busy' ablehnt) ──
function halte(z,p,W,von,bis){var C=T(),r=C.halte(z,p,W,von,bis);if(r.ok||!p.ziel)return r;for(var i=0;i<W.length;i++){var f=frei(z,W[i],von,bis,p);if(!f.ok)return{ok:0,grund:f.grund,wer:W[i],bis:f.bis}}
 var H=(Array.isArray(p.halt)?p.halt:[]).filter(function(h){return h&&W.indexOf(h.w)<0});W.forEach(function(w){H.push({w:w,von:von,bis:bis})});p.halt=H.slice(0,8);return{ok:1}}
function start(z,o){if(AUS)return{ok:0,grund:'aus'};if(!z||!z.gla||!o||typeof o!=='object'||!txt(o.q,40)||!(o.ziel==null||txt(o.ziel,40)))return{ok:0,grund:'form'};
 var S=z.ma&&z.ma.saison,x={w:o.los!=null?1:0,s:S&&txt(S.q,40)&&o.q.indexOf(S.q+'#')===0?1:0};
 if(o.termin==null&&o.karte){if(!Array.isArray(o.ids)||!o.ids.length)return{ok:0,grund:'form'};if(ganz(o.los,0,1e9)&&o.los+WARTE_KAMPF<heute(z))return{ok:0,grund:'late'};if(!T()||!trDa())return{ok:0,grund:'aus'};x.kampf=neuKampf(z,o.karte,o.los);if(!x.kampf)return{ok:0,grund:'gone'}}
 var r=vorschau(z,o.termin,o.ids,o.ersatz,o.ziel,x);if(!r.ok)return r;var m=feld(z),t=r.termin,d=heute(z);if(finde(z,o.q)||m.q.indexOf('p:'+o.q)>=0)return{ok:0,grund:'doppelt'};
 var p={q:o.q,termin:t.id,ph:t.ph,tag:t.tag,ids:r.ids,ersatz:r.ersatz,ziel:o.ziel==null?null:o.ziel,st:0,seit:d,ab:r.ab,heim:r.heim,k:t.k,stufe:t.stufe,weg:t.weg,weg0:t.weg,zug:t.zug,ch:r.chance,cd:d,teile:r.teile},h;if(x.w)p.w=1;if(x.s)p.s=1;if(x.kampf){delete p.termin;p.karte=x.kampf.karte;p.los0=x.kampf.los0}
 h=halteAlle(z,p,d);if(!h.ok)return h;einmal(z,'p:'+o.q);m.plaene.push(p);r.ids.forEach(function(w){uebe(z,p,t,w)});
 if(p.ziel&&!m.akte[p.ziel]&&Object.keys(m.akte).length<MAX_AKTEN){var au=z.gla.ar&&z.gla.ar.auf,fame=au&&typeof au.fame==='number'&&isFinite(au.fame)?au.fame:0;m.akte[p.ziel]={kaempfe:0,siege:0,gesagt:0,gold:0,ruhmVor:fame,tot:0,schwer:0,n:0,gew:0}}
 zeile(z,p,'ein.start');delete r.termin;r.plan=o.q;return r}

// ── Ende eines Plans: Befehle zurück, Plätze frei, Zeile merken ──
function ende(z,p,k,a){var m=feld(z),i=m.plaene.indexOf(p);zurueck(z,p);try{T().los(z,p)}catch(e){delete p.halt}if(i>=0)m.plaene.splice(i,1);var e={q:p.q,k:k,tag:heute(z)};if(a)e.a=a;if(p.termin)e.termin=p.termin;m.zeilen.push(e);if(m.zeilen.length>MAX_ZEILEN)m.zeilen.shift();m.n++}
function ab(z,q){if(AUS)return{ok:0,grund:'aus'};var p=z&&finde(z,q);if(!p)return{ok:0,grund:'gone'};if(p.st!==0)return{ok:0,grund:'weg'};ende(z,p,'ein.off');return{ok:1}}

// ── Buchen: jeder Einsatz genau einmal in Akte und Trefferliste ──
function buche(z,p,e){var m=feld(z);if(p.geb||!einmal(z,'e:'+p.q)){p.geb=1;return}p.geb=1;if(p.s&&e.tot.length)p.tote=e.tot.slice(0,8);var c=p.ch&&!p.ch.unbekannt?p.ch:null,tier=p.ids.every(function(w){return w.charAt(0)!=='m'});
 if(c&&ganz(c.skulls,1,5)){var r=m.treffer[(tier?5:0)+c.skulls-1];r[0]+=c.sieg;r[1]+=e.sieg?1:0;r[2]+=1}
 var a=p.ziel&&m.akte[p.ziel];if(a){a.kaempfe+=e.kaempfe;a.siege+=e.siege;a.gesagt+=c?c.sieg:0;a.gold+=e.gold;a.tot+=e.tot.length;a.schwer+=e.schwer.length;a.n+=1;a.gew+=e.sieg?1:0}m.n++}

// ── Ein Mann fällt aus: Ersatzmann, sonst ohne ihn, sonst niemand ──
function ersetze(z,p,t,w,tot){var d=heute(z),von=Math.max(d,p.ab),i,e=null,pid=pidVon(w);for(i=0;i<p.ersatz.length&&!e;i++)if(!(p.karte&&schwach(z,p.ersatz[i]))&&frei(z,p.ersatz[i],von,p.heim,p).ok&&(d<p.ab||frei(z,p.ersatz[i],d,d,p).ok))e=p.ersatz[i];
 if(pid!=null)zurueck(z,p,pid);if(Array.isArray(p.halt))p.halt=p.halt.filter(function(h){return h.w!==w});
 if(e){p.ids[p.ids.indexOf(w)]=e;p.ersatz.splice(p.ersatz.indexOf(e),1);if(d<p.ab)uebe(z,p,t,e);p.cd=-1;zeile(z,p,tot?'ein.dead.ersatz':'ein.ersatz',{a:e,b:w});return true}
 if(p.ids.length-1>=Math.max(1,t.min)){p.ids.splice(p.ids.indexOf(w),1);p.cd=-1;zeile(z,p,tot?'ein.dead.ersatz':'ein.ohne',{a:w});return true}
 ende(z,p,tot?'ein.dead.aus':'ein.nobody',{a:w});return false}
function schwach(z,w){var m=mann(z,w);return !m||m.hp!=null&&m.hp<WUND}
function hatErsatz(z,p){var d=heute(z),von=Math.max(d,p.ab);return p.ersatz.some(function(e){return frei(z,e,von,p.heim,p).ok})}
function eigeneZuege(z,p){var C=T();return feld(z).plaene.filter(function(x){if(x===p||x.st!==1||x.karte===1||!x.zug)return false;var s=C.stand(z,x.q);return !s||s.zu!=='fertig'}).length}

// ── Schritt: Vorbereitung ──
// Führt die laufende Saison diesen Zug noch?
function inSaison(z,q){var S=z.ma&&z.ma.saison;return !!S&&Array.isArray(S.zuege)&&S.zuege.some(function(f){return f&&f.q===q})}
function vor(z,p){var C=T();if(p.karte&&C.AUS)return;var d=heute(z),t=holeT(z,p),i,f,w,spaet=0;if(p.s&&!inSaison(z,p.q)){ende(z,p,'ein.off');return}
 if(!t){if(C.AUS)return;if(d>p.tag)ende(z,p,'ein.gone');else if(p.fehlt==null)p.fehlt=d;else if(d-p.fehlt>=VERLOREN)ende(z,p,'ein.gone');return}delete p.fehlt;
 if(d>t.los){ende(z,p,p.rot==='skulls'?'ein.skulls':'ein.missed',p.wartet?{grund:p.wartet}:null);return}
 if((w=eigenerBefehl(z,p))!=null){delete p.alt[w];ende(z,p,'ein.player',{a:'m:'+w});return}
 // Ort oder Stufe anders als genannt
 if(t.k!==p.k||t.stufe!==p.stufe||t.weg!==p.weg){p.k=t.k;p.stufe=t.stufe;p.weg=t.weg;p.cd=-1;if(t.weg>p.weg0+WEG_MEHR){p.rot='moved';zeile(z,p,'ein.moved.ask')}else{if(p.rot==='moved')delete p.rot;zeile(z,p,'ein.moved')}}
 p.ab=Math.max(p.seit,basis(t));p.heim=heimTag(t);if(p.karte)p.tag=t.tag;
 // die Männer
 for(i=0;i<p.ids.length;i++){w=p.ids[i];if(!mann(z,w)&&pidVon(w)!=null){if(!ersetze(z,p,t,w,true))return;i=-1;continue}f=frei(z,w,d,d,p);if(f.ok){if(p.karte&&d>=p.ab&&schwach(z,w)){if(!ersetze(z,p,t,w,false))return;i=-1}continue}
  if(f.grund==='away'&&eigenerZug(z,w,p)){if(d<p.ab)continue;if(d<t.los){spaet=1;continue}if(!ersetze(z,p,t,w,false))return;i=-1;continue}      // noch auf einem anderen Zug von Quintus
  if(f.grund==='away'){ende(z,p,'ein.player',{a:w});return}      // der Spieler hat ihn selbst losgeschickt
  if(f.grund==='hurt'&&(f.bis!=null?f.bis<=t.los:d<p.ab&&!hatErsatz(z,p))){if(f.bis>p.ab)p.ab=f.bis;if(p.bett!==(f.bis||0)){p.bett=f.bis||0;p.cd=-1;zeile(z,p,'ein.rest',{a:w,bis:f.bis})}continue}      // liegt, ist aber rechtzeitig gesund (oder es ist noch Zeit und kein Ersatz da)
  if(f.grund==='hurt'||f.grund==='unfit'||d>=p.ab){if(!ersetze(z,p,t,w,false))return;i=-1}}
 if(p.cd!==d){var r=rechne(z,t,p.ids,d,p,p.ab);p.cd=d;p.ch=r.chance;p.teile=r.teile;
  try{halteAlle(z,p,d)}catch(e){}feld(z).n++}
 if(d<p.ab||p.rot==='moved')return;
 // Abreisetag: fünf Totenköpfe schickt er nicht
 if(spaet)return warte('fort');var c=chanceVon(z,t,p.ids,0);if(!c.unbekannt&&c.skulls===5){if(p.rot!=='skulls'){p.rot='skulls';zeile(z,p,'ein.skulls')}return}if(p.rot==='skulls'){delete p.rot;feld(z).n++}
 function warte(g){if(d<t.los){var rw=rechne(z,t,p.ids,d,p,d+1);p.teile=rw.teile;p.ch=rw.chance}if(p.wartet!==g){p.wartet=g;zeile(z,p,g==='zuege'?'ein.zuege':g==='eigen'?'ein.eigen':g==='turnier'?'ein.turnier':g==='early'?'ein.early':'ein.wartet',{grund:g})}}
 if(t.zug&&eigeneZuege(z,p)>=MAX_EIGEN)return warte('eigen');if(t.zug&&C.zuege(z).frei<1)return warte('zuege');
 var a=p.karte?schickKampf(z,p,t):C.meldeAn(z,{q:p.q,termin:t.id,ids:p.ids.slice(),plan:p});
 if(a.ok){delete p.wartet;p.st=1;p.los=d;p.gesagt=c.unbekannt?null:c.sieg;if(!c.unbekannt)p.ch={sieg:c.sieg,tod:c.tod,wort:c.wort,skulls:c.skulls,heute:p.ch&&p.ch.heute||null};zurueck(z,p);var s=C.stand(z,p.q);if(s&&s.heim>p.heim)p.heim=s.heim;
  p.teile=(p.teile||[]).filter(function(e){return e.art==='fight'||e.art==='home'});p.teile.unshift({art:'road',von:d,bis:Math.max(d,t.tag-1),k:'ein.teil.road'});if(!p.karte)try{halte(z,p,p.ids,d,p.heim)}catch(e){}zeile(z,p,'ein.road');return}
 if(a.grund==='late'){ende(z,p,'ein.missed');return}warte(a.grund==='zuege'?'zuege':a.grund==='busy'&&!a.wer?'turnier':a.grund==='early'?'early':String(a.grund||'phase').slice(0,20))}

// ── Gewöhnlicher Kampf: der vorhandene Befehl fremdKampf, gebaut im Weltkern (Felder wie kampfwahl.js befehl, ohne Tor: der Weg endet am Punkt der Stadt, wie bei termine-tr.js) ──
function saat(q,w,tag){var h=0x811c9dc5,i;for(i=0;i<q.length;i++)h=Math.imul(h^q.charCodeAt(i),0x01000193);h=h^w.seed^Math.imul(tag+1,0x9e3779b1);h=Math.imul(h^h>>>16,0x7feb352d);h=Math.imul(h^h>>>15,0x846ca68b);return(h^h>>>16)>>>0}
function befehlKampf(z,p,t){var w=welt(z),G=WG(),A=AP(),S=SU(),H=lade('AT3HAUSREGEL','hausregel.js'),v=null,o=null,ort='',c,x,b,hr;if(!w||!G||!G.ortPunkt||!A)return null;try{lade('AT3ORTSNAMEN','ortsnamen.js');ort=S.ortName(w,t.k)}catch(e){}try{v=A.von(w,t.k)}catch(e){}try{o=S.schule(w,t.k,0)}catch(e){}if(!v)return null;
 c=w.A.orte[t.k]&0xffffff;x=G.ortPunkt(w.seed,w.A,c%G.GW,(c/G.GW)|0);b={q:p.q,k:t.k,ort:String(ort||'').slice(0,80),gr:v.gr|0,x:((x[0]|0)%WX+WX)%WX,y:x[1]|0,ids:p.ids.map(pidVon),seed:saat(p.q,w,t.tag),s:0,gk:t.k,stufe:t.stufe,arena:String(v.name||'').slice(0,120),
  schule:String(o&&o.name||'').slice(0,120),gort:String(o&&o.ort||ort||'').slice(0,120),bes:'',hn:String(o&&o.name||'').slice(0,120)};if(t.sp!=null)b.spieltag=t.sp;try{hr=H&&H.von?H.von(w,t.k):0}catch(e){}hr=hr&&typeof hr==='object'?hr.nr:hr;if(ganz(hr,1,9))b.hr=hr;return b}
function schickKampf(z,p,t){var F=FA(),b=befehlKampf(z,p,t),m;if(!F||!b||!F.ARTEN.fremdKampf(b))return{ok:0,grund:'invalid'};F.befehl(z,'fremdKampf',b);m=z.gla.fa&&z.gla.fa.meld;return m&&m.q===p.q&&m.ok?{ok:1}:{ok:0,grund:m&&m.q===p.q&&m.grund==='busy'?'zuege':'invalid'}}

// ── Schritt: fort ──
function fort(z,p){var C=T(),d=heute(z);if(p.da!=null){if(!inSaison(z,p.q)||d-p.da>=VERLOREN)ende(z,p,'ein.home',p.geb?null:{ohne:1});return}var s=C.stand(z,p.q);
 if(!s){if(C.AUS)return;if(p.fehlt==null)p.fehlt=d;else if(d-p.fehlt>=VERLOREN||d>p.heim+VERLOREN)ende(z,p,p.karte===1&&!p.los?'ein.gone':'ein.lost');return}delete p.fehlt;p.los=p.los==null?d:p.los;
 if(s.heim!==p.heim&&s.zu!=='fertig'&&!(p.karte&&p.karte!==1&&s.zu!=='heim'&&s.heim<p.heim)){p.heim=s.heim;try{if(!p.karte)halte(z,p,p.ids,d,p.heim)}catch(e){}}
 if(s.erg&&!p.geb){var e=C.ergebnis(z,p.q);if(e)buche(z,p,e)}
 if(s.zu==='fertig'&&p.s&&p.tote&&inSaison(z,p.q)){p.ids=p.tote.slice();p.da=d;delete p.halt;zeile(z,p,'ein.home');return}      // Tote: der Plan bleibt mit ihnen allein still stehen, bis die Saison sie gebucht hat (wer daheim später stirbt, zählt nicht dazu)
 if(s.zu==='fertig')ende(z,p,'ein.home',p.geb?null:{ohne:1})}

// ── Notausschalter: Pläne in Vorbereitung ruhen, die Männer sind frei ──
function ruhe(z){var L=z.ma.plaene,i;for(i=0;i<L.length;i++)if(L[i].st===0&&!L[i].ruht){zurueck(z,L[i]);delete L[i].halt;L[i].ruht=1;z.ma.n++}}
function wecke(z,p){var C=T(),t=holeT(z,p),d=heute(z);delete p.ruht;if(!t||d>t.los){ende(z,p,'ein.missed');return}p.ab=Math.max(p.seit,basis(t));p.heim=heimTag(t);var h=halteAlle(z,p,d);if(!h.ok){ende(z,p,'ein.nobody',{a:h.wer});return}p.ids.forEach(function(w){uebe(z,p,t,w)});p.cd=-1}
function schritt(z){var m=z&&z.ma;if(!m||!z.gla||!Array.isArray(m.plaene)||!m.plaene.length)return;if(AUS){ruhe(z);return}var C=T();if(!C)return;
 var L=m.plaene.slice(),i,p;for(i=0;i<L.length;i++){p=L[i];if(m.plaene.indexOf(p)<0)continue;try{if(p.ruht){if(C.AUS)continue;wecke(z,p);if(m.plaene.indexOf(p)<0)continue}if(p.st===0)vor(z,p);else fort(z,p)}catch(e){p.fehler=(p.fehler|0)+1;if(p.fehler>=3)ende(z,p,'ein.gone')}}}

// ── Karte des Tageszettels: merken, was er sagte ──
function schick(z,w){var K=KR(),r=null,k=null;if(finde(z,w.q)||!einmal(z,'p:'+w.q))return{ok:0,grund:'doppelt'};try{r=K&&K.rat?K.rat(z):null}catch(e){}if(r&&Array.isArray(r.karten))k=r.karten.filter(function(x){return x&&x.id===w.karte})[0];
 if(!k||!wListe(k.wir,8)||!k.wir.length||k.sinn==='home')return{ok:0,grund:'gone'};var m=feld(z),d=heute(z);if(m.plaene.length>=MAX_PLAENE)return{ok:0,grund:'voll'};
 m.plaene.push({q:w.q,karte:1,sinn:k.sinn,ids:k.wir.slice(),ersatz:[],ziel:null,st:1,seit:d,tag:d,ab:d,heim:ganz(k.heim,d,1e9)?k.heim:d+1,ch:{sieg:k.sieg,tod:k.tod==null?null:k.tod,wort:'',skulls:k.skulls},gesagt:k.sieg});m.n++;return{ok:1}}

// ── Befehle ──
var ARTEN={
 maPlan:function(w){return !!w&&typeof w==='object'&&txt(w.q,40)&&txt(w.termin,40)&&(w.ids==null||wListe(w.ids,8)&&w.ids.length>=1)&&(w.ersatz==null||wListe(w.ersatz,4))&&(w.ziel==null||txt(w.ziel,40))},
 maAb:function(w){return !!w&&typeof w==='object'&&txt(w.q,40)&&txt(w.plan,40)},
 maStill:function(w){return !!w&&typeof w==='object'&&txt(w.q,40)&&(w.an===0||w.an===1||w.an===true||w.an===false)},
 maSchick:function(w){return !!w&&typeof w==='object'&&txt(w.q,40)&&txt(w.karte,60)}};
function befehl(z,art,w){if(AUS||!z||!z.gla||!ARTEN[art]||!ARTEN[art](w))return;var m=feld(z),r;
 if(art==='maPlan')r=start(z,{q:w.q,termin:w.termin,ids:w.ids,ersatz:w.ersatz,ziel:w.ziel});
 else if(art==='maAb')r=einmal(z,'c:'+w.q)?ab(z,w.plan):{ok:0,grund:'doppelt'};
 else if(art==='maStill'){if(einmal(z,'c:'+w.q)){m.still=w.an?1:0;r={ok:1}}else r={ok:0,grund:'doppelt'}}
 else r=schick(z,w);
 m.meld={q:w.q,art:art,ok:r.ok?1:0,grund:r.ok?'':String(r.grund||'')};if(r.wer)m.meld.wer=r.wer;m.n++}

// ── Auskunft ──
function liste(z){var L=z&&z.ma&&Array.isArray(z.ma.plaene)?z.ma.plaene:[];if(AUS)return[];return L.filter(function(p){return !p.ruht&&p.da==null}).map(function(p){return{q:p.q,termin:p.termin||null,ph:p.ph||null,tag:p.tag,ids:p.ids.slice(),ersatz:(p.ersatz||[]).slice(),ziel:p.ziel==null?null:p.ziel,karte:p.karte===1?1:p.karte?kopie(p.karte):0,
  zu:p.st?'weg':'vor',ab:p.ab,heim:p.heim,teile:kopie(p.teile||[]),chance:p.ch?kopie(p.ch):{unbekannt:1},rot:p.rot||'',wartet:p.wartet||'',zeile:p.zeile?kopie(p.zeile):null}})}
function akte(z,id){var a=z&&z.ma&&z.ma.akte&&z.ma.akte[id];return a?kopie(a):{kaempfe:0,siege:0,gesagt:0,gold:0,ruhmVor:0,tot:0,schwer:0,n:0,gew:0}}
function treffer(z){var t=z&&z.ma&&z.ma.treffer,L=Array.isArray(t)&&t.length===10?kopie(t):leer().treffer;return{m:L.slice(0,5),t:L.slice(5)}}
function zeilen(z){return z&&z.ma&&Array.isArray(z.ma.zeilen)?kopie(z.ma.zeilen):[]}
var RAT={tag:-1,n:0};
function schluessel(z){var m=z&&z.ma;return m?heute(z)+':'+(m.n|0):''}
function meld(z){var m=z&&z.ma,d=heute(z);if(!m)return null;if(RAT.tag!==d){RAT.tag=d;RAT.n=0;try{var K=KR(),r=K&&K.rat&&!AUS?K.rat(z):null;RAT.n=r&&Array.isArray(r.karten)?r.karten.length:0}catch(e){}}
 var L=liste(z);return{tag:d,karten:RAT.n,plaene:L,warnung:L.filter(function(p){return p.rot}).length,still:m.still?1:0,zeilen:zeilen(z),meld:m.meld?kopie(m.meld):null}}

var KANN=1,P={WARTE_KAMPF:WARTE_KAMPF,WUND:WUND,PUFFER:PUFFER,MAX_SPIELER:MAX_SPIELER,MAX_PLAENE:MAX_PLAENE,MAX_EIGEN:MAX_EIGEN,MAX_BYTES:MAX_BYTES,ARTEN:ARTEN,wer:wer,plan:plan,start:start,ab:ab,liste:liste,akte:akte,treffer:treffer,zeilen:zeilen,schritt:schritt,befehl:befehl,
 schluessel:schluessel,meld:meld,stand:stand,ausStand:ausStand,abdruck:abdruck,aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
// 1 = gewöhnliche Kämpfe gehen hier wirklich: nicht abgeschaltet und der Weltgenerator ist da (im Spiel immer; ohne ihn gibt es keine Arena, zu der jemand fahren könnte)
Object.defineProperty(P,'KARTE',{enumerable:true,get:function(){return KANN&&!AUS&&(root.AT3WG||typeof globalThis!=='undefined'&&globalThis.AT3WG)?1:0},set:function(v){KANN=v?1:0}});
if(NODE)module.exports=P;else root.AT3EINSATZ=P;
})(typeof self!=='undefined'?self:this);
