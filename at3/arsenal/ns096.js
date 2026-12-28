// NS096 Bronze Door of the Curia (Turmschild 5+). Vorbild: die antiken Bronzetüren der Curia Julia in Rom, seit 1660 an der Lateranbasilika: vertiefte Felder, der Rahmen dicht mit Sternen und Rosetten besetzt. Hier ein halber Flügel, aus den Angeln gehoben: Die Drehzapfen stehen oben und unten noch über, rechts ragt der Riegel heraus.
(()=>{const u=(x,y)=>{x=Math.round(x);y=Math.round(y);return Math.abs(x)<=12&&y>=-16&&y<=15||x>=-11&&x<=-7&&y>=-22&&y<=21&&!((x===-11||x===-7)&&(y===-22||y===21))||x>12&&x<=16&&y>=-3&&y<=2||y>=-18&&y<-16&&Math.abs(x)<=10},
 D='#1b1710',B={D,S:'#5a431c',M:'#94702f',L:'#c29a4b',H:'#f0d590',G:'#fff3c8',p:'#2b5647',P:'#4b8a72',q:'#83c0a3'},
 // Bild aus Zeichen, ein Zeichen je Bildpunkt
 male=(z,x,y,Z)=>Z.forEach((r,j)=>{for(let i=0;i<r.length;i++)if(B[r[i]])z.pix(x+i,y+j,B[r[i]])}),
 ROSE=['..HHDLL..','.HHHDLLL.','HHDHDLDLL','HHHDGDLLM','DDDGGHDDD','LLLDHDMMM','LLDLDMDMS','.LLLDMMS.','..LLDMS..'],
 STERN=['.....G.....','..H..H..M..','...H.H.M...','....HHM....','GHHHHGMMMSS','....LMS....','...L.M.S...','..L..M..S..','.....S.....'],
 klein=(z,x,y)=>{z.rect(x-1,y-1,3,3,D);z.pix(x,y-1,B.H);z.pix(x-1,y,B.H);z.pix(x,y,B.G);z.pix(x+1,y,B.M);z.pix(x,y+1,B.M)},
 bluete=(z,x,y)=>{z.rect(x-1,y-1,3,3,B.L);z.pix(x-1,y-1,B.H);z.pix(x+1,y+1,B.S);z.pix(x,y,D)};
AT3ARSENALBILD.neu('ns096',{
 satz:'Opens for senators. Closes on fingers.',
 umriss:u,
 vorn(z,q){const f=z.farben;
  z.rect(-13,-23,32,46,B.M);
  // Drehzapfen aus blankem Eisen mit Bronzekappe
  for(const [y,h] of [[-22,5],[16,6]]){z.rect(-10,y,3,h,'#6d7a80');z.rect(-10,y,1,h,'#c8d3d5');z.rect(-8,y,1,h,'#3c474c')}
  z.rect(-10,-19,3,1,B.H);z.rect(-10,17,3,1,B.L);
  // Türblatt: Licht oben und links, Schatten rechts und unten
  z.rect(-9,-17,19,1,B.H);z.rect(-11,-15,23,30,B.M);z.rect(-11,-15,23,1,B.H);z.rect(-11,-15,1,30,B.L);z.rect(11,-15,1,30,B.S);z.rect(-11,14,23,1,B.S);
  // zwei vertiefte Felder mit Grünspan und Farbe des Hauses
  for(const y of [-12,2]){const F=y<0;z.rect(-8,y-1,17,12,B.H);z.rect(-7,y,16,11,B.S);z.rect(-7,y,15,11,D);z.rect(-6,y+1,13,9,F?B.p:f.stoff);z.rect(-6,y+9,13,1,F?B.P:'#ffffff40');z.rect(-6,y+1,13,1,'#00000050')}
  male(z,-4,-11,ROSE);male(z,-5,3,STERN);
  // Rahmen: Sterne und Rosetten im Wechsel
  for(const [x,y,s] of [[-10,-13,1],[-10,-6,0],[-10,0,1],[-10,6,0],[-10,12,1],[10,-13,1],[10,6,0],[10,12,1],[-5,0,1],[0,0,1],[5,0,1]])(s?klein:bluete)(z,x,y);
  // Grünspan läuft von den Nieten
  for(const [x,y,h] of [[-10,-4,2],[10,8,2],[-10,8,2]]){z.rect(x,y,1,h,B.P);z.pix(x,y,B.q)}
  // Riegel im Schlosskasten
  z.rect(8,-4,5,8,D);z.rect(9,-3,4,6,B.L);z.rect(9,-3,4,1,B.G);z.rect(9,2,4,1,B.S);z.rect(13,-2,4,4,'#7f8c91');z.rect(13,-2,4,1,'#dbe4e4');z.rect(13,1,4,1,'#434e53');z.rect(10,-1,2,2,D);
  // vier Finger waren zu langsam
  for(const y of [-11,-9,-7,-5]){z.rect(9,y,3,1,'#b32a23');z.pix(8,y,'#6d1412');z.rect(9,y+1,3,1,'#5a2418')}},
 hinten(z,q){const f=z.farben,H=['#7a5434','#9c7148','#523620'];
  z.rect(-18,-23,32,46,H[0]);
  for(const [y,h] of [[-22,5],[16,6]]){z.rect(8,y,3,h,'#6d7a80');z.rect(8,y,1,h,'#c8d3d5');z.rect(10,y,1,h,'#3c474c')}
  // Holzkern: stehende Bohlen, Bronzeblech umgeschlagen und vernagelt
  z.rect(-9,-17,19,1,B.L);for(const x of [-6,0,6]){z.rect(x,-15,1,30,H[2]);z.rect(x+1,-15,1,30,H[1])}for(const [x,y] of [[-3,-12],[4,-9],[-8,5],[3,8],[-3,6]])z.line(x,y,x,y+3,H[2]);
  z.rect(-11,-15,23,2,B.M);z.rect(-11,-15,23,1,B.H);z.rect(-11,13,23,2,B.S);z.rect(-11,-15,2,30,B.L);z.rect(10,-15,2,30,B.S);for(const y of [-10,-4,3,9]){z.pix(-10,y,D);z.pix(10,y,B.H)}
  // Türbänder aus Eisen, Riegelstange in Krampen
  for(const y of [-10,9]){z.rect(-9,y-1,19,4,D);z.rect(-9,y,19,2,'#5f6b71');z.rect(-9,y,19,1,'#aab7ba');for(const x of [-6,0,6])z.pix(x,y,'#eef4f3')}
  z.rect(-17,-2,12,4,D);z.rect(-16,-2,11,3,'#7f8c91');z.rect(-16,-2,11,1,'#dbe4e4');z.rect(-16,1,11,1,'#434e53');z.rect(-10,-4,2,8,D);z.rect(-10,-3,1,6,B.L);
  // Griff: zwei Lederriemen
  for(const y of [-6,3]){z.rect(-5,y-1,13,4,D);z.rect(-5,y,13,2,f.leder);z.rect(-5,y,13,1,'#a5794c');z.pix(-4,y,B.G);z.pix(6,y,B.G)}z.rect(1,-4,3,7,D);z.rect(1,-4,2,7,B.L);z.rect(1,-4,1,7,B.G)}
})})();
