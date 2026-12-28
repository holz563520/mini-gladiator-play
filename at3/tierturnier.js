// WAS DIE DATEI TUT: Das Tierturnier im Weltkern (Schritt TK10, TIERTURNIER_FAHRPLAN.md; self.AT3TIERTURNIER): Schild, Anmeldung, Reise im Käfigkarren, Ringe, Runde für Runde kämpfen, Preis, Einladung, Titel, Heimreise.
// Nur Rechnung, keine Oberfläche. Kalender: tierturnier-termine.js (nur die Tage 16 und 28). Baum, Leiter, Freilos, Aufgabe und zweiter Tag kommen aus arenaturnier.js ablauf(H), hier steht kein zweiter Turnierkern.
// Tiere, Gesundheit, Lernen, Tod und Buch gehören dem Tierstall (tierstall.js buche), die Gegner tierfeld.js, gekämpft wird im Kampfkern (tierring.js, Auftrag 'tierring') in einem eigenen Worker wie bei tiertraining.js.
//
// Spielstand z.tkt (freiwillig, entsteht mit der ersten Anmeldung, höchstens 8 KB; wer nie hingeht, hat keinen und zahlt nichts):
//  {v, n Zähler, d Tag des letzten Tagesblicks, plan {tag, stufe} Schild hängt, vk [tag, k] letzter besuchter Ort, ein {id:[Siege, Endkämpfe]} seit der letzten Ark, eind, letzt, lk letzter Kampf {n, ring, runde, tuch, sieger, ende, zeit, a, b},
//   und solange ein Turnier läuft: q, termin, form, stufe, ws, k, st:'hin'|'da'|'nacht'|'heim', ids, ringe:[{sorte, form, kg, nf, p, pl, zu, sg, t:Turnierstand für ablauf}], tuch:{id:35}, ochse, heim:Tick,
//   tag, weg, ab, an, bis, seed, gold, tote, w {n, halt} = Kampf n wird gerade gerechnet}. st '' = kein Turnier, alle daheim.
//  Platz im Ring: eigenes Tier {e:1, id, nm, kg, k Kämpfe, s Siege} · fremdes {i Nummer im Feld von tierfeld.js, hp, k}; dazu raus, auf (ablauf) und tot.
//
// Schnittstelle (fest, siehe Fahrplan):
//  offen(z) → der nächste Kampf mit eigenem Tier {q, n, ring, auftrag, runde, bis, rechnet} oder null · auftrag = Wunsch für tierring.js (derselbe, den der Weltkern rechnet)
//  stand(z) → für Oberfläche, Kalender und Käfigkarren: {tag, naechster:Termin, lauf:{q, termin, st, ids, tiere, tote, ochse, ab, an, heim, bis, gold, ringe …}|null, offen, kampf, letzt, geladen, meld}
//  termin(z, tag, hoch) → Termin mit Stufe und Ort, fest = Schild hängt · kann(z, termin, tier, form) → '' oder Grund · schild(z) → Stufe des Schilds
//  Befehle: tkMeld {q, termin:'TK:<tag>', ids, form, ochse, hoch 0|1} · tkKampf {q, n, tuch, halt} rechnet und bucht genau einmal · tkGenug {q, id} That is enough / Take the gold · tkHeim {q} alle heim
//   tuch 45|35|25|15|0, bei zwei eigenen Tieren im selben Kampf wahlweise [a, b]; fehlt es, gilt die letzte Wahl für das Tier, sonst 35 (Fair). No towel (0) kommt nie von selbst.
//  Quittung stand().meld {n, q, ok, grund}: off · busy (Turnier läuft schon oder ein Kampf wird gerechnet) · invalid · early (Schild hängt noch nicht) · late (Karren käme zu spät) · form · gone · hurt, away (vom Tierstall)
//   · noring · invite · cart (Bär oder Katze fährt allein) · towel (Dinner Theatre: Handtuch unter dem kleinsten erlaubten) · error (Kampfkern ausgefallen, der Kampf bleibt offen). Meldung at3:tierturnier nur bei Änderung, Frage kern.tierturnier().
//
// Ablauf: Mit tkMeld fährt der Karren sofort los (hin), wartet vor Ort und steht ab 8 Uhr des Turniertags im Ring (da). Jeder Ring ist ein Turnierstand für ablauf(H). Kämpfe unter Fremden rechnet der Weltkern selbst
// (Stufe, Gesundheit, Gewicht, Seed; Wunden bleiben auch ihnen), vor jedem Kampf mit eigenem Tier hält er an. tkKampf merkt nur n und halt; der Kampf wird bestellt, die Weltuhr wartet auf das Ergebnis (vorab),
// im nächsten Tick wird gebucht: Tierstall (Gesundheit, Gelerntes, Bilanz, Tod), Erben der Konkurrenz (tierfeld.js gefallen), dann ablauf.ergebnis. Speichern mittendrin: der Auftrag entsteht aus dem Stand neu, also gleich.
// Zwischen den Runden: ein Eimer Wasser, 8 Punkte (nicht für Rinder und Hähne). Nacht bei The Ark: Heilung wie daheim (Tierstall), Fremde ebenso. Wer bis Mitternacht nicht antritt, hat für heute genug: Gewonnenes bleibt.
// Sind alle Ringe zu Ende, fährt der Karren heim; das Gold kommt mit ihm an, genau einmal. Einladung zu The Ark: seit der letzten ein Last Beast Standing gewonnen oder zweimal im Endkampf gestanden, gilt für das Tier.
// Titel: Wer The Ark gewinnt, bekommt einen aus TITEL in sein Buch (z.tks, Feld ti), höchstens einen. Der Käfigkarren belegt keinen Arenazug, z.tr und fremdarena.js werden nie angefasst.
// Dinner Theatre (TK10b, der Ring ist AN): Leiter über drei Gänge (ablauf form 'leiter', verloren = die Hälfte, Take the gold = tkGenug), Gänge und kleinstes erlaubtes Handtuch (ab, sonst Quittung towel) aus tierring/mann.js (TK7).
//  Die Männer eines Gangs kommen aus einer Schule der Arena. Gebaut werden sie dort, wo gekämpft wird (Kampfkern, Kampffenster): Der Auftrag trägt als b nur Verweise aus AT3TIERMANN.verweise
//  [{k, s, nr, stufe, gr, ws, ort}], rund 70 Zeichen je Mann. So lädt der Weltkern weder Texte noch Arsenal noch das Verzeichnis der Schulen, nur mann.js mit seiner Tabelle (bei der ersten Frage nach einem Dinner-Ring)
//  und schulen.js (beim ersten Gang). Wer aus der Schule schon gefallen ist, steht nicht im Ring: Die Totenliste des Orts wird bei der Anmeldung festgehalten (Ring ft), damit Speichern, Ansehen und Rechnen denselben Gang sehen.
//  Was im Ring geschieht, bleibt im Ring: Fällt ein Mann, wird er nirgends ausgetragen (fremdarena.js bleibt unberührt). Der letzte Kampf nennt je Mann Gesundheit und Tod (lk.b.maenner), offen() das kleinste Handtuch (ab).
//  Eingeschaltet wird einmal beim ersten Blick in den Kalender: AT3TIERTERMINE.gaengeVon(AT3TIERMANN.gaenge). maennerVon(f) ersetzt die Verweise (Tests): f(z, {k, stufe, sorte, kg, gang, seed, gaenge, tot}) → b.
//  Notausschalter ?tk10b=0 (auch ?tk7=0): kein Dinner-Ring, an dem Termin steht wieder nur One Bite offen; ein laufender Dinner-Ring endet beim nächsten Blick mit dem schon Gewonnenen.
// Kosten: ohne z.tkt nichts. Sonst alle 20 Ticks ein Blick, im Ring alle 200 Ticks eine Frage an den Tierstall (sind alle noch da?), einmal je Spieltag das Schild, je Kampf eine Frage an Tierstall und Tierfeld; nichts wächst mit der Welt. Kein Math.random. Zahlen sind Vorschläge (Regel 11).
// Notausschalter ?tk10=0 und ?tk=0: kein Termin, kein Befehl; wer unterwegs ist, ist sofort daheim, schon Gewonnenes wird ausgezahlt.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]tk(10)?=0(?![0-9])/.test(Q),AUSD=/[?&]tk10b=0(?![0-9])/.test(Q),BLOCK=4096,TAG=12000,STAND=1,WASSER=8,HEIL=15,VORGABE=35,MIN_HP=35,MAXB=8000,MAXFT=36,WARTE=20000,PAUSE=0,SALZ=0x51ab7e,VON=.85,BIS=1.15;
var TUECHER=[45,35,25,15,0],GEGNER=[0,.5,1.5,2.5,4,5.5],EINZELN={katze:1,baer:1},TROCKEN={rind:1,hahn:1},ZUST=['hin','da','nacht','heim'];
// Kampf unter Fremden: Gewicht eines Stufenunterschieds je Art (gemessen in TK8) und was dem Sieger an Gesundheit bleibt, in Zehnteln der Kämpfe (Prozent seiner Gesundheit davor; Rinder verlieren nur Puste)
var VORTEIL={hund:.8,katze:.05,baer:.15,rind:.25,hahn:.1};
var BLEIBT={hund:[55,62,68,74,79,84,88,92,96,100],katze:[55,62,68,74,79,84,88,92,96,100],baer:[58,64,70,75,80,85,89,93,96,100],rind:[88,89,90,90,90,90,91,91,92,92],hahn:[62,68,72,76,80,83,86,90,94,98]};
var TITEL=['Terror of the Second Row','Who Ate the Referee','Unbeaten, Largely Unfed','Pride of the Insurance Claim','Last One Off the Boat','The Reason for the Fence','Champion of All That Remains',
 'Scourge of the Front Bench','Never Asked Back','Bane of the Catering','Still Chewing','Two of Every Kind, Now One'];
var GEH={};
function mod(g,f){if(root[g])return root[g];if(NODE){try{var m=require('./'+f);return root[g]||m}catch(e){return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function TM(){return mod('AT3TIERMANN','tierring/mann.js')}      // TK7: Gänge und Verweise auf die Männer
// TK10b: Der Ring des Dinner Theatre geht einmal an, sobald der Kalender zum ersten Mal gefragt wird. Danach gilt, was gaengeVon zuletzt gesetzt hat
var DINNER=0;
function KT(){var K=mod('AT3TIERTERMINE','tierturnier-termine.js'),M;if(K&&!DINNER){DINNER=1;M=AUS||AUSD?null:TM();if(M&&!M.AUS&&M.verweise)K.gaengeVon(M.gaenge)}return K}
function ST(){return mod('AT3TIERSTALL','tierstall.js')}
function TF(){return mod('AT3TIERFELD','tierfeld.js')}
function AT(){return mod('AT3ARENATURNIER','arenaturnier.js')}
function HOF(){return mod('AT3HAHNHOF','hahn/hahnhof.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function WG(){return root.AT3TIERWAAGE||null}      // TK9
function eigen(o,k){return Object.prototype.hasOwnProperty.call(o,k)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&!!s&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function eins(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function okTuch(v){return TUECHER.indexOf(v)>=0}

// ── Rechner: ein eigener Kampfkern, nur solange ein Kampf offen ist (wie tiertraining.js). Gleicher Auftrag = gleiches Ergebnis ──
var ERG={},ERGN=0,LISTE=[],KERN=null,LAUF=null,EIGEN=null,WECK=null,MAENNER=null;
function abgelegt(k,r){if(++ERGN>16){ERG={};ERGN=1}ERG[k]=r;if(WECK){var f=WECK;WECK=null;f()}}
function okErg(r){return !!r&&(r.sieger===0||r.sieger===1||r.sieger===-1)&&!!r.a&&!!r.b&&typeof r.a.hp==='number'&&r.a.hp>=0&&r.a.hp<=100}
function bestellen(w){var k=JSON.stringify(w);if(eigen(ERG,k)||LAUF&&LAUF.k===k||LISTE.some(function(x){return x.k===k}))return k;
 if(EIGEN){var r=null;try{r=EIGEN(kopie(w))}catch(e){}abgelegt(k,okErg(r)?kopie(r):{fehler:1});return k}
 if(typeof root.Worker!=='function'){abgelegt(k,{fehler:1});return k}LISTE.push({k:k,mal:0});weiterR();return k}
function schlussR(){if(KERN){try{KERN.terminate()}catch(e){}KERN=null}}
function weiterR(){if(LAUF)return;var x=LISTE.shift();if(!x){schlussR();return}LAUF=x;
 function aus(r,m){if(LAUF!==x)return;clearTimeout(x.uhr);LAUF=null;if(okErg(r))abgelegt(x.k,r);
  else{if(root.console)root.console.warn('Beast tournament:',m);schlussR();if(++x.mal<2)LISTE.unshift(x);else abgelegt(x.k,{fehler:1})}
  root.setTimeout(weiterR,PAUSE)}
 x.uhr=root.setTimeout(function(){aus(null,'timeout')},WARTE);
 try{if(!KERN)KERN=new root.Worker('kampfkern.js'+Q);KERN.onerror=function(e){aus(null,e&&e.message||'fight core failed')};
  KERN.onmessage=function(e){var d=e.data;if(d&&d.nr===x.k)aus(d.ergebnis,d.fehler)};KERN.postMessage({art:'tierring',nr:x.k,wunsch:JSON.parse(x.k)})}catch(e){aus(null,String(e&&e.message||e))}}
// Vor jedem Tick (weltkern.js): false = die Weltuhr wartet, bis der bestellte Kampf gerechnet ist
function vorab(z,weck){var T=lauf(z),o;if(AUS||!T||!T.w)return true;o=offen(z);if(!o||o.n!==T.w.n)return true;if(!eigen(ERG,bestellen(o.auftrag))){WECK=weck;return false}return true}

// ── Stand ──
function neu(){return{v:STAND,n:1,d:-1,plan:null,vk:null,ein:{},eind:-1,letzt:null,lk:null,q:'',termin:'',form:'',stufe:0,ws:0,k:-1,st:'',ids:[],ringe:[],tuch:{},ochse:'',heim:0,tag:0,weg:0,ab:0,an:0,bis:0,seed:0,gold:0,tote:[],w:null}}
function leeren(T){var L=neu(),k;for(k in L)if(['v','n','d','plan','vk','ein','eind','letzt','lk'].indexOf(k)<0)T[k]=L[k];T.n++}
function lauf(z){var T=z&&z.tkt;return T&&!T.roh&&T.st?T:null}
function quitt(z,w,grund){var M=z.tktM||(z.tktM={n:0,m:null});M.n++;if(w)M.m={n:M.n,q:w.q,ok:grund?0:1,grund:grund||''};return M.m}
function zahle(z,g){if(!(g>0))return;if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold=(z.bau.gold|0)+g;z.bau.zaehler=(z.bau.zaehler|0)+1}}

// ── Schild und Termin ──
// Stufe eines Tiers, schon eine tiefer (TK9 liga); ohne Waage aus der Kampfstufe: die höchste Arenastufe, deren Gegner es erreicht, minus eins
function liga(t){var W=WG(),r=0,i;if(W&&W.liga){r=W.liga(t)|0;return Math.max(1,Math.min(5,r))}for(i=1;i<=5;i++)if(t.stufe+.5>=GEGNER[i])r=i;return Math.max(1,r-1)}
// Das Schild richtet sich nach dem besten freien Tier (ist keins frei, nach dem besten überhaupt)
function schild(z){var S=ST(),b=0,f=0;if(!S)return 1;S.tiere(z).forEach(function(t){var l=liga(t);if(l>b)b=l;if(l>f&&S.frei(z,t.id).ok)f=l});return f||b||1}
// Für Auskünfte (Kalender, Oberfläche) je Spieltag und Stand der Tiere einmal gerechnet; alles, was in den Spielstand geht (Anmeldung, Schild festhalten), rechnet frisch
var SM={k:'',v:1};function schildMerk(z){var k=(z.tick/TAG|0)+':'+(z.gla?z.gla.zaehler|0:0)+':'+(z.version|0)+':'+(z.wg?z.wg.seed>>>0:0);if(SM.k!==k)SM={k:k,v:schild(z)};return SM.v}
function geladen(T,id){var e=T&&T.ein&&T.ein[id];return !!e&&(e[0]>=1||e[1]>=2)}
function termin(z,tag,hoch,frisch){var K=KT(),w=K&&K.welt(z),h=w&&z.gla&&K.heimat(z),p=K&&K.platz(tag);if(AUS||!p||!h)return null;
 var T=z.tkt&&!z.tkt.roh?z.tkt:null,laeuft=!!(T&&T.st&&T.tag===tag),fest=T&&T.plan&&T.plan.tag===tag?T.plan:null,vp=T&&T.vk?K.platz(T.vk[0]):null,meide=vp&&vp.nr===p.nr-1?T.vk[1]:-1;
 var t=K.rechne(w,h,tag,laeuft?T.ws:Math.min(5,(fest?fest.stufe:frisch?schild(z):schildMerk(z))+(hoch?1:0)),meide);if(!t)return null;t.fest=fest||laeuft?1:0;
 if(t.form==='ark'&&!(T&&Object.keys(T.ein).some(function(id){return geladen(T,id)})))t.einlass='tk.invite';return t}
// Warum ein Tier an diesem Termin in dieser Form nicht antreten kann ('' = es kann). x = Eintrag aus AT3TIERSTALL.tiere
function kann(z,t,x,form){var T=z.tkt&&!z.tkt.roh?z.tkt:null,R=null,i;form=form||t.form;for(i=0;i<t.ringe.length;i++)if(t.ringe[i].sorte===x.sorte)R=t.ringe[i];
 if(!R||!R.formen.some(function(f){return f.form===form}))return 'noring';if(form==='ark'&&!geladen(T,x.id))return 'invite';return ''}

// ── Ringe ──
function feld(z,T,R){return TF().feld(z,{id:T.termin,tag:T.tag,k:T.k,stufe:T.stufe},R.sorte,R.kg,R.nf)}
// Gesundheit, mit der ein Platz in den nächsten Kampf geht: nach dem ersten Kampf ein Eimer Wasser
function rein(R,S,hp){return Math.max(1,Math.min(100,Math.round(hp)+(S.k>0&&!TROCKEN[R.sorte]?WASSER:0)))}
function regeln(z,T,R){var F=null,K=KT();return AT().ablauf({ART:K.FORMEN,da:function(S){return !S.tot},nacht:function(){return T.tag+1},ende:function(t,i){R.sg=i},
 preis:function(t,r){return Math.round(R.p*(K.FORMEN[t.art].preis[r]||0))},
 fremdSieg:function(t,a,b){F=F||feld(z,T,R);var A=t.F[a],B=t.F[b],x=F[A.i],y=F[B.i],v=VORTEIL[R.sorte]*(x.stufe-y.stufe)+.03*(rein(R,A,A.hp)-rein(R,B,B.hp))+2*Math.log(x.kg/y.kg),
   c=Math.max(100,Math.min(900,Math.round(1000/(1+Math.exp(-v))))),h=mix(mix(t.seed^SALZ^Math.imul(t.r+1,0x9e3779b1))^Math.imul(a*64+b+1,0x85ebca77)),s=h%1000<c?a:b,W=t.F[s];
  W.hp=Math.max(1,Math.round(rein(R,W,W.hp)*BLEIBT[R.sorte][(h>>>10)%10]/100));W.k++;return s}})}
// Dinner Theatre: die Männer des Gangs als Verweise (gebaut werden sie beim Kampf, tierring/mann.js). tot = wer aus der Schule bei der Anmeldung schon gefallen war. null = kein Gang (Tabelle oder Schule fehlt)
var VM={k:'',v:null};
function maenner(z,T,R){var t=R.t,G=KT().gaenge(R.sorte,R.kg,T.stufe),M=null,tot={},s,k,w;if(!G||!G[t.r])return null;
 k=[z.wg?z.wg.seed>>>0:0,T.k,T.stufe,R.sorte,R.kg,t.r,t.seed,R.ft?R.ft.join('.'):''].join(':');if(!MAENNER&&VM.k===k)return VM.v;
 for(s=0;s<3;s++)tot[s]=(R.ft||[]).filter(function(v){return Math.floor(v/BLOCK)===s}).map(function(v){return v%BLOCK});
 try{if(MAENNER)M=MAENNER(z,{k:T.k,stufe:T.stufe,sorte:R.sorte,kg:R.kg,gang:t.r,seed:t.seed,gaenge:G,tot:tot});else{w=KT().welt(z);M=w&&TM()?TM().verweise(w,T.k,T.stufe,G,t.r,t.seed,tot):null}}catch(e){M=null}
 M=Array.isArray(M)&&M.length?M:null;if(!MAENNER)VM={k:k,v:M};return M}
function hahnVon(z,id){var H=HOF(),L=H&&H.trainiert?H.trainiert(z):[],r=id.slice(7),i;for(i=0;i<L.length;i++)if(L[i].id===r)return L[i].form();return null}
// Der Wunsch für tierring.js: derselbe für Ansehen (TK12) und Rechnen
function auftrag(z,T,R){var t=R.t,A=t.F[t.a],B=t.F[t.b],L=ST().tiere(z),F=null,d=tagVon(z),o;
 function seite(S){var x,f,s;if(S.e){x=eins(L,S.id);if(!x)return null;s={key:S.id,klasse:x.klasse,sorte:x.art,seed:x.seed,stufe:x.stufe,hp:rein(R,S,x.hp)};if(R.sorte==='hahn')s.hahn=hahnVon(z,S.id);return s}
  F=F||feld(z,T,R);f=F[S.i];if(!f)return null;s={key:'f:'+(f.id||S.i),klasse:f.klasse,sorte:f.sorte,seed:f.seed,stufe:f.stufe,hp:rein(R,S,S.hp)};if(R.sorte==='hahn')s.hahn=TF().hahn(null,f);return s}
 function tuch(S){if(S.e)return eigen(T.tuch,S.id)?T.tuch[S.id]:VORGABE;F=F||feld(z,T,R);return F[S.i]?F[S.i].tuch|0:VORGABE}
 o={seed:mix(t.seed^Math.imul(t.n+1,0x9E3779B1))||1,sorte:R.sorte,form:'tier',a:seite(A),tuch:[tuch(A),VORGABE],halt:T.w&&T.w.halt!=null?T.w.halt:null};
 if(R.form==='dinner'){o.form='mann';o.tuch=[o.tuch[0]];o.b=maenner(z,T,R)}
 else{o.b=seite(B);o.tuch[1]=tuch(B)}
 if(R.sorte==='hahn')o.tag=d;return o}
function offen(z){var T=lauf(z),i,t,a;if(AUS||!T||T.st!=='da')return null;for(i=0;i<T.ringe.length;i++){t=T.ringe[i].t;if(T.ringe[i].zu||t.st!==1||t.a<0)continue;a=auftrag(z,T,T.ringe[i]);if(!a.a||!a.b)continue;
  a={q:T.q,n:i*100+t.n,ring:i,auftrag:a,runde:t.r,bis:T.bis,rechnet:T.w?1:0};if(T.ringe[i].form==='dinner')a.ab=abVon(T,T.ringe[i]);return a}return null}
// kleinstes erlaubtes Handtuch des Gangs (TK7): darunter stürben zu viele
function abVon(T,R){var G=KT().gaenge(R.sorte,R.kg,T.stufe),g=G&&G[R.t.r];return g?g.ab|0:0}

// ── Ablauf ──
function ankunft(z,T){var S=ST(),L=S.tiere(z);T.st='da';T.bis=(T.tag+1)*TAG;T.ringe.forEach(function(R){var P=R.pl.map(function(id){var x=eins(L,id);return{e:1,id:id,nm:x?x.name.slice(0,24):'?',kg:x?x.kg:R.kg,k:0,s:0}}),i;
  for(i=0;i<R.nf;i++)P.push(R.form==='dinner'?{g:i,hp:100,k:0}:{i:i,hp:100,k:0});if(!regeln(z,T,R).starte(R.t,P)){R.t.st=3;R.t.gold=0;R.sg=-1}});nach(z,T)}
// Nach jeder Änderung: verschwundene Tiere austragen, fertige Ringe abschließen, Zustand des Turniers setzen
function nach(z,T){var L=null,noch=true,g=0;while(noch&&g++<60){noch=false;T.ringe.forEach(function(R){var t=R.t;if(R.zu)return;
   if(t.st===1&&t.a>=0){L=L||ST().tiere(z);var A=t.F[t.a],B=t.F[t.b],fa=A.e&&!A.tot&&!eins(L,A.id),fb=B.e&&!B.tot&&!eins(L,B.id);if(fa||fb){if(fa)A.tot=1;if(fb)B.tot=1;regeln(z,T,R).ergebnis(t,fa?1:0);noch=true}}
   if(t.st===3){abschluss(z,T,R);noch=true}})}
 if(T.ringe.some(function(R){return !R.zu&&R.t.st===1}))T.st='da';else if(T.ringe.some(function(R){return !R.zu&&R.t.st===2}))T.st='nacht';else{T.st='heim';T.heim=z.tick+T.weg;T.w=null}T.n++}
function titel(z,T,id){var e=z.tks&&z.tks.t&&z.tks.t[id],hat={},L,k;if(!e||e.ti)return null;for(k in z.tks.t)if(z.tks.t[k].ti)hat[z.tks.t[k].ti]=1;L=TITEL.filter(function(x){return !hat[x]});if(!L.length)L=TITEL;
 e.ti=L[mix(T.seed^hash(id))%L.length];return e.ti}
function abschluss(z,T,R){var t=R.t;R.zu=1;T.gold+=t.gold|0;(t.F||[]).forEach(function(S,i){if(!S.e)return;if(S.tot){delete T.ein[S.id];return}
  if(R.form==='last'){var e=T.ein[S.id]||[0,0];if(R.sg===i)e[0]++;if(t.baum.some(function(b){return b.length===2&&b.indexOf(i)>=0}))e[1]++;if(e[0]||e[1])T.ein[S.id]=e}
  if(R.form==='ark'&&R.sg===i&&t.F.length>2)S.ti=titel(z,T,S.id)||undefined})}
function morgen(z,T){T.ringe.forEach(function(R){if(R.zu||R.t.st!==2)return;R.t.F.forEach(function(S){if(!S.e&&!S.raus&&!S.tot)S.hp=Math.min(100,S.hp+HEIL)});regeln(z,T,R).weiter(R.t)});T.bis=(T.tag+2)*TAG;nach(z,T)}
function bilanz(T){var L=[];T.ringe.forEach(function(R,ri){(R.t.F||[]).forEach(function(S,i){if(S.e)L.push({id:S.id,name:S.nm,sorte:R.sorte,ring:ri,kaempfe:S.k|0,siege:S.s|0,platz:R.sg===i?1:0,tot:S.tot?1:0,titel:S.ti||null})})});return L}
function daheim(z,T,aus){var g=T.gold|0;if(aus)T.ringe.forEach(function(R){if(!R.zu)g+=R.t.gold|0});zahle(z,g);
 T.letzt={q:T.q,termin:T.termin,tag:T.tag,k:T.k,form:T.form,stufe:T.stufe,gold:g,heim:tagVon(z),tiere:bilanz(T),tote:T.tote.slice(0,2)};if(aus)T.letzt.aus=1;if(T.st!=='hin'||!aus)T.vk=[T.tag,T.k];leeren(T);quitt(z)}

// Das Ergebnis des bestellten Kampfs buchen: genau einmal, weil danach ein anderer Kampf (oder keiner) offen ist
function buchen(z,T){var o=offen(z),w=T.w,S=ST(),e;if(!o||o.n!==w.n){T.w=null;T.n++;return}var ek=bestellen(o.auftrag);e=ERG[ek];if(!e)return;T.w=null;T.n++;
 if(e.fehler){delete ERG[ek];quitt(z,{q:T.q},'error');return}
 var R=T.ringe[o.ring],t=R.t,A=t.F[t.a],B=t.F[t.b],F=B.e||R.form==='dinner'?null:feld(z,T,R),f=F?F[B.i]:null,q=T.q+':'+o.n,tu=o.auftrag.tuch,sa=e.sieger===0?1:e.sieger===1?0:-1;
 function eig(P,x,sieg,geg,tuch){S.buche(z,P.id,q,{sieg:sieg,hp:x.hp,tot:x.tot?1:0,lern:x.lern==null?null:x.lern,gegner:geg,runde:t.r+1,tuch:tuch,hahn:x.hahn,kills:x.kills});P.k++;if(sieg===1)P.s=(P.s|0)+1;
  if(x.tot){P.tot=1;T.tote.push({id:P.id,name:P.nm,sorte:R.sorte})}}
 eig(A,e.a,sa,B.e?B.nm:f?String(f.id||f.name).slice(0,24):'men',tu[0]);
 if(B.e)eig(B,e.b,sa<0?-1:1-sa,A.nm,tu[1]);else if(f){B.hp=Math.max(0,Math.min(100,Math.round(+e.b.hp||0)));B.k++;if(e.b.tot){B.tot=1;if(f.id)TF().gefallen(z,f.id)}}
 T.lk={n:o.n,ring:o.ring,runde:t.r,tuch:tu,sieger:e.sieger,ende:e.ende||'',zeit:Math.round((+e.zeit||0)*10)/10,a:{id:A.id,hp:Math.round(e.a.hp),tot:e.a.tot?1:0},b:{id:B.e?B.id:null,name:B.e?B.nm:f?f.name:'',hp:Math.round(+e.b.hp||0),tot:e.b.tot?1:0}};
 if(Array.isArray(e.b.maenner))T.lk.b.maenner=e.b.maenner.slice(0,6).map(function(m){return{hp:Math.max(0,Math.min(100,Math.round(+m.hp||0))),tot:m.tot?1:0}});
 // Dinner Theatre: Läuft die Uhr ab, hat keiner gewonnen (TK7). Dann ist Schluss wie bei Take the gold: kein Preis für diesen Gang, das schon Gewonnene bleibt ganz
 if(R.form==='dinner'&&e.sieger===-1&&!e.a.tot)regeln(z,T,R).auf(t);else regeln(z,T,R).ergebnis(t,e.sieger);nach(z,T);quitt(z)}

// Ist ein eigenes Tier, das gleich dran wäre, nicht mehr im Stall (auf einem Weg verschwunden, den dieser Schritt nicht kennt)?
function fehlt(z,T){var L=null;return T.ringe.some(function(R){var t=R.t;if(R.zu||t.st!==1||t.a<0)return false;L=L||ST().tiere(z);return[t.F[t.a],t.F[t.b]].some(function(P){return P.e&&!P.tot&&!eins(L,P.id)})})}
// Dinner-Ring, dessen Gang es nicht mehr gibt (?tk10b=0 oder ?tk7=0 mitten im Turnier): Schluss mit dem schon Gewonnenen, wie Take the gold
function ohneGang(z,T){var n=0;T.ringe.forEach(function(R){if(R.form==='dinner'&&!R.zu&&R.t.st===1&&!maenner(z,T,R)){regeln(z,T,R).auf(R.t);n=1}});return n}
// einmal je Spieltag: Schild festhalten, sobald es hängt; Einladungen verfallen, wenn The Ark vorbei ist
function taeglich(z,T,d){var K=KT(),n=K?K.naechster(d):-1,t,x,a=-1;if(!K)return;
 if(n>0&&(!T.plan||T.plan.tag<n)&&!(T.st&&T.tag===n)){t=termin(z,n,0,1);if(t&&d>=t.ansage){T.plan={tag:n,stufe:schild(z)};T.n++}}
 for(x=d;x>d-2*K.KREIS-1&&x>0&&a<0;x--){var p=K.platz(x);if(p&&p.form==='ark')a=x}
 if(a>T.eind&&d>a+1&&!T.st){T.ein={};T.eind=a;T.n++}}
function schritt(z){var T=z.tkt,d;if(!T||T.roh||!z.gla)return;if(AUS){if(T.st)daheim(z,T,1);return}d=tagVon(z);if(T.d!==d){T.d=d;taeglich(z,T,d)}
 if(!T.st)return;
 if(T.st==='hin'){if(z.tick>=Math.max(T.an,T.tag*TAG+KT().BEGINN))ankunft(z,T);return}
 if(T.st==='nacht'){if(d>T.tag)morgen(z,T);return}
 if(T.st==='da'){if(T.w)return buchen(z,T);if(z.tick>=T.bis){T.ringe.forEach(function(R){if(!R.zu&&R.t.st===1)regeln(z,T,R).auf(R.t)});nach(z,T);quitt(z)}else if(z.tick%200===0&&(fehlt(z,T)|ohneGang(z,T))){nach(z,T);quitt(z)}return}
 if(z.tick>=T.heim)daheim(z,T)}

// ── Befehle ──
var ARTEN={tkMeld:function(w){var K=KT();return !!w&&!!K&&txt(w.q,40)&&typeof w.termin==='string'&&/^TK:\d{1,7}$/.test(w.termin)&&Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=2&&w.ids.every(function(i){return txt(i,48)})&&
   w.ids[0]!==w.ids[1]&&typeof w.form==='string'&&eigen(K.FORMEN,w.form)&&(w.ochse==null||typeof w.ochse==='string'&&w.ochse.length<=48)&&(w.hoch==null||w.hoch===0||w.hoch===1)},
 tkKampf:function(w){return !!w&&txt(w.q,40)&&ganz(w.n,0,999)&&(w.tuch==null||okTuch(w.tuch)||Array.isArray(w.tuch)&&w.tuch.length===2&&w.tuch.every(function(v){return v==null||okTuch(v)}))&&
   (w.halt==null||typeof w.halt==='number'&&w.halt>=0&&w.halt<=120)},
 tkGenug:function(w){return !!w&&txt(w.q,40)&&txt(w.id,48)},
 tkHeim:function(w){return !!w&&txt(w.q,40)}};
function meld(z,w){var K=KT(),S=ST(),T=z.tkt,d=tagVon(z),tag=+w.termin.slice(3),t,L,X=[],g='',R=[],seed;if(T&&T.st)return quitt(z,w,'busy');if(!K||!S||!TF()||!AT())return quitt(z,w,'off');
 t=termin(z,tag,w.hoch,1);if(!t||tag+t.tage<=d)return quitt(z,w,'invalid');if(d<t.ansage)return quitt(z,w,'early');if(z.tick+t.weg>tag*TAG+K.BEGINN)return quitt(z,w,'late');
 if(w.form!==t.form&&w.form!=='bite')return quitt(z,w,'form');L=S.tiere(z);
 w.ids.forEach(function(id){var x=eins(L,id),f;if(g)return;if(!x){g='gone';return}f=S.frei(z,id);if(!f.ok&&!(f.grund==='hurt'&&x.hp>=MIN_HP)){g=f.grund;return}g=kann(z,t,x,w.form);X.push(x)});
 if(!g&&X.length>1&&X.some(function(x){return EINZELN[x.sorte]}))g='cart';if(g)return quitt(z,w,g);
 // zwei eigene Tiere derselben Art stehen im selben Ring, wenn ihr Gewicht zusammenpasst (85 bis 115 %), sonst hat jedes seinen eigenen
 X.forEach(function(x){var r=w.form==='dinner'?null:R.filter(function(r){return r.sorte===x.sorte&&x.kg>=VON*r.kg&&x.kg<=BIS*r.kg})[0];if(r)r.pl.push(x.id);else R.push({sorte:x.sorte,form:w.form,kg:x.kg,nf:0,p:0,pl:[x.id],zu:0,sg:-1,t:null})});
 seed=hash(w.q+'|'+w.termin+'|'+(z.wg.seed>>>0));
 R.forEach(function(r,i){var n=K.FORMEN[w.form].n-r.pl.length,F;r.p=Math.round(K.grund(t.stufe,r.sorte,t.liebling)*100)/100;r.t={art:w.form,seed:mix(seed^Math.imul(i+1,0x9e3779b1))};
  if(w.form==='dinner'){r.nf=(K.gaenge(r.sorte,r.kg,t.stufe)||[]).length;F=z.gla.fa&&z.gla.fa.tot&&z.gla.fa.tot[String(t.k)];if(Array.isArray(F)&&F.length)r.ft=F.filter(function(v){return ganz(v,0,3*BLOCK-1)}).slice(0,MAXFT);
   r.t.r=0;if(r.nf&&!maenner(z,{k:t.k,stufe:t.stufe},r))r.nf=0;delete r.t.r}else{F=TF().feld(z,{id:t.id,tag:t.tag,k:t.k,stufe:t.stufe},r.sorte,r.kg,n);r.nf=F.length}if(r.nf<1)g='noring'});
 if(g)return quitt(z,w,g);
 if(!T)T=z.tkt=neu();
 T.q=w.q;T.termin=t.id;T.form=w.form;T.stufe=t.stufe;T.ws=Math.min(5,(T.plan&&T.plan.tag===tag?T.plan.stufe:schild(z))+(w.hoch?1:0));T.k=t.k;T.st='hin';T.ids=w.ids.slice();T.ringe=R;T.tuch={};T.ochse=w.ochse||'';
 T.tag=tag;T.weg=t.weg;T.ab=z.tick;T.an=z.tick+t.weg;T.heim=(tag+t.tage)*TAG+t.weg;T.bis=0;T.seed=seed;T.gold=0;T.tote=[];T.w=null;T.lk=null;if(!T.plan||T.plan.tag!==tag)T.plan={tag:tag,stufe:T.ws-(w.hoch?1:0)};T.n++;return quitt(z,w,'')}
function befehl(z,art,w){if(!z.gla||!z.gla.platz)return;var T=z.tkt,o,R,t,i,j;if(AUS||T&&T.roh)return quitt(z,w,'off');if(art==='tkMeld')return meld(z,w);
 if(!T||!T.st||T.q!==w.q)return quitt(z,w,'gone');if(T.w)return quitt(z,w,'busy');
 if(art==='tkKampf'){o=offen(z);if(!o||o.n!==w.n)return quitt(z,w,'gone');R=T.ringe[o.ring];t=R.t;var A=t.F[t.a],B=t.F[t.b],tu=Array.isArray(w.tuch)?w.tuch:[w.tuch,null];
  if(R.form==='dinner'){var wahl=tu[0]!=null?tu[0]:eigen(T.tuch,A.id)?T.tuch[A.id]:VORGABE;if(wahl<abVon(T,R))return quitt(z,w,'towel')}      // TK7: unter ab stürben zu viele
  if(tu[0]!=null)T.tuch[A.id]=tu[0];if(B.e&&tu[1]!=null)T.tuch[B.id]=tu[1];T.w={n:w.n,halt:w.halt==null?null:Math.round(w.halt*100)/100};T.n++;return quitt(z,w,'')}
 if(art==='tkGenug'){if(T.st==='hin'||T.st==='heim')return quitt(z,w,'early');for(i=0;i<T.ringe.length;i++){R=T.ringe[i];t=R.t;if(R.zu)continue;for(j=0;j<t.F.length;j++)if(t.F[j].e&&t.F[j].id===w.id&&regeln(z,T,R).auf(t,j)){nach(z,T);return quitt(z,w,'')}}return quitt(z,w,'gone')}
 if(art==='tkHeim'){if(T.st==='heim')return quitt(z,w,'gone');if(T.st==='hin'){T.st='heim';T.heim=z.tick+Math.max(0,Math.min(T.weg,z.tick-T.ab));T.n++;return quitt(z,w,'')}
  T.ringe.forEach(function(R){if(!R.zu)regeln(z,T,R).auf(R.t)});nach(z,T);return quitt(z,w,'')}}
// Für AT3TERMINE (MA2): anmelden mit der Form des Termins; wer dort nicht hineindarf, geht in den Einzelkampf
function meldeAn(z,o){if(!o||!o.ids)return{ok:0,grund:'invalid'};var id=typeof o.termin==='string'?o.termin:o.termin&&o.termin.id,t=/^TK:\d{1,7}$/.test(id||'')?termin(z,+id.slice(3),0,1):null,S=ST(),L=S?S.tiere(z):[],w,m;if(!t)return{ok:0,grund:'invalid'};
 w={q:o.q,termin:id,ids:o.ids,form:o.ids.every(function(i){var x=eins(L,i);return x&&!kann(z,t,x)})?t.form:'bite',ochse:o.ochse||''};if(!ARTEN.tkMeld(w)||!z.gla||!z.gla.platz)return{ok:0,grund:'invalid'};m=AUS||z.tkt&&z.tkt.roh?quitt(z,w,'off'):meld(z,w);
 return m&&m.ok?{ok:1}:{ok:0,grund:m?m.grund:'off'}}
function standFuer(z,q){var T=z.tkt&&!z.tkt.roh?z.tkt:null,l=T&&T.letzt;if(T&&T.st&&T.q===q)return{zu:T.st==='nacht'?'da':T.st,heim:Math.ceil(T.heim/TAG),erg:null};if(!l||l.q!==q)return null;
 return{zu:'fertig',heim:l.heim,erg:{q:q,sieg:l.tiere.some(function(x){return x.platz===1})?1:0,platz:l.tiere.some(function(x){return x.platz===1})?1:0,kaempfe:l.tiere.reduce(function(a,x){return a+x.kaempfe},0),
  siege:l.tiere.reduce(function(a,x){return a+x.siege},0),gold:l.gold,ruhm:0,tot:l.tiere.filter(function(x){return x.tot}).map(function(x){return x.id}),schwer:[]}}}

// ── Auskunft, Meldung, Spielstand ──
function stand(z){if(AUS||!z||!z.gla)return null;var T=z.tkt&&!z.tkt.roh?z.tkt:null,K=KT(),d=tagVon(z),n=K?K.naechster(d):-1,r,L,S=ST();
 r={tag:d,naechster:n>0?termin(z,n):null,lauf:null,offen:null,kampf:T?T.lk:null,letzt:T?T.letzt:null,geladen:T?Object.keys(T.ein).filter(function(id){return geladen(T,id)}):[],meld:z.tktM?z.tktM.m:null};
 if(T&&T.st){L=S?S.tiere(z):[];var g=T.gold|0;T.ringe.forEach(function(R){if(!R.zu&&R.t)g+=R.t.gold|0});
  r.lauf={q:T.q,termin:T.termin,tag:T.tag,form:T.form,stufe:T.stufe,k:T.k,st:T.st,ids:T.ids,ochse:T.ochse,ab:T.ab,an:T.an,heim:T.heim,bis:T.bis,gold:g,tuch:T.tuch,rechnet:T.w?1:0,tote:T.tote,
   tiere:T.ids.map(function(id){var x=eins(L,id);return x?{id:id,name:x.name,sorte:x.sorte,klasse:x.klasse,rasse:x.rasse,seed:x.seed,kg:x.kg,hp:x.hp}:{id:id,tot:1}}),
   ringe:T.ringe.map(function(R){var t=R.t,F=t.F&&R.form!=='dinner'?feld(z,T,R):null;return{sorte:R.sorte,form:R.form,zu:R.zu,sieger:R.sg,st:t.st|0,runde:t.r|0,a:t.a==null?-1:t.a,b:t.b==null?-1:t.b,gold:t.gold|0,siege:t.siege|0,baum:t.baum||[],
     plaetze:(t.F||[]).map(function(P){var x,f;if(P.e){x=eins(L,P.id);return{eigen:1,id:P.id,name:P.nm,kg:P.kg,hp:x?x.hp:0,kaempfe:P.k,raus:P.raus|0,auf:P.auf?1:0,tot:P.tot?1:0}}f=F&&F[P.i];
      return f?{eigen:0,id:f.id||null,name:f.name,besitzer:f.besitzer,klasse:f.klasse,sorte:f.sorte,seed:f.seed,stufe:f.stufe,kg:f.kg,tuch:f.tuch,hp:P.hp,kaempfe:P.k,raus:P.raus|0,tot:P.tot?1:0}:{eigen:0,gang:P.g|0,raus:P.raus|0}})}})};
  r.offen=offen(z)}
 return kopie(r)}
function kennung(z){var M=z.tktM,T=z.tkt&&!z.tkt.roh?z.tkt:null;return M||T?(M?M.n:0)+':'+(T?T.n:0)+':'+tagVon(z)+':'+z.version:''}
function standVon(T){return kopie(T.roh||Object.assign({format:STAND},T))}
function abdruck(T,f){f(hash(JSON.stringify(standVon(T))))}
// Verhindert nie das Laden. Ein kaputtes Feld beginnt still neu, ein kaputtes laufendes Turnier fällt allein weg: die Tiere sind dann frei und daheim. Eine neuere Fassung bleibt unangetastet liegen
function okI(L,n,max){return Array.isArray(L)&&L.length<=max&&L.every(function(i){return ganz(i,0,n-1)})}
function okT(t,form,ids){var K=KT(),F=t.F,m,i;if(!t||typeof t!=='object'||t.art!==form||!ganz(t.seed,0,4294967295))return false;if(F===undefined)return true;
 if(!Array.isArray(F)||F.length<2||F.length>16)return false;m=F.length;
 for(i=0;i<m;i++){var P=F[i];if(!P||typeof P!=='object'||!ganz(P.k,0,9)||P.raus!=null&&!ganz(P.raus,0,9)||P.auf!=null&&P.auf!==1||P.tot!=null&&P.tot!==1)return false;
  if(P.e===1){if(ids.indexOf(P.id)<0||!txt(P.nm,24)||!(P.kg>0)||!ganz(P.s,0,9)||P.ti!=null&&!txt(P.ti,80))return false}else if(!(ganz(P.i,0,14)||ganz(P.g,0,3))||!ganz(P.hp,0,100))return false}
 return okI(t.rd,m,16)&&okI(t.nx,m,16)&&Array.isArray(t.baum)&&t.baum.length<=6&&t.baum.every(function(b){return okI(b,m,16)})&&ganz(t.pos,0,16)&&ganz(t.r,0,6)&&ganz(t.n,0,99)&&ganz(t.st,1,3)&&ganz(t.a,-1,m-1)&&ganz(t.b,-1,m-1)&&
  ganz(t.gold,0,1e9)&&ganz(t.siege,0,99)&&(t.ab==null||ganz(t.ab,0,1e9))&&(t.st!==1||t.a>=0&&t.b>=0&&t.a!==t.b&&F[t.a].e===1)&&(t.st!==2||K.FORMEN[form].nacht!=null&&ganz(t.ab,0,1e9))}
function okLauf(d){var K=KT(),i;if(!K||ZUST.indexOf(d.st)<0||!txt(d.q,40)||!/^TK:\d{1,7}$/.test(d.termin||'')||!eigen(K.FORMEN,d.form)||!ganz(d.stufe,1,5)||!ganz(d.ws,1,5)||!ganz(d.k,0,16777215)||!Array.isArray(d.ids)||d.ids.length<1||d.ids.length>2||
  !d.ids.every(function(x){return txt(x,48)})||typeof d.ochse!=='string'||d.ochse.length>48||!ganz(d.tag,1,1e7)||+d.termin.slice(3)!==d.tag||!K.platz(d.tag)||!['heim','weg','ab','an','bis','gold'].every(function(k){return ganz(d[k],0,2e9)})||!ganz(d.seed,0,4294967295)||
  !d.tuch||typeof d.tuch!=='object'||!Object.keys(d.tuch).every(function(k){return d.ids.indexOf(k)>=0&&okTuch(d.tuch[k])})||!Array.isArray(d.tote)||d.tote.length>2||!Array.isArray(d.ringe)||d.ringe.length<1||d.ringe.length>2)return false;
 if(d.w!=null&&!(d.w&&ganz(d.w.n,0,999)&&(d.w.halt==null||typeof d.w.halt==='number'&&d.w.halt>=0&&d.w.halt<=120)))return false;
 for(i=0;i<d.ringe.length;i++){var R=d.ringe[i];if(!R||K.ARTEN.indexOf(R.sorte)<0||R.form!==d.form||!(R.kg>0)||!ganz(R.nf,1,15)||!(R.p>=0)||!Array.isArray(R.pl)||R.pl.length<1||!R.pl.every(function(x){return d.ids.indexOf(x)>=0})||
   R.zu!==0&&R.zu!==1||!ganz(R.sg,-1,15)||R.ft!=null&&!(Array.isArray(R.ft)&&R.ft.length>=1&&R.ft.length<=MAXFT&&R.ft.every(function(v){return ganz(v,0,3*BLOCK-1)}))||!okT(R.t,d.form,d.ids)||(d.st!=='hin'&&d.st!=='heim'&&R.t.F===undefined))return false}
 return true}
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;if(ganz(d.format,STAND+1,1e6))return{roh:kopie(d)};var T=neu(),k,L;try{if(JSON.stringify(d).length>4*MAXB)return null;
  if(ganz(d.n,0,2e9))T.n=d.n;if(ganz(d.d,-1,1e9))T.d=d.d;if(ganz(d.eind,-1,1e9))T.eind=d.eind;if(d.plan&&ganz(d.plan.tag,1,1e7)&&ganz(d.plan.stufe,1,5))T.plan={tag:d.plan.tag,stufe:d.plan.stufe};
  if(Array.isArray(d.vk)&&d.vk.length===2&&ganz(d.vk[0],1,1e7)&&ganz(d.vk[1],0,16777215)&&KT()&&KT().platz(d.vk[0]))T.vk=d.vk.slice();
  if(d.ein&&typeof d.ein==='object'){L=0;for(k in d.ein)if(L<24&&txt(k,48)&&Array.isArray(d.ein[k])&&d.ein[k].length===2&&ganz(d.ein[k][0],0,99)&&ganz(d.ein[k][1],0,99)){T.ein[k]=d.ein[k].slice();L++}}
  if(d.letzt&&typeof d.letzt==='object'&&txt(d.letzt.q,40)&&Array.isArray(d.letzt.tiere)&&ganz(d.letzt.gold,0,2e9)&&ganz(d.letzt.heim,0,1e9)&&JSON.stringify(d.letzt).length<1500)T.letzt=kopie(d.letzt);
  if(d.lk&&typeof d.lk==='object'&&JSON.stringify(d.lk).length<400)T.lk=kopie(d.lk);
  if(d.st&&okLauf(d)){L=kopie(d);for(k in neu())if(['v','n','d','plan','vk','ein','eind','letzt','lk'].indexOf(k)<0)T[k]=L[k];if(T.w===undefined)T.w=null}}catch(e){return null}
 return T}

var P={AUS:AUS,ARTEN:ARTEN,TITEL:TITEL,TUECHER:TUECHER,MAXB:MAXB,rechner:function(f){EIGEN=f||null;ERG={};ERGN=0},maennerVon:function(f){MAENNER=f||null},vorab:vorab,offen:offen,stand:stand,daten:stand,termin:termin,kann:kann,schild:schild,liga:liga,geladen:function(z,id){return geladen(z&&z.tkt,id)},
 meldeAn:meldeAn,standFuer:standFuer,befehl:befehl,schritt:schritt,kennung:kennung,standVon:standVon,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=P;else root.AT3TIERTURNIER=P;
})(typeof self!=='undefined'?self:this);
