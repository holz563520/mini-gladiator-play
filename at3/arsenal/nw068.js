// NW068 Messer (Langschwert 2+). Vorbild: Langes Messer, Süddeutschland, 15. Jh.: einschneidige, leicht gebogene Klinge mit schmaler Kehlung und kurzer Rückenschneide vor der Spitze; Griff wie bei einem Küchenmesser aus zwei Holzschalen, mit hohlen Messingnieten auf die Angel genagelt, das Ende hakt zur Schneide hin; gerade Parierstange, davor der Wehrnagel, der die Knöchel schützt.
AT3ARSENALBILD.neu('nw068',{
 satz:'Legally a knife. Read the law before it reads you.',
 spitze:50,
 flaechen:[[15,-5,35,12]],
 male(z,q){const R='#1f2225',M='#9fadb2',L='#c6d2d4',H='#f3f9f7',D='#5a686f',K='#7f8e94',W='#8c5630',V='#ba8049',X='#5c351d',B='#c08d3e',G='#f1d083',T='#74501f';
  // Griff: Holzschalen, sanft geschwungen, hinten nach unten gehakt
  z.poly([[8,-3],[-8,-3],[-13,-2],[-16,0],[-17,3],[-17,7],[-14,8],[-12,6],[-11,4],[-7,3],[8,3]],R);
  z.poly([[8,-2],[-8,-2],[-12,-1],[-15,1],[-16,3],[-16,6],[-14,7],[-13,5],[-12,3],[-7,2],[8,2]],W);
  z.line(7,-2,-8,-2,V);z.line(-9,-1,-12,-1,V);z.line(-13,0,-15,2,V);z.line(-15,3,-15,5,V);z.line(7,1,-7,1,X);z.line(-8,2,-11,2,X);z.line(-12,4,-13,6,X);
  // Angel blitzt zwischen den Schalen, Kappe aus Messing am Haken
  z.line(6,-1,-7,-1,'#a56a3b');z.rect(-16,5,3,2,B);z.pix(-16,5,G);z.pix(-14,7,T);
  // hohle Messingnieten
  for(const x of[-9,-3,3]){z.rect(x,-1,2,2,B);z.pix(x,-1,G);z.pix(x+1,0,R)}
  // Klinge, Spalte für Spalte: Rücken hebt sich leicht, Schneide läuft bauchig zur Spitze, vorn kurze Rückenschneide
  const o=x=>x<17?-3:x<29?-4:x<37?-4:x<41?-3:x<44?-2:x<47?-1:0,u=x=>x<16?3:x<30?3:x<41?4:x<44?4:x<46?3:x<48?2:1;
  for(let x=9;x<50;x++)z.rect(x,o(x),1,u(x)-o(x)+(x<49?1:0),R);
  for(let x=10;x<49;x++){const a=o(x)+1,b=u(x)-1;if(b<a){z.pix(x,0,H);continue}for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===b-1&&b-a>2?L:y===a?(x>37?H:D):M)}
  z.pix(49,0,H);
  // Kehlung unter dem Rücken, Schmiedemarke
  z.line(13,-1,35,-1,K);z.line(13,-2,33,-2,L);z.rect(20,0,1,2,T);z.rect(22,0,1,2,T);z.pix(21,1,T);
  // Parierstange, gerade und schlank
  z.poly([[7,-7],[11,-7],[12,-6],[12,6],[11,7],[7,7],[6,6],[6,-6]],R);z.rect(7,-6,4,12,M);z.line(7,-6,7,5,H);z.line(10,-5,10,5,D);z.line(7,5,10,5,D);z.line(7,-6,10,-6,H);
  // Wehrnagel: geschmiedeter Dorn auf der Seite, schräg nach vorn über den Rücken gebogen, darunter seine Wurzel mit Vierkantkopf
  z.poly([[9,-2],[12,-5],[14,-9],[17,-10],[19,-9],[17,-6],[15,-2],[14,2],[9,2]],R);z.poly([[10,-1],[13,-4],[15,-8],[17,-9],[17,-8],[16,-6],[14,-3],[13,1],[10,1]],L);z.line(13,-4,15,-8,H);z.line(15,-8,16,-9,H);z.line(14,-3,16,-6,D);z.rect(9,-2,4,4,K);z.rect(9,-2,3,1,H);z.rect(9,-1,1,2,L);z.rect(12,-1,1,3,D)}
});
