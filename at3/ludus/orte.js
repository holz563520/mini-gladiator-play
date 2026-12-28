// WAS DIE DATEI TUT: Spielfeld 4.0 (SPIELFELD_FAHRPLAN.md, SF0): alle Orte des eigenen Ludus nach der Skizze von Thomas (screenshots/spielfeld4/skizze-thomas-14-12.png),
// mit englischem Namen, Schildspruch (Vorschläge, Regel 11), AT3-Ansicht (oeffne, prüft SF8), Tür- und Ankerpunkt, Abgang (unten) und Platzhalterhöhe in Figurenhöhen (h).
// Lagen stehen in Skizzenpunkten (1254 × 1254) und werden mit K = 1600/1254 in Weltpunkte umgerechnet. Dazu ein Platzhalterboden ('platzhalter-boden': Wiese, Hofplatz,
// vorläufige Wege, Ringmauer als Band) und ein vorläufiges Wegnetz mit Sperrfläche der Mauer. SF1 ersetzt Boden und Wegnetz (L4.entferne('platzhalter-boden'), L4.wegnetz),
// SF2/SF3 ersetzen die Platzhalterblöcke durch echte Gebäude (L4.bild mit ort). SF8 ändert hier nur Texte und oeffne.
(function(root){
'use strict';
var L4=root.L4;if(!L4)return;
var K=1600/1254,k=function(v){return Math.round(v*K)};
function R(a){return{x:k(a[0]),y:k(a[1]),w:k(a[2])-k(a[0]),h:k(a[3])-k(a[1])}}
function P(a){return{x:k(a[0]),y:k(a[1])}}

// id, Name, Unterzeile, Schild, öffnet, Lage [x0,y0,x1,y1] (Skizze), Tür, Höhe des Platzhalters in Figurenhöhen, Extras
var ORTE=[
 ['hall-of-dead','Hall of the Dead','The fallen','Finally at Rest','gefallene',[100,65,385,300],[265,338],2.8,{unten:true,farbe:['#ddd6c4','#8f897b','#6b6458']}],
 ['forge','Forge','Smith & apprentice','Built to Last. Unlike You.','ausruestung',[425,100,770,290],[590,302],2.6,{poly:[[425,100],[775,100],[775,385],[425,385]],hof:[425,292,775,385],farbe:['#a3927a','#8e3f2b','#3f3328']}],
 ['armoury','Armoury','Weapons & armour','Everything Sorted. Except Your Odds.','waffenkammer',[775,125,950,285],[868,296],2.4,{unten:true,farbe:['#d4c196','#b04a2e','#6e5a3e']}],
 ['bowyer','Bowyer','Orontes Arrowhead','Point Away From Face',null,[960,135,1160,290],[1060,300],2.2,{farbe:['#c4ab7e','#a85a36','#6e5a3e']}],
 ['beastrium','Beastrium','Beasts of your own catching','Feeding at Your Own Risk','tierschau',[760,305,970,470],[900,482],2.4,{unten:true,farbe:['#b3a283','#9b4b30','#5a4a38']}],
 ['training-cellar','Training Cellar','Drill & sweat','Promotion Not Guaranteed','training',[1015,325,1205,480],[1095,492],2.0,{unten:true,farbe:['#9e9584','#7d6c58','#4e4538']}],
 ['ludus','Ludus','Living quarters','Temporary Housing','gladiatoren',[930,520,1210,670],[1085,682],2.4,{unten:!/[?&](ko|ko3)=0(?![0-9])/.test(root.location&&root.location.search||''),farbe:['#d8c8a0','#a86e3a','#6e5a3e']}],
 ['barracks','Barracks','Your gladiators','Lights Out. Permanently, Eventually.','gladiatoren',[30,345,355,545],[258,557],2.6,{unten:true,farbe:['#a99c7c','#874632','#5e4a33']}],
 ['medicus','Medicus','Healing, sort of','Success Rate: Mixed','heilung',[65,590,410,780],[352,792],2.4,{tafel:'Days Without Deaths: 0',farbe:['#ddcca4','#a44a30','#6e5a3e']}],
 ['courtyard','Courtyard','Heart of the ludus','Loitering Encouraged',null,[380,450,910,775],null,0,{flach:true,anker:[712,520],poly:[[400,470],[620,445],[890,470],[905,700],[760,775],[460,770],[385,640]]}],
 ['troop-yard','Troop Yard','Squads & formation','Plans Subject to Death','trupps',[500,780,690,905],[600,918],1.0,{offen:true,farbe:['#8d6c45','#6d5133','#4a3826']}],
 ['slave-market','Slave Market','Today’s merchandise','No Refunds','kauf',[85,815,455,1000],[300,1012],1.8,{offen:true,farbe:['#9c7a50','#b8473a','#5a4026']}],
 ['warehouse','Warehouse','Goods','Inventory: Everything but Hope','waren',[740,690,1065,860],[880,873],2.4,{unten:!/[?&](lh|lh1|lh4)=0(?![0-9])/.test(root.location&&root.location.search||''),farbe:['#9d7b52','#9a4a30','#5a4026']}],
 ['market-stall','Market Stall','Buying & selling','All Sales Final. Like Everything Here.','verkauf',[790,878,1085,1005],[930,1016],1.8,{offen:true,farbe:['#a3805a','#b8473a','#5a4026']}],
 ['gate','Gate to the World','Missions','Exit at Your Own Risk','welt',[505,1005,750,1090],[627,992],2.4,{durchgang:true,offen:true,farbe:['#b9ad90','#8a8170','#5c5446']}],
 ['chicken-woman','Chicken Woman','Roosters, daily','Fresh Roosters. Fresher Gossip.','haehne',[735,745,790,790],[762,800],0,{flach:true,beweglich:true}]   // fährt ab SF6 als Figur umher; bis dahin nur ein Bodenzeichen
];
ORTE.forEach(function(e){var x=e[8]||{},o={id:e[0],name:e[1],sub:e[2],sign:e[3],oeffne:e[4],rect:R(e[5]),h:e[7]};
 if(e[6])o.tuer=P(e[6]);for(var n in x)o[n]=x[n];
 if(x.poly)o.poly=x.poly.map(function(p){return[k(p[0]),k(p[1])]});if(x.anker)o.anker=P(x.anker);if(x.hof)o.hof=R(x.hof);
 if(L4.MV&&o.id==='market-stall'){o.rect={x:390,y:1394,w:356,h:166};o.tuer={x:568,y:1592};o.sign='Barely Used. Once.'}   // MV0: Der Stand steht vor dem Tor (ludus/markt.js)
 L4.ort(o)});

// Ringmauer (Skizze: außen 30..1228 × 92..1065, etwa 20 Punkte dick), Tor im Süden. Als Sperrfläche, Bild kommt mit SF1.
var MA={x0:k(30),y0:k(92),x1:k(1228),y1:k(1065),d:k(22)},TOR={x0:k(600),x1:k(655)};
L4.mauer=MA;
[[MA.x0,MA.y0,MA.x1-MA.x0,MA.d],[MA.x0,MA.y0,MA.d,MA.y1-MA.y0],[MA.x1-MA.d,MA.y0,MA.d,MA.y1-MA.y0],[MA.x0,MA.y1-MA.d,TOR.x0-MA.x0,MA.d],[TOR.x1,MA.y1-MA.d,MA.x1-TOR.x1,MA.d]]
 .forEach(function(r){L4.gehkarte.setze({x:r[0],y:r[1],w:r[2],h:r[3]},2)});

// Vorläufiges Wegnetz (Skizze): Kreuzungen und je Ort die Tür. SF1 ersetzt es samt Trampelpfaden.
var KN={hof:[640,610],nord:[600,420],nw:[385,400],hall:[300,350],west:[425,660],mw:[440,800],sw:[478,880],sm:[478,1010],ost:[905,590],lu:[912,692],og:[992,500],no:[990,305],so:[712,882],hs:[712,770],ss:[765,1015],sued:[627,955],draussen:[627,1230]};
var knoten=[],kanten=[];for(var id in KN)knoten.push({id:id,x:k(KN[id][0]),y:k(KN[id][1])});
L4.orte().forEach(function(o){if(o.flach||o.beweglich)return;knoten.push({id:'t-'+o.id,x:o.tuer.x,y:o.tuer.y})});
[['hof','nord'],['nord','nw'],['nw','hall'],['hof','west'],['west','sw'],['west','mw'],['sw','sm'],['sm','sued'],['hof','ost'],['ost','og'],['og','no'],['nord','no'],['hof','hs'],['hs','so'],['so','ss'],['ss','sued'],['ost','lu'],['sued','draussen'],
 ['t-hall-of-dead','hall'],['t-forge','nord'],['t-armoury','no'],['t-bowyer','no'],['t-beastrium','og'],['t-training-cellar','og'],['t-ludus','lu'],['t-barracks','west'],
 ['t-medicus','mw'],['t-troop-yard','sued'],['t-slave-market','sm'],['t-warehouse','so'],['t-market-stall',L4.MV?'draussen':'ss'],['t-gate','sued']]
 .forEach(function(e){kanten.push(e)});
L4.wegnetz({knoten:knoten,kanten:kanten});

// Platzhalterboden: Wiese mit Tupfen, außen dunkler, Hofplatz, Wege entlang des Wegnetzes, Mauerband. Nur beim Vorzeichnen, kostet je Bild nichts.
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
var HOF=L4.ortVon('courtyard').poly;
L4.bodenMaler({id:'platzhalter-boden',z:0,male:function(g,x,y,w,h){
 g.fillStyle='#6f7a3e';g.fillRect(x,y,w,h);g.fillStyle='#7f8a46';g.fillRect(Math.max(x,MA.x0),Math.max(y,MA.y0),Math.min(x+w,MA.x1)-Math.max(x,MA.x0),Math.min(y+h,MA.y1)-Math.max(y,MA.y0));
 for(var yy=y;yy<y+h;yy+=6)for(var xx=x+(yy/6&1)*3;xx<x+w;xx+=6){var r=hash(xx*7.3+yy*1.9);if(r<.16){g.fillStyle=r<.05?'#9aa356':r<.1?'#5f6a33':'#8b9450';g.fillRect(xx,yy,2,r<.03?3:2)}else if(r>.995){g.fillStyle='#d8c75a';g.fillRect(xx,yy,2,2)}}
 g.lineCap='round';g.lineJoin='round';var N=L4.netz();
 [['#b48d55',k(34)],['#c9a66b',k(26)]].forEach(function(st){g.strokeStyle=st[0];g.lineWidth=st[1];g.beginPath();
  kanten.forEach(function(e){var a=N.map[e[0]],b=N.map[e[1]];if(!a||!b)return;g.moveTo(a.x,a.y);g.lineTo(b.x,b.y)});g.stroke()});
 g.fillStyle='#c9a66b';g.beginPath();for(var i=0;i<HOF.length;i+=2)g[i?'lineTo':'moveTo'](HOF[i],HOF[i+1]);g.closePath();g.fill();
 for(var yy2=y-(y%5);yy2<y+h;yy2+=5)for(var xx2=x-(x%5);xx2<x+w;xx2+=5){if(hash(xx2*3.1+yy2*5.7)<.05){g.fillStyle='#b8955c';g.fillRect(xx2,yy2,2,1)}}
 g.fillStyle='#b8ad8e';[[MA.x0,MA.y0,MA.x1-MA.x0,MA.d],[MA.x0,MA.y0,MA.d,MA.y1-MA.y0],[MA.x1-MA.d,MA.y0,MA.d,MA.y1-MA.y0],[MA.x0,MA.y1-MA.d,TOR.x0-MA.x0,MA.d],[TOR.x1,MA.y1-MA.d,MA.x1-TOR.x1,MA.d]]
  .forEach(function(r){g.fillRect(r[0],r[1],r[2],r[3])});
 g.fillStyle='#8f856a';for(var zx=MA.x0;zx<MA.x1;zx+=12){g.fillRect(zx,MA.y0,6,4);g.fillRect(zx,MA.y1-4,6,4)}for(var zy=MA.y0;zy<MA.y1;zy+=12){g.fillRect(MA.x0,zy,4,6);g.fillRect(MA.x1-4,zy,4,6)}}});
var HF=L4.ortVon('chicken-woman').rect;
L4.bild({id:'ph-chicken-woman',x:HF.x,y:HF.y,w:HF.w,h:HF.h,ebene:'boden',male:function(g){g.fillStyle='#7a5a34';g.fillRect(4,HF.h-22,HF.w-8,14);g.fillStyle='#3a2616';g.fillRect(8,HF.h-10,8,8);g.fillRect(HF.w-16,HF.h-10,8,8);
 g.fillStyle='#f3e2b8';g.font='10px "AT3 Text",monospace';g.textAlign='center';g.fillText('Chicken Woman',HF.w/2,HF.h-26,HF.w)}});
root.L4ORTE=ORTE;
})(typeof self!=='undefined'?self:this);
