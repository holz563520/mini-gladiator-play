// WAS DIE DATEI TUT: KO1 (KOMITEE_FAHRPLAN.md): die Bühne für die Vorträge des Komitees, self.L4KOBUEHNE. Jede Phase liefert nur Daten und Texte (Vortrag im Format der Schnittstelle),
// Bühne, Figur, Zeigestock, Schautafel (komitee/tafel.js), Zwischenrufe und Knöpfe kommen von hier. Musterstück: noch nicht im Spiel, nur von komitee/probe.html geladen.
// L4KOBUEHNE.oeffne(el, {vortrag, id, figur:'synergus', figuren:{kennung:{bild, daten}}, t(key, par), befehl(name, daten), zu(grund), seite, sofort}) → {seite(i), weiter(), schliesse(), lage()}
// Aufbau 390 × 844: Kopfzeile (‹ Back, Titel, Seitenzahl, ×) · Bühne mit Redner und Schautafel, die anderen am unteren Bühnenrand · Name und Satz · Later, Skip to the choice, Next ›.
// Tafel 1 ist immer die Kurzfassung, danach höchstens drei Tafeln, zuletzt die Wege (You gain, It costs, You give up) und Pin it to the board. Befehle: koGesehen {q, id}, koWaehle {q, id, weg}.
// Bild: 2 Bildpunkte je Weltpunkt, drei Leinwände (hinten und vorn einmal gezeichnet, dazwischen lebt nur, was sich bewegt: Redner, Stock, Zuhörer, Fackel, Kerzen, Tropfen, Staub, Heiligenschein),
// höchstens zehn Bilder je Sekunde, bei „Bewegung reduzieren“ Standbild. Der Zeigestock wird hier gezeichnet, von der Hand der Figur bis genau zum hervorgehobenen Wert. Sitze ohne fertige Figur (KO4) zeigen nur ihre Sachen.
(function(){'use strict';
var W=390,H=470,FUSS=302,HEIM=64,TX=140,TY=50,O='#22150c',SITZ={voss:48,greasepalm:140,keeneye:250,bliss:340},SITZFUSS=446;
var WER={synergus:{name:'Quintus Synergus',rolle:'Manager',wahl:'Choose. I bill by the silence.',dank:'An excellent choice. Mine, originally.'},greasepalm:{name:'Silvius Greasepalm',rolle:'Finance'},keeneye:{name:'Fabian Keeneye',rolle:'Scout'},voss:{name:'Cassian Voss',rolle:'Plans'},bliss:{name:'Sandor Bliss',rolle:'Faith'}};
var TEXT={'ko.zurueck':'\u2039 Back','ko.spaeter':'Later','ko.sprung':'Skip to the choice','ko.weiter':'Next \u203a','ko.pin':'Pin it to the board','ko.gut':'Good. Carry on.','ko.inkurz':'In short:','ko.agenda':'Tonight, briefly','ko.kurzfassung':'In short','ko.wahl':'Your call: {n} ways','ko.gewinn':'You gain','ko.preis':'It costs','ko.verzicht':'You give up','ko.tage':'{n} days','ko.frei':'You can take it down any day. What is paid stays paid, nothing else happens.',
 'ko.heute':'today','ko.marke':'the mark','ko.tag':'day {n}','ko.ehr.s':'our guess','ko.strichel':'dashes: our guess','ko.e.wert':'skill','ko.e.gold':'gold','ko.e.men':'men','ko.e.days':'days','ko.e.pct':'%','ko.zettel':'{name} left a note','ko.leer':'Out. Back for KO4.',
 'ko.ding.schild':'THE COMMITTEE FOR YOUR OWN GOOD. Nobody remembers voting for it.','ko.ding.urkunde':'Manager of the Year. Awarded by Q. Synergus, to Q. Synergus.','ko.ding.striche':'Meetings survived. The count stops where the chalk gave up.','ko.ding.eimer':'The roof leaks into the budget.','ko.ding.loch':'A hole. The only member who never interrupts.','ko.ding.refund':'NO REFUNDS ON ADVICE.','ko.ding.voss':'A sealed letter: \u201cBack soon. Trust no one. Not even this letter.\u201d','ko.ding.keeneye':'His hat keeps his seat. He says he saw the chair first.','ko.ding.bliss':'A halo on a wire and a bowl. The bowl is not empty by accident.','ko.ding.du':'Your seat. The only one that pays for the candles.','ko.ding.banner':'The house banner. The moths hold a majority.'};
function hs(a,b){var x=Math.sin(a*127.1+(b||0)*311.7)*43758.5453;return x-Math.floor(x)}
function g2(v){return Math.round(v/2)*2}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ruhig(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function fuell(s,p){return String(s).replace(/\{(\w+)\}/g,function(m,k){return p&&p[k]!=null?p[k]:m})}
function el(tag,kl,txt){var e=document.createElement(tag);if(kl)e.className=kl;if(txt!=null)e.textContent=txt;return e}
function schrift(g,px){g.font=px+'px "AT3 Text","KO Text",monospace';g.textBaseline='middle'}
// Scheibe mit Treppenrand statt weichem Verlauf
function scheibe(g,cx,cy,r,c){g.fillStyle=c;for(var dy=-r;dy<r;dy+=2){var b=g2(Math.sqrt(r*r-dy*dy));g.fillRect(cx-b,cy+dy,b*2,2)}}
function holz(g,x,y,w,h,n,T){T=T||['#7a5a34','#6d4e2c','#83633b','#74552f'];R(g,x,y,w,h,'#2a1a10');for(var q=0;q<w-4;q+=18){var b=Math.min(16,w-4-q),c=T[(q/18+(n||0))%T.length|0];R(g,x+2+q,y+2,b,h-4,c);if(h>8)R(g,x+2+q+g2(hs(q,n)*10),y+4+g2(hs(q,n+3)*(h-10)),4,2,'#0000002e')}R(g,x+2,y+2,w-4,2,'#ffe6b440')}
function brett(g,x,y,w,s,px){holz(g,x,y,w,20,x);R(g,x+4,y+8,2,2,'#1a110a');R(g,x+w-6,y+8,2,2,'#1a110a');schrift(g,px||16);g.textAlign='center';g.fillStyle='#f3e2b8';g.fillText(s,x+w/2,y+11)}
// ══════ Hinten: Gewölbewand, Tafel, Podest, Stühle. Einmal gezeichnet. ══════
function maleHinten(g){var ST=['#6f6456','#7b6f60','#655a4d','#85796a','#5c5246'];R(g,0,0,W,292,'#352d26');
 for(var r=0,y=0;y<292;r++,y+=16){for(var x=-g2(hs(r,1)*20)-(r%2?14:0),i=0;x<W;i++){var b=22+g2(hs(r,i+2)*22),c=ST[hs(r*7,i)*5|0];R(g,x,y,b-2,14,c);R(g,x,y,b-2,2,'#ffffff1c');R(g,x,y+12,b-2,2,'#0000002e');
   for(var k=0;k<11;k++)R(g,x+g2(hs(r*3+k,i)*(b-6)),y+2+g2(hs(r,i*5+k)*8),k%4===3?4:2,2,['#00000026','#ffffff1e','#0000001a','#ffffff12','#3a2a1a30'][k%5]);R(g,x+b-4,y+2,2,10,'#0000001c');if(hs(r*11,i*3)>.86)R(g,x+g2(b/2),y+2,2,8,'#2a231d');
   if(y>220&&x<128&&hs(r,i*9)>.5){R(g,x,y+10,g2(b*.6),4,'#4f6a35');R(g,x+2,y+8,6,2,'#6a8a44');R(g,x+g2(b*.3),y+12,4,2,'#38502a')}if(y<48&&hs(r*5,i*2)>.7)R(g,x+4,y,4,14,'#00000030');x+=b}}
 // Decke im Dunkel, in Stufen
 R(g,0,0,W,8,'#0a0604b0');R(g,0,8,W,10,'#0a060470');R(g,0,18,W,12,'#0a060438');
 // Spinnweben, Fackelschein
 for(var q=0;q<26;q+=2){R(g,q,0,2,2,'#d8d2c230');R(g,0,q,2,2,'#d8d2c230');R(g,q,g2(q*.5),2,2,'#d8d2c244');R(g,g2(q*.5),q,2,2,'#d8d2c244')}R(g,10,10,4,2,'#d8d2c260');R(g,18,6,2,2,'#d8d2c260');
 scheibe(g,20,84,66,'#ffaa4612');scheibe(g,20,84,46,'#ffaa4616');scheibe(g,20,84,26,'#ffc85a1c');
 // Fackelhalter mit Ruß
 for(q=0;q<9;q++)R(g,14+g2(hs(q,4)*12),44+q*2,4,2,'#0000003a');R(g,16,84,8,22,'#2a1a10');R(g,18,84,4,20,'#6d4a2a');R(g,12,100,16,4,'#3a3a3e');R(g,14,96,2,6,'#55565c');R(g,24,96,2,6,'#55565c');R(g,12,82,16,4,'#2c2c30');R(g,14,82,12,2,'#6a6a70');
 // Schild an zwei Ketten
 [[44,6],[118,6]].forEach(function(p){for(var k=0;k<6;k++)R(g,p[0],p[1]+k*2,2,2,k%2?'#8a8d96':'#55565c')});brett(g,36,18,92,'THE COMMITTEE');brett(g,36,38,92,'FOR YOUR OWN GOOD',13);
 // Urkunde im Rahmen, selbst verliehen
 R(g,58,68,48,38,O);R(g,60,70,44,34,'#8a5a2e');R(g,60,70,44,2,'#b98a52');R(g,64,74,36,26,'#efe0b6');R(g,68,78,28,2,'#8e1f2a');[82,86,90].forEach(function(y,i){R(g,68,y,[24,28,18][i],2,'#8a7a5a')});scheibe(g,92,94,4,'#d8b04a');R(g,90,96,2,6,'#8e1f2a');R(g,94,96,2,6,'#8e1f2a');R(g,80,66,4,4,'#3a3a3e');
 // Kreidestriche: überlebte Sitzungen
 for(q=0;q<17;q++){var kx=42+q*4+(q/5|0)*4;if(q%5===4){for(k=0;k<8;k++)R(g,kx-18+k*2,118+k*2-(k>4?2:0),2,2,'#e8e2d0b0')}else R(g,kx,116+(q%2)*2,2,14,'#e8e2d0c0')}R(g,112,124,6,2,'#e8e2d070');
 // Banner rechts, von Motten bearbeitet
 R(g,372,14,18,4,'#d8b04a');R(g,374,18,14,118,'#7e1f28');R(g,374,18,2,118,'#a3323c');R(g,386,18,2,118,'#5d0f18');[0,4,8,12].forEach(function(a,i){R(g,374+a,136,2,[10,4,12,6][i],'#7e1f28')});R(g,378,60,6,6,'#d8b04a');R(g,380,52,2,22,'#d8b04a');R(g,376,62,10,2,'#d8b04a');R(g,378,96,4,4,'#352d26');R(g,382,112,2,4,'#352d26');R(g,376,84,2,2,'#352d26');
 // Schautafel: zwei Pfosten, Rahmen, Pergament, Kreideleiste
 [150,346].forEach(function(x){R(g,x-2,258,12,36,O);R(g,x,258,8,34,'#3a2616');R(g,x,258,2,34,'#5a3a22');R(g,x+2,270,2,4,'#2a1a10')});
 R(g,196,30,2,12,'#8a7a5a');R(g,306,30,2,12,'#8a7a5a');R(g,194,28,6,4,'#55565c');R(g,304,28,6,4,'#55565c');
 R(g,130,40,244,224,O);R(g,132,42,240,220,'#8a5a2e');R(g,132,42,240,2,'#b98a52');R(g,132,260,240,2,'#5f3d23');for(q=0;q<240;q+=22)R(g,132+q+g2(hs(q,8)*8),44,10,2,'#6d4a2a');for(q=0;q<220;q+=26)R(g,134,42+q+g2(hs(q,9)*10),2,10,'#6d4a2a');
 R(g,138,48,228,208,'#5f3d23');R(g,TX,TY,224,204,'#efe0b6');for(q=0;q<40;q++)R(g,TX+g2(hs(q,11)*220),TY+g2(hs(q,12)*200),2,2,q%3?'#e4d3a6':'#f6ecd0');R(g,TX,TY,224,2,'#f6ecd0');R(g,TX,TY+202,224,2,'#d8c499');R(g,TX+208,TY+188,16,16,'#d8c499');R(g,TX+212,TY+192,12,12,'#c9b483');
 [[134,44],[366,44],[134,256],[366,256]].forEach(function(p){R(g,p[0],p[1],4,4,'#d8b04a');R(g,p[0],p[1],2,2,'#fff0b0')});
 R(g,160,262,186,6,O);R(g,162,262,182,4,'#74552f');R(g,170,258,12,4,'#f6f1e2');R(g,184,260,6,2,'#f6f1e2');R(g,320,256,14,6,'#b9a04a');R(g,320,256,14,2,'#d8c46a');
 brett(g,172,270,160,'NO REFUNDS ON ADVICE',16);
 // Rattenloch mit Krümeln
 R(g,40,280,16,12,'#120c08');R(g,42,278,12,2,'#120c08');R(g,58,290,2,2,'#c9b483');R(g,34,290,2,2,'#c9b483');
 // Podest: Bohlen, Läufer, Stirnseite
 R(g,0,292,W,22,'#2a1a10');var HZ=['#7a5a34','#6d4e2c','#83633b','#74552f'];for(q=0;q<W;q+=30){var c2=HZ[(q/30)%4|0];R(g,q,294,28,18,c2);R(g,q,294,28,2,'#ffe6b436');for(k=0;k<5;k++)R(g,q+2+g2(hs(q,k+30)*18),296+g2(hs(q,k+40)*14),6+g2(hs(q,k)*6),2,k%2?'#0000001e':'#ffe6b41c');R(g,q+4+g2(hs(q,13)*16),300+g2(hs(q,14)*8),6,2,'#00000030');R(g,q+2,308,2,2,'#2a1a10');R(g,q+24,298,2,2,'#2a1a10')}
 R(g,22,296,216,14,'#5d0f18');R(g,24,298,212,10,'#7e1f28');for(q=0;q<212;q+=8){R(g,24+q,298,4,2,'#d8b04a');R(g,28+q,306,4,2,'#d8b04a')}R(g,96,300,30,6,'#6d1a22');R(g,150,302,18,4,'#8e2a32');for(q=0;q<7;q++)R(g,238,296+q*2,q%2?4:2,2,'#d8b04a');
 var HD=['#4b3520','#54391f','#432d1a'];for(q=0;q<W;q+=30){R(g,q,314,28,20,HD[(q/30)%3|0]);for(k=0;k<4;k++)R(g,q+2+g2(hs(q,k+50)*18),318+g2(hs(q,k+60)*12),8,2,k%2?'#00000026':'#ffe6b410');R(g,q,314,28,2,'#00000040');R(g,q+12,322,2,2,'#1a110a')}R(g,0,334,W,4,'#0d0906');
 // Eimer unter dem Tropfen
 R(g,106,276,20,18,O);R(g,108,278,16,14,'#7a5a34');R(g,108,278,4,14,'#8f6c42');R(g,108,282,16,2,'#55565c');R(g,108,288,16,2,'#55565c');R(g,110,278,12,2,'#5f8a96');R(g,104,274,2,6,'#55565c');R(g,126,274,2,6,'#55565c');R(g,106,272,20,2,'#55565c');
 // Saal unten: Steinplatten, vier Stühle
 R(g,0,338,W,132,'#241d18');var PL=['#3a322c','#40372f','#352d27'];for(r=0,y=340;y<H;r++,y+=14)for(x=-(r%2?16:0),i=0;x<W;i++,x+=32){R(g,x,y,30,12,PL[hs(r,i*3)*3|0]);R(g,x,y,30,2,'#ffffff0c')}
 var ST2={voss:['#33263f','#4b3a5c'],greasepalm:['#7e1f28','#a3323c'],keeneye:['#4b3f20','#6b5a2e'],bliss:['#c98a35','#e9bb66']};for(var kn in SITZ){var sx=SITZ[kn],f=ST2[kn];R(g,sx-24,350,48,82,O);R(g,sx-22,352,44,78,'#54391f');R(g,sx-22,352,44,4,'#83633b');R(g,sx-18,360,36,56,f[0]);R(g,sx-18,360,36,2,f[1]);R(g,sx-18,360,2,56,f[1]);[-14,-2,10].forEach(function(a){R(g,sx+a,364,4,4,'#d8b04a')});R(g,sx-26,346,6,10,'#6d4e2c');R(g,sx+20,346,6,10,'#6d4e2c');R(g,sx-26,344,6,2,'#d8b04a');R(g,sx+20,344,6,2,'#d8b04a')}
 // Voss: Umhang über der Lehne. Keeneye: Hut mit Feder am Pfosten, Maßband. Bliss: Draht für den Heiligenschein
 var v=SITZ.voss;R(g,v-26,352,30,58,O);R(g,v-24,354,26,54,'#33263f');R(g,v-24,354,4,54,'#4b3a5c');R(g,v-12,358,2,46,'#251a30');R(g,v-4,362,2,40,'#251a30');R(g,v-24,406,26,2,'#7b2434');R(g,v-2,356,6,6,'#d8b04a');
 var k2=SITZ.keeneye;R(g,k2+6,336,36,6,O);R(g,k2+8,338,32,2,'#6b5a2e');R(g,k2+8,340,32,2,'#4b3f20');R(g,k2+12,322,24,16,O);R(g,k2+14,324,20,14,'#5d4f29');R(g,k2+14,324,4,14,'#6f6034');R(g,k2+14,334,20,4,'#8e1f2a');[[10,318],[8,312],[4,306],[0,302],[-4,300]].forEach(function(p,i){R(g,k2+p[0]+4,p[1],6,6,O);R(g,k2+p[0]+6,p[1]+2,4,4,i%2?'#d8d0bc':'#f6f1e2')});R(g,k2+12,322,2,4,'#8e1f2a');
 for(q=0;q<10;q++)R(g,k2-22+q*2,370+g2(Math.sin(q*.7)*4)+q*2,4,2,q%2?'#f0e3b8':'#5a2018');
 var b2=SITZ.bliss;R(g,b2+12,324,2,28,'#8a8d96');R(g,b2+10,348,6,4,'#55565c')}
// ══════ Vorn: der Tisch mit Namensschildern und Kram. Einmal gezeichnet. ══════
function maleVorn(g){R(g,0,424,W,46,'#1d120a');var HZ=['#83633b','#7a5a34','#8a6a40','#74552f'];for(var q=0;q<W;q+=34){R(g,q,426,32,16,HZ[(q/34)%4|0]);R(g,q,426,32,2,'#ffe6b44a');for(var k=0;k<4;k++)R(g,q+2+g2(hs(q,k+70)*20),430+g2(hs(q,k+80)*10),8,2,k%2?'#0000001c':'#ffe6b420');R(g,q+6+g2(hs(q,20)*18),432+g2(hs(q,21)*6),8,2,'#00000026')}R(g,0,442,W,2,'#2a1a10');
 var HD=['#54391f','#4b3520','#5d4024'];for(q=0;q<W;q+=34){R(g,q,444,32,26,HD[(q/34)%3|0]);R(g,q,444,32,2,'#00000040');R(g,q+14,456,4,4,'#2a1a10')}
 // Weinringe, Kerben, Tintenfleck
 [[118,430],[226,434],[306,430]].forEach(function(p){R(g,p[0],p[1],8,2,'#5d0f1870');R(g,p[0]-2,p[1]+2,2,2,'#5d0f1870');R(g,p[0]+8,p[1]+2,2,2,'#5d0f1870');R(g,p[0],p[1]+4,8,2,'#5d0f1870')});R(g,74,436,6,4,'#1a1a2a');R(g,80,438,2,2,'#1a1a2a');
 // Namensschilder aus Messing
 var NA={voss:'VOSS',greasepalm:'SILVIUS',keeneye:'KEENEYE',bliss:'BLISS'};schrift(g,13);g.textAlign='center';for(var k in SITZ){var x=SITZ[k];R(g,x-28,446,56,16,O);R(g,x-26,448,52,12,'#c9a24a');R(g,x-26,448,52,2,'#f0d078');R(g,x-26,458,52,2,'#8e6118');g.fillStyle='#24140a';g.fillText(NA[k],x,455)}
 R(g,170,444,50,20,O);R(g,172,446,46,16,'#7a5a18');R(g,174,448,42,12,'#d8b04a');schrift(g,16);g.fillStyle='#24140a';g.fillText('YOU',195,455);
 // Voss: versiegelter Brief, steht aufrecht
 R(g,60,408,22,20,O);R(g,62,410,18,16,'#efe0b6');R(g,62,410,18,2,'#fff6d8');R(g,62,410,2,2,O);R(g,78,410,2,2,O);R(g,68,416,6,6,'#8e1f2a');R(g,70,418,2,2,'#c85a5a');
 // Silvius: Münzstapel
 [[162,3],[172,5],[182,2]].forEach(function(p){for(var i=0;i<p[1];i++){R(g,p[0],424-i*4,10,4,i%2?'#d8a634':'#f0cc5a');R(g,p[0],424-i*4,10,2,'#fff0b0')}});
 // Keeneye: Kerbholz und Augenklappe zum Wechseln
 R(g,262,420,32,8,O);R(g,264,422,28,4,'#b08a55');[268,274,278,284,288].forEach(function(x){R(g,x,422,2,2,'#3a2616')});R(g,226,418,8,8,'#15100c');R(g,224,416,2,2,'#15100c');R(g,234,416,4,2,'#15100c');
 // Bliss: Schale mit Spenden
 R(g,350,418,26,10,O);R(g,352,420,22,6,'#c98a35');R(g,352,420,22,2,'#e9bb66');R(g,356,416,4,4,'#f0cc5a');R(g,362,414,4,4,'#f0cc5a');R(g,366,416,4,4,'#d8a634');
 // zwei Kerzen (die Flammen leben), Sanduhr, Tintenfass
 [100,298].forEach(function(x,i){R(g,x-6,424,12,4,'#3a3a3e');R(g,x-4,410+i*4,8,16-i*4,O);R(g,x-2,412+i*4,4,14-i*4,'#efe6cc');R(g,x-2,412+i*4,2,14-i*4,'#fffbe8');R(g,x+2,416+i*4,2,4,'#efe6cc')});
 R(g,206,404,16,24,O);R(g,208,406,12,2,'#8a5a2e');R(g,208,424,12,2,'#8a5a2e');R(g,210,408,8,6,'#cfe0e6');R(g,212,414,4,4,'#cfe0e6');R(g,210,418,8,6,'#cfe0e6');R(g,212,410,4,2,'#d9b27a');R(g,210,420,8,4,'#d9b27a');R(g,214,414,2,6,'#d9b27a');
 R(g,124,418,10,10,O);R(g,126,420,6,6,'#2a2a3a');R(g,128,412,2,8,'#e8e0cc');R(g,130,408,2,6,'#e8e0cc')}
// Dinge zum Antippen: [x, y, Breite, Höhe, Schlüssel]
var DINGE=[[36,18,92,40,'schild'],[58,68,48,38,'urkunde'],[40,112,84,24,'striche'],[104,270,24,24,'eimer'],[38,276,20,16,'loch'],[172,270,160,20,'refund'],[20,350,62,80,'voss'],[226,300,68,130,'keeneye'],[312,310,66,120,'bliss'],[170,444,50,22,'du'],[372,14,18,136,'banner']];
var B={};
B.oeffne=function(wurzel,opt){opt=opt||{};var V=opt.vortrag,wer=opt.figur||'synergus',P=WER[wer]||{name:wer,rolle:''},t=function(k,p){var s=opt.t&&opt.t(k,p);if(s==null||s===k)s=TEXT[k]!=null?fuell(TEXT[k],p):s==null?k:s;return s},still=!!opt.sofort||ruhig();
 var tafeln=(V.tafeln||[]).slice(0,3),wege=V.wege||[],N=1+tafeln.length+1,q='ko'+Date.now()+(Math.random()*1e3|0);
 var st={i:-1,getippt:false,bereit:false,weg:null,zu:false,mal:0,bilder:0,ruf:null,zeigT:null,ende:false},uhren=[],F={},tafelLauf=null;
 function spaeter(f,ms){var id=setTimeout(function(){if(!st.zu)f()},ms);uhren.push(id);return id}function uhrenAus(){uhren.forEach(clearTimeout);uhren=[]}
 // ── Gerüst
 wurzel.textContent='';var ko=el('div','ko');wurzel.appendChild(ko);
 var kopf=el('div','ko-kopf'),bZur=el('button','ko-k',t('ko.zurueck')),h1=el('h1',null,t(V.titel)),zahl=el('span'),bZu=el('button','ko-k schmal','\u00d7');bZu.setAttribute('aria-label','Close');kopf.appendChild(bZur);kopf.appendChild(h1);kopf.appendChild(zahl);kopf.appendChild(bZu);ko.appendChild(kopf);
 var buehne=el('div','ko-buehne'),raum=el('div','ko-raum'),cH=el('canvas'),cL=el('canvas','ko-leb'),cV=el('canvas'),tafel=el('div','ko-tafel'),ruf=el('div','ko-ruf'),blase=el('div','ko-ruf seite'),hinweis=el('div','ko-hinweis');[cH,cL,cV].forEach(function(c){c.width=W;c.height=H});cV.style.pointerEvents='none';ruf.hidden=blase.hidden=hinweis.hidden=true;
 raum.appendChild(cH);raum.appendChild(tafel);raum.appendChild(cL);raum.appendChild(cV);raum.appendChild(ruf);buehne.appendChild(raum);buehne.appendChild(blase);buehne.appendChild(hinweis);ko.appendChild(buehne);
 var rede=el('div','ko-pap ko-rede'),h2=el('h2',null,P.name+(P.rolle?', '+P.rolle:'')),satz=el('p','ko-satz'),kurz=el('p','ko-kurz');rede.appendChild(h2);rede.appendChild(satz);rede.appendChild(kurz);ko.appendChild(rede);
 var wegeEl=el('div','ko-wege');wegeEl.hidden=true;ko.appendChild(wegeEl);var fuss=el('div','ko-fuss');ko.appendChild(fuss);
 var gH=cH.getContext('2d'),gL=cL.getContext('2d'),gV=cV.getContext('2d');gL.imageSmoothingEnabled=false;
 function maleFest(){maleHinten(gH);maleVorn(gV)}maleFest();if(document.fonts&&document.fonts.load)document.fonts.load('16px "AT3 Text"').then(function(){if(!st.zu)maleFest()},function(){});
 // ── Figuren laden
 var offen=0;Object.keys(opt.figuren||{}).forEach(function(k){var d=opt.figuren[k],f=F[k]={j:d.daten,img:new Image(),da:false};offen++;f.img.onload=function(){f.da=true;male()};f.img.src=d.bild});
 // ── Redner: Zustand und Folgen
 var sp={x:HEIM,zx:HEIM,folge:'stehen',i:0,t:0,modus:'ruhe',marotte:0,liste:[],dann:null},gast={folge:'sitzen',i:0,t:0,bis:0},zeit=0,letzt=0,rafId=0;
 function folge(f,k){return f&&f.j.folgen[k]}
 function setze(k,modus,dann){if(!folge(F[wer],k))k='stehen';sp.folge=k;sp.i=0;sp.t=0;sp.modus=modus;sp.dann=dann||null}
 function marotte(){var f=F[wer];if(!f||sp.modus!=='ruhe'||sp.x!==sp.zx)return;if(!sp.liste.length)sp.liste=(f.j.marotten||[]).slice().sort(function(a,b){return hs(a.length+zeit,b.length)-.5});var k=sp.liste.pop();if(k)setze(k,'einmal',function(){setze('stehen','ruhe')})}
 // Zeigestock: Haltung und Standort so wählen, dass ein Stock fester Länge von der Hand bis zum Wert reicht
 function zeigeAuf(T){var f=F[wer];if(!f){st.zeigT=T;return}var L=f.j.stock||100,best=null;['zeigHoch','zeigMitte','zeigTief'].forEach(function(k){var fo=folge(f,k);if(!fo)return;var h=f.j.b[fo.b[2]][6];for(var x=52;x<=104;x+=2){var l=Math.hypot(T[0]-x-h[0],T[1]-FUSS-h[1]),ko=Math.abs(l-L)+.2*Math.abs(x-HEIM)+(T[2]?260*Math.max(0,.5-(FUSS+h[1]-T[1])/l):0);if(!best||ko<best.ko)best={ko:ko,k:k,x:x,h:h}}});st.zeigT=T;if(best){sp.zx=best.x;sp.zeig=best;if(still){sp.x=best.x;setze(best.k,'zeig');sp.i=2}else setze(sp.x===sp.zx?best.k:'gehen',sp.x===sp.zx?'zeig':'geh')}}
 function heim(modus){st.zeigT=null;sp.zeig=null;sp.zx=HEIM;if(still){sp.x=HEIM;setze('stehen','ruhe');return}setze(sp.x===HEIM?(modus==='reden'?'reden':'stehen'):'gehen',sp.x===HEIM?modus:'geh');sp.nach=modus}
 function schritt(dt){var f=F[wer];if(!f)return;var fo=folge(f,sp.folge);sp.t+=dt;var d=1000/fo.fps;while(sp.t>=d){sp.t-=d;
   if(sp.modus==='geh'){sp.i=(sp.i+1)%fo.b.length;var s=Math.sign(sp.zx-sp.x);sp.x+=s*Math.min(6,Math.abs(sp.zx-sp.x));if(sp.x===sp.zx){if(sp.zeig)setze(sp.zeig.k,'zeig');else setze(sp.nach==='reden'&&!st.getippt?'reden':'stehen',sp.nach==='reden'&&!st.getippt?'reden':'ruhe')}return}
   if(sp.modus==='einmal'){if(sp.i+1>=fo.b.length){var dn=sp.dann;sp.dann=null;if(dn)dn();else setze('stehen','ruhe');return}sp.i++}
   else if(sp.modus==='zeig'){if(!st.getippt)sp.i=(sp.i+1)%fo.b.length;else if(sp.i!==2)sp.i=2;else if(hs(zeit|0,3)>.93)sp.i=3}
   else if(sp.modus==='reden'){if(st.getippt){setze('stehen','ruhe');return}sp.i=(sp.i+1)%fo.b.length}
   else{sp.i=(sp.i+1)%fo.b.length;sp.marotte+=d;if(sp.marotte>5200){sp.marotte=0;marotte()}}}
  var g=F.greasepalm;if(g){var go=folge(g,gast.folge);gast.t+=dt;var gd=1000/go.fps;while(gast.t>=gd){gast.t-=gd;gast.i=(gast.i+1)%go.b.length}if(gast.folge!=='sitzen'&&zeit>gast.bis){gast.folge='sitzen';gast.i=0}}}
 function bild(g,f,idx,x,y){var b=f.j.b[idx];g.drawImage(f.img,b[0],b[1],b[2],b[3],x-b[4],y-b[5],b[2],b[3]);return b}
 function stock(g,ax,ay,bx,by){var l=Math.hypot(bx-ax,by-ay)||1,n=Math.ceil(l/2),flach=Math.abs(bx-ax)>=Math.abs(by-ay),i,x,y;for(i=0;i<=n;i++){x=g2(ax+(bx-ax)*i/n);y=g2(ay+(by-ay)*i/n);if(flach)R(g,x-2,y-4,6,8,O);else R(g,x-4,y-2,8,6,O)}
  for(i=0;i<=n;i++){x=g2(ax+(bx-ax)*i/n);y=g2(ay+(by-ay)*i/n);var gold=(n-i)*2<14,c1=gold?'#fff0b0':'#dab27a',c2=gold?'#e8bd48':i%11===5?'#8a6238':'#b98a52';if(flach){R(g,x,y-2,2,2,c1);R(g,x,y,2,2,c2)}else{R(g,x-2,y,2,2,c1);R(g,x,y,2,2,c2)}}}
 function male(){if(st.zu)return;var t0=performance.now(),g=gL,z=zeit/1000,i;g.clearRect(0,0,W,H);
  // Fackel: Flamme, Rauch
  var fl=(zeit/110|0)%3,fh=[18,22,16][fl];R(g,16,84-fh,8,fh,'#c8501e');R(g,14,84-fh+6,12,fh-8,'#e8862a');R(g,18,84-fh+4+fl*2,4,fh-8,'#ffd75a');R(g,18,78,4,4,'#fff3b0');R(g,[14,24,18][fl],84-fh-4,2,2,'#e8862a');
  for(i=0;i<3;i++){var ry=60-((z*9+i*14)%40);R(g,18+g2(Math.sin(z+i*2)*4),g2(ry),2,2,'#d8d2c2'+['50','38','20'][i])}
  // Staub im Licht
  for(i=0;i<4;i++)R(g,g2(30+i*17+Math.sin(z*.5+i)*8),g2(70+i*13+Math.cos(z*.4+i*2)*10),2,2,'#ffd79a55');
  // Tropfen in den Eimer
  var tr=(z%3.4)/3.4;if(tr<.5){var ty=10+tr*tr*4*266;R(g,116,g2(ty),2,4,'#9fd4ea')}else if(tr<.58){R(g,112,274,2,2,'#cfeaf4');R(g,120,272,2,2,'#cfeaf4');R(g,116,270,2,2,'#eefcff')}
  // Kerzen
  [[100,410],[298,414]].forEach(function(p,k){var q=((zeit/140|0)+k)%3;R(g,p[0]-2,p[1]-8+(q===1?2:0),4,8-(q===1?2:0),'#e8862a');R(g,p[0]-2+(q===2?2:0),p[1]-6,2,6,'#ffd75a');R(g,p[0]-2,p[1]-2,4,2,'#fff3b0')});
  // Heiligenschein am Draht pendelt
  var hx=SITZ.bliss+g2(Math.sin(z*1.3)*3),hy=308;R(g,hx-14,hy-2,28,6,O);R(g,hx-18,hy+2,8,8,O);R(g,hx+10,hy+2,8,8,O);R(g,hx-14,hy+8,28,6,O);R(g,hx-12,hy,24,2,'#f6d25e');R(g,hx-16,hy+2,4,2,'#f6d25e');R(g,hx+12,hy+2,4,2,'#f6d25e');R(g,hx-16,hy+4,2,4,'#f6d25e');R(g,hx+14,hy+4,2,4,'#d8a634');R(g,hx-14,hy+8,4,2,'#d8a634');R(g,hx+10,hy+8,4,2,'#d8a634');R(g,hx-12,hy+10,24,2,'#d8a634');R(g,hx-10,hy,6,2,'#fff0b0');R(g,SITZ.bliss+12,hy+12,2,4,'#8a8d96');
  // Zuhörer hinter dem Tisch
  var gp=F.greasepalm;if(gp&&gp.da){var go=folge(gp,gast.folge);bild(g,gp,go.b[gast.i%go.b.length],SITZ.greasepalm-6,SITZFUSS)}
  // Redner: Schatten, Stock, Figur
  var f=F[wer];if(f&&f.da){var fo=folge(f,sp.folge),idx=fo.b[sp.i%fo.b.length],b=f.j.b[idx];R(g,sp.x-24,FUSS,48,4,'#00000050');R(g,sp.x-16,FUSS+4,32,2,'#00000038');
   if(sp.modus==='zeig'&&st.zeigT&&b[6]){var h=b[6],dh=sp.zeig?[h[0]-sp.zeig.h[0],h[1]-sp.zeig.h[1]]:[0,0],wx=st.zeigT[0]-sp.x-sp.zeig.h[0],wy=st.zeigT[1]-FUSS-sp.zeig.h[1],wl=Math.hypot(wx,wy)||1;stock(g,sp.x+h[0]-wx/wl*10,FUSS+h[1]-wy/wl*10,st.zeigT[0]+dh[0],st.zeigT[1]+dh[1])}
   bild(g,f,idx,sp.x,FUSS)}
  st.bilder++;var dt=performance.now()-t0;st.mal=st.mal?st.mal*.9+dt*.1:dt}
 function rahmen(tm){if(st.zu)return;rafId=requestAnimationFrame(rahmen);if(!letzt)letzt=tm;var dt=Math.min(200,tm-letzt);if(dt<96||document.hidden)return;letzt=tm;zeit+=dt;schritt(dt);male()}
 if(!still)rafId=requestAnimationFrame(rahmen);
 // ── Satz: steht von Anfang an unsichtbar ganz da, damit nichts springt
 var tippId=0;function tippe(el,s,fertig){clearInterval(tippId);el.textContent='';st.getippt=false;var Z=Array.from(s).map(function(c){var e=el.appendChild(document.createElement('span'));e.textContent=c;return e}),n=0;function ende(){clearInterval(tippId);Z.forEach(function(e){e.className='an'});if(!st.getippt){st.getippt=true;if(fertig)fertig()}}
  st.tippEnde=ende;if(still){ende();return}tippId=setInterval(function(){if(st.zu){clearInterval(tippId);return}for(var k=0;k<2&&n<Z.length;k++)Z[n++].className='an';if(n>=Z.length)ende()},44)}
 // ── Zwischenrufe: höchstens zwei je Tafel, je höchstens 60 Zeichen
 function rufe(L,k){if(!L||k>=Math.min(2,L.length)){st.bereit=true;return}var r=L[k],sx=SITZ[r[0]]||195,da=!!F[r[0]],name=(WER[r[0]]||{name:r[0]}).name;ruf.textContent='';ruf.appendChild(el('i',null,da?name:t('ko.zettel',{name:name})));ruf.appendChild(document.createTextNode(String(t(r[1])).slice(0,60)));
  var hoch=buehne.clientHeight,eng=hoch<400,unten=370,merk=kurz.textContent;st.ruf=r[0];if(r[0]==='greasepalm'&&F.greasepalm){gast.folge='reden';gast.i=0;gast.bis=zeit+3000}
  // Niedrige Bühne (360 × 640, quer): der Zwischenruf steht unter dem Satz, damit er weder Tafel noch Redner verdeckt
  if(eng){kurz.textContent='';var nb=el('b',null,(da?name:t('ko.zettel',{name:name}))+': ');nb.style.color='#5d0b07';kurz.appendChild(nb);kurz.appendChild(document.createTextNode(String(t(r[1])).slice(0,60)))}
  else{ruf.style.left='195px';ruf.style.top=unten+'px';ruf.hidden=false;var rb=ruf.offsetWidth/2,mx=Math.max(sx,sp.zx+50+rb);mx=Math.max(rb+4,Math.min(W-4-rb,mx));ruf.style.left=mx+'px';ruf.style.setProperty('--spitze',Math.max(14-rb,Math.min(rb-14,sx-mx))+'px')}      // rechts neben dem Redner, die Spitze bleibt beim Rufer
  spaeter(function(){ruf.hidden=true;st.ruf=null;if(eng)kurz.textContent=merk;spaeter(function(){rufe(L,k+1)},250)},still?0:3200)}
 // ── Seiten
 function knopf(txt,kl,f){var b=el('button','ko-k'+(kl?' '+kl:''),txt);b.addEventListener('click',f);fuss.appendChild(b);return b}
 function posten(L){var dd=el('dd');(L||[]).forEach(function(p,i){if(i)dd.appendChild(document.createTextNode(' '));var gs=p.ehr==='s'&&!!p.n,s=el('span',gs?'ko-s':null,t(p.k,{n:p.n}));if(gs)s.title=t('ko.ehr.s');dd.appendChild(s)});return dd}
 function seite(i){i=Math.max(0,Math.min(N-1,i));uhrenAus();if(tafelLauf)tafelLauf.halt();tafelLauf=null;ruf.hidden=true;blase.hidden=true;hinweis.hidden=true;st.i=i;st.bereit=false;st.weg=null;st.ruf=null;zahl.textContent=(i+1)+' / '+N;fuss.textContent='';
  var wahl=i===N-1;ko.classList.toggle('ko-wahl',wahl&&wege.length>0);rede.hidden=wahl&&wege.length>0;wegeEl.hidden=!(wahl&&wege.length>0);kurz.textContent=i>0?t('ko.inkurz')+' '+t(V.kurz[0],V.kurz[1]):'';
  if(i===0){heim('reden');tafelLauf=L4KOTAFEL.zeige(tafel,{art:'agenda',titel:t(V.titel),punkte:[t('ko.kurzfassung')].concat(tafeln.map(function(e){return t(e.d.titel)})).concat(wege.length?[t('ko.wahl',{n:wege.length})]:[]),fuss:wege.length&&wege[0].tage?t('ko.tage',{n:wege[0].tage}):''},{t:t,sofort:still});tippe(satz,'\u201c'+t(V.kurz[0],V.kurz[1])+'\u201d',function(){st.bereit=true})}
  else if(!wahl){var e=tafeln[i-1];st.getippt=false;tafelLauf=L4KOTAFEL.zeige(tafel,e.d,{t:t,zeig:e.zeig,sofort:still});zeigeAuf([TX+tafelLauf.ziel[0],TY+tafelLauf.ziel[1],tafelLauf.ziel[2]]);tippe(satz,'\u201c'+t(e.satz[0],e.satz[1])+'\u201d',function(){spaeter(function(){rufe(e.rufe||[],0)},still?0:500)})}
  else{heim('reden');st.getippt=false;spaeter(function(){st.getippt=true},1400);if(opt.befehl&&!st.gesehen){st.gesehen=true;opt.befehl('koGesehen',{q:q+'g',id:opt.id})}
   if(wege.length){wegeEl.textContent='';if(P.wahl){blase.textContent=P.wahl;blase.style.left='calc(50% - 52px)';blase.style.top='12px';blase.hidden=false}
    wege.forEach(function(w){var b=el('button','ko-weg');b.setAttribute('aria-pressed','false');b.dataset.weg=w.id;b.appendChild(el('h3',null,t(w.name)+(w.tage?' \u00b7 '+t('ko.tage',{n:w.tage}):'')));var dl=el('dl');[['gewinn',''],['preis','p'],['verzicht','v']].forEach(function(a){dl.appendChild(el('dt',a[1],t('ko.'+a[0])));dl.appendChild(posten(w[a[0]]))});b.appendChild(dl);
     b.addEventListener('click',function(){st.weg=w.id;Array.prototype.forEach.call(wegeEl.querySelectorAll('.ko-weg'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});pin.disabled=false});wegeEl.appendChild(b)});wegeEl.appendChild(el('p','ko-klein',t('ko.frei')));wegeEl.scrollTop=0;
    knopf(t('ko.spaeter'),'',function(){zu('later')});var pin=knopf(t('ko.pin'),'rot breit',function(){if(!st.weg||st.ende)return;st.ende=true;pin.disabled=true;var w=st.weg;if(P.dank){blase.textContent=P.dank;blase.hidden=false}
     var fertig=function(){if(opt.befehl)opt.befehl('koWaehle',{q:q+'w',id:opt.id,weg:w})};if(still||!F[wer]){fertig();return}sp.x=sp.zx=HEIM;setze('verbeugen','einmal',function(){setze('stehen','ruhe');spaeter(fertig,700)})});pin.disabled=true;st.bereit=true;return}
   rede.hidden=false;tippe(satz,'\u201c'+t(V.kurz[0],V.kurz[1])+'\u201d',function(){st.bereit=true});knopf(t('ko.gut'),'rot breit',function(){zu('gut')});return}
  knopf(t('ko.spaeter'),'',function(){zu('later')});if(wege.length)knopf(t('ko.sprung'),'',function(){seite(N-1)});knopf(t('ko.weiter'),'rot',function(){seite(st.i+1)})}
 function zu(grund){if(st.zu)return;st.zu=true;uhrenAus();clearInterval(tippId);cancelAnimationFrame(rafId);if(tafelLauf)tafelLauf.halt();[cH,cL,cV].forEach(function(c){c.width=c.height=0});for(var k in F){F[k].img.onload=null;F[k].img.src=''}wurzel.textContent='';if(opt.zu)opt.zu(grund)}
 bZur.addEventListener('click',function(){if(st.i>0)seite(st.i-1);else zu('zurueck')});bZu.addEventListener('click',function(){zu('zu')});
 rede.addEventListener('click',function(){if(!st.getippt&&st.tippEnde)st.tippEnde()});
 // Antippen: Redner und Zuhörer antworten mit einer Marotte, Dinge mit einem Satz
 cL.addEventListener('click',function(ev){var r=cL.getBoundingClientRect(),x=(ev.clientX-r.left)*W/r.width,y=(ev.clientY-r.top)*H/r.height,i,d;
  if(Math.abs(x-sp.x)<34&&y>FUSS-130&&y<FUSS+8){if(sp.modus==='ruhe'){sp.marotte=0;marotte()}return}
  if(Math.abs(x-SITZ.greasepalm)<30&&y>350&&F.greasepalm){var L=['zwinkern','daumen','zaehlen','reiben'];gast.folge=L[(zeit/700|0)%L.length];gast.i=0;gast.bis=zeit+1600;return}
  for(i=0;i<DINGE.length;i++){d=DINGE[i];if(x>=d[0]&&x<d[0]+d[2]&&y>=d[1]&&y<d[1]+d[3]){hinweis.textContent=t('ko.ding.'+d[4]);hinweis.hidden=false;clearTimeout(st.hinweisId);st.hinweisId=setTimeout(function(){hinweis.hidden=true},3600);return}}});
 seite(opt.seite||0);if(still)male();
 return{seite:seite,weiter:function(){seite(st.i+1)},schliesse:function(){zu('aussen')},lage:function(){return{i:st.i,n:N,bereit:st.bereit&&st.getippt,getippt:st.getippt,weg:st.weg,ruf:st.ruf,mal:st.mal,bilder:st.bilder,x:sp.x,folge:sp.folge,modus:sp.modus,zeig:st.zeigT,zu:st.zu,still:still}},waehle:function(id){var b=wegeEl.querySelector('[data-weg="'+id+'"]');if(b)b.click()},male:male}};
B.WER=WER;B.TEXT=TEXT;B.fuell=fuell;B.kopfbild=function(c,f,groesse){var fo=f.j.folgen.stehen,b=f.j.b[fo.b[1]],ge=b[10]||[0,-88],g=c.getContext('2d'),s=groesse||64;c.width=c.height=s;g.imageSmoothingEnabled=false;var q=56;g.drawImage(f.img,b[0]+b[4]+ge[0]-q/2+4,b[1]+b[5]+ge[1]-q/2-2,q,q,0,0,s,s)};
self.L4KOBUEHNE=B})();
