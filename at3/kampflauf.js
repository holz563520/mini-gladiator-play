// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Schritt RN1 (RENNEN_FAHRPLAN.md): der Lauf des Taschendiebs (ludus/dieb-figur.js, LAUF und rennBild) als stufenlose Rechnung nach Tempo und Beinlänge, ohne Rutschen.
// Reine Rechnung (self.AT3LAUF, in Node module.exports), dazu unten der Anschluss ans Bild (RN3, nur im Kampffenster, geladen von kampffenster.js). Seit RN12 im Spiel an (RN_FREI), ?rn=0 aus. Kein Zufall, keine Uhr, kein Feld am Kämpfer, nichts im Spielstand.
// RN15 Schwerkraft: Im Flug fällt der Körper mit fester Erdbeschleunigung (SCHWERE), beim Aufkommen sackt er schnell ein, danach drückt er sich langsamer ab. Brust, Kopf, Arme und Waffe folgen mit Verzögerung.
// · Gewicht (überall letzte, freiwillige Angabe; Vorgabe GEWICHT): 0 = leicht (fliegt länger, federt) bis 1 = schwer (fliegt kürzer, kommt härter auf). RN6 setzt es je Mann in vor(L) mit L.gew.
// · schritt(v, bein) → {weg, boden, flug}: Doppelschritt in Weltpunkten, Anteil am Boden je Fuß, Anteil ganz in der Luft.
// · haltung(p, v, bein) → H {t, lean, tilt, r, l:[x, y, Zehe], m, o:{x, y} von der Brust (Vorlage, −50) aus, an, kopf, brust, nick}, Maße wie rennBild (Figurenmaß, nicht Weltpunkte).
//   brust, nick = Brust und Kopf zusätzlich tiefer als der Körper (in arena.js motion.breath und motion.head).
//   Figurenmaß × EINHEIT × bein = Weltpunkte. EINHEIT.x gilt für 84 kg (Breite 1,05); für andere Breiten r[0] und l[0] vor dem Zeichnen × 1.05 / Breite nehmen, sonst rutscht der Fuß.
// · lage(a, w, zeit) → L oder null: eigener Takt je Kämpfer, darf je Bild beliebig oft gerufen werden (zählt einmal).
//   Ändert sich die Schrittlänge, während ein Fuß steht, rückt p so nach, dass dieser Fuß liegen bleibt. Darum rutscht auch beim Anlaufen und Bremsen nichts.
// · teil(name, {vor(L), nach(L), stellen}): vor läuft, bevor weitergezählt wird (L.p ist noch das letzte Bild, L.H fehlt), nach mit fertiger Haltung. Fehler: nur dieser Teil ist aus (AT3LAUF.aus[name]).
// · anschluss(M): hängt den Lauf an KS.motion, KS.evade und KS.pose (koennen-stufen.js), für Einhandwaffe mit Schild. Alles andere zeichnet der heutige Zeichner.
//   Andere Waffen bringt der Teil „waffen“ (RN5) mit: gilt(a, w, schild) → ja oder nein, arme(a, w, H, schild) → {m, o:{x, y} von der Brust aus, an, dick} (dick = halbe Breite der Waffe am Kopf vorbei), sturm(w) → ob die Armhaltung aus kampfansturm.js passt.
//   Bogen, Armbrust und Wurfwaffen (w.ammo) bringt der Teil „schuetzen“ (RN9) mit, gleich gebaut; dazu AT3LAUF.schuetzen {frei, bald, form}. Im Zustand retreat rennen sonst nur Leute, die wirklich rückwärts laufen (RN10, ansturm.js: rueckwaerts, sturmform).
// · Gehen (FS16, kampflauf/gehen.js, seit FS19 an): letzte, freiwillige Angabe geh an schritt() und haltung(), 0 = Lauf wie bisher, 1 = Gehen; in der Lage L.geh. Fehlt die Datei, ist alles wie ohne sie.
// · Gangarten (FS18, kampflauf/gang.js, seit FS19 an): K.manier, dazu die letzte, freiwillige Angabe mal an schritt() und haltung() = Schrittlänge des Manns beim Gehen (1 = wie immer); in der Lage L.mal.
// · gangart(a), stil(a), sturmlauf(a), richt(a): Gangart, Körperhaltung des heutigen Zeichners, Ansturm und Laufrichtung eines Manns. In der Arena kommen sie aus gangarten.js (1.0). In Raubzug, Nachtarbeit,
//   Bosskampf mit Tieren und beim Wiederansehen von „nur Ergebnis“ schweigt gangarten.js im Rechenschritt (kampfmitschrift.js, kern); dort liest gang(a) alles beim Zeichnen aus der Bewegung ab. Die Rechnung merkt davon nichts. Notausschalter ?rn12=0.
// · einsetzen(text): setzt die stellen der Teile in den Text von arena.js; fehlt eine Stelle, ist nur dieser Teil aus.
(function(root){
'use strict';
var P2=Math.PI*2,EINHEIT={x:1.14*1.05,y:1.14},MITTE=.18,FLUG_VON=45,FLUG_BIS=75;
var TEILE=['wechsel','waffen','koerper','menge','richtung','schuetzen','ansturm','schwung'];
function klemm(x,u,o){return x<u?u:x>o?o:x}
function zahl(x,s){return x===x&&typeof x==='number'?x:s}
function rund(p){p%=1;return p<0?p+1:p}
// Werte nach Tempo, bezogen auf 180 cm: [Tempo, Wert], gerade dazwischen
function stufe(K,u){if(u<=K[0][0])return K[0][1];for(var i=1;i<K.length;i++)if(u<=K[i][0]){var q=K[i-1],s=K[i];return q[1]+(s[1]-q[1])*(u-q[0])/(s[0]-q[0])}return K[K.length-1][1]}
// Vorschläge (Regel 11), RN3 stellt sie ein. Vorlage und Armschwung sind bei 125 die des Diebs.
var VORLAGE=[[45,6],[125,14],[230,18.5]],FERSE=[[45,11],[125,19],[150,21.2],[300,21.6]],SCHWUNG=[[45,.55],[125,1]];


// ── Schwerkraft ── SCHWERE: 9,81 m/s² in Weltpunkten (180 cm = 75 Figurenmaß × 1,14, also 47,5 Punkte je Meter). FLUGZEIT: Sekunden in der Luft je Schritt nach Tempo.
// BEIN: Länge beim Abdrücken; ab 31,8 zieht arena.js das Knie gerade, dann spränge es. Je Zeile [leicht, mittel, schwer]:
// FLUGW Flugzeit mal, HOCH Anteil der Flugzeit im Steigen, FEDER Einsacken je Aufprall (1/2 = gleichmäßig gebremst), FRUEH tiefster Punkt als Anteil der Standzeit.
var SCHWERE=9.81*47.5,FLUGZEIT=[[45,.08],[90,.152],[125,.178],[160,.182],[230,.176]],BEIN=31.4,SEITE=4.5,VORN=1.5,
 FLUGW=[1.1,1,.87],HOCH=[.42,.35,.27],FEDER=[.5,.6,.64],FRUEH=[.27,.3,.27],GEWICHT=.5;
function dreier(A,g){return g<.5?A[0]+(A[1]-A[0])*g*2:A[1]+(A[2]-A[1])*(g*2-1)}
function gewicht(g){return klemm(zahl(g,GEWICHT),0,1)}
function schritt(v,bein,gew,geh,mal/* FS18: Schrittlänge des Manns beim Gehen */){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);gew=gewicht(gew);if(geh>0&&API.gehen){var u=v/bein,G=API.gehen.schritt(u,mal),Q=schritt(v,1,gew),W=mix(Q.weg,G.weg,geh),B=Math.min(mix(Q.boden,G.boden,geh),38/W);return{weg:W*bein,boden:B,flug:Math.max(0,1-2*B)}}/* FS16 */var weg=33+.48*v,b=.5-stufe(FLUGZEIT,v)*dreier(FLUGW,gew)*Math.max(v,45)/weg;b=Math.min(b,38/weg);return{weg:weg*bein,boden:b,flug:Math.max(0,1-2*b)}}
// Körperhöhe eines Schritts (Figurenmaß, + = tiefer), Zeit ab dem Aufsetzen: Aufprall → tiefster Punkt → Abdrücken → Wurfbahn. Höhe und Geschwindigkeit gehen überall glatt ineinander über
function federn(v,bein,gew,b,halb,tilt){var c=schritt(v,1).weg*bein/Math.max(v,45),g=SCHWERE/(EINHEIT.y*bein),auf=b*c,flug=(.5-b)*c,hoch=g*flug*dreier(HOCH,gew),ab=g*flug-hoch,tief=auf*dreier(FRUEH,gew),
 co=Math.cos(tilt),si=Math.sin(tilt),x=-1+VORN-halb-30*si,r=x+SEITE-6*co,l=x-SEITE+6*co,B2=BEIN*BEIN,
 ende=Math.max(30*co-6*si-Math.sqrt(Math.max(400,B2-r*r)),30*co+6*si-Math.sqrt(Math.max(400,B2-l*l))),
 an=ende+flug*(g*flug/2-hoch),grund=an+ab*tief*dreier(FEDER,gew),rest=auf-tief,
 mitte=(tief*(an+grund)/2+tief*tief*ab/12+rest*(grund+ende)/2+rest*rest*hoch/12+flug*(ende-hoch*flug/2+g*flug*flug/6))/(auf+flug);
 return{c:c,b:b,g:g,auf:auf,hoch:hoch,ab:ab,tief:tief,rest:rest,ende:ende,an:an,grund:grund,mitte:mitte}}
function bogen(u,d,y0,s0,y1,s1){var u2=u*u,u3=u2*u;return y0*(2*u3-3*u2+1)+s0*d*(u3-2*u2+u)+y1*(3*u2-2*u3)+s1*d*(u3-u2)}
function hoehe(F,p){var z=rund((p-MITTE+F.b/2)*2)/2*F.c;if(z<F.tief)return bogen(z/F.tief,F.tief,F.an,F.ab,F.grund,0);z-=F.tief;if(z<F.rest)return bogen(z/F.rest,F.rest,F.grund,0,F.ende,-F.hoch);z-=F.rest;return F.ende-F.hoch*z+F.g*z*z/2}
// Was am Körper hängt, folgt seiner Höhe um zeit Sekunden später, stark = wie sehr es mitgeht (von der mittleren Höhe aus)
function nach(F,p,zeit,stark){return stark*(hoehe(F,p-zeit/F.c)-F.mitte)}

// Weiche Kurve durch Stützpunkte (Steigung am Rand vorgegeben, innen aus den Nachbarn): kein Knick, kein Sprung
function kurve(T,W,n,s0,s1,q){var i=0;while(i<n-2&&q>T[i+1])i++;var d=T[i+1]-T[i],u=(q-T[i])/d,
 g=i?(W[i+1]-W[i-1])/(T[i+1]-T[i-1]):s0,h=i<n-2?(W[i+2]-W[i])/(T[i+2]-T[i]):s1,u2=u*u,u3=u2*u;
 return W[i]*(2*u3-3*u2+1)+g*d*(u3-2*u2+u)+W[i+1]*(3*u2-2*u3)+h*d*(u3-u2)}
// Schwungbein: Stützpunkte als Anteil der Schwungzeit; x von der Mitte aus in REICH (hinten und vorn reicht das Bein wie beim Dieb), Anfang und Ende auf dem Standfuß; y in Fersenhöhen
var SQ=[0,.2,.38,.6,.86,1],SX=[0,-1.1,-.65,.45,1.06,0],SY=[0,-.78,-1,-.66,-.25,0],SZ=[.6,.95,.6,.02,-.3,-.24],BQ=[0,.2,.55,1],BZ=[-.24,0,.03,.6],sx=[0,0,0,0,0,0];
function reich(v){return Math.min(38,20+.114*v)/EINHEIT.x/2}
// Fuß an der Stelle p: am Boden wandert er genau so schnell zurück, wie der Körper vorwärts kommt; er kommt von oben mit Schwung auf (Ferse), rollt ab und geht über den Ballen weg
function fuss(p,halb,weit,b,hoch,seite){var q=rund(p-MITTE+b/2),x=-1+VORN+seite;
 if(q<=b){q/=b;return[x+halb*(1-2*q),0,kurve(BQ,BZ,4,2,1.4,q)]}
 var s=1-b,r=-2*halb*s/b;q=(q-b)/s;sx[0]=-halb;sx[5]=halb;for(var i=1;i<5;i++)sx[i]=SX[i]*weit;
 return[x+kurve(SQ,sx,6,r,r,q),Math.min(0,hoch*kurve(SQ,SY,6,-2.4,2.4,q)),kurve(SQ,SZ,6,1.4*s/b,2*s/b,q)]}

function haltung(p,v,bein,gew,geh,mal){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);p=zahl(p,0);gew=gewicht(gew);
 if(geh>0&&API.gehen){var C=schritt(v,bein,gew,geh,mal);C.weg/=bein;var Z=API.gehen.haltung(p,v,bein,gew,C);return geh>=1?Z:API.gehen.mische(haltungLauf(p,v,bein,gew,C),Z,geh)}/* FS16 */
 return haltungLauf(p,v,bein,gew)}
function haltungLauf(p,v,bein,gew,C){
 var u=v/bein,S=C||schritt(v,1,gew),b=S.boden,halb=b*S.weg/EINHEIT.x/2,weit=reich(v),hoch=stufe(FERSE,u),lean=stufe(VORLAGE,u),s=Math.cos(P2*p)*stufe(SCHWUNG,u),tilt=.12*lean/14,
  F=federn(v,bein,gew,b,halb,tilt),t=hoehe(F,p),T=t-F.mitte,brust=nach(F,p,.022,.9),kopf=nach(F,p,.04,.72),m=nach(F,p,.055,1.15),o=nach(F,p,.065,1.25);
 return{t:t,lean:lean+.35*brust,tilt:tilt,r:fuss(p,halb,weit,b,hoch,SEITE),l:fuss(p+.5,halb,weit,b,hoch,-SEITE),
  m:{x:2-19*s,y:4+9*s+m-brust},o:{x:17*s,y:4-9*s+o-brust},an:-1.05-.28*s+.03*(m-T),kopf:-tilt/2,brust:brust-T,nick:kopf-T}}

// ── Teile ──
var teile={},aus={},reihe=[];
function teil(name,def){if(TEILE.indexOf(name)<0||!def)return false;teile[name]=def;delete aus[name];ordnen();return true}
function ordnen(){reihe=TEILE.filter(function(n){return teile[n]&&!aus[n]})}
// Einen Anschluss aller Teile rufen; false = einer ist ausgefallen, dann alles noch einmal ohne ihn
function rufe(was,L){for(var i=0;i<reihe.length;i++){var f=teile[reihe[i]][was];if(f)try{f(L)}catch(e){aus[reihe[i]]=e;ordnen();return false}}return true}

// ── Gangart aus der Bewegung (Rückmeldung zu RN12) ──
// Nur wo gangarten.js im Rechenschritt schweigt und der Mann darum kein gaitW hat. Tempo: der zurückgelegte Weg je Sekunde (gaitSpeed, misst sim.js an der Stelle vor und nach dem Schritt). Richtung: die gezeichneten Stellen.
// Zahlen (Vorschläge, Regel 11): RATE wie schnell eine Gangart in die andere übergeht (wie 1.0), SPRINT Tempo von Laufen zu Sprinten, QUER so weit darf der Weg vom Blick abweichen, RUF Abstand zum Gegner, ab dem aus dem Sprint ein Ansturm wird.
var LAUFEN={move:1,circle:1,flank:1,retreat:1,charge:1},merk=new WeakMap();
var GANG={an:true,RATE:7,SPRINT:[95,130],QUER:-.3,RUF:300},gaenge=new WeakMap(),ARTEN=['stand','guard','side','back','jog','sprint'];
function schweigt(a){if(!GANG.an||!a||a.gaitW||a.gaitOff)return null;var M=root.MG,b=M&&M.s&&M.s.battle,P=root.AT3MITSCHRIFT,A=b&&P&&P.akt?P.akt():null;return A&&A.kern&&A.b===b?b:null}
function gang(a){var b=schweigt(a);if(!b)return null;var R=root.MG.kinoReplay,t=R&&R.active&&R.t!=null?R.t:b.time,S=gaenge.get(a);if(S&&S.t===t&&S.b===b)return S;
 var dt=S&&S.b===b?t-S.t:-1,neu=!(dt>=0&&dt<=.5),v=Math.max(0,zahl(a.gaitSpeed,0))/Math.max(.3,a.renderScale||1),Z={stand:0,guard:0,side:0,back:0,jog:0,sprint:0},dx=neu?0:a.x-S.x,dy=neu?0:a.y-S.y,d=Math.hypot(dx,dy),g,i,n,w=a.a||0,
  hin=(a.gaitForward==null?1:a.gaitForward)*Math.abs(Math.cos(w))+(a.gaitDepth||0)*Math.sin(w);if(d>40){neu=true;d=0}
 if(neu){S={b:b,t:t,x:a.x,y:a.y,dx:0,dy:0,ri:undefined,rush:0,W:{}};gaenge.set(a,S)}
 // Welche Gangart ist das? Rückwärts und seitlich nach Blick und Weg, sonst nach dem Tempo
 if(!LAUFEN[a.state]||a.down||v<3)Z.stand=1;else if(a.state==='charge')Z.sprint=1;else if(hin<GANG.QUER)Z.back=1;else if(a.state==='circle')Z.side=1;else if(v<FLUG_VON)Z.guard=1;else{n=klemm((v-GANG.SPRINT[0])/(GANG.SPRINT[1]-GANG.SPRINT[0]),0,1);Z.sprint=n;Z.jog=1-n}
 g=neu?1:1-Math.exp(-GANG.RATE*dt);for(i=0;i<ARTEN.length;i++){n=ARTEN[i];S.W[n]=(S.W[n]||0)+(Z[n]-(S.W[n]||0))*g}
 // Ansturm: im Sprint auf den Gegner zu
 var want=a.state==='charge',T=null,k;if(!want&&(a.state==='move'||a.state==='flank')&&a.target!=null&&v>(S.rush>.3?FLUG_BIS:GANG.SPRINT[0])&&hin>.3){for(i=0;i<b.actors.length;i++)if(b.actors[i].id===a.target){T=b.actors[i];break}want=!!T&&!T.down&&Math.hypot(T.x-a.x,T.y-a.y)<GANG.RUF}
 if(!neu)S.rush+=((want?1:0)-S.rush)*(1-Math.exp(-(want?5:3)*dt));
 // Laufrichtung: der gezeichnete Weg, leicht geglättet
 if(d>.05){k=S.ri===undefined?1:1-Math.exp(-18*dt);S.dx+=(dx/d-S.dx)*k;S.dy+=(dy/d-S.dy)*k;S.ri=Math.atan2(S.dy,S.dx)}
 S.t=t;S.x=a.x;S.y=a.y;return S}
function gangart(a){if(a.gaitW)return a.gaitW;var S=gang(a);return S&&S.W}
function sturmlauf(a){if(a.gaitW)return a.gaitRush||0;var S=gang(a);return S?S.rush:a.gaitRush||0}
function richt(a){if(a.gdir!=null)return a.gdir;var S=gang(a);return S?S.ri:undefined}
// Was arena.js gerade selbst zeichnet: G.style aus gangarten.js oder, wo sie schweigt, die Ersatzformel in drawGladiatorBody (gaitRun, lean, bob). Der Lauf rechnet das heraus
function stil(a){var M=root.MG,G=M&&M.gait&&M.gait.style?M.gait.style(a):null;if(G||!schweigt(a))return G;var v=a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0,L=function(s){return M.limb(a.g,[s+'t',s+'sh',s+'f'])},run=klemm((v/Math.max(.3,a.renderScale||1)-85)/70,0,1)*(a.state==='retreat'?.6:1);
 return{run:run,lean:(a.gaitForward!=null?a.gaitForward:1)*(klemm(v/80,.2,1.25)*3+run*Math.min(1,L('l'),L('r'))*7),bob:1,offset:Math.PI,stance:0,drop:0}}

// ── Takt je Kämpfer ──
// Rückwärtslauf (RN10, ansturm.js) für alle außer Schützen: 0 bis 1
function zurueck(a,w){return API.rueckwaerts&&!aus.ansturm&&!(w&&w.ammo)?API.rueckwaerts(a):0}
function staerke(a,v,w){var W,z,g=API.gehen&&!a.gaitOff&&!a.down&&LAUFEN[a.state]?API.gehen.staerke(a,v):0;return g>=1?1:Math.max(g,staerkeLauf(a,v,w))}/* FS16 */
function staerkeLauf(a,v,w){var W,z;if(a.gaitOff||a.down||!(LAUFEN[a.state]||a.runAttack&&a.wind>0)||!(W=gangart(a)))return 0;
 var u=klemm((v-FLUG_VON)/(FLUG_BIS-FLUG_VON),0,1);z=(W.back||0)+(W.guard||0)>0?zurueck(a,w):0;return(a.state==='charge'||w&&w.ammo&&a.state==='retreat'?1:klemm((W.jog||0)+(W.sprint||0)+(z?z*((W.back||0)+(W.guard||0)):0),0,1))*u*u*(3-2*u)}
// Um d Weltpunkte weiter. Der Standfuß liegt weg × (p − MITTE) hinter der Mitte: wird weg größer oder kleiner, rückt p zur Mitte hin oder von ihr weg, der Fuß bleibt liegen
function weiter(S,d,v,bein,gew,geh,mal){var c=schritt(S.v,S.L.bein,S.L.gew,S.L.geh,S.L.mal),n=schritt(v,bein,gew,geh,mal),p=rund(S.p+d/c.weg),h=rund((p-MITTE+.25)*2)/2-.25;
 return Math.abs(h)<=c.boden/2?rund(p-h+h*c.weg/n.weg):p}

function lage(a,w,zeit){
 if(!a||!a.g||zahl(zeit,null)===null)return null;
 var rs=Math.max(.3,a.renderScale||1),v=Math.max(0,zahl(a.gaitSpeed,zahl(a.moveSpeed,0)))/rs,k=staerke(a,v,w),S=merk.get(a),ri=zahl(richt(a),zahl(a.a,0));
 if(S&&S.zeit===zeit&&S.x===a.x&&S.y===a.y&&S.v===v&&S.k===k&&S.w===w)return S.L;
 var d=S?Math.hypot(a.x-S.x,a.y-S.y)/rs:0,dt=S?zeit-S.zeit:0;
 if(S&&(dt<0||d>40))S=null;
 var N={zeit:zeit,x:a.x,y:a.y,v:v,k:k,w:w,ri:ri,acc:S?S.acc:0,dreh:S?S.dreh:0,p:0,von:zeit,L:null};
 if(S&&dt>0){var g=1-Math.exp(-10*dt),dr=Math.atan2(Math.sin(ri-S.ri),Math.cos(ri-S.ri));N.acc+=((v-S.v)/dt-S.acc)*g;N.dreh+=(dr/dt-S.dreh)*g}
 merk.set(a,N);if(!(k>0))return null;
 var alt=S&&S.L?S:null,L;if(alt)N.von=alt.von;
 do{L={a:a,w:w,k:k,p:alt?alt.p:rund(zahl(API.start?API.start(a,v,zeit):null,zahl(a.phase,0)/P2)),v:v,bein:(a.g.height||180)/180,gew:GEWICHT,geh:API.gehen?API.gehen.anteil(a,v):0,mal:1,H:null,seit:zeit-N.von,acc:N.acc,dreh:N.dreh,tiefe:klemm(zahl(a.gaitDepth,0),-1,1)};
  if(!rufe('vor',L))continue;
  if(alt)L.p=weiter(alt,d,v,L.bein,L.gew,L.geh,L.mal);L.H=haltung(L.p,v,L.bein,L.gew,L.geh,L.mal);
  if(rufe('nach',L))break}while(true);
 N.p=L.p;N.L=L;return L}

// ── Stellen der Teile in arena.js: [[Text, Ersatz], …], jede muss genau einmal vorkommen ──
function einsetzen(t){TEILE.forEach(function(n){var S=teile[n]&&!aus[n]&&teile[n].stellen,x=t,i,q;if(!S||!S.length)return;for(i=0;i<S.length;i++){q=x.split(S[i][0]);if(q.length!==2){aus[n]=Error('Stelle '+(i+1)+' fehlt in arena.js');ordnen();return}x=q.join(S[i][1])}t=x});return t}
function stellen(){return reihe.some(function(n){return teile[n].stellen&&teile[n].stellen.length})}

// ── Anschluss ans Bild (RN3) ──
// Der Lauf liegt als äußerste Schicht über dem heutigen Bild (samt Kampfschritt und kampfansturm.js) und mischt sich mit der Stärke k dazu: k = 0 ist genau das heutige Bild.
// EIN, AUS: Sekunden zum Ein- und Ausblenden. WUT: so lange braucht die Waffe höchstens vom Rennen in die Haltung des Ansturms (RN5), schneller käme die Hand der Klinge nicht nach. AN, AB: ab welcher Stärke L.k gelaufen wird und wann es endet. HEB: so hoch wird ein Fuß beim Wechsel höchstens umgesetzt. HALS: Abstand der Klinge vom Gesicht.
// BEINE, OBEN: [Sekunden vor einem Schwung, ab denen alles wie heute steht, so lange blendet es davor aus, Anteil des eigenen Ausholens bis dahin]. Im Treffer stehen Waffe, Schild und Ziel wie heute (Regel 5).
// Hände, Rumpf und Höhe gehen früher als die Beine: arena.js glättet sie über die letzten Bilder, der Unterschied bliebe sonst bis in den Treffer hängen.
var BILD={EIN:.16,AUS:.12,WUT:.35,AN:.5,AB:.3,BEINE:[.07,.14,.7],OBEN:[.22,.16,.3],HALS:13,HEB:7,fehler:null,an:false};
function sanft(x){x=klemm(x,0,1);return x*x*(3-2*x)}
// FS16: Wird ein Stoß am Boden abgebrochen, bleibt a.finisher stehen, oft bis Kampfende. Mit dem neuen Gehen gilt er nur, solange der Mann wirklich zusticht, sonst ginge er bis dahin wie früher
function sticht(a){return !!a.finisher&&(!API.gehen||a.wind>0||a.swing>0||a.finHold>0)}
function mix(a,b,k){return a+(b-a)*k}
var HART=['swing','fallTimer','kneeTimer','netTimer','jumpTimer','dodgeTimer','kickTimer','postKickPose','shieldBashTimer','riseHold','wipeTimer','mercyTimer','warCry','sandKick','stun'],FEST=['down','grabbedBy','rearFinish','finishPush','finisher','stowed','lift','lieWarp','draggedBy','pinnedBy','pierceContact','bodyView','practice','_ksOff'];
// Schalter stehen an der Adresse des Fensters oder der Seite darüber (wie in kampffenster.js)
function adresse(){var q='';try{q=root.location.search;q+='&'+root.parent.location.search.slice(1)}catch(e){}return q}
function anschluss(M){var KS=M&&M.skillMoves;if(!KS||!KS.motion||!KS.evade||!KS.pose||!M.stepPose||BILD.an)return false;BILD.an=true;GANG.an=!/[?&]rn12=0(?![0-9])/.test(adresse());
 // RN7: Der Teil „menge“ liegt direkt um den Lauf, unabhängig von der Ladereihenfolge: vor(M) legt sich zwischen heutigen Zeichner und Lauf und gibt das M zurück, das der Lauf benutzt, nach() legt sich außen darum. Andere Teile (wechsel.js) liegen danach noch weiter außen
 var innen=!aus.menge&&teile.menge&&teile.menge.innen;if(innen)M=innen.vor(M)||M;
 var LB=['lt','lsh','lf'],RB=['rt','rsh','rf'],Z=new WeakMap(),droh={t:null,b:null,M:new Map(),S:new Map()};
 function uhr(b){var R=M.kinoReplay;return R&&R.active&&R.t!=null?R.t:b.time}
 // Sekunden, bis ein Schwung beginnen kann, je Mann (für den, der schlägt, und für den, der getroffen wird; 9 = keiner in Sicht, 0 = läuft schon). Nah am Gegner holt mancher nur 0,08 s aus
 // (kampfankunft.js), das ist zum Ausblenden zu kurz. Darum zählt auch, wann er in Schlagdistanz ist und ob er dann schlagen darf (cool)
 function setze(id,T){if(id!=null&&!(droh.M.get(id)<=T))droh.M.set(id,T)}
 function gleich(x){if(x.cool>.35||!x.g||x.target==null||!(x.moveSpeed>1.5)||x.block)return 9;var t=droh.S.get(x.target);if(!t)return 9;var d=Math.hypot(t.x-x.x,t.y-x.y);if(d>230)return 9;var w=M.weapon(x);if(!w||w.ammo)return 9;
  return Math.max(0,x.cool||0,(d-(w.range+(x.g.arm||0)*.19)*1.03-(t.r||0))/((x.moveSpeed||0)+(t.moveSpeed||0)*.5+1)-.04)}
 // RN5: Mit den Waffen aus waffen.js kann der Mann im Lauf auch den nächsten Gegner nehmen, der ihm in die Reichweite kommt (Speere reichen weit). Beide stehen dann rechtzeitig wie heute.
 // Der Rundschlag trifft jeden Gegner in der Nähe, nicht nur sein Ziel
 function nebenan(b,x,T){var w=M.weapon(x),rund=T<1&&(x.swing>0?x.swingKind:x.technique)==='spin',i,y,d,q;if(!w||w.ammo||!rund&&(x.cool>.35||x.wind>0||x.swing>0||!(x.moveSpeed>1.5)||x.block||armart(x,w)===1))return T;var weit=w.range+(x.g.arm||0)*.19;
  for(i=0;i<b.actors.length;i++){y=b.actors[i];if(y.team===x.team||y.down||y.g&&y.g.dead)continue;d=Math.hypot(y.x-x.x,y.y-x.y);if(d>230)continue;
   if(rund){if(d<weit*1.3+50)setze(y.id,T);continue}q=Math.max(0,x.cool||0,(d-weit*1.03-(y.r||0))/((x.moveSpeed||0)+(y.moveSpeed||0)*.5+1)-.04);if(q<1){setze(y.id,q);if(q<T)T=q}}return T}
 function bald(b,t,a){if(droh.t!==t||droh.b!==b){droh.t=t;droh.b=b;droh.M.clear();droh.S.clear();for(var i=0;i<b.actors.length;i++)droh.S.set(b.actors[i].id,b.actors[i]);
   for(i=0;i<b.actors.length;i++){var x=b.actors[i],p=x.pendingStrike,c=x.pierceContact,T;if(x.g&&(x.g.dead||x.down)&&!c)continue;T=x.swing>0||sticht(x)||p||c?0:x.wind>0?x.wind:gleich(x);if(x.g)T=nebenan(b,x,T);var W=x.g&&M.weapon(x);if(W&&W.ammo&&API.schuetzen)setze(x.id,API.schuetzen.bald(b,x,W,droh.S.get(x.target)));      // RN9: nur er selbst, sein Ziel steht wie bisher
    
    if(T<1){setze(x.id,T);setze(x.target,T);if(p)setze(p.target,T);if(c)setze(c.target,T)}}}
  return droh.M.has(a.id)?droh.M.get(a.id):9}
 // Wer hält die Arme? 1 = Einhandwaffe mit Schild (hier, RN3), sonst der Teil „waffen“ (RN5), null = bleibt wie heute
 function armart(a,w){if(w.ammo){var A=!aus.schuetzen&&teile.schuetzen;return A&&A.gilt&&A.gilt(a,w)?A:null}var s=!w.twoHand&&!!M.usableShield(a),T=!aus.waffen&&teile.waffen;if(s&&w.id!=='fist'&&w.hand!=='l'&&w.sprite!==1&&w.sprite!==5)return 1;return T&&T.gilt&&T.gilt(a,w,s)?T:null}
 // Je Bild einmal gefragt, danach gemerkt (RN12): Lauf und Übergänge (RN4) fragen beide
 var erlaubt=new WeakMap();
 function darf(a,w){var b=M.s&&M.s.battle,t=b?uhr(b):null,E=erlaubt.get(a);if(E&&E.b===b&&E.t===t&&E.w===w&&E.wind===a.wind&&E.swing===a.swing&&E.state===a.state&&E.hit===a.hit&&E.down===a.down)return E.ja;
  if(!E)erlaubt.set(a,E={});E.b=b;E.t=t;E.w=w;E.wind=a.wind;E.swing=a.swing;E.state=a.state;E.hit=a.hit;E.down=a.down;return E.ja=pruefe(a,w)}
 function pruefe(a,w){if(!a.g||a.g.dead||a.lion||a.D||!w||!armart(a,w)||a._ksFade!=null||!(M.gait&&M.gait.active)||!(w.ammo?API.schuetzen.frei(a,w):KS.applies(a,w,'step')))return false;
  for(var i=0;i<FEST.length;i++)if(a[FEST[i]]&&(FEST[i]!=='finisher'||sticht(a)))return false;for(i=0;i<HART.length;i++)if(a[HART[i]]>0)return false;
  // Verletztes Bein: eigener Lauf aus koerper.js (RN6); ohne diesen Teil und bei Brüchen das heutige Hinken
  var X={ql:M.limb(a.g,LB),qr:M.limb(a.g,RB),il:M.legImpairment(a.g,'l'),ir:M.legImpairment(a.g,'r')};return(X.ql>.85&&X.qr>.85&&!(X.il>.15||X.ir>.15)||!!API.hinken&&API.hinken(X,a))&&X}
 // Neuer Lauf: so einsteigen, dass der stehende Fuß dort bleibt, wo ihn der heutige Zeichner hat. Kurz unterbrochen: weiter, wo er war
 API.start=function(a,v,zeit){var S=Z.get(a);if(S&&S.u>0&&zeit>=S.t&&zeit-S.t<.2)return rund(S.p+weit(a,S)/S.weg);
  var G=stil(a);if(!G)return null;var rs=Math.max(.3,a.renderScale||1),bein=(a.g.height||180)/180,u=M.stepPose(a.phase||0,klemm((a.gaitSpeed||a.moveSpeed||0)/80,.2,1.25)/1.25,G.run).support,c=rund((a.phase||0)/P2-u/2+.25),n=c>=.5?.5:0,h=c-n-.25,
   steht=u/2,ende=Math.min(.24,steht*(a.gaitStride||42*rs)/rs/schritt(v,bein).weg),q=Math.abs(h)<=steht?h/steht*ende:(h<0?-1:1)*(ende+(Math.abs(h)-steht)/Math.max(.01,.25-steht)*(.25-ende));return MITTE+n+q};
 function weit(a,S){return Math.hypot(a.x-S.x,a.y-S.y)/Math.max(.3,a.renderScale||1)}
 // Lauf dieses Bilds: {k: Stärke der Beine, o: Stärke von Rumpf und Armen, H, p} oder null. Je Bild einmal gerechnet, danach gemerkt
 function hol(a,w){if(a&&a._flucht)return a._flucht.q;/* fliehende Arbeiter: raubflucht.js bringt die fertige Haltung mit */var b=M.s&&M.s.battle;if(!b||!a||!a.g||!BILD.an)return null;var t=uhr(b),S=Z.get(a);
  if(S&&S.t===t&&S.x===a.x&&S.y===a.y&&S.wind===a.wind&&S.swing===a.swing&&S.state===a.state&&S.w===w.id)return S.q;
  if(S&&(t<S.t||t-S.t>.5||weit(a,S)>40))S=null;
  if(!(S&&S.u>0)&&!((a.gaitSpeed||a.moveSpeed||0)>(API.gehen?1.5:FLUG_VON*.3))){if(S)Z.delete(a);return null}      // steht: nichts zu tun
  var ok=darf(a,w),T=ok?bald(b,t,a):0,L=ok?lage(a,w,t):null,dt=S?t-S.t:0,ruhig=ok&&T>.5?1+.6*(L?L.geh:S&&S.geh||0):1/* FS16: Losgehen und Anhalten sachter, außer vor einem Schwung */,an=!!L&&L.k>=(S&&S.an?BILD.AB:BILD.AN)&&!(a.stagger>0||a.block||a.guardTime>0)&&(a.state!=='retreat'||!!w.ammo||zurueck(a,w)>.5),
   u=stark(BILD.BEINE,S?S.u:0),o=Math.min(u,stark(BILD.OBEN,S?S.o:0,.12*(L?L.geh:S&&S.geh||0))),N={t:t,x:a.x,y:a.y,wind:a.wind,swing:a.swing,state:a.state,w:w.id,an:an,u:u,o:o,p:0,weg:1,v:0,bein:1,gew:GEWICHT,geh:0,mal:1,st:0,q:null};
  // Neue Stärke aus der alten: nach der Zeit hinauf oder hinab, nie über das, was bis zum Schwung noch bleibt; kein kurzes Aufflackern davor
  function stark(P,vor,eher){var h=ok?Math.min(klemm((T-P[0]-(eher||0)/* FS16: Aus dem Gehen gehen Rumpf und Hände früher in die heutige Haltung, sonst hinge ein Rest bis in den Treffer */)/P[1],0,1),a.wind>0?1-((a.windMax||.3)-a.wind)/((a.windMax||.3)*P[2]):1):0;return klemm(Math.min(vor+(an&&!((h<.9||a.wind>0)&&vor<=.5)?dt/BILD.EIN/ruhig:an?0:-dt/BILD.AUS/ruhig),h),0,1)}
  if(L){N.p=L.p;N.v=L.v;N.bein=L.bein;N.gew=L.gew;N.geh=L.geh;N.mal=L.mal;N.staerke=klemm(L.k/BILD.AB,0,1)}
  else if(S&&u>0){N.p=rund(S.p+weit(a,S)/S.weg);N.v=S.v;N.bein=S.bein;N.gew=S.gew;N.geh=S.geh;N.mal=S.mal;N.staerke=S.staerke}      // Lauf zu Ende: Er klingt im eigenen Takt aus
  else N.u=N.o=u=0;
  if(u>0){N.weg=schritt(N.v,N.bein,N.gew,N.geh,N.mal).weg;var k=sanft(u)*N.staerke;if(k>.004){N.st=Math.min(sturm(a,w),S&&S.o>0?S.st+Math.max(0,dt)/BILD.WUT:1);N.q={k:k,st:N.st,o:sanft(o)*N.staerke,arm:N.geh>0&&API.gehen?mix(1,API.gehen.arm(a,b),N.geh):1,p:N.p,B:ok,H:L?L.H:klang(a,w,N)}}}
  Z.set(a,N);return N.q}
 // Haltung beim Ausklingen, mit dem Stil des Mannes (koerper.js), sonst spränge er im letzten Augenblick in den Normallauf
 function klang(a,w,N){var L={a:a,w:w,p:N.p,v:N.v,bein:N.bein,gew:N.gew,geh:N.geh,mal:N.mal,H:haltung(N.p,N.v,N.bein,N.gew,N.geh,N.mal)};if(API.form&&!aus.koerper)API.form(L);if(w.ammo&&API.schuetzen&&!aus.schuetzen)API.schuetzen.form(L);if(API.richtung&&!aus.richtung)API.richtung.kipp(L);if(API.sturmform&&!aus.ansturm)API.sturmform(L);if(API.nachform&&!aus.schwung)API.nachform(L);return L.H}
 // Ansturm (kampfansturm.js): Seine Armhaltung bleibt, schwingt aber im Takt der neuen Beine
 function sturm(a,w){var A=M.ansturm;return A&&A.an&&A.staerke&&A.haltung?A.staerke(a,w,gang(a)):0}
 function rumpf(a,w,m,v,q){var H=q.H,k=q.o,G=stil(a),i;for(i in v)m[i]=mix(m[i],v[i],k);var geht=a.moveSpeed>1.5;
  m.lean+=k*(H.lean+3*sturm(a,w)-(geht&&G?G.lean:0)-(a.state==='charge'?6:0));m.tilt+=k*H.tilt;m.breath+=k*H.brust;m.head+=k*H.nick;return m}
 // Füße und Höhe als Versatz gegen das, was arena.js selbst rechnet. Das heutige Wippen (bob, depthDrop) muss heraus, sonst läge es über der Wurfbahn
 function koerper(a,r,q){var g=a.g,H=q.H,k=q.k,rs=Math.max(.3,a.renderScale||1),geht=a.moveSpeed>1.5,G=geht&&stil(a)||{run:0,offset:Math.PI,stance:0,bob:1,drop:0},sc=g.height/180*1.14,breit=klemm(.85+g.weight/420,.98,1.18)*(g.statureWide||1),tempo=klemm((a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/80,.2,1.25),vor=a.gaitForward!=null?a.gaitForward:1,td=a.gaitDepth||0,RI=API.richtung&&!aus.richtung?API.richtung.lage(a):null,vn=RI?RI.vor:vor,tn=RI?RI.td:td,      // vn, tn: Laufrichtung für die gemalte Seite (RN8)
   ql=q.B.ql,qr=q.B.qr,il=q.B.il,ir=q.B.ir,hinkt=Math.max(0,1-Math.min(ql,qr)),run=G.run*(1-hinkt),ph=a.phase||0,sr=M.stepPose(ph,tempo/1.25,run),sl=M.stepPose(ph+G.offset,tempo/1.25,run),weg=a.gaitStride||42*rs,
   bob=geht?((sr.landing+sl.landing)*.95-Math.abs(Math.sin(ph))*.35)*(1-hinkt*.55)*G.bob+G.drop:1.5,tief=geht?Math.max(0,sr.x*sr.load*td*(.24+.76*qr),sl.x*sl.load*td*(.24+.76*ql))*weg*sr.support/(2*sc*rs)*.85:0;
  function fuss(v,st,qu,la,F){var ext=(.24+.76*qu)*(1-la*.3),bx=geht?6*v+st.x*weg*st.support/(2*sc*breit*rs)*ext*vor+G.stance*v+(qu<.4?4:0)/* FS52: wie in arena.js */:v>0?14:-13,by=geht?st.x*weg*st.support/(2*sc*rs)*ext*td-st.lift*(2.5+tempo*2.5+run*6)*ext*(1-la*.75):0,mitte=-1+SEITE*v,d=(F[0]-mitte)*1.05,f=r&&r.feet&&r.feet[v>0?'r':'l'];
   // Beim Ein- und Ausblenden liegen alter und neuer Fuß auseinander: Er wird umgesetzt (angehoben), nicht über den Boden gezogen
   var x0=f?f.x:0,y0=f?f.y:0,x1=mitte+d/breit*vn+(H.spur?H.spur*v*(1-Math.min(1,Math.abs(vn))):0)/* FS52: breitbeinig von vorn */-bx,y1=F[1]+d*tn-by,heb=Math.min(BILD.HEB,.45*Math.hypot(x1-x0,y1-y0))*(1-Math.pow(1-2*k,4));
   var R={x:mix(x0,x1,k),y:mix(y0,y1,k)-heb,toe:mix(f&&f.toe||0,F[2]*vn-(geht?st.toe*vor:0),k)};
   if(F[3]>0){var h=H.huefte;R.ab=k*F[3];R.rx=k*API.gehen.rollX(F)*vn;R.ry=k*API.gehen.rollY(F);R.hx=k*h[0]*v*vn;R.hy=-k*h[1]*v}return R}/* FS16: Knöchel hebt sich beim Abrollen, Hüfte dreht und kippt */
  return Object.assign({},r,H.schulter?{schulter:H.schulter*q.o*q.arm*vn}:null,{lift:mix(r&&r.lift||0,H.t-bob-tief+Math.abs(RI?RI.sink:td)*5,q.o),feet:{r:fuss(1,sr,qr,ir,H.r),l:fuss(-1,sl,ql,il,H.l)}})}
 function arme(a,w,o,r,mh,oh,an,q){var H=q.H,k=q.o*q.arm,c=o.chest||{x:0,y:-50},s=(2-H.m.x)/19,mt=H.m.y-4-9*s,ot=H.o.y-4+9*s,mx=14-9*s,my=13+3*s+mt,fx=8+5*s,fy=11-2*s+ot,wi=H.an,ka=sturm(a,w),kw,d,hals=BILD.HALS,W=armart(a,w),zwei=!!w.twoHand,R;
  if(W&&W!==1){ka=W.sturm(w)?q.st:0;R=W.arme(a,w,H,o.shield);mx=R.m.x;my=R.m.y;fx=R.o.x;fy=R.o.y;wi=R.an;hals=Math.max(hals,R.dick)}
  // Schwert neben dem Kopf statt davor: Die Klinge bleibt HALS Punkte vom Gesicht weg
  {var kx=1-mx,ky=-16+H.nick-H.brust-my,e=Math.hypot(kx,ky);if(R||e>hals)wi=Math.max(wi,Math.atan2(ky,kx)+Math.asin(Math.min(.97,hals/e)))}
  kw=ka;
  if(ka>0){var S=M.ansturm.haltung(a,w,o.shield,-klemm(H.m.x<2?(2-H.m.x)/19:-(H.m.x-2)/19,-1,1),M.ansturm.naehe(a));// weiter vorgebeugt als heute: Arm hinten höher führen, sonst läge die Hand auf dem Rumpf und die Klinge dahinter
   var dr=zwei||w.sprite===1||w.sprite===5?0:.4*klemm((9-S.m.x)/22,0,1),px=S.m.x-9,py=S.m.y-1,hx=9+px*Math.cos(dr)-py*Math.sin(dr),hy=1+px*Math.sin(dr)+py*Math.cos(dr);S.an+=dr*.5;if(R&&!zwei&&w.sprite!==1&&w.sprite!==5){// RN5: Die Hand geht im Bogen um die Schulter nach oben und hinten, nicht geradeaus: Wer mit halber Wut rennt, hielte die Klinge sonst senkrecht vors Gesicht
     var th=Math.atan2(my-1,mx-9),r0=Math.hypot(mx-9,my-1),t1=Math.atan2(hy+mt*.6-1,hx-9),r1=Math.hypot(hx-9,hy+mt*.6-1);while(t1>th)t1-=P2;t1=mix(th,t1,ka);r1=mix(r0,r1,sanft(ka*3));hx=9+r1*Math.cos(t1);hy=1+r1*Math.sin(t1);mx=hx;my=hy;kw=sanft((ka-.25)/.75)}      // die Klinge kippt erst nach, wenn die Hand über Kopfhöhe ist
    else{mx=mix(mx,hx,ka);my=mix(my,hy+mt*.6,ka)}
    if(S.o){fx=mix(fx,S.o.x,ka);fy=mix(fy,S.o.y+ot*.6,ka)}
   d=S.an-wi;while(d>Math.PI)d-=P2;while(d<-1.5*Math.PI)d+=P2;wi+=d*kw;e=Math.hypot(mx-9,my-1);if(e>27){mx=9+(mx-9)/e*27;my=1+(my-1)/e*27}}
  if(zwei){fx=mx-9*Math.cos(wi);fy=my-9*Math.sin(wi)}      // zweite Hand am Schaft, wie supportGrip in arena.js
  var m0=r?r.main:mh,o0=r?r.off:oh,a0=r?r.angle:an;d=wi-a0;while(d>Math.PI)d-=P2;while(d<-1.5*Math.PI)d+=P2;
  return Object.assign({},r,{main:{x:mix(m0.x,c.x+mx,k),y:mix(m0.y,c.y+my,k)},off:{x:mix(o0.x,c.x+fx,k),y:mix(o0.y,c.y+fy,k)},angle:a0+d*k})}
 function kaputt(e){BILD.fehler=e;BILD.an=false;if(root.console)root.console.error('Lauf abgeschaltet:',e)}
 function holen(a,w){try{return hol(a,w)}catch(e){kaputt(e);return null}}
 var motion=KS.motion,evade=KS.evade,pose=KS.pose;
 KS.motion=function(a,w,m){var q=m&&m.enabled?holen(a,w):null;if(!q)return motion.apply(this,arguments);var v={lean:m.lean,tilt:m.tilt,head:m.head,breath:m.breath},n=motion.apply(this,arguments);try{return rumpf(a,w,n,v,q)}catch(e){kaputt(e);return n}};
 KS.evade=function(a,w){var r=evade.apply(this,arguments),q=holen(a,w);if(!q)return r;try{return koerper(a,r,q)}catch(e){kaputt(e);return r}};
 KS.pose=function(a,w,o,mh,oh,an){var r=pose.apply(this,arguments),q=holen(a,w);if(!q)return r;try{return arme(a,w,o,r,mh,oh,an,q)}catch(e){kaputt(e);return r}};
 BILD.hol=hol;BILD.darf=darf;BILD.bald=bald;BILD.uhr=uhr;if(innen)innen.nach();return true}

// RN_FREI: RN3 am 23.12.2026 von Thomas freigegeben, nach der Schlussprüfung (RN12) am 24.12.2026 im Spiel an. Aus mit ?rn=0
var API={TEILE:TEILE,EINHEIT:EINHEIT,SCHWERE:SCHWERE,SEITE:SEITE,GEWICHT:GEWICHT,RN_FREI:true,teile:teile,aus:aus,teil:teil,schritt:schritt,haltung:haltung,lage:lage,gang:gang,gangart:gangart,sturmlauf:sturmlauf,richt:richt,stil:stil,GANG:GANG,start:null,bild:BILD,anschluss:anschluss,einsetzen:einsetzen,stellen:stellen};
root.AT3LAUF=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
