// WAS DIE DATEI TUT: Der gemeinsame Zeitplan zum Heavy-Metal-Lied „Hail the Hound“ der Skeleton Crew (BARDE_FAHRPLAN.md): wann Pudding, die sehr dicke Englische Bulldogge, tritt, hechelt, knurrt, bellt, jault, schnarcht und was ihr sonst passiert. self.AT3HOUND, reine Zahlen, auch in Node.
// Zwei Benutzer lesen dieselben Listen: der Klang (barde/wild.js mit stil/hound.js, Hintergrundkern) macht daraus Ton, die Szene (ludus/barde-hound.js) Bild. Darum liegt jeder sichtbare Schritt auf einem hörbaren, bei jedem Tempo.
// Gezählt in Viertelschlägen ab Liedanfang (Takt 0, Schlag 0), die Melodie „wild-metal-hound“ steht in barde/wild.json, erste Zeile auf Schlag ERSTE. tests/at3-hound.cjs prüft, dass beide zusammenpassen.
// Ablauf: 0 Schritte in der Ferne · 12 Strophe, er watschelt herein · 28 er lässt sich fallen und hechelt · 44 langer Ton · 52 Lefzenwirbel · 56 Refrain, er bellt und kratzt sich · 88 er frisst die Suppe · 94,9 Rülpser · 96 er jault das Solo mit · 112 er schläft auf Dormius · 120 Stille · 127,4 der Furz · 132 Schlussakkord.
// SCHRITT [Schlag, Stärke, wohin: 1 herein, 2 zum Napf, 3 hinauf zu Dormius, 4 fort] · PLUMPS [Schlag, Stärke] · KNURR [Schlag, Dauer, Ton] · HECHEL [Schlag, ein 0 / aus 1] · LEFZE [Schlag, Stärke] · BELL [Schlag, Stärke, Antwort?] · SCHLABBER [Schlag, Dauer] · JAUL [Schlag, Dauer, Ton] · SCHNARCH [Schlag, Dauer, Stärke] · HICKS [Schlag] = Gluttonius schluchzt.
(function(root){
'use strict';
var E={erste:12,plumps:28,hechel:29,lefze:52,refrain:56,kratz:[64,71],kratz2:[72,75],auf:80,gang:82,friss:88,leer:94,ruelps:94.9,ruelpsDauer:1.05,solo:96,los:108,sprung:111,landung:112,schlaf:113,stille:120,furz:127.4,furzDauer:3.7,schluss:132,wach:132,hoch:134.6,runter:136,fort:137,ende:140,nickt:90,sitzt:94,schlaeft:97};
var SCHRITT=[],PLUMPS=[[E.plumps,1],[E.landung,1]],KNURR=[],HECHEL=[],LEFZE=[],BELL=[],SCHLABBER=[],JAUL=[],SCHNARCH=[],HICKS=[90.55,92.15,94.55],i;
[0,2,4,6].forEach(function(b,j){SCHRITT.push([b,.72+.07*j,1])});[8,9,10,11].forEach(function(b){SCHRITT.push([b,1,1])});for(i=12;i<28;i+=2)SCHRITT.push([i,.8,1]);
for(i=82;i<88;i++)SCHRITT.push([i,.5,2]);for(i=108;i<111;i++)SCHRITT.push([i,.7,3]);for(i=137;i<140;i+=.5)SCHRITT.push([i,.6,4]);
[[4,3.7,28],[8,1.9,28],[10,.45,29],[10.5,.45,31],[11,.9,28],[12,3.7,28],[16,3.7,29],[20,3.7,28],[24,3.4,26],[44,1.9,36],[46,1.9,38],[48,3.8,35]].forEach(function(k){KNURR.push(k)});
for(i=E.hechel;i<44;i+=.5)HECHEL.push([i,i%1?1:0]);
// Wirbel mit den Lefzen: Achtel, Sechzehntel, zum Schluss noch einmal doppelt so schnell
for(i=52;i<53;i+=.5)LEFZE.push([i,.6]);for(;i<54.5;i+=.25)LEFZE.push([i,.62+.12*(i-53)]);for(;i<55.7;i+=.125)LEFZE.push([i,.8+.16*(i-54.5)]);
for(i=57;i<88;i+=2)BELL.push([i,(i-56)%8===7?.95:.62,(i-56)%8===7?1:0]);[[63.5,1],[71.33,.8],[71.67,1],[79.5,1],[87.5,.8]].forEach(function(b){BELL.push([b[0],b[1],1])});BELL.sort(function(a,b){return a[0]-b[0]});
[[88.1,.9],[89.4,.8],[90.7,.9],[92,.9],[93.2,.7]].forEach(function(b){SCHLABBER.push(b)});
[[96,3.6,71],[100,1.8,72],[102,1.7,76],[104,3.5,72]].forEach(function(b){JAUL.push(b)});
[[113,1.7,.9],[115,1.7,.9],[117,1.7,.9],[119,1.7,.9],[121,1.7,.5],[123,1.7,.45],[125,1.6,.5]].forEach(function(b){SCHNARCH.push(b)});
var X={E:E,ERSTE:E.erste,ZEILEN:14,SCHRITT:SCHRITT,PLUMPS:PLUMPS,KNURR:KNURR,HECHEL:HECHEL,LEFZE:LEFZE,BELL:BELL,SCHLABBER:SCHLABBER,JAUL:JAUL,SCHNARCH:SCHNARCH,HICKS:HICKS,
 // Weite des Mauls zu einem Schlag, für die Szene ohne Ton und als Tafel für den Ton: [von, bis, Weite]
 maul:function(){var M=[];HECHEL.forEach(function(h){M.push([h[0],h[0]+.42,h[1]?.6:.35])});KNURR.forEach(function(k){M.push([k[0],k[0]+k[1],.2])});LEFZE.forEach(function(l,j){M.push([l[0],(LEFZE[j+1]?LEFZE[j+1][0]:l[0]+.125)-.02,j%2?.3:.5])});BELL.forEach(function(b){M.push([b[0]-.03,b[0]+.36,.7+.3*b[1]])});SCHLABBER.forEach(function(s){M.push([s[0],s[0]+s[1],.5])});M.push([E.ruelps,E.ruelps+E.ruelpsDauer,1]);JAUL.forEach(function(j){M.push([j[0],j[0]+j[1],.85])});SCHNARCH.forEach(function(s){M.push([s[0],s[0]+s[1]*.55,.3])});return M.sort(function(a,b){return a[0]-b[0]})}};
if(typeof module!=='undefined'&&module.exports)module.exports=X;else root.AT3HOUND=X;
})(typeof self!=='undefined'?self:globalThis);
