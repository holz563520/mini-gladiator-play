// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „schuetzen“ (RN9, RENNEN_FAHRPLAN.md): Bogen und Armbrust gesenkt vor dem Körper, die Zughand schwingt frei; schnelles Rückwärts mit Blick zum Gegner. Dazu Wurfspeer, Wurfaxt und Netz.
// Zielen, Spannen, Schuss und Nachladen zeichnet immer der heutige Zeichner: Sobald einer ausholt, schießt oder nachlädt, ist der Lauf aus (frei). bald sagt vorher, wann das frühestens kommt, damit er weich ausblendet.
// Reine Rechnung, auch in Node: haltung(w, H, r, schild) → {m, o, an, dick}, Hände von der Brust aus, r = Anteil Rückwärts 0 bis 1. Nichts wird am Kämpfer gespeichert. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var G=typeof self!=='undefined'?self:{},NAH=9,FERN=-9,ARM=26.6,KURZ=.36;
// Hand am Bogen beim Rennen [x, y, Winkel] vorwärts und rückwärts, ruhig = wie viel vom Schwung bleibt (die Armbrust ist schwerer)
var TRAGEN={bow:{vor:[27,13,.2],rueck:[27,9,.06],ruhig:1},crossbow:{vor:[26,12,.36],rueck:[27,9,.12],ruhig:.6}},WURF={javelin:1,throwaxe:1,net:1};
function kl(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function mix(a,b,k){return a+(b-a)*k}
// Mehr als der volle Schwung läuft weich aus (wie in waffen.js)
function weich(s){var b=Math.abs(s);return b<=.7?s:(s<0?-1:1)*(.7+.3*Math.tanh((b-.7)/.3))}
function amArm(h,x){var dx=h.x-x,dy=h.y-1,e=Math.hypot(dx,dy);if(e>ARM){h.x=x+dx/e*ARM;h.y=1+dy/e*ARM}return h}

// Läuft er dem Blick entgegen? 0 = vorwärts oder seitlich, 1 = rückwärts. Aus der Laufrichtung im Bild (gaitForward, gaitDepth) und dem Blick
function rueck(a){var w=a.a||0,f=a.gaitForward==null?1:a.gaitForward,d=f*Math.abs(Math.cos(w))+(a.gaitDepth||0)*Math.sin(w);return sanft((.05-d)/.4)}

function haltung(w,H,r,schild){var s0=(2-H.m.x)/19,s=weich(s0),mt=H.m.y-4-9*s0,ot=H.o.y-4+9*s0,T=TRAGEN[w.id],W=!K.aus.waffen&&K.teile.waffen,u=-s,o,v;
 if(!T){// Wurfwaffen: Speer und Axt wie ihre Geschwister aus waffen.js, das Netz hängt vor dem Körper
  if(w.id==='net'){o=W.haltung({id:'fist',hand:'r'},H,false).o;ruhe(o);return{m:amArm({x:27-2*s,y:12+1.5*s+.6*mt},NAH),o:schild?{x:8+5*s,y:11-2*s+ot}:o,an:.35+.4*(H.an+1.05),dick:0}}
  o=W.haltung({id:w.id==='javelin'?'spear':'axe',hand:'r',sprite:w.id==='javelin'?1:2,weight:w.weight,item:w.item},H,schild);if(!schild)ruhe(o.o);return o}
 // rückwärts mit kurzen schnellen Schritten schwingt der freie Arm nur halb
 function ruhe(o){o.x=mix(o.x,0,.55*r);o.y=mix(o.y,17,.55*r)}
 // Zughand: der ferne Arm schwingt voll (wie in waffen.js), rückwärts hält er sich nah an der Sehne bereit
 o=amArm({x:FERN+5.5-15.5*u,y:18+8*u-10*u*u+ot},FERN);v=T.ruhig;
 return{m:amArm({x:mix(T.vor[0],T.rueck[0],r)-2.6*s*v*(1-.5*r),y:Math.min(17,mix(T.vor[1],T.rueck[1],r)+1.3*s*v+.8*mt)},NAH),
  o:amArm({x:mix(o.x,16+1.5*s,r),y:mix(o.y,6-1.2*s+.6*ot,r)},FERN),
  an:mix(T.vor[2],T.rueck[2],r)+(.07*s+.5*(H.an+1.05+.28*s0))*v,dick:0}}

// Rückwärts: kurze flache Schritte, Rumpf fast aufrecht, setzt mit dem Ballen auf. Kürzer wird der Schritt über L.bein, darum rutscht der Standfuß nicht
function vor(L){if(L.w&&L.w.ammo)L.bein*=1-KURZ*rueck(L.a)}
function form(L){if(!L.w||!L.w.ammo||!L.H)return;var r=rueck(L.a),H=L.H,f=1-KURZ*r;if(!(r>.001))return;
 fuss(H.r,1);fuss(H.l,-1);H.t=H.t*f+1.5*r;H.lean=mix(H.lean,2.5,r);H.tilt*=1-r;H.kopf*=1-r;H.brust*=f;H.nick*=f;
 function fuss(F,v){var m=-1+K.SEITE*v;F[0]=m+(F[0]-m)*f;F[1]*=1-.55*r;if(F[2]>0)F[2]*=1-.75*r}}

// Darf der Schütze gerade laufen? Nie beim Zielen, Spannen, Schießen, Nachladen
function frei(a,w){var M=G.MG,S=M&&M.skillMoves;return !!S&&S.active&&!a._ksOff&&!a.rex&&!a.hahn&&!a.pierceContact&&!(a.wind>0||a.swing>0||a.drawTimer>0||a.fullDraw)&&a.state!=='reload'&&a.state!=='bandage'}
// Sekunden, bis er frühestens zielt oder nachlädt (9 = nicht in Sicht)
function bald(b,a,w,t){if(a.wind>0||a.swing>0||a.state==='reload')return 0;if(!t||t.down)return 9;
 var d=Math.hypot(t.x-a.x,t.y-a.y),v=Math.max(20,a.moveSpeed||0),reich=w.range+(t.r||0),T=Math.max(0,a.cool||0,(a.retreat||0)-.3),q=a.lanePoint;
 // Auf der Flucht (rangedEscape in sim.js) schießt er erst, wenn er weit genug weg oder am Fluchtpunkt ist; dann lädt die Armbrust sofort neu
 if(a.state==='retreat'&&a.escapeTarget!=null&&a.escapePoint&&!(a.retreat>0)){var p=a.escapePoint,e=Math.max(0,Math.hypot(p.x-a.x,p.y-a.y)-12)/v,N=G.MG.T,nah=w.id==='crossbow'?N.misEscXbow:b.mission?N.misEscBow:150,i,h,c=Math.max(0,(a.escapeCheck||0)-b.time);
  // alle 0,25 s sieht er nach, ob der Verfolger noch nah genug ist
  for(i=0;i<b.actors.length;i++)if(b.actors[i].id===a.escapeTarget){h=b.actors[i];d=Math.hypot(h.x-a.x,h.y-a.y);h=v-(h.moveSpeed||0)*.5;e=Math.min(e,d+h*c>nah?c:h>1?c+Math.ceil((nah-d-h*c)/h/.25)*.25:9);break}
  return Math.max(e,a.reloadInterrupted?0:T)}
 if(q&&!(a.retreat>0))return Math.max(T,v<45?Math.max(0,(a.laneUntil||0)-b.time):Math.max(0,Math.hypot(q.x-a.x,q.y-a.y)-8)/v);      // läuft zu einer freien Schusslinie; wer noch langsam ist, kann bei jedem Nachsehen gleich schießen
 return Math.max(T,(d-reich)/(v+(t.moveSpeed||0))-.04)}

K.schuetzen={rueck:rueck,frei:frei,bald:bald,form:form,haltung:haltung};
// Für die Stellen in arena.js: Arme eines rennenden Schützen {k, m, o, an} oder null; fern: der ferne Unterarm schwingt hinter dem Rumpf statt davor
function lauf(a,w){return !K.aus.schuetzen&&K.bild&&K.bild.hol&&w&&TRAGEN[w.id]?K.bild.hol(a,w):null}
K.schuetze=function(a,w,c){var q=lauf(a,w);if(!q||!(q.o>0))return null;var R=haltung(w,q.H,rueck(a),false);return{k:q.o,m:{x:c.x+R.m.x,y:c.y+R.m.y},o:{x:c.x+R.o.x,y:c.y+R.o.y},an:R.an}};
K.fern=function(a,w){var q=lauf(a,w);return !!q&&q.o>.5&&rueck(a)<.5};
K.teil('schuetzen',{vor:vor,nach:form,
 gilt:function(a,w){return !!w.ammo&&w.hand!=='l'&&(!!TRAGEN[w.id]||!!WURF[w.id]&&!K.aus.waffen&&!!K.teile.waffen)},
 sturm:function(){return false},
 arme:function(a,w,H,schild){return haltung(w,H,rueck(a),schild)},
 stellen:[
  // Schützen haben in arena.js feste Hände, die nach KS.pose alles überschreiben: dort die Arme des Laufs dazumischen
  ['weaponAngle=localAim;}if(reloading){mainHand=','weaponAngle=localAim;}{const q=self.AT3LAUF?.schuetze?.(a,w,chest);if(q){const k=q.k;mainHand={x:mainHand.x+(q.m.x-mainHand.x)*k,y:mainHand.y+(q.m.y-mainHand.y)*k};offHand={x:offHand.x+(q.o.x-offHand.x)*k,y:offHand.y+(q.o.y-offHand.y)*k};weaponAngle+=(q.an-weaponAngle)*k;}}if(reloading){mainHand='],
  ['rangedPose&&!noHold&&!rising&&!(a.kneeTimer>0)&&!g.dead||reloading','rangedPose&&!noHold&&!rising&&!(a.kneeTimer>0)&&!g.dead&&!self.AT3LAUF?.fern?.(a,w)||reloading']]});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
