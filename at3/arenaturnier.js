// WAS DIE DATEI TUT: Turniere in fremden Arenen, Weltkern-Teil (AT3 Schritt TR1, TURNIER_FAHRPLAN.md): anmelden, hinreisen, Runde für Runde kämpfen, pflegen, aufgeben, Preis, Heimreise. Oberfläche: TR2.
// Welches Turnier wann und wo steht im Kalender (turnierkalender.js). Gemerkt wird nur, für welche Stufe das Schild hängt, dann wechselt der Ort nicht mehr, wenn der beste Mann stärker wird.
// Die Reise ist ein Zug von fremdarena.js mit tr=1: Freigabe, Straßenverkehr, Ankunft am Turniertag und Heimkehr kommen von dort, das Turnier belegt einen seiner drei Züge.
// Befehle:
//  trMeld     {q, tag, k, hoch 0|1, ids, ort, gr, x, y, seed, dazu wahlweise tor und arena} – Felder wie fremdKampf; k und tag müssen zum Kalender passen, hoch=1 = eine Stufe höher
//  trErgebnis {q, n, sieger, einheiten, wk, gtot, koepfe} – Ergebnis des offenen Kampfs n (ergebnis(D, erg) baut den Befehl), gilt genau einmal
//  trPflege   {q, pid, gv, g, hp, ruht} – einmal je Turnier „Patch him up“: Ergebnis einer Nacht Heilung (KK.heile mit tage 1), gerechnet im Kampfkern
//  trAuf      {q, n, alle 0|1, pid} – den offenen Kampf aufgeben (alle=1: das ganze Turnier); pid nur, wenn zwei Eigene gegeneinander stehen. Gewonnenes Gold bleibt.
// Ablauf: ein K.-o.-Baum für alle Arten mit form 'baum'. Ein Platz ist ein eigener Mann (oder eine eigene Mannschaft) {e:1, ids, nm} oder Fremde {k, s, nr}. Der Kern rechnet Kämpfe unter Fremden selbst
// (Güte und Seed, wie arenaprogramm.js, nie Tote) und hält beim nächsten Kampf mit eigenen Leuten an. Freilos: der Erste einer ungeraden Runde. Unentschieden: der Eigene (bei zwei Eigenen der erste) kommt weiter.
// Ist der Sieger tot, kommt der lebende Verlierer weiter, sind beide tot, keiner. Wer weiterkommt, bekommt den Preis der Runde, ausgezahlt wird am Ende des Turniers.
// Wunden bleiben: kern.js lässt die nächtliche Heilung für Teilnehmer aus, solange gekämpft wird (heilung). Schwerverletzte treten nicht an: pflegen oder aufgeben.
// Form 'leiter' (TR3 Stay on the Sand): Platz 0 ist der eigene Mann, 1 bis 5 die Gegner in der Reihenfolge des Kalenders (schwächster zuerst). Nach jedem Sieg steht der nächste Kampf offen:
//  trErgebnis = „One more“, trAuf = „Take the gold“ (alles bleibt, F[0].auf=1 ohne raus). Verliert oder stirbt er, bleibt die Hälfte des bisher Gewonnenen. Keine Pflege.
// Mannschaften (TR4 Three Coffins, je=3): ein Platz ist eine ganze Schule mit bis zu drei Mann. m = wer angetreten ist (bleibt), ids/nr = wer noch lebt, fehlt = Fremde, die schwer verletzt ausfallen.
//  Tote und Schwerverletzte fehlen im Finale: bei den Eigenen aus dem echten Kampf (fit), bei der Schule aus dem anderen Halbfinale aus Seed und AUSFALL (gemessen, tools/at3-tr4-messen.cjs), nie Tote. Einer muss stehen.
// Form 'doppel' (TR5 The Second Funeral): vier Mann, erst die zweite Niederlage zählt. t.kf = [[a, b, Sieger]] in fester Folge (paar): 0 und 1 erste Runde, 2 Trostrunde der Verlierer, 3 die Unbesiegten,
//  4 Verlierer aus 3 gegen Sieger aus 2, 5 Finale, 6 noch einmal, wenn dort der Unbesiegte verliert. r = Nummer des Kampfs. Preis: jeder Sieg preis[0], der entscheidende preis[2]. Tote bekommen keine zweite Chance.
// The Emperor's Leftovers (TR5, form 'baum' mit 16): nacht = Runde, vor der die Nacht liegt. st=2, bis der Spieltag ab beginnt; geheilt wird auch da nicht (Regel 1). Einlass nur mit Einladung (geladen): seit dem letzten
//  großen Turnier ein anderes gewonnen (z.tr.ein = dessen Tag). Der Sieger bekommt einen Titel aus TITEL an seinen Namen (g.name, bleibt für immer) und einen Platz auf der Ehrentafel z.tr.ehre (höchstens MAX_EHRE, mit
//  den Angaben für sein Gesicht, damit es auch nach seinem Tod noch da hängt).
// NG7 (ARSENAL_FAHRPLAN.md): The Emperor's Leftovers schreibt dazu eines der 26 Turnierstücke des Arsenals aus (Stufe T). Es steht fest, sobald das Schild hängt (plan.ng, dann t.ng = Nummer, '' = keins), und liegt mit
//  dem Turniersieg in der Kammer (gewonnen), mit Sieger, Ort und Tag in seiner Geschichte (src 'prize'). Ausgeschrieben wird nur, was es gerade nicht gibt (AT3TRUHEN.gibtEs) und was hier jemand tragen darf: so
//  gibt es jedes höchstens einmal, und ein verlorenes kommt von selbst wieder dran. Gezeichnete zuerst, sonst entscheidet der Seed. Gewinnt ein Fremder, behält es der Kaiser. Notausschalter ?ng7=0, ?ng=0 (was man hat, bleibt).
// GU9 (GUERTEL_FAHRPLAN.md): dazu die drei Gürtel der Stufe T, nach denselben Regeln. Ein Schild, das schon hängt, behält seinen Preis. Notausschalter ?gu9=0, ?gu=0.
// Öffnung (TK4, TIERTURNIER_FAHRPLAN.md): Baum, Leiter, Doppel, Freilos, Aufgabe und zweiter Tag stehen in ablauf(H) und kennen weder z noch z.gla.per noch fremdarena.js. Die Gladiatoren laufen über lauf(z) durch dieselben
//  Funktionen, andere Teilnehmer (Tiere, TK10) bringen ihre eigenen Regeln H und ihren eigenen Turnierstand t mit. Was H und t können müssen, steht über ablauf.
// Neue Turnierart: Eintrag in ARTEN_T mit an=1, bei anderer Form dazu ein eigener Ablauf in ablauf(). Arten ohne an hängen nicht aus.
// Spielstand z.tr (optional): {v, n Zähler, d Tag der letzten Planung, aus letzter Turniertag mit Anmeldung, plan {tag, stufe}, t laufendes Turnier, letzt, meld, dazu wahlweise ein und ehre}. Unlesbar = leer, die Männer gehen heim.
// Kerne: nur Weltkern, kein Zufall. Kosten: alle 20 Ticks ein Blick, der Kalender einmal je Spieltag; nichts wächst mit der Weltgröße (Regel 14).
// Stufen (Rückmeldung zu TR6 und NG9, 24.12.2026): Das Schild hängt eine Stufe unter der, auf der der beste Mann mithält (NAHE), eine höher darf man weiter. Wunden bleiben, darum ist ein Turnier schwerer als ein Kampf.
//  Die Herausforderungen (herausforderung.js) rufen stufeFuer ohne NAHE und bleiben auf der alten Einstufung (GLEICH). The Emperor's Leftovers: stufen = Stufe der Gegner je Runde; Arena und Hauptpreis bleiben Stufe 5,
//  die ersten zwei Siege zahlen 2 und 3 Preise der Stufe 4 (1,2 und 1,8 der Stufe 5), der Rest liegt im Finale.
//  daten().stufe und kurz().t.gs = Stufe der Gegner dieser Runde, daten().as und kurz().t.stufe = Stufe der Arena.
// Vorschläge (Regel 11): AB_KAEMPFE 3, NAHE (Einstufung des besten Manns), Preise in ARTEN_T. Notausschalter ?tr=0 (auch ?ap=0): kein Turnier, wer unterwegs ist, kommt heim; ?tr3=0 dasselbe nur für Stay on the Sand (im Spiel macht das die Oberfläche, weil kernstart.js den Schalter nicht durchreicht); ?tr4=0 ebenso für Three Coffins, ?tr5=0 für The Second Funeral und The Emperor's Leftovers (Titel bleiben).
// Wiederverwendet: turnierkalender.js, fremdarena.js (Reise, Buchen), parkturnier.js (mischen, Regeln des Baums), arenastufe.js (Preis), fremdarena-ui.js (Trupp, Ergebnis).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](tr|ap)=0(&|$)/.test(root.location.search||''));
var AUS3=!!(root.location&&/[?&]tr3=0(&|$)/.test(root.location.search||''));
var AUS4=!!(root.location&&/[?&]tr4=0(&|$)/.test(root.location.search||''));
var AUS5=!!(root.location&&/[?&]tr5=0(&|$)/.test(root.location.search||''));
var AUS7=!!(root.location&&/[?&]ng7?=0(?![0-9])/.test(root.location.search||''));      // NG7
var V=1, TAG=12000, WX=614400, AB_KAEMPFE=3, NAHE=-14, GLEICH=2, SCHAERFE=4, P_MIN=120, SALZ=0x51c0de, MAX_S=16, MAX_EHRE=12, GROSS=30, M31=2147483647;
// So oft (von 100) fehlen dem Sieger eines Halbfinales drei gegen drei 0, 1 oder 2 Männer, je Stufe. Gemessen an je 60 echten Kämpfen auf Stufe 1, 3 und 5, dazwischen gemittelt; „alle drei“ zählt als zwei
var AUSFALL=[null,[62,32,6],[57,28,15],[52,25,23],[40,28,32],[28,32,40]];
// eigene = so viele schickt man höchstens, je = Kämpfer je Platz, plaetze = Plätze im Baum, preis = Vielfache des Stufenpreises je Runde; TR6 (tools/at3-tr6-messen.cjs): mit Wunden im Mittel rund anderthalbmal so viel wie ebenso viele gewöhnliche Kämpfe
var ARTEN_T={
 lastman:{an:1,form:'baum',plaetze:8,je:1,eigene:2,preis:[2,2,5],pflege:1},
 coffins:{an:AUS4?0:1,form:'baum',plaetze:4,je:3,eigene:3,preis:[4,10],pflege:1},
 leftovers:{an:AUS5?0:1,form:'baum',plaetze:16,je:1,eigene:2,preis:[1.2,1.8,5,12],stufen:[4,4,5,5],pflege:1,nacht:2,karte:1},
 sand:{an:AUS3?0:1,form:'leiter',plaetze:6,je:1,eigene:1,preis:[2,2,2,3,5],pflege:0},
 funeral:{an:AUS5?0:1,form:'doppel',plaetze:4,je:1,eigene:1,preis:[2,2,5],pflege:1}};
// Titel der Reihe nach, höchstens 13 Zeichen, sonst passen sie nicht in den Rahmen der Ehrentafel (Vorschläge, Regel 11)
var TITEL=['the Leftover','the Crust','the Last Bite','the Bone','the Seconds','the Crumb','the Doggy Bag','the Rind'];
var MOD={};
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return MOD[g]||(MOD[g]=require('./'+f));
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}}return root[g]||null}
function KAL(){return lade('AT3TURNIERKAL','turnierkalender.js')}
function FA(){return lade('AT3FREMDARENA','fremdarena.js')}
function PT(){return lade('AT3PARKTURNIER','parkturnier.js')}
function AS(){return lade('AT3ARENASTUFE','arenastufe.js')}
function SU(){return lade('AT3SCHULE','schulen.js')}
function FU(){return lade('AT3FREMDARENAUI','fremdarena-ui.js')}
function BAU(){return lade('AT3BAU','bau.js')}
function GLA(){return lade('AT3GLAD','gladiatoren.js')}
function WAF(){return lade('AT3WAFFEN','waffen.js')}
function ARS(){return lade('AT3ARSENAL','arsenal.js')}
function TRU(){return lade('AT3TRUHEN','truhen.js')}
function MAL(){return root.AT3MALER||(typeof module!=='undefined'&&module.exports?lade('AT3MALER','maler.js'):null)}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
function tagVon(z){return Math.floor(z.tick/TAG)}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function welt(z){return z.wg&&z.wg.ans&&z.wg.ans.kopf&&z.wg.ans.orte?{seed:z.wg.seed>>>0,A:z.wg.ans}:null}

// ── Zustand ──
function neu(){return{v:V,n:1,d:-1,aus:-1,plan:null,t:null,letzt:null,meld:null,ein:-1,ehre:[]}}
function melde(z,ok,grund,q){var M=z.tr||(z.tr=neu());M.meld={tick:z.tick,ok:ok,grund:grund||'',q:q||''};M.n++}
function zugVon(z,q){var F=z.gla&&z.gla.fa;return F&&F.zug.filter(function(x){return x.tr&&x.q===q})[0]||null}
// Schild erst nach drei eigenen Arenakämpfen (fremde Arenen und die eigene; beide Bücher behalten 32 Kämpfe)
function bekannt(z){var a=z.gla,n=0;[a.fa,a.ar].forEach(function(b){if(b&&b.buch&&b.buch.erledigt)n+=Object.keys(b.buch.erledigt).length});return n>=AB_KAEMPFE}

// ── Einstufung des besten eigenen Manns: Mittel aus Grundwerten, Körper und bester Waffenführung, verglichen mit denselben drei Zahlen der Stufen (arenastufe.js) ──
function mittel(o){var s=0,n=0,k;for(k in o)if(typeof o[k]==='number'&&k!=='morale'){s+=o[k];n++}return n?s/n:0}
function kraft(g){var k,b=0,n=0,m=0;for(k in g.body||{}){var B=g.body[k];if(B&&typeof B.strength==='number'){b+=(B.strength+B.agility+B.robust)/3;n++}}
 for(k in g.mastery||{})if(g.mastery[k]>m)m=g.mastery[k];return(mittel(g.stats)+(n?b/n:0)+m)/3}
function stufeFuer(g,nahe){var S=AS().STUFEN,x=kraft(g)+(nahe==null?GLEICH:nahe),r=1;for(var i=2;i<=5;i++)if(x>=(S[i].basis+S[i].koerper+S[i].kunst)/3)r=i;return r}
function schildStufe(g){return stufeFuer(g,NAHE)}
function besteStufe(z){var P=z.gla.per,r=1;for(var id in P){var p=P[id];if(p&&p.g&&!p.g.dead)r=Math.max(r,schildStufe(p.g))}return r}

// ── Kalender: Heimat wie fremdarena.js (parknächster Ort, erste Meile vom Tor des Ludus) ──
function heimat(z){var a=z.gla,p=FA()._parkKn(z,a);if(!p)return null;var h=GLA()&&GLA().ludTor&&GLA().ludTor(z)||[a.sx,a.sy],d=Math.abs(h[0]-p.x);if(d>WX/2)d=WX-d;return{k:p.k,m:FA().meile(Math.max(d,Math.abs(h[1]-p.y)))}}
function kalender(z,tag,stufe){var w=welt(z),h=w&&KAL()&&heimat(z),F=z.gla.fa;return h?KAL().naechstes(w,h,tag,stufe,function(k,s){return FA().totVon(F&&F.tot[String(k)],s)}):null}
// einmal je Spieltag: hängt schon ein Schild? Dann Tag und Stufe festhalten
function plane(z){var M=z.tr,d=tagVon(z);if(M.plan&&M.plan.tag>=d&&M.plan.tag>M.aus){M.d=d;return}
 if(!welt(z))return;M.d=d;if(M.plan){M.plan=null;M.n++}
 var s=besteStufe(z),K=kalender(z,Math.max(d,M.aus+1),s);if(K&&ARTEN_T[K.art].an&&d>=K.ansage){M.plan={tag:K.tag,stufe:s,ng:ARTEN_T[K.art].karte?waehle(z,K.tag):''};M.n++}}

// ── NG7: der Preis des großen Turniers ──
function preisStueck(nr){var e=typeof nr==='string'&&nr&&ARS()?ARS().eintrag(nr):null;return e&&e.stufe==='T'&&!(e.def==='belt'&&ARS().AUSG)?e:null}
function waehle(z,tag){if(!AUS7&&!z.wk&&WAF()&&!WAF().AUS)return null;var W=AUS7?null:WAF(),      // null = die Kammer gibt es noch nicht, später noch einmal
 A=W&&!W.AUS&&z.wk?ARS():null,w=welt(z);if(!A||!TRU()||!w)return '';var D=TRU().gibtEs(z),P=z.gla.per,G0=[],s=mix(w.seed^SALZ^Math.imul(tag+1,0x9e3779b1)),id;
 for(id in P)if(P[id]&&P[id].g&&!P[id].g.dead)G0.push(P[id].g);
 return A.alle().concat(A.guertel()).filter(function(nr){var e=preisStueck(nr);return !!e&&!D[nr]&&G0.some(function(g){return W.passt(g,{kind:e.kind,def:e.def||'helm',material:e.material})})})
  .map(function(nr){return[A.da(nr)?0:1,mix(s^Math.imul(nr.charCodeAt(1)*1000+ +nr.slice(2),0x85ebca77)),nr]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]||(a[2]<b[2]?-1:1)}).map(function(x){return x[2]})[0]||''}
// Stände von vor NG7: nachholen, was noch keinen Preis hat
function preisFest(z,M){var t=M.t,K;if(!AUS7&&!z.wk&&WAF()&&!WAF().AUS)return;if(M.plan&&M.plan.ng==null){K=kalender(z,M.plan.tag,M.plan.stufe);M.plan.ng=K&&ARTEN_T[K.art].karte?waehle(z,M.plan.tag):'';M.n++}if(t&&ARTEN_T[t.art].karte&&t.ng==null){t.ng=waehle(z,t.tag);M.n++}}
// Der Sieger bekommt ihn, sofort wie das Gold. wer = {name, ort}. Rückgabe: Nummer oder ''
function gewonnen(z,t,wer){if(AUS7||!preisStueck(t.ng)||!WAF()||WAF().AUS||!TRU())return '';var nr=TRU().gibtEs(z)[t.ng]?waehle(z,t.tag):t.ng,H=lade('AT3GESCHICHTE','waffengeschichte.js'),d=tagVon(z);if(!nr)return '';
 TRU().stuecke(nr,5,{von:wer.name,ort:wer.ort,tag:d}).forEach(function(s){s.src='prize';if(H&&H.beginne)H.beginne(s,d);WAF().rein(z,s)});return nr}
function zeig(nr){var e=AUS7?null:preisStueck(nr);return e?{nr:e.nr,name:e.name,kind:e.kind,def:e.def||'',mat:e.material||'',q:e.q}:null}

// ── Der Baum ──
function preis(t,r){var S=AS()&&AS().STUFEN[t.stufe],P=ARTEN_T[t.art].preis;return Math.round((S?S.preis:0)*(P[r]||0))}
// Auf welcher Stufe die Fremden der laufenden Runde kämpfen: die der Arena, bei The Emperor's Leftovers je Runde
function gegnerStufe(t){var L=ARTEN_T[t.art].stufen;return L?L[Math.min(t.r,L.length-1)]:t.stufe}
// Fremde eines Platzes, die noch antreten können
function steht(S){return S.fehlt?S.nr.filter(function(nr){return S.fehlt.indexOf(nr)<0}):S.nr}
function ausfall(t,i){var S=t.F[i],h=mix(mix(t.seed^SALZ^0x3c0ff1)^Math.imul(t.r*MAX_S+i+1,0x9e3779b1)),w=h%100,X=AUSFALL[t.stufe]||AUSFALL[1],n=w<X[0]?0:w<X[0]+X[1]?1:2,L=steht(S);n=Math.min(n,L.length-1);
 if(n>0)S.fehlt=(S.fehlt||[]).concat(L.map(function(nr){return[mix(h^Math.imul(nr+1,0x85ebca77)),nr]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).slice(0,n).map(function(x){return x[1]}))}
function fremdSieg(z,t,a,b){var w=welt(z),K=KAL(),q=function(x){var s=0,L=steht(x);L.forEach(function(nr){s+=K._guete(w,{k:x.k,s:x.s,nr:nr})});return s/Math.max(1,L.length)},A=t.F[a],B=t.F[b],
  c=w&&K?500+SCHAERFE*(q(A)-q(B)):500;c=Math.max(P_MIN,Math.min(1000-P_MIN,Math.round(c)));return mix(mix(t.seed^SALZ^Math.imul(t.r+1,0x9e3779b1))^Math.imul(a*MAX_S+b+1,0x85ebca77))%1000<c?a:b}
// ── Der Ablauf, offen für alle Teilnehmer (TK4) ──
// H = {ART, fremdSieg(t, a, b), preis(t, r), da(S), ende(t, i), nacht(t)}
//  ART       Tabelle der Turnierarten wie ARTEN_T, t.art wählt: {form 'baum'|'leiter'|'doppel', preis [je Runde], wahlweise nacht = Runde, vor der die Nacht liegt}
//  fremdSieg Kampf unter Fremden: Platz des Siegers (a oder b), ohne Zufall aus t.seed
//  preis     Gold für einen Sieg in Runde r (bei 'doppel' 0 = jeder Sieg, 2 = der entscheidende)
//  da        kann der Platz S noch antreten? 0, wenn dort niemand mehr lebt
//  ende      einmal am Schluss, i = Platz des Siegers oder -1; t.gold steht fest, ausgezahlt wird hier
//  nacht     vor der Nacht: gibt zurück, wann es weitergeht (steht dann in t.ab)
// t = Turnierstand wie z.tr.t, gehört dem Aufrufer, reines JSON. Vorher nötig: art, seed. Plätze: eigene {e:1, …}, fremde {…}; der Ablauf schreibt daran nur raus (Runde + 1) und auf.
//  st 1 = Kampf a gegen b offen (a ist immer ein eigener Platz, n = seine Nummer), 2 = Nacht, 3 = zu Ende
// starte(t, plaetze) mischt und läuft bis zum ersten eigenen Kampf · ergebnis(t, sieger) bucht den offenen Kampf: 0 = Seite a, 1 = Seite b, -1 = unentschieden (a kommt weiter); Tote vorher austragen, damit da(S) stimmt
// auf(t, i) Platz i gibt auf, ohne i alle eigenen; Gewonnenes bleibt · weiter(t) nach der Nacht. Rückgabe 1 = getan, 0 = hier nichts zu tun: Doppeltes und Laden mitten im Kampf ändern nichts.
function lebt(S){return(S.e?S.ids:S.nr).length>0}
// Doppel: Paarung des Kampfs n aus den Ergebnissen davor, -1 = niemand; null = entschieden
function da(t,i,dort){var S=i>=0?t.F[i]:null;return !!S&&!S.auf&&!!(dort||lebt)(S)}
function paar(t,n,dort){var K=t.kf,B=t.baum[0],s=function(i){return K[i][2]},v=function(i){var x=K[i];return x[2]<0?-1:x[0]===x[2]?x[1]:x[0]},b=function(i){return B[i]==null?-1:B[i]};
 return n===0?[b(0),b(1)]:n===1?[b(2),b(3)]:n===2?[v(0),v(1)]:n===3?[s(0),s(1)]:n===4?[v(3),s(2)]:n===5?[s(3),s(4)]:n===6&&K[5][2]===K[5][1]&&da(t,K[5][0],dort)?[K[5][0],K[5][1]]:null}
function ablauf(H){
 function art(t){return H.ART[t.art]}
 function kommt(t,i){t.nx.push(i);if(t.F[i].e)t.gold+=H.preis(t,t.r)}
 function fliegt(t,i){t.F[i].raus=t.r+1}
 function schluss(t){var i=t.rd.length?t.rd[0]:-1,w=i>=0?t.F[i]:null,R=art(t).preis.length;if(w&&w.auf){if(art(t).form!=='leiter')fliegt(t,i);w=null;i=-1}
  if(w&&w.e)for(;t.r<R;t.r++)t.gold+=H.preis(t,t.r);      // die Gegner sind ausgegangen: kampflos Sieger, voller Preis
  t.a=t.b=-1;t.st=3;H.ende(t,i)}
 function kampfOffen(t,a,b){t.a=t.F[a].e?a:b;t.b=t.F[a].e?b:a;t.n++}      // der Eigene steht immer auf Seite a
 // Leiter: der Nächste, bitte. Keiner mehr da oder „Take the gold“ = Ende
 function leiter(t){if(t.F[0].auf||t.r+1>=t.F.length){t.rd=[0];return schluss(t)}t.rd=[0,t.r+1];t.pos=0;t.a=0;t.b=t.r+1;t.n++}
 function setze(t,a,b,s){var n=t.kf.length;t.kf.push([a,b,s]);if(s>=0&&t.F[s].e)t.gold+=H.preis(t,n===6||n===5&&!paar(t,6,H.da)?2:0);
  [a,b].forEach(function(i){if(i>=0&&i!==s&&!t.F[i].raus&&(!da(t,i,H.da)||t.kf.filter(function(k){return k[2]!==i&&(k[0]===i||k[1]===i)}).length>1))t.F[i].raus=n+1})}
 function doppel(t){for(;;){var n=t.r=t.kf.length,p=paar(t,n,H.da);if(!p){var s=t.kf[n-1][2];t.rd=s>=0?[s]:[];return schluss(t)}
   var a=p[0],b=p[1],x=da(t,a,H.da),y=da(t,b,H.da);if(!x||!y){setze(t,a,b,x?a:y?b:-1);continue}
   if(t.F[a].e||t.F[b].e){t.rd=[a,b];t.pos=0;return kampfOffen(t,a,b)}
   setze(t,a,b,H.fremdSieg(t,a,b))}}
 function geh(t){var A0=art(t);t.a=t.b=-1;if(A0.form==='leiter')return leiter(t);if(A0.form==='doppel')return doppel(t);for(;;){
   if(t.pos>=t.rd.length){t.rd=t.nx;t.nx=[];t.pos=0;t.r++;t.baum.push(t.rd.slice());if(t.rd.length<=1)return schluss(t);
    if(A0.nacht===t.r&&t.rd.some(function(i){return t.F[i].e&&!t.F[i].auf})){t.st=2;t.ab=H.nacht(t);return}}      // Der zweite Tag beginnt später, wenn noch ein Eigener dabei ist
   var a=t.rd[t.pos],b=t.pos===0&&t.rd.length%2?-1:t.rd[t.pos+1],A=t.F[a],B=b>=0?t.F[b]:null,x=!!A.auf,y=!!(B&&B.auf);
   if(!B){if(x)fliegt(t,a);else kommt(t,a);t.pos++;continue}      // Freilos
   if(x||y){if(x)fliegt(t,a);else kommt(t,a);if(y)fliegt(t,b);else kommt(t,b);t.pos+=2;continue}      // aufgegeben
   if(A.e||B.e)return kampfOffen(t,a,b);
   var s=H.fremdSieg(t,a,b);kommt(t,s);fliegt(t,s===a?b:a);t.pos+=2}}
 function offenerKampf(t){return t.st===1&&t.a>=0}
 return{
  starte:function(t,plaetze){var L=plaetze,fo=art(t).form;if(fo==='leiter'&&L.length<2)return false;
   t.F=L;t.rd=fo==='leiter'?L.map(function(_,j){return j}):PT().mischen(t.seed,L.length);t.baum=[t.rd.slice()];t.nx=[];t.pos=0;t.r=0;t.n=0;t.st=1;if(fo==='doppel')t.kf=[];if(t.gold==null)t.gold=0;if(t.siege==null)t.siege=0;geh(t);return true},
  weiter:function(t){if(t.st!==2)return 0;t.st=1;geh(t);return 1},
  ergebnis:function(t,sieger){if(!offenerKampf(t))return 0;var a=t.a,b=t.b,fo=art(t).form,la=!!H.da(t.F[a]),lb=!!H.da(t.F[b]),s=sieger===1?(lb?b:la?a:-1):(la?a:lb?b:-1);
   if(fo==='leiter'){if(s===a){t.gold+=H.preis(t,t.r);t.siege++;fliegt(t,b);t.r++;geh(t);return 1}
    fliegt(t,a);if(s<0)fliegt(t,b);t.gold=t.gold>>1;t.rd=s<0?[]:[s];schluss(t);return 1}      // verloren: die Hälfte bleibt
   if(fo==='doppel'){if(s>=0&&t.F[s].e)t.siege++;setze(t,t.rd[0],t.rd[1],s);geh(t);return 1}
   if(s>=0){kommt(t,s);if(t.F[s].e)t.siege++}if(s!==a)fliegt(t,a);if(s!==b)fliegt(t,b);t.pos+=2;geh(t);return 1},
  auf:function(t,i){if(t.st!==1&&t.st!==2)return 0;var S=i==null?null:t.F[i];if(i==null)t.F.forEach(function(x){if(x.e&&!x.raus)x.auf=1});else if(S&&S.e&&!S.raus&&!S.auf)S.auf=1;else return 0;
   if(offenerKampf(t)&&(i==null||i===t.a||i===t.b))geh(t);return 1}}}
// Die Regeln der Gladiatoren für denselben Ablauf
function lauf(z){return ablauf({ART:ARTEN_T,preis:preis,da:lebt,ende:function(t,i){ende(z,t,i)},nacht:function(){return tagVon(z)+1},
 fremdSieg:function(t,a,b){var s=fremdSieg(z,t,a,b);if(ARTEN_T[t.art].je>1)ausfall(t,s);return s}})}
function starte(z,M,t,zug){var A=ARTEN_T[t.art],K=kalender(z,t.tag,t.ws),L=[],i;if(!K||K.k!==t.k||K.tag!==t.tag||K.art!==t.art)return false;
 var nm=function(id){return String(z.gla.per[id].g.name||'?').slice(0,60)};
 if(A.je>1)L.push({e:1,ids:zug.ids.slice(),nm:zug.ids.map(nm),raus:0,m:zug.ids.slice()});else zug.ids.forEach(function(id){L.push({e:1,ids:[id],nm:[nm(id)],raus:0})});
 for(i=0;i+A.je<=K.teilnehmer.length&&L.length<A.plaetze;i+=A.je){var f=K.teilnehmer[i],P={k:f.k,s:f.s,nr:K.teilnehmer.slice(i,i+A.je).map(function(x){return x.nr}),raus:0};if(A.je>1)P.m=P.nr.slice();L.push(P)}
 if(!lauf(z).starte(t,L))return false;M.n++;return true}
// ── Einladung, Titel und Ehrentafel ──
function geladen(M,tag){return M.ein>=0&&M.ein>tag-GROSS&&M.ein<tag}
// nur was das Gesicht braucht (dieselben Felder wie knapp in gesicht.js, nichts von seinen Werten außer potential, das den Blick bestimmt)
function gesicht(g){var r={},b={};['id','name','age','origin','potential','stature','statureWide','appearance','nose','teeth','skalp','dokCross','at3Herkunft'].forEach(function(k){if(g[k]!==undefined)r[k]=g[k]});if((g.scars||[]).length)r.scars=[1];
 ['head','rh','rfa','rua','rs','lh','lfa','lua','ls'].forEach(function(k){var p=g.body&&g.body[k],o={};if(!p)return;['missing','skullFracture','skullPlate'].forEach(function(f){if(p[f])o[f]=true});if(p.fracture&&p.fracture.skull)o.fracture={skull:true};b[k]=o});r.body=b;return kopie(r)}
function ehren(z,t,w,zug){var M=z.tr,p=z.gla.per[w.ids[0]],E=M.ehre,l=E[E.length-1],nr=l?l.nr+1:0,alt=p&&E.filter(function(e){return e.pid===w.ids[0]})[0];if(!p||!p.g)return null;
 var ti=alt?alt.titel:TITEL[nr%TITEL.length],nm=alt?alt.nm:String(p.g.name||'?').slice(0,60);if(!alt){p.g=Object.assign({},p.g,{name:nm+' '+ti});p.gv=(p.gv|0)+1}
 E.push({nr:nr,pid:w.ids[0],nm:nm,titel:ti,tag:tagVon(z),k:t.k,arena:String(zug&&(zug.arena||zug.ort)||'').slice(0,120),g:gesicht(p.g)});if(E.length>MAX_EHRE)E.shift();return ti}
function ende(z,t,i){var M=z.tr,zug=zugVon(z,t.q),w=i>=0?t.F[i]:null,gold=0;
 if(t.gold){if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){gold=t.gold;z.bau.gold=(z.bau.gold|0)+gold;z.bau.zaehler=(z.bau.zaehler|0)+1}}
 M.letzt={q:t.q,art:t.art,tag:t.tag,k:t.k,stufe:t.stufe,sieger:i,eigen:w&&w.e?1:0,gold:gold,tote:t.tote.slice(),gtot:t.gtot,siege:t.siege,F:t.F,baum:t.baum};if(t.kf)M.letzt.kf=t.kf;
 if(w&&w.e){if(!ARTEN_T[t.art].karte)M.ein=t.tag;else{var ti=ehren(z,t,w,zug);if(ti)M.letzt.titel=ti;var g=z.gla.per[w.ids[0]],pr=g&&g.g?gewonnen(z,t,{name:g.g.name,ort:zug&&(zug.ort||zug.arena)}):'';if(pr)M.letzt.ng=pr}}M.t=null;M.n++;
 if(zug)FA().zugHeim(z,z.gla,zug,{sieger:w&&w.e?0:1,tote:t.tote.slice(),gtot:t.gtot,preis:gold});z.gla.zaehler++}
// Wer von einem eigenen Platz kann jetzt kämpfen? Schwerverletzte nicht
function fit(z,S){return S.ids.filter(function(id){var p=z.gla.per[id];return !!p&&!!p.g&&!p.ruht})}
function offen(z,q){var M=z.tr,t=M&&M.t;return !AUS&&t&&t.st===1&&t.q===q&&t.a>=0&&z.gla?t:null}
function kann(z,t){var B=t.F[t.b];return fit(z,t.F[t.a]).length>0&&(!B.e||fit(z,B).length>0)}

// ── Befehle ──
var ARTEN={
 trMeld:function(w){return !AUS&&!!w&&typeof w==='object'&&G(w.tag,0,1e9)&&G(w.hoch,0,1)&&FA().ARTEN.fremdKampf(alsZug(w))},
 trErgebnis:function(w){return !AUS&&!!w&&typeof w==='object'&&!!w.q&&G(w.n,1,M31)&&FA().ARTEN.fremdErgebnis(w)},
 trPflege:function(w){return !AUS&&!!w&&typeof w==='object'&&txt(w.q,40)&&G(w.pid,1,M31)&&G(w.gv,0,M31)&&istG(w.g)&&!w.g.dead&&G(w.hp,0,100)&&G(w.ruht,0,1)},
 trAuf:function(w){return !AUS&&!!w&&typeof w==='object'&&txt(w.q,40)&&G(w.n,1,M31)&&G(w.alle,0,1)&&(w.pid==null||G(w.pid,1,M31))}};
function alsZug(w){var r={q:w.q,k:w.k,ort:w.ort,gr:w.gr,x:w.x,y:w.y,ids:w.ids,seed:w.seed,s:0,gk:w.k,spieltag:w.tag};if(w.tor!=null)r.tor=w.tor;if(w.arena!=null)r.arena=w.arena;return r}
function befehl(z,art,w){if(AUS||!z.gla||!z.gla.platz)return;var a=z.gla,M=z.tr,t;
 if(art==='trMeld'){if(!M||!M.plan||M.plan.tag!==w.tag||w.tag<tagVon(z))return melde(z,0,'invalid',w.q);if(M.t)return melde(z,0,'busy',w.q);
  var K=kalender(z,w.tag,Math.min(5,M.plan.stufe+w.hoch));if(!K||K.k!==w.k||K.tag!==w.tag||!ARTEN_T[K.art].an)return melde(z,0,'invalid',w.q);if(ARTEN_T[K.art].karte&&!geladen(M,K.tag))return melde(z,0,'invite',w.q);
  if(w.ids.length>ARTEN_T[K.art].eigene)return melde(z,0,'toomany',w.q);
  if(z.tick+K.weg>=(w.tag+1)*TAG)return melde(z,0,'late',w.q);
  if(!FA().zugLos(z,alsZug(w)))return melde(z,0,a.fa&&a.fa.meld&&a.fa.meld.grund||'invalid',w.q);
  M.t={q:w.q,art:K.art,tag:w.tag,k:w.k,stufe:K.stufe,ws:Math.min(5,M.plan.stufe+w.hoch),seed:w.seed>>>0,st:0,F:[],baum:[],rd:[],nx:[],pos:0,r:0,n:0,a:-1,b:-1,gold:0,pfl:0,siege:0,tote:[],gtot:0};if(ARTEN_T[K.art].karte&&M.plan.ng!=null)M.t.ng=M.plan.ng;
  M.aus=w.tag;M.plan=null;return melde(z,1,'sent',w.q)}
 if(!(t=offen(z,w.q)))return;
 if(art==='trPflege'){var p=a.per[w.pid];if(t.pfl||!ARTEN_T[t.art].pflege||!p||!p.g||p.g.dead||(p.gv|0)!==w.gv||!t.F.some(function(S){return S.e&&!S.raus&&!S.auf&&S.ids.indexOf(w.pid)>=0}))return melde(z,0,'gone',w.q);
  var g=kopie(w.g);p.g=p.g.mal&&MAL()?MAL().behalte(p.g,g):g;p.hp=w.hp;p.ruht=w.ruht;p.gv=w.gv+1;t.pfl=w.pid;a.zaehler++;return melde(z,1,'patched',w.q)}
 if(w.n!==t.n)return;var A=t.F[t.a],B=t.F[t.b];
 if(art==='trAuf'){var wer=w.alle?null:B.e&&(w.pid!=null?B.ids.indexOf(w.pid)>=0:fit(z,A).length>0)?t.b:t.a;melde(z,1,'yield',w.q);lauf(z).auf(t,wer);a.zaehler++;return}
 if(art==='trErgebnis')return kampf(z,M,t,A,B,w)}
function kampf(z,M,t,A,B,w){var a=z.gla,zug=zugVon(z,t.q);if(!zug||!kann(z,t))return melde(z,0,'hurt',w.q);
 var e=!!B.e,L=fit(z,A),vonB={},ort=zug.arena||zug.ort;if(e){fit(z,B).forEach(function(id){vonB[String(a.per[id].g.id)]=1});L=L.concat(fit(z,B))}
 var zz=Object.assign({},zug,{ids:L});if(!e){zz.gk=B.k;zz.s=B.s;try{lade('AT3ORTSNAMEN','ortsnamen.js');zz.gort=SU().ortName(welt(z),B.k)}catch(x){}}
 w=Object.assign({},w,{gtot:e?[]:w.gtot.filter(function(v){return B.nr.some(function(nr){return v===B.s*FA().BLOCK+nr})})});      // nur wer hier gekämpft hat, kann hier gestorben sein
 var b=FA().buchen(z,a,a.fa,zz,w,{id:t.q+'#'+t.n,kampf:'Tournament at '+ort,art:e?'turnier':'fremd',eigen:e,sieg:e?function(key){return w.sieger===(vonB[key]?1:0)}:null});if(!b)return;
 var da=function(id){return !!a.per[id]};zug.ids=zug.ids.filter(da);A.ids=A.ids.filter(da);if(e)B.ids=B.ids.filter(da);else B.nr=B.nr.filter(function(nr){return b.gt.indexOf(B.s*FA().BLOCK+nr)<0});
 t.tote=t.tote.concat(b.tote);t.gtot+=b.gt.length;M.n++;a.zaehler++;lauf(z).ergebnis(t,w.sieger)}
// kern.js vor glaHeil: Wer gerade im Turnier steht, heilt über Nacht nicht
function heilung(z,w){var t=z.tr&&z.tr.t;if(AUS||!t||!t.st||!w||!w.liste)return w;var x=zugVon(z,t.q);return x?Object.assign({},w,{liste:w.liste.filter(function(e){return x.ids.indexOf(e.pid)<0})}):w}

// ── alle 20 Ticks: Ankunft, einmal je Spieltag das Schild ──
function schritt(z){var a=z.gla,F=a&&a.fa,M=z.tr;if(!a||!a.platz||z.tick%20)return;
 if(F)F.zug.forEach(function(x){if(x.tr&&x.zu===1&&(AUS||!M||!M.t||M.t.q!==x.q||!ARTEN_T[M.t.art].an)){FA().zugHeim(z,a,x,{sieger:-1,tote:[],gtot:0,preis:0});a.zaehler++}});      // Turnier abgeschaltet oder verloren: heim
 if(AUS)return;if(M&&M.t&&!ARTEN_T[M.t.art].an){M.t=null;M.n++}if(!M){if(!bekannt(z))return;M=z.tr=neu()}
 if(M.t){var x=zugVon(z,M.t.q);if(!x||x.zu===2){M.t=null;M.n++}else if(x.zu===1&&M.t.st===0&&welt(z)&&!starte(z,M,M.t,x)){M.t=null;melde(z,0,'invalid',x.q)}else if(x.zu===1&&M.t.st===2&&tagVon(z)>=M.t.ab){M.n++;a.zaehler++;lauf(z).weiter(M.t)}}
 if(M.d!==tagVon(z))plane(z);if((M.plan&&M.plan.ng==null||M.t&&M.t.ng==null&&ARTEN_T[M.t.art].karte)&&welt(z))preisFest(z,M)}

// ── An das Spiel ──
function kPlan(z,K){return K?{ein:!ARTEN_T[K.art].karte||geladen(z.tr,K.tag)?1:0,art:K.art,tag:K.tag,k:K.k,stufe:K.stufe,stufen:ARTEN_T[K.art].stufen||null,weg:K.weg,sitz:K.sitz,plaetze:K.plaetze,eigene:ARTEN_T[K.art].eigene,preis:ARTEN_T[K.art].preis.map(function(p){return Math.round(p*AS().STUFEN[K.stufe].preis)}),geht:z.tick+K.weg<(K.tag+1)*TAG?1:0}:null}
// plan = Schild am Tor (null = keins), plan.hoch = dasselbe Turnier eine Stufe höher (null = gibt es hier nicht); t = laufendes Turnier; letzt = Ergebnis des vorigen; tafel = Ehrentafel.
// plan.ein=0: keine Einladung. Hängt nur die Ehrentafel, ist plan ein Platzhalter {art:'tafel', geht:0}: spiel.js lädt die Oberfläche nur, wenn plan oder t da ist, sie nimmt ihn wieder heraus
function kurz(z){if(AUS)return{aus:true};var M=z.tr;if(!M)return null;var r={n:M.n,plan:null,t:null,letzt:M.letzt?kopie(M.letzt):null,meld:M.meld,tafel:kopie(M.ehre)},t=M.t,x;if(r.letzt&&r.letzt.ng)r.letzt.ding=zeig(r.letzt.ng);
 if(M.plan&&M.plan.tag>=tagVon(z)&&(x=kPlan(z,kalender(z,M.plan.tag,M.plan.stufe)))&&ARTEN_T[x.art].an){r.plan=x;if(M.plan.ng)x.ding=zeig(M.plan.ng);var h=M.plan.stufe<5?kPlan(z,kalender(z,M.plan.tag,M.plan.stufe+1)):null;x.hoch=h&&h.stufe>x.stufe?h:null}
 if(t){x=zugVon(z,t.q);r.t={q:t.q,art:t.art,ding:t.ng?zeig(t.ng):null,tag:t.tag,k:t.k,stufe:t.stufe,gs:gegnerStufe(t),st:t.st,an:x?x.an:0,F:kopie(t.F),baum:kopie(t.baum),kf:t.kf?kopie(t.kf):null,ab:t.ab||0,runde:t.r,n:t.n,a:t.a,b:t.b,gold:t.gold,halb:ARTEN_T[t.art].form==='leiter'?t.gold>>1:null,pflege:!t.pfl&&ARTEN_T[t.art].pflege?1:0,kann:t.st===1&&t.a>=0&&kann(z,t)?1:0,
  preis:ARTEN_T[t.art].preis.map(function(p,i){return preis(t,i)}),leute:x?x.ids.map(function(id){var p=z.gla.per[id];return{pid:id,hp:p&&p.hp!=null?p.hp:100,ruht:p?p.ruht|0:0}}):[]}}
 if(!r.plan&&!r.t&&r.tafel.length)r.plan={art:'tafel',tag:0,geht:0,hoch:null};
 return r}
// volle Daten des offenen Kampfs (nur auf Nachfrage): kader = Seite a, gegen = Seite b, wenn es Eigene sind, sonst gegner = [{k, s, nr}]
function daten(z){var M=z.tr,t=M&&M.t&&offen(z,M.t.q);if(!t)return null;var zug=zugVon(z,t.q),A=t.F[t.a],B=t.F[t.b],voll=function(id){var p=z.gla.per[id];return{pid:id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp,ruht:p.ruht|0}};
 return kopie({q:t.q,n:t.n,art:t.art,stufe:gegnerStufe(t),as:t.stufe,k:t.k,runde:t.r,eigen:B.e?1:0,kann:kann(z,t)?1:0,pflege:!t.pfl&&ARTEN_T[t.art].pflege?1:0,seed:mix(t.seed^Math.imul(t.n+1,0x9E3779B1)),ort:zug?zug.ort:'',arena:zug&&zug.arena||'',gr:zug?zug.gr:0,
  kader:fit(z,A).map(voll),gegen:B.e?fit(z,B).map(voll):null,gegner:B.e?[]:steht(B).map(function(nr){return{k:B.k,s:B.s,nr:nr}}),leute:zug?zug.ids.map(voll):[]})}
// Hauptkern: Mannschaften für KA.auftrag aus daten(), w = {seed, A}; vorher SU.laden wie in fremdarena-ui.js
function teams(D,w){var U=FU(),mach=function(L){return L.map(function(k){return{kaempfer:k,reihe:'front'}})};
 return{blau:mach(U.trupp(D.kader)),rot:mach(D.gegen?U.trupp(D.gegen):D.gegner.map(function(f){return AS().anwenden(SU().kaempfer(w,f.k,f.s,f.nr),D.stufe)}))}}
// Hauptkern: Ergebnis des Kampfkerns → Befehl trErgebnis. Stehen auf beiden Seiten Eigene, zählen alle Einheiten
function ergebnis(D,erg){var e=erg;if(D.eigen)e=Object.assign({},erg,{einheiten:(erg.einheiten||[]).map(function(u){return Object.assign({},u,{team:0})})});var B=FU().ergebnisBefehl({zug:{q:D.q}},e);B.n=D.n;return B}

// ── Fingerabdruck und Spielstand ──
function stand(M){return kopie({v:V,n:M.n,d:M.d,aus:M.aus,plan:M.plan,t:M.t,letzt:M.letzt,meld:M.meld,ein:M.ein,ehre:M.ehre})}
function abdruck(M,f){f(-9201);var s=JSON.stringify(stand(M)),h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);f(h)}
// Listen der Mannschaften (wahlweise): m enthält alle Lebenden, fehlt nur Leute von nr
function okL(L,X,alle){return L==null||Array.isArray(L)&&Array.isArray(X)&&L.length<=3&&L.every(function(i,j){return G(i,0,M31)&&L.indexOf(i)===j&&(alle||X.indexOf(i)>=0)})&&(alle?X.every(function(i){return L.indexOf(i)>=0}):true)}
function okF(S){return !!S&&typeof S==='object'&&G(S.raus,0,9)&&(S.auf==null||S.auf===1)&&okL(S.m,S.e===1?S.ids:S.nr,1)&&okL(S.fehlt,S.nr,0)&&(S.e===1?Array.isArray(S.ids)&&S.ids.length<=3&&S.ids.every(function(i){return G(i,1,M31)})&&Array.isArray(S.nm)&&S.nm.length<=3&&S.nm.every(function(n){return txt(n,60)}):
 S.e==null&&G(S.k,0,16777215)&&G(S.s,0,2)&&Array.isArray(S.nr)&&S.nr.length<=3&&S.nr.every(function(i){return G(i,0,4095)}))}
function okI(L,m){return Array.isArray(L)&&L.length<=MAX_S&&L.every(function(i,j){return G(i,0,m-1)&&L.indexOf(i)===j})}
function okNg(x){return x==null||x===''||typeof x==='string'&&/^n[wsrb]\d{3}$/.test(x)}      // NG7
function okBaum(t){return Array.isArray(t.F)&&t.F.length<=MAX_S&&t.F.every(okF)&&Array.isArray(t.baum)&&t.baum.length<=6&&t.baum.every(function(L){return okI(L,t.F.length)})&&Array.isArray(t.tote)&&t.tote.length<=3&&t.tote.every(function(s){return txt(s,80)})&&
 G(t.gtot,0,99)&&G(t.siege,0,99)&&G(t.gold,0,1e9)&&txt(t.q,40)&&!!ARTEN_T[t.art]&&G(t.tag,0,1e9)&&G(t.k,0,16777215)&&G(t.stufe,0,5)&&(t.titel==null||txt(t.titel,40))&&(ARTEN_T[t.art].form==='doppel'?okKf(t.kf,t.F.length,t.st):t.kf==null)}
function okKf(L,m,st){return st===0?L==null:Array.isArray(L)&&L.length<=7&&L.every(function(x){return Array.isArray(x)&&x.length===3&&x.every(function(i){return G(i,-1,m-1)})&&(x[2]<0||x[2]===x[0]||x[2]===x[1])})}
function okE(e){return !!e&&typeof e==='object'&&G(e.nr,0,M31)&&G(e.pid,1,M31)&&txt(e.nm,60)&&txt(e.titel,40)&&G(e.tag,0,1e9)&&G(e.k,0,16777215)&&txt(e.arena,120)&&!!e.g&&typeof e.g==='object'&&!!e.g.body&&typeof e.g.body==='object'&&JSON.stringify(e.g).length<4000}
function okT(t){if(!t||typeof t!=='object'||!okBaum(t)||!ARTEN_T[t.art].form||!G(t.ws,1,5)||!G(t.seed,0,4294967295)||!G(t.st,0,2)||!G(t.pfl,0,M31)||!G(t.n,0,99)||!G(t.r,0,6))return false;var m=t.F.length;
 if(t.st===2)return !!ARTEN_T[t.art].nacht&&G(t.ab,0,1e9)&&m>1&&okI(t.rd,m)&&t.rd.length>1&&okI(t.nx,m)&&!t.nx.length&&t.pos===0&&t.a===-1&&t.b===-1;
 if(t.kf&&(!t.baum.length||t.r!==t.kf.length||String(t.rd)!==String(paar(t,t.r))))return false;
 return t.st===0?m===0:m>1&&okI(t.rd,m)&&okI(t.nx,m)&&G(t.pos,0,t.rd.length-2)&&G(t.a,0,m-1)&&G(t.b,0,m-1)&&t.a!==t.b&&t.F[t.a].e===1&&[t.rd[t.pos],t.rd[t.pos+1]].indexOf(t.a)>=0&&[t.rd[t.pos],t.rd[t.pos+1]].indexOf(t.b)>=0}
// null = unlesbar (beginnt leer); ein kaputtes Turnier fällt allein weg, dann gehen die Männer mit schritt() heim
function ausStand(d){if(!d||typeof d!=='object'||d.v!==V||!G(d.n,1,M31)||!G(d.d,-1,1e9)||!G(d.aus,-1,1e9))return null;d=kopie(d);var M=neu(),p=d.plan;M.n=d.n;M.d=d.d;M.aus=d.aus;
 if(p&&G(p.tag,0,1e9)&&G(p.stufe,1,5)){M.plan={tag:p.tag,stufe:p.stufe};if(p.ng!=null&&okNg(p.ng))M.plan.ng=p.ng}[d.t,d.letzt].forEach(function(x){if(x&&typeof x==='object'&&!okNg(x.ng))delete x.ng});if(okT(d.t))M.t=d.t;if(d.letzt&&typeof d.letzt==='object'&&okBaum(d.letzt)&&G(d.letzt.sieger,-1,d.letzt.F.length-1)&&G(d.letzt.eigen,0,1))M.letzt=d.letzt;
 M.ein=G(d.ein,-1,1e9)?d.ein:M.letzt&&M.letzt.eigen&&!ARTEN_T[M.letzt.art].karte?M.letzt.tag:-1;if(Array.isArray(d.ehre))M.ehre=d.ehre.filter(okE).slice(-MAX_EHRE);      // Stand von vor TR5: Der letzte Sieg zählt als Einladung
 if(d.meld&&G(d.meld.tick,0,4e15)&&txt(d.meld.grund,40)&&txt(d.meld.q,40))M.meld={tick:d.meld.tick,ok:d.meld.ok?1:0,grund:d.meld.grund,q:d.meld.q};return M}

var P={ablauf:ablauf,ARTEN:ARTEN,ARTEN_T:ARTEN_T,AUSFALL:AUSFALL,TITEL:TITEL,paar:paar,geladen:geladen,waehle:waehle,aus7:function(v){AUS7=!!v},AB_KAEMPFE:AB_KAEMPFE,neu:neu,befehl:befehl,schritt:schritt,heilung:heilung,kurz:kurz,daten:daten,teams:teams,ergebnis:ergebnis,stufeFuer:stufeFuer,schildStufe:schildStufe,kraft:kraft,
 abdruck:abdruck,stand:stand,ausStand:ausStand,aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENATURNIER=P;
})(typeof self!=='undefined'?self:this);
