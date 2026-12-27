// NW051 Kampilan Cut (Gladius 3). Vorbild: Kampilan der Philippinen (Mindanao, Visayas), hier gekürzt: am Heft schmale, zur Spitze trapezförmig breite Klinge, schräg abgeschnitten, auf der Schräge ein kleiner Dorn, eingelegte Messingpunkte; Griff aus dunklem Hartholz mit Rattan, geschnitzte Parierstange, Knauf als aufgerissenes Maul mit Haarbüschel.
// Das Maul ist so hoch wie die Parierstange (Regel 9): an ihm erkennt man den Kampilan.
AT3ARSENALBILD.neu('nw051',{
 satz:'The pommel is screaming. Soon it will have company.',
 spitze:43,
 flaechen:[[11,-10,32,13]],
 male(z,q){const R='#1d1a1b',M='#8d999e',L='#b4c0c3',H='#f0f7f6',D='#55636a',W='#5b2f22',w='#874b30',V='#b9754a',d='#38190f',G='#e3b450',g='#94692a',K='#d8bf86',k='#8f7340',B='#a5342a',b='#dc6a4e';
  // Haarbüschel aus dem Unterkiefer, hängt nach hinten
  z.poly([[-14,3],[-10,4],[-10,8],[-12,12],[-14,10],[-15,13],[-17,9],[-16,5]],R);z.line(-12,5,-12,10,B);z.line(-13,5,-15,11,B);z.line(-14,5,-15,8,b);z.line(-11,5,-11,7,b);
  // aufgerissenes Maul: Oberkiefer mit Zähnen, Auge, Unterkiefer
  z.poly([[-7,-3],[-10,-5],[-14,-7],[-17,-7],[-17,-4],[-13,-2],[-11,0],[-11,1],[-13,2],[-17,3],[-17,6],[-13,6],[-9,5],[-7,4]],R);
  z.poly([[-7,-2],[-10,-4],[-14,-6],[-16,-6],[-16,-5],[-12,-3],[-10,-1],[-10,2],[-13,3],[-16,4],[-16,5],[-13,5],[-9,4],[-7,3]],W);
  z.line(-8,-3,-11,-4,V);z.line(-11,-4,-15,-6,V);z.line(-10,3,-15,4,w);z.line(-9,0,-9,2,w);z.pix(-10,-3,G);z.pix(-9,-3,'#fff0bc');
  z.pix(-14,-4,'#f0e6c8');z.pix(-12,-2,'#f0e6c8');z.pix(-13,2,'#f0e6c8');z.pix(-15,3,'#f0e6c8');
  // Griff: Rattan, zwei dunkle Ringe
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,13,3,k);for(let x=-6;x<6;x+=2){z.line(x,-1,x-1,1,K);}z.rect(-7,-1,1,3,d);z.rect(-1,-1,1,3,d);z.line(-6,1,5,1,k);
  // Parierstange aus Holz, die Enden nach vorn geschwungen, ein Messingstift
  z.poly([[6,-5],[9,-7],[11,-6],[10,-3],[10,3],[11,6],[9,7],[6,5]],R);z.poly([[7,-4],[9,-6],[9,-2],[9,3],[9,6],[7,4]],W);z.line(7,-4,7,3,w);z.pix(9,-5,V);z.pix(8,-4,V);z.pix(9,5,w);z.pix(8,0,G);
  // Klinge: Schneide unten fast gerade, Rücken steigt an, Ende schräg abgeschnitten, Spitze auf der Achse
  const oben=x=>Math.round(-2-6*Math.pow((x-10)/24,1.35)),ende=y=>y<-3?35+Math.round((y+8)*.8):y<1?39+y+3:41;
  for(let x=10;x<=34;x++)z.rect(x,oben(x)-1,1,4-oben(x),R);z.poly([[33,-9],[36,-9],[38,-6],[41,-6],[40,-4],[43,0],[43,1],[40,2],[33,3]],R);
  for(let x=10;x<=34;x++)z.rect(x,oben(x),1,3-oben(x),M);for(let y=-8;y<=2;y++)for(let x=34;x<=ende(y)-(y===2?3:0);x++)z.pix(x,y,M);
  // Dorn auf der Schräge
  z.pix(39,-5,H);z.pix(38,-5,L);z.pix(38,-4,L);
  // Rücken dunkel, Fläche mit weichem Glanz, Schneide und Schräge blank
  for(let x=10;x<=34;x++){z.pix(x,oben(x),D);if(x>19)z.pix(x,oben(x)+2,L)}z.line(12,0,30,0,L);z.line(35,-7,38,-3,L);z.line(38,-3,41,0,H);
  z.line(11,2,30,2,H);z.line(30,2,39,1,H);z.line(39,1,42,0,H);z.line(12,1,29,1,D);z.line(30,1,37,0,D);
  // Messingpunkte entlang des Rückens
  for(const [x,y] of [[15,-1],[20,-2],[25,-3],[30,-4]]){z.pix(x,y,G);z.pix(x+1,y,g)}}
});
