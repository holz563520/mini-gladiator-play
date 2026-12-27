// NW065 Ulfberht Copy (Langschwert 1+). Vorbild: Ulfberht-Schwerter, Rheinland, 9.–11. Jh. (Met L.2006.57: Klinge 79,5 cm), hier die Nachahmung mit Schreibfehler wie das Stück aus Pöytyä, Finnland: Name in Eisen in die Hohlkehle eingelegt, zwischen Kreuzen; Knauf mit fünf Lappen, Parierstange zur Klinge gebogen, Klinge läuft spitz zu.
AT3ARSENALBILD.neu('nw065',{
 satz:'Signed by the master. The master could not spell.',
 spitze:50,
 flaechen:[[13,-4,37,9]],
 male(z,q){const R='#20242a',M='#9caab0',H='#f1f8f7',D='#5f6e77',K='#3f4b54',L='#b9c5c9',E='#4a525a',e='#6d7780',S='#cfd6d2',B='#c08a45',F='#e9dfc0',X='#c4553c',W='#6d4a2c',V='#9a7146',N='#3f2918';
  // Knauf: kleiner Fächer aus fünf Lappen, davor ein Balken mit Silberdraht
  z.poly([[-17,-1],[-17,2],[-15,3],[-14,5],[-9,5],[-9,-4],[-14,-4],[-15,-2]],R);
  z.rect(-16,0,4,2,e);z.rect(-14,-2,2,1,e);z.rect(-14,3,2,1,E);z.line(-16,0,-13,0,S);z.pix(-14,-2,S);z.pix(-13,-3,L);z.pix(-13,4,e);z.pix(-15,1,B);
  z.rect(-12,-5,4,11,R);z.rect(-11,-4,2,9,E);for(let y=-4;y<5;y+=2)z.pix(-11,y,S);for(let y=-3;y<5;y+=4)z.pix(-10,y,B);
  // Griff: Holz, mit Schnur umwickelt
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,W);for(let x=-6;x<7;x+=2){z.line(x,1,x+1,-1,V);z.pix(x,0,N)}
  // Klinge: läuft ab der Mitte gleichmäßig spitz zu
  const h=x=>x<38?4:x<42?3:x<46?2:x<49?1:0;
  for(let x=10;x<50;x++){const t=h(x);z.rect(x,-t,1,2*t+1,R);if(t>1){z.rect(x,1-t,1,2*t-1,M);z.pix(x,1-t,H);z.pix(x,t-1,D)}else z.pix(x,0,H)}
  z.line(41,0,48,0,H);
  // Hohlkehle, darin der Name aus hellem Eisendraht: + V L F B T, das F steht verkehrt herum
  z.rect(12,-2,27,5,K);
  const T=['   | x |xxx| x |   ','x x|x x|x x|x x| x ','x  |x  |x  |x  |xxx','xxx|  x| xx|  x|  x','xx |x x|xx |x x|xx ','xxx| x | x | x | x '];
  T.forEach((b,i)=>b.split('|').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='x')z.pix(14+i*4+x,y-2,i===3?X:F)})));
  // Parierstange: kurz, Enden zur Klinge gebogen
  z.poly([[7,-4],[8,-7],[12,-9],[13,-8],[11,-5],[11,5],[13,8],[12,9],[8,7],[7,4]],R);z.rect(8,-5,2,11,E);z.line(9,-6,12,-8,e);z.line(9,6,12,8,e);z.line(8,-5,8,5,S);for(let y=-4;y<6;y+=4)z.pix(9,y,B)}
});
