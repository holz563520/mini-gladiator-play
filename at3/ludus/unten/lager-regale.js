// WAS DIE DATEI TUT: Regale der Lagerhalle „The Stockpile“ unter Tage (LAGERHALLE_FAHRPLAN.md, Schritte LH2 und LH4): self.L4LAGERREGAL. Geladen von lagerhalle.js im Spiel und von lagerhalle/probe.html.
// · Je Gewölbe drei fertige Bilder: zwei Bretter an der Wand, davor eine Pritsche. Jede Ware hat ihren festen Platz (Reihenfolge aus daten/lagerhalle.json), leere Plätze behalten Zettel und Staubrand.
// · STK: die 22 Waren des Weinkellers, jede mit eigener Form (Legionskrug, Bierfass mit Schaum, liegende Weinfässer, Flaschen, Bottich, Eimer …). Fremde Waren malt weiter L4STAENDE.wareMalen; LH3 zieht die Bilder nach warenbild.js um.
// · LH4: Fremde Waren werden einmal ausgemessen (Umriss von wareMalen mit 1 und mit 7 Stück): daraus folgen Breite, Höhe, Versatz, ob man sie stapeln kann (flach) und ob sie ein Behälter sind (Korb, Kiste: gleicher Umriss bei mehr Inhalt). Mit LH3 (warenbild.js) kommen Maße und Stücke fertig von dort, ausgemessen wird nur noch mit ?lh3=0.
// · Füllstufen 0 bis 5 genau aus uebersicht().gew.<id>.plaetze [[id, Menge, Stufe]]: 1 = so viele Stücke, wie da sind (höchstens drei), 2 = Grüppchen, 3 = voller Platz, 4 und 5 = zweite Reihe dahinter; was davor steht, malt lager-haufen.js.
// · baue(K, {id, x0, fy, n, schild}) legt die Bilder an, daten(id, G) malt nur geänderte Bretter neu: in Häppchen von höchstens 4 ms auf eine neue Leinwand, die am Ende getauscht wird (kein Flackern).
// · LH11: Was Aurelia im Komitee sperrt (z.lh.s), steht auf einem Samtpodest hinter rotem Seil mit Schild HIS LORDSHIP IS WAITING. Fragt beim Aufbau und nach at3:komitee, at3:lager: laufende Ziele der Phase LH, dann die Ware (m und frei). Malt nur das betroffene Brett neu. Notausschalter ?lh11=0.
// · Leistung: je Bild nur drawImage; Stücke liegen beim Malen als kleine Vorlagen bereit und werden danach freigegeben. Texte auf der Karte englisch, Kleinschrift aus markt.js.
(function(root){
'use strict';
var L4=root.L4,WZ=root.L4MARKT&&root.L4MARKT.werk,U=root.L4UBAU;if(!L4||!WZ||!U)return;
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,shade=WZ.shade,brett=WZ.brett,hs=WZ.hs,ih=WZ.ih,O=WZ.O,kl=root.L4MARKT.klein,kb=root.L4MARKT.kleinB;
var jetzt=function(){return root.performance.now()};

// ══════ Ein Stück jeder Ware ══════ x = Mitte, b = Standlinie; w, h = Maße für die Anordnung; liegt = darf gestapelt werden, kiste = Haufen kommen in Kisten
var g=null,T=1;      // Leinwand und Helligkeit (hintere Reihen dunkler)
function f(c){return T===1?c:shade(c,T)}
function p(x,y,w,h,c){R(g,x,y,w,h,f(c))}
function ov(x,y,a,b,c){oval(g,x,y,a,b,f(c))}
function ln(a,b,c,d,s,w){linie(g,a,b,c,d,f(s),w||1)}
// runder Körper aus Zeilenbreiten, Licht von links oben, feines Korn, rechts ein schmales Gegenlicht der Fackel
function koerper(x,y,h,w,c,o){o=o||{};var i,j,q,k;for(i=0;i<h;i++){q=Math.round(w(i/(h-1||1)));p(x-q-1,y+i,2*q+3,1,O)}p(x-Math.round(w(0)),y-1,2*Math.round(w(0))+1,1,O);p(x-Math.round(w(1)),y+h,2*Math.round(w(1))+1,1,O);
 for(i=0;i<h;i++){q=Math.round(w(i/(h-1||1)));for(j=-q;j<=q;j++){k=(j+q)/(2*q||1);var l=k<.12?1.02:k<.34?1.3:k<.6?1.04:k<.84?.8:k<.95?.62:.8;if(o.daube&&((j+30)%o.daube===0))l*=.8;l+=(ih(x+j,y*3+i+(o.s|0))-.5)*(o.korn==null?.13:o.korn);p(x+j,y+i,1,1,shade(c,l))}}}
function reif(x,y,w){p(x-w,y,2*w+1,1,'#3a3733');p(x-w+1,y,3,1,'#a09a8c');p(x+w-2,y,1,1,'#6d675c')}
function fass(x,b,w,h,c,s){koerper(x,b-h,h,function(v){return w+Math.sin(v*Math.PI)*1.7},c,{daube:4,s:s});reif(x,b-h+2,w);reif(x,b-3,w);reif(x,b-Math.round(h/2)-1,w+1);p(x-w+1,b-h-1,2*w-1,1,shade(c,.62))}
function deckel(x,y,w,c){ov(x,y,w+1,2,O);ov(x,y,w,1.4,c)}
function amph(x,b,h,c,s){koerper(x,b-h,h,function(v){return v<.1?2.6:v<.2?1.8:v<.62?1.9+4.7*Math.sin((v-.18)/.84*Math.PI):Math.max(1,6.4*(1-(v-.6)*2.2))},c,{s:s});[[-1],[1]].forEach(function(q){q=q[0];ln(x+q*3,b-h+2,x+q*6,b-h+4,O);ln(x+q*6,b-h+4,x+q*5,b-h+8,O);p(x+q*5-(q<0?0:0),b-h+4,1,3,shade(c,q<0?1.2:.8))});p(x-2,b-1,5,1,'#5d4a2a');p(x-4,b,9,1,'#8a7040')}
function kork(x,y,c){p(x-2,y-1,5,3,O);p(x-1,y,3,2,c||'#c9a468');p(x-1,y,1,1,'#ecd09a')}
var STK={
 // Posca: der saure Durstlöscher der Legion, grauer Steinzeugkrug mit rotem Band und Henkel
 posca:{w:13,h:18,kiste:1,m:function(x,b,s){ln(x+5,b-13,x+8,b-11,O,2);ln(x+8,b-11,x+6,b-5,O,2);p(x+7,b-10,1,4,'#8e8a72');koerper(x,b-17,17,function(v){return v<.14?2.4:v<.24?1.9:2.2+4.2*Math.pow(Math.sin((v-.16)*2.9),.7)},'#8e8a72',{s:s});kork(x,b-19);p(x-6,b-8,12,3,'#9a2f24');p(x-5,b-8,4,1,'#cf5a44');p(x-2,b-7,1,1,'#f0cf6a');p(x,b-7,1,1,'#f0cf6a');p(x+2,b-7,1,1,'#f0cf6a');p(x-3,b-11,2,1,'#c4c0a4')}},
 // Bier: helles Fass, das überschäumt
 beer:{w:15,h:20,m:function(x,b,s){fass(x,b,6,16,'#b98440',s);[[-5,0,3],[-1,-1,4],[4,0,3],[1,-3,3],[-3,-2,3]].forEach(function(q){ov(x+q[0],b-17+q[1],q[2]+1,3,O)});[[-5,0,3],[-1,-1,4],[4,0,3],[1,-3,3],[-3,-2,3]].forEach(function(q,i){ov(x+q[0],b-17+q[1],q[2],2,i%2?'#fff8e4':'#ecdfc0')});p(x-5,b-15,2,5,'#fff8e4');p(x-5,b-10,1,1,'#ecdfc0');p(x+3,b-15,2,3+s%3,'#ecdfc0');p(x-2,b-19,1,1,'#ffffff')}},
 // Met: dickes, goldenes Fass mit Wabe
 mead:{w:16,h:15,m:function(x,b,s){fass(x,b,7,14,'#c08a2c',s);deckel(x,b-14,5,'#7a5218');p(x-3,b-10,7,6,O);p(x-2,b-11,5,8,O);p(x-2,b-9,5,4,'#f2c040');p(x-1,b-10,3,6,'#f2c040');p(x,b-9,1,4,'#a86a14');p(x-2,b-7,5,1,'#a86a14');p(x+1,b-15,3,1,'#f2c040');p(x+3,b-14,1,3,'#f2c040')}},
 // Wein: liegende Fässer, vom Boden her gesehen, roter Zapfen
 wine:{w:15,h:15,liegt:13,m:function(x,b,s){ov(x,b-7,7,7,O);ov(x,b-7,6,6,'#5e2a26');ov(x,b-7,5,5,'#8e4438');for(var i=-4;i<5;i+=3)for(var q=-4;q<5;q++)if(i*i+q*q<24)p(x+i,b-7+q,1,1,'#642c26');p(x-3,b-11,4,1,'#c0705c');p(x-5,b-9,1,3,'#c0705c');p(x-5,b-7,11,1,'#3a3733');p(x-4,b-7,3,1,'#8f897b');p(x-1,b-5,3,3,O);p(x,b-5,1,2,'#d8b04a');if(s%2){p(x,b-3,1,3,'#c0283a')}}},
 // Edler Wein: schlanke Flaschen mit Goldzettel und rotem Siegel
 'fine-wine':{w:8,h:23,kiste:1,m:function(x,b,s){koerper(x,b-21,21,function(v){return v<.36?1:v<.46?2:3},'#2f5a3c',{korn:.06,s:s});p(x-2,b-13,1,11,'#8fca92');p(x-1,b-22,3,4,'#b0242e');p(x-1,b-22,1,3,'#ee7a72');p(x-3,b-9,7,5,'#e9d49a');p(x-3,b-9,7,1,'#fff1c4');p(x-1,b-7,3,1,'#9a6a1a');p(x,b-6,1,1,'#b0242e')}},
 // Würzwein: Amphore, aus der Zimtstangen ragen, Stern am roten Band
 'spiced-wine':{w:14,h:25,m:function(x,b,s){ln(x-1,b-20,x-4,b-25,'#5a2e14',2);ln(x-1,b-20,x-4,b-25,'#a8642c');ln(x+1,b-20,x+1,b-26,'#5a2e14',2);ln(x+1,b-20,x+1,b-26,'#c47a38');ln(x+2,b-20,x+5,b-24,'#7a4418',2);amph(x,b,20,'#c4582a',s);p(x-5,b-12,11,1,'#8e1f2a');p(x-1,b-12,3,5,'#f2cf5a');p(x-2,b-10,5,1,'#f2cf5a');p(x,b-10,1,1,'#8a5a14')}},
 // Most: offener Bottich, in dem die Trauben noch schwimmen
 must:{w:20,h:16,m:function(x,b,s){koerper(x,b-11,11,function(v){return 9.4-v*1.4},'#8a6236',{daube:4,s:s});reif(x,b-8,9);reif(x,b-3,8);ov(x,b-11,10,2.6,O);ov(x,b-11,9,2,'#7a2a56');p(x-6,b-12,5,1,'#b85a8c');[[-5,-13],[-1,-14],[3,-13],[1,-16],[6,-12]].forEach(function(q,i){ov(x+q[0],b+q[1],2,2,O);p(x+q[0]-1,b+q[1]-1,3,3,i%2?'#5a2a62':'#7a3a7c');p(x+q[0]-1,b+q[1]-1,1,1,'#c89acc')});p(x+8,b-10,1,6,'#7a2a56');p(x+8,b-4,1,1,'#b85a8c')}},
 // Wasser: Eimer mit Bügel
 water:{w:15,h:19,kiste:0,m:function(x,b,s){for(var i=0;i<=16;i++){var a=Math.PI*i/16;p(x-Math.cos(a)*7,b-11-Math.sin(a)*7,1,1,'#b9b3a4')}koerper(x,b-11,11,function(v){return 7-v*2},'#7d6a52',{daube:3,s:s});reif(x,b-8,6);reif(x,b-3,5);ov(x,b-11,8,2.2,O);ov(x,b-11,7,1.5,'#3f8ab0');p(x-5,b-12,5,1,'#a8e2f2');p(x+2,b-11,3,1,'#74c0dc');p(x-6,b-9,1,3,'#74c0dc')}},
 // Milch: hohes Butterfass mit Stößel, übergelaufen
 milk:{w:13,h:25,m:function(x,b,s){p(x-1,b-26,3,9,O);p(x,b-25,1,8,'#c79a58');p(x-3,b-27,7,3,O);p(x-2,b-26,5,1,'#d8b070');koerper(x,b-17,17,function(v){return 4+v*2},'#d9d0b8',{daube:3,s:s,korn:.06});reif(x,b-13,4);reif(x,b-5,6);ov(x,b-17,5,1.8,O);ov(x,b-17,4,1.2,'#fffdf2');p(x-4,b-16,2,6,'#ffffff');p(x+2,b-16,1,4,'#ffffff')}},
 // Ziegenmilch: Tonkanne mit zwei Hörnern als Henkel und einer Glocke
 'goat-milk':{w:17,h:21,m:function(x,b,s){[-1,1].forEach(function(q){[[4,16],[6,18],[8,17],[9,14],[8,11],[6,10]].reduce(function(a,e){ln(x+q*a[0],b-a[1],x+q*e[0],b-e[1],O,2);return e});[[4,16],[6,18],[8,17],[9,14],[8,11]].reduce(function(a,e){ln(x+q*a[0],b-a[1],x+q*e[0],b-e[1],'#a89878');return e})});koerper(x,b-15,15,function(v){return v<.18?4:v<.3?3.2:3+3.4*Math.sin((v-.2)*3)},'#c8895a',{s:s});ov(x,b-15,5,1.6,O);ov(x,b-15,4,1,'#fffdf2');p(x+3,b-14,1,3,'#fffdf2');p(x-4,b-10,9,1,'#b0242e');p(x-2,b-9,5,5,O);p(x-1,b-8,3,3,'#e8b93e');p(x-1,b-8,1,2,'#fff0b0');p(x,b-4,1,1,'#8e6118')}},
 // Olivenöl: bauchige goldene Kanne mit Zweig
 'olive-oil':{w:14,h:21,kiste:0,m:function(x,b,s){ln(x+2,b-17,x+7,b-15,O,2);ln(x+7,b-15,x+6,b-9,O,2);p(x+7,b-14,1,4,'#e0b840');koerper(x,b-19,19,function(v){return v<.1?2.4:v<.36?1.3:v<.94?1.6+5*Math.sin((v-.3)*2.3):5},'#c9a02e',{s:s});kork(x,b-21);ln(x-4,b-8,x+4,b-13,'#4a5a22');[[-4,-8],[-2,-11],[0,-9],[2,-13],[4,-11]].forEach(function(q){p(x+q[0]-1,b+q[1],3,1,'#6f8a34');p(x+q[0],b+q[1]-1,1,1,'#a4bc58')});p(x-1,b-7,2,2,'#2e3318');p(x+3,b-9,2,2,'#2e3318')}},
 // Garum: kleines schwarzes Fass, Gräten und Gestank
 garum:{w:15,h:24,m:function(x,b,s){ln(x-2,b-13,x+4,b-24,O,3);ln(x-1,b-13,x+4,b-23,'#ece6d2');[0,1,2].forEach(function(i){ln(x-2+i*2,b-17-i*2,x+3+i*2,b-15-i*2,'#ece6d2')});p(x+3,b-26,5,3,O);p(x+4,b-26,3,1,'#ece6d2');p(x+2,b-25,2,1,'#ece6d2');fass(x,b,6,13,'#574031',s);ov(x,b-13,5,1.4,'#241a10');p(x-3,b-9,7,5,'#e9dcb6');p(x-3,b-9,7,1,'#fff5d6');ln(x-2,b-7,x+1,b-7,'#3a2a1c');p(x+2,b-8,1,3,'#3a2a1c');p(x-2,b-6,1,1,'#3a2a1c');[[-7,-15],[-6,-17],[-7,-19],[-6,-21],[8,-13],[9,-15],[8,-17]].forEach(function(q){p(x+q[0],b+q[1],1,2,'#7d9a4a')})}},
 // Honig: bauchiger Topf, überlaufend, mit Löffel
 honey:{w:15,h:20,kiste:0,m:function(x,b,s){ln(x+1,b-13,x+6,b-20,O,3);ln(x+2,b-13,x+6,b-19,'#c79a58');ov(x+6,b-20,2,2,O);p(x+5,b-21,3,1,'#a87c48');koerper(x,b-13,13,function(v){return v<.16?5:4.6+2.6*Math.sin(v*3)},'#b8703a',{s:s});ov(x,b-13,6,1.8,O);ov(x,b-13,5,1.3,'#ffc83a');p(x-4,b-14,4,1,'#fff0a0');p(x-6,b-12,3,5,'#f0a822');p(x-6,b-12,1,4,'#ffd860');p(x-2,b-12,2,8,'#f0a822');p(x-2,b-12,1,7,'#ffd860');p(x+2,b-12,3,4,'#d88c18');p(x-2,b-3,1,1,'#ffd860')}},
 // Amphoren: leer, schwarz bemalt, mit offenem Mund
 amphorae:{w:15,h:22,kiste:1,m:function(x,b,s){[-1,1].forEach(function(q){[[3,20],[6,20],[7,17],[6,13]].reduce(function(a,e){ln(x+q*a[0],b-a[1],x+q*e[0],b-e[1],O,2);return e});[[3,20],[6,20],[7,17],[6,13]].reduce(function(a,e){ln(x+q*a[0],b-a[1],x+q*e[0],b-e[1],q<0?'#e8955e':'#a85a34');return e})});
  koerper(x,b-21,21,function(v){return v<.08?3.6:v<.34?2.1:v<.86?2+4.6*Math.sin((v-.26)/.62*Math.PI):v<.93?1.6:3.6},'#cf7646',{s:s});p(x-3,b-21,7,1,'#1a0f08');p(x-6,b-13,13,1,'#2a1610');p(x-6,b-11,13,4,'#2a1610');for(var i=-5;i<6;i+=3){p(x+i,b-11,2,1,'#e8955e');p(x+i,b-10,1,2,'#e8955e')}p(x-5,b-5,10,1,'#2a1610')}},
 // Fässer: leer, ohne Deckel, mit einer großen Null auf dem Zettel
 barrels:{w:16,h:18,m:function(x,b,s){fass(x,b,7,16,'#9a6a38',s);ov(x,b-16,7,2.4,O);ov(x,b-16,6,1.8,'#d09c5e');ov(x,b-16,5,1.2,'#170e07');p(x-3,b-15,5,1,'#5a3c1e');p(x-3,b-9,7,4,'#e9dcb6');p(x-3,b-9,7,1,'#fff5d6');p(x-1,b-8,3,1,'#9a2a1c');p(x-1,b-6,3,1,'#9a2a1c');p(x-1,b-7,1,1,'#9a2a1c');p(x+1,b-7,1,1,'#9a2a1c')}},
 // Parfum: kleine rosa Flakons mit Goldstöpsel
 perfume:{w:10,h:15,kiste:1,m:function(x,b,s){var c=['#d86a9c','#a86ad0','#e88a7a'][s%3];koerper(x,b-10,10,function(v){return v<.2?1:1+3.4*Math.sin(v*2.7)},c,{korn:.04,s:s});p(x-2,b-7,1,3,'#ffffff');p(x-1,b-8,1,1,'#ffffff');p(x-2,b-14,5,4,O);p(x-1,b-13,3,2,'#f2cf5a');p(x-1,b-13,1,1,'#fffbe0');p(x-3,b-3,7,1,'#f2cf5a');if(s%2){p(x+5,b-13,1,3,'#fff8d8');p(x+4,b-12,3,1,'#fff8d8')}}},
 // Harz: Bernsteinklumpen auf Rinde
 resin:{w:18,h:12,liegt:9,m:function(x,b,s){p(x-9,b-3,19,3,O);p(x-8,b-3,17,2,'#6a4628');for(var i=0;i<8;i++)p(x-8+i*2,b-3+i%2,1,1,'#93663a');[[-4,-5,4,3],[4,-5,3,3],[0,-7,4,3]].forEach(function(q,i){ov(x+q[0],b+q[1],q[2]+1,q[3]+1,O);ov(x+q[0],b+q[1],q[2],q[3],['#c8741a','#e0902a','#f0ac3a'][i]);p(x+q[0]-2,b+q[1]-2,2,1,'#ffe69a');p(x+q[0]+1,b+q[1]+1,2,1,'#8e4a10')});p(x-8,b-2,1,2,'#f0ac3a')}},
 // Leim: schwarzer Topf, in dem der Pinsel für immer steht
 glue:{w:15,h:23,m:function(x,b,s){ln(x,b-11,x+2,b-23,O,3);ln(x+1,b-11,x+3,b-22,'#b98a4c');p(x+1,b-15,4,4,O);p(x+2,b-15,2,3,'#8f979a');koerper(x,b-11,11,function(v){return 5.6+1.6*Math.sin(v*3)-v},'#4c4b50',{korn:.08,s:s});ov(x,b-11,7,2,O);ov(x,b-11,6,1.4,'#f0e2b0');[[-6,6],[-3,3],[1,8],[4,4]].forEach(function(q){p(x+q[0],b-10,2,q[1],'#f0e2b0');p(x+q[0],b-10,1,q[1],'#fffbe4')});p(x+3,b-13,3,2,'#f0e2b0');p(x-7,b-1,4,1,'#f0e2b0')}},
 // Talg: gelbe Laibe, oben ein Docht
 tallow:{w:19,h:9,liegt:7,m:function(x,b,s){p(x-9,b-7,19,7,O);p(x-8,b-6,17,5,'#dcc682');p(x-8,b-6,4,5,'#f2e2a8');p(x+5,b-6,4,5,'#b89e5c');ov(x,b-7,9,1.8,O);ov(x,b-7,8,1.2,'#f6eabc');p(x-3,b-4,6,1,'#c4aa66');p(x+2,b-3,3,1,'#c4aa66');p(x-1,b-9,1,2,'#4a3a22')}},
 // Schmalz: Steintopf mit weißem Kringel und Holzlöffel
 lard:{w:16,h:21,m:function(x,b,s){ln(x+3,b-13,x+7,b-21,O,3);ln(x+4,b-13,x+7,b-20,'#c79a58');koerper(x,b-11,11,function(v){return 6.4-v*.8},'#7a4a34',{s:s});p(x-6,b-9,12,1,'#a86a4a');p(x-5,b-4,10,2,'#e9dcb6');ov(x,b-12,7,2.6,O);ov(x,b-12,6,2,'#efe8dc');ov(x-1,b-15,5,2.4,O);ov(x-1,b-15,4,1.8,'#fbf7ee');ov(x,b-18,3,2,O);ov(x,b-18,2,1.4,'#ffffff');p(x-3,b-14,5,1,'#cfc4b4');p(x-5,b-11,7,1,'#cfc4b4')}},
 // Purpur: Küpe, über deren Rand ein teures Tuch hängt
 'purple-dye':{w:19,h:16,m:function(x,b,s){koerper(x,b-12,12,function(v){return 7.6+v*1.2},'#5f4630',{daube:4,s:s});reif(x,b-3,8);ov(x,b-12,9,2.6,O);ov(x,b-12,8,2,'#8a2a9c');p(x-5,b-13,5,1,'#d47ae0');p(x+1,b-14,7,12,O);p(x+2,b-13,5,10,'#6f2290');p(x+2,b-13,1,10,'#a850c4');p(x+5,b-13,1,9,'#4a1464');p(x+2,b-4,5,1,'#f2cf5a');p(x-7,b-10,1,5,'#8a2a9c');p(x-4,b-10,1,3,'#8a2a9c');p(x+3,b-2,1,2,'#a850c4')}},
 // Wasser der Lethe: bauchige Glaskolben, die leise leuchten. Wofür, weiß keiner mehr
 'lethe-spring-water':{w:13,h:20,kiste:1,m:function(x,b,s){ov(x,b-6,7,6,O);p(x-2,b-18,5,8,O);p(x-3,b-19,7,2,O);ov(x,b-6,6,5,'#2f8a94');ov(x,b-5,5,3.6,'#58d0cc');p(x-1,b-17,3,8,'#4a9aa0');p(x-1,b-17,1,8,'#bdf6f0');p(x-4,b-9,2,2,'#e8fffc');p(x-5,b-7,1,3,'#bdf6f0');p(x+2,b-3,2,1,'#1f6a74');p(x-2,b-19,5,1,'#c9a468');p(x-1,b-8,1,1,'#17444a');p(x,b-9,2,1,'#17444a');p(x+2,b-8,1,2,'#17444a');p(x+1,b-6,1,1,'#17444a');p(x+1,b-4,1,1,'#17444a')}}
};
// Fremde Ware: Maße aus dem Bild selbst, einmal je Sorte. behaelter = Korb oder Kiste, deren Inhalt mit der Menge wächst; flach = lässt sich stapeln; Zerbrechliches kommt in Haufen in Kisten
var MASSE={},ZART=/glass|tears|smoke|gorgon-dust|opium|hashish|lamps|salves|sweat|mirrors|lethe/;
function wb(id){var W=root.L4WARENBILD;return W&&W.hat(id)?W:null}      // LH3: Maße und fertige Stücke aller 207 Waren
function malFremd(G,x,b,id,m,s){if(root.L4STAENDE)root.L4STAENDE.wareMalen(G,x,b,id,m,s)}
function kasten(id,m){var c=L4._leinwand(VW,VH),G=(c._gb14echt||c.getContext).call(c,'2d',{willReadFrequently:true}),d,x,y,x0=VW,x1=-1,y0=VH;malFremd(G,VW/2,VH-2,id,m,1);d=G.getImageData(0,0,VW,VH).data;for(y=0;y<VH;y++)for(x=0;x<VW;x++)if(d[(y*VW+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y}c.width=c.height=0;return x1<0?null:{x0:x0,x1:x1,w:x1-x0+1,h:VH-2-y0}}
function art(id){if(STK[id])return STK[id];var a=MASSE[id],W=wb(id);if(a)return a;if(W){a=W.art(id);a=MASSE[id]={w:a.w,h:a.h,liegt:a.liegt,kiste:a.kiste,fremd:1,dx:0};return a}var e=kasten(id,1),v=e&&kasten(id,7);if(!e)return{w:20,h:22,fremd:1,dx:0};
 var beh=v.w<=e.w*1.12+1&&v.h<=e.h*1.75,q=beh?v:e;a=MASSE[id]={w:Math.max(9,q.w),h:q.h,dx:Math.round(VW/2-(q.x0+q.x1+1)/2),fremd:1,beh:beh};if(!beh&&e.h<=11)a.liegt=Math.max(4,e.h-2);if(ZART.test(id))a.kiste=1;return a}

// Vorlagen: jedes Stück einmal je Helligkeit und Spielart; frei() gibt sie nach dem Malen zurück
var VOR={},VW=48,VH=46;
function stueck(id,ton,s,m){s=((s|0)%3+3)%3;m=STK[id]?1:Math.max(1,Math.min(7,m||(art(id).beh?7:1)));if(ton<1&&!STK[id])s=0;var k=id+'|'+ton+'|'+s+'|'+m,c=VOR[k];if(c)return c;c=VOR[k]=L4._leinwand(VW,VH);var a=g,t=T;g=c.getContext('2d');T=ton;
 if(STK[id])STK[id].m(VW/2,VH-2,s+1);else if(wb(id))g.drawImage(wb(id).stueck(id,ton,s),VW/2-19,VH-36);else if(ton===1)malFremd(g,VW/2+art(id).dx,VH-2,id,m,s);else{g.drawImage(stueck(id,1,s,m),0,0);if(ton<1){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(12,7,4,'+(1-ton)+')';g.fillRect(0,0,VW,VH);g.globalCompositeOperation='source-over'}}
 g=a;T=t;return c}
function setze(G,id,x,b,ton,s,m){G.drawImage(stueck(id,ton||1,s,m),Math.round(x)-VW/2,Math.round(b)-VH+2)}
function frei(){for(var k in VOR){VOR[k].width=VOR[k].height=0}VOR={}}
function genug(){if(Object.keys(VOR).length>36)frei()}      // nach jedem Brett: Vorlagen nie für die ganze Halle auf einmal halten

// Anordnung auf einem Platz: [dx, dy, Helligkeit] von hinten nach vorn. platz = verfügbare Höhe
function anordnung(id,m,st,hoch,platz){var d=art(id),L=[],w=d.w,i,r,n=Math.min(3,m),B=platz||45;if(!m||!st)return L;
 if(d.beh&&st<3)return st===1||m<20?[[0,0,1,Math.min(7,m)]]:[[-w*.28,-4,.74,7],[w*.24,0,1,7]];
 function reihe(k,dy,ton,ab,eng){for(var j=0;j<k;j++)L.push([(j-(k-1)/2)*w*(eng||.96)+(ab||0),dy,ton])}
 if(d.liegt){var Z=st===1?[[1],[2],[2,1]][n-1]:st===2?[2,1]:w<13&&d.fremd?[3,3,2]:w<17?[3,2]:w*2>B+3?[1,1,1]:[2,2,1],dy=d.liegt;if(st>=4)for(r=0;r<Z.length;r++)if(r*dy+d.h+4<=hoch+2)reihe(Z[r],-r*dy-4,.6,5);
  for(r=0;r<Z.length;r++)if(r*dy+d.h<=hoch+2)reihe(Z[r],-r*dy,1,0,.98);
  if(st>=3&&(d.liegt===7||d.fremd))for(r=3;r*d.liegt+d.h<=(d.fremd?Math.min(hoch,st>=4?32:24):hoch);r++)reihe(1,-r*d.liegt,1,r%2?2:-2);return L}
 var k=Math.max(2,Math.min(5,Math.floor(B/(w*.96)))),frei=Math.max(3,Math.min(10,hoch-d.h));
 var eng=function(z){return z<2?1:Math.min(.98,(B-w+3)/(w*(z-1)))};      // nie in den Nachbarplatz hinein
 if(st===1){reihe(n,0,1,0,eng(n));return L}
 if(st===2){reihe(k>2?k-2:1,-Math.min(5,frei),.74);reihe(2,0,1,0,Math.min(1.02,eng(2)));return L}
 if(st>=4)reihe(k,-frei,.56,w*.2,.9);
 reihe(k-1,-Math.round(frei*(st>=4?.55:.7)),.76,0,.98);reihe(k,0,1,0,Math.min(.98,(B-1)/(w*k)));return L}

// ══════ Zettel, Staub, Spinnweben ══════
var KURZ={'spiced-wine':'SPICED','lethe-spring-water':'LETHE','purple-dye':'PURPLE'},LEER=['NONE','ALAS','DRY','SOON?','SIGH','HA','NONE'];
function kurz(name,id,max){if(KURZ[id]&&kb(KURZ[id])<=max)return KURZ[id];var s=String(name||id).toUpperCase().replace(/[^A-Z0-9 &'.-]/g,'');if(kb(s)<=max)return s;var w=s.split(' ');s=w.length>1&&w[w.length-1].length>2?w[w.length-1]:w[0];while(s.length>2&&kb(s+'.')>max)s=s.slice(0,-1);return kb(s)>max?s+'.':s}
function zahl(n){return n<10000?String(n).replace(/\B(?=(\d{3})+$)/g,','):Math.floor(n/1000)+'K'}
function zettel(G,x,y,w,name,m,s,leer){leer=leer||LEER;var c=m?'#eedfb6':'#94896c',j=(s*7)%3-1;x=Math.round(x-w/2);y+=j===1?1:0;R(G,x+1,y+1,w+1,15,'rgba(8,5,3,.55)');R(G,x-1,y-1,w+2,15,'#2a1b10');R(G,x,y,w,13,c);R(G,x,y,w,1,shade(c,1.1));R(G,x,y+12,w,1,shade(c,.84));
 if(s%3===0){R(G,x+w-3,y+10,3,3,shade(c,.7));R(G,x+w-1,y+12,1,1,'#2a1b10')}if(s%4===1&&m){R(G,x+2,y+8,3,2,'#c98a7a');R(G,x+3,y+9,3,2,'#c98a7a')}      // Eselsohr, Weinfleck
 R(G,x+w/2-1,y-2,2,2,'#8d8a80');R(G,x+w/2-1,y-2,1,1,'#d8d4c6');kl(G,name,x+w/2,y+1,m?'#2a1a10':'#4c402e');kl(G,m?zahl(m):leer[s%leer.length],x+w/2,y+7,m?'#a02418':'#665942')}
// LH11: Gesperrtes steht auf einem Samtpodest (PODEST Punkte hoch) hinter rotem Seil. x = Mitte, b = Standlinie des Bretts, w = Breite, h = Höhe der Pfosten. Das Schild steht flach davor, damit man die Ware sieht
var PODEST=9;
function podest(G,x,b,w){var l=Math.round(x-w/2)+2,k=w-4,i;R(G,l-1,b-PODEST-1,k+2,PODEST+1,O);R(G,l,b-PODEST,k,3,'#b82a36');R(G,l,b-PODEST,k,1,'#e8505a');for(i=0;i<k;i++)R(G,l+i,b-PODEST+3,1,PODEST-3,i%5===0?'#5c0c18':i%5===2?'#a81e2c':'#7c1420');for(i=1;i<k;i+=4){R(G,l+i,b-PODEST+3,2,1,'#e8bc4a');R(G,l+i,b-PODEST+4,1,1,'#a87a24')}}
function pfosten(G,x,b,h){oval(G,x,b-1,3,1.2,O);R(G,x-1,b-h,3,h,O);R(G,x,b-h+1,1,h-2,'#d8a83a');R(G,x-1,b-Math.round(h/2),1,3,'#fff0a8');oval(G,x,b-h-1,3,3,O);oval(G,x,b-h-1,2,2,'#e8bc4a');R(G,x-1,b-h-3,2,1,'#fff6c4')}
function samt(G,x0,y0,x1,y1,hang){var n=Math.max(8,Math.round(x1-x0)),i;function y(i){return Math.round(y0+(y1-y0)*i/n+hang*4*(i/n)*(1-i/n))}for(i=0;i<=n;i++)R(G,x0+(x1-x0)*i/n-1,y(i)-1,3,5,O);for(i=0;i<=n;i++){var x=x0+(x1-x0)*i/n,q=y(i);R(G,x,q,1,3,'#a81e2c');R(G,x,q,1,1,i%4<2?'#e8505a':'#cc3442');R(G,x,q+2,1,1,i%4===3?'#5c0c18':'#7c1420')}}
function seil(G,x,b,w,h,schild){var l=Math.round(x-w/2),r=Math.round(x+w/2),y=b-h+2,i;samt(G,l,y,r,y,3);pfosten(G,l,b,h);pfosten(G,r,b,h);R(G,r-1,y+3,4,8,O);R(G,r,y+4,2,2,'#e8bc4a');for(i=0;i<2;i++)R(G,r+i,y+6,1,4+i%2,i?'#a81e2c':'#e8505a');      // Quaste
 if(schild)tafelchen(G,x,b-14,schild)}
function tafelchen(G,x,y,L){var w=0,i,h=L.length*6+2,l;L.forEach(function(s){w=Math.max(w,kb(s))});w+=3;l=Math.round(x-w/2);R(G,l-1,y-1,w+2,h+2,O);R(G,l,y,w,h,'#eedfb6');for(i=0;i<w/6;i++)R(G,l+1+hs(i+x)*(w-4),y+1+hs(i*3+x)*(h-3),2,1,'#dccb9c');R(G,l,y,w,1,'#cc3442');R(G,l,y+h-1,w,1,'#7c1420');L.forEach(function(s,i){kl(G,s,l+w/2,y+1+i*6,'#7c1420')})}
var SCHILD=['HIS LORDSHIP','IS WAITING'],SPERR={};
function web(G,x,y,sx,gr){var i,r,n=gr||24;al(G,.55,function(){for(i=0;i<5;i++)linie(G,x,y,x+sx*n*(.25+i*.19),y+n*(1-i*.2),'#cfcac0',1);for(r=5;r<n;r+=5)for(i=0;i<=8;i++){var u=i/8,q=r*(1-.16*Math.sin(u*Math.PI*4)*Math.sin(u*Math.PI*4));R(G,x+sx*q*(.25+u*.76),y+q*(1-u*.8),1,1,'#dcd8ce')}})}
function staub(G,x,b,w,s){al(G,.5,function(){oval(G,x,b-1,w,1.8,'#a4957a');oval(G,x,b-1,w-3,1,'#3a281a');for(var i=0;i<5;i++)R(G,x-w-3+hs(i+s)*(2*w+6),b-1-hs(i*3+s)*2,1,1,'#b8aa8c')})}

// ══════ Bau eines Gewölbes ══════
var BAU={},WART=[],lauf=0;
// Holz mit Maserung für Rückwand und Bretter
function planke(G,x,y,w,h,c,s){R(G,x,y,w,h,c);for(var i=0;i<w*h/26;i++){var a=hs(s+i*1.7)*w,b=Math.floor(hs(s+i*3.1)*h),l=3+hs(s+i)*12;R(G,x+a,y+b,Math.min(l,w-a),1,shade(c,hs(i+s*2)>.5?1.16:.82))}if(hs(s)>.62){var kx=x+4+hs(s+9)*(w-9),ky=y+h/2;oval(G,kx,ky,2.4,1.6,shade(c,.66));R(G,kx-1,ky,1,1,shade(c,1.25))}R(G,x,y,w,1,shade(c,1.22));R(G,x,y+h-1,w,1,shade(c,.5));R(G,x+w-1,y,1,h,shade(c,.55))}
function brettMaler(B,z){return function*(G){var q,y,i,x0=B.xs,bw=B.bw,b=B.b[z],oben=z?B.b[0]+6:B.fy-92;G.translate(-B.bild[z].x,-B.bild[z].y);
 // Rückwand des Regals: dunkel oben, wo kein Licht hinkommt
 R(G,x0-6,oben-2,bw+12,b-oben+8,O);for(y=oben;y<b;y+=9){for(q=-5;q<bw+5;q+=46){if(q>150&&q<197)yield;planke(G,x0+q,y,Math.min(45,bw+5-q),Math.min(8,b-y),shade('#573a24',.62+.26*hs(y+q*3)+.16*Math.abs(q/bw-.5)),y+q+B.x0)}yield}
 al(G,.5,function(){R(G,x0-5,oben,bw+10,5,'#0c0705')});al(G,.28,function(){R(G,x0-5,oben+5,bw+10,4,'#0c0705')});
 for(i=0;i<B.n;i++){var P=B.G.plaetze[z*B.n+i];if(!P)continue;var X=Math.round(x0+B.dx*(i+.5)),s=z*B.n+i;if(!P[1]){if(hs(s*3+B.x0)>.5)web(G,X-B.dx/2+3,oben+1,1,20+hs(s)*8);else if(hs(s*5)>.7)web(G,X+B.dx/2-4,oben+1,-1,16);if(s%6===2){R(G,X-6,b-3,3,2,'#c9b690');R(G,X+5,b-2,2,1,'#c9b690')}staub(G,X,b,11,s)}
  else{var ho=SPERR[P[0]]?PODEST:0;al(G,.5,function(){R(G,X-19,b-3,39,3,'#0c0705')});if(ho)podest(G,X,b,Math.round(B.dx)-7);for(var A=anordnung(P[0],P[1],P[2],b-oben-2-ho,B.dx-1),j=0;j<A.length;j++){setze(G,P[0],X+A[j][0],b-ho+A[j][1],A[j][2],s+j,A[j][3]);yield}}yield}
 // Pfosten vor der Ware, dann das Brett mit Zetteln
 B.pf.forEach(function(q){R(G,x0+q,oben-2,6,b-oben+9,O);for(var y=oben-2;y<b+7;y++)R(G,x0+q+1,y,4,1,shade('#82592f',.94+hs(y*1.3+q)*.2));R(G,x0+q+1,oben-2,1,b-oben+9,'#b98a52');R(G,x0+q+4,oben-2,1,b-oben+9,'#533618');R(G,x0+q+2,b+2,1,1,'#1d1a17')});
 for(i=0;i<B.n;i++){P=B.G.plaetze[z*B.n+i];if(P&&P[1]&&SPERR[P[0]])seil(G,Math.round(x0+B.dx*(i+.5)),b-1,Math.round(B.dx)-7,26,SCHILD)}
 yield;R(G,x0-6,b,bw+12,7,O);planke(G,x0-5,b,bw+10,5,'#9c6d3e',b+7);R(G,x0-5,b,bw+10,1,'#d6a664');for(i=0;i<14;i++){R(G,x0+hs(i+z*9)*bw,b,2+hs(i)*4,1,'#7a5230')}
 for(i=0;i<B.n;i++){P=B.G.plaetze[z*B.n+i];if(P){zettel(G,Math.round(x0+B.dx*(i+.5)),b+2,2*Math.floor((B.dx-4)/2),kurz(B.name(P[0]),P[0],B.dx-6),P[1],z*B.n+i,B.leer);if(i%3===2)yield}}genug()}}
function pritscheMaler(B){return function*(G){var V=B.G.plaetze.slice(2*B.n),b=B.bild[2],dx=B.vdx,vx=b.x+8,vb=V.length*dx+6,vy=B.fy+66,i;G.translate(-b.x,-b.y);al(G,.42,function(){R(G,vx-5,vy+4,vb+10,6,'#0c0705')});
 for(i=0;i<=V.length;i+=2){var fx=vx+Math.min(i*dx,vb-7);R(G,fx-1,vy-3,7,10,O);R(G,fx,vy-3,5,9,'#6a4628');R(G,fx,vy-3,1,9,'#96683c')}
 R(G,vx-4,vy-9,vb+8,8,O);planke(G,vx-3,vy-8,vb+6,6,'#96683c',B.x0+3);R(G,vx-3,vy-8,vb+6,1,'#d6a664');yield;
 for(i=0;i<V.length;i++){var P=V[i],X=Math.round(vx+3+dx*(i+.5));if(!P[1])staub(G,X,vy-7,11,i+40);else{var ho=SPERR[P[0]]?PODEST:0;al(G,.4,function(){R(G,X-dx/2+3,vy-8,dx-5,2,'#0c0705')});if(ho)podest(G,X,vy-7,dx-5);for(var A=anordnung(P[0],P[1],P[2],38-ho,dx+1),j=0;j<A.length;j++){setze(G,P[0],X+A[j][0],vy-7-ho+A[j][1],A[j][2],i+j,A[j][3]);yield}}yield}
 for(i=0;i<V.length;i++)if(V[i][1]&&SPERR[V[i][0]])seil(G,Math.round(vx+3+dx*(i+.5)),vy-7,dx-5,26,SCHILD);
 for(i=0;i<V.length;i++){zettel(G,vx+3+dx*(i+.5),vy-5,dx-4,kurz(B.name(V[i][0]),V[i][0],dx-6),V[i][1],i+30,B.leer);if(i%3===2)yield}genug()}}
function kennung(P){return P.map(function(e){return e[1]+(SPERR[e[0]]?'!'+SPERR[e[0]]:'')}).join(',')}

// o: {id, x0 (linke Raumkante), fy (Wandfuß), xs (Beginn des Regals), bw (Breite), n (Plätze je Brett), name(id), G (Eintrag aus uebersicht().gew)}
function baue(K,o){var B=BAU[o.id]={K:K,id:o.id,x0:o.x0,fy:o.fy,xs:o.xs,bw:o.bw,n:o.n,dx:o.bw/o.n,name:o.name||function(i){return i},G:o.G,b:[o.fy-58,o.fy-10],leer:o.leer,vx:o.vx==null?o.x0+22:o.vx,vdx:o.vdx||42,pf:[-6,Math.round(o.bw/o.n*(o.n===8?3:o.n/3))-2,Math.round(o.bw/o.n*(o.n===8?6:o.n*2/3))-2,o.bw+1]};
 var nv=Math.max(0,o.G.plaetze.length-2*o.n);
 B.bild=[{x:o.xs-8,y:o.fy-96,w:o.bw+18,h:55,fy:o.fy},{x:o.xs-8,y:o.fy-56,w:o.bw+18,h:64,fy:o.fy}];if(nv)B.bild.push({x:B.vx-8,y:o.fy+18,w:nv*B.vdx+24,h:62,fy:o.fy+66});
 B.k=B.bild.map(function(b,z){return kennung(teil(B,z))});
 // das untere Brett zuerst: die Zettel des oberen hängen darüber
 [1,0,2].forEach(function(z){var b=B.bild[z];if(!b)return;b.id='lh-'+o.id+'-'+z;b.ebene=z<2?'hinten':'sortiert';if(z===2)b.fuss={x:b.x+8,y:b.fy-6,w:b.w-16,h:8};b.male=z<2?brettMaler(B,z):pritscheMaler(B);K.bild(b)});clearTimeout(baue.uhr);baue.uhr=setTimeout(sperren,0);return B}
function teil(B,z){return z<2?B.G.plaetze.slice(z*B.n,(z+1)*B.n):B.G.plaetze.slice(2*B.n)}
// Neuer Bestand: nur geänderte Bretter, eines nach dem anderen
function daten(id,G){var B=BAU[id],n=0;if(!B)return 0;B.G=G;B.bild.forEach(function(b,z){var k=kennung(teil(B,z));if(k===B.k[z])return;B.k[z]=k;neu(B.K,b);n++});return n}
// Ein Bild in Häppchen neu malen und erst am Ende tauschen (auch für lager-haufen.js)
function neu(K,b){WART=WART.filter(function(a){return a.b!==b});WART.push({K:K,b:b});if(!lauf)lauf=root.requestAnimationFrame(weiter)}
// Beim Öffnen: Bilder zusätzlich zum Vorzeichner des Kerns malen, Nahes zuerst (der Kern überspringt, was schon da ist). Die Halle ist so in einem Bruchteil der Zeit gefüllt
function vorab(K,L){L.forEach(function(b){WART.push({K:K,b:b,vor:1})});if(!lauf&&WART.length)lauf=root.requestAnimationFrame(weiter)}
function weiter(){lauf=0;var bis=jetzt()+M.ms,A;while((A=WART[0])&&jetzt()<bis){if(A.vor&&A.b.img){WART.shift();continue}if(!A.c){A.c=L4._leinwand(A.b.w,A.b.h);A.g=A.c.getContext('2d');A.g.imageSmoothingEnabled=false;A.it=A.b.male(A.g)}
  var q,t=jetzt();do{q=A.it&&A.it.next?A.it.next():{done:true};M.max=Math.max(M.max,jetzt()-t);t=jetzt()}while(!q.done&&t<bis);if(q.done){WART.shift();var alt=A.b.img;A.b.img=A.c;A.b._eigen=1;if(alt&&alt!==A.c)alt.width=alt.height=0;M.neu++;A.K.neuStelle(A.b)}}
 if(WART.length)lauf=root.requestAnimationFrame(weiter);else frei()}
// ══════ LH11: Was ist gesperrt? ══════ Der Weltkern nennt laufende Ziele (komiteeDaten stand) mit der Ware als Faden, das Lager dazu Menge und freien Rest
var LH11=!/[?&](lh|lh11|ko)=0(?![0-9])/.test(root.location&&root.location.search||''),FRAGT=0;
function kernDa(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.lagerhalle&&k.komiteeDaten?k:null}
function sperren(){var k=kernDa(),nr=++FRAGT;if(!LH11||!k)return;Promise.resolve(k.komiteeDaten('stand')).then(function(d){var W=[];(d&&d.ziele||[]).forEach(function(e){if(e.ziel.phase==='LH')(e.stand&&e.stand.faeden||[]).forEach(function(f){if(f.art==='ware'&&W.indexOf(f.id)<0)W.push(f.id)})});
  return Promise.all(W.map(function(id){return Promise.resolve(k.lagerhalle({was:'ware',id:id})).then(function(w){return w&&w.m>w.frei?[id,w.m-w.frei]:null})}))}).then(function(L){if(nr!==FRAGT)return;var S={};L.forEach(function(e){if(e)S[e[0]]=e[1]});setzeSperren(S)}).catch(function(e){if(root.console)console.warn('LH11 rope:',e)})}
function setzeSperren(S){if(JSON.stringify(S)===JSON.stringify(SPERR))return;SPERR=S;for(var id in BAU)daten(id,BAU[id].G)}
if(root.addEventListener)['at3:komitee','at3:lager'].forEach(function(n){root.addEventListener(n,function(){for(var id in BAU){sperren();return}})});
var M={ms:4,max:0,neu:0};
root.L4LAGERREGAL={sperren:setzeSperren,seil:seil,STK:STK,art:art,setze:setze,anordnung:anordnung,baue:baue,daten:daten,neu:neu,vorab:vorab,offen:function(){return WART.length},frei:frei,genug:genug,web:web,planke:planke,zahl:zahl,kurz:kurz,mess:M,
 bildchen:function(id,m,st,w,h){var c=L4._leinwand(w||46,h||36),G=c.getContext('2d');anordnung(id,m,Math.min(3,st||3),(h||36)-4).forEach(function(e,j){setze(G,id,c.width/2+e[0],c.height-2+e[1],e[2],j,e[3])});return c},
 koerper:function(G,x,y,h,w,c,o){var a=g,t=T;g=G;T=1;koerper(x,y,h,w,c,o);g=a;T=t},fass:function(G,x,b,w,h,c,s){var a=g,t=T;g=G;T=1;fass(x,b,w,h,c,s);g=a;T=t},
 kurznamen:function(o){for(var k in o)KURZ[k]=o[k]},zettel:zettel,bau:BAU,platz:function(id,i){var B=BAU[id],V=B.vx+3+B.vdx*(i-2*B.n+.5);return i<2*B.n?{x:B.xs+B.dx*(i%B.n+.5),b:B.b[i<B.n?0:1]}:{x:V,b:B.fy+59}},
 leeren:function(){WART=[];frei();for(var k in BAU)delete BAU[k]}};
if(root.L4LAGERHAUFEN_WARTET){root.L4LAGERHAUFEN_WARTET();root.L4LAGERHAUFEN_WARTET=null}
})(typeof self!=='undefined'?self:this);
