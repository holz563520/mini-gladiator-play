// WAS DIE DATEI TUT: Reisen von Arena Theory 3.0 (Schritt N13a): Ereignis-Warteschlange für Reisende und Karawanen zwischen allen Orten. Jede Reise ist ein
// kleiner Datensatz (Route, Abfahrt, Ankunft, Art, Wer), es gibt keine Bewegung je Tick: Wo eine Reise gerade ist, folgt aus Abfahrt, Route und Tempo (lage).
// Gerechnet wird nur bei Ereignissen (Abfahrt, Ankunft), die nach Zeit in einem Binärhaufen liegen. Routen durch das Ortsnetz (W1b) rechnen die Helferkerne.
// Ablauf: Reise anlegen → Routenwunsch (gleiche Route schon im Speicher: sofort) → Auftrag „reise“ (bis JE_AUFTRAG Routen) → Übernahme nach FRIST Ticks in
// Reihenfolge der Auftragsnummer → Abfahrt-Ereignis → Ankunft-Ereignis. So ist das Ergebnis gleich bei 0/1/2/4/6 Helfern und nach Speichern und Laden.
// Datensatz je Reise 24 Byte (sechs Int32-Felder: Route, Abfahrt, Ankunft, Art/Stand, Wer, Kennung), Routen geteilt (gleiche Strecke = ein Eintrag mit Zähler),
// Knoten als Uint16 in einem Vorrat mit Blockgrößen. Die Warteschlange hält je Reise genau einen Eintrag (Zeit, Platz), Reihenfolge fest nach (Zeit, Platz).
// Probelast (Befehl reiseProbe): Messreisen zwischen zufälligen Nachbarorten, die nach der Ankunft und einer Rast weiterziehen. Kein Spielinhalt; wer warum
// reist, steht seit N13b in reisegruende.js (Befehl reiseGruende), Soldaten mit N13c, Figuren und Weltkarte mit N13d. Ohne den Befehl bleibt z.rei leer und der Fingerabdruck wie bisher.
// Kerne: Vergeben, Übernehmen und Ereignisse im Weltkern, Routen in den Helferkernen (ohne Helfer im Weltkern), nichts auf dem Hauptkern (Regel 13).
// Kosten hängen nur von der Zahl der Reisen und ihrer Ereignisse ab, nie von der Weltgröße (Regel 14). Nur ganze Zahlen.
// Wiederverwendet: Netz aus wegsuche.js (netzBauen, gleiche Kantenregeln: Karren nie auf Pfaden, Pfad × 1,05), Binärhaufen und Stempel aus wegsuche.js/2.0,
// Auftrags- und Spielstandmuster aus wegstrom.js. Notausschalter: ?n13a=0 (Weltkern nimmt reiseProbe nicht an).
(function(root){
'use strict';
function RG(){return root.AT3REISEGRUND||(typeof module!=='undefined'&&module.exports?require('./reisegruende.js'):null)}   // N13b: wer reist warum
function SO(){return root.AT3SOLDATEN||(typeof module!=='undefined'&&module.exports?require('./soldaten.js'):null)}   // N13c: Soldaten
function SRm(){return root.AT3STRASSENRANG||(typeof module!=='undefined'&&module.exports?require('./strassenrang.js'):null)}   // N15d3: Straßenrang nach Verkehr (Zustand g.sr, nur mit Befehl strassenRang)
function VK(){return root.AT3VERKEHR||(typeof module!=='undefined'&&module.exports?require('./verkehr.js'):null)}   // N13d1: Raster für den Verkehr im Sichtbereich (nur wenn verkehr.js geladen und g.vk gebaut)
function EKF(){return root.AT3EINKAUF||(typeof module!=='undefined'&&module.exports?require('./einkauf.js'):null)}   // N12b2b: Einkaufskarawane des Parks (letzte Meile)
var SL_L=false;function SL(){if(root.AT3STRASSENLINIE)return root.AT3STRASSENLINIE;if(typeof module!=='undefined'&&module.exports){try{return require('./strassenlinie.js')}catch(x){return null}}   // LW1a: Straßenlauf als Linie (nur Darstellung)
 if(!SL_L&&typeof root.importScripts==='function'){SL_L=true;try{root.importScripts('strassenlinie.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3STRASSENLINIE||null}
function MRM(){return root.AT3MARKTREISE||(typeof module!=='undefined'&&module.exports?require('./marktreise.js'):null)}   // MV1: Reisende zum Markt am Ludus
// MV1: Reise zum Markt am Ludus (Grund 7, reisegruende.js)? 0 nein, 1 Hinreise (nach dem letzten Ort noch die letzte Meile bis vor das Tor), 2 Rückreise (zuerst die Meile vom Tor zum Ort)
// MV2: Fuhren (fuhren.js) tragen EK_BIT und in wer 1 (hin: zuerst die Meile vom Tor, wie 2) oder 2 (heim: am Ende die Meile bis vor das Tor, wie 1); Einkaufskarawanen haben dort 0
function markt(g,i){var w=g.wer[i];if((g.info[i]&EK_BIT)&&w>0)return w===1?2:1;return(g.info[i]&32)&&((w>>>15)&7)===7?(w&(1<<18)?2:1):0}
var EK_BIT=128;   // N12b2b: Merkmal der Einkaufskarawane in info (einkauf.js); ihre Reise endet nicht am letzten Ort, sondern am Park (letzte Meile, nicht im Ortsnetz)
function SU(){return root.AT3WEG||(typeof module!=='undefined'&&module.exports?require('./wegsuche.js'):null)}
var STAND=1, WX=614400;
// Vorschläge (Regel 11, Thomas entscheidet): Tempo in Feldern je 10 Ticks; 1 Spieltag = 12.000 Ticks. Zu Fuß 20 = 24.000 Felder am Tag.
var TEMPO=[20,15,40,30];                 // 0 zu Fuß, 1 Karren, 2 Reiter, 3 Karawane mit Tieren
var SEE=2;                               // Seewege: Schiff fährt SEE-mal so schnell wie das Tempo an Land
var LEN=35;                              // Felder je Kosteneinheit des Netzes (W1b: Wegkosten mit Gelände; gemessen: Luftlinie / Kosten im Mittel ≈ 35, Berge zählen mehr)
var MAX_REISEN=262144, MAX_KNOTEN=255;
var FRIST=20, JE_TICK=2, JE_AUFTRAG=256; // 1 s bis zur Übernahme, höchstens 2 Aufträge je Tick mit je 256 Routen (gemessen ≈ 0,2 ms je Auftrag)
var MAX_LAUF=64, SAMMELN=10;           // höchstens 64 offene Routenaufträge; einzelne Wünsche werden 10 Ticks gesammelt
var P_RAST=[600,6000], P_HOPS=6;         // Probelast: Rast 1–11 Spielminuten (Vorschlag), Ziel bis zu 6 Nachbarschritte weit
// Stand je Reise (Bits 2–3 von info): 0 frei, 1 wartet auf Route, 2 wartet auf Abfahrt, 3 unterwegs. Bits 0–1 Art, Bit 4 Probe.
var FREI=0, ROUTE=1, WARTET=2, UNTERWEGS=3;

function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
var ARTEN={reiseProbe:function(w){return !!w&&typeof w==='object'&&G(w.n,0,MAX_REISEN)},reiseGruende:function(w){return !!w&&typeof w==='object'&&(w.an===0||w.an===1)},soldaten:function(w){return !!w&&typeof w==='object'&&(w.an===0||w.an===1)},strassenRang:function(w){return !!w&&typeof w==='object'&&(w.an===0||w.an===1)}};   // N13b, N13c
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}

// ── Netz: Orte und Verbindungen (Format von wegsuche.js netzBauen), je Rechner einmal je Welt ──
var NETZ=null;
function netzKey(w){return(mix(w.seed>>>0)^Math.imul((w.gen|0)+1,0x9e3779b1)^Math.imul((w.dichte|0)+3,0x85ebca6b))>>>0}
function netzSetzen(n,key){var nO=n.nO,nK=n.nK,K=n.kanten,ab=new Int32Array(nO+1),zu=new Int32Array(nK*2),ka=new Int32Array(nK*2),i;
 for(i=0;i<nK;i++){ab[K[i*4]+1]++;ab[K[i*4+1]+1]++}for(i=0;i<nO;i++)ab[i+1]+=ab[i];var p=ab.slice(0,nO);
 for(i=0;i<nK;i++){var a=K[i*4],b=K[i*4+1];zu[p[a]]=b;ka[p[a]++]=i;zu[p[b]]=a;ka[p[b]++]=i}
 NETZ={key:key,nO:nO,pkt:n.pkt,kanten:K,ab:ab,zu:zu,ka:ka,roh:n,hw:n.hw||null,g:new Int32Array(nO),vor:new Int32Array(nO),st:new Int32Array(nO),fe:new Int32Array(nO),stamp:0}}
function netzHat(key){return !!NETZ&&NETZ.key===key}
function netzWeltkern(z){var w=z.wg;if(!w||!w.ans||!w.ans.kopf)return false;var k=netzKey(w);if(netzHat(k))return true;
 netzSetzen(SU().netzBauen(w.seed,w.ans,w.gen),k);return true}
function netzRoh(){return NETZ?{key:NETZ.key,roh:NETZ.roh}:null}
// Kosten einer Verbindung in Feldern (Pfad × 1,05 wie wegsuche.js), Seeweg = 8; Karren (p 1, 3) nie auf Pfaden, Karawanen (p 3) seit LW3a doch auf Pfaden mit Rang Highway/Imperial Road (hw)
function kosten(e,p){var K=NETZ.kanten,art=K[e*4+3],l=K[e*4+2]*LEN;if((p===1||p===3)&&!(art&8)&&(art&3)===1&&!(p===3&&NETZ.hw&&NETZ.hw[e]))return -1;return(art&3)===1&&!(art&8)?((l*105/100)|0):l}
function kante(a,b,p){var n=NETZ,best=-1,bk=2147483647;for(var j=n.ab[a];j<n.ab[a+1];j++)if(n.zu[j]===b){var k=kosten(n.ka[j],p);if(k>=0&&k<bk){bk=k;best=n.ka[j]}}return best}
// Fahrzeit einer Verbindung in Ticks bei Tempo p (ganze Zahlen, aufgerundet, mindestens 1)
function zeit(e,p){var l=NETZ.kanten[e*4+2]*LEN,t=TEMPO[p]*((NETZ.kanten[e*4+3]&8)?SEE:1);return Math.max(1,((l*10+t-1)/t)|0)}

// ── Haufen für die Routensuche (wie wegsuche.js) ──
var hN=new Int32Array(1024),hF=new Int32Array(1024),hLen=0;
function hPush(u,f){if(hLen>=hN.length){var a=new Int32Array(hN.length*2),b=new Int32Array(hN.length*2);a.set(hN);b.set(hF);hN=a;hF=b}
 var i=hLen++;while(i>0){var q=(i-1)>>1;if(hF[q]<=f)break;hN[i]=hN[q];hF[i]=hF[q];i=q}hN[i]=u;hF[i]=f}
function hPop(){var u=hN[0],lu=hN[--hLen],lf=hF[hLen],i=0;for(;;){var c=2*i+1;if(c>=hLen)break;if(c+1<hLen&&hF[c+1]<hF[c])c++;if(hF[c]>=lf)break;hN[i]=hN[c];hF[i]=hF[c];i=c}
 if(hLen>0){hN[i]=lu;hF[i]=lf}return u}
// Kürzeste Route A → Z im Ortsnetz (Dijkstra mit Stempeln, bricht am Ziel ab). Gibt Ortliste oder null.
function route(A,Z,p){var n=NETZ;if(A===Z)return[A];var s=++n.stamp,g=n.g,vor=n.vor,st=n.st,fe=n.fe;hLen=0;st[A]=s;g[A]=0;vor[A]=-1;hPush(A,0);
 while(hLen){var u=hPop();if(fe[u]===s)continue;fe[u]=s;if(u===Z)break;
  for(var j=n.ab[u];j<n.ab[u+1];j++){var v=n.zu[j];if(fe[v]===s)continue;var k=kosten(n.ka[j],p);if(k<0)continue;var c=g[u]+k+1;
   if(st[v]!==s||c<g[v]){st[v]=s;g[v]=c;vor[v]=u;hPush(v,c)}}}
 if(fe[Z]!==s)return null;var L=[];for(var w=Z;w!==-1;w=vor[w])L.push(w);L.reverse();return L.length>MAX_KNOTEN?null:L}
// N15b: Fahrzeit von → nach bei Tempo p in Ticks wie eine echte Reise (gleiche Route und Zeiten wie routeNeu). Ohne Route für Karren/Karawane zu Fuß
// (wie reisegruende.ohneRoute). Rückgabe {p, t, n} oder null (keine Verbindung). Für den Marktkern (Händler, N15b); setzt ein Netz voraus (netzSetzen).
function dauer(von,nach,p){if(!NETZ||von>=NETZ.nO||nach>=NETZ.nO)return null;var L=route(von,nach,p);if(!L&&p!==0){p=0;L=route(von,nach,0)}if(!L)return null;
 var d=0;for(var i=1;i<L.length;i++){var e=kante(L[i-1],L[i],p);d+=e>=0?zeit(e,p):1}return{p:p,t:d,n:L.length}}
// Helferauftrag „reise“: a.paare = [von, nach, p]*; Antwort Int32Array [n, Knoten …]* (n = 0: keine Route)
function rechnen(a){if(a.netz){netzSetzen(a.netz.roh,a.netz.key);a.netz=null}
 var P=a.paare,m=P.length/3,out=[],i,j;if(!netzHat(a.key)){for(i=0;i<m;i++)out.push(0);return Int32Array.from(out)}
 for(i=0;i<m;i++){var L=P[i*3]<NETZ.nO&&P[i*3+1]<NETZ.nO?route(P[i*3],P[i*3+1],P[i*3+2]):null;if(!L){out.push(0);continue}out.push(L.length);for(j=0;j<L.length;j++)out.push(L[j])}
 return Int32Array.from(out)}

// ── Zustand ──
function neu(){var g={cap:0,hoch:0,frei:[],nr:0,n:0,probe:0,ep:0,
 ro:null,ab:null,an:null,info:null,wer:null,kenn:null,      // je Reise: Route (bzw. Startort, solange sie auf die Route wartet), Abfahrt (bzw. Wunsch), Ankunft (bzw. Zielort), Art/Stand, Wer, Kennung
 hT:new Int32Array(1024),hI:new Int32Array(1024),hN:0,     // Warteschlange: Zeit, Platz
 rKey:[],rOff:[],rN:[],rRef:[],rDauer:[],rFrei:[],rMap:new Map(),   // Routen: Schlüssel, Lage im Vorrat, Knotenzahl, Zähler, Länge in Feldern
 pool:new Uint16Array(4096),poolHoch:0,poolFrei:[],
 anf:[],                                                   // Plätze, die auf einen Routenauftrag warten (noch nicht vergeben)
 zahl:{ab:0,an:0,routen:0,treffer:0,auftraege:0,ohne:0}};
 wachsen(g,1024);return g}
function wachsen(g,n){if(n<=g.cap)return;var c=Math.max(1024,g.cap);while(c<n)c*=2;if(c>MAX_REISEN)c=MAX_REISEN;
 ['ro','ab','an','info','wer','kenn'].forEach(function(f){var a=new Int32Array(c);if(g[f])a.set(g[f]);g[f]=a});g.cap=c}
function platz(g){if(g.frei.length)return g.frei.pop();if(g.hoch>=MAX_REISEN)return -1;wachsen(g,g.hoch+1);return g.hoch++}
function stand_(g,i){return(g.info[i]>>2)&3}
function setzeStand(g,i,s){g.info[i]=(g.info[i]&~12)|(s<<2)}
function art(g,i){return g.info[i]&3}

// ── Warteschlange: Binärhaufen nach (Zeit, Platz). Ein Eintrag gilt nur, wenn die Reise ihn noch erwartet (spätere Umleitungen verwerfen still). ──
function vor_(g,a,b){return g.hT[a]<g.hT[b]||(g.hT[a]===g.hT[b]&&g.hI[a]<g.hI[b])}
function qPush(g,t,i){if(g.hN>=g.hT.length){var a=new Int32Array(g.hT.length*2),b=new Int32Array(g.hT.length*2);a.set(g.hT);b.set(g.hI);g.hT=a;g.hI=b}
 var k=g.hN++,T=g.hT,I=g.hI;while(k>0){var q=(k-1)>>1;if(T[q]<t||(T[q]===t&&I[q]<i))break;T[k]=T[q];I[k]=I[q];k=q}T[k]=t;I[k]=i}
function qPop(g){var T=g.hT,I=g.hI,n=--g.hN,lt=T[n],li=I[n],k=0;for(;;){var c=2*k+1;if(c>=n)break;if(c+1<n&&(T[c+1]<T[c]||(T[c+1]===T[c]&&I[c+1]<I[c])))c++;
  if(lt<T[c]||(lt===T[c]&&li<I[c]))break;T[k]=T[c];I[k]=I[c];k=c}if(n>0){T[k]=lt;I[k]=li}}
function faellig(g,i){var s=stand_(g,i);return s===WARTET?g.ab[i]:s===UNTERWEGS?g.an[i]:-1}

// ── Routenvorrat: Blöcke in Zweierpotenzen (mindestens 4 Knoten), freie Blöcke je Größe ──
function klasse(n){var k=2;while((1<<k)<n)k++;return k}
function block(g,n){var k=klasse(n),L=g.poolFrei[k];if(L&&L.length)return L.pop();var s=1<<k;
 if(g.poolHoch+s>g.pool.length){var c=g.pool.length*2;while(c<g.poolHoch+s)c*=2;var a=new Uint16Array(c);a.set(g.pool);g.pool=a}var o=g.poolHoch;g.poolHoch+=s;return o}
function blockFrei(g,o,n){var k=klasse(n);(g.poolFrei[k]||(g.poolFrei[k]=[])).push(o)}
function rkey(von,nach,p){return(von*65536+nach)*4+p}
function routeNeu(g,key,L,p){var r=g.rFrei.length?g.rFrei.pop():g.rKey.length,o=block(g,L.length),d=0,i;
 for(i=0;i<L.length;i++)g.pool[o+i]=L[i];
 for(i=1;i<L.length;i++){var e=kante(L[i-1],L[i],p);d+=e>=0?zeit(e,p):1}
 g.rKey[r]=key;g.rOff[r]=o;g.rN[r]=L.length;g.rRef[r]=0;g.rDauer[r]=d;g.rMap.set(key,r);g.zahl.routen++;if(g.vk&&VK())VK().routeRein(g,r);return r}
function routeLos(g,r){if(--g.rRef[r]>0)return;if(g.vk&&VK())VK().routeRaus(g,r);g.rMap.delete(g.rKey[r]);blockFrei(g,g.rOff[r],g.rN[r]);g.rKey[r]=-1;g.rN[r]=0;g.rFrei.push(r)}

// ── Reisen anlegen, Route geben, Ereignisse ──
// Neue Reise von Ort von nach Ort nach, Art p, frühestens ab Tick ab. Gibt den Platz zurück (-1: voll). Hat die Route schon jemand, sofort; sonst Routenauftrag.
function anlegen(z,von,nach,p,ab,wer,probe,bits){var g=z.rei,i=platz(g);if(i<0)return -1;
 g.kenn[i]=g.nr++;g.wer[i]=wer|0;g.info[i]=(p&3)|(probe?16:0)|(bits&(EK_BIT|32));   // MV1: 32 = Reise mit Grund, schon hier, weil die Meile davon abhängt
 g.n++;if(probe)g.probe++;
 var r=g.rMap.get(rkey(von,nach,p));if(r!==undefined){g.zahl.treffer++;geben(z,i,r,ab);return i}
 g.ro[i]=von;g.an[i]=nach;g.ab[i]=ab;setzeStand(g,i,ROUTE);g.anf.push(i);return i}
function geben(z,i,r,ab){var g=z.rei;g.rRef[r]++;g.ro[i]=r;var t0=ab>z.tick?ab:z.tick;g.ab[i]=t0;
 g.an[i]=t0+g.rDauer[r]+meile(z,g,i);setzeStand(g,i,WARTET);qPush(g,t0,i);if(g.vk&&VK())VK().rein(g,i)}
// N12b2b: Dauer der letzten Meile vom Zielort bis zum Park (nur Einkaufskarawanen, sonst 0)
function meile(z,g,i){var mk=markt(g,i);if(mk){if(!NETZ||!MRM())return 0;var kn=mk===2?g.pool[g.rOff[g.ro[i]]]:zielOrt(g,i);return MRM().meile(z,NETZ.pkt[kn*2],NETZ.pkt[kn*2+1],art(g,i))}
 if(!(g.info[i]&EK_BIT)||!NETZ||!EKF())return 0;var k=zielOrt(g,i);return EKF().letzteMeile(z,NETZ.pkt[k*2],NETZ.pkt[k*2+1])}
function ende(z,i){var g=z.rei,s=stand_(g,i);if((s===WARTET||s===UNTERWEGS)&&g.vk&&VK())VK().raus(g,i);if(s===WARTET||s===UNTERWEGS)routeLos(g,g.ro[i]);if(g.info[i]&16)g.probe--;g.info[i]=0;g.n--;g.frei.push(i)}
// MV2: Reise i streichen (Karren kehrt um). Solange sie auf ihre Route wartet, geht das nicht (ihr Platz steht im Auftrag); ihr Eintrag in der Warteschlange verfällt von selbst
function abbrechen(z,i){var s=stand_(z.rei,i);if(s!==WARTET&&s!==UNTERWEGS)return false;ende(z,i);return true}
// Probe: Ziel durch Nachbarschritte (fester Zufall aus Kennung und Tick)
function probeZiel(von,h,p){var n=NETZ,u=von,k=1+(h%P_HOPS),j;for(var s=0;s<k;s++){var d=n.ab[u+1]-n.ab[u];if(!d)break;h=mix(h+s);var c=n.ab[u]+(h%d),e=n.ka[c];if(kosten(e,p)<0)continue;u=n.zu[c]}
 if(u===von&&n.ab[u+1]>n.ab[u]){for(j=n.ab[u];j<n.ab[u+1];j++)if(kosten(n.ka[j],p)>=0){u=n.zu[j];break}}return u}
function ankunft(z,i){var g=z.rei,r=g.ro[i],ziel=g.pool[g.rOff[r]+g.rN[r]-1],p=art(g,i),probe=g.info[i]&16,grund=g.info[i]&32,sold=g.info[i]&64,wer=g.wer[i],h=mix(g.kenn[i]^Math.imul(z.tick,0x9e3779b1));
 g.zahl.an++;ende(z,i);
 if(probe&&NETZ){var nach=probeZiel(ziel,h,p);anlegen(z,ziel,nach,p,z.tick+P_RAST[0]+(mix(h)%(P_RAST[1]-P_RAST[0])),wer,true)}
 else if(grund&&RG())RG().ankunft(z,ziel,wer,p,h)   // N13b: Aufenthalt am Ziel, dann heim
 else if(sold&&SO())SO().ankunft(z,ziel,wer,p,h)}   // N13c: Rast, dann Rückmarsch

// Je Tick (im Weltkern, nach der Übernahme): fällige Ereignisse in fester Reihenfolge, dann Routenaufträge vergeben
function schritt(z,neuL){var g=z.rei;if(g.gr&&RG())RG().schritt(z);   // N13b: neue Reisen der Orte dieses Zeitfensters
 if(g.so&&SO())SO().schritt(z);   // N13c: Streifen, Ablösungen, Rekruten
 if(g.sr&&SRm()&&netzWeltkern(z))SRm().schritt(z);   // N15d3: reihum höchstens zwei Verbindungen je Tick
 while(g.hN&&g.hT[0]<=z.tick){var t=g.hT[0],i=g.hI[0];qPop(g);if(faellig(g,i)!==t)continue;
  if(stand_(g,i)===WARTET){setzeStand(g,i,UNTERWEGS);g.zahl.ab++;if(g.sr&&SRm())SRm().zaehlen(z,i,kante);if(g.an[i]<=t)ankunft(z,i);else qPush(g,g.an[i],i)}
  else ankunft(z,i)}
 if(!g.anf.length||(g.anf.length<JE_AUFTRAG&&z.tick%SAMMELN))return;var w=z.wg;   // kleine Wünsche sammeln (alle SAMMELN Ticks ein Auftrag)
 if(!w||!w.ans||!netzWeltkern(z))return;   // N13b: Zeile stand vorher versehentlich im Kommentar
 for(var a=0;a<JE_TICK&&g.anf.length;a++){var lauf=0;for(var q=0;q<z.offen.length;q++)if(z.offen[q].art==='reise')lauf++;if(lauf>=MAX_LAUF)break;
  var j=auftrag(z,g.anf.splice(0,JE_AUFTRAG),z.auftragNr++,z.tick+FRIST);z.offen.push(j.o);neuL.push(j.a);g.zahl.auftraege++}}
// Auftrag aus Plätzen: gleiche Strecken nur einmal
function auftrag(z,slots,nr,faell){var g=z.rei,paare=[],seen=new Map();
 for(var k=0;k<slots.length;k++){var i=slots[k],key=rkey(g.ro[i],g.an[i],art(g,i));if(seen.has(key))continue;seen.set(key,1);paare.push(g.ro[i],g.an[i],art(g,i))}
 return{o:{nr:nr,art:'reise',faellig:faell,slots:slots,paare:paare,ep:g.ep,key:NETZ.key},a:{nr:nr,version:z.version,vorrang:0,art:'reise',faellig:faell,key:NETZ.key,paare:Int32Array.from(paare)}}}
// Übernahme an der Tickgrenze: Routen anlegen, wartende Plätze bekommen ihre Route (ohne Route: Reise fällt aus)
function uebernehmen(z,o,r){var g=z.rei;if(!g||o.ep!==g.ep)return;var M=new Map(),k=0,i,s,ok=!!r&&!!NETZ&&o.key===NETZ.key;
 if(ok)for(s=0;s<o.paare.length;s+=3){if(k>=r.length){ok=false;break}var n=r[k];M.set(rkey(o.paare[s],o.paare[s+1],o.paare[s+2]),n>0?Array.prototype.slice.call(r,k+1,k+1+n):null);k+=1+n}
 for(s=0;s<o.slots.length;s++){i=o.slots[s];if(stand_(g,i)!==ROUTE)continue;var p=art(g,i),key=rkey(g.ro[i],g.an[i],p),rid=g.rMap.get(key);
  if(rid===undefined){var L=ok?M.get(key):null;if(L&&L[0]===g.ro[i]&&L[L.length-1]===g.an[i])rid=routeNeu(g,key,L,p)}
  if(rid===undefined){g.zahl.ohne++;var gi_=g.info[i]&32,so_=g.info[i]&64,v_=g.ro[i],n_=g.an[i],w_=g.wer[i],a_=g.ab[i];ende(z,i);if(gi_&&p!==0&&RG())RG().ohneRoute(z,v_,n_,p,w_,a_);if(so_&&SO()){if(p!==0)SO().ohneRoute(z,v_,n_,p,w_,a_);else if(z.rei.so)z.rei.so.n=Math.max(0,z.rei.so.n-1)}continue}geben(z,i,rid,g.ab[i])}}   // N13b: Karren ohne Fahrweg → zu Fuß

// ── LW2c (13.12.2026): Nachtrast, nur Darstellung (lage mit fein). Liegt eine ganze Nacht (21–5 Uhr) zwischen Abfahrt und Ankunft, rastet die Reise dort statt
// weiterzulaufen: in der Herberge eines Orts auf der Route oder in Herberge/Karawanserei an einer Kreuzung (Knoten der Kreuzungszelle auf der Straßenlinie, nicht auf
// Pfaden), sonst im Lager am Straßenrand (sichtbar, steht). Ankunft und Abfahrt bleiben gleich: am Tag geht es entsprechend schneller (höchstens R_TEMPO-mal, sonst wird
// die Nacht durchgereist), auf See wird nie gerastet. Rastplatz in der Nähe der gleichmäßigen Lage (höchstens R_FANG Ticks Reiseweg, höchstens R_FANGT des Tagesstücks).
// Spielrechnung (ohne fein: angriffzug.js, reiseInfo), Spielstand und Fingerabdruck unberührt. Plan je Reise gemerkt (höchstens R_MAX), Kreuzungen je Linie.
// Empfehlungen ohne Rückfrage, Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw2c=0.
var LW2C=!(root.location&&/[?&]lw2c=0/.test(root.location.search||''));
var R_TAG=12000,R_NACHT=10500,R_NLEN=4000,R_TEMPO=1.5,R_FANG=1500,R_FANGT=0.3,R_MAX=4096;   // Nacht 21 Uhr + 4000 Ticks (8 Stunden)
var RPL=new Map(),RKR=typeof WeakMap!=='undefined'?new WeakMap():null,WG_L=false;
function WGr(){if(root.AT3WG)return root.AT3WG;if(typeof module!=='undefined'&&module.exports){try{return require('./weltgen.js')}catch(x){return null}}
 if(!WG_L&&typeof root.importScripts==='function'){WG_L=true;try{root.importScripts('weltgen.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3WG||null}
// Kreuzungen auf der Linie l der Kante e: Anteile der Länge (in Richtung der Linie)
function rastKreuz(z,e,l){if(RKR&&RKR.has(l))return RKR.get(l);var A=z.wg.ans,SLm=SL(),G=WGr(),R=[],GWz=600;
 var P=SLm&&SLm.zellen?SLm.zellen(A,z.wg.seed,e):null;
 if(P&&G&&G.wegLinienFein)for(var j=1;j<P.length-1;j++){var c=P[j],w=A.weg[c]&15;if((w&1)+(w>>1&1)+(w>>2&1)+(w>>3&1)<3||(A.ort[c]&15))continue;
  var F=G.wegLinienFein(z.wg.seed,A,c%GWz,(c/GWz)|0,8);if(!F.length)continue;var f0=F[0],kx=f0.x[f0.x.length-1],ky=f0.y[f0.y.length-1],best=-1,bd=1e18;   // Lauf endet am Knoten
  for(var u=0;u<l.x.length;u++){var dx=(((l.x[u]-kx)%WX)+WX+WX/2)%WX-WX/2,dy=l.y[u]-ky,dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=u}}
  if(best>=0&&bd<=4096)R.push(l.s[best]/l.len)}
 if(RKR)RKR.set(l,R);return R}
// Plan einer Reise: null (keine Rast) oder Knoten [[Tick, Reiseweg in Ticks, Art]]; Art 1 Herberge im Ort, 2 an der Kreuzung, 3 Lager am Straßenrand
function rastPlan(z,g,i){var ab=g.ab[i],an=g.an[i],D=an-ab,r=g.ro[i];if(D<R_NLEN+2)return null;
 var key=g.kenn[i],c=RPL.get(key);if(c&&c.ab===ab&&c.an===an&&c.r===r&&c.nk===NETZ.key)return c.p;
 var N0=[],d,p=null,voll=true;for(d=Math.floor(ab/R_TAG)-1;d<=Math.floor(an/R_TAG);d++){var ns=d*R_TAG+R_NACHT;if(ns>ab&&ns+R_NLEN<an)N0.push(ns)}
 if(N0.length){var o=g.rOff[r],n=g.rN[r],pa=art(g,i),acc=[0],see=[],E=[],K=[],k,q,u,SLm=SL(),A=z.wg&&z.wg.ans;
  for(k=1;k<n;k++){var e=kante(g.pool[o+k-1],g.pool[o+k],pa);E.push(e);see.push(e<0||!!(NETZ.kanten[e*4+3]&8));acc.push(acc[k-1]+(e>=0?zeit(e,pa):1))}
  for(k=1;k<n-1;k++)K.push(acc[k],1);   // Orte unterwegs: Herberge
  for(k=0;k<E.length&&A;k++){var e2=E[k],ka=e2>=0?NETZ.kanten[e2*4+3]:0;if(see[k]||(ka&3)===1)continue;   // Pfade: nur Wegweiser, keine Herberge
   var l=SLm?SLm.linie(A,z.wg.seed,e2):null;if(!l){voll=false;continue}var X=rastKreuz(z,e2,l),rk=NETZ.kanten[e2*4]!==g.pool[o+k];
   for(u=0;u<X.length;u++)K.push(acc[k]+Math.round((rk?1-X[u]:X[u])*(acc[k+1]-acc[k])),2)}
  var W=N0.slice();
  while(W.length){var sel=[],AT=D;for(q=0;q<W.length;q++)if((AT-R_NLEN)*R_TEMPO>=D){sel.push(W[q]);AT-=R_NLEN}if(!sel.length)break;
   var S=[];for(q=0;q<sel.length;q++)S.push(Math.round(((sel[q]-ab)-q*R_NLEN)*D/AT));
   var nass=-1;for(q=0;q<S.length&&nass<0;q++){for(k=1;k<acc.length-1&&S[q]>=acc[k];k++);if(see[k-1])nass=q}
   if(nass>=0){W.splice(W.indexOf(sel[nass]),1);continue}   // Nacht auf See: das Schiff fährt weiter
   var KN=[[ab,0,0]],prev=0;
   for(q=0;q<S.length;q++){var s=S[q],nx=q+1<S.length?S[q+1]:D,fang=Math.min(R_FANG,R_FANGT*Math.min(s-prev,nx-s)),bc=-1,bk=3,bd=fang+1;
    for(u=0;u<K.length;u+=2){var cc=K[u],dd=Math.abs(cc-s);if(cc<=prev||cc>=D)continue;if(dd<bd||(dd===bd&&K[u+1]<bk)){bd=dd;bc=cc;bk=K[u+1]}}
    if(bc>=0)s=bc;else bk=3;KN.push([sel[q],s,bk],[sel[q]+R_NLEN,s,0]);prev=s}
   KN.push([an,D,0]);p=KN;break}}
 if(voll){if(RPL.size>=R_MAX)RPL.clear();RPL.set(key,{ab:ab,an:an,r:r,nk:NETZ.key,p:p})}return p}
// Reiseweg (Ticks der gleichmäßigen Fahrt) zum Tick t nach dem Plan; k = Rastart, solange gerastet wird (0 = unterwegs)
function rastDt(P,t){if(t<=P[0][0])return{dt:0,k:0};for(var j=1;j<P.length;j++){var b=P[j];if(t<b[0]){var a=P[j-1];
   return{dt:a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]),k:a[2]}}}var L=P[P.length-1];return{dt:L[1],k:0}}

// ── Lage aus der Zeit: Ort, an dem eine Reise zum Tick t ist, in Feldern (mit Naht), dazu Verbindung und Anteil. Null = frei oder ohne Route. ──
// LW1a: fein (Ticks Vorschau, nur Darstellung, verkehr.js) = Lage auf dem echten Straßenlauf (strassenlinie.js) mit vx/vy als Sehne; ohne fein (Spielrechnung) die Gerade wie immer.
// LW1b: mit fein beginnt und endet die Reise am Stadttor (erste und letzte Kante der Route, Durchreise durch die Ortsmitte), letzte Meile der Einkaufskarawanen über die Straße.
function lage(z,i,t,fein){var g=z.rei;if(!g||i<0||i>=g.hoch||!NETZ)return null;var s=stand_(g,i);if(s!==WARTET&&s!==UNTERWEGS)return null;
 var r=g.ro[i],o=g.rOff[r],n=g.rN[r],p=art(g,i),P=NETZ.pkt;
 var mk=markt(g,i),vorw=0;if(mk){var mz=MRM()?MRM().ziel(z):null,mr=g.rDauer[r],mm=g.an[i]-g.ab[i]-mr,mt=t>g.ab[i]?t-g.ab[i]:0;   // MV1: Meile zwischen Ort und Tor, hin am Ende, zurück am Anfang
  if(mz&&mm>0&&(n<2||(mk===1?mt>=mr:mt<mm)))return marktMeile(z,g,i,t,fein,mz,g.pool[mk===1?o+n-1:o],mk===1?mt-mr:mm-mt,mm,mk===2);
  if(mk===2&&mm>0)vorw=mm}
 if((g.info[i]&EK_BIT)&&!mk){var zp=EKF()?EKF().ziel(z):null,dn=g.rDauer[r],dt0=t>g.ab[i]?t-g.ab[i]:0;   // N12b2b: letzte Meile vom Zielort bis zum Park
  if(zp&&(dt0>=dn||n<2)){var k0=g.pool[o+n-1],ax=P[k0*2],ay=P[k0*2+1],dm=Math.max(1,g.an[i]-g.ab[i]-dn),fm=Math.min(Math.max(0,dt0-dn),dm),mx=zp[0]-ax,my=zp[1]-ay;
   if(mx>WX/2)mx-=WX;else if(mx<-WX/2)mx+=WX;var xm=ax+Math.trunc(mx*fm/dm);xm=xm<0?xm+WX:xm>=WX?xm-WX:xm;
   if(fein){var SLe=SL(),Qm=SLe&&SLe.meile?SLe.meile(z,k0,zp,fm,dm,fein,n<2):null;if(Qm){Qm.von=k0;Qm.nach=k0;Qm.teil=Math.trunc(fm*1000/dm);Qm.auf=t>g.ab[i]&&t<g.an[i];Qm.d=dm;Qm.dx=mx;Qm.dy=my;Qm.meile=true;return Qm}}   // LW1b: über die Straße zum Park
   return{x:xm,y:ay+Math.trunc(my*fm/dm),von:k0,nach:k0,teil:Math.trunc(fm*1000/dm),auf:t>g.ab[i]&&t<g.an[i],d:dm,dx:mx,dy:my,meile:true}}}
 if(n<2){var a0=g.pool[o];return{x:P[a0*2],y:P[a0*2+1],von:a0,nach:a0,teil:0,auf:false}}
 var dt=Math.max(0,(t>g.ab[i]?t-g.ab[i]:0)-vorw),acc=0,RU=0,HF=fein;
 if(fein&&LW2C&&n>1&&!mk){var RP=rastPlan(z,g,i);if(RP){var m0=rastDt(RP,t);if(m0.k===1||m0.k===2)return null;RU=m0.k;dt=m0.dt;HF=Math.max(1,rastDt(RP,t+fein).dt-dt)}}   // LW2c: Nachtrast (drinnen = nicht auf der Karte)
 for(var k=1;k<n;k++){var a=g.pool[o+k-1],b=g.pool[o+k],e=kante(a,b,p),d=e>=0?zeit(e,p):1;
  if(dt<acc+d||k===n-1){var f=Math.min(dt-acc,d),dx=P[b*2]-P[a*2];
   if(fein&&e>=0){var SLm=SL(),Q=SLm?SLm.lage(z,e,a,f,d,HF,(k===1&&mk!==2?1:0)|(k===n-1&&(mk||!(g.info[i]&EK_BIT))&&mk!==1?2:0)):null;if(Q){if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;Q.von=a;Q.nach=b;Q.teil=Math.trunc(f*1000/d);Q.auf=t>g.ab[i]&&t<g.an[i];Q.d=d;Q.dx=dx;Q.dy=P[b*2+1]-P[a*2+1];
     if(RU){Q.vx=0;Q.vy=0;Q.rast=RU}else if(HF!==fein){Q.vx=Math.trunc(Q.vx*HF/fein);Q.vy=Math.trunc(Q.vy*HF/fein)}return Q}}   // LW1a; LW1b: Tor an Anfang und Ende der Route; LW2c: Lager steht, am Tag Tempo nach dem Plan
if(dx>WX/2)dx-=WX;else if(dx<-WX/2)dx+=WX;
   var x=P[a*2]+Math.trunc(dx*f/d);x=x<0?x+WX:x>=WX?x-WX:x;return{x:x,y:P[a*2+1]+Math.trunc((P[b*2+1]-P[a*2+1])*f/d),von:a,nach:b,teil:Math.trunc(f*1000/d),auf:t>g.ab[i]&&t<g.an[i],d:RU?0:d,dx:dx,dy:P[b*2+1]-P[a*2+1],rast:RU}}   // N13d1; LW2c: Lager ohne Linie steht (ohne d keine Bewegung): d, dx, dy für die Bewegung auf der Karte
  acc+=d}
 return null}
// MV1: Lage auf der Meile zwischen Ort k0 und Tor zp, f von dm Ticks vom Ort aus gezählt; rueck = er kommt vom Tor (Blick und Vorschau andersherum)
function marktMeile(z,g,i,t,fein,zp,k0,f,dm,rueck){var P=NETZ.pkt,ax=P[k0*2],ay=P[k0*2+1],mx=zp[0]-ax,my=zp[1]-ay,auf=t>g.ab[i]&&t<g.an[i],s=rueck?-1:1;f=Math.min(Math.max(0,f),dm);
 if(mx>WX/2)mx-=WX;else if(mx<-WX/2)mx+=WX;var teil=Math.trunc((rueck?dm-f:f)*1000/dm),Q=null,S=fein?SL():null;
 if(S&&S.meile)Q=S.meile(z,k0,zp,f,dm,fein,true);
 if(Q){if(rueck){Q.vx=-Q.vx;Q.vy=-Q.vy}}else{var x=ax+Math.trunc(mx*f/dm);Q={x:x<0?x+WX:x>=WX?x-WX:x,y:ay+Math.trunc(my*f/dm)}}
 Q.von=k0;Q.nach=k0;Q.teil=teil;Q.auf=auf;Q.d=dm;Q.dx=mx*s;Q.dy=my*s;Q.meile=true;return Q}
function zielOrt(g,i){var r=g.ro[i];return g.pool[g.rOff[r]+g.rN[r]-1]}

// ── Befehl ──
function befehl(z,artB,w){var g=z.rei||(z.rei=neu());
 if(artB==='reiseGruende'){RG().befehl(z,w);return}   // N13b
 if(artB==='soldaten'){SO().befehl(z,w);return}   // N13c
 if(artB==='strassenRang'){if(SRm())SRm().befehl(z,w);return}   // N15d3
 if(w.n===0){var ep=g.ep+1,gr=g.gr,so=g.so,sr=g.sr;z.rei=neu();if(sr)z.rei.sr=sr;z.rei.ep=ep;if(gr)z.rei.gr=gr;if(so){so.n=0;z.rei.so=so}return}   // alle Reisen weg (Probe beenden); laufende Aufträge der alten Runde werden bei der Übernahme übergangen
 if(!netzWeltkern(z)){g.wartend=(g.wartend||0)+w.n;return}
 probeAnlegen(z,w.n)}
function probeAnlegen(z,n){var g=z.rei,nO=NETZ.nO;
 for(var k=0;k<n;k++){var h=mix(g.nr^0x51ed27),p=h%3,von=h%nO,nach=probeZiel(von,mix(h^0xabc),p);if(anlegen(z,von,nach,p,z.tick+(mix(h^0x77)%12000),0,true)<0)break}}
// Wartende Probe-Befehle (Welt noch nicht fertig) nachholen; Aufruf vor schritt
function vorab(z){var g=z.rei;if(g.wartend&&netzWeltkern(z)){var n=g.wartend;g.wartend=0;probeAnlegen(z,n)}}

// ── Fingerabdruck: alle belegten Reisen und ihre Routen (nicht die Lage im Vorrat) ──
function abdruck(g,f){f(g.ep);f(g.hoch);f(g.nr);f(g.n);f(g.wartend|0);f(g.anf.length);for(var a=0;a<g.anf.length;a++)f(g.anf[a]);
 for(var i=0;i<g.hoch;i++){var s=stand_(g,i);f(g.info[i]);if(!g.info[i])continue;f(g.ab[i]);f(g.an[i]);f(g.wer[i]);f(g.kenn[i]);
  if(s===ROUTE){f(g.ro[i]);continue}var r=g.ro[i];f(r);f(g.rN[r]);for(var k=0;k<g.rN[r];k++)f(g.pool[g.rOff[r]+k])}
 if(g.gr){f(0x6772);f(g.gr.seit);f(g.gr.bis);f(g.gr.zahl)}   // N13b (ohne Gründe wie bisher)
 if(g.so&&SO())SO().abdruck(g.so,f);   // N13c (ohne Soldaten wie bisher)
 if(g.sr&&SRm())SRm().abdruck(g.sr,f);   // N15d3 (ohne Befehl wie bisher)
 f(g.frei.length);for(var j=0;j<g.frei.length;j++)f(g.frei[j]);f(g.rFrei.length);for(j=0;j<g.rFrei.length;j++)f(g.rFrei[j])}
function bytes(g){var b=g.cap*24+g.hT.length*8+g.pool.byteLength+g.rKey.length*40+g.frei.length*8+g.anf.length*8;return b}
function zaehler(z){var g=z.rei;if(!g)return null;var u=0,w=0,o=0;for(var i=0;i<g.hoch;i++){var s=stand_(g,i);if(s===UNTERWEGS)u++;else if(s===WARTET)w++;else if(s===ROUTE)o++}
 return{reisen:g.n,unterwegs:u,warten:w,ohneRoute:o,routen:g.rMap.size,schlange:g.hN,bytes:bytes(g),zahl:g.zahl}}

// ── Spielstand: Felder als Base64 (Int32 little endian), Routen als [Schlüssel, n, Knoten …], offene Aufträge mit ihren Plätzen ──
function b64(u8){var s='',C=8192;for(var i=0;i<u8.length;i+=C)s+=String.fromCharCode.apply(null,u8.subarray(i,i+C));return typeof btoa==='function'?btoa(s):Buffer.from(s,'binary').toString('base64')}
function unb64(s){if(typeof s!=='string')return null;var t;try{t=typeof atob==='function'?atob(s):Buffer.from(s,'base64').toString('binary')}catch(e){return null}var u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}
function i32b64(a){var c=new Int32Array(a);return b64(new Uint8Array(c.buffer))}
function b64i32(s,n){var u=unb64(s);if(!u||u.length!==n*4)return null;return new Int32Array(u.buffer)}
function stand(g,z){if(!SB27_AUS){var s2=stand2(g,z);if(s2)return s2}return stand1(g,z)}   // SB27: Fassung 2, sonst wie bisher
function stand1(g,z){var H=g.hoch,R=[],lauf=[];
 for(var r=0;r<g.rKey.length;r++){if(g.rKey[r]<0||g.rN[r]===0)continue;R.push(r,g.rKey[r]%4294967296,Math.floor(g.rKey[r]/4294967296),g.rRef[r],g.rDauer[r],g.rN[r]);for(var k=0;k<g.rN[r];k++)R.push(g.pool[g.rOff[r]+k])}
 for(var q=0;q<z.offen.length;q++){var o=z.offen[q];if(o.art==='reise'&&o.ep===g.ep)lauf.push([o.nr,o.faellig].concat(o.slots))}
 return{format:STAND,ep:g.ep,hoch:H,nr:g.nr,n:g.n,probe:g.probe,wartend:g.wartend|0,rHoch:g.rKey.length,frei:g.frei.slice(),rFrei:g.rFrei.slice(),anf:g.anf.slice(),lauf:lauf,zahl:g.zahl,
  ro:i32b64(g.ro.subarray(0,H)),ab:i32b64(g.ab.subarray(0,H)),an:i32b64(g.an.subarray(0,H)),info:i32b64(g.info.subarray(0,H)),wer:i32b64(g.wer.subarray(0,H)),kenn:i32b64(g.kenn.subarray(0,H)),
  routen:i32b64(R),gr:g.gr&&RG()?RG().stand(g.gr):null,so:g.so&&SO()?SO().stand(g.so):null,sr:g.sr&&SRm()?SRm().stand(g.sr):null}}
// ── SB27 (07.12.2026): kompakter Spielstand, Fassung 2. Laufzeit unverändert, nur die Form im Spielstand: Art/Stand je Platz als ein Byte (freie Plätze = 0,
// ihre alten Werte entfallen), belegte Plätze und Routen als Zahlenstrom (LEB128, Zeiten relativ zum Speichertick, Kennung relativ zu nr, Knoten als Abstand
// zum vorigen). Laden: Fassung 2 wird zuerst in Fassung 1 zurückgeschrieben und läuft dann durch dieselben Prüfungen; Fassung 1 lädt wie bisher.
// Notausschalter ?sb27=0: es wird wieder Fassung 1 geschrieben (beide laden immer).
var SB27_AUS=!!(root.location&&/[?&]sb27=0/.test(root.location.search||''));
function vSchreiber(){var b=new Uint8Array(65536),n=0;
 function u(v){if(n+10>b.length){var c=new Uint8Array(b.length*2);c.set(b);b=c}while(v>=128){b[n++]=(v%128)|128;v=Math.floor(v/128)}b[n++]=v}
 return{u:u,s:function(v){u(v<0?-2*v-1:2*v)},fertig:function(){return b.subarray(0,n)}}}
function vLeser(b){var p=0;function u(){var v=0,m=1,x;do{if(p>=b.length)throw 0;x=b[p++];v+=(x&127)*m;m*=128;if(m>1e15)throw 0}while(x&128);return v}
 return{u:u,s:function(){var v=u();return v%2?-(v+1)/2:v/2},ende:function(){return p===b.length}}}
function gleich(g,r,von,nach,p){var L=route(von,nach,p),o=g.rOff[r];if(!L||L.length!==g.rN[r])return false;for(var k=0;k<L.length;k++)if(L[k]!==g.pool[o+k])return false;return true}
function dauerL(L,p){var d=0;for(var i=1;i<L.length;i++){var e=kante(L[i-1],L[i],p);d+=e>=0?zeit(e,p):1}return d}
function stand2(g,z){var H=g.hoch,T=z.tick|0,inf=new Uint8Array(H),w=vSchreiber(),i,r,k,netzOk=!!z.wg&&!!z.wg.ans&&!!z.wg.ans.kopf&&netzWeltkern(z)&&NETZ.key===netzKey(z.wg);
 if(netzOk&&(g._rOkN!==NETZ.key||!g._rOk)){g._rOk=[];g._rOkN=NETZ.key}var ok=g._rOk||[];   // geprüfte Routen je Platz (Schlüssel), nicht im Fingerabdruck
 for(i=0;i<H;i++){if(g.info[i]>255||g.info[i]<0)return null;inf[i]=g.info[i]}
 var lr=[];for(r=0;r<g.rKey.length;r++)if(g.rKey[r]>=0&&g.rN[r]>0)lr.push(r);
 w.u(lr.length);var vr=-1;for(var q=0;q<lr.length;q++){r=lr[q];var key=g.rKey[r],p=key%4,qq=Math.floor(key/4),von=Math.floor(qq/65536),nach=qq%65536,o=g.rOff[r],v=von;
  var nur=netzOk&&(ok[r]===key||gleich(g,r,von,nach,p));if(nur)ok[r]=key;   // Route aus dem Netz wiederholbar: nur der Schlüssel (nach dem Laden neu gerechnet)
  w.u(r-vr-1);vr=r;w.u(von);w.u(nach);w.u(p);w.u(g.rRef[r]);w.u(g.rDauer[r]);w.u(g.rN[r]*2+(nur?1:0));if(!nur)for(k=0;k<g.rN[r];k++){w.s(g.pool[o+k]-v);v=g.pool[o+k]}}
 for(i=0;i<H;i++){if(!inf[i])continue;var st=(inf[i]>>2)&3,ro=g.ro[i],an=g.an[i]-g.ab[i],h0=st===ROUTE?ro:g.pool[g.rOff[ro]],wr=g.wer[i]>>>0;
  if(st!==ROUTE)an-=g.rDauer[ro];if(wr&(1<<18))h0=st===ROUTE?g.an[i]:g.pool[g.rOff[ro]+g.rN[ro]-1];   // Dauer aus der Route, Heimatort aus Start bzw. Ziel (Rückreise)
  w.s(ro);w.s(g.ab[i]-T);w.s(an);w.u(Math.floor(wr/32768));w.s((wr&0x7fff)-(h0&0x7fff));w.s(g.nr-1-g.kenn[i])}
 [g.frei,g.rFrei,g.anf].forEach(function(L){w.u(L.length);var v=0;for(var j=0;j<L.length;j++){w.s(L[j]-v);v=L[j]}});
 var lauf=[];for(var x=0;x<z.offen.length;x++){var oo=z.offen[x];if(oo.art==='reise'&&oo.ep===g.ep)lauf.push([oo.nr,oo.faellig].concat(oo.slots))}
 return{format:2,ep:g.ep,hoch:H,nr:g.nr,n:g.n,probe:g.probe,wartend:g.wartend|0,rHoch:g.rKey.length,tick:T,lauf:lauf,zahl:g.zahl,inf8:H?b64(inf):'',v:b64(w.fertig()),
  nk:netzOk?NETZ.key:-1,gr:g.gr&&RG()?RG().stand(g.gr):null,so:g.so&&SO()?SO().stand(g.so):null,sr:g.sr&&SRm()?SRm().stand(g.sr):null}}
// Fassung 2 → Fassung 1 (gleiche Felder wie stand), null bei Unsinn
function v2zuV1(d,z){if(!d||!G(d.hoch,0,MAX_REISEN)||!G(d.tick,0,2147483647)||!G(d.nr,0,2147483647)||typeof d.v!=='string')return null;
 var H=d.hoch,T=d.tick,inf=H?unb64(d.inf8):new Uint8Array(0),b=unb64(d.v);if(!inf||inf.length!==H||!b)return null;
 var F={ro:new Int32Array(H),ab:new Int32Array(H),an:new Int32Array(H),info:new Int32Array(H),wer:new Int32Array(H),kenn:new Int32Array(H)},R=[],L3=[],i,k;
 var OK=[],netzDa=-1;try{var l=vLeser(b),RD=new Map(),r0;
  var nr_=l.u(),vr=-1;if(nr_>MAX_REISEN*2)return null;
  for(var q=0;q<nr_;q++){var r=vr+1+l.u(),von=l.u(),nach=l.u(),p=l.u(),ref=l.u(),dau=l.u(),n=l.u(),v=von;vr=r;if(von>65535||nach>65535||p>3||n>MAX_KNOTEN*2+1)return null;
   var key=(von*65536+nach)*4+p,nur=n%2;n=(n-nur)/2;if(n<1)return null;R.push(r,key%4294967296|0,Math.floor(key/4294967296),ref,dau,n);r0=v;
   if(nur){if(netzDa<0)netzDa=!!z&&!!z.wg&&!!z.wg.ans&&!!z.wg.ans.kopf&&netzWeltkern(z)&&NETZ.key===d.nk?1:0;if(!netzDa)return null;   // nur Schlüssel: Route neu rechnen, Länge, Enden und Dauer müssen stimmen
    var LL=route(von,nach,p);if(!LL||LL.length!==n||LL[0]!==von||LL[n-1]!==nach||dauerL(LL,p)!==dau)return null;for(k=0;k<n;k++)R.push(LL[k]);r0=von;v=nach;OK.push(r)}
   else for(k=0;k<n;k++){v+=l.s();R.push(v);if(!k)r0=v}RD.set(r,[dau,r0,v])}
  for(i=0;i<H;i++){if(!inf[i])continue;var st=(inf[i]>>2)&3,ro=l.s(),ab=T+l.s(),an=ab+l.s(),hi=l.u(),dh=l.s(),e=st===ROUTE?null:RD.get(ro);if(st!==ROUTE&&!e)return null;
   if(e)an+=e[0];var wr=hi*32768,h0=st===ROUTE?ro:e[1];if(hi&8)h0=st===ROUTE?an:e[2];wr+=((h0&0x7fff)+dh)&0x7fff;
   F.info[i]=inf[i];F.ro[i]=ro;F.ab[i]=ab;F.an[i]=an;F.wer[i]=wr|0;F.kenn[i]=d.nr-1-l.s()}
  for(var j=0;j<3;j++){var m=l.u(),A=[],x=0;if(m>MAX_REISEN*2)return null;for(k=0;k<m;k++){x+=l.s();A.push(x)}L3.push(A)}
  if(!l.ende())return null}catch(e){return null}
 return{format:STAND,ep:d.ep,hoch:H,nr:d.nr,n:d.n,probe:d.probe,wartend:d.wartend,rHoch:d.rHoch,frei:L3[0],rFrei:L3[1],anf:L3[2],lauf:d.lauf,zahl:d.zahl,
  ro:i32b64(F.ro),ab:i32b64(F.ab),an:i32b64(F.an),info:i32b64(F.info),wer:i32b64(F.wer),kenn:i32b64(F.kenn),routen:i32b64(R),gr:d.gr,so:d.so,sr:d.sr,_ok:OK}}
// Nach dem Laden der Welt aufrufen (weltstrom.ausStand). Gibt die neu zu vergebenden Aufträge zurück oder null (ungültig).
function ausStand(d,z){var M=2147483647,i,OK=null;if(d&&d.format===2){d=v2zuV1(d,z);if(!d)return null;OK=d._ok}   // SB27
 if(!d||d.format!==STAND||!G(d.hoch,0,MAX_REISEN)||!G(d.nr,0,M)||!G(d.n,0,d.hoch)||!G(d.probe,0,d.n)||!G(d.wartend,0,MAX_REISEN)||!G(d.rHoch,0,MAX_REISEN*2))return null;
 if(!G(d.ep,0,M))return null;var g=neu();g.ep=d.ep;wachsen(g,d.hoch);g.hoch=d.hoch;g.nr=d.nr;g.n=d.n;g.probe=d.probe;g.wartend=d.wartend;
 var F=['ro','ab','an','info','wer','kenn'];for(i=0;i<F.length;i++){var a=b64i32(d[F[i]],d.hoch);if(!a)return null;g[F[i]].set(a)}
 function liste(L,max,lim){if(!Array.isArray(L)||L.length>max)return false;for(var k=0;k<L.length;k++)if(!G(L[k],0,lim-1))return false;return true}
 if(!liste(d.frei,d.hoch,d.hoch)||!liste(d.rFrei,d.rHoch,d.rHoch)||!liste(d.anf,d.hoch,d.hoch)||!Array.isArray(d.lauf)||d.lauf.length>MAX_LAUF)return null;
 if(d.gr!=null){var RGd=RG(),gr=RGd?RGd.ausStand(d.gr):null;if(!gr)return null;g.gr=gr}   // N13b
 if(d.so!=null){var SOd=SO(),so=SOd?SOd.ausStand(d.so):null;if(!so)return null;g.so=so}   // N13c
 if(d.sr!=null&&SRm())g.sr=SRm().ausStand(d.sr);   // N15d3
 g.frei=d.frei.slice();g.rFrei=d.rFrei.slice();g.anf=d.anf.slice();if(d.zahl&&typeof d.zahl==='object')for(var zk in g.zahl)if(G(d.zahl[zk],0,4294967295))g.zahl[zk]=d.zahl[zk];
 var ru=unb64(d.routen);if(!ru||ru.length%4)return null;var R=new Int32Array(ru.buffer),p=0;
 for(i=0;i<d.rHoch;i++){g.rKey[i]=-1;g.rN[i]=0;g.rRef[i]=0;g.rDauer[i]=0;g.rOff[i]=0}
 while(p<R.length){if(p+6>R.length)return null;var r=R[p],key=(R[p+1]>>>0)+R[p+2]*4294967296,ref=R[p+3],dau=R[p+4],n=R[p+5];
  if(!G(r,0,d.rHoch-1)||!G(n,1,MAX_KNOTEN)||p+6+n>R.length||ref<1||dau<0)return null;var o=block(g,n);for(var k=0;k<n;k++)g.pool[o+k]=R[p+6+k];
  g.rKey[r]=key;g.rOff[r]=o;g.rN[r]=n;g.rRef[r]=ref;g.rDauer[r]=dau;g.rMap.set(key,r);p+=6+n}
 // Plausibel: jede belegte Reise mit gültiger Route, Zähler stimmen, Warteschlange neu aus den Reisen
 var cnt=new Map(),nb=0,np=0;for(i=0;i<d.hoch;i++){var inf=g.info[i];if(!inf)continue;nb++;if(inf&16)np++;var s=(inf>>2)&3;if(s===0)return null;
  if(s===ROUTE)continue;var rr=g.ro[i];if(!G(rr,0,d.rHoch-1)||g.rKey[rr]<0)return null;cnt.set(rr,(cnt.get(rr)||0)+1);if(!(g.an[i]>=g.ab[i]))return null;qPush(g,faellig(g,i),i)}
 if(nb!==g.n||np!==g.probe)return null;if(g.so){var ns=0;for(i=0;i<d.hoch;i++)if(g.info[i]&64)ns++;if(ns!==g.so.n)return null}   // N13c: Zahl der Einheiten stimmtvar bad=false;cnt.forEach(function(v,k){if(g.rRef[k]!==v)bad=true});g.rMap.forEach(function(r){if(!cnt.has(r))bad=true});if(bad)return null;
 z.rei=g;if(OK&&OK.length&&NETZ){g._rOk=[];g._rOkN=NETZ.key;for(i=0;i<OK.length;i++)g._rOk[OK[i]]=g.rKey[OK[i]]}   // SB27: neu gerechnete Routen gelten als geprüft
 var neuL=[];if(d.lauf.length&&!netzWeltkern(z))return null;
 for(i=0;i<d.lauf.length;i++){var l=d.lauf[i];if(!Array.isArray(l)||l.length<3||!G(l[0],0,z.auftragNr-1)||!G(l[1],0,M))return null;var sl=l.slice(2);
  for(var q=0;q<sl.length;q++)if(!G(sl[q],0,d.hoch-1)||((g.info[sl[q]]>>2)&3)!==ROUTE)return null;
  var j=auftrag(z,sl,l[0],l[1]);z.offen.push(j.o);neuL.push(j.a)}
 z.offen.sort(function(a,b){return a.nr-b.nr});return neuL}

var RS={ARTEN:ARTEN,STAND:STAND,TEMPO:TEMPO,SEE:SEE,LEN:LEN,FRIST:FRIST,JE_TICK:JE_TICK,JE_AUFTRAG:JE_AUFTRAG,MAX_REISEN:MAX_REISEN,FREI:FREI,ROUTE:ROUTE,WARTET:WARTET,UNTERWEGS:UNTERWEGS,
 neu:neu,befehl:befehl,vorab:vorab,schritt:schritt,uebernehmen:uebernehmen,rechnen:rechnen,anlegen:anlegen,lage:lage,zielOrt:zielOrt,abdruck:abdruck,stand:stand,ausStand:ausStand,
 zaehler:zaehler,bytes:bytes,stand1:stand1,v2zuV1:v2zuV1,EK_BIT:EK_BIT,netzKey:netzKey,netzSetzen:netzSetzen,netzHat:netzHat,netzRoh:netzRoh,netzWeltkern:netzWeltkern,route:route,dauer:dauer,TEMPO:TEMPO,netz:function(){return NETZ},_stand:stand_,markt:markt,abbrechen:abbrechen,LW2C:LW2C,R_TEMPO:R_TEMPO,R_FANGT:R_FANGT,rastPlan:function(z,i){return z.rei&&NETZ?rastPlan(z,z.rei,i):null},rastDt:rastDt};
if(typeof module!=='undefined'&&module.exports)module.exports=RS;else root.AT3REISEN=RS;
})(typeof self!=='undefined'?self:this);
