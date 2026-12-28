// WAS DIE DATEI TUT: FS16 (NATUERLICH_FAHRPLAN.md): natürliches Gehen im Arena-Kampf, als Teil des Laufs (../kampflauf.js). Nur Bild, seit FS19 eingeschaltet, aus mit ?fs16=0.
// Der Lauf fängt sonst erst ab Tempo 45 an, darunter malte der alte Zeichner. Mit dieser Datei geht es vom ersten Schritt an in einer einzigen Rechnung weiter: Stehen → Gehen → Laufen → Rennen.
// · anteil(a, v) → 0 (Lauf, genau wie ohne diese Datei) bis 1 (Gehen). Steht als L.geh in der Lage und geht als letzte, freiwillige Angabe an schritt() und haltung(). Seitwärts und rückwärts bleiben beim heutigen Bild (FS17).
// · schritt(v): Doppelschritt und Bodenzeit. Beim Gehen ist immer ein Fuß am Boden (über 50 %), beim Wechsel stehen beide.
// · haltung(p, v, bein, gew, S): Der Körper wird vom Standbein getragen und schwingt wie ein umgedrehtes Pendel darüber: in der Mitte am höchsten, beim Aufsetzen am tiefsten. Von oben fällt er mit der Schwere auf das neue Bein,
//   das gibt kurz nach. Ferse zuerst, Sohle flach, dann rollt der Fuß über den Ballen ab. Hüfte und Schultern drehen gegeneinander, die Hüfte sinkt auf der Schwungseite, Brust, Kopf und Hände kommen später nach.
// · Fuß F = [x, y, Zehe, ab]: ab = 1 heißt, der Knöchel hebt sich mit der Ferse (roll). x und y meinen weiter die Stelle, an der die Sohle liegt, darum rutscht auch beim Abrollen nichts.
// · arm(a, b): Nah am Gegner bleiben Waffe und Schild in der heutigen Deckung (0), erst mit Abstand schwingen die Arme (1).
// Kein Zufall, kein Feld am Kämpfer, nichts im Spielstand. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var P2=Math.PI*2,MITTE=.18,BEIN=31.4,EX=K.EINHEIT.x,SEITE=K.SEITE,VORN=1.5;
// LAUF: Tempo, in dem aus Gehen Laufen wird. WEG: Doppelschritt = [fest, je Tempo] × Beinlänge. BODEN: Bodenzeit je Fuß [fest, je Tempo]. FERSE: Höhe des Schwungfußes. VOR: Vorlage. ARM: Armschwung.
// HUEFTE, SCHULTER: Drehung (Punkte nach vorn und hinten), KIPP: Hüfte sinkt auf der Schwungseite. BEUGE: Knie nie ganz gerade. SACK: Nachgeben beim Aufsetzen. NAH: Abstand zum Gegner, in dem die Deckung oben bleibt.
var S={an:true,LAUF:[50,82],WEG:[21,.72],BODEN:[.65,.0008],FERSE:[2.2,.045],VOR:[1.4,.045],ARM:[.2,.0075],HUEFTE:1.5,SCHULTER:1.7,KIPP:.6,BEUGE:.7,SACK:.8,NAH:[80,130]};
function kl(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a,b,k){return a+(b-a)*k}
function rund(p){p%=1;return p<0?p+1:p}
function kurve(T,W,s0,s1,q){var n=T.length,i=0;while(i<n-2&&q>T[i+1])i++;var d=T[i+1]-T[i],u=(q-T[i])/d,g=i?(W[i+1]-W[i-1])/(T[i+1]-T[i-1]):s0,h=i<n-2?(W[i+2]-W[i])/(T[i+2]-T[i]):s1,u2=u*u,u3=u2*u;
 return W[i]*(2*u3-3*u2+1)+g*d*(u3-2*u2+u)+W[i+1]*(3*u2-2*u3)+h*d*(u3-u2)}

// ── Wer geht? ── vorwärts (auch in die Tiefe), nicht im Seitschritt und nicht zurück
function vorwaerts(a){var W,w;if(!S.an||a.state==='circle'||a.state==='retreat'||!(W=K.gangart(a)))return 0;w=a.a||0;
 return sanft(((a.gaitForward==null?1:a.gaitForward)*Math.abs(Math.cos(w))+(a.gaitDepth||0)*Math.sin(w)-.1)/.4)*kl(1-1.6*((W.side||0)+(W.back||0)),0,1)}
function anteil(a,v){var f=vorwaerts(a);return f?f*(1-sanft((v-S.LAUF[0])/(S.LAUF[1]-S.LAUF[0]))):0}
// So stark ist der neue Zeichner beim Gehen da
function staerke(a,v){return v>2?vorwaerts(a)*sanft((v-2)/6)*(K.kampfschritt?1-K.kampfschritt.nah(a):1)/* FS17: nah am Gegner Kampfschritt */:0}
function arm(a,b){var i,x,d=1e9,rs=Math.max(.3,a.renderScale||1);for(i=0;i<b.actors.length;i++){x=b.actors[i];if(x.team===a.team||x.down||x.g&&x.g.dead)continue;d=Math.min(d,Math.hypot(x.x-a.x,x.y-a.y))}return sanft((d/rs-S.NAH[0])/(S.NAH[1]-S.NAH[0]))}

// ── Schritt ── Einheiten wie schritt() in kampflauf.js
function schritt(v,mal){var weg=(S.WEG[0]+S.WEG[1]*v)*(mal||1)/* FS18 */;return{weg:weg,boden:Math.min(S.BODEN[0]-S.BODEN[1]*v,36/weg)}}

// ── Fuß ── Stand: gleichmäßig nach hinten. Zehe: Ferse setzt auf (Spitze oben), Sohle flach, Ferse löst sich, Abdruck über den Ballen
var BQ=[0,.13,.3,.56,.82,1],BZ=[-.34,-.05,0,.03,.34,.74],SQ=[0,.22,.48,.74,.92,1],SX=[-1,-.83,-.08,.68,1.03,1],SY=[0,-.72,-1,-.62,-.22,0],SZ=[.74,.82,.2,-.24,-.36,-.34];
function fuss(p,halb,b,hoch,seite){var q=rund(p-MITTE+b/2),x=-1+VORN+seite,s,r;if(q<=b){q/=b;return[x+halb*(1-2*q),0,kurve(BQ,BZ,3,2.1,q),1]}
 s=1-b;q=(q-b)/s;r=-2*s/b;return[x+halb*kurve(SQ,SX,r,r,q),Math.min(0,hoch*kurve(SQ,SY,-2.6,2.6,q)),kurve(SQ,SZ,2.1*s/b,3*s/b,q),1]}
// Knöchel gegen die Stelle, an der der Fuß liegt: Die Sohle dreht um die Zehenspitze (Ferse oben) oder um die Ferse (Spitze oben)
function rollX(F){var p=F[2]>0?7:-3;return F[3]?F[3]*p*(1-Math.cos(F[2])):0}
function rollY(F){return F[3]?-F[3]*Math.abs((F[2]>0?7:3)*Math.sin(F[2])):0}

// ── Körperhöhe ── (+ = tiefer) so tief, wie das Bein reicht, das gerade weiter ausgestreckt ist, weich gewechselt; dazu gibt das neue Bein nach dem Aufsetzen nach
function braucht(F,x,co,si){var d=F[0]+rollX(F)-x*co-30*si;return F[1]+rollY(F)-x*si+30*co-Math.sqrt(Math.max(400,BEIN*BEIN-d*d))}
// Beide Seiten gleich gerechnet (Hüfte genau über der Fußspur), sonst sänke er auf dem einen Bein tiefer und hinkte
function traegt(p,G){var c=Math.cos(P2*(p+.07))*S.HUEFTE,r=braucht(fuss(p,G.halb,G.b,G.hoch,SEITE),SEITE+c,G.co,G.si),l=braucht(fuss(p+.5,G.halb,G.b,G.hoch,-SEITE),-SEITE-c,G.co,G.si),m=Math.max(r,l),W=.8;return m+W*Math.log(Math.exp((r-m)/W)+Math.exp((l-m)/W))}
// Er sinkt schon, bevor das neue Bein aufsetzt (VORAUS, Anteil des Doppelschritts), sonst fiele er schneller, als es die Schwere erlaubt
var VORAUS=[0,.035,.07,.105];
function hoehe(p,G){var z=rund((p-MITTE+G.b/2)*2)/(2*G.b),u=kl(z/.62,0,1),h=0,i;for(i=0;i<4;i++)h+=traegt(p+VORAUS[i],G)/4;return h+S.BEUGE+G.sack*28.9*u*u*(1-u)*(1-u)*(1-u)}
function haltung(p,v,bein,gew,C){
 var u=v/bein,b=C.boden,halb=b*C.weg/EX/2,klein=kl(halb/12,.25,1),lean=S.VOR[0]+S.VOR[1]*u,tilt=.012+.0005*u,G={b:b,halb:halb,hoch:(S.FERSE[0]+S.FERSE[1]*u)*klein,co:Math.cos(tilt),si:Math.sin(tilt),sack:S.SACK*klein*(.6+.8*gew)},
  t=hoehe(p,G),m=(traegt(0,G)+traegt(.125,G)+traegt(.25,G)+traegt(.375,G))/4+S.BEUGE+.3*G.sack,rate=v/(C.weg*bein),T=t-m,
  spaet=function(sek,stark){return stark*(hoehe(p-Math.min(.12,sek*rate),G)-m)},
  brust=spaet(.04,.92),kopf=spaet(.075,.78),mh=spaet(.09,1.1),oh=spaet(.1,1.15),
  c=Math.cos(P2*(p+.07)),s=Math.cos(P2*(p+.03))*(S.ARM[0]+S.ARM[1]*u),d=Math.cos(P2*(p-MITTE));
 return{geh:1,t:t,lean:lean+.3*brust+.5*Math.cos(2*P2*(p+.02))*klein,tilt:tilt,r:fuss(p,halb,b,G.hoch,SEITE),l:fuss(p+.5,halb,b,G.hoch,-SEITE),
  m:{x:2-19*s,y:4+9*s+mh-brust},o:{x:17*s,y:4-9*s+oh-brust},an:-.93-.28*s+.03*(mh-T),kopf:0,brust:brust-T,nick:kopf-T,
  huefte:[S.HUEFTE*c*klein,S.KIPP*d*klein],schulter:-S.SCHULTER*Math.cos(P2*(p+.05))*klein}}
// Gehen und Laufen gemischt (k = 1: Gehen)
function mische(H,G,k){var q,R={};for(q in H)R[q]=typeof H[q]==='number'&&G[q]!==undefined?mix(H[q],G[q],k):H[q];
 ['r','l'].forEach(function(s){R[s]=[mix(H[s][0],G[s][0],k),mix(H[s][1],G[s][1],k),mix(H[s][2],G[s][2],k),k]});['m','o'].forEach(function(s){R[s]={x:mix(H[s].x,G[s].x,k),y:mix(H[s].y,G[s].y,k)}});
 R.huefte=[G.huefte[0]*k,G.huefte[1]*k];R.schulter=G.schulter*k;R.geh=k;return R}
K.gehen=S;S.anteil=anteil;S.staerke=staerke;S.arm=arm;S.schritt=schritt;S.haltung=haltung;S.mische=mische;S.rollX=rollX;S.rollY=rollY;
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
