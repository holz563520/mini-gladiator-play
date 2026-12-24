// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „waffen“ (RN5, RENNEN_FAHRPLAN.md): Armhaltung je Waffe beim Rennen: Einhand ohne Schild, Fäuste, Zweihand, Speer und Dreizack (mit und ohne Schild), Linkshänder.
// Einhandwaffe mit Schild bleibt wie in RN3 (../kampflauf.js). Bogen, Armbrust und Wurfwaffen (w.ammo) zeichnet weiter der heutige Zeichner. Reine Rechnung, auch in Node: haltung(w, H, schild) → {m, o, an, dick}.
// m = Hand an der Waffe, o = andere Hand, beide von der Brust aus (Blick nach +x), an = Waffenwinkel (0 = vorn, −π/2 = oben), dick = Abstand, den die Waffe vom Gesicht hält.
// Nahe Schulter bei x = 9, ferne bei −9, Armlänge 27 (arena.js). Wer links hält, führt die Waffe mit dem fernen Arm; arena.js legt sie dann hinter den Rumpf und tauscht die Hände selbst.
// Der Schwung kommt aus H (Haupthand 2 − 19 s, andere Hand 17 s), so wirken Änderungen anderer Teile an H auch hier. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var ARM=26.6,NAH=9,FERN=-9;
// Halbe Breite des Waffenkopfs (bladeSurface und weaponDraw in arena.js), mit der Güte q wachsen Axt und Hammer
var BREIT={axe:9,doubleaxe:9,hammer:9,mace:9,club:7,halberd:12,trident:9};
function dick(w){var b=BREIT[w.id];return b?14+b+(w.id==='axe'||w.id==='doubleaxe'||w.id==='hammer'?Math.min(6,w.item&&w.item.q||0):0):13}
function spiess(w){return w.sprite===1||w.sprite===5}
function amArm(h,x){var dx=h.x-x,dy=h.y-1,e=Math.hypot(dx,dy);if(e>ARM){h.x=x+dx/e*ARM;h.y=1+dy/e*ARM}return h}
// Freier Arm im vollen Schwung, von der Brust aus. u = 1 hinten: Ellbogen weit zurück, Hand an der Hüfte; −1 vorn: Faust vor der Brust. Die Hand läuft unter der Schulter durch, nie dicht an ihr vorbei,
// sonst klappt der Ellbogen vors Gesicht. Der ferne Arm greift weiter vor, damit man die Faust neben dem Rumpf sieht
// FS16: Beim Gehen (geh = 1) hängt der Arm locker herunter und pendelt aus der Schulter, der Ellbogen ist nur leicht gebeugt
function frei(u,fern,tief,geh){var F=lauf(u,fern,tief),x,y;if(!(geh>0))return F;x=2.5-15*u;y=1+Math.sqrt(24.8*24.8-x*x)-1.6*Math.max(0,-u)+.5*tief;x+=fern?FERN:NAH;return amArm({x:F.x+(x-F.x)*geh,y:F.y+(y-F.y)*geh},fern?FERN:NAH)}
function lauf(u,fern,tief){return amArm({x:fern?FERN+5.5-15.5*u:NAH+3-11.5*u-1.5*u*u,y:18+8*u-10*u*u+tief},fern?FERN:NAH)}
// Mehr als der volle Schwung (Wut und fehlender Arm in koerper.js) läuft weich aus, statt den Arm zu überdrehen
function weich(s){var b=Math.abs(s);return b<=.7?s:(s<0?-1:1)*(.7+.3*Math.tanh((b-.7)/.3))}
function haltung(w,H,schild){
 var geh=H.geh||0,s0=(2-H.m.x)/19,mt=H.m.y-4-9*s0,ot=H.o.y-4+9*s0,s=weich(s0),zug=H.an+1.05+.28*s0,links=w.hand==='l',zwei=!!w.twoHand,last=Math.min(1,(w.weight||1)/6),
  u=links?-s:s,                                             // Rückschwung der Waffenhand: der ferne Arm läuft gegen den nahen
  wt=links?ot:mt,m,o,an;
 // Die freie Hand schwingt voll. Mit Schild wie in RN3
 o=links?frei(s,0,mt,geh):schild?{x:8+5*s,y:11-2*s+ot}:frei(-s,1,ot,geh);
 if(w.id==='fist')return{m:links?frei(-s,1,ot,geh):frei(s,0,mt,geh),o:o,an:H.an,dick:0};
 if(zwei){// Beide Hände am Griff vor dem Bauch, die Schultern drehen den ganzen Block; Schweres schwingt weniger, die Hellebarde liegt flacher
  var flach=spiess(w);m={x:(w.id==='doubleaxe'?16:13.5)-3.5*u*(1.2-.5*last),y:Math.min(16,(flach?13:12)+1.6*u+wt)};an=(flach?-.5:-.92)+.17*u*(1.3-.5*last)+zug;an=Math.min(an,flach?.02:-.4);
  // so weit zurück, dass auch die zweite Hand (neun Punkte weiter hinten am Schaft) an ihren Arm passt
  var g=amArm({x:m.x-9*Math.cos(an),y:m.y-9*Math.sin(an)},links?NAH:FERN);m=amArm({x:g.x+9*Math.cos(an),y:g.y+9*Math.sin(an)},links?FERN:NAH);g={x:m.x-9*Math.cos(an),y:m.y-9*Math.sin(an)};
  return{m:m,o:g,an:an,dick:dick(w)}}
 if(spiess(w))// Waagerecht an der Hüfte, Spitze vorn und eine Spur höher, weil der Körper sich vorbeugt. Der Schaft gleitet mit dem Arm vor und zurück
  return{m:amArm({x:(links?6:5)-4.5*u,y:15.5+1.2*u+.8*wt},links?FERN:NAH),o:o,an:Math.min(.02,-.17+.035*u+.6*zug),dick:dick(w)};
 // Eine Hand ohne Schild: Leichtes schwingt weit mit, Schweres bleibt ruhig vor dem Körper. Hinten kippt die Klinge nach vorn, so bleibt sie vor Rumpf und Gesicht
 var weit=8.5-3*last,breit=BREIT[w.id]?1:0;m=amArm({x:(links?10:13+3.5*breit)-weit*u,y:Math.min(16,13+3*u+wt)},links?FERN:NAH);an=-.92+.08*breit+.2*u+zug;an=Math.min(an,breit?-.5:-.15);      // auch ein Müder (koerper.js) hält die Klinge vom eigenen Bein weg
 return{m:m,o:o,an:an,dick:dick(w)}}
K.teil('waffen',{
 gilt:function(a,w){return!w.ammo&&(w.id==='fist'||w.sprite!=null)},
 // Passt im Ansturm die Haltung aus kampfansturm.js? Fäuste und Linkshänder haben dort keine. Zweihänder liegen dort hinten an der Hüfte: weit vorgebeugt führe die Klinge durch den Rumpf, darum bleiben sie vor dem Bauch
 sturm:function(w){return w.id!=='fist'&&w.hand!=='l'&&!(w.twoHand&&!spiess(w))},
 arme:function(a,w,H,schild){return haltung(w,H,schild)},
 haltung:haltung});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
