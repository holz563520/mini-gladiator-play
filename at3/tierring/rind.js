// WAS DIE DATEI TUT: Rinder im Turnierring (Schritt TK5, TIERTURNIER_FAHRPLAN.md; meldet sich bei tierring.js als AT3TIERRING.art.rind an). Hier zählt Schieben statt Bluten.
// Gekämpft wird mit dem fertigen Kampf Rind gegen Rind (stier-stiere.js über fangtier.js, alles unverändert): drohen, anlaufen, Stirn an Stirn, schieben. Neu ist nur, wer gewonnen hat.
//
// Regel: Wer den anderen in Summe eine ganze Körperlänge wegschiebt (LAENGE, Mittel beider Tiere), hat gewonnen (ende 'schub'). Dem Verlierer sinkt der Mut auf null, er dreht ab wie sonst auch,
//  dann ist Schluss, damit man es sieht. Gibt ein Rind vorher von selbst auf, ist es 'aufgabe'. Nach 60 s ('zeit') gewinnt, wer weiter geschoben hat, sonst wer mehr Kraft übrig hat.
//  Schieben beide abwechselnd, hebt es sich auf, wie beim Tauziehen. Das Handtuch einer Seite zählt nicht, nur „Towel now“ (halt).
// Puste: Jede Runde kostet 8 Punkte (PUSTE), sie stehen schon im hp des Ergebnisses. Mit hp 80 startet ein Rind mit 80 Kraft und bekommt im Kampf auch nie mehr, es schiebt also schwächer.
//  Der Eimer Wasser zwischen den Runden (8 Punkte) gilt für Rinder nicht, sonst wäre die Puste gleich wieder da (TK10).
// Kein Rind stirbt, auch nicht mit tuch 0: Kopf, Hals und Brust behalten einen letzten Rest, das Blut bleibt über der Todesgrenze.
// Zum Zeichnen (TK12): b.ring.schub = Stand von -1 (b hat gewonnen) bis 1 (a hat gewonnen), b.ring.ziel = Körperlänge in Bildpunkten.
// Kosten: nichts, bis das erste Rind in den Ring kommt. Notausschalter ?tk5=0, ?tk2=0 und ?tk=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]tk5=0(?![0-9])/.test(root.location.search||''));
var LAENGE=1,PUSTE=8,SEK=60,MINDEST=35,REST=.01,BLUT=17;      // MINDEST: unter 30 Kraft läuft ein Rind nicht mehr an (stier-stiere.js face), zwei solche stünden sich nur gegenüber. REST, BLUT wie tierring.js
function boden(o,k,min){var v=Math.max(min,+o[k]);Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return v},set:function(x){v=x>min?x:min}})}
function hp(t){return t.hp==null?100:Math.max(1,Math.min(100,+t.hp||0))}
function kraft(a){if(a.energy>a.puste)a.energy=a.puste}
function raus(a){return !!(a.fled||a.fleeing||a.aufgabe||a.surrendered)}
function start(b){var R=b.ring,s=root.STIER.K.SCALE,L=0;[R.a,R.b].forEach(function(a,i){a.puste=Math.max(MINDEST,hp(i?R.w.b:R.w.a));kraft(a);L+=a.P.SH.L*a.P.sz*s/2;
  ['kopf','hals','brust'].forEach(function(p){boden(a.tissue,p,a.max[p]*REST)});boden(a,'blood',BLUT)});
 R.ziel=L*LAENGE;R.weg=0;R.mitte=null;R.schub=0;R.fest=-1}
// Gezählt wird nur Stirn an Stirn: wie weit die Mitte des Paars zur Seite des anderen wandert
function schritt(b){var R=b.ring,A=R.a,B=R.b,m;kraft(A);kraft(B);
 if(R.fest<0){if(A.xl&&A.xl.on&&A.xl===B.xl){m=(A.x+B.x)/2;if(R.mitte!=null)R.weg+=(m-R.mitte)*(B.x>=A.x?1:-1);R.mitte=m}else R.mitte=null;
  R.schub=Math.max(-1,Math.min(1,R.weg/R.ziel));if(Math.abs(R.schub)>=1)R.fest=R.schub>0?0:1}
 if(R.fest>=0)(R.fest?A:B).morale=0}
function ende(b){var R=b.ring,A=R.a,B=R.b,a=raus(A),z=raus(B);
 if(R.fest>=0)return a||z||R.n>=SEK*60?{ende:'schub',sieger:R.fest}:null;
 if(a||z)return{ende:'aufgabe',sieger:a&&z?vorn(R):a?1:0};
 return R.n>=SEK*60?{ende:'zeit',sieger:vorn(R)}:null}
function vorn(R){var d=R.weg||R.a.energy-R.b.energy;return d?d>0?0:1:-1}
function ergebnis(b,e){if(b.ring.n)[e.a,e.b].forEach(function(x){x.hp=Math.max(1,x.hp-PUSTE)});return e}
root.AT3TIERRING.art.rind={einheit:'bull',klassen:['rind'],dateien:['stier-tiere','stier-stiere'],sek:SEK,kann:function(){return !AUS},start:start,schritt:schritt,ende:ende,ergebnis:ergebnis,LAENGE:LAENGE,PUSTE:PUSTE};
})(typeof self!=='undefined'?self:globalThis);
