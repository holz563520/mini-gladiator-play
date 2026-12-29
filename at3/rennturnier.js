// WAS DIE DATEI TUT: Das Hunderennen als Turnier im Weltkern (Schritt HR2, HUNDERENNEN_FAHRPLAN.md; self.AT3RENNTURNIER): Ansage, Anmeldung, Reise, Vorläufe, Halbfinals, Finale, Weiterkommen, Preis, Ruhm, Heimreise, Aufgeben.
// Nur Rechnung, keine Oberfläche. Kalender: hunderennen-termine.js (nur die Tage 3, 14 und 26). Gerechnet wird jeder Lauf mit AT3RENNWERTE.lauf (HR1, Rennrechnung aus 1.0), die fremden Hunde kommen aus AT3RENNFELD (HR5).
// Die eigenen Hunde gehören dem Rennstall (HR3, AT3RENNSTALL): hunde, frei, eintrag. Fehlt er, gibt es keine eigenen Hunde und keine Anmeldung; Termine stehen trotzdem im Kalender.
//
// Spielstand z.hrt (freiwillig, höchstens 6 KB; entsteht erst, wenn ein Rennen angesagt wird und ein Hund im Zwinger steht, oder mit der Bilanz aus rennfeld.js):
//  immer: {v, n Zähler, d Tag des letzten Tagesblicks, fix:[{tag, liga, k}] angesagte Rennen (höchstens 3), vk:[tag, k] letzter Rennort, bil (Bilanz gegen Rivalen, gehört rennfeld.js), letzt: letztes Turnier}
//  solange ein Turnier läuft (feste Schnittstelle): {q, termin:'HR:<tag>', art, liga, k, st:'hin'|'da'|'heim', ids:[eigene, die noch dabei sind], runde:0–2, feld:[[Nummern im Starterfeld je Lauf der Runde]], erg:[Läufe], wette:{gold, quote}|null, heim:Tick}
//   dazu tag, form, weg, ab, an, eig:[alle gemeldeten], nm:[ihre Namen], lf: nächster Lauf der Runde, gold, pl:{Nummer:Platz im Finale}, raus:[ausgefallen: verkauft, tot], fertig, auf, w:{n, t:[Tempo je eigenem Hund], ph} = Lauf n wird gerechnet.
//  Starterfeld: Nummer 0 und 1 sind die eigenen Hunde (eig), danach die fremden in der Reihenfolge von AT3RENNFELD.feld. Es entsteht aus Weltseed, Tag, Liga und Rennart immer gleich und wird nicht gespeichert.
//  Lauf in erg: {r Runde, l Lauf der Runde, s Seed, i:[Nummer je Bahn], t:[Zeit in ms], p:[Platz], h:[Frische am Start], e:[1 = All out, 0 = Easy], w:[Bahnen, die weiterkommen], st:[Bahnen, die gestolpert sind]}
//
// Schnittstelle (fest, siehe Fahrplan):
//  offen(z) → der nächste Lauf mit eigenem Hund: {q, n, feld:[{id, name, rasse, seed, besitzer, eigen, werte, hp, tempo, macke}], art, seed, frage:0|1, rat:[Tempo je eigenem Hund], eigene:[Bahn], runde, lauf, auto:Tick} oder null
//   Dasselbe feld mit demselben seed in AT3RENNWERTE.lauf(feld, art, seed) gibt genau das Rennen, das gebucht wird (zum Ansehen in HR4/HR7). frage 1 = Easy oder All out wählbar (nur Vorlauf und Halbfinale).
//  stand(z) → für Oberfläche und Kalender: {tag, naechster:Termin, lauf:{q, termin, tag, art, liga, k, st, ids, hunde, runde, ab, an, heim, gold, rechnet, tafel}|null, offen, letzt, meld}
//   tafel = alle gerechneten Läufe mit Namen, Zeiten, Platz und Weiterkommen (tafel(z, T) auch für letzt).
//  termin(z, tag) → Termin mit Liga und Ort, fest = Ort und Liga sind angesagt · liga(z, art) → Liga des besten freien Hunds · standFuer(z, q) → {zu, heim, erg} für AT3TERMINE.stand
//  Befehle: hrMeld {q, termin:'HR:<tag>', ids} · hrLauf {q, n, tempo:0|1 oder [a, b] bei zwei eigenen im selben Lauf} rechnet und bucht genau einmal · hrAuf {q} gibt auf, alle laufen heim.
//   hrWette {q, gold} (HR9, Quote aus rennwette.js): einmal je Turnier, am Start vor dem ersten Lauf; der Einsatz geht sofort ab, der Gewinn kommt mit den Hunden heim. stand().wett = Angebot, letzt.wette = {gold, quote, aus: zurückgezahlt}
//  Quittung stand().meld {n, q, ok, grund}: off · busy (Turnier läuft schon, oder ein Lauf wird gerade gerechnet) · invalid · norace · early (noch nicht angesagt) · late (käme zu spät) · count · gone (Hund fehlt) · unfit (Liga nicht erlaubt)
//   · hurt, away, busy (vom Rennstall) · bet (schon gewettet) · odds (Septimus nimmt keine an) · much (über dem Höchsteinsatz) · poor (zu wenig Gold) · stale (dieser Lauf ist nicht der offene: doppelter oder alter Befehl) · nothing (nichts aufzugeben). Meldung at3:hunderennen nur bei Änderung, Frage kern.hunderennen().
//
// Ablauf: Mit hrMeld läuft der Hund sofort los (hin), wartet vor Ort und steht ab 8 Uhr des Renntags am Start (da). Läufe ohne eigenen Hund rechnet der Weltkern selbst, einer je Blick (alle 20 Ticks). Vor jedem Lauf mit
// eigenem Hund hält er an und wartet auf hrLauf. Kommt bis 20 Uhr keiner, läuft der Hund mit Quintus' Vorgabe (rat) von selbst los: keine Frist, keine Strafe, das Turnier bleibt nie hängen. Im Finale immer All out.
// Tag 26: Vorläufe und Halbfinals am ersten Tag, Finale ab 8 Uhr am zweiten (dazwischen die eine Nacht, die Frische zurückbringt; den eigenen Hunden gibt sie der Rennstall, den fremden NACHT Punkte).
// Fremde Hunde laufen jede Runde All out und verlieren je Runde RUNDE_HP Frische (so nimmt es AT3RENNWERTE.chance an). Ist kein eigener Hund mehr dabei, wird der Rest sofort zu Ende gerechnet und es geht heim.
// Jeder Lauf braucht zwei Ticks (Regel 4, höchstens ein Rennen je Tick): im ersten das Rennen, im zweiten die Macken der fremden Hunde und das Buchen. Speichern dazwischen: der Lauf entsteht aus dem Stand neu, also gleich.
// Gebucht wird je Lauf genau einmal: AT3RENNSTALL.eintrag je eigenem Hund (lernt, ermüdet, Buch), AT3RENNFELD.merke (Bilanz), Weiterkommen. Preisgeld gibt es nur im Finale (Platz 1 bis 3), es kommt mit den Hunden heim, genau einmal,
// der Ruhm für den Sieg ebenso (Schulruhm, RUHM). Wer aufgibt, behält, was schon gewonnen ist. Ein Hund, der unterwegs verkauft wird oder stirbt, fällt aus (Blick alle 200 Ticks und vor jedem Lauf); fehlen alle, endet das Turnier still.
// Zwei eigene Hunde: in getrennten Vorläufen, solange es mehrere gibt. Treffen sie sich (Tag 3, Halbfinale, Finale), laufen sie wirklich gegeneinander, beide können Preisgeld holen.
// Stolpern: selten (Rennrechnung aus 1.0). Bei jedem zehnten Stolpern eines eigenen Hunds steht im Eintrag pfote:1 (gezerrte Pfote, Gesundheit −25 bucht der Rennstall).
// Kosten: ohne z.hrt einmal je Spieltag eine Frage (gibt es einen Hund und ein angesagtes Rennen?). Sonst alle 20 Ticks ein Blick, am Start alle 200 Ticks eine Frage an den Rennstall; nichts wächst mit der Welt. Kein Math.random.
// Alle Zahlen sind Vorschläge (Regel 11). Notausschalter ?hr2=0 und ?hr=0: kein Termin, kein Befehl; wer unterwegs ist, ist sofort daheim und frei, schon Gewonnenes wird ausgezahlt, eine Wette kommt zurück.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'';
var AUS=/[?&]hr2?=0(?![0-9])/.test(Q),TAG=12000,STAND=1,MAXB=6000,SPAET=10000,RUNDE_HP=30,NACHT=15,MIN_HP=30,PFOTE=10,KOSTEN=[15,30],RUHM={einzel:1,tag:2,gross:4},WEITER={tag:2,gross:4},DRITTE=2,KNAPP=.985,FIX=3;
var ZUST=['hin','da','heim'],GEH={},FEHLT={};
function mod(g,f){if(root[g])return root[g];if(NODE){if(FEHLT[g])return null;try{var m=require('./'+f);return root[g]||m}catch(e){FEHLT[g]=1;return null}}if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function KT(){return mod('AT3RENNTERMINE','hunderennen-termine.js')}
function RS(){return mod('AT3RENNSTALL','rennstall.js')}      // HR3
function RW(){return mod('AT3RENNWERTE','rennwerte.js')}      // HR1
function RF(){return mod('AT3RENNFELD','rennfeld.js')}        // HR5
function WE(){return mod('AT3RENNWETTE','rennwette.js')}      // HR9
function BAU(){return mod('AT3BAUEN','bauen.js')}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function cl(v,a,b){return Math.min(b,Math.max(a,v))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mische(L,seed){var r=mulberry(seed),i,j,x;L=L.slice();for(i=L.length-1;i>0;i--){j=Math.floor(r()*(i+1));x=L[i];L[i]=L[j];L[j]=x}return L}
function eins(L,id){for(var i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}

// ── Stand ──
function neu(){return{v:STAND,n:0,d:-1,fix:[],vk:null,bil:{},letzt:null,st:''}}
var LAUF=['q','termin','tag','form','art','liga','k','ids','eig','nm','runde','feld','lf','erg','wette','heim','weg','ab','an','gold','pl','raus','fertig','auf','w'];
function leeren(T){LAUF.forEach(function(k){delete T[k]});T.st=''}
function lauf(z){var T=z&&z.hrt;return T&&!T.roh&&typeof T==='object'?T:null}
// rennfeld.js legt z.hrt für die Bilanz selbst an: fehlende Felder still ergänzen
function ganzT(z){var T=z.hrt,N;if(!T||typeof T!=='object'){T=z.hrt=neu()}else if(!T.roh&&T.v==null){N=neu();for(var k in N)if(T[k]===undefined)T[k]=N[k]}return T.roh?null:T}
function aend(T){T.n=(T.n|0)+1}
function quitt(z,w,grund){var M=z.hrtM||(z.hrtM={n:0,m:null});M.n++;if(w)M.m={n:M.n,q:txt(w.q,40)?w.q:'',ok:grund?0:1,grund:grund||''};return M.m}
function zahle(z,g){if(!(g>0))return;if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold=(z.bau.gold|0)+g;z.bau.zaehler=(z.bau.zaehler|0)+1}}
function ruhm(z,r){var au=z.gla&&z.gla.ar&&z.gla.ar.auf;if(r>0&&au&&typeof au.fame==='number'&&isFinite(au.fame))au.fame+=r}

// ── Hunde und Liga ──
function hunde(z){var S=RS(),L=null;if(S&&S.hunde)try{L=S.hunde(z)}catch(e){}return Array.isArray(L)?L:[]}
function werte(x){return RW().werte({rasse:x.rasse,seed:x.seed,rt:x.rt,ra:x.ra,rk:x.rk})}
function hpVon(x){return cl(Math.round(Math.min(x.hp==null?100:+x.hp||0,x.frische==null?100:+x.frische||0)),0,100)}
// Liga des Termins: der beste freie Hund (ist keiner frei, der beste überhaupt; ohne Hund Liga 1). Gemerkt je Tick, damit der Kalender für 60 Tage nicht 60-mal den Stall fragt
var LM={z:null,t:-1,v:-1,a:{}};
function liga(z,art){if(LM.z!==z||LM.t!==z.tick||LM.v!==z.version){LM={z:z,t:z.tick,v:z.version,a:{}}}if(LM.a[art])return LM.a[art];var L=hunde(z),W=RW(),S=RS(),b=0,a=0;
 if(W)L.forEach(function(x){var l=1,f=null;try{l=W.liga(werte(x),art);f=S.frei(z,x.id)}catch(e){}if(l>a)a=l;if(f&&f.ok&&l>b)b=l});return LM.a[art]=b||a||1}

// ── Termin: Tag aus dem Kalender, Liga und Ort stehen ab der Ansage fest (fix) ──
function fixVon(T,tag){if(!T)return null;if(T.st&&T.tag===tag)return{tag:tag,liga:T.liga,k:T.k};for(var i=0;i<T.fix.length;i++)if(T.fix[i].tag===tag)return T.fix[i];return null}
function ortVor(z,T,tag,tief){var K=KT(),v=K.vorher(tag),f,t;if(v<0)return -1;f=fixVon(T,v);if(f)return f.k;if(T&&T.vk&&T.vk[0]===v)return T.vk[1];if(v<tagVon(z)||tief>8){t=rechneOhne(z,v);return t?t.k:-1}t=bleistift(z,T,v,tief+1);return t?t.k:-1}      // Vergangenes ohne Vermerk: der Ort, der ohne Vorgänger herauskäme
function rechneOhne(z,tag){var K=KT(),w=K.welt(z),h=w&&z.gla&&K.heimat(z),p=K.platz(tag);return p&&h?K.rechne(w,h,tag,liga(z,p.art),-1):null}
function bleistift(z,T,tag,tief){var K=KT(),w=K.welt(z),h=w&&z.gla&&K.heimat(z),p=K.platz(tag);if(!p||!h)return null;return K.rechne(w,h,tag,liga(z,p.art),ortVor(z,T,tag,tief|0))}
function termin(z,tag){var K=KT(),p=K&&K.platz(tag);if(AUS||!p||!z||!z.gla)return null;var T=lauf(z),f=fixVon(T,tag),t,w,h;
 if(f){w=K.welt(z);h=w&&K.heimat(z);t=h?K.rechne(w,h,tag,f.liga,-1,f.k):null;if(t)t.fest=1;return t}
 return bleistift(z,T,tag,0)}
// Einmal je Spieltag: Ist ein Rennen an der Reihe, angesagt zu werden, und steht ein Hund im Zwinger, stehen Liga und Ort ab jetzt fest
function taeglich(z,d){var K=KT(),T=lauf(z),tag,t,i;if(!K||z.hrt&&!T)return;if(T)T.d=d;if(!hunde(z).length)return;
 for(tag=K.naechster(d),i=0;i<2&&tag>0;i++,tag=K.naechster(tag+1)){if(fixVon(T,tag))continue;t=bleistift(z,T,tag,0);if(!t||d<t.ansage)continue;
  T=ganzT(z);if(!T)return;T.d=d;T.fix.push({tag:tag,liga:t.liga,k:t.k});T.fix.sort(function(a,b){return a.tag-b.tag});while(T.fix.length>FIX)T.fix.shift();aend(T)}}

// ── Starterfeld ──
var FM={k:'',F:null};
function fremde(z,T){var K=KT(),p=K.platz(T.tag),k=(z.seed>>>0)+':'+T.tag+':'+T.liga+':'+T.art+':'+T.eig.length,F=RF();if(FM.k===k&&FM.z===z)return FM.F;FM={k:k,z:z,F:F?F.feld(z,{tag:T.tag,n:p.n-T.eig.length},T.liga,T.art):[]};return FM.F}
function seedVon(z,T,n){return h32(z.seed>>>0,'hrl',T.tag+':'+T.liga+':'+n)}
// Frische eines fremden Hunds: jede Runde All out, eine Nacht vor dem Finale von Tag 26
function hpFremd(T,r){return cl(100-RUNDE_HP*r+(T.form==='gross'&&r>=2?NACHT:0),MIN_HP,100)}
// Eintrag für AT3RENNWERTE.lauf. tempo nur für eigene, fremde laufen immer All out
function starter(z,T,nr,r,tempo,L){var ne=T.eig.length,x,f;if(nr<ne){x=eins(L||hunde(z),T.eig[nr]);if(!x)return null;
   return{id:x.id,name:x.name||T.nm[nr]||'',rasse:x.rasse,seed:x.seed>>>0,besitzer:'',eigen:1,werte:werte(x),hp:hpVon(x),tempo:tempo?1:0,macke:x.macke&&typeof x.macke==='object'&&x.macke.je?x.macke:null}}
 f=fremde(z,T)[nr-ne];if(!f)return null;return{id:f.id,name:f.name,rasse:f.rasse,seed:f.seed,besitzer:f.besitzer,eigen:0,werte:f.werte,hp:hpFremd(T,r),tempo:1,macke:f.macke||null}}
function dabei(T,nr){return nr>=T.eig.length||T.ids.indexOf(T.eig[nr])>=0}
// Erste Runde: eigene Hunde in getrennte Läufe, der Rest der Reihe nach (rennfeld.js hat schon gemischt), Bahnen gemischt
function ersteRunde(z,T){var K=KT(),p=K.platz(T.tag),H=p.n/8,ne=T.eig.length,F=fremde(z,T),L=[],i,f=ne;for(i=0;i<H;i++)L.push([]);for(i=0;i<ne;i++)L[i%H].push(i);
 for(i=0;i<H;i++){while(L[i].length<8&&f-ne<F.length)L[i].push(f++);L[i]=mische(L[i],h32(z.seed>>>0,'hrb',T.tag+':0:'+i))}return L}
// Weiterkommen. Tag 14: die ersten zwei jedes Vorlaufs und die zwei schnellsten Dritten. Tag 26: die ersten vier, Vorlauf 1+2 und 3+4 treffen sich im Halbfinale, dort wieder die ersten vier
function naechsteRunde(z,T){var R=T.erg.filter(function(e){return e.r===T.runde}),k=WEITER[T.form],G=[],D=[],N;R.forEach(function(e,j){e.w=[];G.push([]);e.p.forEach(function(pl,b){if(pl<=k){e.w.push(b);G[j].push(e.i[b])}else if(T.form==='tag'&&pl===3)D.push([e.t[b]||9e9,j,b])})});
 if(T.form==='tag'){D.sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).slice(0,DRITTE).forEach(function(d){R[d[1]].w.push(d[2]);G[d[1]].push(R[d[1]].i[d[2]])});N=[[].concat.apply([],G)]}
 else N=G.length>=4?[G[0].concat(G[1]),G[2].concat(G[3])]:[[].concat.apply([],G)];
 T.runde++;T.lf=0;T.feld=N.map(function(L,i){return mische(L,h32(z.seed>>>0,'hrb',T.tag+':'+T.runde+':'+i))})}

// ── Der nächste Lauf ──
function letzte(T){var K=KT(),p=K.platz(T.tag);return T.runde>=p.runden-1}
function naechster(T){if(T.st!=='da'||T.fertig||!T.feld||T.lf>=T.feld.length)return null;var L=T.feld[T.lf].filter(function(nr){return dabei(T,nr)}),ne=T.eig.length;
 return{n:T.erg.length,L:L,eigene:L.filter(function(nr){return nr<ne})}}
function nochDabei(T){var ne=T.eig.length;return T.st==='da'&&!T.fertig&&T.feld.slice(T.lf).some(function(L){return L.some(function(nr){return nr<ne&&dabei(T,nr)})})}
function beginnRunde(T){return(T.tag+(T.form==='gross'&&letzte(T)?1:0))*TAG+KT().BEGINN}
// Quintus' Vorgabe: Easy, wenn der Hund auch so sicher weiterkommt (geschätzte Zeit mit Easy schlägt genug Gegner mit etwas Luft), sonst All out. Im Finale und im einzelnen Rennen immer All out
function rat(T,F,b){if(letzte(T))return 1;var W=RW(),k=WEITER[T.form]||1,e=F[b],meine=W.zeit(e.werte,T.art,W.hpVon(e.hp,0)),vor=0;F.forEach(function(g,i){if(i!==b&&W.zeit(g.werte,T.art,W.hpVon(g.hp,1))<meine/KNAPP)vor++});return vor<k-1?0:1}
function feldVon(z,T,o,t){var L=hunde(z),j=0;try{return o.L.map(function(nr){return starter(z,T,nr,T.runde,nr<T.eig.length?(t?t[j++]:1):1,L)})}catch(e){return[null]}}
function offen(z){var T=lauf(z),o,F,R;if(AUS||!T||T.st!=='da'||T.w)return null;o=naechster(T);if(!o||!o.eigene.length||!RW()||z.tick<beginnRunde(T))return null;F=feldVon(z,T,o,null);      // das Finale von Tag 26 ist erst am zweiten Tag offen
 if(F.some(function(e){return!e}))return null;
 R=[];var B=[];F.forEach(function(e,b){if(e.eigen){B.push(b);R.push(rat(T,F,b))}});
 return{q:T.q,n:o.n,feld:F,art:T.art,seed:seedVon(z,T,o.n),frage:letzte(T)?0:1,rat:R,eigene:B,runde:T.runde,lauf:T.lf,auto:Math.max(beginnRunde(T),(Math.floor(beginnRunde(T)/TAG))*TAG+SPAET)}}

// ── Wette (HR9): Lucky Septimus steht am Start, solange noch kein Lauf begonnen hat ──
function wett(z,T){var M=WE(),W=RW(),S=RS(),L,H,a;if(!M||M.AUS||!W||T.st!=='da'||T.runde||T.erg.length||T.w||T.wette||T.fertig)return null;L=hunde(z);
 H=T.ids.map(function(id){var x=eins(L,id),b=null;if(!x)return null;try{b=S.buch&&S.buch(z,id)}catch(e){}return{rasse:x.rasse,hp:hpVon(x),liga:W.liga(werte(x),T.art),rennen:b&&b.rennen||[]}}).filter(Boolean);if(!H.length)return null;
 a=M.angebot({hunde:H,art:T.art,form:T.form,liga:T.liga});a.gold=z.bau?Math.max(0,z.bau.gold|0):0;return a}

// ── Rechnen und buchen ──
var CACHE={k:'',R:null};
function rechne1(z,T){var o=naechster(T),F,s,k;if(!o||o.n!==T.w.n)return null;F=feldVon(z,T,o,T.w.t);if(F.some(function(e){return!e}))return null;s=seedVon(z,T,o.n);k=(z.seed>>>0)+':'+s+':'+JSON.stringify(T.w.t)+':'+F.map(function(e){return e.id+e.hp}).join();
 if(CACHE.k!==k)CACHE={k:k,R:RW().lauf(F.map(function(e){return{werte:e.werte,hp:e.hp,tempo:e.tempo}}),T.art,s)};return{o:o,F:F,s:s,R:CACHE.R}}
function buche(z,T,x){var F=x.F,o=x.o,M=RF(),R=x.R,S=RS(),d=tagVon(z),e,pr,K=KT();if(M&&M.wirke&&F.some(function(f){return f.macke}))R=M.wirke(R,F,x.s);CACHE={k:'',R:null};
 e={r:T.runde,l:T.lf,s:x.s,i:o.L.slice(),t:R.lanes.map(function(l){return l.time!=null?Math.round(l.time*1000):0}),p:R.lanes.map(function(l){return l.place}),h:F.map(function(f){return f.hp}),e:F.map(function(f){return f.tempo})};
 var st=[];R.lanes.forEach(function(l,b){if(l.stumble)st.push(b)});if(st.length)e.st=st;
 // genau einmal je Lauf: Rennstall (lernt, ermüdet, Buch) und Bilanz gegen die Rivalen
 F.forEach(function(f,b){if(!f.eigen||!S||!S.eintrag)return;var E={tag:d,art:T.art,liga:T.liga,platz:e.p[b],zeit:e.t[b]/1000,k:T.k,frische:KOSTEN[f.tempo?1:0],sieg:e.p[b]===1?1:0};
  if(R.lanes[b].stumble&&h32(x.s,'pf',b)%PFOTE===0)E.pfote=1;try{S.eintrag(z,f.id,E)}catch(err){}});
 if(o.eigene.length&&M&&M.merke)try{M.merke(z,F,e.p)}catch(err){}
 T.erg.push(e);T.lf++;T.w=null;
 if(T.lf>=T.feld.length){if(letzte(T)){pr=K.preise(T.liga,T.form);T.pl={};e.p.forEach(function(pl,b){var nr=e.i[b];if(nr<T.eig.length){T.pl[nr]=pl;if(pl<=3)T.gold+=pr[pl-1]}});T.fertig=1;T.feld=[];T.lf=0}else naechsteRunde(z,T)}
 aend(T)}

// ── Reise ──
function heimwaerts(z,T,weg){T.st='heim';T.heim=z.tick+Math.max(0,weg|0);T.w=null;aend(T)}
function bilanz(T){return T.eig.map(function(id,nr){var k=0,best=0;T.erg.forEach(function(e){var b=e.i.indexOf(nr);if(b>=0){k++;if(!best||e.r>best)best=e.r}});return{id:id,name:T.nm[nr],laeufe:k,platz:T.pl&&T.pl[nr]||0,raus:T.raus.indexOf(id)>=0?1:0}})}
// Daheim: Gold und Ruhm genau einmal, das Turnier bleibt als letzt stehen, alle sind frei
function daheim(z,T,grund){var g=T.gold|0,sieg=0,k,r,w=T.wette;for(k in T.pl||{})if(T.pl[k]===1)sieg=1;r=sieg?RUHM[T.form]|0:0;
 // Wette (HR9) zurück, wenn es zu keinem Finale mit eigenem Hund kam und nicht aufgegeben wurde: Notausschalter, Hund verkauft oder tot, Rennen fiel aus
 if(w&&w.gold>0&&!T.fertig&&grund!=='auf'&&!(T.pl&&Object.keys(T.pl).length))g+=w.gold|0;
 else if(w&&w.gold>0&&sieg&&WE())g+=WE().zahlt(w.gold,w.quote);      // gewonnen: Einsatz mal Quote, mit den Hunden heim
 var wz=g-(T.gold|0);zahle(z,g);ruhm(z,r);
 T.letzt={q:T.q,termin:T.termin,tag:T.tag,k:T.k,art:T.art,liga:T.liga,form:T.form,eig:T.eig.slice(),nm:T.nm.slice(),gold:g,ruhm:r,sieg:sieg,heim:tagVon(z),hunde:bilanz(T),erg:T.erg};if(grund)T.letzt.aus=grund;if(w&&w.gold>0)T.letzt.wette={gold:w.gold,quote:w.quote,aus:wz};
 if(T.erg.length||T.st==='da')T.vk=[T.tag,T.k];leeren(T);aend(T);quitt(z)}
// Sind alle noch da? Wer verkauft wurde oder gestorben ist, fällt aus. Fehlen alle, endet das Turnier still
function fehlt(z,T){var L=hunde(z),weg=T.ids.filter(function(id){return!eins(L,id)});if(!weg.length)return false;T.ids=T.ids.filter(function(id){return weg.indexOf(id)<0});weg.forEach(function(id){if(T.raus.indexOf(id)<0)T.raus.push(id)});
 if(T.w)T.w=null;aend(T);if(!T.ids.length){daheim(z,T,'gone');return true}return false}

function schritt(z){var T,d,o,x;if(!z||!z.gla||z.hrt&&z.hrt.roh)return;T=lauf(z);if(AUS){if(T&&T.st)daheim(z,T,'off');return}d=tagVon(z);if(!T||T.d!==d){taeglich(z,d);T=lauf(z)}if(!T||!T.st)return;
 if(T.wette&&WE()&&WE().AUS){zahle(z,T.wette.gold|0);T.wette=null;aend(T)}      // ?hr9=0: der Einsatz kommt sofort zurück
 if(T.w){if(fehlt(z,T))return;if(!T.w)return;x=RW()?rechne1(z,T):null;if(!x){T.w=null;aend(T);return}if(T.w.ph===0){T.w.ph=1;return}buche(z,T,x);return}
 if(z.tick%200===0&&fehlt(z,T))return;
 if(T.st==='hin'){if(z.tick>=T.an&&z.tick>=T.tag*TAG+KT().BEGINN){if(fehlt(z,T))return;if(!RW()||!KT().platz(T.tag)){daheim(z,T,'off');return}T.st='da';T.runde=0;T.lf=0;T.feld=ersteRunde(z,T);aend(T)}return}
 if(T.st==='heim'){if(z.tick>=T.heim)daheim(z,T,T.auf?'auf':'');return}
 // am Start
 o=naechster(T);if(!o){heimwaerts(z,T,T.weg);return}
 if(!o.L.length){T.lf++;if(T.lf>=T.feld.length){T.fertig=1}aend(T);return}
 if(o.eigene.length){if(fehlt(z,T))return;o=naechster(T);if(!o)return;if(o.eigene.length){var b=beginnRunde(T);if(z.tick<b||z.tick<Math.floor(b/TAG)*TAG+SPAET)return;      // wartet auf hrLauf, ab 20 Uhr mit Quintus' Vorgabe
   var of=offen(z);if(!of){T.w=null;return}T.w={n:o.n,t:of.rat,ph:0};aend(T);rechne1(z,T);T.w.ph=1;return}}
 // Lauf ohne eigenen Hund. Vor dem Finale von Tag 26 liegt die Nacht, außer es ist kein eigener Hund mehr dabei
 if(nochDabei(T)&&z.tick<beginnRunde(T))return;
 T.w={n:o.n,t:[],ph:0};rechne1(z,T);T.w.ph=1}

// ── Befehle ──
function meld(z,w){var T=lauf(z),K=KT(),S=RS(),W=RW(),id=w&&(typeof w.termin==='string'?w.termin:w.termin&&w.termin.id),ids=w&&w.ids,t,L,i,x,f;
 if(!K||!W||!S)return quitt(z,w,'off');if(T&&T.st)return quitt(z,w,'busy');
 if(!w||!txt(w.q,40)||!w.q||!/^HR:\d{1,7}$/.test(id||'')||!Array.isArray(ids)||!ids.every(function(a){return txt(a,48)&&a}))return quitt(z,w,'invalid');
 if(ids.length<1||ids.length>2||ids[0]===ids[1])return quitt(z,w,'count');
 t=termin(z,+id.slice(3));if(!t)return quitt(z,w,'norace');if(!t.fest&&tagVon(z)<t.ansage)return quitt(z,w,'early');if(z.tick+t.weg>t.tag*TAG+K.BEGINN)return quitt(z,w,'late');
 L=hunde(z);for(i=0;i<ids.length;i++){x=eins(L,ids[i]);if(!x)return quitt(z,w,'gone');if(!K.darf(W.liga(werte(x),t.rennart),t.liga))return quitt(z,w,'unfit');f=S.frei(z,x.id);if(!f||!f.ok)return quitt(z,w,f&&f.grund||'busy')}
 T=ganzT(z);if(!T)return quitt(z,w,'off');
 T.q=w.q;T.termin=t.id;T.tag=t.tag;T.form=t.form;T.art=t.rennart;T.liga=t.liga;T.k=t.k;T.st='hin';T.ids=ids.slice();T.eig=ids.slice();T.nm=ids.map(function(a){return String(eins(L,a).name||'').slice(0,40)});
 T.runde=0;T.feld=[];T.lf=0;T.erg=[];T.wette=null;T.weg=t.weg;T.ab=z.tick;T.an=z.tick+t.weg;T.heim=Math.max(T.an,(t.tag+t.tage-1)*TAG+SPAET)+t.weg;T.gold=0;T.pl={};T.raus=[];T.fertig=0;T.auf=0;T.w=null;
 if(!fixVon(T,t.tag)){T.fix.push({tag:t.tag,liga:t.liga,k:t.k});while(T.fix.length>FIX)T.fix.shift()}aend(T);return quitt(z,w)}
function befehl(z,art,w){if(!z.gla)return;var T=lauf(z),o,t,ne;if(AUS||z.hrt&&z.hrt.roh)return quitt(z,w,'off');if(art==='hrMeld')return meld(z,w);
 if(!w||!txt(w.q,40))return quitt(z,w,'invalid');if(!T||!T.st||T.q!==w.q)return quitt(z,w,art==='hrAuf'?'nothing':'stale');
 if(art==='hrAuf'){if(T.st==='heim')return quitt(z,w,'nothing');T.auf=1;if(T.st==='hin')heimwaerts(z,T,Math.min(T.weg,z.tick-T.ab));else heimwaerts(z,T,T.weg);return quitt(z,w)}
 if(art==='hrLauf'){if(T.w)return quitt(z,w,'busy');o=offen(z);if(!o||!ganz(w.n,0,99)||w.n!==o.n)return quitt(z,w,'stale');ne=o.eigene.length;t=Array.isArray(w.tempo)?w.tempo:[w.tempo];
  if(t.length===1&&ne===2)t=[t[0],t[0]];if(t.length!==ne||!t.every(function(v){return v===0||v===1}))return quitt(z,w,'invalid');if(!o.frage)t=t.map(function(){return 1});      // im Finale immer All out
  T.w={n:o.n,t:t,ph:0};aend(T);return quitt(z,w)}
 if(art==='hrWette'){if(T.wette)return quitt(z,w,'bet');o=wett(z,T);if(!o)return quitt(z,w,'stale');if(!o.ok)return quitt(z,w,'odds');if(!ganz(w.gold,1,1e6))return quitt(z,w,'invalid');if(w.gold>o.max)return quitt(z,w,'much');if(w.gold>o.gold)return quitt(z,w,'poor');
  z.bau.gold-=w.gold;z.bau.zaehler=(z.bau.zaehler|0)+1;T.wette={gold:w.gold,quote:o.quote};aend(T);return quitt(z,w)}
 return quitt(z,w,'invalid')}
// Prüfer für kern.js (befehlFehler): nur die grobe Form, damit nichts Riesiges in die Befehlsliste kommt. Alles Weitere beantwortet die Quittung
function grob(w){if(!w||typeof w!=='object'||Array.isArray(w)||!txt(w.q,40))return false;try{return JSON.stringify(w).length<=400}catch(e){return false}}
var ARTEN={hrMeld:grob,hrLauf:grob,hrAuf:grob,hrWette:grob};
// Für AT3TERMINE: anmelden über den Kalender, Stand eines Zugs
function meldeAn(z,o){if(AUS)return{ok:0,grund:'off'};var m=meld(z,o||{});return m&&m.ok?{ok:1}:{ok:0,grund:m&&m.grund||'invalid'}}
function standFuer(z,q){var T=lauf(z),l=T&&T.letzt,b=0;if(T&&T.st&&T.q===q)return{zu:T.st,heim:Math.ceil(T.heim/TAG),erg:null};if(!l||l.q!==q)return null;
 l.hunde.forEach(function(h){if(h.platz&&(!b||h.platz<b))b=h.platz});var k=0,s=0;l.erg.forEach(function(e){e.i.forEach(function(nr,i){if(nr<l.eig.length){k++;if(e.p[i]===1)s++}})});
 return{zu:'fertig',heim:l.heim,erg:{q:q,sieg:l.sieg?1:0,platz:b,kaempfe:k,siege:s,gold:l.gold,ruhm:l.ruhm,tot:[],schwer:[]}}}

// ── Tafel: alle gerechneten Läufe mit Namen (o = laufendes Turnier oder letzt) ──
function tafel(z,o){if(!o||!Array.isArray(o.erg)||!o.eig)return[];var ne=o.eig.length,F=[];try{F=fremde(z,o)}catch(e){}
 return o.erg.map(function(e,n){return{n:n,runde:e.r,lauf:e.l,seed:e.s,bahnen:e.i.map(function(nr,b){var f=nr<ne?null:F[nr-ne];
   return{nr:nr,eigen:nr<ne?1:0,id:nr<ne?o.eig[nr]:f?f.id:'',name:nr<ne?o.nm[nr]:f?f.name:'?',besitzer:f?f.besitzer:'',rasse:f?f.rasse:'',zeit:e.t[b]/1000,platz:e.p[b],hp:e.h[b],tempo:e.e[b],weiter:e.w&&e.w.indexOf(b)>=0?1:0,stolper:e.st&&e.st.indexOf(b)>=0?1:0}})}})}
function stand(z){if(AUS||!z||!z.gla)return null;var T=lauf(z),K=KT(),d=tagVon(z),n=K?K.naechster(d):-1,L,r={tag:d,naechster:n>0?termin(z,n):null,lauf:null,offen:null,letzt:null,meld:z.hrtM?z.hrtM.m:null};
 if(T&&T.letzt){r.letzt=kopie(T.letzt);r.letzt.tafel=tafel(z,T.letzt);delete r.letzt.erg}
 if(T&&T.st){L=hunde(z);r.lauf={q:T.q,termin:T.termin,tag:T.tag,form:T.form,art:T.art,liga:T.liga,k:T.k,st:T.st,ids:T.ids.slice(),runde:T.runde,ab:T.ab,an:T.an,heim:T.heim,gold:T.gold,fertig:T.fertig?1:0,rechnet:T.w?1:0,wette:T.wette,
   hunde:T.eig.map(function(id,nr){var x=eins(L,id);return{id:id,name:T.nm[nr],da:T.ids.indexOf(id)>=0?1:0,hp:x?hpVon(x):0,rasse:x?x.rasse:'',seed:x?x.seed:0,platz:T.pl&&T.pl[nr]||0}}),tafel:tafel(z,T)};r.offen=offen(z);r.wett=wett(z,T)}
 return kopie(r)}
function kennung(z){var M=z.hrtM,T=lauf(z);return M||T?(M?M.n:0)+':'+(T?T.n:0)+':'+tagVon(z)+':'+z.version:''}
// Felder in fester Reihenfolge, damit der Fingerabdruck nach dem Laden derselbe ist
var FEST=['v','n','d','fix','vk','bil','letzt','st'];
function standVon(T){if(T.roh)return kopie(T.roh);var o={format:STAND};FEST.concat(LAUF).forEach(function(k){if(T[k]!==undefined)o[k]=T[k]});return kopie(o)}
function abdruck(T,f){f(hash(JSON.stringify(standVon(T))))}

// ── Laden: alles wird geprüft. Unlesbar beginnt still neu (alle Hunde sind dann daheim und frei), ein neueres Format bleibt unangetastet liegen ──
var ERGF={r:1,l:1,s:1,i:1,t:1,p:1,h:1,e:1,w:1,st:1};
function okI(L,n,max){return Array.isArray(L)&&L.length<=max&&L.every(function(i){return ganz(i,0,n-1)})}
function okErg(L,roster,max){return Array.isArray(L)&&L.length<=max&&L.every(function(e){var m=e&&Array.isArray(e.i)?e.i.length:0;return m>=1&&m<=8&&ganz(e.r,0,2)&&ganz(e.l,0,3)&&ganz(e.s,0,4294967295)&&okI(e.i,roster,8)&&new Set(e.i).size===m&&
  ['t','p','h','e'].every(function(k){return Array.isArray(e[k])&&e[k].length===m})&&e.t.every(function(v){return ganz(v,0,2e5)})&&e.p.every(function(v){return ganz(v,1,m)})&&e.h.every(function(v){return ganz(v,0,100)})&&e.e.every(function(v){return v===0||v===1})&&
  (e.w===undefined||okI(e.w,m,8))&&(e.st===undefined||okI(e.st,m,8))&&Object.keys(e).every(function(k){return ERGF[k]===1})})}
function okIds(L){return Array.isArray(L)&&L.length>=1&&L.length<=2&&L.every(function(x){return txt(x,48)&&x})&&L[0]!==L[1]}
function okLauf(d){var K=KT(),p,ne,ro;if(!K||ZUST.indexOf(d.st)<0||!txt(d.q,40)||!d.q||!/^HR:\d{1,7}$/.test(d.termin||'')||!ganz(d.tag,1,1e7)||+d.termin.slice(3)!==d.tag)return false;p=K.platz(d.tag);
 if(!p||d.form!==p.form||d.art!==p.art||!ganz(d.liga,1,5)||!ganz(d.k,0,16777215)||!okIds(d.eig)||!Array.isArray(d.ids)||d.ids.length>2||!d.ids.every(function(x){return d.eig.indexOf(x)>=0})||new Set(d.ids).size!==d.ids.length)return false;
 ne=d.eig.length;ro=p.n;if(!Array.isArray(d.nm)||d.nm.length!==ne||!d.nm.every(function(x){return txt(x,40)})||!Array.isArray(d.raus)||d.raus.length>2||!d.raus.every(function(x){return d.eig.indexOf(x)>=0}))return false;
 if(!['heim','weg','ab','an','gold'].every(function(k){return ganz(d[k],0,2e9)})||!ganz(d.runde,0,p.runden-1)||!ganz(d.lf,0,4)||!(d.fertig===0||d.fertig===1)||!(d.auf===0||d.auf===1))return false;
 if(!Array.isArray(d.feld)||d.feld.length>4||!d.feld.every(function(L){return okI(L,ro,8)&&new Set(L).size===L.length})||d.lf>d.feld.length||!okErg(d.erg,ro,7))return false;
 if(d.st!=='da'&&d.st!=='heim'&&(d.feld.length||d.erg.length))return false;if(d.st==='da'&&!d.fertig&&!d.feld.length)return false;
 if(!d.pl||typeof d.pl!=='object'||Array.isArray(d.pl)||!Object.keys(d.pl).every(function(k){return ganz(+k,0,ne-1)&&ganz(d.pl[k],1,8)}))return false;
 if(d.wette!=null&&!(typeof d.wette==='object'&&!Array.isArray(d.wette)&&ganz(d.wette.gold,0,1e7)&&typeof d.wette.quote==='number'&&d.wette.quote>=0&&d.wette.quote<=1000&&JSON.stringify(d.wette).length<120))return false;
 if(d.w!=null&&!(d.w&&ganz(d.w.n,0,99)&&d.w.n===d.erg.length&&Array.isArray(d.w.t)&&d.w.t.length<=2&&d.w.t.every(function(v){return v===0||v===1})&&(d.w.ph===0||d.w.ph===1)&&d.st==='da'))return false;
 return true}
function okLetzt(l){var K=KT(),p=l&&K&&ganz(l.tag,1,1e7)?K.platz(l.tag):null;return!!p&&txt(l.q,40)&&l.termin==='HR:'+l.tag&&ganz(l.k,0,16777215)&&l.art===p.art&&l.form===p.form&&ganz(l.liga,1,5)&&okIds(l.eig)&&Array.isArray(l.nm)&&l.nm.length===l.eig.length&&
 l.nm.every(function(x){return txt(x,40)})&&ganz(l.gold,0,2e9)&&ganz(l.ruhm,0,99)&&(l.sieg===0||l.sieg===1)&&ganz(l.heim,0,1e9)&&(l.aus===undefined||txt(l.aus,8))&&okErg(l.erg,p.n,7)&&(l.wette===undefined||!!l.wette&&ganz(l.wette.gold,1,1e6)&&typeof l.wette.quote==='number'&&l.wette.quote>=0&&l.wette.quote<=1000&&ganz(l.wette.aus,0,1e9)&&Object.keys(l.wette).length===3)&&Array.isArray(l.hunde)&&l.hunde.length===l.eig.length&&
 l.hunde.every(function(h,i){return h&&h.id===l.eig[i]&&txt(h.name,40)&&ganz(h.laeufe,0,3)&&ganz(h.platz,0,8)&&(h.raus===0||h.raus===1)})&&JSON.stringify(l).length<2600}
function ausStand(d){if(!d||typeof d!=='object'||Array.isArray(d))return null;if(ganz(d.format,STAND+1,1e6))return{roh:kopie(d)};var T=neu(),k,n,L,K=KT();try{if(JSON.stringify(d).length>4*MAXB)return null;
  if(ganz(d.n,0,2e9))T.n=d.n;if(ganz(d.d,-1,1e9))T.d=d.d;
  if(Array.isArray(d.fix))d.fix.slice(-FIX).forEach(function(f){if(f&&ganz(f.tag,1,1e7)&&K&&K.platz(f.tag)&&ganz(f.liga,1,5)&&ganz(f.k,0,16777215)&&!T.fix.some(function(g){return g.tag===f.tag}))T.fix.push({tag:f.tag,liga:f.liga,k:f.k})});
  T.fix.sort(function(a,b){return a.tag-b.tag});
  if(Array.isArray(d.vk)&&d.vk.length===2&&ganz(d.vk[0],1,1e7)&&ganz(d.vk[1],0,16777215)&&K&&K.platz(d.vk[0]))T.vk=d.vk.slice();
  if(d.bil&&typeof d.bil==='object'&&!Array.isArray(d.bil)){n=0;for(k in d.bil)if(n<24&&txt(k,32)&&Array.isArray(d.bil[k])&&d.bil[k].length===2&&ganz(d.bil[k][0],0,99)&&ganz(d.bil[k][1],0,99)){T.bil[k]=d.bil[k].slice();n++}}
  if(d.letzt&&typeof d.letzt==='object'&&okLetzt(d.letzt))T.letzt=kopie(d.letzt);
  if(d.st&&okLauf(d)){L=kopie(d);LAUF.forEach(function(f){T[f]=L[f]});T.st=d.st;if(T.w===undefined)T.w=null;if(T.wette===undefined)T.wette=null}}catch(e){return null}
 return T}

var API={ARTEN:ARTEN,AUS:AUS,STAND:STAND,TAG:TAG,MAXB:MAXB,SPAET:SPAET,RUNDE_HP:RUNDE_HP,NACHT:NACHT,KOSTEN:KOSTEN,RUHM:RUHM,WEITER:WEITER,neu:neu,termin:termin,liga:liga,offen:offen,stand:stand,tafel:tafel,befehl:befehl,schritt:schritt,meldeAn:meldeAn,standFuer:standFuer,
 kennung:kennung,standVon:standVon,ausStand:ausStand,abdruck:abdruck};
if(NODE)module.exports=API;else root.AT3RENNTURNIER=API;
})(typeof self!=='undefined'?self:this);
