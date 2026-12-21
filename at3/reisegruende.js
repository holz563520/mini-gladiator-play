// WAS DIE DATEI TUT: Wer reist warum (AT3 Schritt N13b, Neuausrichtung 7.3): erzeugt aus Seed und Spieltag echte Reisen zwischen allen Orten (Handel, Versorgung,
// Steuern, Arena, Glaube, Politik, Dorfleben) als Datensätze in reisen.js (N13a). Jede Reise gehört einer Person aus der Rangordnung des Heimatorts (stadtleute.js, N9a):
// im Feld „wer“ stehen Heimatort, Grund, Hin/Rück und ein Los; welche Person das ist, folgt erst beim Antippen aus dem Los (gleiche Reise = gleiche Person).
// Ablauf: reihum je Tick ein kleiner Teil der Orte (alle Orte einmal je Spieltag), je Ort und Grund eine Zahl Reisen aus dem Seed; nach der Ankunft bleibt die Person
// eine Weile am Ziel (die Rückreise wartet dort auf die Abfahrt) und reist dann heim. Wer unterwegs oder zu Gast ist, fehlt daheim (abwesend) und taucht am Ziel auf (gaeste).
// Händler tragen noch keine Ware und richten sich noch nicht nach dem Preis: das kommt mit N15b (Händler gleichen aus). Soldaten kommen mit N13c, Figuren mit N13d.
// Alle Zahlen sind Vorschläge (Regel 11): Häufigkeit je Ortsgröße, Aufenthalt, Abstände für Steuern und Boten, Feiertage, Wallfahrtsorte, Obergrenze.
// Kerne: nur Weltkern (Befehl reiseGruende, Schritt in reisen.schritt), Routen wie alle Reisen in den Helferkernen, nichts auf dem Hauptkern (Regel 13).
// LW3a (13.12.2026): mehr Karawanen. Nahhandel häufiger, dazu Fernhandel der großen Städte (ab G5) zu Städten ab G5 in 2–8 Schritten, gesucht
// über Landwege für Karawanen; Karawanen fahren jetzt auch auf Pfaden mit Rang Highway/Imperial Road (wegsuche.js hw, reisen.js kosten); beides mal Handelsfreude der Herrschaft (niedriger Zoll aus handel.json = mehr Handel).
// Gleiche Formel für Weltkern (ort) und Marktkern (fahrten), Fernhandel ist Grund 0 (Handel, trägt Ware). Notausschalter ?lw3a=0 (wie vorher).
// MV1 (16.12.2026): Grund 7 „Markt am Ludus“ (marktreise.js). Er entsteht nicht hier, sondern nur dort; diese Datei kennt ihn für Ankunft, Zustand und Person. Ziel ist der Platz vor
// dem Tor, nicht der nächste Ort: solche Reisenden zählen dort weder als Gäste noch als Ankommende. erzeuge() = alle Reisen eines Orts an einem Tag ohne sie anzulegen (Vorschau).
// AP7 (21.12.2026): Gastspiele („games“). Die Gastschulen des Kampfprogramms (arenaprogramm.js, AP4) reisen zum Kampftag an und wieder heim. Die drei Bits für den Grund sind seit MV1 alle
// belegt, darum ist ein Gastspiel eine Reise mit Grund 3 (Arena), deren Los Schule und Kampftag trägt (Bits 0–1 Schule, 2–12 Tag modulo 2048); erkannt wird sie am Programm (gastspiel).
// Wer die Schule anführt, ist wie bei jeder Reise eine Person ihrer Stadt und fehlt daheim. Ankunft bis 13 Uhr am Kampftag, Aufbruch heim nach den Kämpfen ab 15 Uhr. Nichts Neues im
// Spielstand. Notausschalter ?ap=0, ?ap4=0, ?ap7=0 (wer unterwegs ist, kommt heim).
// Kosten: je Tick nur die Orte des Zeitfensters (Weltorte / 12.000 Ticks), Nachbarn je Ort einmal gesucht und gemerkt (Breitensuche bis 5 Schritte); Anfragen zählen
// die Reisen einmal durch. Nichts wächst mit der Weltfläche (Regel 14). Nur ganze Zahlen. Notausschalter ?n13b=0 (Weltkern lehnt reiseGruende ab, Spiel sendet ihn nicht).
(function(root){
'use strict';
function RS(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}
function MRM(){return root.AT3MARKTREISE||(typeof module!=='undefined'&&module.exports?require('./marktreise.js'):null)}   // MV1: Reisende zum Markt am Ludus (Grund 7)
var MARKT=7;
function SO(){return root.AT3SOLDATEN||(typeof module!=='undefined'&&module.exports?require('./soldaten.js'):null)}   // N13c: Begleitschutz
function OR(){return root.AT3ORTE||(typeof module!=='undefined'&&module.exports?require('./orte.js'):null)}
var LW3A=!(root.location&&/[?&]lw3a=0/.test(root.location.search||''));   // LW3a: Notausschalter
var TAG=12000, MAX_N=120000, MAX_ORTE=32768, GRUND_BIT=32, RUECK=1<<18;
var GRUENDE=['trade','supply','tax','arena','faith','politics','village'];
// Vorschläge (Regel 11). p: 0 zu Fuß, 1 Karren, 2 Reiter, 3 Karawane. rast: Aufenthalt am Ziel in Ticks [von, bis). je: Reisen je Ort und Tag in Promille nach Größe 0–7.
var GR=[
 {p:3,rast:[3000,12000],je:LW3A?[0,0,0,0,2500,5000,9000,14000]:[0,0,0,0,1500,3000,6000,10000]},   // Handel (LW3a: vorher 1,5/3/6/10 je Tag): Händler der Marktflecken und Städte zu einer Stadt bis 3 Schritte weit (Preis und Ware mit N15b)
 {p:1,rast:[1500,4000], je:[0,0,1000,2000,0,0,0,0]},          // Versorgung: Weiler und Dörfer liefern zur nächsten Stadt
 {p:2,rast:[2000,6000], alle:30},                              // Steuern: alle 30 Tage je Ort zum Sitz seiner Herrschaft, jeder Sitz zum Sitz seines Oberherrn
 {p:0,rast:[4000,8000], je:[0,0,500,1000,2000,3000,4000,6000]},// Arena: Besucher zur nächsten großen Stadt (G5+) bis 4 Schritte, je weiter, desto seltener
 {p:0,rast:[8000,20000],je:[0,0,200,400,800,1200,1600,2500],fest:10,festMal:4},   // Glaube: Pilger zum nächsten Wallfahrtsort bis 5 Schritte, jeder 10. Tag Feiertag × 4
 {p:2,rast:[1500,4000], alle:10},                              // Politik: Sitz → Sitz des Oberherrn täglich, jeder Ort alle 10 Tage ein Bote zum eigenen Sitz
 {p:0,rast:[1500,6000], je:[0,0,2000,1500,0,0,0,0]}           // Dorfleben: Bauern zum Markt der nächsten Stadt, Verwandtenbesuch im Nachbarort
];
// LW2c (13.12.2026): Abfahrten nach Tageszeit. Gewicht je Spielstunde (0–23 Uhr, 1 Stunde = 500 Ticks): morgens gehäuft, nachts niemand. Reisedauer und Spielstandform
// bleiben gleich, nur die Uhrzeit der Abfahrt (Hinreise im nächsten Spieltag ab dem Anlegen, Rückreise am Tag, an dem die Rast endet, frühestens nach der kürzesten Rast).
// Zahlen sind Vorschläge (Regel 11). Notausschalter ?lw2c=0 (gleichmäßig über den Tag wie vorher).
var LW2C=!(root.location&&/[?&]lw2c=0/.test(root.location.search||''));
var ABFAHRT=[0,0,0,0,1,4,8,10,9,7,5,4,3,3,3,3,2,2,1,1,1,0,0,0],AB_SUM=0,AB_STD=TAG/24;ABFAHRT.forEach(function(w){AB_SUM+=w});
// Uhrzeit (Tick im Tag) aus dem Los h nach den Stundengewichten
function tagzeit(h){var x=h%AB_SUM,s=0;while(x>=ABFAHRT[s]){x-=ABFAHRT[s];s++}return s*AB_STD+(mix(h^0x2c2c)%AB_STD)}
// Abfahrt einer Hinreise, angelegt zum Tick t: vorher t+(h%TAG) gleichmäßig, jetzt die nächste gewählte Uhrzeit ab t (innerhalb eines Tages)
function abfahrt(t,h){if(!LW2C)return t+(h%TAG);var u=tagzeit(mix(h^0x1c2a));return t+((u-(t%TAG)+TAG)%TAG)}
var HL_MAX=6*50000, STADT_G=4, ARENA_G=5, SCHREIN=32, HOPS_HANDEL=3, HOPS_ARENA=4, HOPS_PILGER=5;
// Zweig der Person je Grund (stadtleute.js); null oder nichts Passendes: irgendwer aus dem Ort
var ZWEIG=['economy/trade','economy/land','administration',null,'faith','administration','economy/land'];
function G(v,min,max){return typeof v==='number'&&v===Math.floor(v)&&v>=min&&v<=max}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(s,a,b){return mix((s>>>0)^mix(Math.imul(a+1,0x9e3779b1)^Math.imul(b+1,0x85ebca6b)))}
// wer: Bits 0–14 Heimatort, 15–17 Grund, 18 Rückreise, 19–31 Los
function wer(heim,gr,rueck,los){return(heim&0x7fff)|(gr<<15)|(rueck?RUECK:0)|((los&0x1fff)<<19)}
function dekod(w){return{heim:w&0x7fff,grund:(w>>>15)&7,rueck:!!(w&RUECK),los:(w>>>19)&0x1fff}}

// ── Welt: Größen, Sitze, Nachbarn (je Welt einmal, Orte erst bei Bedarf) ──
var W=null;
function welt(z){var N=RS().netz(),A=z.wg.ans;if(W&&W.key===N.key)return W;var nO=Math.min(N.nO,MAX_ORTE),hs=A.hs,sitzU=new Int32Array(nO).fill(-1);
 if(hs){var T=hs.tab,n=hs.zahl[0];for(var u=0;u<n;u++){var s=T[u*4+1];if(s<nO&&sitzU[s]<0)sitzU[s]=u}}
 W={key:N.key,seed:z.wg.seed>>>0,A:A,N:N,nO:nO,g:new Int8Array(nO),sitzU:sitzU,nah:new Int32Array(nO*4).fill(-2),
  st:new Int32Array(nO),hop:new Int32Array(nO),stamp:0,q:new Int32Array(nO)};return W}
function gr_(w,k){var g=w.g[k];if(!g){g=OR().groesse(w.seed,w.A,k);w.g[k]=g}return g}
function schrein(w,k){return gr_(w,k)>=3&&zz(w.seed,k,0x5c4e)%SCHREIN===0}
function sitzVon(w,k){var hs=w.A.hs;if(!hs||!hs.ort)return -1;var u=hs.ort[k];if(!u)return -1;var s=hs.tab[(u-1)*4+1];return s<w.nO?s:-1}
function oberSitz(w,k){var u=w.sitzU[k];if(u<0)return -1;var ob=w.A.hs.tab[u*4]-1;if(ob<0)return -1;var s=w.A.hs.tab[ob*4+1];return s<w.nO&&s!==k?s:-1}
// Breitensuche bis H Schritte; f(k, Schritte) → true = gefunden. Gibt [Ort, Schritte] oder null; mit alle: Liste aller Treffer
function suche(w,k0,H,f,alle){var N=w.N,s=++w.stamp,st=w.st,hop=w.hop,q=w.q,a=0,b=0,L=alle?[]:null;st[k0]=s;hop[k0]=0;q[b++]=k0;
 while(a<b){var u=q[a++];if(hop[u]>=H)continue;for(var j=N.ab[u];j<N.ab[u+1];j++){var v=N.zu[j];if(v>=w.nO||st[v]===s)continue;st[v]=s;hop[v]=hop[u]+1;
   if(f(v)){if(!alle)return[v,hop[v]];L.push(v)}q[b++]=v}}
 return alle?L:null}
// Gemerkte nächste Ziele je Ort: 0 Stadt (G4+, 3 Schritte), 1 Arena (G5+), 2 Wallfahrtsort; Wert Ort·8 + Schritte, −1 = keins
function nah(w,k,art){var p=k*4+art,v=w.nah[p];if(v!==-2)return v;var r=null;
 if(art===0)r=suche(w,k,3,function(o){return gr_(w,o)>=STADT_G});
 else if(art===1)r=suche(w,k,HOPS_ARENA,function(o){return gr_(w,o)>=ARENA_G});
 else r=suche(w,k,HOPS_PILGER,function(o){return schrein(w,o)});
 v=r?r[0]*8+r[1]:-1;w.nah[p]=v;return v}
// LW3a: Fernhandel (Vorschläge, Regel 11): Fahrten je Ort und Tag in ‰ nach Größe, Ziel ab G5, Schritte [von, bis], gesucht über Landverbindungen, auf denen Karawanen fahren (kein Pfad, außer Highway/Imperial Road)
var FERN={je:[0,0,0,0,0,1000,2500,5000],ziel:5,von:2,bis:8};
// LW3a: Handelsfreude in % je Herrschaftssystem (Reihenfolge wie herrschaften.js): niedriger Zoll (handel.json) = mehr Handel; Tempelstaat und Stammesland handeln wenig
var FREUDE=[120,100,100,140,200,70,70,50];
function freude(w,k){if(!LW3A)return 100;var hs=w.A.hs;if(!hs||!hs.ort)return 100;var u=hs.ort[k];if(!u)return 100;var s=(hs.tab[(u-1)*4+2]&255)>>2;return FREUDE[s]||100}
// LW3a: Fernziele je Ort einmal gesucht und gemerkt (Breitensuche über Landverbindungen für Karawanen, Treffer ab G5 und ab FERN.von Schritten)
function fern(w,k){var C=w.fern||(w.fern=new Map()),L=C.get(k);if(L)return L;var N=w.N,K=N.kanten,s=++w.stamp,st=w.st,hop=w.hop,q=w.q,a=0,b=0;L=[];st[k]=s;hop[k]=0;q[b++]=k;
 while(a<b){var u=q[a++];if(hop[u]>=FERN.bis)continue;for(var j=N.ab[u];j<N.ab[u+1];j++){var v=N.zu[j];var e=N.ka[j],art=K[e*4+3];if(v>=w.nO||st[v]===s||(art&8)||((art&3)===1&&!(N.hw&&N.hw[e])))continue;
   st[v]=s;hop[v]=hop[u]+1;if(hop[v]>=FERN.von&&gr_(w,v)>=FERN.ziel)L.push(v);q[b++]=v}}
 C.set(k,L);return L}
// Handelsfahrten (Grund 0) eines Orts: f(Ziel, Los) in fester Reihenfolge, für ort() und fahrten() gleich. h = Grundlos des Tags für Grund 0
function handel(w,k,g,h,f){var fr=freude(w,k),n=anzahl(Math.floor(GR[0].je[g]*fr/100),h),j,L;
 if(n){L=suche(w,k,HOPS_HANDEL,function(o){return gr_(w,o)>=STADT_G},true);if(L.length)for(j=0;j<n;j++){var hj=mix(h+j);f(L[hj%L.length],mix(hj^0x55))}}
 if(!LW3A||!FERN.je[g])return;var h2=mix(h^0xfe4d);n=anzahl(Math.floor(FERN.je[g]*fr/100),h2);if(!n)return;L=fern(w,k);if(!L.length)return;
 for(j=0;j<n;j++){var hf=mix(h2+j);f(L[hf%L.length],mix(hf^0x77))}}
// ── AP7: Gastspiele ──
var AP7_AUS=!!(root.location&&/[?&]ap[47]?=0(&|$)/.test(root.location.search||'')),APM=null;
// Vorschläge (Regel 11), in Ticks am Tag (500 = 1 Stunde): da sein bis, heim ab, Abend und Morgen (nachts bricht niemand auf)
var GS_DA=6500,GS_HEIM=7500,GS_ABEND=10000,GS_MORGEN=2500,GS_VOR=5,GS_FENSTER=6;
function PRG(){if(AP7_AUS)return null;if(APM)return APM;
 try{if(typeof module!=='undefined'&&module.exports)APM={P:root.AT3ARENAPROG||require('./arenaprogramm.js'),S:root.AT3SCHULE||require('./schulen.js')};
  else{[['AT3ARENAPARK','arenapark'],['AT3SCHULE','schulen'],['AT3ARENAPROG','arenaprogramm']].forEach(function(t){if(!root[t[0]])root.importScripts(t[1]+'.js'+(root.location&&root.location.search||''))});APM={P:root.AT3ARENAPROG,S:root.AT3SCHULE}}
  if(APM.P.AUS)AP7_AUS=true}catch(e){AP7_AUS=true;if(root.console)console.warn('Guest schools:',e)}
 return AP7_AUS?null:APM}
function gsLos(s,tag){return s|((tag&2047)<<2)}
// Kampftag aus dem Los, der nächste zum Tag d; −1 = liegt nicht in der Nähe
function gsTag(los,d,vor,nach){var x=((los>>>2)-d)&2047;if(x>=1024)x-=2048;return x>=-vor&&x<=nach?d+x:-1}
// Ist die Reise w0 mit Ziel ziel (Rückreise: Start) zur Zeit t ein Gastspiel? {k, s, tag, ziel, tage, rueck} oder null
function istGast(w,w0,ziel,t){if(((w0>>>15)&7)!==3)return null;var M=PRG();if(!M)return null;var d=dekod(w0),s=d.los&3,T=gsTag(d.los,Math.floor(t/TAG),GS_FENSTER,GS_FENSTER);if(T<0||s>2||d.heim>=w.nO)return null;
 var e=M.P.einsatz(w,d.heim,s,T);return e&&e.k===ziel?{k:d.heim,s:s,tag:T,ziel:ziel,tage:e.tage,rueck:d.rueck}:null}
function gastspiel(z,i){var g=z.rei;if(!(g.info[i]&GRUND_BIT)||((g.wer[i]>>>15)&7)!==3)return null;var e=zustand(z,i);return e?istGast(welt(z),g.wer[i],g.wer[i]&RUECK?e.von:e.nach,z.tick):null}
function gsDauer(w,k,ziel){var C=w.gsD||(w.gsD=new Map()),q=k*32768+ziel,d=C.get(q);if(d===undefined){d=RS().dauer(k,ziel,0);d=d?d.t:-1;if(C.size>=4096)C.clear();C.set(q,d)}return d}
function gsHeim(w,k,s,T){return T*TAG+GS_HEIM+zz(w.seed,k*4+s,T^0x6a11)%500}
// Abfahrt der Schule s aus k zum Einsatz e am Tag T: so, dass sie zwischen 11 und 13 Uhr da ist, nicht nachts, und nie vor der Heimkehr vom vorigen Gastspiel. −1 = kein Weg
function gsAb(w,k,s,T,e){var d=gsDauer(w,k,e.k);if(d<0)return -1;var h=zz(w.seed,k*4+s,T^0x6a35),ab=T*TAG+GS_DA-h%1000-d,u=((ab%TAG)+TAG)%TAG;
 if(u>=GS_ABEND)ab-=u-GS_ABEND+1+(h>>>10)%500;else if(u<GS_MORGEN)ab-=u+TAG-GS_ABEND+1+(h>>>10)%500;
 for(var v=T-1;v>=T-GS_FENSTER;v--){var x=APM.P.einsatz(w,k,s,v);if(x){var dx=gsDauer(w,k,x.k);if(dx>=0)ab=Math.max(ab,gsHeim(w,k,s,v)+dx+20);break}}
 return ab}
// Gastspiele des Orts k, die im nächsten Spieltag ab t beginnen (der Ort kommt genau einmal je Spieltag dran, darum entsteht jede Reise einmal)
function gaesteLos(z,w,k,d,t){var g=gr_(w,k);if(g<STADT_G)return;var M=PRG();if(!M)return;
 for(var s=0,n=M.S.ZAHL[g];s<n;s++)for(var T=d;T<=d+GS_VOR;T++){var e=M.P.einsatz(w,k,s,T);if(!e)continue;var ab=gsAb(w,k,s,T,e);if(ab<=t||ab>t+TAG||z.rei.n>=MAX_N)continue;
  var i=RS().anlegen(z,k,e.k,0,ab,wer(k,3,0,gsLos(s,T)),false);if(i>=0){z.rei.info[i]|=GRUND_BIT;z.rei.gr.zahl++}}}
// Los eines gewöhnlichen Arenabesuchers aus einer Schulstadt darf nie wie ein naher Kampftag aussehen: dann ein Bit weiter (betrifft rund 1 von 60)
function besucherLos(w,g,d,h){return !AP7_AUS&&g>=STADT_G&&gsTag((h>>>8)&0x1fff,d,GS_FENSTER+2,GS_FENSTER+12)>=0?(h^(1<<20))>>>0:h}
function anzahl(q,h){return((q/1000)|0)+((h%1000)<q%1000?1:0)}

// ── Reisen eines Orts für den Tag d (Aufruf zur Zeit t) ──
function ort(z,w,k,d,t){var n0=z.rei.n,neu=0;
 erzeuge(w,k,d,function(gi,ziel,h){if(z.rei.n>=MAX_N)return;
  var ab=abfahrt(t,h),i=RS().anlegen(z,k,ziel,GR[gi].p,ab,wer(k,gi,0,h>>>8),false);if(i>=0){z.rei.info[i]|=GRUND_BIT;neu++;if(z.rei.so&&SO())SO().begleit(z,k,ziel,gi,GR[gi].p,ab,h)}});   // LW2c: Abfahrt nach Tageszeit (Begleitschutz mit)   // N13c: Begleitschutz für Steuerzüge und reiche Karawanen
 z.rei.gr.zahl+=neu;if(!AP7_AUS)gaesteLos(z,w,k,d,t);return z.rei.n-n0}   // AP7: Gastschulen
// Alle Reisen, die der Ort k am Tag d anlegt: f(Grund, Ziel, Loszahl h) in fester Reihenfolge, das Los der Reise ist h>>>8 (13 Bit). Nur Rechnung (MV1 fragt damit voraus)
function erzeuge(w,k,d,f){var g=gr_(w,k),h0=zz(w.seed,k,d^0x7e15);
 function los(gi,ziel,h){if(ziel<0||ziel===k||ziel>=w.nO)return;f(gi,ziel,h)}
 for(var gi=0;gi<GR.length;gi++){var R=GR[gi],h=mix(h0+Math.imul(gi+1,0x632be5ab)),j,n,v;
  if(gi===0)handel(w,k,g,h,function(ziel,hh){los(0,ziel,hh)});   // LW3a: Nah- und Fernhandel
  else if(gi===1){n=anzahl(R.je[g],h);if(!n)continue;v=nah(w,k,0);for(j=0;j<n&&v>=0;j++)los(gi,v>>3,mix(h+j))}
  else if(gi===2){if(d%R.alle!==zz(w.seed,k,0x7a8)%R.alle)continue;los(gi,sitzVon(w,k),h);los(gi,oberSitz(w,k),mix(h^0x11))}
  else if(gi===3){if(g>=ARENA_G)continue;v=nah(w,k,1);if(v<0)continue;n=anzahl(Math.floor(R.je[g]/Math.max(1,v&7)),h);for(j=0;j<n;j++)los(gi,v>>3,besucherLos(w,g,d,mix(h+j)))}   // AP7: Los
  else if(gi===4){v=nah(w,k,2);if(v<0)continue;n=anzahl(R.je[g]*(d%R.fest===0?R.festMal:1),h);for(j=0;j<n;j++)los(gi,v>>3,mix(h+j))}
  else if(gi===5){los(gi,oberSitz(w,k),h);if(d%R.alle===zz(w.seed,k,0x9b1)%R.alle)los(gi,sitzVon(w,k),mix(h^0x22))}
  else{n=anzahl(R.je[g],h);if(!n)continue;var N=w.N,deg=N.ab[k+1]-N.ab[k];v=nah(w,k,0);
   for(j=0;j<n;j++){var hv=mix(h+j);if(hv&1&&v>=0)los(gi,v>>3,hv);else if(deg)los(gi,N.zu[N.ab[k]+(hv>>>1)%deg],hv)}}}}

// N15b: Handels- und Versorgungsfahrten (Grund 0 und 1) eines Orts am Tag d für den Marktkern, ohne Weltkern: genau dieselbe Formel, dieselben Ziele und Lose
// wie ort() (Test at3-n15b vergleicht). w = weltFuer(seed, A) bei gesetztem Netz (reisen.netzSetzen). out: flache Liste [Grund, Ziel, Los]*; Rückgabe Zahl der Fahrten.
function weltFuer(seed,A){return welt({wg:{ans:A,seed:seed>>>0}})}
function fahrten(w,k,d,out){var g=gr_(w,k),h0=zz(w.seed,k,d^0x7e15),m=0;out.length=0;
 function f(gi,ziel,h){if(ziel<0||ziel===k||ziel>=w.nO)return;out.push(gi,ziel,h);m++}
 for(var gi=0;gi<2;gi++){var R=GR[gi],h=mix(h0+Math.imul(gi+1,0x632be5ab)),n,j;
  if(gi===0){handel(w,k,g,h,function(ziel,hh){f(0,ziel,hh)});continue}   // LW3a: Nah- und Fernhandel wie in ort()
  n=anzahl(R.je[g],h);if(!n)continue;var v=nah(w,k,0);for(j=0;j<n&&v>=0;j++)f(1,v>>3,mix(h+j))}
 return m}
// Je Tick (aus reisen.schritt, vor den Ereignissen): Orte des Zeitfensters für die Ticks seit dem letzten Aufruf
function schritt(z){var g=z.rei,gr=g.gr;if(!gr||!z.wg||!z.wg.ans||!RS().netzWeltkern(z))return;var w=welt(z),nO=w.nO;
 if(z.tick-gr.bis>TAG)gr.bis=z.tick-1;
 for(var t=gr.bis+1;t<=z.tick;t++){var s=t%TAG,d=(t/TAG)|0,a=Math.floor(nO*s/TAG),b=Math.floor(nO*(s+1)/TAG);for(var k=a;k<b&&g.n<MAX_N;k++)ort(z,w,k,d,t)}
 gr.bis=z.tick}
// Nach der Ankunft (aus reisen.ankunft): Hinreise → Aufenthalt, dann Rückreise heim; Rückreise → wieder daheim
function ankunft(z,ziel,w0,p,h){var d=dekod(w0);if(d.grund===MARKT){var MR=MRM();if(MR)MR.ankunft(z,ziel,w0,p);return}if(d.rueck)return;var R=GR[d.grund]||GR[0],r=R.rast[0]+(mix(h)%(R.rast[1]-R.rast[0]));
 if(LW2C){var e=z.tick+r,u=Math.floor(e/TAG)*TAG+tagzeit(mix(h^0x2c2d));if(u<z.tick+R.rast[0])u+=TAG;r=u-z.tick}   // LW2c: Rückreise zur Abfahrtszeit am Tag, an dem die Rast endet
 if(d.grund===3){var gs=istGast(welt(z),w0,ziel,z.tick);if(gs)r=Math.max(gsHeim(W,gs.k,gs.s,gs.tag)-z.tick,250)}   // AP7: Gastschule bricht nach den Kämpfen auf
 var hl=z.rei.hl;if(hl&&d.grund<=1&&hl.length<HL_MAX)hl.push(d.heim,d.grund,d.los,ziel,z.tick,z.tick+r);   // N15b2c: echte Ankunft und Rast an den Marktkern (weltkern.js sendet, nicht im Spielstand)
 var i=RS().anlegen(z,ziel,d.heim,p,z.tick+r,w0|RUECK,false);if(i>=0)z.rei.info[i]|=GRUND_BIT}
// Keine Route für Karren oder Karawane (nur Pfade): dieselbe Person geht zu Fuß (Packesel, Kiepe), Abfahrt wie geplant
function ohneRoute(z,von,nach,p,w0,ab){if(((w0>>>15)&7)===MARKT){var MR=MRM();if(MR)MR.ohneRoute(z,von,nach,w0,ab);return}var i=RS().anlegen(z,von,nach,0,ab,w0,false);if(i>=0)z.rei.info[i]|=GRUND_BIT}
function befehl(z,w){var g=z.rei;if(w.an){if(!g.gr)g.gr={seit:z.tick,bis:z.tick-1,zahl:0}}else g.gr=null}

// ── Wo ist eine Person? Zustand einer Reise (Platz i) ──
// zu: 'bald' (noch daheim, bricht auf), 'weg' (unterwegs zum Ziel), 'gast' (am Ziel), 'heim' (unterwegs nach Hause); ort = wo sie ist oder wohin sie geht
function zustand(z,i){var g=z.rei,inf=g.info[i];if(!(inf&GRUND_BIT))return null;var S=RS(),s=(inf>>2)&3,von,nach,d=dekod(g.wer[i]);if(!s)return null;
 if(s===S.ROUTE){von=g.ro[i];nach=g.an[i]}else{var r=g.ro[i];von=g.pool[g.rOff[r]];nach=g.pool[g.rOff[r]+g.rN[r]-1]}
 var zu=d.rueck?(s===S.UNTERWEGS?'heim':'gast'):(s===S.UNTERWEGS?'weg':'bald');
 return{platz:i,heim:d.heim,grund:d.grund===MARKT?'market':GRUENDE[d.grund],gi:d.grund,los:d.los,zu:zu,von:von,nach:nach,ab:g.ab[i],an:s===S.ROUTE?-1:g.an[i]}}
// Person der Reise im Ort O (stadtleute.aufbau): aus dem Los eine Person des passenden Zweigs (Leiter, Vorarbeiter oder Arbeiter), sonst irgendwer außer dem Chef
function person(O,gi,los){var C=O._rg||(O._rg=[]),L=C[gi];
 if(!L){var pre=ZWEIG[gi];L=[];for(var q=0;q<O.geb.length;q++)if(pre&&O.geb[q].zweig.indexOf(pre)===0)L.push(q);if(!L.length)for(q=0;q<O.geb.length;q++)L.push(q);
  var sum=0,cum=[];L.forEach(function(q){sum+=1+O.geb[q].vor+O.geb[q].arb;cum.push(sum)});L={geb:L,cum:cum,sum:sum};C[gi]=L}
 if(!L.sum)return O.n>1?1:0;var x=mix(Math.imul(los+1,0x2545f491)^Math.imul(gi+1,0x9e3779b9))%L.sum,a=0,b=L.cum.length-1;
 while(a<b){var m=(a+b)>>1;if(L.cum[m]>x)b=m;else a=m+1}var gb=O.geb[L.geb[a]],o=x-(a?L.cum[a-1]:0);
 return o===0?gb.kopf:o<=gb.vor?gb.f0+o-1:gb.ab+(o-1-gb.vor)}
// Alle Reisenden aus Ort O, die gerade nicht daheim sind (oder gleich aufbrechen): Map Nummer → Zustand
function abwesend(z,O){var M=new Map(),g=z.rei;if(!g)return M;for(var i=0;i<g.hoch;i++){if(!(g.info[i]&GRUND_BIT)||(g.wer[i]&0x7fff)!==O.k)continue;
  var e=zustand(z,i);if(!e)continue;e.nr=person(O,e.gi,e.los);var alt=M.get(e.nr);if(!alt||(alt.zu==='bald'&&e.zu!=='bald')||(e.gi===MARKT&&alt.gi!==MARKT&&e.zu!=='bald'))M.set(e.nr,e)}return M}   // MV1: wer am Markt ist, ist am Markt
// Gäste am Ort k (am Ziel angekommen, Rückreise wartet): Liste der Zustände (ohne Person; die braucht den Heimatort)
function gaeste(z,k){var L=[],g=z.rei;if(!g)return L;for(var i=0;i<g.hoch;i++){if(!(g.info[i]&GRUND_BIT)||!(g.wer[i]&RUECK))continue;var e=zustand(z,i);if(e&&e.gi!==MARKT&&e.zu==='gast'&&e.von===k)L.push(e)}return L}
// Zahlen für die Ortsinfo: je Grund weg (unterwegs oder zu Gast woanders), zu Gast hier, auf dem Weg hierher
function zahlen(z,k){var g=z.rei,o={weg:{},gast:{},kommen:{},wegN:0,gastN:0,kommenN:0};if(!g)return o;
 for(var i=0;i<g.hoch;i++){if(!(g.info[i]&GRUND_BIT))continue;var e=zustand(z,i);if(!e)continue;var n=e.grund;
  if(e.heim===k&&e.zu!=='bald'){o.weg[n]=(o.weg[n]||0)+1;o.wegN++}
  if(e.gi===MARKT)continue;   // MV1: Ziel ist der Markt am Ludus, nicht dieser Ort
  if(e.zu==='gast'&&e.von===k){o.gast[n]=(o.gast[n]||0)+1;o.gastN++}
  if(e.zu==='weg'&&e.nach===k){o.kommen[n]=(o.kommen[n]||0)+1;o.kommenN++}}
 return o}
// N15b2a: Händler am Ort k (Handel und Versorgung): kommen = unterwegs hierher (hin oder heim), gehen = brechen hier auf oder sind von hier unterwegs.
// Je Liste höchstens max, nach Ankunft bzw. Abfahrt. Eintrag {heim, gi, los, rueck, ab, an, von, nach, zu}; schl: flach [heim, Grund, Los, Rück, Abfahrt, von, nach]* für den Marktkern (handel.ladung)
function handelOrt(z,k,max){var g=z.rei,K=[],W=[];max=max||12;if(!g)return{kommen:K,gehen:W,schl:[]};
 for(var i=0;i<g.hoch;i++){if(!(g.info[i]&GRUND_BIT)||((g.wer[i]>>>15)&7)>1)continue;var e=zustand(z,i);if(!e)continue;
  var x={heim:e.heim,gi:e.gi,los:e.los,rueck:e.zu==='gast'||e.zu==='heim',ab:e.ab,an:e.an,von:e.von,nach:e.nach,zu:e.zu,platz:i,kenn:g.kenn?g.kenn[i]:0};   // N10d2b: platz/kenn für verkehr.info
  if(e.nach===k&&(e.zu==='weg'||e.zu==='heim'))K.push(x);else if(e.von===k)W.push(x)}
 K.sort(function(a,b){return a.an-b.an||a.heim-b.heim});W.sort(function(a,b){return a.ab-b.ab||a.heim-b.heim});
 var nK=K.length,nW=W.length;K=K.slice(0,max);W=W.slice(0,max);var S=[];K.concat(W).forEach(function(x){S.push(x.heim,x.gi,x.los,x.rueck?1:0,x.ab,x.von,x.nach)});
 return{kommen:K,gehen:W,nKommen:nK,nGehen:nW,schl:S}}
function zaehler(z){var g=z.rei,o={an:!!(g&&g.gr),zahl:g&&g.gr?g.gr.zahl:0,je:{}};if(!g)return o;
 for(var i=0;i<g.hoch;i++)if(g.info[i]&GRUND_BIT){var n=GRUENDE[(g.wer[i]>>>15)&7]||'market';o.je[n]=(o.je[n]||0)+1}return o}
// Spielstand (in reisen.stand): [seit, bis, zahl]
function stand(gr){return gr?[gr.seit,gr.bis,gr.zahl]:null}
function ausStand(a){if(a==null)return undefined;if(!Array.isArray(a)||a.length!==3||!G(a[0],0,2147483647)||!G(a[1],-1,2147483647)||!G(a[2],0,4294967295))return null;return{seit:a[0],bis:a[1],zahl:a[2]}}

var RG={LW2C:LW2C,ABFAHRT:ABFAHRT,tagzeit:tagzeit,abfahrt:abfahrt,weltFuer:weltFuer,fahrten:fahrten,groesse:function(w,k){return gr_(w,k)},MARKT:MARKT,RUECK:RUECK,gastspiel:gastspiel,istGast:istGast,erzeuge:erzeuge,GRUENDE:GRUENDE,GR:GR,TAG:TAG,MAX_N:MAX_N,GRUND_BIT:GRUND_BIT,ZWEIG:ZWEIG,wer:wer,dekod:dekod,schritt:schritt,ankunft:ankunft,ohneRoute:ohneRoute,befehl:befehl,
 zustand:zustand,person:person,handelOrt:handelOrt,abwesend:abwesend,gaeste:gaeste,zahlen:zahlen,zaehler:zaehler,stand:stand,ausStand:ausStand,schrein:function(z,k){return schrein(welt(z),k)},_welt:function(){return W}};
if(typeof module!=='undefined'&&module.exports)module.exports=RG;else root.AT3REISEGRUND=RG;
})(typeof self!=='undefined'?self:this);
