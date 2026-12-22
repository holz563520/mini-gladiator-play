// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Schritt RN1 (RENNEN_FAHRPLAN.md): der Lauf des Taschendiebs (ludus/dieb-figur.js, LAUF und rennBild) als stufenlose Rechnung nach Tempo und Beinlänge, ohne Rutschen.
// Reine Rechnung (self.AT3LAUF, in Node module.exports), noch NICHT im Spiel geladen; das macht RN3. Kein Zufall, keine Uhr, kein Feld am Kämpfer, nichts im Spielstand.
// · schritt(v, bein) → {weg, boden, flug}: Doppelschritt in Weltpunkten, Anteil am Boden je Fuß, Anteil ganz in der Luft.
// · haltung(p, v, bein) → H {t, lean, tilt, r, l:[x, y, Zehe], m, o:{x, y} von der Brust (Vorlage, −50) aus, an, kopf}, Maße wie rennBild (Figurenmaß, nicht Weltpunkte).
//   Figurenmaß × EINHEIT × bein = Weltpunkte. EINHEIT.x gilt für 84 kg (Breite 1,05); für andere Breiten r[0] und l[0] vor dem Zeichnen × 1.05 / Breite nehmen, sonst rutscht der Fuß.
// · lage(a, w, zeit) → L oder null: eigener Takt je Kämpfer, darf je Bild beliebig oft gerufen werden (zählt einmal).
//   Ändert sich die Schrittlänge, während ein Fuß steht, rückt p so nach, dass dieser Fuß liegen bleibt. Darum rutscht auch beim Anlaufen und Bremsen nichts.
// · teil(name, {vor(L), nach(L), stellen}): vor läuft, bevor weitergezählt wird (L.p ist noch das letzte Bild, L.H fehlt), nach mit fertiger Haltung. Fehler: nur dieser Teil ist aus (AT3LAUF.aus[name]).
(function(root){
'use strict';
var P2=Math.PI*2,EINHEIT={x:1.14*1.05,y:1.14},MITTE=.18,REICH=38,FLUG_VON=45,FLUG_BIS=75;
var TEILE=['wechsel','waffen','koerper','menge','richtung','schuetzen','ansturm','schwung'];
function klemm(x,u,o){return x<u?u:x>o?o:x}
function zahl(x,s){return x===x&&typeof x==='number'?x:s}
function rund(p){p%=1;return p<0?p+1:p}
// Werte nach Tempo, bezogen auf 180 cm: [Tempo, Wert], gerade dazwischen
function stufe(K,u){if(u<=K[0][0])return K[0][1];for(var i=1;i<K.length;i++)if(u<=K[i][0]){var q=K[i-1],s=K[i];return q[1]+(s[1]-q[1])*(u-q[0])/(s[0]-q[0])}return K[K.length-1][1]}
// Vorschläge (Regel 11), RN3 stellt sie ein. Bei 125 genau der Dieb.
var VORLAGE=[[45,6],[125,14],[230,18.5]],FERSE=[[45,11],[125,19],[165,22.6],[230,25]],SCHWUNG=[[45,.55],[125,1]],WIPPEN=[[45,.65],[125,1],[230,1.1]];

function standweg(v,bein){return Math.min(REICH,20+.114*v)*bein}
function schritt(v,bein){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);var weg=(31+.43*v)*bein,b=standweg(v,bein)/weg;return{weg:weg,boden:b,flug:Math.max(0,1-2*b)}}

// Weiche Kurve durch Stützpunkte (Steigung am Rand vorgegeben, innen aus den Nachbarn): kein Knick, kein Sprung
function kurve(T,W,n,s0,s1,q){var i=0;while(i<n-2&&q>T[i+1])i++;var d=T[i+1]-T[i],u=(q-T[i])/d,
 g=i?(W[i+1]-W[i-1])/(T[i+1]-T[i-1]):s0,h=i<n-2?(W[i+2]-W[i])/(T[i+2]-T[i]):s1,u2=u*u,u3=u2*u;
 return W[i]*(2*u3-3*u2+1)+g*d*(u3-2*u2+u)+W[i+1]*(3*u2-2*u3)+h*d*(u3-u2)}
// Schwungbein: Stützpunkte des Diebs als Anteil der Schwungzeit; x in halben Standwegen um die Mitte, y in Fersenhöhen
var SQ=[0,.21875,.4375,.6875,.875,1],SX=[-1,-1.1875,-.1875,.9375,1.3125,1],SY=[0,-.737,-1,-.737,-.21,0],SZ=[.5,.95,.5,-.05,-.3,-.22],BQ=[0,.5,1],BZ=[-.22,0,.5];
// Fuß an der Stelle p: am Boden wandert er genau so schnell zurück, wie der Körper vorwärts kommt
function fuss(p,halb,b,hoch,seite){var q=rund(p-MITTE+b/2);
 if(q<=b){q/=b;return[-1+seite+halb*(1-2*q),0,kurve(BQ,BZ,3,.25,1.4,q)]}
 var s=1-b,r=-2*s/b;q=(q-b)/s;return[-1+seite+halb*kurve(SQ,SX,6,r,r,q),Math.min(0,hoch*kurve(SQ,SY,6,0,0,q)),kurve(SQ,SZ,6,1.4*s/b,.25*s/b,q)]}

function haltung(p,v,bein){v=klemm(zahl(v,0),0,400);bein=zahl(bein,1);p=zahl(p,0);
 var u=v/bein,b=schritt(v,1).boden,halb=standweg(v,1)/EINHEIT.x/2,hoch=stufe(FERSE,u),lean=stufe(VORLAGE,u),s=Math.cos(P2*p)*stufe(SCHWUNG,u),tilt=.12*lean/14;
 return{t:.6+3.6*stufe(WIPPEN,u)*Math.cos(2*P2*(p-MITTE)),lean:lean,tilt:tilt,r:fuss(p,halb,b,hoch,2),l:fuss(p+.5,halb,b,hoch,-2),
  m:{x:2-19*s,y:4+9*s},o:{x:17*s,y:4-9*s},an:-1.05-.28*s,kopf:-tilt/2}}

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
function weiter(S,d,v,bein){var c=schritt(S.v,S.L.bein),n=schritt(v,bein),p=rund(S.p+d/c.weg),h=rund((p-MITTE+.25)*2)/2-.25;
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
 do{L={a:a,w:w,k:k,p:alt?alt.p:rund(zahl(a.phase,0)/P2),v:v,bein:(a.g.height||180)/180,H:null,seit:zeit-N.von,acc:N.acc,dreh:N.dreh,tiefe:klemm(zahl(a.gaitDepth,0),-1,1)};
  if(!rufe('vor',L))continue;
  if(alt)L.p=weiter(alt,d,v,L.bein);L.H=haltung(L.p,v,L.bein);
  if(rufe('nach',L))break}while(true);
 N.p=L.p;N.L=L;return L}

// RN_FREI: erst nach der Freigabe von RN3 durch Thomas auf true
var API={TEILE:TEILE,EINHEIT:EINHEIT,RN_FREI:false,teile:teile,aus:aus,teil:teil,schritt:schritt,haltung:haltung,lage:lage};
root.AT3LAUF=API;if(typeof module==='object'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
