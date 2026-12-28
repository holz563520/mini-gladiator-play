// WAS DIE DATEI TUT: Der Quest-Kern der Geschichte „The Ten Creditors“ (AT3 Schritt BO0, BOSSE_FAHRPLAN.md; self.AT3BOSSQUEST). Reihenfolge der zehn Bosse, Zustände, Fristen, Pausen, Fäden,
// Unantastbare, letzte Rettung, unbenutzte Kampforte, jede Buchung genau einmal. Nur Rechnung im Weltkern, keine Oberfläche (BO3), keine Kämpfe (BO4a, BO4b), keine Bosse (BO10 bis BO19).
//
// Ein Boss meldet sich selbst an (bossquest/<id>.js, geladen erst, wenn er dran ist und in daten/bossquest.json da:1 steht):
//  melde({id, nr 0–9, frist (Tage ab offener Seite, mindestens 1), raetsel (Art aus raetsel.js) oder nichts, kontakt(z) → kleine Angaben für den Auftritt,
//   wege:[{id, geht(z) → true oder Grund als Text, schritte:[Kennung | {id, ort, hart, raetsel}], kampf(z) → Kampfform (Schnittstelle BO4a, ort = Wunschort), zugabe(z) → kleine Angabe, hart, gerade}],
//   gefahr(z, kandidaten) → null oder {pid, was:'tot'|'verletzt'|eigenes, tage, abwehr:[Schritt oder Weg], ursache, rettung:[{id, gold, geht(z), tu(z,pid)}]},
//   freiwillig: tat(z,tat,daten) → false lehnt ab · schlag(z,pid,was) für ein eigenes „was“ (z. B. die Hand) · verpasst(z) Folge einer verpassten Frist})
//  Genau ein Weg oder mehr trägt gerade:1: Er geht immer, wird nie gesperrt, geht(z) wird dort nicht gefragt. Alle Funktionen lesen nur, buchen dürfen zugabe, tu, schlag und verpasst; sie laufen je genau einmal.
//
// Spielstand z.bq (entsteht erst, wenn es den ersten Boss wirklich gibt): {v, nr, id, st, tag, frist, weg, r, opfer, orte, faden, fertig, pause, dran, schuld, buch}.
//  st 0 wartet · 1 Kontakt · 2 Seite offen · 3 Vorbereitung · 4 Kampf fällig · 5 Folge zeigen. tag = Spieltag des letzten Wechsels, frist und r.gef.bis = Ticks, pause = frühester Spieltag des nächsten Kontakts.
//  r = {mal, zu:[gesperrte Wege], tat:[erledigt], ort:{Schritt: Ort}, gef, gz, k, kt, aus, zug, schutz}. gz 1 = Gefahr dieses Bosses ist für immer erledigt (abgewendet oder eingetreten), auch bei seiner Rückkehr.
//  gef = {pid, was, ab, bis, st, mild, urs, abw}: st 1 angekündigt · 2 die letzte Frage steht offen · 3 ausgeschlagen, tritt ein, sobald erlaubt. kt = Tick, an dem der Kampf begann.
// q in allen Befehlen = Kennung dieses Anlaufs („Nummer.Anlauf“, steht in daten(z).q); ein Befehl mit alter Kennung ändert nichts. Antwort in daten(z).meld {n, art, q, ok, grund}.
//  bqGesehen {q}  Kontakt → Seite, Folge → warten · bqWeg {q, weg}  auch wechseln, solange nicht gekämpft wird · bqTat {q, tat, daten:{ok 0|1, hart 0|1, …}}  ok 0 = misslungen, der Weg ist zu (gerader Weg: noch einmal)
//  bqRaetsel {q, antwort}  falsch = Weg zu · bqRettung {q, id}  0 = ausgeschlagen · bqRuf {q}  den Nächsten sofort · bqKampf {q, k}  (Zusatz) Kampf beginnt: Die Frist steht höchstens einen Tag still, die Unantastbaren
//  werden neu bestimmt; erst danach den Kampf bauen · bqErgebnis {q, k, sieger, einheiten, boss, wk}  k aus daten(z).kampf.k
// ZUSÄTZE aus BO10 (freiwillig, für alle Bosse): Schritt {…, frei:1} = nicht nötig: Der Kampf ist auch ohne ihn fällig; einmal verloren, ist nur dieser Schritt zu (r.zu „weg/schritt“).
//  Schritt {…, form(z)} → was das Fenster dafür braucht (bossquest/ablauf.js), steht in daten(z).wege[].schritte[].form, nur beim gewählten Weg und solange er offen ist.
//  bqTat {q, tat, ort, daten, kampf:{sieger, einheiten, wk}}: Vorbereitung mit echtem Kampf, ort = Kennung seines Kampforts. Die eigenen Leute werden gebucht wie nach dem Bosskampf, genau einmal, Geschützte ebenso.
//  bqErgebnis {…, wahl:{…}} · Boss: danach(z, {was:'kampf'|Schritt, sieger, ok, daten, wahl, leute:[{pid, name, unten, tot}]}, zahle(n)) → nichts oder kleine Angabe, kommt zu daten(z).zugabe. Läuft je Kampf und Schritt genau
//  einmal nach der Buchung und vor der Folge, darf buchen; zahle(n) nimmt Gold, fehlendes wird angeschrieben. Die Truhe des Bosses (NG6) geht mit jedem Sieg auf.
// ZUSÄTZE aus BO11 (freiwillig, für alle Bosse): vorlauf:Tage = so lange steht vor dem ersten Kontakt schon etwas vor dem Tor (z.bq.vl = Tag, an dem er dran kam) · tor(z) → was dort steht, kommt als daten(z).tor ins Fenster;
//  nach dem Sieg gilt z.bq.tor (Liste von Kennungen, setzt zugabe), bis die geschenkte Hilfe verbraucht ist · hinweise(z) → geschenkte Hilfen für sein Rätsel.
//  Rätselschritt {…, raetsel:1, neu:1}: falsch geraten sperrt den Weg nicht, am nächsten Spieltag steht ein neues Rätsel da (r.rv Fehlversuche, r.rt Tag + 1 des letzten). Mit falsch(z, {pid, wahl}, zahle) braucht
//  bqRaetsel den Mann (pid), der hingeht; liegt er falsch, steht die Frage offen (r.rp, daten(z).rstand.offen), bis bqFalsch {q, wahl} sie genau einmal bucht. Wer sie offen lässt, dem bucht das Ende des Anlaufs 'run'.
//  bqHilfe {q}: Crispins Bettler (faden.bettler) schenken einmal einen Hinweis in einem späteren Rätsel (r.rh), danach ist der Faden 0 und das Tor leer.
// ZUSÄTZE aus BO13 (freiwillig, für alle Bosse): Boss {turnier:n} = vor dem Endkampf stehen n Runden, die Kampfform hat dann art 'turnier'. Ein Mann trägt alles, Wunden bleiben.
//  r.tu = {m: sein pid, n: gewonnene Runden, pf: 1 = schon verbunden}, entsteht mit der ersten Runde. bqRunde {q, k, sieger, einheiten, wk}: eine Runde, gebucht wie der Bosskampf, genau einmal; danach neues k am selben Ort.
//  Verloren oder tot = der Anlauf ist verloren (st 5). bqErgebnis gilt erst nach n Runden, vorher nur als Aufgeben (sieger -1, keine einheiten; endet wie „yield“). bqPflege {q, k, pid, gv, g, hp, ruht} einmal je Turnier zwischen den Runden (wie trPflege).
//  danach(z, {was:'runde', n, …}) nach jeder Runde. Über Nacht heilt er nicht, solange das Turnier läuft (heilung, gerufen von kern.js), und der Weg lässt sich nicht mehr wechseln.
//  Schritt {ort: Funktion(z)} → Wunschort oder '' (keiner nötig).
// ZUSÄTZE aus BO14 (freiwillig, für alle Bosse): Schritt {…, wieder:1} = verloren sperrt den Weg nicht, neuer Versuch an einem anderen Ort (für Pflichtangriffe) · vorbote:1 = daten(z).vor zählt die Tage des Vorlaufs (Zeile im Tagesbericht).
//  z.bq.fort = pid eines Verschleppten: verschleppe(z,pid) schickt ihn fort (personen.js A_FORT, angriffzug.js weg kennt ihn, darum überall „away“, kein Training), heim(z) holt ihn zurück, fort(z) → pid oder 0. Mit dem Sieg über
//  den Boss kommt er immer heim. Ohne diesen Kern oder ohne die Datei des Bosses gilt niemand als fort, nach dem Laden ist er dann daheim. daten(z).fort = {pid, name}.
// ZUSÄTZE aus BO12 (freiwillig, für alle Bosse): Schritt {…, gemein:1} = Pflicht auf mehreren Wegen, einmal erledigt gilt er nach einem Wechsel auch dort; misslungen sperrt er nie den Weg, es gibt einen neuen Ort und noch einen Versuch ·
//  stunde(z, u, {daheim(pid), anders()}) läuft je Spielstunde, solange er da ist (st 1 bis 4), darf buchen · heim(z) → kleine Angabe, kommt als daten(z).heim ins Fenster · eigene ganze Zahlen ab 1 je Anlauf: r.bp (Mann), r.bt und r.bn (Tag + 1).
// ZUSÄTZE aus BO15 (freiwillig, für alle Bosse): Rätselschritt ohne neu:1 und Boss mit falsch(z, {pid, wahl:'gleich'}): Falsch geraten bucht sofort, der Weg ist zu, danach wird gleich nach einer Gefahr gefragt (gefahr) ·
//  darf(z,pid) → false: Dieser Mann geht nicht hin (Grund 'who') · Rätselschritt {…, form(z)} wie bei den anderen Schritten · zehrt(z,{pid,rest}) stündlich, solange die Gefahr läuft; der Bedrohte heilt dann über Nacht nicht (heilung) ·
//  uhr:1 = daten(z).uhr, die Frist des Bedrohten steht im Ludus immer da (bossquest/gift-uhr.js). r.zug nach einem Todesfall trägt den Namen (wer).
//  faden.gegengift: rettet genau einmal einen eigenen Mann, der in irgendeinem Kampf verblutet oder an Gift stirbt (gegengift, gerufen von kampfanschluss.js zurueckschreiben, also vor jeder Buchung). z.bq.gr = {pid, tag}, daten(z).gerettet.
// ZUSÄTZE aus BO16 (freiwillig, für alle Bosse): Boss {anfang(z)} läuft genau einmal je Anlauf beim ersten Kontakt und darf buchen.
//  z.bq.pf = {von, s, pid, fest, name}: ein gestohlenes Stück der Waffenkammer liegt beim Boss (pfand(z, Kennung, Name) nimmt es, pfandDa(z) → Name oder ''). Es kommt IMMER zurück: am Ende jedes Anlaufs (schluss), nach
//  einer Niederlage, verpasster Frist oder Aufgeben mit Kratzern (nie unter 60 %), und mit der nächsten Spielstunde, wenn der Boss nicht mehr da ist (?bo16=0, unlesbarer Anlauf). Mit ?bo=0 gleich beim Laden. Wer es trug,
//  bekommt es wieder in die Hand. Die Folge nennt es als zugabe.extra {k:'pfand'|'pfandk', waffe}. · z.bq.mk = [Kennungen], was bei diesem Boss auch nach einer Niederlage gilt (merke, hat), leer mit dem Nächsten.
//  verletze(z, pid) = zehn Tage Bett. faden.pickles: Corvos Affe wohnt bei uns und stiehlt jeden Morgen etwas (z.bq.af, daten(z).affe {tag, gold}, Zeile im Tagesbericht)
// ZUSÄTZE aus BO17 (freiwillig, für alle Bosse): Weg {…, geheim:1} = steht nicht im Buch, nur der Boss selbst stellt ihn ein (BQ.befehl 'bqWeg' aus tu oder schlag); solange er läuft, gibt es keinen anderen.
//  begrabe(z, pid, ursache, ort, kampf) und verletze(z, pid) für danach und verpasst. faden.horn = Harl's Horn: eigene Hunde sind jeden Morgen ausgeruht (tiertraining.js).
// ZUSÄTZE aus BO18 (freiwillig, für alle Bosse): Boss {wache:{was, max, spaet, ort, uhr, form(z, n)}}: Die Gefahr „was“ kommt nachts und lässt sich mit Wachen aufhalten. bqWache {q, leute:[pid]} teilt sie vorher ein (r.wa, höchstens max; leer = keine),
//  bqNacht {q, sieger, einheiten, wk} bucht den Kampf, sobald die Nacht da ist (gef.st 2), genau einmal. Gewonnen = Gefahr für immer vorbei, verloren = sie tritt ein. Wer erst in der Nacht geweckt wird: höchstens spaet Mann. Die Wachen trainieren am
//  nächsten Tag nicht. daten(z).gefahr.art = echtes „was“, .wache = {leute, max, kampf}; der Ausweg {…, wache:1} geht nur über diesen Kampf · gefahr(z) darf bis (Tick, mindestens einen Tag voraus) statt tage nennen ·
//  schlag darf r.gz wieder auf 0 setzen: Dann folgt gleich die zweite Stufe derselben Gefahr (derselbe Mann) · laesstfrei:1 = ein Verschleppter kommt mit jedem Ende des Anlaufs heim, auch nach Niederlage und Frist ·
//  todtat:'<Kennung>' = kommt ins Buch der Taten, wenn der Bedrohte stirbt · daten(z).vorbei = die Gefahr dieses Bosses ist erledigt. faden.duchess: Gorbs Sau wohnt bei uns, jeden Morgen 2 Gold.
// ZUSÄTZE aus BO19 (freiwillig, für alle Bosse): Boss {holt:1} = wer mit gefahr bedroht ist, sitzt gleich beim Boss (verschleppe), sobald er daheim ist, nie bei bloßer Verletzung · gefahr(z, kandidaten, {daheim(pid)}) ·
//  freibrief(z, pid): z.bq.fb = [pid], höchstens zehn; diesen Mann sucht sich kein Boss mehr als Opfer aus (daten(z).frei = [{pid, name}]). faden.tidy: Malchus' Gehilfe fegt unseren Hof, jeden Morgen 3 Gold.
// Niederlage, falscher Weg und verpasste Frist enden nie die Geschichte: Er geht (st 5) und kommt nach „pause“ Tagen mit r.mal + 1 wieder, stark wie vorher.
// Gefahr außerhalb der Kämpfe: 1 mindestens einen ganzen Tag vorher angekündigt · 2 abwendbar durch abwehr, Rettung oder Sieg · 3 höchstens ein Mann je Boss · 4 unter „maenner“ Gesunden steht alles still, auch die Frist ·
//  5 nur Spielzeit zählt, Zeit ohne diesen Kern (Notausschalter) auch nicht · 6 kein Gebäude, kein Lager. Vor dem Schlimmsten steht immer die letzte Frage (daten(z).frage; BO3 hält dafür die Uhr an): ohne Antwort passiert
//  nichts. Darin ist stets ein Ausweg ohne Gold („yield“: er hat gewonnen und geht) und einer mit Gold; fehlt Gold, steht der Rest in bq.schuld und wird beglichen, sobald er ganz da ist.
// geschuetzt(z) → {leute, tiere}: die drei Stärksten, die drei mit der größten Anlage, alle Supertalente (g.potential, r.so), je Tierart Stärkste und Talentierteste, jede Sorte, die es nur einmal gibt.
//  Nie Opfer; wird ein Bedrohter inzwischen geschützt oder sind alle geschützt, wird aus dem Schlimmsten eine Verletzung mit zehn Tagen Bettruhe. Meldet ein Kampf ihn trotzdem tot oder ohne Glied, gilt das hier nicht.
// ort(z, art) → {id, von:'karte'|'betrieb'|'platz', x, y, tage, bio, ersatz, wieder}: gewünschter Ort, sonst der nächste unbenutzte in Reichweite. Verbraucht erst, wenn dort gekämpft wurde. Erst wenn alle verbraucht sind,
//  kommt der am längsten zurückliegende noch einmal (wieder:1), sonst gäbe es nach sehr vielen Niederlagen eine Sackgasse.
// Kosten: ohne Boss nichts als ein Blick je Spielstunde; sonst höchstens die eigenen Leute. Die Umgebung (Biome in Reichweite) einmal je Welt und Platz. Nichts wächst mit der Welt.
// Notausschalter ?bo=0, ?bo0=0: keine Rechnung, keine Befehle, keine Meldung, Außenposten wie vorher; der Stand bleibt liegen.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]bo0?=0(?![0-9])/.test(Q);
var TAG=12000,STUNDE=500,MORGEN=3000,WX=614400,A_ARENA=11,A_FORT=14,M31=2147483647,MAXM=12,BUCH=16,MAX_GEF=60,MAXJ=2000;
var AUS16=/[?&]bo16=0(?![0-9])/.test(Q),AUS18=/[?&]bo18=0(?![0-9])/.test(Q),AUS19=/[?&]bo19=0(?![0-9])/.test(Q);
var FAD=['molar','bettler','esel','gegengift','richter','karren','pickles','horn','duchess','tidy'],GEHT=['sieg','verloren','frist','yield','kerker'];
function mod(g,f){if(root[g])return root[g];if(GEH[g]===1)return null;try{if(NODE)return require('./'+f);if(typeof root.importScripts==='function'){GEH[g]=1;root.importScripts(f+Q)}}catch(e){GEH[g]=1}return root[g]||null}
function PERS(){return mod('AT3PERS','personen.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function KER(){return mod('AT3KERKER','kerker.js')}
function KA(){return mod('AT3Kampf','kampfanschluss.js')}
function TOB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function KH(){return mod('AT3KH','krankenhaus.js')}
function TT(){return mod('AT3TIERTRAINING','tiertraining.js')}
function TI(){return mod('AT3TIERE','tiere.js')}
function HU(){return mod('AT3HAHNHOF','hahn/hahnhof.js')}
function KPF(){return mod('AT3KOEPFE','koepfe.js')}
function CH(){return mod('AT3CHANCE','kampfchance.js')}
function WG(){return mod('AT3WG','weltgen.js')}
function AZ(){return mod('AT3ANGRIFFZUG','angriffzug.js')}
function TRO(){return mod('AT3TROPHAEEN','trophaeen.js')}      // BO1
function BEU(){return mod('AT3BEUTE','beute.js')}
function RAE(){return mod('AT3RAETSEL','raetsel.js')}      // BO5
var DAT=null;
function D(){if(DAT)return DAT;if(NODE)return DAT=require('./daten/bossquest.json');var x=new XMLHttpRequest();x.open('GET','daten/bossquest.json'+Q,false);x.send();return DAT=JSON.parse(x.responseText)}
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&!!s&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function klein(x,n){try{var s=JSON.stringify(x);return s===undefined?null:s.length<=(n||MAXJ)?JSON.parse(s):null}catch(e){return null}}
function tagVon(z){return Math.floor(z.tick/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function seed(z,s){return mix((z.wg?z.wg.seed>>>0:z.seed>>>0)^hash(s))||1}
function warne(e){if(root.console)root.console.warn('BO0',e)}
function ruf(f,sonst){try{return f()}catch(e){warne(e);return sonst}}

// ── Bosse ──
var BOSS={},VERS={};
function melde(b){
 if(!obj(b)||!txt(b.id,40)||!ganz(b.nr,0,9)||!Array.isArray(b.wege)||!b.wege.length||!ganz(b.frist,1,60))throw new Error('Boss unvollständig: '+(b&&b.id));
 var da={},gerade=0;b.wege.forEach(function(w){if(!obj(w)||!txt(w.id,40)||eigen(da,w.id)||!Array.isArray(w.schritte)||typeof w.kampf!=='function')throw new Error('Weg unvollständig: '+b.id+'/'+(w&&w.id));da[w.id]=1;if(w.gerade)gerade++;
  var s={};w.schritte.forEach(function(x){var k=typeof x==='string'?x:x&&x.id;if(!txt(k,40)||eigen(s,k))throw new Error('Schritt unvollständig: '+b.id+'/'+w.id);s[k]=1})});
 if(!gerade)throw new Error('Der gerade Weg fehlt: '+b.id);BOSS[b.id]=b;return b}
function eintrag(nr){return D().liste[nr]||null}
function bossDa(nr){var e=eintrag(nr);if(!e)return null;var b=BOSS[e.id];
 if(!b&&e.da&&(VERS[e.id]|0)<3){VERS[e.id]=(VERS[e.id]|0)+1;try{if(NODE)require('./bossquest/'+e.id+'.js');else if(typeof root.importScripts==='function')root.importScripts('bossquest/'+e.id+'.js'+Q)}catch(x){warne(x)}b=BOSS[e.id]}
 return b&&b.nr===nr?b:null}
function wegVon(b,id){for(var i=0;b&&i<b.wege.length;i++)if(b.wege[i].id===id)return b.wege[i];return null}
function schritte(w){return w.schritte.map(function(s){return typeof s==='string'?{id:s}:s})}
function sOrt(z,s){return typeof s.ort==='function'?ruf(function(){return s.ort(z)},''):s.ort}
function zaehltFertig(B,id){return B.fertig.some(function(f){return f.id===id})}
// Die zehn, solange die Geschichte läuft: keiner von ihnen führt einen Außenposten oder eine Karawane (beruechtigte.js)
function sperre(z){var B=z.bq;return AUS||!B||B.fertig.length>=10?[]:D().liste.map(function(e){return e.id})}

// ── Leute ──
function lebt(z,id){var r=z.gla&&z.gla.per[id];return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)}
function leute(z){return Object.keys(z.gla.per).map(Number).filter(function(id){return lebt(z,id)}).sort(function(a,b){return a-b})}
function gesunde(z){return leute(z).filter(function(id){return !z.gla.per[id].ruht})}
function daheim(z,id){var a=z.gla,c=z.per&&PERS().finde(z.per,id),T=a.ar&&a.ar.termin;return !!c&&c.auf!==A_FORT&&c.auf!==A_ARENA&&!(T&&T.ids.indexOf(id)>=0)&&!GLA().unterwegs(z,id)}
// Verschleppt (BO14): lebt, ist aber beim Boss
function fort(z){var B=z&&z.bq;return AUS||!B||!B.fort||!lebt(z,B.fort)||!bossDa(B.nr)?0:B.fort}
function wegbringen(z){var i=z.bq.fort,c=z.per&&PERS().finde(z.per,i);if(c&&c.auf!==A_FORT&&c.auf!==A_ARENA){PERS().los(z.per,c);c.auf=A_FORT;PERS().geh(z,c,z.gla.sx,z.gla.sy)}z.gla.per[i].fut=tagVon(z)}
function verschleppe(z,id){if(!lebt(z,id)||z.bq.fort)return false;z.bq.fort=id;wegbringen(z);z.gla.zaehler=(z.gla.zaehler|0)+1;anders(z);return true}
function heim(z){var i=z.bq.fort,c=i&&z.per&&PERS().finde(z.per,i);z.bq.fort=0;if(!i)return;if(c&&c.auf===A_FORT)PERS().los(z.per,c);if(z.gla.per[i])z.gla.per[i].fut=tagVon(z);z.gla.zaehler=(z.gla.zaehler|0)+1;anders(z)}
function kraft(z,id){return ruf(function(){return TOB().kampfwert(z.gla.per[id].g,true)||0},0)}
function vorn(L,f,n){return L.map(function(x,i){return[f(x),i,x]}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1]}).slice(0,n).map(function(e){return e[2]})}
function bestien(z){var L=[],T=TT(),A=TI()&&TI().D().arten;if(T&&(z.gla.wf||z.dwi))ruf(function(){T._tiere(z).forEach(function(o){var g=o.t&&A&&A[o.t.wa]?A[o.t.wa].gefahr|0:o.srt==='hund'?1:0,s=T.stufeVon(z,o.id);
  L.push({id:String(o.id),art:o.srt,sorte:o.sorte,kraft:g*10+(s==null?o.stufe:s),talent:o.stufe*10+g})})});
 if(z.gla.hu&&HU())ruf(function(){var d=HU().daten(z);(d&&d.haehne||[]).forEach(function(h){L.push({id:String(h.id),art:'hahn',sorte:h.hahn&&(h.hahn.rasse||h.hahn.breed)||'hahn',kraft:+h.wert||0,talent:+h.wert||0})})});
 return L}
function geschuetzt(z){if(!z||!z.gla)return{leute:[],tiere:[]};var L=leute(z),n=D().schutz,P={},V={},G={},S={},p=z.gla.per;
 vorn(L,function(i){return kraft(z,i)},n).concat(vorn(L,function(i){return +p[i].g.potential||0},n),L.filter(function(i){return p[i].so==='super'||p[i].g.sortTag==='super'})).forEach(function(i){P[i]=1});
 var B=bestien(z);B.forEach(function(t){(G[t.art]||(G[t.art]=[])).push(t);var k=t.art+':'+t.sorte;(S[k]||(S[k]=[])).push(t)});
 for(var a in G)['kraft','talent'].forEach(function(f){V[vorn(G[a],function(t){return t[f]},1)[0].id]=1});for(var s in S)if(S[s].length===1)V[S[s][0].id]=1;
 return{leute:L.filter(function(i){return P[i]}),tiere:B.map(function(t){return t.id}).filter(function(i){return V[i]})}}

// ── Kampforte: keiner zweimal ──
var UM=null;      // {k, n:{Biom: [x, y]}, s, d} für den heutigen Platz
function um(x){return x<0?x+WX:x>=WX?x-WX:x}
// Biom an einem Punkt ohne das ganze Kartenstück, dieselbe Probe wie suchtrupp.js biom
var PP=new Int32Array(16),VV=new Int32Array(16);
function biom(G,sd,A,x,y){x=um(x);var i=Math.min(G.GH-1,Math.max(0,Math.floor(y/G.ZF)))*G.GW+Math.floor(x/G.ZF);if(G.N2B&&A.zon)G.zonenV(A,sd,x,y,VV);else G.neigung(A.tmp[i],A.feu[i],A.E[i],VV);G.punkt(sd,x,y,PP,0);return G.klasse(PP,0,VV,0,0,0)}
function umgebung(z){var a=z.gla,w=z.wg,A=w&&w.ans,G=WG(),k=(w?w.seed>>>0:'-')+':'+a.sx+':'+a.sy+':'+(a.orte||[]).length;if(UM&&UM.k===k)return UM;
 var U={k:k,n:{},s:null,d:null},R=0;(a.orte||[]).forEach(function(o){var p=[o[2],o[3]];if(o[1]===2||o[1]===4){if(!U.s)U.s=p}else if(!U.d)U.d=p});U.s=U.s||U.d;U.d=U.d||U.s;
 if(!G||!A||!A.E||!A.bio||!A.tmp||!A.feu)return U;      // Erde noch nicht da: nicht merken
 while(AZ().ticks((R+1)*G.ZF)<=D().weit*TAG)R++;var cx=Math.floor(a.sx/G.ZF),cy=Math.floor(a.sy/G.ZF),alle=13;
 function setz(b,x,y){if(!U.n[b]&&AZ().ticks(AZ().weit([a.sx,a.sy],[x,y]))<=D().weit*TAG){U.n[b]=[Math.round(x),Math.round(y)];alle--}}
 for(var q=0;q<=R&&alle>0;q++)for(var v=-q;v<=q;v++)for(var u=-q;u<=q;u++){if(Math.max(Math.abs(u),Math.abs(v))!==q)continue;var Y=cy+v;if(Y<0||Y>=G.GH)continue;var X=((cx+u)%G.GW+G.GW)%G.GW;if(A.E[Y*G.GW+X]<0)continue;
   var mx=X*G.ZF+512,my=Y*G.ZF+512;if(!U.n[2])for(var j=0;j<4;j++){var nx=X+[1,-1,0,0][j],ny=Y+[0,0,1,-1][j];if(ny>=0&&ny<G.GH&&A.E[ny*G.GW+(nx+G.GW)%G.GW]<0){setz(2,um(mx+[500,-500,0,0][j]),my+[0,0,500,-500][j]);break}}
   for(j=0;j<4;j++){var px=mx+(j%2?256:-256),py=my+(j>1?256:-256);setz(biom(G,w.seed>>>0,A,px,py),px,py)}}
 return UM=U}
function punkt(z,U,o,egal){var a=z.gla,p=null,h=[a.sx,a.sy],b=0;if(o.bei)p=o.bei==='heim'?h:o.bei==='dorf'?U.d:U.s;
 else o.bio.forEach(function(x){var q=U.n[x];if(q&&(!p||AZ().weit(h,q)<AZ().weit(h,p))){p=q;b=x}});
 if(p&&AZ().ticks(AZ().weit(h,p))>D().weit*TAG)p=null;
 if(!p){if(!egal)return null;p=h}var t=o.bei==='heim'?0:Math.round(AZ().ticks(AZ().weit(h,p))/TAG*10)/10;return{x:p[0],y:p[1],bio:b,tage:t}}
function ort(z,art,weg){if(!z||!z.gla)return null;var B=z.bq,O=D().orte,U=umgebung(z),voll={},i,o,p;(B?B.orte:[]).concat(weg||[]).forEach(function(k){voll[k]=1});
 function fertig(o,p,e,w){return{id:o.id,von:o.von,x:p.x,y:p.y,bio:p.bio,tage:p.tage,ersatz:e?1:0,wieder:w?1:0}}
 for(i=0;i<O.length;i++)if(O[i].id===art&&!voll[art]&&(p=punkt(z,U,O[i])))return fertig(O[i],p,0,0);
 var L=O.filter(function(x){return !voll[x.id]&&x.id!==art}).map(function(x){return[x.plan?1:0,seed(z,'ort:'+x.id+':'+(B?B.nr+':'+B.orte.length:'')),x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]});
 for(i=0;i<L.length;i++)if(p=punkt(z,U,L[i][2]))return fertig(L[i][2],p,1,0);
 if(L.length)return fertig(L[0][2],punkt(z,U,L[0][2],true),1,0);      // passt nichts mehr zur Gegend, zählt nur noch: unbenutzt
 for(i=0;B&&i<B.orte.length;i++){if(weg&&weg.indexOf(B.orte[i])>=0)continue;o=O.filter(function(x){return x.id===B.orte[i]})[0];if(o)return fertig(o,punkt(z,U,o,true),1,1)}
 return fertig(O[0],punkt(z,U,O[0],true),1,1)}
function verbraucht(B,o){if(!o)return;var i=B.orte.indexOf(o.id);if(i>=0)B.orte.splice(i,1);B.orte.push(o.id)}
function vergeben(B){var L=[],o=B.r.ort;for(var k in o)L.push(o[k].id);if(B.r.k)L.push(B.r.k.ort.id);return L}

// ── Stand ──
function rNeu(mal,gz){return{mal:mal,zu:[],tat:[],ort:{},gef:null,gz:gz?1:0,k:null,kt:0,aus:'',zug:null,schutz:[]}}
function neu(z){return{v:1,nr:0,id:D().liste[0].id,st:0,tag:tagVon(z),frist:0,weg:'',r:rNeu(1,0),opfer:0,orte:[],faden:{molar:0,bettler:0,esel:0,gegengift:0,richter:0,karren:0,pickles:0,horn:0,duchess:0,tidy:0,hart:[]},fertig:[],pause:tagVon(z),dran:z.tick,kn:0,schuld:0,buch:{erledigt:{}}}}
function anders(z){z.bq.n=(z.bq.n|0)+1}
function wechsel(z,st){var B=z.bq;B.st=st;B.tag=tagVon(z);anders(z)}
function kennungQ(B){return(B.nr+1)+'.'+B.r.mal}
function ende(B){return B.fertig.length>=10}
function hart(B,k){if(B.faden.hart.indexOf(k)<0&&B.faden.hart.length<60)B.faden.hart.push(k)}

// ── Ablauf ──
function kontakt(z){var b=bossDa(z.bq.nr);if(b&&b.anfang)ruf(function(){b.anfang(z)});wechsel(z,1)}
// ── Gestohlenes Stück (BO16) ──
function pfand(z,id,name){var B=z.bq,W=WAF(),s=W&&!W.AUS&&z.wk&&W.stueck(z,id),t;if(!s||B.pf)return false;t=W.traeger(z)[id];if(t&&W.gesperrt(z,t[0]))return false;
 var P={von:B.id,s:kopie(s),pid:t?t[0]:0,fest:z.wk.fest[id]|0,name:String(name||'').slice(0,80)};if(!W.raus(z,id))return false;B.pf=P;z.gla.zaehler=(z.gla.zaehler|0)+1;return true}
function pfandDa(z){return z.bq&&z.bq.pf?z.bq.pf.name||'your weapon':''}
function pfandZurueck(z,B,kratzer){var P=B.pf,W=WAF(),s,id,m;if(!P||!W||!z.wk||W.AUS)return'';s=kopie(P.s);if(kratzer){m=s.maxDurability||1;s.durability=Math.min(s.durability,Math.max(m*D().kratzer[0]/100,s.durability-m*D().kratzer[1]/100))}
 delete B.pf;id=W.rein(z,s);if(id&&P.pid&&lebt(z,P.pid))W.gib(z,P.pid,id);if(id&&P.fest&&lebt(z,P.fest))W.festhalten(z,id,P.fest);if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1;return P.name}
function merke(z,k){var L=z.bq.mk||(z.bq.mk=[]);if(L.indexOf(k)<0&&L.length<10)L.push(k)}
function hat(z,k){return !!(z.bq.mk&&z.bq.mk.indexOf(k)>=0)}
// Pickles (BO16): einmal je Morgen, fest aus Seed und Tag. Meistens bestiehlt er andere
function affe(z){var B=z.bq,A=D().affe,h=seed(z,'pickles:'+tagVon(z)),n=h%100<A.uns?-Math.min(z.bau?Math.max(0,z.bau.gold|0):0,A.weg[0]+(h>>>8)%(A.weg[1]-A.weg[0]+1)):A.her[0]+(h>>>8)%(A.her[1]-A.her[0]+1);
 if(z.bau&&n){z.bau.gold+=n;z.bau.zaehler=(z.bau.zaehler|0)+1}B.af={tag:tagVon(z),gold:n};anders(z)}
function oeffnen(z,b){var B=z.bq;B.frist=z.tick+b.frist*TAG;B.r.schutz=geschuetzt(z).leute;wechsel(z,2);droht(z,b)}
// Wer ist in Gefahr? Nie ein Geschützter; sind alle geschützt, droht nur eine Verletzung
function droht(z,b){var B=z.bq,r=B.r;if(r.gz||r.gef||!b.gefahr)return;var L=leute(z),S=geschuetzt(z).leute.concat(r.schutz,B.fb||[]),K=L.filter(function(i){return S.indexOf(i)<0}),mild=!K.length,W=mild?L:K;if(!L.length)return;
 var g=ruf(function(){return b.gefahr(z,W.slice(),{daheim:function(i){return daheim(z,i)}})},null);if(!obj(g))return;var ge=W.filter(function(i){return !z.gla.per[i].ruht}),X=ge.length?ge:W,pid=W.indexOf(g.pid)>=0?g.pid:X[seed(z,'opfer:'+kennungQ(B))%X.length];
 var tage=ganz(g.tage,1,60)?g.tage:b.frist,bis=ganz(g.bis,z.tick+TAG,z.tick+60*TAG)?g.bis:z.tick+tage*TAG;if(bis>B.frist)B.frist=bis;      // die Gefahr tritt nie nach der Frist ein, die Frist rückt mit
 r.gef={pid:pid,was:txt(g.was,20)?g.was:'tot',ab:z.tick,bis:bis,st:1,mild:mild?1:0,urs:txt(g.ursache,80)?g.ursache:'Schwere Verletzungen',abw:(Array.isArray(g.abwehr)?g.abwehr:[]).filter(function(s){return txt(s,40)}).slice(0,12)};
 B.opfer=pid;anders(z);hole(z,b)}
// BO19: Der Bedrohte sitzt bis zum Ende beim Boss
function hole(z,b){var B=z.bq,g=B.r.gef;if(b.holt&&g&&g.st<3&&!g.mild&&!B.fort&&lebt(z,g.pid)&&daheim(z,g.pid))verschleppe(z,g.pid)}
function freibrief(z,i){var L=z.bq.fb||(z.bq.fb=[]);if(lebt(z,i)&&L.indexOf(i)<0&&L.length<10){L.push(i);anders(z)}}
function gebannt(z,fuerImmer){var B=z.bq;if(B.r.gef&&fuerImmer)B.r.gz=1;delete B.r.wa;B.r.gef=null;B.opfer=0;anders(z)}
function dazu(B,x){if(obj(x))B.r.zug=Object.assign(B.r.zug||{},x)}
// Dieser Anlauf ist vorbei
function schluss(z,aus){var B=z.bq,sieg=aus==='sieg'||aus==='kerker',pn=B.pf?pfandZurueck(z,B,!sieg):'';if(pn){B.r.zug=B.r.zug||{};B.r.zug.extra=(B.r.zug.extra||[]).concat({k:sieg?'pfand':'pfandk',waffe:pn})}if(B.r.rp)falsch(z,bossDa(B.nr),'run');if(B.fort&&(bossDa(B.nr)||{}).laesstfrei)heim(z);delete B.r.wa;B.r.aus=aus;B.r.gef=null;B.opfer=0;B.r.k=null;B.r.ort={};B.r.kt=0;B.frist=0;wechsel(z,5)}
// Falsch geraten: was mit dem Mann geschieht, genau einmal (BO11)
function falsch(z,b,wahl){var B=z.bq,i=B.r.rp;B.r.rp=0;if(b&&b.falsch&&lebt(z,i))return ruf(function(){return b.falsch(z,{pid:i,wahl:wahl},function(n){if(ganz(n,1,1000000))zahle(z,n)})},false)!==false;return true}
function gesiegt(z,b,weg,w){var B=z.bq,e=eintrag(B.nr),W=wegVon(b,weg);if(zaehltFertig(B,B.id))return;if(B.fort)heim(z);B.fertig.push({id:B.id,tag:tagVon(z),weg:weg});
 var K=KER(),G=weg==='kerker'?null:w&&obj(w.boss)&&w.boss.id===B.id?w.boss:{id:B.id},o=B.r.k?B.r.k.ort.id:'';if(G&&K&&!K.AUS)ruf(function(){K.fange(z,Object.assign({},kopie(G),{tick:z.tick}),o)});
 var T=TRO();if(T&&T.gib)ruf(function(){T.gib(z,B.id,{tag:tagVon(z),von:e.name,ort:o})});
 if(BEU()&&BEU().truhe&&z.wk)ruf(function(){BEU().truhe(z,B.id,e.name,o)});
 if(W){if(W.hart&&!schritte(W).length)hart(B,B.id+':'+W.id);if(W.zugabe)dazu(B,klein(ruf(function(){return W.zugabe(z)},null)))}
 schluss(z,weg==='kerker'?'kerker':'sieg')}
function naechster(z){var B=z.bq,A=B.r,P=D().pause,sieg=A.aus==='sieg'||A.aus==='kerker',d=B.tag;B.weg='';
 if(sieg){if(ende(B)){B.st=0;B.id='';B.r=rNeu(1,0);B.tag=tagVon(z);anders(z);return}B.nr++;B.id=eintrag(B.nr).id;B.r=rNeu(1,0);delete B.vl;delete B.mk;B.pause=A.aus==='kerker'?tagVon(z):d+P}
 else{B.r=rNeu(Math.min(A.mal+1,9999),A.gz);B.pause=d+P}
 B.st=0;B.tag=d;anders(z)}      // tag bleibt der Tag des Ausgangs, davon zählt „spätestens nach zwölf Tagen“
// Eigene Kämpfe bisher: höchstens drei Mann je Kampf in der Arena, darum ein Drittel der Teilnahmen, mindestens die des Fleißigsten
function kaempfe(z){var s=0,m=0;leute(z).forEach(function(i){var c=z.gla.per[i].g.ch,n=c&&Array.isArray(c.z)?c.z[0]|0:0;s+=n;m=Math.max(m,n)});(z.tb&&z.tb.t||[]).forEach(function(e){var n=e&&Array.isArray(e.z)?e.z[0]|0:0;s+=n;m=Math.max(m,n)});return Math.max(m,Math.ceil(s/3))}
// Siegchance der drei Stärksten gegen den Grundwert des Bosses, zwischen den Stufen der Arena (kampfchance.js EICHUNG) ausgemittelt; null = unbekannt
var STUFEN=[14,24,40,56,76];
function chance(z,nr){var C=CH(),L=gesunde(z),b=eintrag(nr).basis,i=0;if(!C||!L.length)return null;var E=vorn(L,function(x){return kraft(z,x)},3).map(function(x){return z.gla.per[x].g});
 while(i<3&&STUFEN[i+1]<b)i++;return ruf(function(){var u=C.schaetze(E,i+1),v=C.schaetze(E,i+2);if(u.unbekannt||v.unbekannt)return null;var t=Math.max(0,Math.min(1,(b-STUFEN[i])/(STUFEN[i+1]-STUFEN[i])));return u.sieg+(v.sieg-u.sieg)*t},null)}
function reif(z,b){var B=z.bq,d=tagVon(z);if(d<B.pause)return false;if(B.r.mal>1)return true;if(b&&b.vorlauf&&(B.vl==null||d-B.vl<b.vorlauf))return false;if(d-B.tag>=D().spaet)return true;if(!B.fertig.length&&kaempfe(z)<D().kaempfe)return false;var c=chance(z,B.nr);return c!=null&&c*100>=eintrag(B.nr).ziel[0]-D().etwa}
function sitzt(z,id){var K=KER();return !!K&&K.hat(z,id)}
function gebunden(z,id){var K=KER();return !!K&&K.daten(z).unterwegs.indexOf(id)>=0}

// Letzte Rettung: immer mindestens ein Ausweg ohne Gold, der immer geht
function auswege(z,b){var B=z.bq,g=B.r.gef,e=eintrag(B.nr),L=[],da={},frei=false,gold=false;if(!g||g.st===3)return[];
 var R=b&&b.gefahr?ruf(function(){var x=b.gefahr(z,[g.pid]);return x&&Array.isArray(x.rettung)?x.rettung:[]},[]):[];
 R.forEach(function(x){if(!obj(x)||!txt(x.id,40)||eigen(da,x.id)||!ganz(x.gold||0,0,1000000))return;var ok=x.geht?ruf(function(){return x.geht(z)===true},false):true;da[x.id]=1;L.push({id:x.id,gold:x.gold||0,geht:ok?1:0,_:x});if(ok&&!x.gold)frei=true;if(ok&&x.gold)gold=true});
 if(!frei&&!eigen(da,'yield'))L.unshift({id:'yield',gold:0,geht:1,_:null});if(!gold&&e.gold&&!eigen(da,'pay'))L.push({id:'pay',gold:e.gold,geht:1,_:null});
 return L}
function rettung(z){var B=z&&z.bq;return !B||AUS?[]:auswege(z,bossDa(B.nr)).map(function(x){return{id:x.id,gold:x.gold,geht:x.geht}})}
function zahle(z,n){var B=z.bq,h=z.bau?Math.max(0,Math.min(n,z.bau.gold|0)):0;if(h){z.bau.gold-=h;z.bau.zaehler=(z.bau.zaehler|0)+1}B.schuld=Math.min(M31,B.schuld+n-h)}

function verletze(z,pid){var p=z.gla.per[pid],k=KH();if(!p)return;p.ruht=1;p.hp=Math.max(5,Math.min(p.hp==null?100:p.hp,40));p.gv=(p.gv|0)+1;if(k)ruf(function(){k.buche(z,{art:'beating',pids:[pid],tage:D().verletzt})});z.gla.zaehler=(z.gla.zaehler|0)+1}
function begrabe(z,i,e,urs,o,kampf){var a=z.gla,p=a.per[i],r=a.ar;if(!p)return;p.g.dead=true;if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:i,e:e||{},ursache:urs,ort:o,kampf:kampf,skulls:0});
 if(z.per&&PERS().finde(z.per,i))PERS().weg(z,i);delete a.per[i];if(r&&r.gef){r.gef.push({name:String(p.g.name||'?').slice(0,80),ursache:urs,tag:tagVon(z),kampf:kampf,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}a.zaehler=(a.zaehler|0)+1;
 var k=KPF();if(k&&(!z.kpf||k.stand(z.kpf)===undefined))z.kpf=k.ausStand(undefined,z)}      // ein leeres Köpfebuch übernimmt beim Laden Enthauptete aus dem Totenbuch: gleich hier, sonst liefe die Welt nach dem Laden anders
function eintritt(z,b){var B=z.bq,g=B.r.gef,i=g.pid,ge=geschuetzt(z).leute.concat(B.r.schutz).indexOf(i)>=0,wer=String(z.gla.per[i].g.name||'').slice(0,60);B.r.gz=1;B.r.gef=null;B.opfer=0;delete B.r.wa;
 if(g.mild||ge||g.was==='verletzt'||g.was!=='tot'&&typeof b.schlag!=='function')verletze(z,i);
 else if(g.was==='tot'){begrabe(z,i,null,g.urs,'The Ludus',eintrag(B.nr).name);if(b.todtat)hart(B,B.id+':'+b.todtat)}
 else{ruf(function(){b.schlag(z,i,g.was)});var p=z.gla.per[i];if(p){p.gv=(p.gv|0)+1;z.gla.zaehler=(z.gla.zaehler|0)+1}}
 if(B.fort===i&&(g.mild||ge||g.was==='tot')){if(lebt(z,i))heim(z);else B.fort=0}      // BO18
 B.r.zug={opfer:i,was:g.mild||ge?'verletzt':g.was,wer:wer};anders(z)}

function schritt(z){var a=z.gla;if(AUS||!a||!a.platz||z.tick%STUNDE)return;var B=z.bq,u=z.tick%TAG;
 if(!B){if(!bossDa(0))return;B=z.bq=neu(z);anders(z)}
 var luecke=z.tick-B.dran-STUNDE;B.dran=z.tick;if(luecke>0&&B.st>=2&&B.st<=4){B.frist+=luecke;if(B.r.gef)B.r.gef.bis+=luecke;if(B.r.kt)B.r.kt+=luecke;anders(z)}      // Zeit ohne diesen Kern zählt nicht
 if(B.schuld&&z.bau&&(z.bau.gold|0)>=B.schuld){z.bau.gold-=B.schuld;z.bau.zaehler=(z.bau.zaehler|0)+1;B.schuld=0;anders(z)}
 if(u===MORGEN&&typeof AT3KASSENBUCH!=="undefined")AT3KASSENBUCH.jetzt(z);      // FI1: Schuld (Ausgabe) und Geschenke am Morgen (Einnahme) getrennt ins Kassenbuch
 if(B.fort){if(!lebt(z,B.fort)){B.fort=0;anders(z)}else if(fort(z))wegbringen(z)}
 if(B.faden.pickles&&!AUS16&&u===MORGEN)affe(z);
 if(B.faden.duchess&&!AUS18&&u===MORGEN&&z.bau){z.bau.gold+=2;z.bau.zaehler=(z.bau.zaehler|0)+1}      // BO18
 if(B.faden.tidy&&!AUS19&&u===MORGEN&&z.bau){z.bau.gold+=3;z.bau.zaehler=(z.bau.zaehler|0)+1}      // BO19
 if(B.pf&&(B.st===0||B.pf.von!==B.id||!bossDa(B.nr))){pfandZurueck(z,B,false);anders(z)}
 if(ende(B)&&B.st===0)return;
 var b=bossDa(B.nr);if(B.st===5)return;
 if(sitzt(z,B.id)){if(b||B.st)gesiegt(z,b,'kerker',null);return}      // sitzt schon: Trophäe und Zettel nachreichen
 if(!b){if(B.st>=2){B.frist+=STUNDE;if(B.r.gef)B.r.gef.bis+=STUNDE}return}      // seine Datei ließ sich nicht laden: alles steht
 if(b.stunde&&B.st>=1&&B.st<=4)ruf(function(){b.stunde(z,u,{daheim:function(i){return daheim(z,i)},anders:function(){anders(z)}})});      // BO12
 if(B.st===0){if(b.vorlauf&&B.vl==null){B.vl=tagVon(z);anders(z)}if(u===MORGEN&&reif(z,b)&&!gebunden(z,B.id))kontakt(z);return}
 if(B.st===1){if(z.tick>=(B.tag+1)*TAG+u&&u===MORGEN)oeffnen(z,b);return}      // niemand hat hingesehen: Am nächsten Morgen liegt die Seite offen im Buch, erst ab da läuft die Frist
 droht(z,b);hole(z,b);var r=B.r,g=r.gef;
 if(r.kt){if(z.tick-r.kt<TAG){B.frist+=STUNDE;if(g){g.bis+=STUNDE;if(b.zehrt)anders(z)}return}}
 if(g){if(!lebt(z,g.pid)){gebannt(z,true);g=null}      // verkauft oder anderswo gefallen: kein zweiter an seiner Stelle
  else if(gesunde(z).length<D().maenner){B.frist+=STUNDE;g.bis+=STUNDE;if(b.zehrt)anders(z);return}      // nie der letzte: alles steht still
  else if(g.st===2){B.frist+=STUNDE;g.bis+=STUNDE;if(b.zehrt)anders(z);return}
  else if(g.st===3){if(daheim(z,g.pid)||B.fort===g.pid){eintritt(z,b);if(!r.gz)droht(z,b)}else{B.frist+=STUNDE;return}g=null}
  else if(b.zehrt&&(ruf(function(){b.zehrt(z,{pid:g.pid,rest:Math.max(0,g.bis-z.tick)})}),z.tick<g.bis));
  else if(z.tick>=g.bis){g.st=2;B.frist=Math.max(B.frist,z.tick)+STUNDE;anders(z);return}}
 if(z.tick>=B.frist&&!r.gef){if(b.verpasst)ruf(function(){b.verpasst(z)});schluss(z,'frist')}
 else if(B.st===4&&u===MORGEN)anders(z)}      // einmal am Tag neu melden: Kampfform und Unantastbare

// ── Kampf ──
function faellig(z,b,w){var B=z.bq,f=ruf(function(){return w.kampf(z)},null),wunsch=f&&(typeof f.ort==='string'?f.ort:f.ort&&f.ort.id)||'';B.kn=(B.kn|0)+1;var k=B.kn;B.r.k=null;B.r.k={k:k,seed:seed(z,'kampf:'+kennungQ(B)+':'+k),ort:ort(z,wunsch,vergeben(B))};wechsel(z,4)}
function kampf(z,b){var B=z.bq,K=B.r.k,w=wegVon(b,B.weg);if(B.st!==4||!K||!w)return null;var f=klein(ruf(function(){return w.kampf(z)},null),8000)||{},S=geschuetzt(z);
 f.k=K.k;f.seed=K.seed;f.ort=kopie(K.ort);f.schutz=S.leute.concat(S.tiere);if(!Array.isArray(f.schonen))f.schonen=[];return f}
function glieder(g){var L=[];for(var t in g&&g.body||{})if(g.body[t]&&g.body[t].missing)L.push(t);return L}
// Eigene Leute nach einem Kampf zurückschreiben, genau einmal je id → [{pid, name, unten, tot}] oder null (schon gebucht)
function buche(z,id,oid,kampf,w){var B=z.bq,a=z.gla,k={},pid={},sieg=w.sieger===0,S=geschuetzt(z).leute;
 leute(z).forEach(function(i){var p=a.per[i];if(p.g.id!=null){k[String(p.g.id)]=p;pid[String(p.g.id)]=i}});
 var gesehen={},heil=[],E=w.einheiten.filter(function(x){if(!eigen(k,x.key)||eigen(gesehen,x.key))return false;gesehen[x.key]=1;return true}).map(function(x){var i=pid[x.key],alt=k[x.key].g,g=x.g?kopie(x.g):null,tot=!!x.tot||!!(g&&g.dead),ab;
  if(S.indexOf(i)>=0){ab=g?glieder(g).filter(function(t){return glieder(alt).indexOf(t)<0}):[];if(tot||ab.length){heil.push(i);tot=false;if(g){delete g.dead;ab.forEach(function(t){g.body[t]=kopie(alt.body[t])});for(var t in g.body)if(!g.body[t].missing&&!(g.body[t].hp>1))g.body[t].hp=1;if(g.blood!=null)g.blood=Math.max(30,g.blood)}}}      // die Unantastbaren
  return{key:x.key,g:g,tot:tot,unten:!!x.unten||heil.indexOf(i)>=0,leben:+x.leben||0,verletzt:!!x.verletzt||heil.indexOf(i)>=0,schwer:!!x.schwer||heil.indexOf(i)>=0,verletzungen:Array.isArray(x.verletzungen)?x.verletzungen:[],ursache:tot&&txt(x.ursache,120)?x.ursache:'',toeter:x.toeter,waffe:x.waffe}});
 if(!KA().zurueckschreiben(B.buch,{id:id,ch:{z:z,art:'ueberfall',sg:w.sieger,w:w.einheiten,tag:tagVon(z),kampf:kampf,skulls:0,sieg:sieg}},{auftrag:id,sieger:w.sieger,zeit:0,einheiten:E},k))return null;
 var ks=Object.keys(B.buch.erledigt);ks.slice(0,Math.max(0,ks.length-BUCH)).forEach(function(x){delete B.buch.erledigt[x]});
 if(WAF()&&w.wk)ruf(function(){WAF().ausErgebnis(z,E.map(function(x){return pid[x.key]}),w,{ort:oid})});
 var L=E.map(function(x){return{pid:pid[x.key],name:String(k[x.key].g.name||'').slice(0,60),unten:x.unten?1:0,tot:x.tot?1:0}});
 E.forEach(function(x){var i=pid[x.key],p=a.per[i];if(!p)return;p.gv=(p.gv|0)+1;if(x.tot||p.g.dead){begrabe(z,i,x,x.ursache,oid,kampf);return}
  if(x.g){var hp=Math.round(x.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=x.schwer?1:0}if(heil.indexOf(i)>=0)verletze(z,i)});
 a.zaehler=(a.zaehler|0)+1;return L}
function danach(z,b,o){if(typeof b.danach!=='function')return;dazu(z.bq,klein(ruf(function(){return b.danach(z,o,function(n){if(ganz(n,1,1000000))zahle(z,n)})},null)))}
function ergebnis(z,b,w){var B=z.bq,K=B.r.k,L=buche(z,'bq'+kennungQ(B)+'.'+K.k,K.ort.id,'Fight with '+eintrag(B.nr).name,w),sieg=w.sieger===0;if(!L)return;verbraucht(B,K.ort);
 danach(z,b,{was:'kampf',sieger:w.sieger,ok:sieg?1:0,daten:{},wahl:klein(w.wahl)||{},leute:L});if(sieg)gesiegt(z,b,B.weg,w);else schluss(z,'verloren')}


// ── Turnier (BO13) ──
// Wer jetzt antritt: nur er selbst, ab der zweiten Runde immer derselbe → pid oder 0
function kaempfer(z,w){var B=z.bq,t=B.r.tu,L=w.einheiten,i=0;if(L.length===1)leute(z).forEach(function(x){if(String(z.gla.per[x].g.id)===L[0].key)i=x});return t&&t.m!==i?0:i}
function runde(z,b,w){var B=z.bq,K=B.r.k,pid=kaempfer(z,w),n=B.r.tu?B.r.tu.n:0,L,ok;if(!pid)return'who';if(z.gla.per[pid].ruht)return'hurt';if(!(L=buche(z,'bq'+kennungQ(B)+'.'+K.k,K.ort.id,'Tournament of '+eintrag(B.nr).name,w)))return'done';
 ok=w.sieger===0&&lebt(z,pid);B.r.tu={m:pid,n:n+(ok?1:0),pf:B.r.tu?B.r.tu.pf:0};if(!ok)verbraucht(B,K.ort);danach(z,b,{was:'runde',n:n+1,sieger:w.sieger,ok:ok?1:0,daten:{},wahl:{},leute:L});
 if(ok){B.kn=(B.kn|0)+1;B.r.k={k:B.kn,seed:seed(z,'kampf:'+kennungQ(B)+':'+B.kn),ort:K.ort};anders(z)}else schluss(z,'verloren');return''}
// kern.js vor glaHeil: Wer im Turnier steht, heilt über Nacht nicht
// BO15: ein Vergifteter ebenso
function heilung(z,w){var B=z.bq,t=B&&B.st===4&&B.r.tu,b=B&&B.r.gef&&bossDa(B.nr),g=b&&b.zehrt?B.r.gef.pid:0;return AUS||!t&&!g||!w||!Array.isArray(w.liste)?w:Object.assign({},w,{liste:w.liste.filter(function(e){return(!t||e.pid!==t.m)&&e.pid!==g})})}
// BO15: Nellas Gegengift. E = die eigenen Leute eines Kampfs vor der Buchung, k = Kämpfer je Kennung. Der erste, der verblutet oder vergiftet ist, wird genau einmal gerettet: schwer verletzt, aber am Leben
var BLUTET=/^(Massive Blutung|Halsschnitt|Verblutet|Bled out|Throat|Poison|Vergift)/i;
function gegengift(z,E,k){var B=z&&z.bq,x,p,t,g;if(AUS||!B||!B.faden||!B.faden.gegengift||!z.gla||!Array.isArray(E))return 0;x=E.filter(function(e){return(e.tot||e.g&&e.g.dead)&&e.g&&k[e.key]&&BLUTET.test(String(e.ursache||''))&&e.g.body&&!(e.g.body.head&&e.g.body.head.missing)&&!(e.g.body.neck&&e.g.body.neck.missing)})[0];if(!x)return 0;
 g=x.g;delete g.dead;delete g.cause;delete g.killer;for(t in g.body){p=g.body[t];if(p.missing)continue;p.bleed=0;if(!(p.hp>1))p.hp=1}g.blood=Math.max(30,g.blood||0);x.tot=false;x.unten=true;x.verletzt=true;x.schwer=true;x.leben=Math.max(5,Math.min(20,+x.leben||0));x.ursache='';
 for(p in z.gla.per)if(z.gla.per[p]===k[x.key])B.gr={pid:+p,tag:tagVon(z)};B.faden.gegengift=0;anders(z);return 1}

// ── Nachtwache (BO18) ──
function wachKann(z,i){return lebt(z,i)&&!z.gla.per[i].ruht&&daheim(z,i)&&i!==z.bq.opfer}
function wachen(z){return(z.bq.r.wa||[]).filter(function(i){return wachKann(z,i)})}
function nachtgef(B,b){var g=B.r.gef;return b&&b.wache&&g&&g.was===b.wache.was?g:null}
function wachOrt(z,b){return ort(z,b.wache.ort,vergeben(z.bq))}
function wachDaten(z,b){var g=nachtgef(z.bq,b),L,W=b&&b.wache,n,f;if(!g)return null;L=wachen(z);n=L.length||W.spaet;f=g.st===2?klein(ruf(function(){return W.form(z,n)},null),8000):null;if(f){f.ort=wachOrt(z,b);f.uhr=W.uhr;f.wir={min:1,max:n,muss:[],ohne:[g.pid]};f.schutz=geschuetzt(z).leute}
 return{leute:L.map(function(i){return{pid:i,name:String(z.gla.per[i].g.name||'')}}),max:W.max,spaet:W.spaet,kampf:f}}
function nacht(z,b,w){var B=z.bq,g=nachtgef(B,b),o,L,t=tagVon(z);if(!g||g.st!==2)return'late';o=wachOrt(z,b);if(w.einheiten.length>(wachen(z).length||b.wache.spaet))return'who';
 if(!(L=buche(z,'bq'+kennungQ(B)+'.nacht',o.id,'Night watch against '+eintrag(B.nr).name,w)))return'done';verbraucht(B,o);
 L.forEach(function(x){var p=z.gla.per[x.pid];if(p){p.fut=Math.max(p.fut|0,t+1);p.gv=(p.gv|0)+1}});danach(z,b,{was:'nacht',sieger:w.sieger,ok:w.sieger===0?1:0,daten:{},wahl:{},leute:L});
 if(w.sieger===0)gebannt(z,true);else{eintritt(z,b);if(!B.r.gz)droht(z,b)}return''}

// ── Befehle ──
function okQ(w){return obj(w)&&txt(w.q,12)}
function okKampf(w){return ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=MAXM&&w.einheiten.every(function(e){return obj(e)&&txt(e.key,40)&&(e.g===null||GLA().istG(e.g))})&&KA().killsOk(w.wk)}
var ARTEN={bqGesehen:okQ,bqRuf:okQ,bqWeg:function(w){return okQ(w)&&txt(w.weg,40)},
 bqTat:function(w){return okQ(w)&&txt(w.tat,40)&&(w.daten==null||obj(w.daten)&&klein(w.daten)!==null)&&(w.kampf==null||obj(w.kampf)&&T40(w.ort)&&okKampf(w.kampf))},
 bqRaetsel:function(w){return okQ(w)&&w.antwort!=null&&klein(w.antwort,400)!==null&&(w.pid==null||ganz(w.pid,1,M31))},
 bqFalsch:function(w){return okQ(w)&&txt(w.wahl,20)},bqHilfe:okQ,
 bqRettung:function(w){return okQ(w)&&(w.id===0||txt(w.id,40))},
 bqKampf:function(w){return okQ(w)&&ganz(w.k,1,M31)},
 bqWache:function(w){return okQ(w)&&liste(w.leute,10,function(i){return ganz(i,1,M31)})},bqNacht:function(w){return okQ(w)&&okKampf(w)},
 bqRunde:function(w){return okQ(w)&&ganz(w.k,1,M31)&&okKampf(w)},
 bqPflege:function(w){return okQ(w)&&ganz(w.k,1,M31)&&ganz(w.pid,1,M31)&&ganz(w.gv,0,M31)&&GLA().istG(w.g)&&!w.g.dead&&ganz(w.hp,0,100)&&ganz(w.ruht,0,1)},
 bqErgebnis:function(w){return okQ(w)&&ganz(w.k,1,M31)&&okKampf(w)&&(w.wahl==null||obj(w.wahl)&&klein(w.wahl,400)!==null)&&(w.boss==null||obj(w.boss)&&klein(w.boss)!==null)}};
function gehtWeg(z,b,w){var B=z.bq;if(w.gerade)return'';if(B.r.zu.indexOf(w.id)>=0)return'closed';if(!w.geht)return'';var g=ruf(function(){return w.geht(z)},false);return g===true?'':txt(g,120)?g:'no'}
function weiter(z,b,w){var B=z.bq;if(schritte(w).every(function(s){return s.frei||B.r.tat.indexOf(w.id+'/'+s.id)>=0}))faellig(z,b,w);else anders(z)}
function erledigt(z,b,w,s,d){var B=z.bq;B.r.tat.push(w.id+'/'+s.id);if(B.r.ort[s.id]){verbraucht(B,B.r.ort[s.id]);delete B.r.ort[s.id]}if(s.hart||d&&d.hart===1)hart(B,B.id+':'+s.id);if(w.hart&&schritte(w).every(function(x){return B.r.tat.indexOf(w.id+'/'+x.id)>=0}))hart(B,B.id+':'+w.id);
 if(B.r.gef&&B.r.gef.st<3&&B.r.gef.abw.indexOf(s.id)>=0)gebannt(z,true);weiter(z,b,w)}
function misslungen(z,w,s){var B=z.bq,o=B.r.ort[s.id];if(o){verbraucht(B,o);delete B.r.ort[s.id]}if(s.frei){B.r.zu.push(w.id+'/'+s.id);anders(z);return}if(w.gerade||s.wieder||s.gemein){var so=sOrt(z,s);if(so)B.r.ort[s.id]=ort(z,so,vergeben(B));anders(z);return}
 B.r.zu.push(w.id);B.r.ort={};B.weg='';wechsel(z,2)}
var TUN={
 bqGesehen:function(z,B,b){if(B.st===1){oeffnen(z,b);return''}if(B.st===5){naechster(z);return''}return'late'},
 bqRuf:function(z,B){if(B.st||ende(B))return'late';if(gebunden(z,B.id))return'soon';kontakt(z);return''},
 bqWeg:function(z,B,b,w){if(B.st<2||B.st>4)return'late';if(B.r.tu||B.r.kt&&B.st===4&&z.tick-B.r.kt<TAG)return'fight';var W=wegVon(b,w.weg),g;if(!W)return'unknown';if(B.weg===W.id)return'same';if((wegVon(b,B.weg)||{}).geheim)return'fight';if(g=gehtWeg(z,b,W))return g;
  B.weg=W.id;B.r.k=null;B.r.ort={};B.st=3;schritte(W).forEach(function(s){var k=W.id+'/'+s.id;if(s.gemein&&B.r.tat.indexOf(k)<0&&b.wege.some(function(x){return B.r.tat.indexOf(x.id+'/'+s.id)>=0&&schritte(x).some(function(y){return y.id===s.id&&y.gemein})}))B.r.tat.push(k)});schritte(W).forEach(function(s){var o=B.r.tat.indexOf(W.id+'/'+s.id)<0&&sOrt(z,s);if(o)B.r.ort[s.id]=ort(z,o,vergeben(B))});wechsel(z,3);
  if(B.r.gef&&B.r.gef.st<3&&B.r.gef.abw.indexOf(W.id)>=0)gebannt(z,true);weiter(z,b,W);return''},
 bqTat:function(z,B,b,w){if(B.st!==3&&B.st!==4)return'late';var L=[],W=wegVon(b,B.weg),s=schritte(W).filter(function(x){return x.id===w.tat})[0],d=w.daten||{};if(!s||s.raetsel)return B.st===4?'late':'unknown';if(B.st===4&&!s.frei)return'late';if(B.st===4&&B.r.kt&&z.tick-B.r.kt<TAG)return'fight';if(B.r.tat.indexOf(W.id+'/'+s.id)>=0)return'done';if(B.r.zu.indexOf(W.id+'/'+s.id)>=0)return'closed';
  var o=B.r.ort[s.id];if(w.kampf&&(!o||o.id!==w.ort))return'old';
  if(b.tat&&ruf(function(){return b.tat(z,w.tat,kopie(d))},false)===false)return'refused';
  if(w.kampf&&!(L=buche(z,'bq'+kennungQ(B)+'.'+s.id+'.'+o.id,o.id,eintrag(B.nr).name+': '+s.id,w.kampf)))return'done';
  danach(z,b,{was:s.id,sieger:w.kampf?w.kampf.sieger:-1,ok:d.ok===0?0:1,daten:kopie(d),wahl:{},leute:L});if(d.ok===0)misslungen(z,W,s);else erledigt(z,b,W,s,d);return''},
 bqRaetsel:function(z,B,b,w){if(B.st!==3)return'late';var W=wegVon(b,B.weg),s=schritte(W).filter(function(x){return x.raetsel&&B.r.tat.indexOf(W.id+'/'+x.id)<0})[0],R=RAE();if(!s||!b.raetsel)return'unknown';if(!R)return'off';
  if(B.r.rp)return'open';if(s.neu&&heuteFalsch(z,B))return'tomorrow';if(b.falsch&&!(w.pid&&lebt(z,w.pid)&&!z.gla.per[w.pid].ruht))return'who';if(b.darf&&ruf(function(){return b.darf(z,w.pid)},false)!==true)return'who';
  if(ruf(function(){return R.pruefe(b.raetsel,raetselSeed(z,B),w.antwort)===true},false)){erledigt(z,b,W,s,null);return''}
  if(s.neu){B.r.rv=(B.r.rv|0)+1;B.r.rt=tagVon(z)+1;if(b.falsch)B.r.rp=w.pid;anders(z)}else{misslungen(z,W,s);if(b.falsch){B.r.rp=w.pid;falsch(z,b,'gleich');droht(z,b)}}return'wrong'},
 bqFalsch:function(z,B,b,w){if(B.st<2||B.st>4||!B.r.rp)return'late';var i=B.r.rp;if(!falsch(z,b,w.wahl)){B.r.rp=i;return'no'}anders(z);return''},
 bqHilfe:function(z,B,b){var R=RAE();if(!B.faden.bettler||B.st!==3||!b.raetsel||!R||B.r.rh)return'late';if(!offenesRaetsel(B,b))return'unknown';B.faden.bettler=0;B.r.rh=1;delete B.tor;anders(z);return''},
 bqRettung:function(z,B,b,w){var g=B.r.gef;if(!g||g.st===3||B.st<2||B.st>4)return'late';if(w.id===0){if(g.st!==2)return'early';g.st=3;anders(z);return''}
  var x=auswege(z,b).filter(function(e){return e.id===w.id})[0],pid=g.pid;if(!x)return'unknown';if(!x.geht)return'no';if(x._&&x._.wache)return'fight';if(x.gold)zahle(z,x.gold);gebannt(z,true);if(b.laesstfrei&&B.fort===pid&&!(x._&&x._.tu))heim(z);if(x._&&x._.tu)ruf(function(){x._.tu(z,pid)});else if(x.id==='yield')schluss(z,'yield');return''},
 bqWache:function(z,B,b,w){var g=nachtgef(B,b),L=w.leute.filter(function(i,j,A){return A.indexOf(i)===j});if(!g||g.st!==1||B.st<2||B.st>4)return'late';if(L.length>b.wache.max||!L.every(function(i){return wachKann(z,i)}))return'who';if(L.length)B.r.wa=L;else delete B.r.wa;anders(z);return''},
 bqNacht:function(z,B,b,w){return B.st<2||B.st>4?'late':nacht(z,b,w)},
 bqKampf:function(z,B,b,w){if(B.st!==4||!B.r.k||B.r.k.k!==w.k)return'late';if(!B.r.kt)B.r.kt=z.tick||1;anders(z);return''},
 bqRunde:function(z,B,b,w){if(B.st!==4||!B.r.k||B.r.k.k!==w.k)return'late';if(!b.turnier||B.r.tu&&B.r.tu.n>=b.turnier)return'unknown';return runde(z,b,w)},
 bqPflege:function(z,B,b,w){var t=B.r.tu,p=z.gla.per[w.pid];if(B.st!==4||!t||!B.r.k||B.r.k.k!==w.k||t.pf||t.m!==w.pid||!lebt(z,w.pid)||(p.gv|0)!==w.gv||String(w.g.id)!==String(p.g.id))return'late';
  var g=kopie(w.g),M=p.g.mal&&mod('AT3MALER','maler.js');p.g=M?M.behalte(p.g,g):g;p.hp=w.hp;p.ruht=w.ruht;p.gv=w.gv+1;t.pf=1;z.gla.zaehler=(z.gla.zaehler|0)+1;anders(z);return''},
 bqErgebnis:function(z,B,b,w){if(B.st!==4||!B.r.k||B.r.k.k!==w.k)return'late';if(b.turnier&&w.sieger===-1&&!w.einheiten.length){if(B.r.tu)verbraucht(B,B.r.k.ort);schluss(z,'yield');return''}      // Aufgeben zwischen den Runden
  if(b.turnier){if(!B.r.tu||B.r.tu.n<b.turnier)return'early';if(!kaempfer(z,w))return'who'}ergebnis(z,b,w);return''}};
// Am Tag des Fehlversuchs sitzt noch die alte Reihe da, ab morgen die neue
function heuteFalsch(z,B){return B.r.rt===tagVon(z)+1}
function raetselSeed(z,B){var n=(B.r.rv|0)-(heuteFalsch(z,B)?1:0);return seed(z,'raetsel:'+kennungQ(B)+(n>0?'.'+n:''))}
function offenesRaetsel(B,b){var W=wegVon(b,B.weg);return !!W&&!!b.raetsel&&schritte(W).some(function(s){return s.raetsel&&B.r.tat.indexOf(W.id+'/'+s.id)<0})}
// Das heutige Rätsel dieses Bosses, ohne Lösung · stimmt diese Antwort? (für tor und zugabe der Boss-Dateien)
function raetselHeute(z){var B=z.bq,b=BOSS[B.id],R=RAE();if(!b||!b.raetsel||!R)return null;return ruf(function(){return R.baue(b.raetsel,raetselSeed(z,B),{hinweise:(b.hinweise?ruf(function(){return b.hinweise(z)|0},0):0)+(B.r.rh|0)})},null)}
function raetselStimmt(z,x){var B=z.bq,b=BOSS[B.id],R=RAE();return !!b&&!!b.raetsel&&!!R&&ruf(function(){return R.pruefe(b.raetsel,raetselSeed(z,B),x)===true},false)}
function befehl(z,art,w){var B=z.bq;if(AUS||!z.gla||!B||!eigen(TUN,art)||!ARTEN[art](w))return;var b=bossDa(B.nr),grund=B.st===5&&art==='bqGesehen'?'':!b?'off':'';
 if(!grund)grund=w.q!==kennungQ(B)?'old':TUN[art](z,B,b,w);B.m={n:(B.m?B.m.n:0)+1,art:art,q:w.q,ok:grund?0:1,grund:grund};anders(z)}

// ── Meldung ──
function daten(z){var B=z&&z.bq;if(!B||AUS)return null;var b=B.st===5?null:bossDa(B.nr),g=B.r.gef,W=b&&wegVon(b,B.weg),S=B.st>=2&&B.st<=4?geschuetzt(z):{leute:[],tiere:[]},mit=B.st>=1&&B.st<=4&&b,rs=null;
 if(B.st===3&&W&&RAE()&&offenesRaetsel(B,b))rs=klein(raetselHeute(z),20000);
 return kopie({q:kennungQ(B),nr:B.nr,id:B.id,st:B.st,tag:B.tag,mal:B.r.mal,frist:B.st>=2&&B.st<=4?B.frist:0,rest:B.st>=2&&B.st<=4?Math.max(0,B.frist-z.tick):0,weg:B.weg,
  kontakt:mit&&b.kontakt?klein(ruf(function(){return b.kontakt(z)},null)):null,
  wege:mit?b.wege.filter(function(w){return W&&W.geheim?w===W:!w.geheim}).map(function(w){var x=gehtWeg(z,b,w);return{id:w.id,gerade:w.gerade?1:0,hart:w.hart?1:0,geht:x?0:1,grund:x,schritte:schritte(w).map(function(s){var da=B.r.tat.indexOf(w.id+'/'+s.id)>=0,zu=B.r.zu.indexOf(w.id+'/'+s.id)>=0,e={id:s.id,fertig:da?1:0,raetsel:s.raetsel?1:0,ort:w.id===B.weg&&B.r.ort[s.id]||null};if(s.frei){e.frei=1;e.zu=zu?1:0}if(s.form&&w.id===B.weg&&!da&&!zu)e.form=klein(ruf(function(){return s.form(z)},null),8000);return e})}}):[],
  gefahr:g?{pid:g.pid,name:String(z.gla.per[g.pid]&&z.gla.per[g.pid].g.name||''),was:g.mild?'verletzt':g.was,ab:g.ab,bis:g.bis,rest:Math.max(0,g.bis-z.tick),wartet:gesunde(z).length<D().maenner?1:0,art:g.was,wache:b?wachDaten(z,b):null}:null,vorbei:B.r.gz?1:0,
  uhr:g&&b&&b.uhr?1:0,gerettet:B.gr&&z.gla.per[B.gr.pid]?{pid:B.gr.pid,tag:B.gr.tag,name:String(z.gla.per[B.gr.pid].g.name||'')}:null,frage:g&&g.st===2?1:0,rettung:rettung(z),raetsel:rs,rstand:B.r.rv||B.r.rh?{n:B.r.rv|0,morgen:heuteFalsch(z,B)?1:0,hilfe:B.r.rh|0,offen:B.r.rp&&lebt(z,B.r.rp)?{pid:B.r.rp,name:String(z.gla.per[B.r.rp].g.name||'')}:null}:null,
  tor:B.st<5&&b&&b.tor?klein(ruf(function(){return b.tor(z)},null)):B.tor?{n:B.tor.length,wer:B.tor.slice(),treu:1}:null,heim:mit&&b.heim?klein(ruf(function(){return b.heim(z)},null)):null,kampf:mit?kampf(z,b):null,schutz:S,affe:B.af&&B.faden.pickles&&!AUS16?B.af:null,fort:fort(z)?{pid:B.fort,name:String(z.gla.per[B.fort].g.name||'')}:null,vor:B.st===0&&b&&b.vorbote&&B.vl!=null&&B.r.mal===1?tagVon(z)-B.vl+1:0,frei:(B.fb||[]).filter(function(i){return lebt(z,i)}).map(function(i){return{pid:i,name:String(z.gla.per[i].g.name||'')}}),aus:B.r.aus,zugabe:B.r.zug,faden:B.faden,fertig:B.fertig,pause:B.pause,ende:ende(B)?1:0,schuld:B.schuld,sperre:sperre(z),meld:B.m||null})}
function schluessel(z){var B=z.bq;return AUS||!B?'':z.version+':'+(B.n|0)+':'+B.st+':'+tagVon(z)}

// ── Spielstand ──
function okOrt(o){return obj(o)&&D().orte.some(function(e){return e.id===o.id&&e.von===o.von})&&ganz(o.x,0,WX)&&ganz(o.y,0,WX)&&ganz(o.bio,0,99)&&typeof o.tage==='number'&&o.tage>=0&&o.tage<=99&&ganz(o.ersatz,0,1)&&ganz(o.wieder,0,1)}
function oForm(o){return{id:o.id,von:o.von,x:o.x,y:o.y,bio:o.bio,tage:o.tage,ersatz:o.ersatz,wieder:o.wieder}}
function form(B){var r=B.r,g=r.gef,F=B.faden,o={},buch={},f={},RX={};Object.keys(r.ort).forEach(function(k){o[k]=oForm(r.ort[k])});FAD.forEach(function(k){f[k]=F[k]?1:0});f.hart=F.hart.slice();
 Object.keys(B.buch.erledigt).forEach(function(k){buch[k]={sieger:B.buch.erledigt[k].sieger,zeit:0}});
 ['rv','rt','rp','rh','bp','bt','bn'].forEach(function(k){if(r[k])RX[k]=r[k]});if(r.tu)RX.tu={m:r.tu.m,n:r.tu.n,pf:r.tu.pf};if(r.wa&&r.wa.length)RX.wa=r.wa.slice();
 var S=kopie({v:1,nr:B.nr,id:B.id,st:B.st,tag:B.tag,frist:B.frist,weg:B.weg,
  r:{mal:r.mal,zu:r.zu,tat:r.tat,ort:o,gef:g?{pid:g.pid,was:g.was,ab:g.ab,bis:g.bis,st:g.st,mild:g.mild,urs:g.urs,abw:g.abw}:null,gz:r.gz,k:r.k?{k:r.k.k,seed:r.k.seed,ort:oForm(r.k.ort)}:null,kt:r.kt,aus:r.aus,zug:r.zug,schutz:r.schutz},
  opfer:B.opfer,orte:B.orte,faden:f,fertig:B.fertig.map(function(x){return{id:x.id,tag:x.tag,weg:x.weg}}),pause:B.pause,dran:B.dran,kn:B.kn,schuld:B.schuld,buch:{erledigt:buch}});Object.assign(S.r,RX);if(B.vl!=null)S.vl=B.vl;if(B.fort)S.fort=B.fort;if(B.pf)S.pf=kopie(B.pf);if(B.mk&&B.mk.length)S.mk=B.mk.slice();if(B.fb&&B.fb.length)S.fb=B.fb.slice();if(B.af)S.af={tag:B.af.tag,gold:B.af.gold};if(B.tor)S.tor=B.tor.slice();if(B.gr)S.gr={pid:B.gr.pid,tag:B.gr.tag};return S}
function stand(B){return B.roh?kopie(B.roh):form(B)}
function abdruck(B,f){var h=hash(JSON.stringify(stand(B)));f(-7890);f(h|0)}
function liste(L,n,f){return Array.isArray(L)&&L.length<=n&&L.every(f)}
var T40=function(s){return txt(s,40)},T90=function(s){return txt(s,90)};
function okGef(g){return g===null||obj(g)&&ganz(g.pid,1,M31)&&txt(g.was,20)&&ganz(g.ab,0,M31)&&ganz(g.bis,0,M31)&&ganz(g.st,1,3)&&ganz(g.mild,0,1)&&txt(g.urs,80)&&liste(g.abw,12,T40)}
function okR(r,st){return obj(r)&&ganz(r.mal,1,9999)&&liste(r.zu,20,T40)&&liste(r.tat,60,T90)&&obj(r.ort)&&Object.keys(r.ort).every(function(k){return T40(k)&&okOrt(r.ort[k])})&&okGef(r.gef)&&ganz(r.gz,0,1)&&
 (r.k===null||obj(r.k)&&ganz(r.k.k,1,M31)&&ganz(r.k.seed,0,4294967295)&&okOrt(r.k.ort))&&ganz(r.kt,0,M31)&&(r.aus===''||GEHT.indexOf(r.aus)>=0)&&(st!==5||r.aus!=='')&&(st!==4||r.k!==null)&&['rv','rt','rp','rh','bp','bt','bn'].every(function(k){return r[k]===undefined||ganz(r[k],1,M31)})&&(r.wa===undefined||liste(r.wa,10,function(i){return ganz(i,1,M31)}))&&(r.tu===undefined||obj(r.tu)&&ganz(r.tu.m,1,M31)&&ganz(r.tu.n,0,9)&&ganz(r.tu.pf,0,1))&&klein(r.zug)===null===(r.zug===null)&&liste(r.schutz,4096,function(i){return ganz(i,1,M31)})}
// Laden, verhindert es nie: Unlesbares am Anlauf beginnt diesen Boss neu, Besiegte und Fäden bleiben; ist alles unlesbar, beginnt die Geschichte mit Odo, und wer im Kerker sitzt, zählt dort von selbst
function ausStand(d,z){if(!obj(d))return null;var N=neu(z),L=D().liste,F=obj(d.faden)?d.faden:{},i;
 if(Array.isArray(d.fertig))for(i=0;i<d.fertig.length&&i<10;i++){var e=d.fertig[i];if(!obj(e)||e.id!==L[i].id)break;N.fertig.push({id:e.id,tag:ganz(e.tag,0,M31)?e.tag:0,weg:txt(e.weg,40)?e.weg:'kerker'})}
 FAD.forEach(function(k){N.faden[k]=F[k]?1:0});N.faden.hart=(Array.isArray(F.hart)?F.hart:[]).filter(T90).slice(0,60);
 N.orte=(Array.isArray(d.orte)?d.orte:[]).filter(function(o,j,A){return D().orte.some(function(e){return e.id===o})&&A.indexOf(o)===j});
 ['schuld','kn'].forEach(function(k){if(ganz(d[k],0,M31))N[k]=d[k]});if(ganz(d.dran,0,z.tick))N.dran=d.dran;if(ganz(d.vl,0,M31))N.vl=d.vl;if(ganz(d.fort,1,M31))N.fort=d.fort;if(obj(d.gr)&&ganz(d.gr.pid,1,M31)&&ganz(d.gr.tag,0,M31))N.gr={pid:d.gr.pid,tag:d.gr.tag};if(obj(d.pf)&&obj(d.pf.s)&&T40(d.pf.von)&&klein(d.pf,20000)!==null)N.pf={von:d.pf.von,s:kopie(d.pf.s),pid:ganz(d.pf.pid,1,M31)?d.pf.pid:0,fest:ganz(d.pf.fest,1,M31)?d.pf.fest:0,name:txt(d.pf.name,80)?d.pf.name:''};
 if(liste(d.fb,10,function(i){return ganz(i,1,M31)})&&d.fb.length)N.fb=d.fb.slice();
 if(liste(d.mk,10,T40)&&d.mk.length)N.mk=d.mk.slice();if(obj(d.af)&&ganz(d.af.tag,0,M31)&&ganz(d.af.gold,-1000,1000))N.af={tag:d.af.tag,gold:d.af.gold};if(AUS&&N.pf)pfandZurueck(z,N,false);
 if(liste(d.tor,10,T40)&&d.tor.length)N.tor=d.tor.slice();
 var E=obj(d.buch)&&obj(d.buch.erledigt)?d.buch.erledigt:{};Object.keys(E).slice(-BUCH).forEach(function(k){if(T40(k)&&obj(E[k])&&ganz(E[k].sieger,-1,2))N.buch.erledigt[k]={sieger:E[k].sieger,zeit:0}});
 var n=N.fertig.length,zeigt=d.st===5&&obj(d.r)&&(d.r.aus==='sieg'||d.r.aus==='kerker'),nr=zeigt?n-1:Math.min(n,9),id=n>=10&&!zeigt?'':L[Math.max(0,nr)].id;
 if(ganz(d.st,0,5)&&nr>=0&&d.nr===nr&&d.id===id&&okR(d.r,d.st)&&ganz(d.tag,0,M31)&&ganz(d.frist,0,M31)&&(d.weg===''||T40(d.weg))&&(d.weg!==''||d.st!==3&&d.st!==4)&&ganz(d.opfer,0,M31)&&d.opfer===(d.r.gef?d.r.gef.pid:0)&&ganz(d.pause,0,M31)){
  N.nr=nr;N.id=id;N.st=d.st;N.tag=d.tag;N.frist=d.frist;N.weg=d.weg;N.r=kopie(d.r);N.opfer=d.opfer;N.pause=d.pause}
 else{N.nr=Math.min(n,9);N.id=n>=10?'':L[n].id}
 return N}

var P={get AUS(){return AUS},schalter:function(v){AUS=!!v},ARTEN:ARTEN,melde:melde,schritt:schritt,befehl:befehl,daten:daten,schluessel:schluessel,geschuetzt:geschuetzt,rettung:rettung,heilung:heilung,gegengift:gegengift,ort:ort,sperre:sperre,fort:fort,verschleppe:verschleppe,heim:heim,pfand:pfand,pfandDa:pfandDa,merke:merke,hat:hat,freibrief:freibrief,verletze:verletze,begrabe:function(z,i,urs,o,k){if(lebt(z,i))begrabe(z,i,null,urs,o,k)},raetselHeute:raetselHeute,raetselStimmt:raetselStimmt,
 stand:stand,abdruck:abdruck,ausStand:ausStand,ZEIT:{TAG:TAG,STUNDE:STUNDE,MORGEN:MORGEN},_abmelden:function(id){delete BOSS[id]},_chance:chance,_kaempfe:kaempfe,_umgebung:umgebung};
if(NODE)module.exports=P;else root.AT3BOSSQUEST=P;
})(typeof self!=='undefined'?self:this);
