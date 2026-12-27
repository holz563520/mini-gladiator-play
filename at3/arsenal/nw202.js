// NW202 Eel Spear (Dreizack 0+). Vorbild: Aalstecher der Marschleute (England, Irland, 18. und 19. Jh., vom Dorfschmied): fünf flache Zinken mit runden Enden, so dicht nebeneinander, dass der Aal zwischen den gesägten Kanten klemmt, statt aufgespießt zu werden; geschmiedetes Blatt mit Tülle auf einem Eschenstiel. Algen und Schlamm vom letzten Teich.
AT3ARSENALBILD.neu('nw202',{
 satz:'Made for eels. Men are slower, and complain more.',
 spitze:52,
 flaechen:[[33,-12,19,25]],
 male(z,q){const R='#1d2022',W='#8c7a62',V='#b7a486',X='#5f5140',M='#6f7a7c',L='#9fabaa',H='#dfe7e3',D='#465053',S='#8a5330',T='#643a24',A='#5f7a3a',a='#3f5529',K='#4a4032',Y='#c9b88e',y='#8f8058';
  // Stiel: vergraute Esche, hinten rund, Griff mit geteerter Schnur
  z.poly([[-15,-1],[-14,-2],[24,-2],[24,3],[-14,3],[-15,2]],R);z.rect(-14,-1,38,3,W);z.line(-13,-1,23,-1,V);z.line(-13,1,23,1,X);for(const x of[-12,8,10])z.pix(x,0,X);z.pix(16,0,K);z.pix(16,1,R);
  z.rect(-9,-2,16,5,R);for(let x=-8;x<6;x+=2){z.line(x,-1,x,1,Y);z.line(x+1,-1,x+1,1,y)}
  z.line(6,3,5,6,R);z.line(5,3,4,5,Y);z.pix(4,6,y);
  // Zinken: gerade, 5 Bildpunkte auseinander, die mittlere eine Spur weiter vor; dunkler Rand nur unten, darüber bleibt ein Spalt frei
  const ende=[52,50,49];
  for(let i=-2;i<=2;i++){const e=ende[Math.abs(i)],c=i*5;
   for(let x=32;x<e;x++){const r=x>=e-2?0:1;z.rect(x,c-r,1,2*r+1,M);if(r){z.pix(x,c-1,L);z.pix(x,c+1,D);z.pix(x,c+2,R);if(i===-2)z.pix(x,c-2,R);
     // gesägte Kanten: Kerben oben und unten versetzt
     if(x>34&&x<e-3){if(x%4===0)z.pix(x,c-1,R);if(x%4===2)z.pix(x,c+1,R)}}else z.pix(x,c+1,R)}
   z.rect(e-3,c,3,1,H)}
  // Blatt: Fächer, in dem alle fünf zusammenlaufen, mit Mittelrippe
  z.poly([[22,-3],[25,-4],[28,-9],[29,-12],[32,-12],[33,-11],[33,12],[32,13],[29,13],[28,10],[25,5],[22,4]],R);
  z.poly([[23,-2],[26,-4],[29,-9],[30,-11],[32,-11],[32,12],[30,12],[29,10],[26,5],[23,3]],M);
  z.line(25,-3,29,-10,L);z.line(25,4,29,10,D);z.rect(31,-10,1,21,D);z.rect(30,-10,1,21,L);z.rect(24,0,6,1,L);z.rect(24,1,6,1,D);
  for(const[x,b]of[[28,-6],[29,-5],[28,6],[29,5]])z.pix(x,b,S);z.pix(29,6,T);
  // Tülle mit Niet, davor ein roter Lappen
  z.rect(17,-3,8,7,R);z.rect(18,-2,7,5,M);z.line(18,-2,24,-2,H);z.line(18,2,24,2,D);z.pix(21,0,R);z.pix(21,-1,L);z.pix(23,1,S);
  z.rect(13,-3,4,7,R);z.rect(14,-2,2,5,'#7d3a30');z.line(15,-2,15,2,'#a5564a');z.poly([[13,3],[17,3],[16,8],[12,9]],R);z.poly([[14,3],[16,3],[15,7],[13,8]],'#7d3a30');
  // Algen hängen noch zwischen den Zinken
  z.line(36,-8,38,-7,A);z.line(37,-7,37,-5,a);z.line(38,2,39,4,A);z.pix(40,3,a);z.line(35,7,36,9,A);z.pix(43,8,a);z.pix(44,8,A)}
});
