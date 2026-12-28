// NS019 Moon over Capua (Buckler 6++). Vorbild: römische Lunula, die Mondsichel mit den Hörnern nach oben als Amulett und als versilberter Anhänger am Pferdegeschirr, oft mit Punktkreisen und Einlagen aus schwarzem Niello. Hier hält die silberne Sichel ein dunkles Meer: Niello, darin der Widerschein des Mondes. Leicht gekippt, das untere Horn zeigt zum Gegner.
(function(){
const W=.36,co=Math.cos(W),si=Math.sin(W);
// gedrehtes Feld: u quer zur Sichel, v nach unten; ra = Abstand von der Mitte der Sichel, rm = von der Mitte des Meers
const mond=(x,y)=>{const u=x*co+y*si,v=y*co-x*si,ra=Math.hypot(u,v-1),rm=Math.hypot(u,v+1),rc=Math.hypot(u,v+5);return{u,v,ra,rm,meer:rm<=7,sichel:ra<=12.3&&rc>9.5}};
const drin=(x,y)=>{const m=mond(x,y);return m.meer||m.sichel};
const H='#ffffff',L='#dfe9ee',M='#aebcc6',D='#74838f',X='#3f4b57',N='#0e1830',T='#182a4c',B='#28487a';
AT3ARSENALBILD.neu('ns019',{
 satz:'The sea is very dark tonight. So is everyone who fell in.',
 umriss:drin,
 vorn(z,q){const f=z.farben;
  // Sichel: poliertes Silber, gewölbt, außen Schatten, innen Grat
  for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const m=mond(x,y);if(!m.sichel)continue;const l=(-x-(y-1))/(m.ra||1);z.pix(x,y,m.ra>10.4?(l>.5?L:l>-.4?M:D):m.rm<8.1?X:l>.3?H:l>-.7?L:M)}
  // Krater: Rand hell, Grund dunkel
  for(const[x,y,g]of[[-8,3,1],[-5,8,1],[1,10,0],[7,8,1],[-10,-2,0],[4,9,0]]){z.pix(x,y,D);if(g){z.pix(x+1,y,D);z.pix(x,y+1,M);z.pix(x+1,y+1,H)}else z.pix(x+1,y+1,H)}
  // Meer: Silberfassung, darin Niello mit Wellen, oben Nacht, unten Tiefe
  for(let y=-9;y<=8;y++)for(let x=-9;x<=9;x++){const m=mond(x,y);if(!m.meer)continue;const l=(-x-(y+1))/(m.rm||1);z.pix(x,y,m.rm>5.8?(y<-2?(l>.3?M:D):l>.4?L:l>-.5?M:D):y<-3?N:(x+(y%2?2:0)+40)%5<2&&y%2?B:y>2?N:T)}
  // kleiner Mond über dem Horizont und seine Straße auf dem Wasser
  z.line(-5,-3,4,-3,B);z.rect(-1,-5,2,2,H);z.pix(3,-5,M);z.pix(-4,-4,D);
  for(const[x,y,b]of[[-2,-2,3],[-3,0,4],[-1,1,1],[-2,2,4],[-1,3,1]])z.rect(x,y,b,1,y===1||y===3?M:y<1?H:L);
  // Boot ohne Mannschaft, Segel in der Farbe des Hauses
  z.line(2,1,4,1,X);z.pix(3,0,f.stoff);z.pix(3,-1,f.stoff);z.pix(2,0,D)},
 hinten(z,q){const f=z.farben;
  for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){const m=mond(-x,y);if(!m.sichel&&!m.meer)continue;const l=(-x-y)/(Math.hypot(x,y)||1);
   z.pix(x,y,m.meer?(m.rm>5.8?(l>.2?M:D):l>.5?'#3d5478':l>-.5?'#2c4061':'#1f2f4a'):m.ra>10.4?(l>.2?M:D):m.rm<8.1?X:(x*3+y*5+90)%11<2?D:l>.2?'#9aa8b3':'#84929d')}
  // die Sichel ist mit drei Bändern an die Fassung genietet
  for(const[x,y]of[[-6,4],[0,7],[6,3]]){z.rect(x-1,y-1,3,3,X);z.rect(x-1,y-1,2,2,L);z.pix(x-1,y-1,H)}
  // blauer Filz, Höhlung für die Faust, Griff mit Silberlaschen
  z.kreis(0,0,3,N);z.kreis(0,0,2,'#0a0f1a');z.rect(-5,-1,11,3,'#1c1410');z.rect(-5,-1,11,2,f.leder);z.line(-4,-1,4,-1,'#c99561');for(const x of[-2,0,2])z.pix(x,0,'#4a2e1c');
  for(const x of[-6,5]){z.rect(x,-2,2,5,D);z.rect(x,-2,1,4,H)}}
});
})();
