// WAS DIE DATEI TUT: Einzelbau aus dem Parkbericht (Schritt N12fb, Teil fba; AT3_NEUAUSRICHTUNG.md 3.4 „Parkbericht“, „Vorschläge“). Klagen die Besucher über Hunger,
// Durst oder die Latrine (parkbericht.js), schlägt der Baumeister am Plantisch ein einzelnes Gebäude vor. Hier die Rechnung im Weltkern:
// (1) Anfrage „einzel“ sucht den Standort am Park: Gelände um den Bedarfsort (Arena, sonst Mitte des Komplettbaus) wie der Komplettbau (komplettbau.js gelaende),
// für jedes vorhandene Wegfeld und jede Drehung wird das Gebäude so gelegt, dass seine Theke bzw. Tür an diesem Weg liegt, und mit den Gebäuderegeln
// (gebaeuderegeln.js plan/pruefen: Theke am normalen Weg, keine Warteschlange, Durchgang frei) und der Boden-/Leute-Prüfung (komplettbau.js pruefen) geprüft;
// der nächste gültige Platz gewinnt. „Find another location“ sperrt gezeigte Flächen (nicht), „Place manually“ legt das Gebäude um ein angetipptes Feld (hand).
// (2) Erst der Befehl ebBauen baut: prüft alles noch einmal gegen die dann aktuelle Welt, zieht den Preis ab (1 je Feld wie bau.js), sperrt die Fläche und hängt
// das Gebäude an den Komplettbau an (z.kb.bauten); bauen, Bauarbeiter, Material, Baustellenbild, Spielstand und Bild übernimmt dann komplettbau.js unverändert.
// Der Vorschlag im Parkbericht fällt dabei weg (AT3PARKBERICHT.weg). Befehl pbWeg: Vorschlag ablehnen (Pause über letzt wie bisher).
// Bedarf mit laufenden Aufträgen: laeuft(z) zählt Buden je Gruppe, die im Komplettbau noch im Bau sind (parkbericht.js schlägt dann nichts Zweites vor).
// Kerne: nur Weltkern, Anfrage einmal je Knopfdruck (Rahmen RAHMEN × RAHMEN Felder, je Wegfeld 4 Drehungen, Gebäude höchstens 6 × 6), Befehl prüft ein Gebäude.
// Nichts wächst mit der Welt (Regel 14). Voraussetzung: Komplettbau Stufe 1 ist bestätigt (sonst Antwort „no_park“, dann führt der Vorschlag zum First Loop).
// Notausschalter ?n12fb=0 (Anfrage „aus“, Befehle abgelehnt). Alle Zahlen sind Vorschläge (Regel 11). Wiederverwendet: Gelände, Prüfung, Baufolge und Bilder aus
// komplettbau.js (N12e1/N12e2a/N12e2c), Regeln aus gebaeuderegeln.js (N12ca), Vorschlagsliste aus parkbericht.js (N12g2).
// N12k2b: ebenso die Rennbahn „racetrack“ (Dog Track 12 × 36, Notausschalter ?n12k2b=0). N12i1b: auch die Attraktion „park-theatre“ nach der Erfindung (suchenAttr/bauenAttr unten: Tor zur Straße, gerade Schlange zum Eingangshäuschen, Weg zum Ausgangshäuschen).
(function(root){
'use strict';
var ST=64, WX=ST*9600, WY=ST*4800, FREI=0, WEG=1, SCHLANGE=2, BELEGT=3, AUSSEN=4;
var RAHMEN=72, MAX_REL=root.location&&/[?&]n12d2b3=0/.test(root.location.search||'')?511:2047, MAX_NICHT=6, MAX_BAUTEN=32, RAUM0=0x2000000, MAX_MELD=8;
var AUS=!!(root.location&&/[?&]n12fb=0/.test(root.location.search||''));
function req(f){return typeof module!=='undefined'&&module.exports?require(f):null}
function KB(){return root.AT3KOMPLETT||req('./komplettbau.js')}
function BAU(){return root.AT3BAU||req('./bau.js')}
function GR(){return root.AT3REGELN||req('./gebaeuderegeln.js')}
function PB(){return root.AT3PARKBERICHT||req('./parkbericht.js')}
function um(X){X%=WX;return X<0?X+WX:X}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function rel(X,x0){var d=X-x0;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;return d}
// Gruppen für den Bedarf (wie daten/einzelbau.json; hier fest, damit parkbericht.js ohne Daten zählen kann)
var GRUPPE={'stall-porridge':'essen','stall-fish':'essen','stall-sausage':'essen','stall-pie':'essen','stall-roast':'essen','stall-exotic':'essen',
 'stall-beer':'trinken','stall-wine':'trinken','stall-water':'trinken','public-latrine':'latrine'};
// N15e3b: Buden ohne Bedarfsgruppe, die der Plantisch trotzdem als Einzelbau anbietet (Apotheke, apothekebude.js); Notausschalter ?n15e3b=0
var BUDE_X=root.location&&/[?&]n15e3b=0/.test(root.location.search||'')?{}:{'apothecary-stall':1};
if(!(root.location&&/[?&](n15e4c|n15e3b?)=0/.test(root.location.search||'')))BUDE_X['vice-tent']=1;      // N15e4c: Vice Tent (vicezelt-ui.js), ?n15e4c=0
// B4: Ludus-Betriebsgebäude mit einer Tür am Weg (ludusbauten.js): eins je Park, größerer Rahmen RAHMEN_L, weil 8 × 9 Felder neben dem Ring selten frei sind; Notausschalter ?b4=0
var LUDUS=root.location&&/[?&]b4=0/.test(root.location.search||'')?{}:{'training-yard':1,'infirmary':1,'waffenkammer':1,'cells':1},RAHMEN_L=144,ZUWEG_T=24;
// Liegt neben den Parkwegen kein Platz frei, führt ein kurzer Zuweg (Kiesweg, Nebenweg, höchstens ZUWEG_T Felder, 1 Gold je Feld) vom nächsten Parkweg zur Tür (w.wege wie bei den Attraktionen).
// Buden im Park (fertig) und im Bau, je Gruppe. Für parkbericht.js (Überlast je Bude, kein zweiter Vorschlag während des Baus)
function buden(z){var r={essen:0,trinken:0,latrine:0,bau:{essen:0,trinken:0,latrine:0}},k=z&&z.kb;if(AUS||!k)return r;
 k.bauten.forEach(function(b){var g=GRUPPE[b.id];if(!g)return;if(b.fertig)r[g]++;else r.bau[g]++});return r}

// ── Standortsuche (reine Rechnung, ändert nichts). d = {id, x, y, nicht:[[X,Y,w,h]…], sperr:[…], hand:[X,Y]|null}; D = {R (gebaeuderegeln.json), KAT (Katalog)} ──
function katalog(KAT,id){for(var i=0;i<KAT.length;i++)if(KAT[i].id===id)return KAT[i];return null}
function suchen(z,d,D){var k=z.kb;if(!k||!k.stufe)return{grund:'no_park'};var g=katalog(D.KAT,d.id);if(g&&ATTR[d.id]&&!AUS_A)return suchenAttr(z,d,D,g);if(!g||!(GRUPPE[d.id]||BUDE_X[d.id]||LUDUS[d.id]))return{grund:'unknown'};if(LUDUS[d.id]&&k.bauten.some(function(b){return b.id===d.id}))return{grund:'already'};
 var r=GR().regel(D.R,d.id,g.zugang);if(!r)return{grund:'unknown'};if(LUDUS[d.id])r.liefer='tuer';      // B4: Lieferung durch die Tür, kein zweiter Weg hinten nötig
 var hand=Array.isArray(d.hand)&&d.hand.length===2&&G(d.hand[0],0,WX-1)&&G(d.hand[1],0,WY-1)?d.hand:null,mx=hand?hand[0]:d.x,my=hand?hand[1]:d.y;
 var RG=LUDUS[d.id]?RAHMEN_L:RAHMEN,gel=KB().gelaende(z,mx,my,RG,RG,(d.sperr||[]).concat(d.nicht||[]),null),W=gel.w,H=gel.h;
 function feld(x,y){if(x<0||y<0||x>=W||y>=H)return AUSSEN;var c=gel.g[y*W+x];return c>AUSSEN?BELEGT:c}
 function flach(p){var a=255,b=0,HO=gel.hoch||gel.erd;for(var i=0;i<p.felder.length;i++){var q=p.felder[i][1]*W+p.felder[i][0],e=gel.erd[q],f=HO[q];if(e<a)a=e;if(f>b)b=f}return b-a<=1}      // SB3: höchste Ecke aus hoch wie komplettbau.js pruefen
 var cx=rel(mx,gel.x0),cy=my-gel.y0,best=null,bd=1e9,fb=null,dreh,i;
 function nimm(p,e){var c=p.x+(p.w>>1),c2=p.y+(p.h>>1),dd=Math.abs(c-cx)+Math.abs(c2-cy)+(e.hinweise.length?6:0);if(dd<bd){bd=dd;best={p:p,e:e}}}
 var NP=null;if(LUDUS[d.id]){NP=new Set();for(i=0;i+1<k.wege.length;i+=2){var nx=rel(k.wege[i],gel.x0),ny=k.wege[i+1]-gel.y0;if(nx>=0&&ny>=0&&nx<W&&ny<H)NP.add(ny*W+nx)}}      // B4: Tür nur an Wegen des Parks, nicht an Trampelpfad oder Landstraße
 if(hand){for(dreh=0;dreh<4;dreh++){var ph=GR().plan(r,cx-((dreh&1?r.h:r.w)>>1),cy-((dreh&1?r.w:r.h)>>1),dreh),eh=GR().pruefen(ph,feld);
   if(eh.ok&&flach(ph))nimm(ph,eh);else if(!fb)fb={p:ph,e:eh}}}
 else for(dreh=0;dreh<4;dreh++){var v=GR().plan(r,0,0,dreh).vor[0];
  for(i=0;i<W*H;i++){if(gel.g[i]!==WEG||(NP&&!NP.has(i)))continue;var p=GR().plan(r,(i%W)-v[0],((i/W)|0)-v[1],dreh);if(p.x<0||p.y<0||p.x+p.w>W||p.y+p.h>H)continue;
   var e=GR().pruefen(p,feld);if(e.ok&&flach(p))nimm(p,e)}}
 var zw=null;if(!best&&LUDUS[d.id]&&!hand)zuTuer();
 function zuTuer(){var N=W*H,dist=new Int16Array(N).fill(-1),von=new Int32Array(N).fill(-1),Q=[],a,q,j,K=[],DX=[1,-1,0,0],DY=[0,0,1,-1];
  for(a=0;a<N;a++)if(gel.g[a]===WEG&&NP.has(a)){dist[a]=0;Q.push(a)}
  for(a=0;a<Q.length;a++){q=Q[a];if(dist[q]>=ZUWEG_T)continue;for(j=0;j<4;j++){var x1=q%W+DX[j],y1=((q/W)|0)+DY[j],q1=y1*W+x1;if(x1<0||y1<0||x1>=W||y1>=H||dist[q1]>=0||gel.g[q1]!==FREI)continue;dist[q1]=dist[q]+1;von[q1]=q;Q.push(q1)}}
  for(dreh=0;dreh<4;dreh++){var p0=GR().plan(r,0,0,dreh),v=p0.vor[0];Q.forEach(function(q){if(!dist[q])return;var x=q%W-v[0],y=((q/W)|0)-v[1];if(x<0||y<0||x+p0.w>W||y+p0.h>H)return;
    K.push([x,y,dreh,q,Math.abs(x+(p0.w>>1)-cx)+Math.abs(y+(p0.h>>1)-cy)+dist[q]*2])})}
  K.sort(function(a,b){return a[4]-b[4]});
  for(a=0;a<K.length&&!best;a++){var c=K[a],p=GR().plan(r,c[0],c[1],c[2]),frei=p.felder.every(function(f){return feld(f[0],f[1])===FREI});if(!frei||!flach(p))continue;
   var L=[],drin=new Set(p.felder.map(function(f){return f[1]*W+f[0]})),ok=true;for(q=c[3];dist[q]>0;q=von[q]){if(drin.has(q)){ok=false;break}L.push(q)}if(!ok)continue;
   var S=new Set(L),e=GR().pruefen(p,function(x,y){return S.has(y*W+x)?WEG:feld(x,y)});if(e.ok){best={p:p,e:e};zw=L}}}
 var nimmt=best||fb;if(!nimmt)return{grund:hand?'no_fit':'no_space'};
 var P=nimmt.p,X=um(gel.x0+P.x),Y=gel.y0+P.y,x=rel(X,k.x0),y=Y-k.y0,vor=P.vor.map(function(q){return[um(gel.x0+q[0]),gel.y0+q[1]]});
 var w={id:d.id,art:g.zugang,x:x,y:y,w:P.w,h:P.h,dreh:P.dreh,vor:vor,pb:G(d.pb,0,2147483647)?d.pb:0};if(zw){w.wege=[];zw.forEach(function(q){w.wege.push(rel(um(gel.x0+q%W),k.x0),gel.y0+((q/W)|0)-k.y0,130)})}var pr=pruefen(z,w);
 if(pr.ok&&!best)pr={ok:false,grund:nimmt.e.fehler.length?nimmt.e.fehler[0].grund:'too_steep'};
 return{bau:w,pruef:pr,gold:z.bau?z.bau.gold:BAU().START_GOLD,X:X,Y:Y,name:g.name,hand:hand?1:0}}

// ── Gegen die aktuelle Welt prüfen (ändert nichts): Fläche (Boden, Hang, Geschütztes, Leute: komplettbau.js), Vorfelder auf normalem Weg, Rahmen des Komplettbaus ──
// Spielbarkeit 4: Grenze wächst über Grand Circuit wie in komplettbau.js (N12d2b3), bis Stufe 4 unverändert 32; sonst ab Stufe 6 (36 Bauten) jeder Einzelbau park_full
function maxBauten(k){return MAX_BAUTEN*Math.max(1,(k.stufe|0)-3)}
function pruefen(z,w){var k=z.kb;if(!k||!k.stufe)return{ok:false,grund:'no_park'};if(!G(w.x,0,MAX_REL)||!G(w.y,0,MAX_REL)||w.x+w.w>MAX_REL||w.y+w.h>MAX_REL)return{ok:false,grund:'too_far'};
 if(k.bauten.length>=maxBauten(k))return{ok:false,grund:'park_full'};var B=BAU(),C=new Map(),i,ZW=w.wege||[],neu=new Set(),an=!ZW.length;
 for(i=0;i<ZW.length;i+=3){var zx=um(k.x0+ZW[i]),zy=k.y0+ZW[i+1];if(B.wegTyp(z,zx,zy,C)||B.wegAt(z,zx,zy))return{ok:false,grund:'occupied',x:zx,y:zy};neu.add(zy*WX+zx);      // B4: Zuweg zur Tür
  if(!an)an=[[1,0],[-1,0],[0,1],[0,-1]].some(function(q){var t0=B.wegTyp(z,um(zx+q[0]),zy+q[1],C);return !!t0&&t0!==5})}
 if(!an)return{ok:false,grund:'door_blocked'};
 for(i=0;i<w.vor.length;i++){if(neu.has(w.vor[i][1]*WX+w.vor[i][0]))continue;var t=B.wegTyp(z,w.vor[i][0],w.vor[i][1],C);if(t===5)return{ok:false,grund:'stall_has_queue',x:w.vor[i][0],y:w.vor[i][1]};
  if(!t)return{ok:false,grund:w.art==='tuer'?'door_blocked':'counter_not_on_path',x:w.vor[i][0],y:w.vor[i][1]}}
 return KB().pruefen(z,{x0:k.x0,y0:k.y0,wege:ZW,bauten:[{id:w.id,art:w.art,x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:null,aus:null}]})}      // belegt, Hang, Geschütztes, Leute

// ── N12i1b: Attraktion als Einzelbau (Theater nach der Erfindung). Das Gebäude steht mit dem Tor zur Straße; vom Feld vor Tür IN führt eine gerade Warteschlange
// (Queue Path) bis zum Eingangshäuschen, vom Feld vor Tür OUT daneben ein normaler Weg (Kiesweg, Nebenweg) bis zum Ausgangshäuschen; beide Häuschen stehen
// direkt an einem fertigen Weg des Parks (kein Dienstweg, keine Schlange), so wie gebaeuderegeln.js muster() es vorzeichnet (Regel 20). Gesucht wird wie bei den
// Buden: jedes Parkwegfeld im Rahmen × 4 Drehungen × Schlangenlänge LMIN…LMAX, schnelle Feldprüfung, dann die besten Kandidaten mit gebaeuderegeln.js pruefen
// (Tor, Schlange zum Tor, Weg vom Tor, Häuschen an der Straße), Ebenheit und komplettbau.js pruefen (Boden, Hang, Geschütztes, Leute, Preis). Längere Schlange
// zählt besser (Strafe je fehlendes Feld). Notausschalter ?n12i1b=0 (Theater nicht als Einzelbau). Zahlen sind Vorschläge (Regel 11).
var ATTR={'park-theatre':1,'racetrack':1,'fighting-pit':1,'hall-of-dead':1,'menagerie':1,'beastrium':1,'massage':1,'arena-bath':1,'slave-market':1},      // N12k6: Sklavenmarkt (sklavenmarkt.js)
      // N12k1b: Kampfgrube als Einzelbau · N12k5b: Hall of the Fallen · N12k3b: Menagerie und Beastrium (tierschau.js) · N12k4b: Oil & Massage und Arena Baths (bad.js)
 LMIN=4, LMAX=12, RAHMEN_A=96, RAHMEN_R=144, PRUEF_A=24, AUS_A=!!(root.location&&/[?&]n12i1b=0/.test(root.location.search||''));
function geom(r,dreh,L){var p=GR().plan(r,0,0,dreh),o=[p.tor.einVor[0]-p.tor.ein[0],p.tor.einVor[1]-p.tor.ein[1]],q=[],w=[],i;
 for(i=0;i<L;i++){q.push([p.tor.einVor[0]+o[0]*i,p.tor.einVor[1]+o[1]*i]);w.push([p.tor.ausVor[0]+o[0]*i,p.tor.ausVor[1]+o[1]*i])}
 return{p:p,o:o,L:L,q:q,w:w,ein:[p.tor.einVor[0]+o[0]*L,p.tor.einVor[1]+o[1]*L],aus:[p.tor.ausVor[0]+o[0]*L,p.tor.ausVor[1]+o[1]*L],
  a1:[p.tor.einVor[0]+o[0]*(L+1),p.tor.einVor[1]+o[1]*(L+1)],a2:[p.tor.ausVor[0]+o[0]*(L+1),p.tor.ausVor[1]+o[1]*(L+1)]}}
// SB20 (Spielbarkeit 3, 05.12.2026): Große Attraktionen fanden in Wüste und Steppe keinen Platz. Drei Änderungen (Notausschalter ?sb20=0 = wie vorher):
// (1) Rahmen über alle Parkwege (plus Rand RAND_A/RAND_R, höchstens SB20_MAX) statt nur RAHMEN_A/RAHMEN_R um die Mitte: am Hang oder neben einem See lag der Park
//     oft halb außerhalb, die Suche sah nur wenige Wegfelder. (2) Ebenheit (höchstens 1 Stufe über die Fläche, wie komplettbau.js pruefen) schon bei der
//     Vorauswahl: vorher füllten schiefe Plätze die PRUEF_A besten Kandidaten, dann kam ein roter Geist auf Fels oder Düne. (3) Liegt kein ebener Platz direkt
//     am Parkweg, darf ein kurzer Zuweg (normaler Weg, höchstens ZUWEG Felder) vom nächsten Parkweg zu den Häuschen führen (Suche über eine Breitensuche ab allen
//     Parkwegen, Summenfläche für belegte Felder, Ebenheit nur für die besten). Zuweg kostet wie jeder Weg 1 Gold je Feld und zählt beim Vergleich mit.
var RAND_A=30, RAND_R=52, SB20_MAX=420, ZUWEG=40, ZUWEG_L=[12,10,8,6,4], SB20=!(root.location&&/[?&]sb20=0/.test(root.location.search||''));
function suchenAttr(z,d,D,g){var k=z.kb,B=BAU();if(d.id==='racetrack'&&root.location&&/[?&]n12k2b=0/.test(root.location.search||''))return{grund:'off'};if(k.bauten.some(function(b){return b.id===d.id}))return{grund:'already'};
 var r=GR().regel(D.R,d.id,g.zugang);if(!r||r.zugang!=='tor')return{grund:'unknown'};
 var hand=Array.isArray(d.hand)&&d.hand.length===2&&G(d.hand[0],0,WX-1)&&G(d.hand[1],0,WY-1)?d.hand:null,mx=hand?hand[0]:d.x,my=hand?hand[1]:d.y;
 var RA=d.id==='racetrack'?RAHMEN_R:RAHMEN_A,gx=mx,gy=my,RW=RA,RH=RA,ii;
 if(SB20&&!hand&&k.wege.length){var bx0=0,by0=0,bx1=0,by1=0;for(ii=0;ii+1<k.wege.length;ii+=2){var rx=rel(k.wege[ii],mx),ry=k.wege[ii+1]-my;if(rx<bx0)bx0=rx;if(rx>bx1)bx1=rx;if(ry<by0)by0=ry;if(ry>by1)by1=ry}
  var RN=d.id==='racetrack'?RAND_R:RAND_A;gx=um(mx+((bx0+bx1)>>1));gy=my+((by0+by1)>>1);RW=Math.min(SB20_MAX,Math.max(RA,bx1-bx0+1+2*RN));RH=Math.min(SB20_MAX,Math.max(RA,by1-by0+1+2*RN))}      // SB20 (1): Mitte bleibt im Rahmen
 var gel=KB().gelaende(z,gx,gy,RW,RH,(d.sperr||[]).concat(d.nicht||[]),null),W=gel.w,H=gel.h,HO=gel.hoch||gel.erd,C=new Map();
 var NETZ=new Map();for(var i=0;i+1<k.wege.length;i+=2){var nx=rel(k.wege[i],gel.x0),ny=k.wege[i+1]-gel.y0,v0=B.wegAt(z,k.wege[i],k.wege[i+1]);      // Parkwege, auch noch im Bau (die Gebäude kommen nach den Wegen)
  if(nx>=0&&ny>=0&&nx<W&&ny<H&&v0)NETZ.set(ny*W+nx,(v0&7)===5?SCHLANGE:((v0>>6)&3)===3?BELEGT+1:WEG)}
 function feld(x,y){if(x<0||y<0||x>=W||y>=H)return AUSSEN;var n=NETZ.get(y*W+x);if(n!=null)return n>BELEGT?WEG:n;var c=gel.g[y*W+x];return c>AUSSEN?BELEGT:c}
 function strasse(x,y){return x>=0&&y>=0&&x<W&&y<H&&NETZ.get(y*W+x)===WEG}
 function frei(x,y){return feld(x,y)===FREI&&!NETZ.has(y*W+x)}
 function eben(p,x,y){var a=255,b=0;for(var j=0;j<p.felder.length;j++){var q=(y+p.felder[j][1])*W+x+p.felder[j][0];if(gel.erd[q]<a)a=gel.erd[q];if(HO[q]>b)b=HO[q]}return b-a<=1}
 var GE=[],dreh,L;for(dreh=0;dreh<4;dreh++)for(L=LMAX;L>=LMIN;L--)GE.push(geom(r,dreh,L));
 var cx=rel(mx,gel.x0),cy=my-gel.y0,K=[];
 var PX=rel(gel.x0,k.x0),PY=gel.y0-k.y0;      // N12k2b: Lage relativ zum Park muss 0 … MAX_REL bleiben (der große Rahmen der Rennbahn ragt über den Park hinaus)
 function imPark(x,y,w,h){return PX+x>=0&&PY+y>=0&&PX+x+w<=MAX_REL&&PY+y+h<=MAX_REL}
 function grundOk(e,x,y){var j,f;if(!imPark(x,y,e.p.w,e.p.h)||!imPark(x+e.ein[0],y+e.ein[1],1,1)||!imPark(x+e.aus[0],y+e.aus[1],1,1))return false;
  if(!frei(x+e.ein[0],y+e.ein[1])||!frei(x+e.aus[0],y+e.aus[1]))return false;
  for(j=0;j<e.L;j++){if(!frei(x+e.q[j][0],y+e.q[j][1])||!frei(x+e.w[j][0],y+e.w[j][1]))return false}return true}
 function versuch(e,x,y){var j,f;if(!grundOk(e,x,y))return;if(!strasse(x+e.a1[0],y+e.a1[1])||!strasse(x+e.a2[0],y+e.a2[1]))return;
  for(j=0;j<e.p.felder.length;j++){f=e.p.felder[j];if(!frei(x+f[0],y+f[1]))return}
  if(SB20&&!hand&&!eben(e.p,x,y))return;      // SB20 (2)
  var dd=Math.abs(x+(e.p.w>>1)-cx)+Math.abs(y+(e.p.h>>1)-cy)+(LMAX-e.L)*3;K.push({e:e,x:x,y:y,dd:dd})}
 GE.forEach(function(e){if(hand){versuch(e,cx-(e.p.w>>1),cy-(e.p.h>>1));return}
  for(var i=0;i<W*H;i++){if(NETZ.get(i)!==WEG)continue;versuch(e,(i%W)-e.a1[0],((i/W)|0)-e.a1[1])}});
 K.sort(function(a,b){return a.dd-b.dd});
 function auf(c){var e=c.e,x=c.x,y=c.y,M=new Map(),j;function m(p,v){M.set((y+p[1])*W+(x+p[0]),v)}
  e.q.forEach(function(p){m(p,SCHLANGE)});e.w.forEach(function(p){m(p,WEG)});m(e.ein,BELEGT);m(e.aus,BELEGT);
  if(c.zw)c.zw.forEach(function(q){M.set(q,WEG)});      // SB20 (3): Zuweg zählt als Weg vor den Häuschen
  var ff=function(X,Y){var v=M.get(Y*W+X);return v===undefined?feld(X,Y):v};
  var p=GR().plan(r,x,y,e.p.dreh),pr=GR().pruefen(p,ff,{ein:[x+e.ein[0],y+e.ein[1]],aus:[x+e.aus[0],y+e.aus[1]]});
  var a=255,b=0;for(j=0;j<p.felder.length;j++){var qq=p.felder[j][1]*W+p.felder[j][0];if(gel.erd[qq]<a)a=gel.erd[qq];if(HO[qq]>b)b=HO[qq]}
  if(pr.ok&&b-a>1)pr={ok:false,fehler:[{grund:'too_steep'}],hinweise:pr.hinweise};return pr}
 var best=null,erst=null;for(var n=0;n<K.length&&n<PRUEF_A&&!best;n++){var pr=auf(K[n]);if(pr.ok)best={c:K[n],e:pr};else if(!erst)erst={c:K[n],e:pr}}
 var nZ=0;if(SB20&&!best){var Z=zuwegSuchen();nZ=Z.length;for(n=0;n<Z.length&&!best;n++){pr=auf(Z[n]);if(pr.ok)best={c:Z[n],e:pr};else if(!erst&&hand)erst={c:Z[n],e:pr}}}
 // SB20 (3): Plätze mit Zuweg. Breitensuche ab allen Parkwegen über freie Felder (je Feld höchstens 1 Stufe, wie jeder Weg), Abstand höchstens ZUWEG.
 function zuwegSuchen(){var N=W*H,dist=new Int16Array(N).fill(-1),von=new Int32Array(N).fill(-1),Q=new Int32Array(N),qa=0,qe=0,q,DX=[1,-1,0,0],DY=[0,0,1,-1];
  NETZ.forEach(function(v,key){if(v===WEG){dist[key]=0;Q[qe++]=key}});
  while(qa<qe){q=Q[qa++];if(dist[q]>=ZUWEG)continue;var x0=q%W,y0=(q/W)|0;for(var t=0;t<4;t++){var x1=x0+DX[t],y1=y0+DY[t],q1=y1*W+x1;if(x1<0||y1<0||x1>=W||y1>=H||dist[q1]>=0||!frei(x1,y1))continue;dist[q1]=dist[q]+1;von[q1]=q;Q[qe++]=q1}}
  var S=new Int32Array((W+1)*(H+1)),x,y;for(y=0;y<H;y++){var zs=0;for(x=0;x<W;x++){zs+=frei(x,y)?0:1;S[(y+1)*(W+1)+x+1]=S[y*(W+1)+x+1]+zs}}      // Summenfläche der belegten Felder
  function belegt(x,y,w,h){return S[(y+h)*(W+1)+x+w]-S[y*(W+1)+x+w]-S[(y+h)*(W+1)+x]+S[y*(W+1)+x]}
  function d0(x,y){return x<0||y<0||x>=W||y>=H?-1:dist[y*W+x]}
  var GZ=GE.filter(function(e){return ZUWEG_L.indexOf(e.L)>=0}),R=[];
  if(hand)GZ.forEach(function(e){probe(e,cx-(e.p.w>>1),cy-(e.p.h>>1))});
  else for(var qi0=0;qi0<qe;qi0++){var a1=Q[qi0];if(dist[a1]<1)continue;GZ.forEach(function(e){probe(e,(a1%W)-e.a1[0],((a1/W)|0)-e.a1[1])})}
  function probe(e,x,y){var p=e.p,da=d0(x+e.a1[0],y+e.a1[1]),db=d0(x+e.a2[0],y+e.a2[1]);if(da<0||db<0||(da===0&&db===0))return;
   if(x<0||y<0||x+p.w>W||y+p.h>H||belegt(x,y,p.w,p.h))return;if(!grundOk(e,x,y))return;
   R.push({e:e,x:x,y:y,z:Math.min(da,db),dd:Math.abs(x+(p.w>>1)-cx)+Math.abs(y+(p.h>>1)-cy)+(LMAX-e.L)*3+Math.min(da,db)*2})}
  R.sort(function(a,b){return a.dd-b.dd});var out=[];
  for(var j=0;j<R.length&&out.length<PRUEF_A;j++){var c=R[j],e=c.e;if(!eben(e.p,c.x,c.y))continue;
   var A1=(c.y+e.a1[1])*W+c.x+e.a1[0],A2=(c.y+e.a2[1])*W+c.x+e.a2[0],st=dist[A1]<=dist[A2]?A1:A2,zw=[],ok=true,eig=new Set(),f;
   e.p.felder.forEach(function(f){eig.add((c.y+f[1])*W+c.x+f[0])});e.q.concat(e.w,[e.ein,e.aus]).forEach(function(f){eig.add((c.y+f[1])*W+c.x+f[0])});
   [A1,A2].forEach(function(a){if(dist[a]>0&&a!==st)zw.push(a)});
   for(f=st;dist[f]>0;f=von[f]){if(eig.has(f)||!imPark(f%W,(f/W)|0,1,1)){ok=false;break}zw.push(f)}
   if(!ok||!zw.length)continue;c.zw=zw;c.j=f;out.push(c)}
  return out}
 if(!best&&!erst&&hand){var e0=GE[0];erst={c:{e:e0,x:cx-(e0.p.w>>1),y:cy-(e0.p.h>>1)},e:{fehler:[{grund:'no_fit'}]}}}
 var nimmt=best||erst;if(!nimmt)return{grund:hand?'no_fit':'no_space'};
 var c=nimmt.c,E=c.e,X=um(gel.x0+c.x),Y=gel.y0+c.y,ox=rel(X,k.x0),oy=Y-k.y0,KL=B.KLASSE||{nebenweg:2},WB=2|((KL.nebenweg||2)<<6);
 function rp(q){return[ox+q[0],oy+q[1]]}
 var wege=[];E.q.forEach(function(q){wege.push(ox+q[0],oy+q[1],5)});E.w.forEach(function(q){wege.push(ox+q[0],oy+q[1],WB)});
 var anker=[rp(E.a1),rp(E.a2)];
 if(c.zw){c.zw.forEach(function(q){wege.push(ox+(q%W)-c.x,oy+((q/W)|0)-c.y,WB)});var J=[ox+(c.j%W)-c.x,oy+((c.j/W)|0)-c.y];anker=[J,J]}      // SB20 (3): Häuschen hängen über den Zuweg am Parkweg J
 var w={id:d.id,art:'attraktion',x:ox,y:oy,w:E.p.w,h:E.p.h,dreh:E.p.dreh,ein:rp(E.ein),aus:rp(E.aus),wege:wege,anker:anker,lang:E.L,pb:0},pr2=pruefenAttr(z,w);
 if(c.zw)w.zuweg=c.zw.length;
 if(pr2.ok&&!best)pr2={ok:false,grund:nimmt.e.fehler&&nimmt.e.fehler.length?nimmt.e.fehler[0].grund:'no_fit'};
 return{bau:w,pruef:pr2,gold:z.bau?z.bau.gold:B.START_GOLD,X:X,Y:Y,name:g.name,hand:hand?1:0,attr:1,kandidaten:K.length+nZ}}
// Gegen die aktuelle Welt prüfen: Häuschen an fertigem Parkweg (Anker), Wege und Gebäude frei (komplettbau.js pruefen: Boden, Hang, Geschütztes, Leute, Preis)
function pruefenAttr(z,w){var k=z.kb,B=BAU(),i;if(!k||!k.stufe)return{ok:false,grund:'no_park'};if(k.bauten.length>=maxBauten(k))return{ok:false,grund:'park_full'};
 if(k.bauten.some(function(b){return b.id===w.id}))return{ok:false,grund:'already'};
 if(w.x+w.w>MAX_REL||w.y+w.h>MAX_REL)return{ok:false,grund:'too_far'};
 var NETZ=new Set();for(i=0;i+1<k.wege.length;i+=2)NETZ.add(k.wege[i+1]*WX+k.wege[i]);
 for(i=0;i<w.anker.length;i++){var X=um(k.x0+w.anker[i][0]),Y=k.y0+w.anker[i][1],v=B.wegAt(z,X,Y);
  if(!NETZ.has(Y*WX+X)||!v||(v&7)===5||((v>>6)&3)===3)return{ok:false,grund:'house_not_at_street',x:X,y:Y}}
 var C=new Map();for(i=0;i<w.wege.length;i+=3){var X2=um(k.x0+w.wege[i]),Y2=k.y0+w.wege[i+1];if(B.wegTyp(z,X2,Y2,C)||B.wegAt(z,X2,Y2))return{ok:false,grund:'occupied',x:X2,y:Y2}}
 return KB().pruefen(z,{x0:k.x0,y0:k.y0,wege:w.wege,bauten:[{id:w.id,art:w.art,x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:w.ein,aus:w.aus}]})}
function bauenAttr(z,w,nr){var k=z.kb,B=BAU();if(AUS_A)return melde(z,nr,'off');if(!k||!k.stufe)return melde(z,nr,'no_park');
 var p=pruefenAttr(z,w);if(!p.ok)return melde(z,nr,p.grund,{id:w.id,x:p.x,y:p.y});if(!z.bau)z.bau=B.neu();if(p.kosten>z.bau.gold)return melde(z,nr,'no_gold',{id:w.id,kosten:p.kosten});
 var Lz=[],i,j;for(j=0;j<w.h;j++)for(i=0;i<w.w;i++)Lz.push(um(k.x0+w.x+i),k.y0+w.y+j);
 var raum=(B.RAUM_ANL|(RAUM0+k.n++))>>>0;B.anlageSchreiben(z,Lz,B.A_ANLAGE,raum);
 [w.ein,w.aus].forEach(function(q){B.anlageSchreiben(z,[um(k.x0+q[0]),k.y0+q[1]],B.A_HAUS,(B.RAUM_ANL|(RAUM0+k.n++))>>>0)});
 var e={id:w.id,art:'attraktion',x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:[w.ein[0],w.ein[1]],aus:[w.aus[0],w.aus[1]],raum:raum,ab:0,fertig:0,mat:B.kbMat&&B.kbMat()?1:0};
 if(e.mat)B.planAnlage(z,Lz.concat([um(k.x0+w.ein[0]),k.y0+w.ein[1],um(k.x0+w.aus[0]),k.y0+w.aus[1]]),0);
 var L=[],Wg=[];for(i=0;i<w.wege.length;i+=3){var X=um(k.x0+w.wege[i]),Y=k.y0+w.wege[i+1];L.push(X,Y,w.wege[i+2]);Wg.push(X,Y)}
 B.planWege(z,L,32);k.wege=k.wege.concat(Wg);k.offen+=Wg.length>>1;k.bauten.push(e);z.bau.gold-=p.kosten;
 return melde(z,nr,null,{id:w.id,kosten:p.kosten,felder:p.felder,wege:p.wege})}
function attrOk(w){return !!w&&typeof w==='object'&&!!ATTR[w.id]&&w.art==='attraktion'&&G(w.x,0,MAX_REL)&&G(w.y,0,MAX_REL)&&G(w.w,1,w.id==='racetrack'?36:16)&&G(w.h,1,w.id==='racetrack'?36:16)&&G(w.dreh,0,3)&&
 [w.ein,w.aus].every(function(q){return Array.isArray(q)&&q.length===2&&G(q[0],0,MAX_REL)&&G(q[1],0,MAX_REL)})&&Array.isArray(w.anker)&&w.anker.length===2&&w.anker.every(function(q){return Array.isArray(q)&&q.length===2&&G(q[0],0,MAX_REL)&&G(q[1],0,MAX_REL)})&&
 Array.isArray(w.wege)&&w.wege.length%3===0&&w.wege.length<=LMAX*6+(SB20?(ZUWEG+1)*3:0)&&w.wege.every(function(v,i){return i%3===2?(v===5||v===130):G(v,0,MAX_REL)})&&G(w.pb,0,2147483647)}

// ── Befehle ──
function vorOk(v){return Array.isArray(v)&&v.length>=1&&v.length<=12&&v.every(function(q){return Array.isArray(q)&&q.length===2&&G(q[0],0,WX-1)&&G(q[1],0,WY-1)})}
var ARTEN={ebBauen:function(w){if(w&&ATTR[w.id])return attrOk(w);return !!w&&typeof w==='object'&&typeof w.id==='string'&&!!(GRUPPE[w.id]||BUDE_X[w.id]||LUDUS[w.id])&&(w.art==='bude'||w.art==='tuer')&&G(w.x,0,MAX_REL)&&G(w.y,0,MAX_REL)&&
  G(w.w,1,LUDUS[w.id]?9:8)&&G(w.h,1,LUDUS[w.id]?9:8)&&G(w.dreh,0,3)&&vorOk(w.vor)&&(w.wege===undefined||(!!LUDUS[w.id]&&Array.isArray(w.wege)&&w.wege.length%3===0&&w.wege.length<=ZUWEG_T*3&&w.wege.every(function(v,i){return i%3===2?v===130:G(v,0,MAX_REL)})))&&G(w.pb,0,2147483647)},
 pbWeg:function(w){return !!w&&typeof w==='object'&&G(w.pb,1,2147483647)}};
function melde(z,nr,grund,mehr){var k=z.kb,m=mehr||{};m.nr=nr;m.eb=1;m.ok=grund?0:1;m.grund=grund||'';m.tick=z.tick;if(!k)return grund;k.meld.push(m);if(k.meld.length>MAX_MELD)k.meld.shift();k.zaehler++;return grund||null}
function bauen(z,w,nr){if(AUS)return melde(z,nr,'off');if(ATTR[w.id])return bauenAttr(z,w,nr);var k=z.kb,B=BAU();if(!k||!k.stufe)return melde(z,nr,'no_park');
 if(LUDUS[w.id]&&k.bauten.some(function(b){return b.id===w.id}))return melde(z,nr,'already',{id:w.id});var p=pruefen(z,w);if(!p.ok)return melde(z,nr,p.grund,{id:w.id,x:p.x,y:p.y});if(!z.bau)z.bau=B.neu();if(p.kosten>z.bau.gold)return melde(z,nr,'no_gold',{id:w.id,kosten:p.kosten});
 var L=[],i,j;for(j=0;j<w.h;j++)for(i=0;i<w.w;i++)L.push(um(k.x0+w.x+i),k.y0+w.y+j);
 var raum=(B.RAUM_ANL|(RAUM0+k.n++))>>>0;B.anlageSchreiben(z,L,B.A_ANLAGE,raum);var mat=B.kbMat&&B.kbMat()?1:0;if(mat)B.planAnlage(z,L,0);
 k.bauten.push({id:w.id,art:w.art,x:w.x,y:w.y,w:w.w,h:w.h,dreh:w.dreh,ein:null,aus:null,raum:raum,ab:0,fertig:0,mat:mat});z.bau.gold-=p.kosten;
 if(w.wege&&w.wege.length){var WL=[],WP=[];for(i=0;i<w.wege.length;i+=3){var X3=um(k.x0+w.wege[i]),Y3=k.y0+w.wege[i+1];WL.push(X3,Y3,w.wege[i+2]);WP.push(X3,Y3)}B.planWege(z,WL,32);k.wege=k.wege.concat(WP);k.offen+=WP.length>>1}      // B4: Zuweg
 if(w.pb&&PB())PB().weg(z,w.pb);      // angenommen: Vorschlag aus dem Bericht erledigt
 return melde(z,nr,null,{id:w.id,kosten:p.kosten,felder:p.felder})}
function befehl(z,art,w,nr){if(art==='ebBauen')return bauen(z,w,nr);if(art==='pbWeg'){if(AUS)return'off';return PB()&&PB().weg(z,w.pb)?null:'gone'}return null}

// ── Weltkern-Anfrage {art:'einzel',id,…}: Antwort {bau,pruef,gold,X,Y,name,laeuft} oder {grund}/{aus}/{fehler} ──
var daten=null;
function anfrage(z,d,haken){function antwort(m){m.art='einzel';m.id=d.id;m.laeuft=buden(z).bau;self.postMessage(m)}
 if(AUS){antwort({aus:true});return}
 if(typeof d.bid!=='string'||!G(d.x,0,WX-1)||!G(d.y,0,WY-1)){antwort({fehler:'invalid'});return}
 if(!z||!z.wg||!z.wg.ans){antwort({fehler:'no_world'});return}
 var q=self.location.search;haken.bauLaden();if(!self.AT3KOMPLETT)importScripts('komplettbau.js'+q);if(!self.AT3REGELN)importScripts('gebaeuderegeln.js'+q);
 function j(u){return fetch(u).then(function(r){return r.json()})}
 (daten?Promise.resolve(daten):Promise.all([j('daten/gebaeuderegeln.json'),j('daten/gebaeude.json')]).then(function(x){daten={R:x[0],KAT:x[1].gebaeude};return daten}))
  .then(function(D){var t=performance.now(),r=suchen(z,{id:d.bid,x:d.x,y:d.y,nicht:(d.nicht||[]).slice(0,MAX_NICHT),sperr:d.sperr||[],hand:d.hand||null,pb:d.pb|0},D);r.ms=performance.now()-t;antwort(r)})
  .catch(function(x){antwort({fehler:String(x&&x.message||x)})})}

var EB={LUDUS:LUDUS,ATTR:ATTR,BUDE_X:BUDE_X,LMIN:LMIN,LMAX:LMAX,suchenAttr:suchenAttr,pruefenAttr:pruefenAttr,aAus:function(v){if(v!=null)AUS_A=!!v;return AUS_A},sb20:function(v){if(v!=null)SB20=!!v;return SB20},ZUWEG:ZUWEG,ARTEN:ARTEN,GRUPPE:GRUPPE,RAHMEN:RAHMEN,buden:buden,suchen:suchen,pruefen:pruefen,befehl:befehl,anfrage:anfrage,aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=EB;else root.AT3EINZELBAU=EB;
})(typeof self!=='undefined'?self:this);
