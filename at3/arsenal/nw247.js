// NW247 Executioner's Sword (Zweihänder 2). Vorbild: deutsche Richtschwerter des 17. Jh. (Cleveland, Walters): breite, flache Klinge, die nicht schmaler wird und stumpf abgerundet endet, drei Löcher vor dem Ende, kurze Hohlkehle an der Wurzel, Galgen und Rad mit Messing eingelegt, kurze gerade Parierstange, Griff mit Drahtwicklung, facettierter Birnenknauf.
AT3ARSENALBILD.neu('nw247',{
 satz:'No point. The customers never complained.',
 spitze:55,
 flaechen:[[20,-4,35,9]],
 male(z,q){const R='#1b2023',M='#94a3a9',L='#c0ccd0',H='#f3f9f7',D='#5c6a71',S='#78878e',G='#d9a648',g='#8d6226',B='#54301f',b='#2f1a11',C='#cf9a5c',E='#818d92',F='#ccd6d8',N='#434f55';
  // Griff für zwei Hände, Drahtwicklung mit Flechtringen
  z.rect(-14,-2,19,5,R);z.rect(-14,-1,19,3,B);z.line(-14,-1,4,-1,'#7d4c31');z.line(-14,1,4,1,b);
  for(let x=-13;x<4;x+=2){z.pix(x,-1,C);z.pix(x+1,0,C);z.pix(x+1,1,g)}
  for(const x of [-14,-5,4])z.rect(x,-2,1,5,G);
  // Birnenknauf, sechs Flächen
  z.poly([[-22,-1],[-20,-3],[-17,-3],[-14,-2],[-14,3],[-17,4],[-20,4],[-22,2]],R);z.poly([[-21,-1],[-19,-2],[-17,-2],[-15,-1],[-15,2],[-17,3],[-19,3],[-21,2]],E);
  z.line(-19,-2,-17,-2,F);z.line(-20,-1,-16,-1,F);z.line(-20,2,-16,2,N);z.line(-19,3,-17,3,N);z.rect(-23,-1,2,3,R);z.pix(-22,0,G);
  // breite Klinge, wird nicht schmaler, stumpf gerundet
  z.poly([[8,-4],[52,-4],[54,-3],[55,-1],[55,3],[54,5],[52,6],[8,6]],R);
  z.poly([[8,-3],[51,-3],[53,-2],[54,-1],[54,2],[53,3],[51,4],[8,4]],M);
  z.line(8,-3,51,-3,H);z.line(9,-2,50,-2,L);z.line(8,4,51,4,H);z.line(9,3,51,3,S);z.pix(52,-2,H);z.pix(53,-2,H);z.line(54,-1,54,2,L);z.pix(53,3,L);
  z.line(20,0,42,0,L);z.line(21,1,41,1,S);
  // kurze Hohlkehle an der Wurzel
  z.rect(9,0,10,2,D);z.line(9,2,18,2,L);z.pix(19,0,D);
  // Galgen, mit Messing eingelegt
  z.line(24,3,24,-2,g);z.line(24,-2,29,-2,G);z.pix(28,-1,G);z.pix(28,0,G);z.line(22,3,27,3,G);z.line(24,-1,24,2,G);z.pix(26,-1,G);
  // Rad
  for(const[x,y]of[[36,-2],[37,-2],[38,-2],[35,-1],[35,0],[35,1],[39,-1],[39,0],[39,1],[36,2],[37,2],[38,2],[37,0]])z.pix(x,y,G);z.pix(37,-1,g);z.pix(37,1,g);z.pix(36,0,g);z.pix(38,0,g);
  // drei Löcher vor dem Ende, im Dreieck
  for(const[x,y]of[[45,-2],[45,2],[50,0]]){z.line(x,y-1,x+1,y-1,R);z.line(x,y+2,x+1,y+2,L);z.loch(x,y,2,2)}
  // Scharte aus der Berufspraxis
  z.loch(33,-4,2,1);z.pix(33,-3,R);z.pix(34,-3,R);
  // kurze gerade Parierstange, Enden kantig
  z.rect(5,-7,4,15,R);z.rect(6,-6,2,13,E);z.rect(6,-6,1,13,F);z.rect(5,-7,4,3,R);z.rect(6,-6,2,1,F);z.rect(6,5,2,2,S);z.rect(6,-1,2,3,G);z.pix(7,1,g)}
});
