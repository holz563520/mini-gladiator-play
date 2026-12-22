// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Schritt RN1 (RENNEN_FAHRPLAN.md): der Lauf des Taschendiebs (ludus/dieb-figur.js, LAUF und rennBild) als stufenlose Rechnung nach Tempo und Beinlänge, ohne Rutschen.
// Reine Rechnung (self.AT3LAUF, in Node module.exports), noch NICHT im Spiel geladen; das macht RN3. Kein Zufall, keine Uhr, kein Feld am Kämpfer, nichts im Spielstand.
// RN15 Schwerkraft: Im Flug fällt der Körper mit fester Erdbeschleunigung (SCHWERE), beim Aufkommen sackt er schnell ein, danach drückt er sich langsamer ab. Brust, Kopf, Arme und Waffe folgen mit Verzögerung.
// · Gewicht (überall letzte, freiwillige Angabe; Vorgabe GEWICHT): 0 = leicht (fliegt länger, federt) bis 1 = schwer (fliegt kürzer, kommt härter auf). RN6 setzt es je Mann in vor(L) mit L.gew.
// · schritt(v, bein) → {weg, boden, flug}: Doppelschritt in Weltpunkten, Anteil am Boden je Fuß, Anteil ganz in der Luft.
// · haltung(p, v, bein) → H {t, lean, tilt, r, l:[x, y, Zehe], m, o:{x, y} von der Brust (Vorlage, −50) aus, an, kopf, brust, nick}, Maße wie rennBild (Figurenmaß, nicht Weltpunkte).
//   brust, nick = Brust und Kopf zusätzlich tiefer als der Körper (in arena.js motion.breath und motion.head).
//   Figurenmaß × EINHEIT × bein = Weltpunkte. EINHEIT.x gilt für 84 kg (Breite 1,05); für andere Breiten r[0] und l[0] vor dem Zeichnen × 1.05 / Breite nehmen, sonst rutscht der Fuß.
// · lage(a, w, zeit) → L oder null: eigener Takt je Kämpfer, darf je Bild beliebig oft gerufen werden (zählt einmal).
//   Ändert sich die Schrittlänge, während ein Fuß steht, rückt p so nach, dass dieser Fuß liegen bleibt. Darum rutscht auch beim Anlaufen und Bremsen nichts.
// · teil(name, {vor(L), nach(L), stellen}): vor läuft, bevor weitergezählt wird (L.p ist noch das letzte Bild, L.H fehlt), nach mit fertiger Haltung. Fehler: nur dieser Teil ist aus (AT3LAUF.aus[name]).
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
function schritt(v,bein,gew){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);gew=gewicht(gew);var weg=33+.48*v,b=.5-stufe(FLUGZEIT,v)*dreier(FLUGW,gew)*Math.max(v,45)/weg;b=Math.min(b,38/weg);return{weg:weg*bein,boden:b,flug:Math.max(0,1-2*b)}}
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

function haltung(p,v,bein,gew){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);p=zahl(p,0);gew=gewicht(gew);
 var u=v/bein,S=schritt(v,1,gew),b=S.boden,halb=b*S.weg/EINHEIT.x/2,weit=reich(v),hoch=stufe(FERSE,u),lean=stufe(VORLAGE,u),s=Math.cos(P2*p)*stufe(SCHWUNG,u),tilt=.12*lean/14,
  F=federn(v,bein,gew,b,halb,tilt),t=hoehe(F,p),T=t-F.mitte,brust=nach(F,p,.022,.9),kopf=nach(F,p,.04,.72),m=nach(F,p,.055,1.15),o=nach(F,p,.065,1.25);
 return{t:t,lean:lean+.35*brust,tilt:tilt,r:fuss(p,halb,weit,b,hoch,SEITE),l:fuss(p+.5,halb,weit,b,hoch,-SEITE),
  m:{x:2-19*s,y:4+9*s+m-brust},o:{x:17*s,y:4-9*s+o-brust},an:-1.05-.28*s+.03*(m-T),kopf:-tilt/2,brust:brust-T,nick:kopf-T}}

// ── Teile ──
var teile={},aus={},reihe=[];
function teil(name,def){if(TEILE.indexOf(name)<0||!def)return false;teile[name]=def;delete aus[name];ordnen();return true}
function ordnen(){reihe=TEILE.filter(function(n){return teile[n]&&!aus[n]})}
// Einen Anschluss aller Teile rufen; false = einer ist ausgefallen, dann alles noch einmal ohne ihn
function rufe(was,L){for(var i=0;i<reihe.length;i++){var f=teile[reihe[i]][was];if(f)try{f(L)}catch(e){aus[reihe[i]]=e;ordnen();return false}}return true}

// ── Takt je Kämpfer ──
var LAUFEN={move:1,circle:1,flank:1,retreat:1,charge:1},merk=new WeakMap();
function staerke(a,v){var W=a.gaitW;if(!W||a.gaitOff||a.down||!(LAUFEN[a.state]||a.runAttack&&a.wind>0))return 0;
 var u=klemm((v-FLUG_VON)/(FLUG_BIS-FLUG_VON),0,1);return(a.state==='charge'?1:klemm((W.jog||0)+(W.sprint||0),0,1))*u*u*(3-2*u)}
// Um d Weltpunkte weiter. Der Standfuß liegt weg × (p − MITTE) hinter der Mitte: wird weg größer oder kleiner, rückt p zur Mitte hin oder von ihr weg, der Fuß bleibt liegen
function weiter(S,d,v,bein,gew){var c=schritt(S.v,S.L.bein,S.L.gew),n=schritt(v,bein,gew),p=rund(S.p+d/c.weg),h=rund((p-MITTE+.25)*2)/2-.25;
 return Math.abs(h)<=c.boden/2?rund(p-h+h*c.weg/n.weg):p}

function lage(a,w,zeit){
 if(!a||!a.g||zahl(zeit,null)===null)return null;
 var rs=Math.max(.3,a.renderScale||1),v=Math.max(0,zahl(a.gaitSpeed,zahl(a.moveSpeed,0)))/rs,k=staerke(a,v),S=merk.get(a),ri=zahl(a.gdir,zahl(a.a,0));
 if(S&&S.zeit===zeit&&S.x===a.x&&S.y===a.y&&S.v===v&&S.k===k&&S.w===w)return S.L;
 var d=S?Math.hypot(a.x-S.x,a.y-S.y)/rs:0,dt=S?zeit-S.zeit:0;
 if(S&&(dt<0||d>40))S=null;
 var N={zeit:zeit,x:a.x,y:a.y,v:v,k:k,w:w,ri:ri,acc:S?S.acc:0,dreh:S?S.dreh:0,p:0,von:zeit,L:null};
 if(S&&dt>0){var g=1-Math.exp(-10*dt),dr=Math.atan2(Math.sin(ri-S.ri),Math.cos(ri-S.ri));N.acc+=((v-S.v)/dt-S.acc)*g;N.dreh+=(dr/dt-S.dreh)*g}
 merk.set(a,N);if(!(k>0))return null;
 var alt=S&&S.L?S:null,L;if(alt)N.von=alt.von;
 do{L={a:a,w:w,k:k,p:alt?alt.p:rund(zahl(a.phase,0)/P2),v:v,bein:(a.g.height||180)/180,gew:GEWICHT,H:null,seit:zeit-N.von,acc:N.acc,dreh:N.dreh,tiefe:klemm(zahl(a.gaitDepth,0),-1,1)};
  if(!rufe('vor',L))continue;
  if(alt)L.p=weiter(alt,d,v,L.bein,L.gew);L.H=haltung(L.p,v,L.bein,L.gew);
  if(rufe('nach',L))break}while(true);
 N.p=L.p;N.L=L;return L}

// RN_FREI: erst nach der Freigabe von RN3 durch Thomas auf true
var API={TEILE:TEILE,EINHEIT:EINHEIT,SCHWERE:SCHWERE,SEITE:SEITE,GEWICHT:GEWICHT,RN_FREI:false,teile:teile,aus:aus,teil:teil,schritt:schritt,haltung:haltung,lage:lage};
root.AT3LAUF=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
