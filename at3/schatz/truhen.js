// WAS DIE DATEI TUT: Die acht Behälter der Schatzkammer mit je fünf Füllungen, ihre Schilder und die übrigen Dinge des Raums (AT3 Schritte SC1 und SC6, SCHATZKAMMER_FAHRPLAN.md). self.AT3TRUHEN, nur Hauptkern, braucht schatz/haufen.js und schatz/zahlen.js.
// Die Behälter zeigen EINNAHMEN der letzten sieben Tage, nicht Besitz: Das sagt das Schild woche() über der linken Reihe. Alle acht zusammen sind die Einnahmen in The Books für sieben Tage.
//  stelle(K, bild, {grab}) → {teile:[{id, art:'kiste'|'schild'|'kaefig'|'abfluss', x, v, b:{c, ax, ay}}], neu(bild) → [geänderte teile], ende()}: die acht Behälter, ihre Schilder, Käfig (Rücklage) und Tafel am Abfluss (Ausgaben von sieben Tagen).
//   grab: 1 = der Abfluss liegt unter Gold (Stufe 10), dann steht die Tafel auf einem Pfahl. Ohne Kassenbuch (buch: 0) sind alle Behälter zugenagelt (voll -1) und die Schilder ohne Zahl.
//  texte(J) setzt sprache/schatz-zahlen-en.json (truhen, tafeln). Eine neue Zahl wird nur auf das fertige Brett geschrieben, je Schild bleibt nur die letzte im Speicher.
// Jeder Behälter ist an der Form zu erkennen, bevor man das Schild liest. Neu gemalt wird nur der, dessen Füllung (voll 0 bis 4) sich geändert hat.
//  LISTE = [{id, name, x, v}] in Bildpunkten (Kennungen wie in bild.truhen) · bild(id, voll) → {c, ax, ay} · schild(name, ein, x) → {c, ax, ay} (Anker oben Mitte; ein null = zugenagelt; mit x bleibt es im Raum) · frei(id)
//  bereite(liste) → Erzeuger, zeichnet Bilder in Häppchen vor
//  ding(name, p) → {c, ax, ay}: wanneHinten, wanneVorn, amphore (p 0 bis 3 voller Tränen), attrappe, kaefig (p = Rücklage), abfluss, pfahl (p = Zeilen), maus (p = [Dicke, Bild]), ente, motte, hocker, kegel · Anker = Fußpunkt
// Im Spiel melden sich die Dateien selbst an der Stelle „truhen“ von L4SCHATZ an. Notausschalter ?sc6=0: Grundfassung aus SC5.
(function(root){
'use strict';
var A=root.AT3HAUFEN;if(!A||!root.AT3ZAHLEN)return;var P=A.Pinsel,RM=A.RAMPE,O=A.O,hs=A.hs,AU=A.AU,zahl=root.AT3ZAHLEN.zahl,schreibe=root.AT3ZAHLEN.schreibe;
var EISEN=['#1d1f23','#33373d','#4e545b','#6e757d','#939aa1','#bcc2c7'],ROST=['#3a1a0c','#5c2c14','#824420','#a65f34'],STEIN=['#5a5143','#7a6f5d','#998d77','#b5a98f','#cec3a8','#e6dcc2'],LILA=['#1e1630','#2f2448','#433564','#5b4a82','#7a69a4','#a494c8'],SAMT=['#4a0e26','#6c1838','#90284e','#b44468','#d66c8c'],LEDER=['#3a1e0e','#5a3018','#7c4624','#9c6034','#bb7f4c','#d8a470'],TON=['#4a1f10','#6e321a','#944a28','#b8653a','#d68855','#eeb084'],JUTE=['#4c321a','#6b4826','#8a6036','#a87a4a','#c4985f','#dcb880'],HEU=['#6b5420','#8f7230','#b59444','#d6b65e','#eed68a'];
function muenze(q,x,y,n){var t=3+(hs(n)*2|0);x=Math.round(x/2)*2;y=Math.round(y/2)*2;q.r(x-4,y-2,8,2,AU[t+1]);q.r(x-4,y,8,2,AU[t]);q.r(x-4,y+2,8,2,AU[0]);q.r(x+4,y,2,2,AU[t-1])}
// Münzhaufen über einer Öffnung von x0 bis x1, Rand bei y; voll 1 bis 4
function gold(q,x0,x1,y,voll,s){if(!(voll>0))return;var w=x1-x0,h=[0,3,8,17,28][voll],r=[0,5,2.6,1.9,1.6][voll];for(var j=h;j>=0;j-=4)for(var x=x0;x<=x1;x+=r*3.6+hs(x+j+s)*3){var u=(x-x0)/w*2-1,b=h*(1-Math.pow(Math.abs(u),1.7));if(j<=b+1&&(voll>1||hs(x*3+s)>.45))muenze(q,x+hs(x*7+j)*3-1,y-j+hs(x+j*3)*2,x*1.3+j+s)}
 if(voll===4){var f=['kelch','krone','perlen','rubin'][s%4],d=A.ding(f);leg(q,d,x0+w*.62-d.w,y-h-d.h*2+16);for(x=x0+3;x<x1-3;x+=5)muenze(q,x+hs(x)*3,y-h*(1-Math.pow(Math.abs((x-x0)/w*2-1),1.7))*.72,x+s)}}
function leg(q,d,x,y){x=Math.round(x/2);y=Math.round(y/2);for(var j=0;j<d.h;j++)for(var i=0;i<d.w;i++){var f=d.d[j*d.w+i];if(f&&x+i>=0&&y+j>=0&&x+i<q.w&&y+j<q.h)q.d[(y+j)*q.w+x+i]=f}}
function streu(q,x0,x1,y,n,s){for(var i=0;i<n;i++)muenze(q,x0+hs(i*3+s)*(x1-x0),y-hs(i*7+s)*7,i+s)}
function netz(q,x,y,r){for(var i=0;i<5;i++){var w=.1+i*.36;q.li(x,y,x+Math.cos(w)*r,y+Math.sin(w)*r,'#b8b4aa')}for(var k=1;k<4;k++)for(i=0;i<4;i++){w=.1+i*.36;var e=r*k/4;q.li(x+Math.cos(w)*e,y+Math.sin(w)*e,x+Math.cos(w+.36)*e*.92,y+Math.sin(w+.36)*e*.92,'#8f8b82')}q.r(x+r*.55,y+r*.5,4,4,'#120c08');q.p(x+r*.55,y+r*.5+4,'#120c08')}

var KISTE={
 // The Sand: Steinsarg mit verrutschtem Deckel, der Mieter hält sich fest
 sand:function(v){var q=new P(140,112);q.viel([[62,8],[134,22],[128,36],[56,22]],STEIN,function(x,y){return .85-(y-x*.2)/60});q.viel([[56,22],[128,36],[128,44],[56,30]],STEIN,function(){return .22});q.li(74,17,118,26,'#998d77',2);
  q.stoff(8,48,120,8,STEIN,'stein',3);q.r(14,50,108,5,'#17110c');gold(q,18,118,55,v,1);if(!v)netz(q,18,50,26);
  q.r(20,49,22,8,O);[0,1,2,3].forEach(function(i){q.zyl(21+i*5,44,4,16,RM.knochen);q.r(21+i*5,51,4,1,'#6b5f47')});
  q.stoff(8,56,120,44,STEIN,'stein',7);q.r(8,56,120,3,'#efe6cf');q.r(8,94,120,8,'#6d6251');q.r(8,94,120,2,'#b5a98f');[[12,0],[116,0]].forEach(function(a){q.zyl(a[0],60,9,34,STEIN);q.r(a[0]-2,59,13,4,'#cec3a8');q.r(a[0]-2,90,13,4,'#998d77')});
  q.r(28,64,80,25,'#6d6251');q.stoff(30,66,76,22,['#4a4236','#5e5546','#726857','#867b67'],'stein',9);   /* Relief: Helm zwischen zwei Schwertern */
  q.kugel(68,75,9,8,STEIN);q.r(62,76,14,3,'#4a4236');q.r(66,64,5,4,'#cec3a8');[[40,68,58,84],[96,68,78,84]].forEach(function(a){q.li(a[0],a[1],a[2],a[3],'#cec3a8',3);q.li(a[0],a[1]+2,a[2],a[3]+2,'#5a5143',1)});q.li(38,76,46,69,'#b5a98f',2);q.li(98,76,90,69,'#b5a98f',2);
  if(v>2)streu(q,20,120,108,v*3,3);return[q,68,106]},
 // Theft: Sack, das NOT ist durchgestrichen
 raubgut:function(v){var q=new P(132,116);if(v>1)leg(q,A.ding('leuchter'),66,2)
  q.dreh(64,46,62,function(u){return (u<.1?40+u*60:46+Math.sin(u*2.9)*12)-(u>.9?(u-.9)*60:0)},JUTE,{unten:.2,seed:4});for(var i=0;i<60;i++){var y=54+hs(i*3)*46,x=14+hs(i*7)*100;q.r(x,y,2,1,i%3?'#8a6036':'#dcb880')}[[24,60,20,98],[46,58,40,104],[84,58,92,102],[106,64,112,92]].forEach(function(a){q.li(a[0],a[1],a[2],a[3],'#6b4826',2);q.li(a[0]+2,a[1],a[2]+2,a[3],'#c4985f')});
  q.dreh(64,42,12,function(u){return 42+Math.sin(u*3.1)*5},JUTE);for(i=0;i<13;i++)q.r(22+i*7,38-(i%3)*2,6,8,i%2?'#a87a4a':'#c4985f');q.dreh(64,46,7,function(u){return 34*Math.sin(.8+u*1.6)},['#0f0906','#1c110a','#2c1c10']);gold(q,34,94,50,v,2);if(!v)netz(q,34,46,22);
  q.r(6,94,14,12,'#5f7a86');q.r(8,96,6,4,'#86a4b0');[[6,92],[18,92],[6,106],[18,106]].forEach(function(a){q.r(a[0],a[1],2,3,'#e8dcb4')});
  q.r(0,68,132,30,O);q.stoff(2,70,128,26,RM.papier,'papier',3);q.text('NOT OURS',66,92,'#4a2c14');q.r(0,82,48,4,'#b8222c');if(v>2)streu(q,20,112,112,v*3,7);return[q,64,111]},
 // Culture: Lautenkasten mit Samt, eine Saite gerissen
 kunst:function(v){var q=new P(148,108);q.viel([[14,10],[96,4],[112,30],[140,34],[140,44],[108,46],[96,60],[14,56]],LILA.map(function(c){return c}),function(x,y){return .55-(y/90)});q.viel([[20,16],[92,10],[106,34],[134,38],[134,42],[104,42],[92,54],[20,52]],SAMT,function(x,y){return .5+Math.sin(x*.4)*.12-(y/200)});[[34,24],[56,36],[78,22]].forEach(function(a){q.r(a[0],a[1],3,3,'#4a0e26');q.p(a[0],a[1],'#d66c8c')});
  q.viel([[10,56],[100,56],[112,70],[142,72],[142,80],[112,80],[100,86],[10,84]],SAMT,function(x,y){return .3+Math.sin(x*.5)*.12});gold(q,22,92,72,v,0);if(!v){netz(q,16,58,24);q.li(40,66,96,74,'#e0d3ac');q.li(96,74,104,62,'#e0d3ac')}
  q.viel([[8,72],[100,74],[112,78],[144,79],[144,92],[112,94],[100,102],[8,100]],LILA,function(x,y){return .8-(y-72)/40});q.li(8,72,100,74,'#a494c8',2);q.li(112,78,144,79,'#a494c8',2);[[16,76],[88,78],[136,82]].forEach(function(a){q.r(a[0],a[1],8,10,O);q.r(a[0]+1,a[1]+1,6,8,'#c88e29');q.r(a[0]+1,a[1]+1,2,2,'#fff4bc')});q.r(20,66,102,30,O);q.r(22,68,98,26,'#e0d3ac');q.text('ENCORE',71,91,'#4a0e26');q.r(108,96,6,8,'#2f2448');q.r(20,100,8,5,'#2f2448');if(v>2)streu(q,16,110,105,v*2,5);return[q,74,104]},
 // Beasts and Carts: Futtertrog, angenagt
 vieh:function(v){var q=new P(140,94);[[14,60],[112,60]].forEach(function(a,i){q.stoff(a[0],a[1],14,28,RM.holz,'holz',i+3);q.li(a[0]-6,88,a[0]+18,64,'#50301a',4)});for(var i=0;i<46;i++)q.li(12+hs(i)*110,34-hs(i*3)*8,16+hs(i*5)*116,30-hs(i*7)*16,HEU[1+(i%4)],2);gold(q,20,118,36,v,3);for(i=0;i<16;i++)q.li(14+hs(i*9)*108,37-hs(i*3)*4,18+hs(i*9)*108+hs(i)*9,33-hs(i*7)*8,HEU[2+(i%3)],2);
  q.stoff(6,36,128,13,RM.holz,'holz',5);q.stoff(9,49,122,14,RM.holz,'holz',9);q.stoff(12,63,116,9,['#2a170a','#38210f','#50301a','#6b4524'],'holz',2);[20,68,114].forEach(function(x){q.r(x,36,6,36,'#33373d');q.r(x,36,2,36,'#6e757d');q.r(x+2,41,2,2,'#bcc2c7');q.r(x+2,58,2,2,'#bcc2c7')});
  [[38,0],[43,2],[48,1],[53,3],[92,1],[97,2]].forEach(function(a){q.r(a[0],35,5,4+a[1],'#1c110a');q.r(a[0],38+a[1],5,2,'#d8b074')});q.r(80,42,10,4,'#e9bb98');q.r(89,42,3,4,'#96222d');q.r(80,42,3,2,'#f8e4d0');if(!v)netz(q,22,38,20);if(v>2)streu(q,16,124,90,v*3,9);return[q,70,89]},
 // Iron: Eisenkiste mit Schloss, in der Wand steckt der Schlosser
 eisen:function(v){var q=new P(136,110);q.viel([[14,34],[24,8],[112,8],[122,34]],EISEN,function(x,y){return .3+(34-y)/50});q.viel([[22,32],[30,14],[106,14],[114,32]],['#0a0b0d','#141619','#1e2126'],function(x,y){return y/34});[[30,10],[66,10],[102,10]].forEach(function(a){q.r(a[0],a[1],5,24,'#4e545b');q.r(a[0],a[1],2,24,'#939aa1')});
  q.r(12,36,112,8,'#0a0b0d');gold(q,20,116,44,v,1);if(!v)netz(q,18,38,24);
  q.stoff(10,44,116,54,EISEN,'metall',4);for(var i=0;i<40;i++)q.r(12+hs(i)*110,48+hs(i*3)*46,3,2,ROST[i%4]);[[10,44],[10,90]].forEach(function(a){q.stoff(a[0],a[1],116,8,EISEN,'metall',6)});[10,40,88,118].forEach(function(x){q.r(x,44,8,54,'#4e545b');q.r(x,44,2,54,'#939aa1');q.r(x+7,44,1,54,'#1d1f23');[48,60,72,84,92].forEach(function(y){q.r(x+3,y,3,3,'#bcc2c7');q.p(x+5,y+2,'#1d1f23')})});
  q.r(53,54,30,34,O);q.stoff(55,56,26,30,RM.gold,'metall',3);q.kugel(68,68,5,5,['#120a04','#2a170a'],{korn:0});q.r(66,70,5,10,'#120a04');[[57,58],[77,58],[57,82],[77,82]].forEach(function(a){q.r(a[0],a[1],2,2,'#6f4410')});q.r(14,58,38,30,O);q.r(16,60,34,26,'#e0d3ac');q.text('NO',34,83,'#96222d');if(v>2)streu(q,18,118,106,v*3,2);return[q,68,103]},
 // Leftovers: drei Urnen, die mittlere ist angekettet
 reste:function(v){var q=new P(136,116);[[28,40,56,TON],[106,48,48,TON],[67,22,78,['#2c1418','#4a2024','#6c3034','#8e4a48','#b06c64','#d09a8a']]].forEach(function(a,i){var x=a[0],y=a[1],h=a[2];if(i<2||v>2)gold(q,x-13,x+13,y+3,Math.min(3,v),i+4);q.dreh(x,y,h,function(u){return u<.1?15:u<.2?11:9+Math.sin((u-.2)*3.6)*15},a[3],{seed:i+2});q.r(x-15,y,30,4,a[3][5]);q.r(x-15,y+4,30,2,a[3][1]);
   var m=y+h*.48;q.dreh(x,Math.round(m),10,function(){return 21+(i===2?2:0)},['#120a06','#1f120c','#30201a']);for(var k=0;k<7;k++){q.r(x-19+k*6,m+3,4,2,a[3][4]);q.r(x-17+k*6,m+5,2,2,a[3][4])}[-1,1].forEach(function(s){q.li(x+s*13,y+6,x+s*21,y+14,a[3][3],3);q.li(x+s*21,y+14,x+s*18,y+24,a[3][2],3)})});
  if(v<3){q.dreh(67,14,9,function(u){return 6+u*10},['#4a2024','#8e4a48','#d09a8a']);q.kugel(67,13,4,4,RM.gold)}for(var i=0;i<14;i++)q.r(47+i*3,34+Math.sin(i/13*3.14)*12,4,3,i%2?'#92969e':'#50515a');q.r(60,44,14,12,O);q.r(61,45,12,10,'#c88e29');q.r(66,48,3,5,O);
  q.li(20,60,26,78,'#2c1008');q.li(26,78,22,88,'#2c1008');q.r(94,92,10,3,'#c9c0a8');q.r(96,95,14,3,'#a89e86');if(!v)netz(q,14,40,18);if(v>3)streu(q,14,124,112,9,4);return[q,67,110]},
 // Schemes: violette Kiste, die ein Stuhl sein will
 plaene:function(v){var q=new P(128,122);q.stoff(16,8,8,50,RM.holz,'holz',2);q.stoff(104,8,8,50,RM.holz,'holz',5);q.stoff(22,12,84,10,RM.holz,'holz',7);q.stoff(22,28,84,8,RM.holz,'holz',9);   /* Stuhllehne, angenagelt */
  q.r(18,48,92,10,'#0c0814');if(v)gold(q,24,104,56,v,3);else{q.r(44,50,8,5,'#e6b642');q.r(47,51,3,3,'#0c0814');q.r(60,50,8,5,'#e6b642');q.r(63,51,3,3,'#0c0814');netz(q,20,48,16)}
  q.stoff(12,56,104,52,LILA,'holz',6);[56,72,88].forEach(function(y){q.r(12,y,104,2,'#1e1630');q.r(12,y+2,104,1,'#7a69a4')});[12,108].forEach(function(x){q.stoff(x,54,9,56,LILA,'holz',x);[58,80,102].forEach(function(y){q.r(x+3,y,3,3,'#bcc2c7')})});
  q.r(18,56,92,54,O);q.stoff(20,58,88,50,RM.papier,'papier',5);q.text('NOT A',64,82,'#2f2448');q.text('BOX',64,104,'#96222d');q.r(16,108,10,8,'#50301a');q.r(102,108,10,8,'#50301a');if(v>2)streu(q,18,112,118,v*3,6);return[q,64,115]},
 // A Boot: einer. Der andere ist noch an ihm. Soldatenstiefel mit Riemen, vorn offen, drei Zehen
 sonst:function(v){var q=new P(112,116),i;q.viel([[26,26],[62,24],[63,62],[74,74],[92,80],[92,96],[24,98],[24,72],[29,50]],LEDER,function(x,y){return .7-(x-26)/120-(y>86?.12:0)+(x<34?-.18:0)});q.viel([[40,40],[58,36],[62,64],[72,76],[86,82],[70,84],[50,74],[44,58]],['#a26c4c','#c48c69','#dda883','#f2cba6'],function(x,y){return .8-(x-40)/90});
  q.dreh(44,18,12,function(u){return 20*Math.sin(.7+u*1.7)},['#0f0704','#1c0e07','#2c180c']);gold(q,28,60,24,v,2);if(!v){q.zyl(38,4,8,20,RM.knochen);q.kugel(39,6,5,4,RM.knochen);q.kugel(46,6,4,4,RM.knochen)}
  for(i=0;i<5;i++){q.li(28,36+i*10,64+i*3.4,30+i*11,LEDER[i%2?3:4],4);q.li(28,38+i*10,64+i*3.4,33+i*11,LEDER[1],1);q.r(44+i*3,33+i*10.5,4,4,'#c88e29');q.p(44+i*3,33+i*10.5,'#fff4bc')}q.li(30,72,58,96,LEDER[4],4);q.li(30,75,58,99,LEDER[1],1);
  [[84,84,7],[92,87,6],[99,90,5]].forEach(function(a){q.kugel(a[0],a[1],a[2],a[2]-1,['#a26c4c','#c48c69','#e9bb98','#fbdfc3']);q.r(a[0]+a[2]-5,a[1]-3,3,2,'#f8ece0')});q.r(97,86,3,2,'#5a3018');
  q.viel([[20,96],[104,95],[106,103],[20,105]],['#1c0e07','#2e180c','#46280f','#6b4524'],function(x,y){return (105-y)/12});for(i=0;i<10;i++)q.r(24+i*8,105,4,3,'#939aa1');q.r(28,74,12,10,'#5f7a86');[[27,73],[39,73],[27,83],[39,83]].forEach(function(a){q.r(a[0],a[1],2,2,'#e8dcb4')});if(v>1)streu(q,14,100,112,v*3,8);return[q,58,109]}
};
var LISTE=[{id:'sand',name:'THE SAND',x:90,v:752},{id:'raubgut',name:'THEFT',x:90,v:912},{id:'kunst',name:'CULTURE',x:92,v:1072},{id:'vieh',name:'BEASTS',x:90,v:1232},{id:'eisen',name:'IRON',x:690,v:752},{id:'reste',name:'LEFTOVERS',x:690,v:912},{id:'plaene',name:'SCHEMES',x:690,v:1072},{id:'sonst',name:'A BOOT',x:694,v:1232}],BILD={},SCH={},BR={};
var TE={zu:'SHUT',woche:['CAME IN THIS','WEEK. ALREADY','IN THE PILE.'],ausgaben:'EXPENSES',graben:'DIG',weg:'LOCKED',leer:'EMPTY'};
function texte(J){var k,T=J&&J.tafeln||{},N=J&&J.truhen||{};for(k in TE)if(T[k])TE[k]=T[k];LISTE.forEach(function(e){if(N[e.id])e.name=N[e.id]});SCH={};BR={};KF=AF=null}
// Zugenagelt (kein Kassenbuch): zwei Bretter über der Öffnung [x0, x1, y]
var OFFEN={sand:[14,122,52],raubgut:[26,102,44],kunst:[18,98,54],vieh:[14,126,30],eisen:[14,122,36],reste:[12,124,44],plaene:[18,110,44],sonst:[20,68,20]};
function nagel(r,o){var q=r[0],w=o[1]-o[0];q.li(o[0]+4,o[2]+12,o[1]-6,o[2]-8,'#50301a',10);q.li(o[0]+4,o[2]+10,o[1]-6,o[2]-10,'#86592f',4);q.stoff(o[0],o[2]-2,w,12,RM.holz,'holz',w);[o[0]+4,o[1]-8].forEach(function(x){q.r(x,o[2]+2,4,4,'#92969e');q.r(x+2,o[2]+4,2,2,'#33373d')});return r}
function fertig(r){return{c:r[0].rand().bild(),ax:r[1],ay:r[2]}}
function bild(id,voll){var k=id+voll;return BILD[k]||(BILD[k]=fertig(kiste(id,voll)))}
function kiste(id,voll){return voll<0?nagel(KISTE[id](-1),OFFEN[id]):KISTE[id](voll)}
function brettchen(k,f){return BR[k]||(BR[k]=f())}
// alt = Leinwand der vorigen Zahl: gleich groß wird sie wieder benutzt, so fällt je neuer Zahl kein Bild zum Wegräumen an
function kopie(B,W,x,alt){W=W||B.width;var c=alt&&alt.width===W&&alt.height===B.height?alt:A.leinwand(W,B.height),g=c.getContext('2d');g.clearRect(0,0,W,B.height);g.drawImage(B,x||0,0);return c}
// Papierschild mit Name und Zahl; f = Farbe der Zahl
function zettel(name,t,hell,f,fuss,alt){var w=Math.max(name.length,t.length)*16+10,h=56,c=kopie(brettchen(['z',name,w,hell,fuss].join('|'),function(){var q=new P(w+4,h+4+(fuss||0));if(fuss)[w*.2,w*.8].forEach(function(x){q.r(x,h-4,6,fuss+4,RM.holz[2]);q.r(x,h-4,2,fuss+4,RM.holz[4])});q.stoff(2,4,w,h-4,hell?RM.papier:['#7d6f50','#968766','#ab9c78','#bdae8a','#cbbd9a'],'papier',name.length);q.r(2,h-3,w,3,'#8f7c58');q.r(4,6,2,2,'#4a3820');q.r(w-2,6,2,2,'#4a3820');q.viel([[w-8,h],[w+2,h-10],[w+2,h]],'#8f7c58');q.text(name,w/2+3,28,'#7a4a24');return q.rand().bild()}),0,0,alt);
 schreibe(c.getContext('2d'),t,w/2+3,52,f,2);return{c:c,ax:Math.round(w/2+2),ay:0,w:w}}
function schild(name,ein,x){var t=ein==null?TE.zu:'+'+zahl(ein),k=t+'|'+(x||''),S=SCH[name];if(S&&S.k===k)return S;S=zettel(name,t,!!ein,ein?'#2a1408':'#5a4a34',0,S&&S.c);S.k=k;if(x){S.ax=Math.max(x+S.c.width-776,Math.min(S.ax,x-4))}return SCH[name]=S}
// Käfig: Bild je Füllung einmal, die Summe steht auf dem Zettel an den Stäben
var KF=null,AF=null;
function kaefig(r){r=r>0?r:0;if(KF&&KF.r===r)return KF;var s=r>1999?4:r>499?3:r>99?2:r?1:0,B=brettchen('k'+s,function(){return fertig(DINGE.kaefig(s)).c});if(!r)return KF={c:B,ax:56,ay:100,r:r};
 var t=zahl(r),w=Math.max(TE.weg.length,t.length)*16+8,ox=Math.max(0,Math.ceil((w-108)/4)*2),c=kopie(B,B.width+ox*2,ox,KF&&KF.r&&KF.c),g=c.getContext('2d'),x=ox+54-w/2;
 g.drawImage(brettchen('kz'+w,function(){var q=new P(w+4,58);q.stoff(2,2,w,52,RM.papier,'papier',4);q.r(2,50,w,4,'#8f7c58');q.r(6,4,4,4,'#4a3820');q.r(w-4,4,4,4,'#4a3820');q.text(TE.weg,w/2+2,24,'#7a4a24');return q.rand().bild()}),x,12);schreibe(g,t,x+w/2+2,60,'#2a1408',2);return KF={c:c,ax:ox+56,ay:100,r:r}}
// Tafel am Abfluss: Ausgaben der letzten sieben Tage; grab = auf dem Pfahl, wenn der Abfluss unter Gold liegt
function abflusstafel(n,grab){var t=n==null?TE.zu:n?'-'+zahl(n):'0',k=t+(grab?'g':'');if(AF&&AF.k===k)return AF;var f=n?'#1c4a7a':'#5a4a34';
 if(!grab)AF=zettel(TE.ausgaben,t,!!n,f,10,AF&&AF.c);else{var w=Math.max(TE.ausgaben.length,t.length),B=brettchen('ap'+w,function(){return fertig(DINGE.pfahl([TE.ausgaben,Array(w+1).join(' '),TE.graben]))}),c=kopie(B.c,0,0,AF&&AF.c);schreibe(c.getContext('2d'),t,(w*16+20)/2+4,56,f,2);AF={c:c,ax:B.ax,ay:B.ay}}
 AF.k=k;return AF}
function woche(){return ding('pfahl',TE.woche)}
var ORT={kaefig:[86,1436],abfluss:[250,1396]};
function stelle(K,b0,o){var M={},L=[],zu;o=o||{};
 function teil(id,art,x,v,k,f,A){var e=M[id];if(!e){e=M[id]={id:id,art:art,x:x,v:v,k:null,b:null};L.push(e)}if(e.k===k)return;e.k=k;e.b=f();A.push(e)}
 function neu(b){var A=[];zu=b.buch===0;b.truhen.forEach(function(d){var e=null;LISTE.forEach(function(l){if(l.id===d.id)e=l});if(!e)return;teil(d.id,'kiste',e.x,e.v,zu?-1:d.voll,function(){return bild(d.id,zu?-1:d.voll)},A);teil('s-'+d.id,'schild',e.x,e.v,zu?'zu':d.ein,function(){return schild(e.name,zu?null:d.ein,e.x)},A)});
  teil('kaefig','kaefig',ORT.kaefig[0],ORT.kaefig[1],b.reserve,function(){return kaefig(b.reserve)},A);teil('abflusstafel','abfluss',ORT.abfluss[0],ORT.abfluss[1],zu?'zu':b.abfluss,function(){return abflusstafel(zu?null:b.abfluss,o.grab)},A);return A}
 neu(b0);return{teile:L,neu:neu,ende:function(){SCH={};KF=AF=null;M={};L.length=0}}}
// Im Spiel: Behälter, Schilder und die Tafel am Abfluss an der Stelle „truhen“ von L4SCHATZ. Der Käfig steht dort schon im Raum (SC5) und holt sich sein Bild über ding('kaefig', Rücklage).
function imSpiel(K,b0){var L=root.L4SCHATZ,S=null,neuestes=b0,ids={};
 function hin(e,s){var g=s>=8,o,n=e.id,x=e.x,v=e.v;if(e.art==='kiste')o={tief:g?12:0,ort:e.id};
  else if(e.art==='schild'){n='zettel-'+e.id.slice(2);o={y:Math.round((v-A.hoehe(s,x/2,v/2)*2+(g?12:0))/2)*2-8,dv:165,schild:1}}
  else if(g){n='abflusspfahl';x=238;v=1440;o={tief:14,ort:'abfluss',ortId:'abfluss'}}else o={y:v-e.b.c.height+8,dv:36,schild:1};
  ids['sc-'+n]=1;return L.ding(n,e.b,x,v,o)}
 function ohneKaefig(e){return e.art!=='kaefig'}
 function* dinge(b,s){yield* bereite(b.truhen.map(function(d){return['kiste',d.id,b.buch===0?-1:d.voll]}));if(neuestes)b=neuestes;S=stelle(K,b,{grab:s>=8});yield;S.stufe=s;return S.teile.filter(ohneKaefig).map(function(e){return hin(e,s)})}
 return{dinge:dinge,neu:function(b){neuestes=b;if(!S)return;var s=S.stufe,E=S.neu(b).filter(ohneKaefig);if(E.length)L.hin('truhen',E.map(function(e){return hin(e,s)}))},ende:function(){for(var k in ids){K.entferne(k);K.entferne(k+'-gold')}if(S)S.ende();S=null}}}
imSpiel.frueh=1;

// ══════ Dinge ══════
var EMAIL=['#7c725f','#a09580','#c0b69e','#dbd2ba','#efe8d4','#fffdf2'];
var DINGE={
 wanneHinten:function(p){var q=new P(180,40);q.kugel(90,20,82,14,EMAIL);q.kugel(90,21,74,10,['#3c342a','#544a3c','#6e6250','#897c66'],{licht:.3,unten:-.3});if(p)for(var i=0;i<p*24;i++)muenze(q,30+hs(i*3)*120,20+hs(i*7)*8-(1-Math.abs(hs(i*3)*2-1))*p*2,i);return[q,90,106]},
 wanneVorn:function(){var q=new P(184,114);[24,148].forEach(function(x,i){q.r(x-2,90,16,16,'#a06a18');q.r(x-2,90,6,14,'#e6b642');q.r(x-4,104,20,6,'#c88e29');[0,1,2].forEach(function(k){q.r(x-2+k*6,108,4,2,'#6f4410')})});q.dreh(92,16,80,function(u){return 82-u*u*22-(u>.86?(u-.86)*70:0)},EMAIL,{unten:.28,seed:3});
  for(var x=10;x<174;x++){var y=16+Math.round(Math.sqrt(Math.max(0,1-Math.pow((x-92)/82,2)))*9);for(var j=0;j<7;j++)q.ton(x,y+j-4,EMAIL,j<2?1:j<4?.8:.35)}   /* gerollter Rand */
  [[30,44,7],[146,52,9],[120,66,6]].forEach(function(a){q.kugel(a[0],a[1],a[2],a[2]*.7,['#33373d','#4e545b','#6e757d'],{korn:.2});q.r(a[0]-2,a[1]+3,2,8,'#824420')});q.li(58,30,52,46,'#a09580');q.li(52,46,56,58,'#a09580');
  q.r(38,32,108,58,'#6f4410');q.stoff(40,34,104,54,['#a06a18','#c88e29','#c88e29','#e6b642','#f8da76'],'metall',4);q.text('LIQUID',92,58,'#4a2408');q.text('ASSETS',92,82,'#4a2408');[[41,37],[141,37],[41,83],[141,83]].forEach(function(a){q.r(a[0],a[1],2,2,'#6f4410')});return[q,92,110]},
 amphore:function(p){var q=new P(100,104);q.dreh(50,14,80,function(u){return u<.14?10:u<.24?8:Math.max(6,8+Math.sin((u-.2)*3.7)*20)},TON);q.r(36,6,28,8,TON[4]);q.r(36,12,28,2,TON[2]);q.r(40,8,20,2,p?'#4b9cac':'#1f120c');
  [-1,1].forEach(function(s){q.li(50+s*10,18,50+s*24,24,TON[3],4);q.li(50+s*24,24,50+s*22,40,TON[2],4)});q.r(4,40,92,32,O);q.stoff(6,42,88,28,RM.papier,'papier',2);q.text('TEARS',50,66,'#2f7284');for(var i=0;i<5;i++)q.r(34+i*8,76,4,2,TON[5]);
  if(p>1){q.r(30,20,2,14+p*2,'#83cad2');q.r(66,22,2,10+p*4,'#83cad2')}q.r(36,92,28,6,RM.holz[2]);q.r(36,92,28,2,RM.holz[4]);if(p>2){q.r(20,96,60,4,'#4b9cac');q.r(26,96,14,2,'#dff6ff')}return[q,50,100]},
 attrappe:function(n){var q=new P(76,150);q.zyl(35,42,6,104,RM.holz);q.stoff(8,68,60,6,RM.holz,'holz',n+2);   /* Besenstiel, Querholz, Panzer aus einem Fass */
  if(n){q.stoff(18,74,42,42,RM.holz,'holz',4);[78,106].forEach(function(y){q.r(16,y,46,5,'#4e545b');q.r(16,y,46,1,'#939aa1')});q.text('HUG',40,102,'#e0d3ac')}else{q.viel([[14,72],[62,72],[56,118],[20,118]],['#5c1a22','#7e2a30','#9a3c42','#b85a5c'],function(x,y){return .5+Math.sin(x*.55)*.3});for(var i=0;i<8;i++)q.r(18+i*5,114+(i%3)*3,4,8,'#7e2a30');q.r(24,84,10,9,'#5f7a86');q.r(23,83,2,2,'#e8dcb4');q.r(33,92,2,2,'#e8dcb4')}
  q.kugel(8,71,6,6,JUTE);q.kugel(68,71,6,6,JUTE);for(i=0;i<4;i++){q.r(2+i*3,75,2,5,'#eed68a');q.r(63+i*3,75,2,5,'#d6b65e')}
  q.kugel(38,50,15,16,JUTE);q.r(29,47,7,5,'#f8f2dc');q.r(41,47,7,5,'#f8f2dc');q.r(n?29:33,48,3,3,'#1c110a');q.r(n?45:41,48,3,3,'#1c110a');q.li(30,58,37,n?61:56,'#4c321a',2);q.li(37,n?61:56,46,58,'#4c321a',2);[32,37,42].forEach(function(x){q.r(x,56,1,5,'#4c321a')});
  q.dreh(38,20,26,function(u){return 20*Math.sin(.5+u*1.1)},EISEN);q.r(18,43,41,5,'#4e545b');q.r(18,43,41,1,'#bcc2c7');q.r(18,46,8,16,'#6e757d');q.r(18,46,2,16,'#939aa1');for(i=0;i<9;i++)q.r(20+i*4,14-Math.sin(i/8*3.14)*9,3,11,i%2?'#c23a3a':'#8e1f2a');if(n){q.li(30,26,38,34,'#1d1f23',2);q.r(46,30,6,5,'#824420')}
  q.zyl(20,140,36,6,RM.holz);q.li(24,146,38,132,'#50301a',4);q.li(52,146,38,132,'#50301a',4);return[q,38,146]},
 kaefig:function(r){var q=new P(112,104);q.r(8,20,96,72,'#120d0a');if(r)gold(q,24,86,86,r,1);for(var i=0;i<7;i++){q.r(8+i*16,16,4,78,EISEN[3]);q.r(10+i*16,16,2,78,EISEN[2]);q.viel([[6+i*16,14],[10+i*16,2],[14+i*16,14]],EISEN[4])}q.stoff(4,12,104,8,EISEN,'metall',1);q.stoff(4,90,104,10,EISEN,'metall',2);q.r(24,46,4,8,ROST[2]);q.r(72,70,4,8,ROST[2]);
  if(r){q.r(42,68,30,24,O);q.r(44,74,26,16,'#c88e29');q.r(44,74,26,4,'#f8da76');q.r(48,66,4,8,EISEN[4]);q.r(62,66,4,8,EISEN[4]);q.r(48,64,18,4,EISEN[4]);q.r(56,80,4,6,O)}else{q.r(10,46,92,28,O);q.stoff(12,48,88,24,RM.papier,'papier',4);q.text(TE.leer,56,68,'#96222d')}return[q,56,100]},
 abfluss:function(){var q=new P(110,52);q.kugel(55,26,50,23,STEIN);q.kugel(55,27,42,18,['#050302','#0b0705','#140e0a'],{licht:.5});for(var i=0;i<7;i++){var x=20+i*11,h=Math.sqrt(1-Math.pow((x-54)/44,2))*18;q.zyl(x,26-h,5,h*2+1,EISEN)}q.r(14,24,83,4,'#4e545b');q.r(14,24,83,1,'#939aa1');[[8,38],[14,42],[100,34],[92,44]].forEach(function(a){q.r(a[0],a[1],5,2,'#3d4a33')});muenze(q,63,20,3);q.r(76,22,3,14,'#e9bb98');q.r(76,20,3,3,'#f8e4d0');return[q,55,48]},
 pfahl:function(L){var w=0;L.forEach(function(s){w=Math.max(w,s.length*16)});w+=20;var h=L.length*26+12,q=new P(w+8,h+44);q.r(w/2,h,8,44,RM.holz[2]);q.r(w/2,h,2,44,RM.holz[4]);q.stoff(4,4,w,h,RM.holz,'holz',L[0].length);q.stoff(8,8,w-8,h-8,RM.papier,'papier',3);L.forEach(function(s,i){q.text(s,w/2+4,30+i*26,i===L.length-1&&L.length>1?'#a8222c':'#33180a')});return[q,Math.round(w/4)*2+4,h+40]},
 maus:function(p){var d=p[0],f=p[1],q=new P(62,44),F=['#4a3c36','#6b5a52','#8f7c72','#b09c90','#d0beb2'],y=34;
  for(var i=0;i<12;i++)q.r(3+i,y-2+Math.sin(i*.6+f*2)*2.4,2,2,'#d09a96');q.kugel(24,y-5-d,11+d,7+d,F,{unten:.2});if(d<2)[18,22,26].forEach(function(x){q.li(x,y-9,x+1,y-3,'#4a3c36')});q.kugel(39+d*.6,y-9-d-(f===3?2:0),8,7,F);q.kugel(34+d*.6,y-17-d,5,5,['#8f7c72','#d09a96','#eab8b2']);q.kugel(41+d*.6,y-18-d,4,4,['#8f7c72','#d09a96']);q.r(41+d*.6,y-12-d,3,3,f===2?'#6b5a52':'#120a08');if(f!==2)q.p(41+d*.6,y-12-d,'#fff');q.r(46+d*.6,y-9-d-(f===3?2:0),3,3,'#e08a8a');q.li(46+d*.6,y-6-d,53+d*.6,y-4-d,'#d0beb2');q.li(46+d*.6,y-8-d,53+d*.6,y-10-d,'#d0beb2');
  [[18,0],[32,1]].forEach(function(a){q.r(a[0]+((f+a[1])%2?2:-1),y+1,5,3,'#d09a96')});if(d<2&&f!==1){q.r(47,y-3,6,2,'#e6b642');q.r(48,y-5,4,6,'#c88e29');q.p(49,y-4,'#fff4bc')}
  if(d>3){q.r(32+d*.6,y-24-d,13,5,'#c88e29');[0,1,2].forEach(function(i){q.viel([[32+d*.6+i*4.4,y-23-d],[34+d*.6+i*4.4,y-29-d],[36.4+d*.6+i*4.4,y-23-d]],RM.gold,function(){return .8})});q.r(37+d*.6,y-22-d,2,2,'#b93a40')}return[q,26,38]},
 ente:function(){var q=new P(40,34);q.kugel(18,23,15,8,['#a06a18','#c88e29','#e6b642','#f8da76','#f8da76']);q.kugel(28,12,8,8,['#a06a18','#c88e29','#e6b642','#f8da76','#f8da76']);q.viel([[3,20],[1,11],[11,17]],RM.gold,function(){return .6});q.r(35,11,5,4,'#c8602a');q.r(29,8,3,3,'#120a08');q.p(29,8,'#fff');q.li(10,22,22,25,'#a06a18',2);q.r(23,2,10,4,'#96222d');return[q,18,31]},
 kegel:function(p){var q=new P(120,70),n=[0,14,34,70,120][p],h=[0,8,16,26,36][p];for(var j=h;j>=0;j-=3)for(var x=60-h*1.5;x<60+h*1.5;x+=6){var b=h*(1-Math.abs(x-60)/(h*1.5));if(j<=b+2)muenze(q,x+hs(x*7+j)*4-2,60-j+hs(x+j*3)*3,x*1.7+j)}return[q,60,62]},
 motte:function(f){var q=new P(22,16);if(f){q.viel([[10,8],[1,1],[4,10]],['#8f8264','#d2c6a4'],function(){return .8});q.viel([[12,8],[20,1],[18,10]],['#8f8264','#d2c6a4'],function(){return .4})}else{q.viel([[10,8],[2,14],[6,6]],['#8f8264','#d2c6a4'],function(){return .8});q.viel([[12,8],[20,14],[16,6]],['#8f8264','#d2c6a4'],function(){return .4})}q.r(10,5,3,7,'#4c321a');return[q,11,8]},
 hocker:function(){var q=new P(70,62);[[10,28],[52,28]].forEach(function(a,i){q.stoff(a[0],a[1],8,30,RM.holz,'holz',i+2)});q.stoff(4,20,60,10,RM.holz,'holz',5);q.stoff(16,6,34,14,RM.papier,'papier',2);q.r(16,18,34,3,'#96222d');for(var i=0;i<4;i++)q.r(20,8+i*3,[24,20,26,14][i],1,'#8f7c58');q.li(52,18,60,2,'#e8dfc2',2);q.li(58,4,62,0,'#fffdf2',2);q.r(8,12,7,8,'#1c4c5c');q.r(8,12,3,4,'#4b9cac');return[q,34,58]}
},DB={};
function ding(n,p){if(n==='kaefig')return kaefig(p);var k=n+'|'+JSON.stringify(p==null?'':p);return DB[k]||(DB[k]=fertig(DINGE[n](p)))}
// Vorzeichnen in Häppchen: L = [['kiste', id, voll] | ['schild', name, ein] | ['ding', name, p], …], je Bild malen, umranden, übergeben
function* bereite(L){for(var i=0;i<L.length;i++){var e=L[i],r;if(e[0]==='schild'){schild(e[1],e[2],e[3]);yield;continue}if(e[1]==='kaefig'){kaefig(e[2]);yield;continue}var M=e[0]==='kiste'?BILD:DB,k=e[0]==='kiste'?e[1]+e[2]:e[1]+'|'+JSON.stringify(e[2]==null?'':e[2]);if(M[k])continue;r=e[0]==='kiste'?kiste(e[1],e[2]):DINGE[e[1]](e[2]);yield;r[0].rand();yield;M[k]={c:r[0].bild(),ax:r[1],ay:r[2]};yield}}
root.AT3TRUHEN={stelle:stelle,texte:texte,vorgabe:function(){return JSON.parse(JSON.stringify({truhen:LISTE.reduce(function(o,e){o[e.id]=e.name;return o},{}),tafeln:TE}))},woche:woche,kaefig:kaefig,abflusstafel:abflusstafel,ORT:ORT,bereite:bereite,LISTE:LISTE,bild:bild,schild:schild,ding:ding,frei:function(id){for(var k in BILD)if(!id||k.indexOf(id)===0)delete BILD[k];if(!id){SCH={};BR={};DB={};KF=AF=null}},speicher:function(){var b=0,k;[BILD,SCH,DB,BR].forEach(function(M){for(k in M){var c=M[k].c||M[k];b+=c.width*c.height*4}});return b}};
if(root.L4SCHATZ&&root.L4SCHATZ.hin&&!/[?&]sc6=0(?![0-9])/.test(root.location.search))root.L4SCHATZ.platz('truhen',imSpiel);
})(self);
