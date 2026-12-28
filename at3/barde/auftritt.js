// WAS DIE DATEI TUT: Der Auftritt des Barden (AT3 Schritt BD5, BARDE_FAHRPLAN.md), self.AT3AUFTRITT im Hauptkern: Regie zwischen Dichter (BD2), Figur (BD3) und Gesang (BD4).
// Ablauf: Pause → stimmen → singen → verbeugen → Pause → meckern → Pause. Ein Lied alle 3 bis 5 Minuten Echtzeit, dasselbe höchstens dreimal je Sitzung, nachts Ruhe. Zuerst immer der letzte Kampf.
// · Ohne Ton: Sprechblase Zeile für Zeile, Mund, Hand und Kette nach dem Takt des Liedes. Mit Knopf „Voice“: alles nach AT3GESANG.lage(). Lehnt der Gesang ab, bleibt es bei Sprechblasen.
// · Neuer Kampf, während er singt: Ende am Taktende, „Wait. Fresh corpse.“, stimmen, neues Lied. Kommen zwei kurz nacheinander, zählt der letzte.
// · Er schweigt, solange ein Fenster, ein Kampf oder eine Karte unter Tage offen, das Feld weggescrollt oder er zu weit weg ist (ohne Ton: außerhalb des Bildausschnitts). Danach singt er ab der unterbrochenen Zeile weiter.
//   Antippen unterbricht nicht (die laufende Zeile bleibt stehen). Seine eigene Karte (BD8) meldet sich mit karte(true) an, dann singt er weiter, ohne Sprechblase.
// Schnittstelle: lage() → {lied, zeile, silbe, singt, ton, nr} oder null, wenn er nicht singt (zeile −1 im Vorspiel, silbe −1 vor dem ersten Ton).
//   Für BD8: karte(an), singe(nr) hebt das Schweigen für heute auf, auch wenn der Weltkern die Antwort noch nicht kennt.
//   karte(an), singe(nr) (Lied zu dieser Meldung, ohne nr das letzte noch einmal), schweig() (sofort still, bis singe() oder ein neuer Tag), lieder() → [{nr, tag, art, lied, mal}].
// Meldungen kommen aus dem Weltkern: kern.leute({frage:'barde'}) → {barde: AT3BARDE.daten(z)} (BD1). Gebraucht werden L, alt und still (1 = schweigt heute).
//   Ist BD1 aus, singt er neutrale Lieder: „Nichts passiert“ behauptet er nur, wenn wirklich keine Meldung von heute oder gestern da ist.
// Zu dritt (BD13): Gluttonius (G) und Dormius (D) aus L4BARDETRIO singen mit. Einer 60, zwei 28, alle drei 12 von 100 Liedern; etwa jedes dritte ist ein eigenes (AT3REPERTOIRE). Der letzte Kampf bleibt zuerst dran,
//   nach einem großen Sieg (ab 4 Totenköpfen) oder mit eigenem Gefallenen beim ersten Mal zu dritt. Wer nicht dran ist, schläft in gut der Hälfte der Fälle, nickt mittendrin ein oder hört schlecht gelaunt zu.
//   Dormius verschläft jeden vierten Einsatz: Die anderen singen seine Zeilen (schon im Lied so verteilt, darum stimmen Text, Mund und Ton), am Ende fragt er, ob es losgeht.
//   Zu dritt über einen Kampf fragt er zuerst kampflied (BD16), sonst kampfshanty, sonst besetze. wechsel tauscht die Instrumente; was gespielt wird, verschwindet vom Tuch (L4BARDETRIO.spielt aus BD20, sonst ersatz).
//   Lieder für mehrere werden schon 30 s vor dem Auftritt gerechnet. lage() dazu wer (Kennungen der laufenden Zeile). Ohne Trio, Liederbuch oder mit ?bd13=0 singt Tullius allein wie in BD5.
// Zufallsereignis (BD25): selten kommt Doktor Hirnhammer, lässt sie nach seinem Kommando spielen, rappt und tanzt Breakdance (Lied „freestyle“, wer 'M', Bild L4DOKTANZ). Nur wenn der letzte Kampf schon besungen ist, nie abends, nie nach einem Todesfall. ?bd25=0 aus.
// Zufallsereignis „Canis Cantor“: abends, nur mit eingeschalteter Stimme und höchstens einmal am Tag, kommt statt des nächsten Lieds ein Hund und jault eine Opernarie mit (fertiger Ton, Bild und Ablauf in ludus/hundelied.js). Nie vor einem neuen Kampflied oder nach einem Todesfall. Phase „hund“. ?hundelied=0 aus.
// Zufallsereignis „Lovely, Noble Bird“ (Thomas, 23.12.2026): rund 15 % der Auftritte (VOGEL, davor mindestens VOGELRUHE andere), Bedingungen wie beim Medicus. Zählt bei der Besetzung nicht mit, sonst kämen andere Lieder zu dritt kaum noch dran.
// Zufallsereignis „Empty Bowl Blues“ (Thomas, 23.12.2026): rund 4 % der Auftritte (BLUES, davor mindestens BLUESRUHE andere), Bedingungen und Zählung wie beim Vogel. Ein Mastino und ein Rabe singen mit. ?bdblues=0 aus.
// Zufallsereignis „Tango for One Sausage“ (Thomas, 23.12.2026): rund 4 % der Auftritte (TANGO, davor mindestens TANGORUHE andere), Bedingungen und Zählung wie beim Vogel. Barsoi, Pfau und Wurst aus ludus/barde-sausagetango.js. ?bdtango=0 aus.
// Lied mit eigener Szene (SZENEN): „noblebird“ hat den Vogel aus ludus/barde-vogel.js, „bowlblues“ Hund und Rabe aus ludus/barde-bowlblues.js, „coldballad“ Windspiel und Eule aus ludus/barde-coldballad.js, „brotherwolf“ der heulende Wolf aus ludus/barde-wolf.js (?bdwolf=0 aus, das Lied bleibt). Geladen erst, wenn es drankommt, geführt nach Zeile und Schlag, nur wenn Tullius selbst singt. ?bdvogel=0 aus.
// Zufallsereignis „Knock on Our Pole“ (Thomas, 23.12.2026): rund 4 % der Auftritte (POLE, davor mindestens POLERUHE andere), Bedingungen und Zählung ebenso. Szene „poleswing“ (Specht, Husky, fallendes Schild) aus ludus/barde-poleswing.js, ihre Sprechblasen stehen über dem Pfahl (oben). ?poleswing=0 aus.
// Zufallsereignis „Hold Me (I Am Cold)“ (coldballad, Thomas, 23.12.2026): nur abends, KALT = 20 % je Auftritt, höchstens einmal am Tag, nie am selben Abend wie „Canis Cantor“, nie vor einem neuen Kampflied oder nach einem Todesfall. Auch ohne Ton. Gewürfelt wird vor dem Hund. Zählt bei der Besetzung nicht mit.
//   Szene mit Windspiel und Eule in ludus/barde-coldballad.js, Zeitplan über lied.ab. ?bdcold=0 aus (dann kommt das Lied nicht).
// Zufallsereignis „Dogs on a Chain“ (BD26, Thomas, 23.12.2026): rund 5 % der Auftritte (BATTLE, davor mindestens BATTLERUHE andere), Bedingungen und Zählung ebenso. Ein Passant (wer 'P') rappt gegen die drei, Szene ludus/barde-battle.js. ?bdbattle=0 aus.
// Zufallsereignis „Hail the Hound“ (Thomas, 25.12.2026): Heavy Metal mit Pudding, einer sehr dicken Bulldogge, rund 4 % der Auftritte (HOUND, davor mindestens HOUNDRUHE andere), Bedingungen und Zählung ebenso. Szene ludus/barde-hound.js. ?bdhound=0 aus.
// Zufallsereignis „The Turnip Prophet“ (BD27, Thomas, 23.12.2026): rund 3 % der Auftritte (PROPHET, davor mindestens PROPHETRUHE andere), Bedingungen und Zählung ebenso. Gast (wer 'P') ist ein selbst ernannter Messias der Heiligen Rübe, Szene ludus/barde-prophet.js. ?bd27=0 aus.
// Gast (BG9, barde/boss-auftritt.js): gast(o) meldet den Boss am Pfosten an. Singt er (A.gast), heißt er in werJetzt 'X', Tullius steht in der Besetzung und spielt nur. Ohne Anmeldung (GA leer) läuft hier jeder Weg wie vorher.
// Gezänk (BD14, barde/gezaenk.js): zank(o) meldet die Wortwechsel zwischen den Liedern an, sie laufen nur in der Pause. eigene() und eigenesLied(id) sind die eigenen Lieder für das Liederbuch, singe({eigen:id}) singt eines davon Wort für Wort.
//   lieder() dazu wer = wer es zuletzt gesungen hat. Ohne Anmeldung (ZK leer) läuft hier jeder Weg wie vorher.
// Eingemessen (BD9): Eigene Lieder haben ihre eigene Besetzung (EIGENSOLL, gezählt in EZAHL), sonst bräuchten die großen Siege alle Auftritte zu dritt auf und die Lieder für drei kämen nie. Die Zahlen 60/28/12 gelten für Lieder aus Meldungen.
//   Eine schon besungene Meldung ruht ABSTAND Auftritte, so lange singen sie lieber ein eigenes. Von den eigenen ruhen die letzten EIGENRUHE. Nach einer Szene mit Gast oder Tier kommt mindestens ein gewöhnliches Lied. Zählen: tools/bd-einmessen.cjs. ?bd9=0 wie vorher.
// Leistung: gesungen wird in der Bildschleife (nur dann läuft sie), sonst zweimal je Sekunde ein kurzer Blick. Nichts im Spielstand. Texte: sprache/barde-en.json „auftritt“. Notausschalter ?bd5=0, ?bd=0.
(function(root){
'use strict';
var MAL=3,PAUSE=[180000,300000],ERST=12000,FRISCH=5000,WIEDER=4000,GASTRUHE=8000,STIMMEN=3600,WARTE=14000,TAG=12000,HOER=.13;

// ── Reine Rechnung (auch in Node) ──
function kampf(m){return m.sieg===0||m.sieg===1||m.sieg===2}
function letzterKampf(L){var b=null;(L||[]).forEach(function(m){if(kampf(m)&&(!b||m.nr>b.nr))b=m});return b}
function rang(m){return kampf(m)?4.5:m.rang||9}      // ältere Kämpfe erst nach den wichtigen Ereignissen
// Welche Meldung ist dran? mal = {id: wie oft gesungen}, zuletzt = nr des vorigen Lieds. null = nichts Neues, dann singt er über Rüben. „langeweile“ gilt nur, solange nichts Neueres da ist.
function waehle(L,mal,zuletzt){var k=letzterKampf(L),K,n=0;if(k&&!mal[k.id])return k;(L||[]).forEach(function(m){n=Math.max(n,m.nr)});
 K=(L||[]).filter(function(m){return!(m.art==='langeweile'&&m.nr<n)&&m.nr!==zuletzt&&(mal[m.id]||0)<MAL});
 K.sort(function(a,b){return(mal[a.id]||0)-(mal[b.id]||0)||(k===b?1:0)-(k===a?1:0)||rang(a)-rang(b)||b.nr-a.nr});return K[0]||null}
// Zeitplan eines Lieds ohne Ton (ms): ein Takt Vorspiel, dann Zeile an Zeile
// Ohne Ton braucht auch die Szene ihre Zeit: NACH = zusätzliche Takte nach einer Zeile (mit Ton stehen sie im Klangstil)
var NACH={noblebird:{5:2,7:1},bowlblues:{vor:5,0:2,1:2,2:2,3:6,5:9.5},poleswing:{vor:5,7:8,11:7},sausagetango:{vor:2,8:8,9:1}};      // vor = zusätzliche Takte Vorspiel
var SZENENZEILEN={noblebird:8,bowlblues:6,poleswing:12,sausagetango:10,coldballad:10,streetbattle:48,turnipprophet:54,brotherwolf:10,hailthehound:14};
function plan(l){var s=60000/(l.bpm||100);if(l.ab){var Y=l.zeilen.map(function(z,i){var a=l.ab[i]*s;return{ab:a,bis:a+z.takte*4*s,s:z.schlag.map(function(b){return a+b*s}),v:z.silben}});return{s:s,z:Y,dauer:Y[Y.length-1].bis}}      // feste Schläge je Zeile (coldballad)
 var N=NACH[l.id]&&l.zeilen.length===SZENENZEILEN[l.id]&&NACH[l.id]||{},t=4*s*(1+(N.vor||0)),Z=l.zeilen.map(function(z,i){var a=t;t+=((z.takte||2)+(N[i]||0))*4*s;return{ab:a,bis:t,s:z.schlag.map(function(b){return a+b*s}),v:z.silben}});return{s:s,z:Z,dauer:t}}
function weit(x){return/[ao]/.test(x)?1:/[eiy]/.test(x)?.5:.35}
function stelle(P,t){var R={zeile:-1,silbe:-1,mund:0,schlagNr:t<0?0:Math.floor(t/P.s)+1,schlag:0,ende:t>=P.dauer},i,b=(R.schlagNr-1)%4;R.schlag=b===0?1:b===2?.7:.45;
 if(R.ende){R.zeile=P.z.length-1;return R}for(i=0;i<P.z.length&&P.z[i].ab<=t;i++)R.zeile=i;if(R.zeile<0)return R;
 var z=P.z[R.zeile];for(i=0;i<z.s.length&&z.s[i]<=t;i++)R.silbe=i;if(R.silbe>=0){var a=z.s[R.silbe],d=Math.min(1.5*P.s,(R.silbe+1<z.s.length?z.s[R.silbe+1]:a+1.5*P.s)-a),u=(t-a)/d;R.mund=u<.5?weit(z.v[R.silbe]):u<.78?.4:0}return R}
function restTakt(P,t){var T=4*P.s,r=T-(t%T);return r<300?r+T:r}
// Lautstärke: Barde im Feld, Betrachter schwebt je nach Zoom höher oder tiefer
function laut(dx,dy,z){var h=260/Math.max(.05,z),e=(dx*dx+dy*dy+h*h)/(460*460);return 1/(1+e)}
// ── Zu dritt (BD13), reine Rechnung. r() = Zufall 0 bis 1 ──
var ALLE=['T','G','D'],SOLL=[.6,.28,.12],EIGENSOLL=[.32,.22,.46],ABSTAND=5,EIGENRUHE=14,EIGEN=[.66,.34],GROSS=4,VERSCHLAFEN=.25,DOESEN=.55,MEDICUS=.08,MEDICUSRUHE=8,VOGEL=.27,VOGELRUHE=3,BLUES=.07,BLUESRUHE=8,POLE=.066,POLERUHE=5,TANGO=.082,TANGORUHE=8,BATTLE=.1,BATTLERUHE=6,PROPHET=.055,PROPHETRUHE=12,HOUND=.14,HOUNDRUHE=8;      // MEDICUS: Anteil der Auftritte, davor mindestens MEDICUSRUHE andere
// Ziehung mit Gedächtnis: was bisher zu selten kam, kommt eher. zahl = wie oft jede Möglichkeit schon dran war → Nummer
function ziehe(soll,zahl,r){var n=4,i,s=0,x,W;for(i=0;i<soll.length;i++)n+=zahl[i]||0;W=soll.map(function(p,i){var g=Math.max(.03,p*n-(zahl[i]||0));s+=g;return g});x=r()*s;for(i=0;i<W.length-1&&x>=W[i];i++)x-=W[i];return i}
function eigenerTot(m){return(m.wir||[]).some(function(p){return p[2]})}
function gross(m){return eigenerTot(m)||m.sieg===1&&+m.sk>=GROSS}
// Was kommt als Nächstes? o = {L, mal, zuletzt, zahl:[einer, zwei, drei], eigen:[Meldungen, eigene]}, seit BD9 dazu ruht = [Kennungen, die gerade erst besungen wurden] und ezahl = [einer, zwei, drei] der eigenen → {m: Meldung oder null, eigen: eigenes Lied, n: wie viele singen}
function programm(o,r){var m=waehle(o.L,o.mal,o.zuletzt),alt=false;if(o.ruht&&m&&o.mal[m.id]&&o.ruht.indexOf(m.id)>=0){m=waehle(o.L.filter(function(x){return o.ruht.indexOf(x.id)<0}),o.mal,o.zuletzt);alt=!m}
 var neu=!!m&&!o.mal[m.id],n=ziehe(SOLL,o.zahl,r)+1,e=neu&&kampf(m)?false:m?ziehe(EIGEN,o.eigen,r)===1:alt||r()<.67;if(neu&&!e&&gross(m))n=3;if(e&&o.ezahl)n=ziehe(EIGENSOLL,o.ezahl,r)+1;return{m:m,eigen:e,n:n}}
// Wer singt ein Lied über eine Meldung? Kleine Ereignisse auch einmal ein anderer, aber nie eines über Tullius' Laute
function wer(n,m,l,r){if(n>2)return'TGD';if(n===2)return r()<.5?'TG':'TD';if(kampf(m)||eigenerTot(m)||l.zeilen.some(function(z){return/\b(strings?|lute|widow)\b/i.test(z.text)}))return'T';return r()<.3?r()<.5?'G':'D':'T'}
function saenger(l){return ALLE.filter(function(k){return l.zeilen.some(function(z){return(z.wer||['T']).indexOf(k)>=0})})}
// Verpasste Einsätze: ein Einsatz = aufeinanderfolgende Zeilen mit Dormius in gleicher Besetzung → {lied: Kopie mit den anderen in seinen Zeilen, aus: {Zeile: 1}}. Nie allein, nie bei ernsten Liedern und Trauer, nie in den Geschichten der Mönche (BD18b, dort zählt jede Antwort), nie in einer Szene (NACH), nie bei freien (dort hat jede Zeile eigene Noten)
function verschlafe(l,r){var S=saenger(l),andere=S.filter(function(k){return k!=='D'}),aus={},n=0,weg=false,vor='';if(S.indexOf('D')<0||!andere.length||l.ernst||l.frei||l.ab||l.nickt||NACH[l.id]||l.melodie==='trauer'||/^(satz|wild)-/.test(l.melodie)||/^choral-(loeffel|gebote|fasten|wunder|beichte)$/.test(l.melodie))return{lied:l,aus:aus,n:0};
 var Z=l.zeilen.map(function(z,i){var k=z.wer.join('');if(z.wer.indexOf('D')<0){vor='';weg=false;return z}if(k!==vor){vor=k;weg=r()<VERSCHLAFEN;if(weg)n++}if(!weg)return z;aus[i]=1;var y={},q;for(q in z)y[q]=z[q];y.wer=z.wer.length>1?z.wer.filter(function(w){return w!=='D'}):andere.slice();y.art=y.wer.length>1?'zusammen':z.art==='ruf'?'ruf':'solo';return y});
 if(!n)return{lied:l,aus:aus,n:0};var neu={},k;for(k in l)neu[k]=l[k];neu.zeilen=Z;return{lied:neu,aus:aus,n:n}}
// Lage für das Liederbuch: nur was in den Meldungen steht. gold null = unbekannt, heute = Tag
function lageAus(L,gold,heute,stunde){var K=(L||[]).filter(kampf).sort(function(a,b){return b.nr-a.nr}),R={},i,neu=(L||[]).filter(function(m){return m.tag>=heute-1});if(gold!=null)R.gold=gold;
 if(K.length&&K[0].sieg!==2){for(i=0;i<K.length&&K[i].sieg===K[0].sieg;i++);R.serie=K[0].sieg?i:-i}if(K.length)R.sk=K[0].sk;
 if(neu.some(eigenerTot)){R.gefallen=true;R.frau=true}      // ob Mann oder Frau, sagt die Meldung nicht: dann nur Zeilen, die für beide stimmen
 if(neu.some(function(m){return m.art==='rekrut'}))R.rekrut=true;if(stunde>=17&&stunde<19.6)R.abend=true;return R}
// Kommt jetzt der Medicus? P = Programm, neu = Meldung noch nie besungen, seit = Auftritte seit seinem letzten Besuch (oder seit dem Laden)
function medicus(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=MEDICUSRUHE&&r()<MEDICUS}
// Kommt heute Abend der Hund? neu = Meldung noch nie besungen, da = heute schon da gewesen
var HUND=.4;function hundKommt(neu,lage,da,r){return!neu&&!lage.gefallen&&!!lage.abend&&!da&&r()<HUND}
// Kommt heute Abend das Windspiel? da = heute schon gesungen, hund = „Canis Cantor“ war heute schon da
var KALT=.2;function kaltKommt(neu,lage,da,hund,r){return!neu&&!lage.gefallen&&!!lage.abend&&!da&&!hund&&r()<KALT}
function vogel(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=VOGELRUHE&&r()<VOGEL}
function blues(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=BLUESRUHE&&r()<BLUES}
function pole(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=POLERUHE&&r()<POLE}
function tango(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=TANGORUHE&&r()<TANGO}
function battle(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=BATTLERUHE&&r()<BATTLE}
function prophet(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=PROPHETRUHE&&r()<PROPHET}
function hound(P,neu,lage,seit,r){return!neu&&!lage.gefallen&&!lage.abend&&seit>=HOUNDRUHE&&r()<HOUND}
var REIN={hound:hound,HOUND:HOUND,HOUNDRUHE:HOUNDRUHE,EIGENSOLL:EIGENSOLL,ABSTAND:ABSTAND,EIGENRUHE:EIGENRUHE,prophet:prophet,PROPHET:PROPHET,PROPHETRUHE:PROPHETRUHE,battle:battle,BATTLE:BATTLE,BATTLERUHE:BATTLERUHE,kaltKommt:kaltKommt,KALT:KALT,tango:tango,TANGO:TANGO,TANGORUHE:TANGORUHE,pole:pole,POLE:POLE,POLERUHE:POLERUHE,blues:blues,BLUES:BLUES,BLUESRUHE:BLUESRUHE,vogel:vogel,VOGEL:VOGEL,VOGELRUHE:VOGELRUHE,hundKommt:hundKommt,HUND:HUND,medicus:medicus,MEDICUS:MEDICUS,MEDICUSRUHE:MEDICUSRUHE,ziehe:ziehe,programm:programm,wer:wer,verschlafe:verschlafe,saenger:saenger,gross:gross,lageAus:lageAus,SOLL:SOLL,waehle:waehle,plan:plan,stelle:stelle,restTakt:restTakt,laut:laut,letzterKampf:letzterKampf,MAL:MAL,PAUSE:PAUSE};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var D=root.document,B=root.L4BARDE,L4=root.L4,SKRIPT=D.currentScript&&D.currentScript.src||'',HIER=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),Q=(SKRIPT.match(/\?v=[^&#]+/)||[''])[0];
if(!B||!L4||/[?&]bd5?=0(?![0-9])/.test(root.location.search||''))return;
var ZEIT=null;function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function zf(a,b){return a+Math.random()*(b-a)}      // nur Darstellung
var M={lieder:0,abbruch:0,fehler:'',n:0,ms:0,max:0,grund:''};
var DAT=null,TX=null,GEDICHT={},ALT=null,MAL_={},ZULETZT=null,LEER=0,KARTE=false,STUMM=null,DOCH=null,WUNSCH=null,HATTE=0;
var Z={ph:'pause',t:0,m:null,lied:null,P:null,ton:false,ab:0,zeile:-2,nr:0,start:0,bereit:null},NAECHST=null,MECKER=0,REST=null,STILL='',HOLT=0,FRAGT=0,LAUT=-1;
var ALLEIN=/[?&]bd13=0(?![0-9])/.test(root.location.search||''),REP=null,MEL=null,ZAHL=[0,0,0],EIGENE=[0,0],EIG=[],STILE=[],EINSCHUB=[],VOR=null,SEITDOK=0,SEITVOGEL=0,SEITBLUES=0,SEITPOLE=0,SEITTANGO=0,SEITBATTLE=0,SEITPROPHET=0,SEITHOUND=0,OHNEHOUND=/[?&]bdhound=0(?![0-9])/.test(root.location.search||''),OHNEPROPHET=/[?&]bd(27|17)=0(?![0-9])/.test(root.location.search||''),OHNEBATTLE=/[?&]bd(battle|17)=0(?![0-9])/.test(root.location.search||''),DOK=null,OHNETANGO=/[?&]bdtango=0(?![0-9])/.test(root.location.search||''),OHNEPOLE=/[?&]poleswing=0(?![0-9])/.test(root.location.search||''),OHNEBLUES=/[?&]bdblues=0(?![0-9])/.test(root.location.search||''),OHNEVOGEL=/[?&]bdvogel=0(?![0-9])/.test(root.location.search||''),OHNEDOK=/[?&]bd(25|17)=0(?![0-9])/.test(root.location.search||'');      // VOR: schon gewählter nächster Auftritt

var ZK=null,BAND={};      // BD14: Gezänk; BAND = {Meldung: wer sie zuletzt sang}
var GA=null;      // BG9: der Gast, siehe barde/boss-auftritt.js
function karteAuf(){return KARTE||!!GA&&GA.karteOffen()}
// ── Laden: Dichter und Texte mit dem ersten Blick, der Gesang erst mit eingeschalteter Stimme ──
var OHNE9=/[?&]bd9=0(?![0-9])/.test(root.location.search||''),EZAHL=[0,0,0],RUHT=[],SZENEWAR=false;      // BD9
var KALTTAG=-1,OHNEKALT=/[?&]bdcold=0(?![0-9])/.test(root.location.search||'');
var HL=null,HUNDTAG=-1,OHNEHUND=/[?&]hundelied=0(?![0-9])/.test(root.location.search||'');
// Statt des nächsten Lieds: true = der Hund übernimmt. Gewürfelt wird je Auftritt einmal
function hundDran(t,muss){if(!muss&&GA&&GA.premiere())return false;if(!muss&&!WUNSCH&&!REST&&REP&&!OHNEKALT&&lageJetzt().abend){if(!VOR)VOR=auftritt(null)||null;if(KALTTAG===heute()||VOR&&VOR.lied.id==='coldballad')return false}      // das Windspiel wird zuerst ausgewürfelt, nie beide an einem Abend
 if(OHNEHUND||!REP||!stimme()||!muss&&(WUNSCH||REST||SZENEWAR))return false;var m=waehle(DAT&&DAT.L,MAL_,ZULETZT);if(!muss&&!hundKommt(!!m&&!MAL_[m.id],lageJetzt(),HUNDTAG===heute(),zufall))return false;
 HUNDTAG=heute();SZENEWAR=!OHNE9;VOR=null;Z.auf=null;Z.lied=null;phase('hund',t);skript('../ludus/hundelied.js','L4HUNDELIED').then(function(h){if(Z.ph!=='hund')return;HL=h;if(!h)throw new Error('hundelied');return h.starte({ctx:spiel().ton(),zeige:function(W,x,ms){if(!W)stumm();else if(!karteAuf())redet(W,x,ms)}}).then(function(ok){if(ok&&Z.ph==='hund'){M.lieder++;schleife()}})}).catch(function(e){M.fehler=String(e&&e.message||e);if(Z.ph==='hund'){OHNEHUND=true;pause(jetzt(),WIEDER)}});return true}
var LAD={};function skript(n,g){return LAD[n]||(LAD[n]=root[g]?Promise.resolve(root[g]):new Promise(function(ok,no){var s=D.createElement('script');s.src=HIER+n+Q;s.onload=function(){ok(root[g])};s.onerror=function(){LAD[n]=null;s.remove();no(new Error(n))};D.head.appendChild(s)}))}
var DA=0;function laden(){if(DA)return;DA=1;Promise.all([skript('dichter.js','AT3DICHTER').then(function(d){return d.lade(HIER+'../')}),B.bereit,trioLaden()]).then(function(){TX=(B.texte()||{}).auftritt||{};DA=2},function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('BD5 Barde:',e)})}
// Fehlt etwas davon, singt Tullius allein
function trioLaden(){if(ALLEIN||!root.L4BARDETRIO)return null;return Promise.all([skript('repertoire.js','AT3REPERTOIRE').then(function(R){return R.lade(HIER+'../').then(function(){return R})}),root.fetch(HIER+'melodien.json'+Q).then(function(r){if(!r.ok)throw new Error('melodien.json '+r.status);return r.json()}),root.L4BARDETRIO.bereit]).then(function(a){if(a[2]){REP=a[0];MEL=a[1].melodien}},function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('BD13 Trio:',e)})}
function spiel(){return root.AT3SPIEL||null}
function kern(){var S=spiel(),k=S&&S.kern&&S.kern();return k&&k.leute?k:null}
function heute(){var k=kern(),z=k&&k.zustand;return z&&z.tick>=0?Math.floor(z.tick/TAG):0}
function seed(){var S=spiel(),w=S&&S.wahl&&S.wahl();return w&&w.seed!=null?w.seed>>>0:1}
function stimme(){var S=spiel(),x=S&&S.stimme&&S.stimme();return!!(x&&x.istAn()&&S.ton&&S.ton())}

// ── Meldungen: alle 4 s nachsehen. Vor der allerersten Meldung antwortet der Kern null: dann ist der erste Kampf wirklich neu ──
var NICHTS=false;
function holen(t){var k=kern();if(!k||FRAGT&&t-FRAGT<10000||t<HOLT)return;FRAGT=t||1;HOLT=t+4000;k.leute({frage:'barde'}).then(function(r){FRAGT=0;if(r&&r.barde)nimm(r.barde);else NICHTS=true},function(){FRAGT=0})}
function nimm(d){if(!d||!Array.isArray(d.L))return;var erst=!DAT&&!NICHTS,k,t=jetzt();DAT=d;k=letzterKampf(d.L);if(!k||k.nr<=HATTE)return;HATTE=k.nr;if(erst)return;REST=null;WUNSCH=null;VOR=null;
 if(Z.ph==='singen')abbrechen(t);else if(Z.ph==='stimmen'){Z.bereit=null;stimmen(t)}else if(Z.ph==='pause'&&NAECHST!=null)NAECHST=Math.min(NAECHST,t+FRISCH);else if(Z.ph==='hund'){if(HL)HL.stopp();pause(t,FRISCH)}else if(Z.ph!=='ende')NAECHST=t+FRISCH}
// Gedichtet wird der Reihe nach (nr), damit derselbe Spielstand nach dem Laden dieselben Lieder ergibt; je Blick eines, die Lieder über Rüben kommen dazwischen
function gedicht(m){var l=GEDICHT[m.id];if(l)return l;if(!ALT)ALT=(DAT&&DAT.alt||[]).slice(-40);l=root.AT3DICHTER.lied(m,seed(),ALT);if(!l)return null;ALT=ALT.concat(l.paare).slice(-40);return GEDICHT[m.id]=l}
function offen(){var b=null;(DAT&&DAT.L||[]).forEach(function(m){if(!GEDICHT[m.id]&&(!b||m.nr<b.nr))b=m});return b}
function vorrat(){var m=offen(),k;if(m)return!gedicht(m);k=Object.keys(GEDICHT);if(k.length>30)k.slice(0,k.length-20).forEach(function(i){if(!(Z.m&&Z.m.id===i)&&!(DAT&&DAT.L||[]).some(function(m){return m.id===i}))delete GEDICHT[i]});return true}
function vonNr(nr){var L=DAT&&DAT.L||[];for(var i=0;i<L.length;i++)if(L[i].nr===nr)return L[i];return Z.m&&Z.m.nr===nr?Z.m:null}
function ohneAnlass(){var h=heute(),L=DAT&&DAT.L,ruhig=!!L&&!L.some(function(m){return m.tag>=h-1});LEER++;return{nr:-LEER,id:'leer-'+h+'-'+LEER,tag:h,art:ruhig?'leer':'stille',rang:5,titel:'',sieg:null,sk:0,wir:[],die:[],taten:[],w:{}}}
function schweigt(){var h=heute();return STUMM===h||!!(DAT&&DAT.still>0&&DOCH!==h)}

// ── Darf er? '' = ja, sonst der Grund ──
function flaeche(r,c){return Math.max(0,Math.min(r.right,c.right)-Math.max(r.left,c.left))*Math.max(0,Math.min(r.bottom,c.bottom)-Math.max(r.top,c.top))}
function lautJetzt(){var k=L4.kamera(),v=laut(k.x-B.ort.x,k.y-(B.ort.y-26),k.z),o=GA&&GA.da()&&GA.ort;return o?Math.max(v,laut(k.x-o.x,k.y-(o.y-26),k.z)):v}
// Ohne Ton lohnt das Singen nur, wenn man ihn sieht
function sieht(o){var k=L4.kamera();return Math.abs(k.x-o.x)<k.cw/2/k.z&&Math.abs(k.y-o.y+30)<k.ch/2/k.z+20}
function imBild(){return sieht(B.ort)||!!GA&&!!GA.da()&&sieht(GA.ort)}
function hindernis(){var K=root.AT3Kampf,U=root.L4U,cv,r,i,l,n=0;if(D.hidden)return'weg';if(K&&K.offen)return'kampf';if(U&&U.offen&&U.offen()||root.L4KELLERBAND&&root.L4KELLERBAND.klingt())return'unten';      /* KM4: auch noch, solange die Kellerband ausklingt */if(!L4.laeuft())return'feld';if(stimme()?lautJetzt()<HOER:!imBild())return'fern';if(karteAuf())return'';
 cv=L4._cv();if(!cv)return'feld';r=cv.getBoundingClientRect();var c={left:Math.max(0,r.left),top:Math.max(0,r.top),right:Math.min(root.innerWidth,r.right),bottom:Math.min(root.innerHeight,r.bottom)},g=Math.max(1,(c.right-c.left)*(c.bottom-c.top));
 l=cv.parentNode&&cv.parentNode.querySelector('.l4karte');if(l&&!l.hidden)return'karte';
 l=D.querySelectorAll('[role=dialog]');for(i=0;i<l.length;i++)if(!l[i].hidden&&l[i].getClientRects().length&&flaeche(l[i].getBoundingClientRect(),c)>g*.08&&root.getComputedStyle(l[i]).visibility!=='hidden')return'fenster';
 for(i=1;i<4;i++){l=D.elementFromPoint(c.left+(c.right-c.left)*i/4,(c.top+c.bottom)/2);if(l&&l!==cv&&!l.contains(cv))n++}return n>1?'verdeckt':''}

// ── Regie ──
function phase(n,t){Z.ph=n;Z.t=t}
// Sprechblase so breit und so weit verschoben, dass sie im Bildausschnitt bleibt (Handy hochkant). a = Weltpunkt der Spitze, breit und bei = am liebsten so
function platz(a,breit,bei){var k=L4.kamera(),w=k.cw/k.z,b=Math.max(60,Math.min(breit,w-24)),g=b+14,l=k.x-w/2+3,re=k.x+w/2-3;return{breit:b,bei:Math.max(.1,Math.min(.9,Math.max(1-(re-a)/g,Math.min(bei,(a-l)/g))))}}
// Es steht immer nur eine Blase: die dessen, der dran ist, bei mehreren eine in der Mitte
var MITTE={x:890,y:1412},MIT=false,OBEN=null;      // OBEN: Blase über der Szene (SZ.oben), damit sie Pfahl und Tiere nicht verdeckt
function figur(k){return k==='T'?B:root.L4BARDETRIO[k]}
function stumm(){B.blase('');if(GA)GA.blase('');if(REP){figur('G').blase('');figur('D').blase('')}if(MIT){MIT=false;L4.zeige(MITTE,null)}if(OBEN){L4.zeige(OBEN,null);OBEN=null}if(DOK)DOK.blase(null)}
function mitteFern(){var k=L4.kamera();return Math.abs(k.x-MITTE.x)>k.cw/2/k.z-60&&sieht(GA.ort)}      // man schaut auf den Gast, die Mitte der Barden liegt am Bildrand
function redet(W,x,ms,ton){var o,P=function(a,b,c){var q=platz(a,b,c);if(ton)q.ton=ton;return q};if(REP)stumm();if(SZ&&SZ.oben){OBEN=SZ.oben;o=P(OBEN.x,150,.5);o.ms=ms;L4.zeige(OBEN,x,o)}else if(W.length>1&&W.indexOf('X')>=0&&mitteFern())GA.blase(x,ms,P(GA.ort.x,128,.5));else if(W.length>1){MIT=true;o=P(MITTE.x,150,.5);o.ms=ms;L4.zeige(MITTE,x,o)}else if(W[0]==='X')GA.blase(x,ms,P(GA.ort.x,128,.5));else if(W[0]==='M'&&DOK){o=P(DOK.kopf.x-8,112,.9);DOK.blase(x,ms,o)}else if(W[0]==='P'){OBEN=SZ&&SZ.kopf||{x:850,y:1494};o=P(OBEN.x,112,.85);o.ms=ms;L4.zeige(OBEN,x,o)}else if(W[0]==='G')figur('G').blase(x,ms,P(figur('G').ort.x+5,88,.1));else if(W[0]==='D')figur('D').blase(x,ms,P(figur('D').ort.x,128,.5));else{o=P(B.ort.x-6,128,.72);o.bei=Math.max(.12,Math.min(.88,o.bei));B.blase(x,ms,o)}}      // ton (SPR3b): Liedzeilen werden gesungen
function rede(x,ms){redet(['T'],x,ms)}
function sag(k,ms,w){var L=TX&&TX[k];if(!L||!L.length||karteAuf())return;var i=Math.floor(Math.random()*L.length);if(i===sag[k])i=(i+1)%L.length;sag[k]=i;redet([w||'T'],L[i],ms)}
var EILIG=0;      // BG10: Kam der neue Gast mitten in einem Lied oder beim Stimmen, oder fiel die Wahl auf ein Lied, das nur die Barden singen, ist er gleich danach dran, nicht erst nach der langen Pause (höchstens viermal)
function pause(t,ms){phase('pause',t);if(ms==null&&EILIG>0){EILIG=GA&&GA.premiere()?EILIG-1:0;if(EILIG)ms=GASTRUHE}NAECHST=t+(ms==null?zf(PAUSE[0],PAUSE[1]):ms)}
// ── Zu dritt: Lied, Besetzung und Nebenrollen eines Auftritts. Z.auf = null heißt: Tullius allein wie in BD5 ──
function stunde(){var G=root.L4GEB;return G&&G.stunde?G.stunde():12}
function lageJetzt(){var S=spiel(),g=S&&S.gold?S.gold():null,R=lageAus(DAT&&DAT.L,g,heute(),stunde());R.zuletzt=EIG;R.paare=EINSCHUB;if(!OHNE9){R.ruhe=EIGENRUHE;R.bunt=true;if(!OHNEVOGEL)R.ohne=['noblebird']}return R}      // der Vogel würfelt für sich
function zufall(){return Math.random()}      // nur Darstellung
function spieler(l){var b=MEL[l.melodie]&&MEL[l.melodie].band;return l.spieler||b&&b.spieler||null}
function liedSaat(){return seed()+'|'+heute()}
function eigeneMeldung(id,l){return{nr:-(++LEER),id:'eigen-'+id,tag:heute(),art:'eigen',eigen:id,rang:5,titel:l.titel,sieg:null,sk:0,wir:[],die:[],taten:[],w:{}}}
// Lieder, die sonst nur als Überraschung kommen (Medicus, Rap-Battle …), stehen erst im Buch, wenn man sie in dieser Sitzung gehört hat
function eigene(){return!REP||ALLEIN?[]:REP.liste().filter(function(l){return!l.ereignis||MAL_['eigen-'+l.id]}).map(function(l){return{id:l.id,titel:l.titel,thema:l.thema,wer:l.wer,ernst:l.ernst,mal:MAL_['eigen-'+l.id]||0}})}
// m = gewünschte Meldung (Songbook) oder null: dann entscheidet das Programm
function auftritt(m,wunsch){var frei=!wunsch&&!m&&!SZENEWAR&&!(GA&&GA.premiere()),P=wunsch||(m?{m:m,eigen:false,n:ziehe(SOLL,ZAHL,zufall)+1}:programm(OHNE9?{L:DAT&&DAT.L,mal:MAL_,zuletzt:ZULETZT,zahl:ZAHL,eigen:EIGENE}:{L:DAT&&DAT.L,mal:MAL_,zuletzt:ZULETZT,zahl:ZAHL,eigen:EIGENE,ruht:RUHT,ezahl:EZAHL},zufall)),l=null,x,id,G;if(m&&m.eigen){l=REP.lied(m.eigen,liedSaat());if(!l)return null;P={m:m,eigen:true,n:3}}      // aus dem Liederbuch: genau der Text, der dort steht
 if(frei&&!OHNEDOK&&medicus(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITDOK,zufall)&&REP.lied('freestyle',1))P={m:null,eigen:true,id:'freestyle',n:3};
 else if(frei&&!OHNEVOGEL&&vogel(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITVOGEL,zufall)&&REP.lied('noblebird',1))P={m:null,eigen:true,id:'noblebird',n:3};
 else if(frei&&!OHNEBLUES&&blues(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITBLUES,zufall)&&REP.lied('bowlblues',1))P={m:null,eigen:true,id:'bowlblues',n:3};
 else if(frei&&!OHNEPOLE&&pole(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITPOLE,zufall)&&REP.lied('poleswing',1))P={m:null,eigen:true,id:'poleswing',n:3};
 else if(frei&&!OHNETANGO&&tango(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITTANGO,zufall)&&REP.lied('sausagetango',1))P={m:null,eigen:true,id:'sausagetango',n:3};
 else if(frei&&!OHNEBATTLE&&battle(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITBATTLE,zufall)&&REP.lied('streetbattle',1))P={m:null,eigen:true,id:'streetbattle',n:3};
 else if(frei&&!OHNEPROPHET&&prophet(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITPROPHET,zufall)&&REP.lied('turnipprophet',1))P={m:null,eigen:true,id:'turnipprophet',n:3};
 else if(frei&&!OHNEHOUND&&hound(P,!!P.m&&!MAL_[P.m.id],lageJetzt(),SEITHOUND,zufall)&&REP.lied('hailthehound',1))P={m:null,eigen:true,id:'hailthehound',n:3};
 else if(frei&&!OHNEKALT&&kaltKommt(!!P.m&&!MAL_[P.m.id],lageJetzt(),KALTTAG===heute(),HUNDTAG===heute(),zufall)&&REP.lied('coldballad',1))P={m:null,eigen:true,id:'coldballad',n:3};
 if(P.eigen&&!l){x=lageJetzt();x.stimmen=P.n;id=P.id||REP.waehle(x,Math.floor(zufall()*1e9));l=id&&REP.lied(id,liedSaat(),x);if(l)P.m=eigeneMeldung(id,l)}
 if(!l){if(!P.m)P.m=ohneAnlass();G=gedicht(P.m);if(!G)return null;P.eigen=false;
  if(P.n===3&&!m)l=REP.kampflied?REP.kampflied(G,P.m,seed(),STILE.slice()):REP.kampfshanty(G,P.m,seed());      // aus dem Songbook singen sie genau, was dort steht
  if(!l)l=REP.besetze(G,wer(P.n,P.m,G,zufall))}
 l=REP.wechsel(l,seed()+'|'+(MAL_[P.m.id]||0))||l;var V=verschlafe(l,zufall);return mitGast({m:P.m,lied:V.lied,auf:nebenrollen(V,saenger(l)),neu:true})}
// BG9: Singt der Gast dieses Lied? Nie in Liedern mit eigener Szene oder dem Medicus
function mitGast(F,muss){return GA&&!F.lied.medicus&&!SZENEN[F.lied.id]?GA.besetze(F,muss):F}
function gastFehlt(A){return!!(A&&A.gast&&(!GA||GA.da()!==A.gast))}
// Wer nicht singt: schlafen von Anfang an, mitten im Lied einnicken, zuhören oder meckern. Zu zweit schläft der Dritte immer und schnarcht
function nebenrollen(V,S){var l=V.lied,n=l.zeilen.length,A={band:S,spielt:saenger(l),aus:V.aus,verpasst:V.n,zu:{},werkzeug:spieler(l),medicus:!!l.medicus,traum:l.id==='playagain'||l.id==='saintdormius'||l.melodie==='wild-langeweile'};
 ALLE.forEach(function(k){if(S.indexOf(k)>=0)return;var x=zufall();A.zu[k]=S.length===2||x<DOESEN?-1:x<DOESEN+.25?1+Math.floor(zufall()*(n-2)):x<DOESEN+.33?'meckern':n});return A}
function zaehle(m,l,A){BAND[m.id]=A.gast&&GA?[GA.name()].concat(A.band.filter(function(k){return k!=='T'})):A.band.slice();if(GA)GA.zaehle(!!A.gast);SEITDOK=l.medicus?0:SEITDOK+1;SEITVOGEL=l.id==='noblebird'?0:SEITVOGEL+1;SEITBLUES=l.id==='bowlblues'?0:SEITBLUES+1;SEITPOLE=l.id==='poleswing'?0:SEITPOLE+1;SEITTANGO=l.id==='sausagetango'?0:SEITTANGO+1;SEITBATTLE=l.id==='streetbattle'?0:SEITBATTLE+1;SEITPROPHET=l.id==='turnipprophet'?0:SEITPROPHET+1;SEITHOUND=l.id==='hailthehound'?0:SEITHOUND+1;if(l.id==='coldballad')KALTTAG=heute();SZENEWAR=!OHNE9&&!!(SZENEN[l.id]||l.medicus);RUHT=RUHT.concat(m.id).slice(-ABSTAND);if(!SZENEN[l.id]){(m.eigen&&!OHNE9?EZAHL:ZAHL)[(A.zahl||A.band.length)-1]++;EIGENE[m.eigen?1:0]++}if(m.eigen)EIG=EIG.filter(function(x){return x!==m.eigen}).concat(m.eigen).slice(-40);if(m.eigen)EINSCHUB=EINSCHUB.concat(l.paare).slice(-40);if(l.stil)STILE=STILE.concat({stil:l.stil,melodie:l.melodie,paare:l.paare}).slice(-24)}
function schlaeft(k){return figur(k).lage().haltung==='schlafen'}
function stelleHin(k,n,art){if(!istSchon(k,n))figur(k).haltung(n,k==='T'&&n==='meckern'?4800:null,art)}
function istSchon(k,n){var h=figur(k).lage().haltung;return h===n||n==='schlafen'&&h==='schlafen'}
// Haltung aller drei zur laufenden Zeile (z = -1 im Vorspiel)
function aufstellen(z){var A=Z.auf,l=Z.lied,W=z<0?[]:werJetzt(z),n=l.zeilen.length;if(GA)GA.stelle(A,W.indexOf('X')>=0,z,Z.m);ALLE.forEach(function(k){
  if(A.band.indexOf(k)<0){var ab=A.zu[k];if(typeof ab==='number'&&z>=ab)stelleHin(k,'schlafen');else if(ab==='meckern'&&z===1)stelleHin(k,'meckern');else if(z<0)stelleHin(k,k==='T'?'stehen':'sitzen');return}
  if(k==='T'){stelleHin('T','singen');return}
  if(k==='D'&&A.aus[z]){stelleHin('D','schlafen','umgesunken');return}      // er sinkt über die Harfe, darum klingt sie weiter
  if(k==='D'&&(A.traum||A.medicus&&z<7)&&W.indexOf('D')<0&&!(z+1<n&&werJetzt(z+1).indexOf('D')>=0)){stelleHin('D','schlafen','angelehnt');return}
  if(k==='D'&&l.nickt&&z>=l.nickt[0]&&z<=l.nickt[1]&&W.indexOf('D')<0){stelleHin('D','schlafen','angelehnt');return}      // BD21: der Dudelsack jault dazu aus
  if(k==='D'&&z>0&&A.aus[z-1]&&W.indexOf('D')<0){stelleHin('D','wecken');return}
  if(W.indexOf(k)>=0)stelleHin(k,'singen');else if(!(k==='D'&&figur('D').lage().haltung==='wecken'))stelleHin(k,A.spielt.indexOf(k)>=0?'spielen':'sitzen')})}
function werJetzt(i){var W=Z.ton&&Z.nurT?['T']:Z.lied.zeilen[i].wer||['T'],A=Z.auf;return A&&A.gast?GA.wer(W,A,i):W}
// Instrumente vom Tuch nehmen (A) und zurücklegen (null). Seit BD20 wechseln damit auch die Bilder in der Hand
// BD9: Lied ganz ohne Instrumente (spieler: {}): die Hände ruhen, auch das Anschlagen von selbst
function leer(l){var s=l&&l.spieler;return!!s&&!OHNE9&&!Object.keys(s).length}
function haendeRuhen(an){B.ruhig(an);if(REP){figur('G').ruhig(an);figur('D').ruhig(an)}}
function werkzeugVon(A){var w={},k;if(A&&A.werkzeug)for(k in A.werkzeug)if(A.spielt.indexOf(k)>=0)w[k]=A.werkzeug[k];return w}
function werkzeug(A){var T=root.L4BARDETRIO,w=werkzeugVon(A),t={},k;if(!T||!REP)return;for(k in w)t[w[k]]=true;k=Object.keys(t).sort().join();if(k===WZ)return;WZ=k;if(T.spielt)k?T.spielt(w):T.spielt();else T.ersatz(t)}
var WZ='';
// Der Medicus kommt, während sie stimmen
function doktor(sofort){if(root.L4DOKTANZ)DOK=root.L4DOKTANZ;if(DOK){DOK.komm(sofort);return}skript('../ludus/doktor-tanz.js','L4DOKTANZ').then(function(d){DOK=d||null;if(DOK&&Z.auf&&Z.auf.medicus&&(Z.ph==='stimmen'||Z.ph==='singen'))DOK.komm(sofort)},function(){})}
// Lied mit eigener Szene: laden, je Bild führen, danach aufräumen
var SZENEN={noblebird:['../ludus/barde-vogel.js','L4BARDEVOGEL',/[?&]bdvogel=0(?![0-9])/],bowlblues:['../ludus/barde-bowlblues.js','L4BARDEBLUES',/[?&]bdblues=0(?![0-9])/],poleswing:['../ludus/barde-poleswing.js','L4BARDEPOLESWING',/[?&]poleswing=0(?![0-9])/],sausagetango:['../ludus/barde-sausagetango.js','L4BARDETANGO',/[?&]bdtango=0(?![0-9])/],coldballad:['../ludus/barde-coldballad.js','L4BARDECOLD',/[?&]bdcold=0(?![0-9])/],streetbattle:['../ludus/barde-battle.js','L4BARDEBATTLE',/[?&]bdbattle=0(?![0-9])/],turnipprophet:['../ludus/barde-prophet.js','L4BARDEPROPHET',/[?&]bd27=0(?![0-9])/],brotherwolf:['../ludus/barde-wolf.js','L4BARDEWOLF',/[?&]bdwolf=0(?![0-9])/],hailthehound:['../ludus/barde-hound.js','L4BARDEHOUND',/[?&]bdhound=0(?![0-9])/]},SZ=null;
function szene(l,A){var s=SZENEN[l.id];SZ=null;if(!s||!A||l.zeilen.length!==SZENENZEILEN[l.id]||A.band.indexOf('T')<0||!B.szene||s[2].test(root.location.search||''))return;skript(s[0],s[1]).then(function(m){if(m&&Z.lied===l)return m.laden().then(function(ok){if(ok&&Z.lied===l&&(Z.ph==='stimmen'||Z.ph==='singen')){SZ=m;if(m.wer)m.wer(l.passant);if(m.vorher)m.vorher(Z.ab>0||Z.ph==='singen')}})},function(){})}
function szeneFuehren(t,l){var P=Z.P;if(!Z.ton&&!P.z0)P.z0=P.z.map(function(z){return z.ab/1000});SZ.fuehre(Z.ton?{t:l.t,z0:l.zeile0,bpm:l.bpm,mund:l.mund,stimmen:l.stimmen,tiere:l.tiere,schlaege:l.schlaege,lied:Z.lied,blase:!karteAuf()}:{t:(t-Z.start)/1000,z0:P.z0,bpm:60000/P.s,mund:l.mund,lied:Z.lied,blase:!karteAuf()})}
// Was die Tiere der Szene rufen, solange keine Zeile gesungen wird (nur Szenen mit ruf)
var TIER=null;function tierruf(){var r=karteAuf()?null:SZ.ruf();if(r&&!r[3])r=null;if((r&&r[0])===TIER)return;TIER=r&&r[0];if(r)redet(['T'],r[0],Math.max(500,r[1]*Z.P.s))}
function szeneWeg(ende){TIER=null;if(!SZ)return;if(ende)SZ.ende();else{SZ.weg();SZ=null}}
function abbau(){var A=Z.auf;if(!A||A.weg)return;A.weg=true;haendeRuhen(false);if(A.gast)GA.fertig();if(A.medicus&&DOK)DOK.geh();szeneWeg(Z.ph==='bogen');if(Z.ph!=='bogen')werkzeug(null);stumm();['G','D'].forEach(function(k){if(A.band.indexOf(k)>=0&&!schlaeft(k))stelleHin(k,'sitzen')})}
// Vorher schon wählen und rechnen lassen, damit niemand minutenlang stimmt
function vorbereiten(wunsch){VOR=auftritt(null,wunsch)||null;if(VOR&&VOR.auf.werkzeug&&root.L4BARDEHAENDE)root.L4BARDEHAENDE.lade(werkzeugVon(VOR.auf));if(!VOR||VOR.auf.band.join()==='T'&&!wunsch||!stimme())return null;var v=VOR;return skript('gesang.js','AT3GESANG').then(function(G){if(v===VOR&&G&&G.ein(spiel().ton()))return G.bereite(v.lied,seed())}).catch(function(){})}
// Für den Lieder-Editor (editor.html): genau dieses Lied, dieselbe Regie. o = {ab: Zeile, sofort: ohne langes Stimmen, verschlafen: Dormius darf Einsätze verpassen, zu: {G: -1}} (Nebenrollen wie in nebenrollen). false = noch nicht geladen. Danach schweig(), sonst singt er nach der Pause selbst weiter
function vorfuehren(l,o){o=o||{};laden();if(DA!==2||!REP||!l)return false;var t=jetzt(),V=o.verschlafen?verschlafe(l,zufall):{lied:l,aus:{},n:0},A=nebenrollen(V,saenger(l)),k,m={nr:-(++LEER),id:'editor-'+LEER,tag:heute(),art:'eigen',eigen:l.id||'editor',rang:5,titel:l.titel,sieg:null,sk:0,wir:[],die:[],taten:[],w:{}};
 for(k in o.zu||{})if(A.zu[k]!=null)A.zu[k]=o.zu[k];if(Z.ph==='singen'||Z.ph==='ende'||Z.ph==='stimmen'||Z.ph==='hund')unterbrich(t);STUMM=null;DOCH=heute();STILL='';WUNSCH=null;REST=o.ab>0?{m:m,zeile:o.ab,t:t,lied:V.lied,auf:A}:null;VOR=REST?null:{m:m,lied:V.lied,auf:A,neu:true};stimmen(t);if(o.sofort)Z.runde=t-STIMMEN+550;return true}
function stimmen(t){var m,ab=0,r=REST,l,A=null,F=null,neu=false;REST=null;if(ZK)ZK.still();Z.tausch=false;if(r&&gastFehlt(r.auf))r=null;if(VOR&&gastFehlt(VOR.auf))VOR=null;
 if(REP&&!ALLEIN){
  if(r&&!WUNSCH&&t-r.t<120000&&r.lied){m=r.m;l=r.lied;A=r.auf;ab=r.zeile}
  else if(WUNSCH&&WUNSCH===Z.m&&Z.lied&&Z.auf){m=Z.m;l=Z.lied;A=Z.auf;if(gastFehlt(A)){F=mitGast({m:m,lied:A.ohne.lied,auf:A.ohne.auf},true);l=F.lied;A=F.auf}}
  else{F=WUNSCH?auftritt(WUNSCH):VOR||auftritt(null);if(F){m=F.m;l=F.lied;A=F.auf;neu=true}}
  VOR=null;WUNSCH=null;if(!l){pause(t);return}if(neu)zaehle(m,l,A);if(A)A.weg=false}
 else{m=WUNSCH||waehle(DAT&&DAT.L,MAL_,ZULETZT);if(r&&!WUNSCH&&t-r.t<120000){m=r.m;ab=r.zeile}WUNSCH=null;if(!m)m=ohneAnlass();l=gedicht(m);if(!l){pause(t);return}}
 Z.m=m;Z.lied=l;Z.auf=A;Z.P=plan(l);Z.ab=Math.max(0,ab);Z.ton=false;phase('stimmen',t);Z.runde=t;Z.gestimmt=0;
 if(A)bereitmachen(A);else B.haltung('stimmen',STIMMEN);
 if(A&&A.medicus)doktor(false);szeneWeg();szene(l,A);
 var z=Z.bereit={ok:null};if(!stimme()){z.ok=false;return}
 skript('gesang.js','AT3GESANG').then(function(G){if(z!==Z.bereit)return;if(!G||!G.ein(spiel().ton()))throw new Error('ton');
  if(A&&G.ton){LAUT=-1;lautstellen();G.ton('stimmen-'+A.band[0],.6);A.band.slice(1).forEach(function(k){G.ton('stimmen-'+k,0)});if(A.band.length===2)G.ton('schnarchen',0)}      // Lautstärke 0 = nur vorrechnen
  return G.bereite(l,seed()).then(function(){z.ok=true})}).catch(function(e){z.ok=false;z.grund=e&&(e.grund||e.message)})}
// Wecken mit einem Spruch, die Übrigen legen sich hin
function bereitmachen(A){var W=root.L4BARDETRIO.texte(),spricht=false;stumm();A.wach=!A.band.some(function(k){return k!=='T'&&schlaeft(k)});if(A.gast)GA.begleitet();if(A.wach)werkzeug(A);ALLE.forEach(function(k){var F=figur(k);if(A.band.indexOf(k)<0){stelleHin(k,A.zu[k]===-1?'schlafen':k==='T'?'stehen':'sitzen');return}
  if(k==='T'){F.haltung('stimmen',STIMMEN);return}if(!schlaeft(k)){stelleHin(k,'sitzen');return}F.haltung('wecken');if(!spricht&&!karteAuf()&&W&&W[k]){spricht=true;var L=W[k].wecken;redet([k],L[Math.floor(zufall()*L.length)],2300)}})}
// Der Zweite stimmt erst, wenn er wach ist, und greift erst dann nach dem neuen Instrument (im Schlaf sähe das falsch aus)
function nachstimmen(){var A=Z.auf,k=A&&A.band[A.band.length-1];if(!A||Z.gestimmt)return;Z.gestimmt=1;werkzeug(A);if(A.band.length<2||A.werkzeug)return;figur(k).haltung('spielen',1100);if(stimme()&&root.AT3GESANG&&root.AT3GESANG.ton)root.AT3GESANG.ton('stimmen-'+k,.5)}
function anfangen(t){var G=root.AT3GESANG;Z.zeile=-2;Z.nr=0;LAUT=-1;Z.zu=0;Z.hieb={T:0,G:0,D:0};Z.ruht={T:t,G:t,D:t};Z.ton=!!(Z.bereit&&Z.bereit.ok&&stimme()&&G);if(Z.ton){lautstellen();Z.ton=G.spiele(Z.ab)}Z.bereit=null;
 Z.start=t-(Z.ab?Z.P.z[Z.ab].ab-4*Z.P.s:0);if(Z.auf&&!Z.gestimmt)werkzeug(Z.auf);phase('singen',t);if(Z.auf)haendeRuhen(leer(Z.lied));Z.nurT=!!(Z.ton&&G.zustand().nurTullius);if(Z.auf)aufstellen(-1);else B.haltung('singen',0);M.lieder++;schleife()}
function lautstellen(){var v=lautJetzt();if(Math.abs(v-LAUT)>.02){LAUT=v;root.AT3GESANG.laut(v)}}
function stand(t){return Z.ton?root.AT3GESANG.lage():stelle(Z.P,t-Z.start)}
function zeige(t,l){var z=Z.lied.zeilen[l.zeile];if(!z||karteAuf())return;var ms=Z.ton?z.takte*2800:Math.max(400,(NACH[Z.lied.id]?Z.P.z[l.zeile].ab+8*Z.P.s:Z.P.z[l.zeile].bis)-(t-Z.start));redet(Z.auf?werJetzt(l.zeile):['T'],z.text,ms+250,'singen');Z.offen=true}
function fuehre(t,halt){var l=stand(t);if(!l||l.ende){if(!halt){if(Z.zeile>=Z.lied.zeilen.length-1)fertig(t);else{unterbrich(t);NAECHST=t+WIEDER}}return false}
 if(Z.ab&&!Z.ton&&l.zeile<Z.ab)l.zeile=l.silbe=-1,l.mund=0;      // Wiedereinstieg: ein Takt Vorspiel statt der Zeile davor
 if(l.zeile!==Z.zeile){Z.zeile=l.zeile;if(Z.auf&&!halt)aufstellen(l.zeile);if(l.zeile>=0&&!halt){zeige(t,l);if(Z.auf)schnarcht(l.zeile)}}
 if(Z.auf)bewege(t,l);else{B.mund(l.mund);if(l.schlagNr!==Z.nr){Z.nr=l.schlagNr;if(l.schlagNr)B.schlag(Math.max(.35,l.schlag))}}
 if(Z.ton){lautstellen();if(!stimme()){root.AT3GESANG.aus();Z.ton=false;Z.start=t-(Z.zeile<0?0:Z.P.z[Z.zeile].ab);Z.nr=0}}return true}
function fertig(t){var id=Z.m.id,A=Z.auf;MAL_[id]=(MAL_[id]||0)+1;if(!Z.m.eigen)ZULETZT=Z.m.nr;B.mund(0);phase('bogen',t);
 if(A){abbau();var da=A.band.indexOf('T')>=0;if(da)B.haltung('verbeugen');if(A.verpasst)figur('D').haltung('wecken');if(GA&&GA.danach(Z.m,A))return;if(A.verpasst){sag('verschlafen',2600,'D');return}if(!da)return}else B.haltung('verbeugen');
 sag(Math.random()<.5&&niemand()?'leererPlatz':'danach',2600)}
// Mund und Hand je Musiker (schweigt ein Instrument länger, ruhen die Hände): mit Ton aus AT3GESANG, sonst nach dem Zeitplan (Tullius und die Harfe auf jeden Schlag, der Kessel auf eins und drei)
function bewege(t,l){var A=Z.auf,W=l.zeile<0?[]:werJetzt(l.zeile),i,k,v,s,h,neu=l.schlagNr!==Z.nr;Z.nr=l.schlagNr;if(SZ){szeneFuehren(t,l);if(SZ.ruf)tierruf()}
 if(A.medicus&&DOK)DOK.fuehre(Z.ton?(l.t-.06)*Z.lied.bpm/60:(t-Z.start)/Z.P.s-4,Z.lied.tanz,Z.ton&&l.stimmen?l.stimmen.M||0:W.indexOf('M')<0?0:l.mund,Z.ton&&l.schlaege?l.schlaege.M||0:null);
 for(i=0;i<3;i++){k=ALLE[i];v=k==='T'&&A.gast?0:Z.ton&&l.stimmen?l.stimmen[k]:W.indexOf(k)<0?0:l.mund;if(v>.15&&k!=='T'&&W.indexOf(k)<0&&figur(k).lage().haltung==='spielen')stelleHin(k,'singen');figur(k).mund(v);      // ein Ton darf in die nächste Zeile hineinklingen (satz-…)
  if(A.spielt.indexOf(k)<0||k==='D'&&A.aus[l.zeile])continue;
  if(k==='T'||!Z.ton||!l.schlaege){if(neu&&l.schlagNr&&(k!=='G'||l.schlagNr%2))figur(k).schlag(Math.max(.35,l.schlag))}else{s=l.schlaege[k];h=figur(k).lage().haltung;if(s>Z.hieb[k]+.03){if(h==='sitzen')stelleHin(k,'spielen');figur(k).schlag(Math.max(.35,s));Z.ruht[k]=t}else if(h==='spielen'&&t-Z.ruht[k]>2000)stelleHin(k,'sitzen');Z.hieb[k]=s}}
 if(A.gast)GA.fuehre(Z.ton?l.gast?l.gast.mund:0:W.indexOf('X')<0?0:l.mund,neu&&l.schlagNr);
 // Zwischenspiel: ist die letzte Silbe verklungen, geht die Blase zu
 if(Z.ton&&l.zeile>=0&&l.silbe>=Z.lied.zeilen[l.zeile].silben.length-1&&l.mund<.05){if(!Z.zu)Z.zu=t;else if(Z.offen&&t-Z.zu>900){Z.offen=false;stumm()}}else Z.zu=0}
function schnarcht(z){var G=root.AT3GESANG;if(Z.ton&&Z.auf.band.length===2&&z%3===1&&G&&G.ton)G.ton('schnarchen',.22)}
// Steht jemand an einem der sechs Zuhörerplätze? (BD7 stellt echte Besucher dorthin)
function niemand(){var F=L4.figuren(),i,j;for(i=0;i<F.length;i++)if(F[i].id!=='bd3-tullius')for(j=0;j<B.zuhoerer.length;j++)if(Math.abs(F[i].x-B.zuhoerer[j].x)<26&&Math.abs(F[i].fy-B.zuhoerer[j].y)<22)return false;return true}
// Neuer Kampf: bis zum Taktende weiter, dann ausrufen
function abbrechen(t){M.abbruch++;Z.bis=t+(Z.ton?root.AT3GESANG.stopp()*1000:restTakt(Z.P,t-Z.start));phase('ende',t);schleife()}
// Fenster auf, Feld weg: rasch ausblenden und die Stelle merken
function unterbrich(t){if(Z.ph==='singen'){var l=stand(t);REST={m:Z.m,zeile:Math.max(Z.ab,l&&!l.ende?l.zeile:Z.zeile,0),t:t,lied:Z.lied,auf:Z.auf};if(Z.ton){var G=root.AT3GESANG;G.laut(0);LAUT=-1;setTimeout(function(){if(Z.ph!=='singen')G.stopp(true)},D.hidden?0:450)}}
 else if(Z.ph==='stimmen'){Z.bereit=null;if(Z.ab)REST={m:Z.m,zeile:Z.ab,t:t,lied:Z.lied,auf:Z.auf}}else if(Z.ph==='hund'){if(HL)HL.stopp();phase('pause',t);return}VOR=null;abbau();szeneWeg();B.mund(0);B.blase('');B.haltung('stehen',0);phase('pause',t)}

function schritt(t){var g=hindernis();M.grund=g;
 if(schweigt()&&!WUNSCH&&!g)g='schweigt';else if(STUMM!=null&&STUMM!==heute())STUMM=null;
 if(!D.hidden&&g!=='kampf'){if(STILL&&!g&&STILL!=='schweigt')HOLT=0;holen(t)}
 if(g){if(ZK&&ZK.laeuft())ZK.still();if(Z.ph!=='pause')unterbrich(t);if(REST&&g!=='schweigt')REST.t=Math.max(REST.t,t-60000);if(g==='schweigt')REST=null;STILL=g;return}
 if(STILL){STILL='';NAECHST=NAECHST==null?t+ERST:REST?t+WIEDER:Math.max(NAECHST,t+WIEDER)}
 laden();if(DA!==2)return;if(NAECHST==null)NAECHST=t+ERST;
 var a=t-Z.t,nacht=B.lage().nacht,fertigGedichtet=vorrat();
 if(Z.ph==='pause'){if(REP&&!VOR&&!REST&&!WUNSCH&&!nacht&&fertigGedichtet&&DAT&&NAECHST-t<30000&&NAECHST-t>2000)vorbereiten();
  if(t>=NAECHST&&(!nacht||WUNSCH)&&fertigGedichtet&&!(FRAGT&&t-FRAGT<3000)){if(ZK)ZK.still();if(!hundDran(t))stimmen(t)}else if(ZK&&ZK.laeuft()&&ZK.zwischen(t,NAECHST-t,nacht));else if(GA&&GA.zwischen(t,NAECHST-t,nacht)){if(ZK)ZK.warte(t)}else if(ZK&&ZK.zwischen(t,NAECHST-t,nacht));else if(MECKER&&t>=MECKER&&!nacht&&NAECHST-t>15000){MECKER=0;phase('meckern',t);B.haltung('meckern');sag('meckern',3800)}}
 else if(Z.ph==='stimmen'){if(a>=2450)nachstimmen();if(t-Z.runde>=STIMMEN){if(Z.bereit.ok===null&&a<(Z.auf&&Z.auf.band.join()!=='T'?WARTE*3:WARTE)){Z.runde=t;if(!Z.auf||Z.auf.band.indexOf('T')>=0)B.haltung('stimmen',STIMMEN);else figur(Z.auf.band[0]).haltung('spielen',1100)}else anfangen(t)}}
 else if(Z.ph==='ruf'){if(a>=2400)stimmen(t)}
 else if(Z.ph==='bogen'){if(a>=2700){if(Z.auf)werkzeug(null);if(Z.auf&&!WUNSCH&&!Z.auf.werkzeug&&Z.auf.band.indexOf('D')>=0&&zufall()<.7)figur('D').haltung('schlafen');MECKER=Math.random()<.6?t+zf(20000,45000):0;pause(t,WUNSCH?0:NAECHST>t&&NAECHST<t+FRISCH*2?NAECHST-t:null)}}
 else if(Z.ph==='hund'){if(!stimme()||a>60000&&!(HL&&HL.lage().laeuft)){if(HL)HL.stopp();pause(t,WIEDER)}}
 else if(Z.ph==='meckern'){if(a>=5300)phase('pause',t)}}
function nachruf(t){if(Z.tausch){Z.tausch=false;B.mund(0);abbau();B.haltung('stehen',0);pause(t,WIEDER);return}var k=letzterKampf(DAT&&DAT.L),tot=k&&(k.wir||[]).concat(k.die||[]).some(function(p){return p[2]});B.mund(0);abbau();phase('ruf',t);B.haltung('stehen',0);sag(tot?'frischTot':'frisch',2300)}

// Bildschleife, nur während er singt
var RAF=0;function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(bild)}
function bild(){RAF=0;takt(jetzt());if(Z.ph==='singen'||Z.ph==='ende'||Z.ph==='hund')schleife()}
function takt(t){var a=root.performance.now();if(Z.ph==='singen')fuehre(t,false);else if(Z.ph==='hund'){if(HL&&HL.lage().laeuft&&!HL.schritt(lautJetzt()))pause(t)}else if(Z.ph==='ende'&&(!fuehre(t,true)||t>=Z.bis))nachruf(t);a=root.performance.now()-a;M.n++;M.ms+=(a-M.ms)/Math.min(M.n,200);if(a>M.max)M.max=a}
var UHR=setInterval(function(){if(ZEIT==null)schritt(jetzt())},500);

function antippen(){if(Z.ph==='singen'){var t=jetzt(),l=stand(t);if(l&&l.zeile>=0&&!l.ende)zeige(t,l);return true}if(Z.ph==='stimmen'||Z.ph==='ende'||Z.ph==='ruf'||Z.ph==='hund')return true;return alt()}
var alt=B.tippen;B.tippen=antippen;
// Solange gesungen wird, zeigen auch die anderen beiden die laufende Zeile statt dazwischenzureden (BD14 ersetzt das durch ihre Karten)
if(!ALLEIN&&root.L4BARDETRIO)['G','D'].forEach(function(k){var F=figur(k),vorher=F.tippen;F.tippen=function(){return Z.ph==='pause'||Z.ph==='meckern'||Z.ph==='bogen'?vorher.apply(F,arguments):antippen()}});
function hilfen(){return{redet:redet,stumm:stumm,figur:figur,schlaeft:schlaeft,laut:lautJetzt,stimme:stimme,schweigt:schweigt,sieht:sieht,karteAuf:karteAuf,trio:function(){return!!REP},jetzt:jetzt}}      // für boss-auftritt.js und gezaenk.js
root.AT3AUFTRITT={
 lage:function(){if(Z.ph!=='singen'&&Z.ph!=='ende')return null;var l=stand(jetzt());if(!l||l.ende)return null;var v=Z.ab&&l.zeile<Z.ab;var R={lied:Z.lied,zeile:v?-1:l.zeile,silbe:v?-1:l.silbe,singt:true,ton:Z.ton,nr:Z.m.nr};if(Z.auf){R.wer=R.zeile<0?[]:werJetzt(R.zeile).slice();if(Z.auf.gast){R.gast=Z.auf.gast;R.wer=R.wer.map(function(k){return k==='X'?GA.name():k})}}return R},
 karte:function(an){KARTE=!!an;if(an)stumm();return KARTE},
 singe:function(nr){var m=nr==null?Z.m:nr.eigen?null:vonNr(nr),x;if(nr&&nr.eigen&&REP&&!ALLEIN&&(x=REP.lied(nr.eigen,liedSaat())))m=eigeneMeldung(nr.eigen,x);if(!m)return false;if(ZK)ZK.still();STUMM=null;DOCH=heute();REST=null;VOR=null;var t=jetzt();if(Z.ph==='singen'||Z.ph==='stimmen'||Z.ph==='hund')unterbrich(t);REST=null;WUNSCH=m;NAECHST=t;if(Z.ph!=='bogen')phase('pause',t);return true},
 vorfuehren:vorfuehren,
 // BG9. gast(o) → Hilfen für boss-auftritt.js. gastEnde(): Der Gast soll weg; true, solange sein Lied noch bis zum Taktende läuft. gastNeu(): ein neuer steht da, das nächste Lied kommt gleich
 gast:function(o){GA=o||null;VOR=null;return hilfen()},
 zank:function(o){ZK=o||null;return Object.assign(hilfen(),{lage:lageJetzt,topf:function(){return DAT?DAT.topf:null},gast:function(){return!!(GA&&GA.da())}})},eigene:eigene,eigenesLied:function(id){return REP?REP.lied(id,liedSaat()):null},
 gastEnde:function(){var A=Z.auf,t=jetzt();if(VOR&&VOR.auf.gast)VOR=null;if(!A||!A.gast)return false;if(Z.ph==='singen'){Z.tausch=true;abbrechen(t);return true}if(Z.ph==='ende')return true;if(Z.ph==='stimmen'){unterbrich(t);REST=null;NAECHST=t+WIEDER}return false},
 gastNeu:function(){var t=jetzt();VOR=null;EILIG=5;if(ZK)ZK.still();if(NAECHST!=null&&(Z.ph==='pause'||Z.ph==='meckern'))NAECHST=t+GASTRUHE},      // so lange braucht sein erster Satz
 schweig:function(){if(ZK)ZK.still();STUMM=heute();DOCH=null;if(Z.ph!=='pause')unterbrich(jetzt());REST=null;VOR=null;return true},
 lieder:function(){return(DAT&&DAT.L||[]).slice().sort(function(a,b){return b.nr-a.nr}).map(function(m){return{nr:m.nr,tag:m.tag,art:m.art,lied:GEDICHT[m.id]||null,mal:MAL_[m.id]||0,wer:BAND[m.id]||null}})},
 zustand:function(){return{phase:Z.ph,grund:M.grund,ton:Z.ton,naechst:NAECHST==null?null:NAECHST-jetzt(),meldung:Z.m,titel:Z.lied&&Z.lied.titel,mess:M,bd1:!!DAT,geladen:DA===2,rest:REST&&REST.zeile,auf:Z.auf,trio:!!REP,zahl:ZAHL.slice(),eigene:EIGENE.slice(),ezahl:EZAHL.slice()}},
 _zeit:function(t){ZEIT=t;if(t!=null){takt(t);schritt(t)}return ZEIT},_daten:nimm,_bald:function(){NAECHST=jetzt()},_vergiss:function(){REST=null;VOR=null},_vor:function(P){var p=vorbereiten(P);return Promise.resolve(p).then(function(){return VOR&&{lied:VOR.lied,auf:VOR.auf}})},      // P = {m} oder {eigen:true, id}, dazu n: nächster Auftritt für Tests und Video
 _hund:function(){var t=jetzt();if(Z.ph!=='pause')unterbrich(t);REST=null;return hundDran(t,true)},      // sofort, für Tests und Video
 _rein:REIN,_ende:function(){clearInterval(UHR)}};
})(typeof self!=='undefined'?self:this);
